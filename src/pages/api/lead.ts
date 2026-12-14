import type { APIRoute } from 'astro';
import { getSecret } from 'astro:env/server';
import { budgets, capacity, otherService, utmKeys, validateLead } from '../../lead/fields';
import { site } from '../../site';

export const prerender = false;

// Prosty limit na instancję funkcji. Nie zapisujemy IP w danych leada.
const requests = new Map<string, { count: number; until: number }>();
let nextCleanup = 0;
function withinLimit(ip: string) {
  const now = Date.now();
  if (now >= nextCleanup) {
    for (const [key, entry] of requests) {
      if (entry.until <= now) requests.delete(key);
    }
    nextCleanup = now + 60_000;
  }
  const bucket = requests.get(ip);
  if (bucket && bucket.until > now) return ++bucket.count <= 8;
  if (!bucket && requests.size >= 5000) return false;
  requests.set(ip, { count: 1, until: now + 60_000 });
  return true;
}

function integrationURL(value?: string) {
  if (!value || !URL.canParse(value)) return null;
  const url = new URL(value);
  if (url.protocol === 'https:') return url;
  if (import.meta.env.DEV && url.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(url.hostname)) return url;
  return null;
}

function calendarFor(lead: ReturnType<typeof validateLead>['data']) {
  const calendar = integrationURL(site.bookingUrl);
  if (!calendar) return null;
  // Bez potwierdzonego mapowania nie umieszczamy danych osobowych w URL.
  const mapping: string = import.meta.env.PUBLIC_BOOKING_PREFILL_PARAMS || '[[UZUPEŁNIJ: nazwy parametrów prefill z GHL]]';
  const keys = mapping.split(',').map(key => key.trim());
  if (keys.length === 3 && new Set(keys).size === 3 && keys.every(key => /^[\w.-]+$/.test(key))) {
    [lead.firstName, lead.phone, lead.email].forEach((value, i) => calendar.searchParams.set(keys[i], value));
  }
  return calendar.href;
}

function reply(status: number, body: object) {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
}

export const POST: APIRoute = async ({ request, clientAddress, url }) => {
  if (!withinLimit(clientAddress)) return reply(429, { error: 'limit' });
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') {
    return reply(415, { error: 'format' });
  }
  if (Number(request.headers.get('content-length')) > 32_768) return reply(413, { error: 'size' });
  const raw = await request.json().catch(() => null);
  if (!raw || typeof raw !== 'object' || Array.isArray(raw) || raw.website) {
    return reply(400, { error: 'invalid' });
  }
  const { data, errors } = validateLead(raw);
  if (Object.keys(errors).length) return reply(422, { errors });

  const webhook = integrationURL(getSecret('GHL_WEBHOOK_URL')?.trim());
  if (!webhook) return reply(503, { error: 'not_configured' });

  const suitable = data.serviceType !== otherService
    && (data.capacity === capacity[0] || data.capacity === capacity[1])
    && budgets.indexOf(data.budget) > 0;
  const metadata = (key: string, limit: number) =>
    typeof raw[key] === 'string' ? raw[key].trim().slice(0, limit) : '';
  const utm = Object.fromEntries(utmKeys.map(key => [key, metadata(key, 256)]));
  const page = metadata('pageUrl', 2048);
  const payload = {
    ...data,
    ...utm,
    utm_source: utm.utm_source || 'organic',
    referrer: metadata('referrer', 2048),
    pageUrl: URL.canParse(page) && new URL(page).origin === url.origin ? page : new URL('/', url).href,
    timestamp: new Date().toISOString(),
    tag: suitable ? 'pasuje' : 'do-sprawdzenia',
  };
  try {
    const result = await fetch(webhook, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10_000),
      redirect: 'error',
    });
    if (!result.ok) return reply(502, { error: 'delivery' });
  } catch {
    return reply(502, { error: 'delivery' });
  }
  return reply(200, { ok: true, calendar: calendarFor(data) });
};

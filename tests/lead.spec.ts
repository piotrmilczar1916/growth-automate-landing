import { createServer } from 'node:http';
import { once } from 'node:events';
import { test, expect } from '@playwright/test';
import { dev } from 'astro';

test.use({ channel: process.env.PLAYWRIGHT_CHANNEL, reducedMotion: 'reduce' });

for (const scenario of ['empty', 'contact', 'calendar', 'prefill']) {
  test(`formularz: ${scenario}`, async ({ page, request }) => {
    const leads: Record<string, unknown>[] = [];
    let rejectNext = scenario === 'contact';
    const mock = createServer(async (req, res) => {
      if (req.method === 'POST' && req.url === '/workflow') {
        let body = '';
        for await (const chunk of req) body += chunk;
        if (rejectNext) {
          rejectNext = false;
          res.writeHead(503).end();
          return;
        }
        leads.push(JSON.parse(body));
      }
      res.writeHead(200).end('OK');
    });
    mock.listen(0, '127.0.0.1');
    await once(mock, 'listening');
    const address = mock.address();
    if (!address || typeof address === 'string') throw Error('Brak portu testowego');
    const local = `http://127.0.0.1:${address.port}`;
    Object.assign(process.env, {
      GHL_WEBHOOK_URL: scenario === 'empty' ? '' : `${local}/workflow`,
      PUBLIC_BOOKING_URL: ['calendar', 'prefill', 'contact'].includes(scenario) ? `${local}/calendar?lang=pl` : '',
      PUBLIC_BOOKING_PREFILL_PARAMS: scenario === 'prefill' ? 'test_name,test_tel,test_mail' : '',
    });
    const app = await dev({ server: { host: '127.0.0.1', port: 4577 }, logLevel: 'error' });
    try {
      const base = `http://127.0.0.1:${app.address.port}`;
      const width = { empty: 320, contact: 390, calendar: 768, prefill: 1440 }[scenario]!;
      await page.setViewportSize({ width, height: 844 });
      const exceptions: string[] = [];
      page.on('pageerror', error => exceptions.push(error.message));
      const fits = async () => {
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
        expect(await page.locator('#formularz .card').evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
      };
      await page.goto(`${base}/?utm_source=test&utm_medium=m&utm_campaign=c&utm_content=a&utm_term=t`, {
        referer: `${local}/ref`,
      });
      const referrer = await page.evaluate(() => document.referrer);
      expect(referrer).toContain(local);
      await page.goto(`${base}/polityka-prywatnosci`);
      await page.goto(base);
      await expect(page.getByRole('heading', { name: 'Umów 20-minutową rozmowę online' })).toBeVisible();
      await expect(page.locator('#jak-dzialamy .jd-steps button')).toHaveCount(4);
      await expect(page.locator('#kontakt a[href="#formularz"]')).toHaveCount(1);
      const headerCta = page.locator('header a[href="#formularz"]');
      if (await headerCta.isVisible()) await headerCta.click();
      const form = page.locator('#formularz form');
      const next = form.getByRole('button', { name: 'Dalej' });
      const choose = (name: string) => form.getByLabel(name, { exact: true }).check();
      await expect(page.locator('#calendar iframe')).not.toHaveAttribute('src');
      await next.click();
      await expect(form.locator('[name=serviceType]').first()).toBeFocused();
      await fits();
      await choose(scenario === 'contact' ? 'Inna usługa' : 'Pompy ciepła');
      if (scenario === 'contact') {
        await next.click();
        await expect(form.locator('[name=otherService]')).toBeFocused();
        await form.locator('[name=otherService]').fill('TEST');
      }
      await form.locator('#city').fill('TEST');
      await form.locator('#city').press('Enter');
      await expect(form.locator('#volume-question')).toHaveText(
        scenario === 'contact' ? 'Ile zleceń robicie miesięcznie?' : 'Ile montaży robicie miesięcznie?',
      );
      await fits();
      await next.click();
      await expect(form.locator('#volume-error')).not.toBeEmpty();
      await choose('Do 3');
      await choose(scenario === 'contact' ? 'Na razie nie' : 'Od razu');
      await choose(scenario === 'contact' ? 'Poniżej 1 500 zł' : scenario === 'empty' ? 'Jeszcze nie wiem' : '1 500–3 000 zł');
      await fits();
      await form.getByText('Wstecz').click();
      await expect(form.locator('#city')).toHaveValue('TEST');
      await next.click();
      await expect(form.locator('[name=volume][value="Do 3"]')).toBeChecked();
      await next.click();
      await expect(form.locator('.progress span')).toHaveText('3 z 3');
      const sendLabel = scenario === 'contact' || scenario === 'empty' ? 'Wyślij zgłoszenie' : 'Wyślij i wybierz termin';
      const send = form.getByRole('button', { name: sendLabel });
      await expect(send).toBeVisible();
      await form.locator('#company').fill('TEST');
      await form.locator('#firstName').fill('Test');
      await form.locator('#phone').fill('12');
      await form.locator('#email').fill('test');
      await send.click();
      for (const key of ['phone', 'email', 'consent']) {
        await expect(form.locator(`#${key}-error`)).not.toBeEmpty();
      }
      await fits();
      await form.locator('#phone').fill('+48 000 000 000');
      await form.locator('#email').fill('test+lead@example.invalid');
      await form.locator('#consent').check();
      await send.click();
      if (scenario === 'empty' || scenario === 'contact') {
        await expect(form.getByRole('alert')).toContainText(scenario === 'empty' ? 'nie jest jeszcze podłączony' : 'Nie udało');
        await expect(form.locator('#email')).toHaveValue('test+lead@example.invalid');
        await expect(page.locator('#calendar iframe')).not.toHaveAttribute('src');
        expect(leads).toHaveLength(0);
        if (scenario === 'empty') return;
        await send.click();
      }
      if (scenario === 'contact') {
        await expect(page.locator('#confirmation')).toContainText('Dziękujemy. Sprawdzimy zgłoszenie i odezwiemy się.');
        await expect(page.locator('#confirmation a')).toHaveCount(2);
        await expect(page.locator('#calendar iframe')).not.toHaveAttribute('src');
      } else {
        const frame = page.locator('#calendar iframe');
        await expect(frame).toBeVisible();
        const params = new URL((await frame.getAttribute('src'))!).searchParams;
        expect(Object.fromEntries(params)).toEqual(scenario === 'calendar' ? { lang: 'pl' } : {
          lang: 'pl', test_name: 'Test', test_tel: '+48000000000', test_mail: 'test+lead@example.invalid',
        });
      }
      await fits();
      expect(exceptions).toEqual([]);
      expect(leads).toHaveLength(1);
      expect(leads[0]).toMatchObject({
        company: 'TEST', city: 'TEST', firstName: 'Test', consent: true,
        volume: 'Do 3',
        capacity: scenario === 'contact' ? 'Na razie nie' : 'Od razu',
        budget: scenario === 'contact' ? 'Poniżej 1 500 zł' : scenario === 'empty' ? 'Jeszcze nie wiem' : '1 500–3 000 zł',
        utm_source: 'test', utm_medium: 'm', utm_campaign: 'c', utm_content: 'a', utm_term: 't',
        referrer, pageUrl: `${base}/`, timestamp: expect.any(String),
        otherService: scenario === 'contact' ? 'TEST' : '',
        tag: scenario === 'contact' || scenario === 'empty' ? 'do-sprawdzenia' : 'pasuje',
      });
      expect(leads[0]).not.toHaveProperty('sources');
      if (scenario === 'prefill') {
        const post = (fields: object) => request.post(`${base}/api/lead`, { data: { ...leads[0], ...fields } });
        expect((await post({ consent: false })).status()).toBe(422);
        expect((await post({ website: 'TEST' })).status()).toBe(400);
        expect((await post({ budget: 'spoza listy' })).status()).toBe(422);
        for (const fields of [{ budget: 'Poniżej 1 500 zł' }, { capacity: 'Na razie nie' }]) {
          const held = await post({ ...fields, utm_source: '' });
          expect(held.status()).toBe(200);
          expect(await held.json()).toEqual({ ok: true, calendar: null });
          expect(leads.at(-1)).toMatchObject({ tag: 'do-sprawdzenia', utm_source: 'organic' });
        }
        expect((await post({ budget: 'Jeszcze nie wiem', capacity: 'W ciągu 1–3 miesięcy', tag: 'do-sprawdzenia' })).status()).toBe(200);
        expect(leads.at(-1)?.tag).toBe('do-sprawdzenia');
        expect((await post({ capacity: 'W ciągu 1–3 miesięcy', budget: '3 000–5 000 zł' })).status()).toBe(200);
        expect(leads.at(-1)?.tag).toBe('pasuje');
        expect((await post({})).status()).toBe(429);
      }
    } finally {
      await app.stop();
      mock.close();
    }
  });
}

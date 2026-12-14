export const otherService = 'Inna usługa';
export const otherSource = 'Inaczej';
export const unknownBudget = 'Jeszcze nie wiem';
export const budgetPlaceholder = '[[UZUPEŁNIJ: widełki budżetu]]';

// Kolejność od najniższego budżetu. Brak konfiguracji nie oznacza wysokiego budżetu.
export const budgets = [...new Set<string>(
  (import.meta.env.PUBLIC_BUDGET_RANGES || '').split('|')
    .map((value: string) => value.trim())
    .filter((value: string) => value && !value.startsWith('[[') && value !== unknownBudget),
)];
export const serviceTypes = ['Pompy ciepła', 'Klimatyzacja', 'Pompy ciepła i klimatyzacja', otherService];
export const sources = ['Polecenia', 'Google', 'Reklamy Meta', 'Portale z ofertami', otherSource];
export const capacity = ['Tak, od razu', 'Tak, w ciągu 1–3 miesięcy', 'Na razie nie'];
export const utmKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'] as const;

export const textFields = [
  { step: 1, name: 'company', label: 'Nazwa firmy', type: 'text', autocomplete: 'organization', max: 160 },
  { step: 1, name: 'service', label: 'Główna usługa', type: 'text', autocomplete: 'off', max: 160 },
  { step: 1, name: 'city', label: 'Miasto lub obszar działania', type: 'text', autocomplete: 'address-level2', max: 160 },
  { step: 5, name: 'firstName', label: 'Imię', type: 'text', autocomplete: 'given-name', max: 160 },
  { step: 5, name: 'phone', label: 'Telefon', type: 'tel', autocomplete: 'tel', max: 32 },
  { step: 5, name: 'email', label: 'E-mail', type: 'email', autocomplete: 'email', max: 254 },
] as const;

// Ten sam zestaw reguł działa przed przejściem do kolejnego kroku i w API.
export function validateLead(raw: Record<string, unknown>) {
  const errors: Record<string, string> = {};
  function text(key: string, max = 160, required = true) {
    const value = typeof raw[key] === 'string' ? raw[key].trim() : '';
    if (required && !value) errors[key] = 'Wypełnij to pole.';
    if (value.length > max) errors[key] = `Wpisz maksymalnie ${max} znaków.`;
    return value;
  }
  function choice(key: string, options: string[]) {
    const value = raw[key];
    if (typeof value === 'string' && options.includes(value)) return value;
    errors[key] = 'Wybierz jedną z odpowiedzi.';
    return '';
  }

  const serviceType = choice('serviceType', serviceTypes);
  const selected = Array.isArray(raw.sources) ? raw.sources : [];
  const selectedSources = sources.filter(source => selected.includes(source));
  if (!selectedSources.length || selectedSources.length !== selected.length) {
    errors.sources = 'Wybierz co najmniej jedną odpowiedź.';
  }
  const phone = text('phone', 32).replace(/[\s().-]/g, '');
  if (!errors.phone && !/^\+?[0-9]{9,15}$/.test(phone)) {
    errors.phone = 'Podaj numer telefonu złożony z 9–15 cyfr, opcjonalnie z prefiksem +.';
  }
  const email = text('email', 254);
  if (!errors.email && !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email)) {
    errors.email = 'Podaj poprawny adres e-mail.';
  }
  if (raw.consent !== true) errors.consent = 'Zaznacz zgodę, aby wysłać formularz.';

  const data = {
    company: text('company'),
    service: text('service'),
    city: text('city'),
    serviceType,
    otherService: serviceType === otherService ? text('otherService') : '',
    sources: selectedSources,
    otherSource: selectedSources.includes(otherSource) ? text('otherSource', 160, false) : '',
    capacity: choice('capacity', capacity),
    budget: choice('budget', [...budgets, unknownBudget]),
    firstName: text('firstName'),
    phone,
    email,
    consent: raw.consent === true,
  };
  return { data, errors };
}

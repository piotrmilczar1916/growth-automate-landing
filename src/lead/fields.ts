export const otherService = 'Coś innego';
export const unknownBudget = 'Jeszcze nie wiem';
export const lowestBudget = 'Poniżej 1 500 zł';

export const serviceTypes = [
  'Pompy ciepła, klimatyzacja, wentylacja',
  'Fotowoltaika i magazyny energii',
  'Okna, drzwi, bramy',
  'Tarasy, pergole, ogrodzenia',
  otherService,
];
export const jobValues = ['Do 5 000 zł', '5 000–15 000 zł', '15 000–30 000 zł', 'Ponad 30 000 zł'];
export const budgets = [lowestBudget, '1 500–3 000 zł', 'Powyżej 3 000 zł', unknownBudget];
export const utmKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'] as const;

export const textFields = [
  { step: 3, name: 'city', label: 'Gdzie montujecie?', type: 'text', autocomplete: 'address-level2', max: 160, placeholder: 'np. Radom i okolice' },
  { step: 3, name: 'company', label: 'Nazwa firmy', type: 'text', autocomplete: 'organization', max: 160 },
  { step: 3, name: 'firstName', label: 'Imię', type: 'text', autocomplete: 'given-name', max: 160 },
  { step: 3, name: 'phone', label: 'Telefon', type: 'tel', autocomplete: 'tel', max: 32 },
  { step: 3, name: 'email', label: 'E-mail', type: 'email', autocomplete: 'email', max: 254 },
] as const;

export function skipCalendar(lead: { budget: string }) {
  return lead.budget === lowestBudget;
}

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
    serviceType,
    otherService: serviceType === otherService ? text('otherService') : '',
    city: text('city'),
    jobValue: choice('jobValue', jobValues),
    budget: choice('budget', budgets),
    company: text('company'),
    firstName: text('firstName'),
    phone,
    email,
    consent: raw.consent === true,
  };
  return { data, errors };
}

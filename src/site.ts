// Publiczne dane z Netlify / lokalnego .env, wstrzykiwane przy buildzie (prefiks PUBLIC_).
export const site = {
  bookingUrl: import.meta.env.PUBLIC_BOOKING_URL?.trim() || '[[UZUPEŁNIJ: URL kalendarza GHL]]',
  privacyUrl: '/polityka-prywatnosci',
  email: import.meta.env.PUBLIC_CONTACT_EMAIL?.trim() || 'growthautomate.kontakt@gmail.com',
  phone: import.meta.env.PUBLIC_CONTACT_PHONE?.trim() || '+48 572 224 343',
  company: import.meta.env.PUBLIC_COMPANY_DETAILS?.trim() || '[[UZUPEŁNIJ: nazwa firmy, NIP, adres]]',
  title: 'Growth Automate — więcej umówionych spotkań dla firm montażowych i instalacyjnych',
  description: 'Prowadzimy reklamy na Facebooku i Instagramie dla firm montażowych i instalacyjnych, m.in. od pomp ciepła i klimatyzacji. Pasujące zapytania pomagamy zamienić w umówione spotkania.',
};

export const navigation = [
  { href: '#jak-dzialamy', label: 'Jak działamy' },
  { href: '#dla-kogo', label: 'Dla kogo' },
  { href: '#wspolpraca', label: 'Współpraca' },
];

// Publiczne dane z Netlify / lokalnego .env, wstrzykiwane przy buildzie (prefiks PUBLIC_).
export const site = {
  bookingUrl: import.meta.env.PUBLIC_BOOKING_URL?.trim() || '[[UZUPEŁNIJ: URL kalendarza GHL]]',
  privacyUrl: '/polityka-prywatnosci',
  email: import.meta.env.PUBLIC_CONTACT_EMAIL?.trim() || 'growthautomate.kontakt@gmail.com',
  phone: import.meta.env.PUBLIC_CONTACT_PHONE?.trim() || '+48 572 224 343',
  company: import.meta.env.PUBLIC_COMPANY_DETAILS?.trim() || '[[UZUPEŁNIJ: nazwa firmy, NIP, adres]]',
  title: 'Growth Automate — więcej umówionych spotkań dla firm usługowych i HVAC',
  description: 'Łączymy reklamy Meta, formularze kwalifikujące i obsługę zapytań w jeden proces dla firm HVAC i lokalnych firm usługowych. Od pierwszego zapytania przez kontakt SMS lub telefoniczny aż do spotkania.',
};

export const navigation = [
  { href: '#jak-dzialamy', label: 'Jak działamy' },
  { href: '#dla-kogo', label: 'Dla kogo' },
  { href: '#wspolpraca', label: 'Współpraca' },
  { href: '#co-zyskujesz', label: 'Co zyskasz' },
];

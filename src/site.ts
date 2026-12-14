// Publiczne dane z konfiguracji Vercel lub lokalnego pliku .env, używane podczas budowania.
export const site = {
  bookingUrl: import.meta.env.PUBLIC_BOOKING_URL?.trim() || '[[UZUPEŁNIJ: URL kalendarza GHL]]',
  privacyUrl: '/polityka-prywatnosci',
  email: import.meta.env.PUBLIC_CONTACT_EMAIL?.trim() || '[[UZUPEŁNIJ: e-mail]]',
  phone: import.meta.env.PUBLIC_CONTACT_PHONE?.trim() || '[[UZUPEŁNIJ: telefon]]',
  company: import.meta.env.PUBLIC_COMPANY_DETAILS?.trim() || '[[UZUPEŁNIJ: nazwa firmy, NIP, adres]]',
  title: 'Growth Automate — pozyskiwanie klientów dla firm HVAC i usługowych',
  description: 'Łączymy reklamy Meta, formularze kwalifikujące i CRM w jeden proces dla firm HVAC i usługowych. Od pierwszego zapytania przez kontakt SMS lub telefoniczny aż do spotkania.',
};

export const navigation = [
  { href: '#jak-dzialamy', label: 'Jak działamy' },
  { href: '#dla-kogo', label: 'Dla kogo' },
  { href: '#wspolpraca', label: 'Współpraca' },
  { href: '#co-zyskujesz', label: 'Co zyskasz' },
];

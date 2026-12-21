// ONE PLACE TO EDIT: business, contact and SEO values. [SQUARE BRACKETS] = placeholder: yellow mark on the
// preview, left out of JSON-LD, meta tags and llms.txt. Never put an invented value here.
// Sources of the real values below: novamristrutturazioni.it (footer and /contatti/, read 2026-12-18),
// Google Maps listing (read 2026-12-18), contract data in PROSPECT.md.
import { SITE_UPDATED } from './dates.mjs';

export const site = {
  indexable: false, // preview: noindex. True only on the production domain at launch.
  url: (import.meta.env.PUBLIC_SITE_URL as string | undefined) || 'https://novamristrutturazioni.it',
  lang: 'it',
  updated: SITE_UPDATED,

  brand: 'Novam',
  brandLong: 'Novam Ristrutturazioni',
  legalName: 'Stabile Srl',
  vat: '13161720019',
  title: 'Ristrutturazione appartamenti Torino chiavi in mano | Novam',
  description:
    'Ristrutturazioni complete di appartamenti a Torino e provincia: studio tecnico, un solo referente, cronoprogramma scritto e prezzi al m² pubblici.',
  sinceYear: '1997', // "presenti nel settore dal 1997" (their footer). Not clear if it means the founder or the company: ask Novam.
  founder: 'Lino', // "Lino - Fondatore Novam" on the March 2026 landing
  rea: 'TO-1343890 [DA CONFERMARE]', // from the team's research file, not checked against the visura yet
  capital: '[CAPITALE SOCIALE]',
  companySince: 'dicembre 2024 [DA CONFERMARE]',
  area: 'Torino e provincia',

  street: 'Via Frejus 41/B', // office, as on their contacts page
  legalStreet: 'Via Frejus 41/A', // registered office, as in the contract and in their copyright line
  postalCode: '10139',
  locality: 'Torino',
  region: 'TO',
  country: 'IT',
  geo: { lat: 45.0706443, lng: 7.6473841 }, // from the Google Maps link on their site

  phone: '011 020 7307',
  phoneHref: '+390110207307',
  whatsappLabel: '376 118 33 06', // on /contatti/, the March 2026 landing and the 2025 price list PDF (the old site button opens 348 518 3487, the 2024 number)
  whatsapp: '393761183306',
  email: 'info@novamristrutturazioni.it',
  hours: 'lun-ven 9-13 e 14-18',
  openingHours: [
    { days: ['Mo', 'Tu', 'We', 'Th', 'Fr'], opens: '09:00', closes: '13:00' },
    { days: ['Mo', 'Tu', 'We', 'Th', 'Fr'], opens: '14:00', closes: '18:00' },
  ],

  rating: { value: '4,1', count: 27, read: '18/12/2026' }, // Google Maps, read 2026-12-18
  gbpUrl: 'https://www.google.com/maps/place/NOVAM+Ristrutturazioni/@45.0706443,7.6473841,15z/data=!4m6!3m5!1s0x47886d0c939c1ce3:0xed5c8490d3462c25!8m2!3d45.0706443!4d7.6473841',
  sameAs: [
    'https://www.instagram.com/novam__ristrutturazioni/',
    'https://www.facebook.com/novamristrutturazioni/',
  ],
  ogImage: '/og.jpg',
  privacyUrl: 'https://novamristrutturazioni.it/privacy-cookie-policy/', // their current policy: replace with ours at launch
  // Where the lead form sends (CRM webhook). Empty = the form sends nothing: live builds stop on purpose (LeadForm.astro).
  formEndpoint: '',
};

export const filled = (v: unknown): boolean => typeof v === 'string' ? v.trim() !== '' && !/^\[.*\]$/.test(v.trim()) : v != null;

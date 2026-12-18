// Finished jobs listed on Novam's current site (/i-nostri-lavori/, read 2026-12-18). Photos are Novam's own, from
// those pages. Coordinates: street centre from OpenStreetMap Nominatim (street only, no house number).
// Via Ortigara is not in the Torino comune on OpenStreetMap: no pin until Novam says where it is.
// PREVIEW: photos load from Novam's own server in the visitor's browser (their host blocks automated downloads).
// Production: self-host them through astro:assets (AVIF/WebP, sizes).
const map: Record<string, string> = {
  '6-cucina-angolo-cottura-e-finestra-dopo.jpg': '2024/02', 'via-saorgio-camera-dopo.webp': '2024/01', 'via-saorgio-camera-prima.webp': '2024/01',
  'via-saorgio-su-porta-ingresso-prima.jpg': '2024/01', 'via-saorgio-su-porta-ingresso-dopo.jpg': '2024/01', '1.2-via-sanremo-scaled.webp': '2024/02',
  '4.1-camera-via-sanremo-prima.webp': '2024/01', 'camera-via-sanremo-dopo-2.webp': '2024/01', 'novam-ristrutturazioni-corso-ferrucci-01.jpg': '2025/11',
  '5-via-guido-reni-scaled.webp': '2024/02', '1.2-via-la-thuille1.webp': '2024/01', 'via-bueno.webp': '2024/02', 'soggiorno-bruino.webp': '2024/01',
  '5-bagno-verso-finestra-ortigara-scaled-e1707226424885.webp': '2024/02', 'ristrutturazioni-casa-novam-torino-1.jpg': '2025/11',
  'bagno-bruino.jpg': '2024/01', '2-via-saorgio-scaled.webp': '2024/02', '5-via-sanremo--scaled.webp': '2024/02',
};
const img = (name: string): string | undefined => (map[name] ? `https://novamristrutturazioni.it/wp-content/uploads/${map[name]}/${name}` : undefined);

export interface Lavoro {
  slug: string; name: string; zone: string; lat?: number; lng?: number;
  cover?: string; rooms: string;
  ba?: { prima?: string; dopo?: string; label: string }[];
}
export const lavori: Lavoro[] = [
  { slug: 'via-saorgio', name: 'Via Saorgio', zone: 'Madonna di Campagna, Torino', lat: 45.09938, lng: 7.67256, cover: img('6-cucina-angolo-cottura-e-finestra-dopo.jpg'), rooms: 'ingresso, cucina, camera',
    ba: [{ prima: img('via-saorgio-camera-prima.webp'), dopo: img('via-saorgio-camera-dopo.webp'), label: 'Camera' }, { prima: img('via-saorgio-su-porta-ingresso-prima.jpg'), dopo: img('via-saorgio-su-porta-ingresso-dopo.jpg'), label: 'Ingresso' }] },
  { slug: 'via-sanremo', name: 'Via Sanremo', zone: 'Mirafiori Nord, Torino', lat: 45.03234, lng: 7.63594, cover: img('1.2-via-sanremo-scaled.webp'), rooms: 'soggiorno, angolo cottura, camera',
    ba: [{ prima: img('4.1-camera-via-sanremo-prima.webp'), dopo: img('camera-via-sanremo-dopo-2.webp'), label: 'Camera' }] },
  { slug: 'corso-ferrucci', name: 'Corso Ferrucci', zone: 'Cit Turin, Torino', lat: 45.07446, lng: 7.6559, cover: img('novam-ristrutturazioni-corso-ferrucci-01.jpg'), rooms: '[AMBIENTI]' },
  { slug: 'via-guido-reni', name: 'Via Guido Reni', zone: 'Mirafiori Nord, Torino', lat: 45.05517, lng: 7.62933, cover: img('5-via-guido-reni-scaled.webp'), rooms: '[AMBIENTI]' },
  { slug: 'via-la-thuile', name: 'Via La Thuile', zone: 'Pozzo Strada, Torino', lat: 45.06111, lng: 7.62073, cover: img('1.2-via-la-thuille1.webp'), rooms: '[AMBIENTI]' },
  { slug: 'via-buenos-aires', name: 'Via Buenos Aires', zone: 'Santa Rita, Torino', lat: 45.03715, lng: 7.6416, cover: img('via-bueno.webp'), rooms: '[AMBIENTI]' },
  { slug: 'bruino', name: 'Bruino', zone: 'Bruino (TO)', lat: 45.02107, lng: 7.46947, cover: img('soggiorno-bruino.webp'), rooms: 'soggiorno, bagno' },
  { slug: 'via-ortigara', name: 'Via Ortigara', zone: '[COMUNE DA CONFERMARE]', cover: img('5-bagno-verso-finestra-ortigara-scaled-e1707226424885.webp'), rooms: 'bagno' },
];
export const pic = img;

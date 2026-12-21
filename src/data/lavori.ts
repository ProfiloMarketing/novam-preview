// Finished jobs listed on Novam's current site (/i-nostri-lavori/ and one page per job, read 2026-12-21).
// Photos are Novam's own, from those pages, saved in src/assets/lavori/<slug>/ with the logo box cropped off
// (ask Novam for the originals). Pairs follow the before/after pairing of their pages.
// "works" describes only what the photos show: m², duration, package and cost are for Novam to give.
// Coordinates: street centre from OpenStreetMap Nominatim. Via Ortigara is not in the Torino comune there: no pin.
import type { ImageMetadata } from 'astro';
const files = import.meta.glob<{ default: ImageMetadata }>('../assets/lavori/**/*.webp', { eager: true });
export const pic = (path: string): ImageMetadata => {
  const f = files[`../assets/lavori/${path}.webp`];
  if (!f) throw new Error(`Missing job photo: ${path}`);
  return f.default;
};

export interface Pair { label: string; key: string; stage?: string }
export interface Lavoro {
  slug: string; name: string; zone: string; lat?: number; lng?: number;
  cover: string; title: string; summary: string; rooms: string; works: string[]; pairs: Pair[]; extra: { key: string; label: string }[];
}
export const lavori: Lavoro[] = [
  {
    slug: 'corso-ferrucci', name: 'Corso Ferrucci', zone: 'Cit Turin, Torino', lat: 45.07446, lng: 7.6559, cover: 'soggiorno-dopo',
    title: 'Luce integrata nel soffitto', rooms: 'Zona giorno, camera, bagno',
    summary: 'Controsoffitto perimetrale con luce LED nascosta in zona giorno e in camera. In bagno lavabo integrato, specchio retroilluminato e rubinetteria nera.',
    works: ['Controsoffitti con gola luminosa in soggiorno e camera', 'Bagno con lavabo integrato e specchio retroilluminato', 'Doccia con nicchia, rubinetteria nera e luce a soffitto', 'Climatizzazione a split'],
    pairs: [], extra: [{ key: 'living-dopo', label: 'Zona giorno' }, { key: 'camera-dopo', label: 'Camera' }, { key: 'lavabo-dopo', label: 'Lavabo e specchio' }, { key: 'doccia-dopo', label: 'Doccia' }, { key: 'bagno-dopo', label: 'Bagno' }],
  },
  {
    slug: 'via-sanremo', name: 'Via Sanremo', zone: 'Mirafiori Nord, Torino', lat: 45.03234, lng: 7.63594, cover: 'cucina-dopo',
    title: 'Da stanze separate a una zona giorno unica', rooms: 'Zona giorno, cucina, due bagni, camera',
    summary: 'Le pareti tra soggiorno e cucina sono state demolite: oggi è un ambiente solo, con gli attacchi della cucina predisposti sulla parete rivestita e una linea di luce nella veletta.',
    works: ['Demolizione dei tramezzi tra soggiorno e cucina', 'Attacchi e prese della cucina predisposti a parete', 'Veletta con linea LED continua', 'Due bagni rifatti, uno con box doccia nero', 'Pavimento effetto legno in tutte le stanze'],
    pairs: [{ label: 'Zona giorno', key: 'zona-giorno' }, { label: 'Cucina', key: 'cucina' }, { label: 'Soggiorno', key: 'soggiorno' }, { label: 'Bagno', key: 'bagno' }, { label: 'Camera', key: 'camera' }],
    extra: [{ key: 'doccia-dopo', label: 'Box doccia' }, { key: 'secondo-bagno-dopo', label: 'Secondo bagno' }],
  },
  {
    slug: 'via-la-thuile', name: 'Via La Thuile', zone: 'Pozzo Strada, Torino', lat: 45.06111, lng: 7.62073, cover: 'cucina-dopo',
    title: 'Due materiali a pavimento, senza soglia', rooms: 'Cucina, bagno',
    summary: 'In cucina le piastrelle esagonali entrano nel legno senza profilo di separazione: un taglio che si decide prima di posare il massetto.',
    works: ['Pavimento misto, esagoni e legno', 'Cucina su due livelli di pensili', 'Bagno con lastre effetto pietra'],
    pairs: [{ label: 'Bagno', key: 'secondo-bagno' }], extra: [],
  },
  {
    slug: 'via-buenos-aires', name: 'Via Buenos Aires', zone: 'Santa Rita, Torino', lat: 45.03715, lng: 7.6416, cover: 'zona-giorno-dopo',
    title: 'Controsoffitti sagomati e luce su più livelli', rooms: 'Zona giorno, cucina, camera',
    summary: 'Il lavoro si è concentrato sui soffitti: volumi in cartongesso su più livelli, linee LED e faretti. Le foto di cantiere mostrano la struttura prima della rasatura.',
    works: ['Controsoffitti in cartongesso su più livelli', 'Linee LED e faretti incassati', 'Soffitto a onda con luce perimetrale', 'Cucina a tutta parete'],
    pairs: [{ label: 'Zona giorno', key: 'zona-giorno', stage: 'In corso' }, { label: 'Soffitto', key: 'soffitto', stage: 'In corso' }, { label: 'Camera', key: 'camera', stage: 'In corso' }], extra: [],
  },
  {
    slug: 'via-ortigara', name: 'Via Ortigara', zone: '[COMUNE DA NOVAM]', cover: 'zona-giorno-dopo',
    title: 'Ingresso, soggiorno e cucina in un solo ambiente', rooms: 'Zona giorno, cucina, corridoio, bagno',
    summary: 'Tolte le pareti, il pilastro resta dov’era e diventa il punto in cui comincia la cucina. In alto si vede la bocchetta dell’aria canalizzata.',
    works: ['Demolizione delle pareti della zona giorno', 'Pilastro integrato nel progetto della cucina', 'Climatizzazione canalizzata nel controsoffitto', 'Corridoio con armadiatura a tutta altezza', 'Bagno rifatto con sanitari sospesi'],
    pairs: [{ label: 'Zona giorno', key: 'zona-giorno' }, { label: 'Soggiorno', key: 'soggiorno' }, { label: 'Corridoio', key: 'corridoio' }, { label: 'Bagno', key: 'bagno' }], extra: [],
  },
  {
    slug: 'via-guido-reni', name: 'Via Guido Reni', zone: 'Mirafiori Nord, Torino', lat: 45.05517, lng: 7.62933, cover: 'bagno-dopo',
    title: 'Pianta rifatta da zero', rooms: 'Soggiorno, cucina, ingresso, bagno',
    summary: 'L’appartamento è stato svuotato fino ai muri perimetrali e ridistribuito. Nelle foto di cantiere si leggono le tracce dei vecchi tramezzi e le nuove tubazioni.',
    works: ['Demolizione completa dei tramezzi', 'Nuova distribuzione di soggiorno, cucina e ingresso', 'Impianto idraulico del bagno rifatto', 'Bagno con doccia in muratura e WC sospeso', 'Pavimento effetto legno e faretti incassati'],
    pairs: [{ label: 'Soggiorno', key: 'soggiorno' }, { label: 'Cucina', key: 'cucina' }, { label: 'Ingresso', key: 'ingresso' }, { label: 'Bagno', key: 'bagno' }], extra: [],
  },
  {
    slug: 'via-saorgio', name: 'Via Saorgio', zone: 'Madonna di Campagna, Torino', lat: 45.09938, lng: 7.67256, cover: 'ingresso-dopo',
    title: 'Marmo, graniglia e parquet: ora un pavimento solo', rooms: 'Ingresso, corridoio, due stanze, bagno',
    summary: 'Ogni stanza aveva un pavimento diverso. Oggi la posa è continua dall’ingresso alle camere, con porte nuove, armadiature a parete e faretti nel corridoio.',
    works: ['Pavimento unico in tutto l’appartamento', 'Porte interne e portoncino nuovi', 'Armadiature a parete nel corridoio', 'Faretti incassati nell’ingresso', 'Bagno rifatto con doccia in vetro'],
    pairs: [{ label: 'Ingresso', key: 'ingresso' }, { label: 'Camera', key: 'camera' }, { label: 'Stanza con balcone', key: 'stanza' }, { label: 'Bagno', key: 'bagno' }], extra: [{ key: 'corridoio-dopo', label: 'Corridoio' }],
  },
  {
    slug: 'bruino', name: 'Bruino', zone: 'Bruino (TO)', lat: 45.02107, lng: 7.46947, cover: 'zona-giorno-dopo',
    title: 'Pareti giù, zona giorno su più finestre', rooms: 'Zona giorno, bagno',
    summary: 'Demolite le pareti interne, la zona giorno prende luce da più lati. Le foto prima dei lavori mostrano la fase di demolizione, con le macerie ancora da smaltire.',
    works: ['Demolizione delle pareti della zona giorno', 'Pavimento continuo', 'Climatizzazione a split', 'Bagno rifatto con doccia in vetro'],
    pairs: [{ label: 'Zona giorno', key: 'zona-giorno' }, { label: 'Soggiorno', key: 'soggiorno' }, { label: 'Bagno', key: 'bagno' }], extra: [],
  },
];
export const jobPic = (l: Lavoro, key: string) => pic(`${l.slug}/${key}`);

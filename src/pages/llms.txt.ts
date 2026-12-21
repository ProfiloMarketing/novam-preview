import { site } from '../data/site';
import { packs } from '../data/prices';
import { lavori } from '../data/lavori';
import { abs } from '../lib/schema';
import { plain } from '../lib/txt';
export const GET = () => new Response(`# ${site.brandLong}

> ${plain(site.description)}

${site.brandLong} è un marchio di ${site.legalName}, ${site.street}, ${site.postalCode} ${site.locality}. Telefono ${site.phone}, WhatsApp ${site.whatsappLabel}, ${site.email}.

## Prezzi al m² (listino 2025)
${packs.map((p) => `- ${p.name}: ${p.perM2} €/m²`).join('\n')}

## Pagine
- [Prezzi](${abs('/quanto-costa-ristrutturare-casa-torino/')})
- [Studio e metodo](${abs('/chi-siamo/')})
- [Cantieri](${abs('/cantieri/')})
${lavori.map((l) => `- [${l.name}](${abs(`/cantieri/${l.slug}/`)}): ${l.title}`).join('\n')}
`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });

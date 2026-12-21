// JSON-LD graph: GeneralContractor (same @id on every page) + WebSite + WebPage, optional Service with
// per-m² offers, FAQPage, BreadcrumbList. Placeholder values are left out, so the markup never states unconfirmed facts.
import { site, filled } from '../data/site';
import { plain, hasPh } from './txt';
import { u, isPreview } from './url';

export interface Faq { q: string; a: string }
export type PageType = 'WebPage' | 'AboutPage' | 'ContactPage' | 'CollectionPage';
export interface Offer { name: string; perM2: number }
interface Opts {
  path: string; title: string; description: string; image: string; modified: string; pageType?: PageType;
  faqs?: Faq[]; crumbs?: { name: string; path: string }[]; service?: { name: string; description: string; offers?: Offer[] };
}
export const abs = (p: string) => new URL(u(p), site.url).toString();
const ids = { biz: () => abs('/#azienda'), site: () => abs('/#sito') };
const liveFaqs = (l: Faq[]) => (isPreview ? l : l.filter((f) => !hasPh(f.a)));
const dayName: Record<string, string> = { Mo: 'Monday', Tu: 'Tuesday', We: 'Wednesday', Th: 'Thursday', Fr: 'Friday', Sa: 'Saturday', Su: 'Sunday' };

function business() {
  const b: Record<string, unknown> = {
    '@type': 'GeneralContractor',
    '@id': ids.biz(),
    name: site.brandLong,
    alternateName: site.brand,
    legalName: site.legalName,
    vatID: site.vat,
    url: abs('/'),
    description: plain(site.description),
    image: abs(site.ogImage),
    logo: abs('/logo-novam.png'),
    telephone: site.phoneHref,
    email: site.email,
    address: { '@type': 'PostalAddress', streetAddress: site.street, postalCode: site.postalCode, addressLocality: site.locality, addressRegion: site.region, addressCountry: site.country },
    geo: { '@type': 'GeoCoordinates', latitude: site.geo.lat, longitude: site.geo.lng },
    areaServed: [{ '@type': 'City', name: 'Torino' }, { '@type': 'AdministrativeArea', name: 'Città metropolitana di Torino' }],
    openingHoursSpecification: site.openingHours.map((h) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: h.days.map((d) => `https://schema.org/${dayName[d]}`), opens: h.opens, closes: h.closes })),
    knowsAbout: ['ristrutturazione appartamenti', 'ristrutturazione chiavi in mano', 'progettazione d’interni', 'render 3D', 'CILA', 'SCIA', 'pratiche catastali', 'APE', 'impianti elettrici', 'impianti idraulici', 'detrazione ristrutturazione'],
    hasMap: site.gbpUrl,
    sameAs: [site.gbpUrl, ...site.sameAs],
  };
  // No foundingDate: "dal 1997" is not confirmed as the company's founding year.
  return b;
}

export function buildGraph(o: Opts) {
  const url = abs(o.path);
  const pageId = `${url}#pagina`;
  const graph: Record<string, unknown>[] = [
    business(),
    { '@type': 'WebSite', '@id': ids.site(), url: abs('/'), name: site.brandLong, inLanguage: 'it-IT', publisher: { '@id': ids.biz() } },
    {
      '@type': o.pageType ?? 'WebPage', '@id': pageId, url, name: plain(o.title), description: plain(o.description), inLanguage: 'it-IT',
      isPartOf: { '@id': ids.site() }, primaryImageOfPage: { '@type': 'ImageObject', url: o.image }, dateModified: o.modified,
      ...(o.crumbs?.length ? { breadcrumb: { '@id': `${url}#percorso` } } : {}),
      ...(o.path === '/' ? { about: { '@id': ids.biz() } } : {}),
    },
  ];
  if (o.service) {
    const s: Record<string, unknown> = {
      '@type': 'Service', '@id': `${url}#servizio`, name: o.service.name, serviceType: o.service.name, description: plain(o.service.description),
      provider: { '@id': ids.biz() }, areaServed: { '@type': 'City', name: 'Torino' }, url,
    };
    // Real prices only (production): the preview's example prices never reach the markup.
    if (o.service.offers?.length) {
      s.offers = o.service.offers.map((f) => ({
        '@type': 'Offer', name: f.name, priceCurrency: 'EUR',
        priceSpecification: { '@type': 'UnitPriceSpecification', price: f.perM2, priceCurrency: 'EUR', unitText: 'm²', referenceQuantity: { '@type': 'QuantitativeValue', value: 1, unitCode: 'MTK' } },
      }));
    }
    graph.push(s);
  }
  if (o.faqs?.length) {
    const qs = liveFaqs(o.faqs);
    if (qs.length) graph.push({ '@type': 'FAQPage', '@id': `${url}#domande`, isPartOf: { '@id': pageId }, mainEntity: qs.map((f) => ({ '@type': 'Question', name: plain(f.q), acceptedAnswer: { '@type': 'Answer', text: plain(f.a) } })) });
  }
  if (o.crumbs?.length) {
    graph.push({ '@type': 'BreadcrumbList', '@id': `${url}#percorso`, itemListElement: [{ name: 'Home', path: '/' }, ...o.crumbs].map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: abs(c.path) })) });
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}

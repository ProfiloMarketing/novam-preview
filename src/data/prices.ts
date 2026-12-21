// Novam's four packages, from their 2025 price list PDF (their site gives it in exchange for an email: Novam must agree to publish it):
// https://novamristrutturazioni.it/wp-content/uploads/2025/10/Listino-Ristrutturazioni-Novam.pdf (read 2026-12-18).
// VAT is not stated in the PDF: shown as "[DA CONFERMARE]" on the page until Novam says.
export interface Pack { id: string; name: string; perM2: number; items: string[] }
export const packs: Pack[] = [
  { id: 'smart', name: 'Smart', perM2: 550, items: ['Progetto e/o pratica edilizia', 'Allestimento cantiere', 'Demolizioni e smaltimenti', 'Rifacimento massetti', 'Opere da piastrellista', 'Impianto elettrico livello 1', 'Impianto idraulico', 'Predisposizione della climatizzazione', 'Decorazione classica', 'Pulizia fine cantiere'] },
  { id: 'full', name: 'Full', perM2: 750, items: ['Progetto e/o pratica edilizia', 'Allestimento cantiere', 'Demolizioni e smaltimenti', 'Rifacimento massetti', 'Opere da piastrellista', 'Ceramiche e maioliche (fino a 25 €/m²)', 'Impianto elettrico livello 1', 'Impianto idraulico', 'Fornitura di sanitari e rubinetterie', 'Predisposizione della climatizzazione', 'Infissi esterni in PVC', 'Porte interne modello cieco liscio', 'Portoncino blindato classe 3', 'Decorazione classica', 'Pulizia fine cantiere'] },
  { id: 'excellent', name: 'Excellent', perM2: 990, items: ['Progetto e/o pratica edilizia', '3 progetti a scelta', 'Allestimento cantiere', 'Demolizioni e smaltimenti', 'Rifacimento massetti', 'Pareti divisorie in cartongesso', 'Controsoffittature', 'Opere da piastrellista', 'Ceramiche e maioliche (fino a 25 €/m²)', 'Impianto elettrico domotico', 'Motorizzazione tapparelle', 'Impianto idraulico', 'Fornitura di sanitari e rubinetterie', 'Sanitari e rubinetterie lusso', 'Predisposizione della climatizzazione', 'Climatizzazione con split', 'Infissi esterni in alluminio', 'Porte interne con inserti in vetro', 'Portoncino blindato classe 4', 'Tinteggiatura con effetti decorativi', 'Pulizia fine cantiere', 'Pulizia professionale'] },
  { id: 'royal', name: 'Royal', perM2: 1200, items: ['Progetto e/o pratica edilizia', '3 progetti a scelta', 'Render dimostrativo', 'Architetto dedicato', 'Allestimento cantiere', 'Demolizioni e smaltimenti', 'Rifacimento massetti', 'Pareti divisorie in cartongesso', 'Pareti divisorie in muratura', 'Controsoffittature', 'Decorazioni in cartongesso', 'Opere da piastrellista', 'Ceramiche e maioliche (fino a 50 €/m²)', 'Impianto elettrico domotico', 'Motorizzazione tapparelle', 'Antifurto', 'Impianto idraulico', 'Fornitura di sanitari e rubinetterie', 'Sanitari e rubinetterie lusso', 'Predisposizione della climatizzazione', 'Climatizzazione con impianto canalizzato', 'Infissi esterni in legno/alluminio', 'Porte interne modello lusso con inserti in vetro', 'Portoncino blindato classe 4 con serratura e spioncino elettronici', 'Tecniche di decorazione e carta da parati', 'Pulizia fine cantiere', 'Pulizia professionale'] },
];
// Comparator rows, grouped. Each row: label + value per pack (true = included, false = no, string = the variant).
type Cell = boolean | string;
export interface Row { label: string; v: [Cell, Cell, Cell, Cell] }
export const groups: { name: string; rows: Row[] }[] = [
  { name: 'Progetto e pratiche', rows: [
    { label: 'Progetto e/o pratica edilizia', v: [true, true, true, true] },
    { label: 'Progetti a scelta', v: [false, false, '3', '3'] },
    { label: 'Render dimostrativo', v: [false, false, false, true] },
    { label: 'Architetto dedicato', v: [false, false, false, true] },
  ] },
  { name: 'Opere murarie', rows: [
    { label: 'Allestimento cantiere, demolizioni e smaltimenti', v: [true, true, true, true] },
    { label: 'Rifacimento massetti', v: [true, true, true, true] },
    { label: 'Pareti divisorie', v: [false, false, 'Cartongesso', 'Cartongesso e muratura'] },
    { label: 'Controsoffitti', v: [false, false, true, 'Con decorazioni'] },
  ] },
  { name: 'Impianti', rows: [
    { label: 'Impianto elettrico', v: ['Livello 1', 'Livello 1', 'Domotico', 'Domotico'] },
    { label: 'Impianto idraulico', v: [true, true, true, true] },
    { label: 'Climatizzazione', v: ['Predisposizione', 'Predisposizione', 'Split', 'Canalizzato'] },
    { label: 'Tapparelle motorizzate', v: [false, false, true, true] },
    { label: 'Antifurto', v: [false, false, false, true] },
  ] },
  { name: 'Bagni e pavimenti', rows: [
    { label: 'Opere da piastrellista', v: [true, true, true, true] },
    { label: 'Ceramiche e maioliche fornite', v: [false, 'Fino a 25 €/m²', 'Fino a 25 €/m²', 'Fino a 50 €/m²'] },
    { label: 'Sanitari e rubinetterie', v: [false, 'Standard', 'Lusso', 'Lusso'] },
  ] },
  { name: 'Infissi e porte', rows: [
    { label: 'Infissi esterni', v: [false, 'PVC', 'Alluminio', 'Legno/alluminio'] },
    { label: 'Porte interne', v: [false, 'Cieco liscio', 'Inserti in vetro', 'Lusso, inserti in vetro'] },
    { label: 'Portoncino blindato', v: [false, 'Classe 3', 'Classe 4', 'Classe 4, serratura elettronica'] },
  ] },
  { name: 'Finiture', rows: [
    { label: 'Pareti', v: ['Decorazione classica', 'Decorazione classica', 'Effetti decorativi', 'Decorazioni e carta da parati'] },
    { label: 'Pulizia', v: ['Fine cantiere', 'Fine cantiere', 'Professionale', 'Professionale'] },
  ] },
];
export const eur = (n: number) => n.toLocaleString('it-IT', { maximumFractionDigits: 0, useGrouping: 'always' });

// EXAMPLE VALUES for the preview's presentation mode only ("Mostra dati di esempio"). Invented on purpose, shown
// only on the noindex preview with the ribbon "dati di esempio": they never reach production, JSON-LD or meta.
export const examples: Record<string, string> = {
  'N APPARTAMENTI': '300',
  'SETTIMANE PROGETTO': '4-6',
  'TEMPO DI RISPOSTA': 'entro 24 ore lavorative',
  'ZONE COPERTE': 'entro 30 km dalla sede',
};
export const exampleFor = (key: string, _b: string, _a: string, _h?: string): string | undefined => examples[key] || undefined;

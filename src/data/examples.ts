// EXAMPLE VALUES for the preview's presentation mode only ("Mostra dati di esempio"). Invented on purpose, shown
// only on the noindex preview with the ribbon "dati di esempio": they never reach production, JSON-LD or meta.
export const examples: Record<string, string> = {
  'N APPARTAMENTI': '300',
  'SETTIMANE CANTIERE 80': '12-14',
  'SETTIMANE PROGETTO': '4-6',
  'TEMPO DI RISPOSTA': 'entro 24 ore lavorative',
  'CAPITALE SOCIALE': '10.000 €',
  'MQ': '85|70|95|60|110|75|90|65',
  'ZONE COPERTE': 'entro 30 km dalla sede',
  'SAL 1': '20%',
  'SAL 2': '25%',
  'SAL 3': '25%',
  'SAL 4': '20%',
  'SAL 5': '10%',
};
export const exampleFor = (key: string, _b: string, _a: string, _h?: string): string | undefined => examples[key] || undefined;

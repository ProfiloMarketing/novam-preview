# Novam Ristrutturazioni: anteprima del nuovo sito

Anteprima temporanea su GitHub Pages, `noindex`, con banda "Anteprima": il modulo non invia dati.

- Dati veri: listino Novam 2025 (4 pacchetti, €/m²), contatti, sede, P.IVA, recensioni Google lette il 18/12/2026.
- In giallo i dati da confermare con Novam; "Mostra dati di esempio" li riempie con valori finti, solo in anteprima.
- Pagine: home, `/cantieri/` + 8 schede (dati in `src/data/lavori.ts`), `/quanto-costa-ristrutturare-casa-torino/`, `/chi-siamo/`.
- Foto: dei cantieri Novam, in `src/assets/lavori/<cantiere>/`, ritagliate per togliere il riquadro del logo. Si mostrano con `src/components/Pic.astro`.
- Stack: Astro, GSAP ScrollTrigger, Lenis, Leaflet (mappa OpenStreetMap).

```
npm install
npm run dev      # http://localhost:4341 (anteprima con .env.development)
npm run build    # dist/
```

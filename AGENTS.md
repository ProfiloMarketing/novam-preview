# Regole per chi lavora su questa anteprima (Claude, Gemini/Antigravity, Codex)

Anteprima del nuovo sito di Novam Ristrutturazioni (Stabile Srl, Torino). Un push su `main` pubblica in circa un minuto su https://profilomarketing.github.io/novam-preview/ (noindex). Ci lavorano più agenti insieme: queste regole evitano di sovrascriversi a vicenda.

## Lavorare in due sugli stessi file

1. **Una sezione = un componente.** Ogni sezione nuova sta in `src/components/<Nome>.astro`. Il suo CSS va in un `<style is:global>` dentro il componente (o in `src/styles/<nome>.css` importato dal componente), il suo JS in un `<script>` dentro il componente. I file condivisi (`src/pages/index.astro`, `src/styles/global.css`, `src/scripts/main.js`) si toccano solo per aggiungere l'import e la posizione della sezione.
2. **Prima di modificare un file, rileggilo dal disco**: un altro agente può averlo cambiato un minuto fa. Non riscriverlo da una copia vecchia.
3. **Non cambiare i componenti di un altro agente** senza dirlo. Se serve una correzione, scrivila in `NOTE-AGENTI.md` (chi, cosa, perché) oppure falla piccola e dichiarala nel messaggio di commit.
4. **Commit piccoli e solo dei tuoi file**: `git add <file>` uno per uno, mai `git add -A` o `git add .`. Prima del push `git pull` (merge, non rebase). Mai force push.
5. Prima di un push: `npm run build` senza errori.

## Contenuti: cosa si può scrivere

- **Foto e video: solo di Novam** (dal loro sito o forniti da loro). Mai immagini di altre aziende, studi o siti esteri, neanche come segnaposto: sono lavori di altri presentati come Novam. Se manca una foto, si lascia il segnaposto `[FOTO: cosa serve]`.
- **Niente fatti inventati.** Prezzi solo dal listino Novam 2025 (`src/data/prices.ts`). Tutto quello che Novam non ha confermato si scrive con `[DA CONFERMARE: cosa]` o con un segnaposto `[NOME]` (resa gialla in anteprima, via `hv()` di `src/lib/txt.ts`). Valori finti solo in `src/data/examples.ts` (modalità "dati di esempio").
- Dati verificati e loro fonte: vedi i commenti in `src/data/site.ts`, `prices.ts`, `lavori.ts`. Non toccare valori verificati senza una fonte nuova.
- Testi in italiano, chiari e concreti: niente trattini lunghi, niente "non X ma Y", niente numeri o recensioni inventati.
- Niente tecnologie che Novam non usa (es. "scansione LiDAR", "telecamera live 4G") presentate come servizio.

## Tono (deciso dal team, 2026-12-21)

Il sito parla da studio di progettazione: serio e tecnico. Dei video di Novam si usano solo quelli tecnici (`src/data/video.ts`).

Una promessa non confermata si scrive con `[SOLO SE CONFERMATO: dettaglio]`: nella build pubblica cade tutta la frase. `[DA CONFERMARE: ...]` toglie solo la nota e lascia la frase.

## Tecnica

- Home: `Stage.astro` (testi) + `src/scripts/stage/` (modello 3D, Three.js: le misure stanno solo in `plan.js`, i criteri e le fonti in `docs/criteri-impianti.md`; caricato dopo il testo; senza WebGL resta l'immagine `modello-80mq.webp`), `Weeks.astro`, `WorkIndex.astro`. Niente slider prima/dopo: le coppie di foto stanno affiancate (`Diptych.astro`).
- Stili delle pagine interne e correzioni in `src/styles/pages.css`, caricato dopo `global.css`.

- Il testo sta nell'HTML (Astro, statico): niente contenuti che compaiono solo via JS, niente preloader che copre la pagina. Ogni stato iniziale animato vale solo con `.js` e `prefers-reduced-motion: no-preference`.
- Font ospitati da noi (`@fontsource`), niente Google Fonts o CDN esterni per CSS/JS.
- Animazioni: GSAP + ScrollTrigger + Lenis già inizializzati in `src/scripts/main.js` (usa `gsap` e `ScrollTrigger` importandoli nel tuo script; non creare un secondo Lenis).
- Scroll: un link apre la pagina nuova in cima; Indietro/Avanti tornano al punto lasciato (logica in `main.js`, non duplicarla).
- Dev: `npm run dev` (porta 4341, modalità anteprima da `.env.development`).

# Criteri tecnici del modello 3D (home, "Esploso tecnico")

I testi della pagina non scrivono misure né norme (scelta del 21/12/2026): il disegno è preciso, il testo dice cosa facciamo. Le uniche misure visibili sono le quote e le superfici sulla tavola iniziale.

Appartamento tipo disegnato per il sito: 80,5 m² lordi, 68,2 netti. Non è un progetto di Novam. Le misure stanno tutte in
`src/scripts/stage/plan.js`; la build si ferma se una modifica viola uno dei criteri segnati con (controllo).
`scripts/check-stage.mjs` parte prima di ogni build e la ferma se due tubi si toccano, se uno scarico pende meno dello 0,8%
o se qualcosa sporge dal sottofondo.
Letto il 21/12/2026. Le norme UNI e CEI sono a pagamento: qui si usano fonti che le riassumono. Il tecnico di Novam deve
verificare lo schema prima che il sito vada online per i clienti.

| Tema | Criterio usato | Fonte |
|---|---|---|
| Camere | almeno 14 m² per due persone (controllo) | [DM 5/7/1975, art. 2](https://www.bosettiegatti.eu/INFO/NORME/statali/1975_dm_05_07.htm) |
| Finestre | parte apribile, telaio escluso, almeno 1/8 del pavimento (controllo) | DM 5/7/1975, art. 5 |
| Altezze | 2,70 m; 2,40 per disimpegni e bagni | DM 5/7/1975, art. 1 |
| Punti presa, Livello 1 | 20 in tutto: per stanza, con uno in meno ammesso in ogni camera (controllo) | CEI 64-8 cap. 37, da [Studio Madera](https://studiomadera.it/news/639-dotazione-minima-elettrico) ed [edilizia.com](https://www.edilizia.com/guide/dotazione-minima-impianto-elettrico-prese-punti-luce-cei-64-8/) |
| Livello 1, non disegnati | prese TV, prese dati, luce di emergenza | come sopra |
| Circuiti, Livello 1 | 3 tra 50 e 75 m² utili (4 tra 75 e 125) | come sopra |
| Quadro | generale e almeno 2 differenziali | come sopra |
| Bagno | nessuna presa nelle zone 1 e 2: 60 cm dalla doccia, fino a 2,25 m (controllo) | CEI 64-8 sez. 701, da [Cose di Casa](https://www.cosedicasa.com/ristrutturare/impianti/elettrico/limpianto-elettrico-in-bagno-95875) |
| Scarichi | WC e colonna Ø 110, bidet e doccia Ø 50, lavabo Ø 40-50, ventilazione secondaria Ø 75-90 | [dispense Univ. Ferrara](https://www.unife.it/architettura/lm.architettura/insegnamenti/progettazione-ambientale-l/materiale-didattico-2014-15-conato-fabio/dispense-impianti/impianti-idrici-pt2) (lì il valore è per la vasca: la doccia è assimilata) |
| Acqua | collettore 5 + 4 in cassetta 27 x 19 x 8 cm, Ø 16x2 per apparecchio, interasse 35 mm (nel modello 40) | [Caleffi 01371](https://www.caleffi.com/sites/default/files/media/file/01371_it.pdf) |
| Controparete WC | 15-20 cm finiti (controllo: almeno 15), qui 16 | [edilizia.com](https://www.edilizia.com/?p=96984); cassetta da 8 cm: [scheda Geberit](https://climamarket.com/cdn/shop/files/Scheda_tecnica_Geberit_Duofix_cod._111.795.00.1.pdf) |
| Massetto | galleggiante, sotto legno incollato almeno 5 cm con armatura (controllo), più 1 cm di margine: 6 cm. Sotto ceramica il minimo è 4 | [Codice di buona pratica Conpaviper](https://www.conpaviper.org/media/page/174/244/Codice-di-Buona-Pratica-rev04a-2021-blacklight.pdf), prospetti A.1, A.2, A.4 |
| Infisso | tre piani di tenuta, sul giunto primario e su quello secondario | UNI 11673-1, da [Ediltecnico](https://ediltecnico.it/103107/posa-in-opera-infissi-il-metodo-dei-tre-colori/); giunto primario: [PosaClima](https://posaclima.it/sistemi/posa/nodo-primario/) |
| Clima | macchina alta 24,5 cm con ripresa dal basso, nel controsoffitto del disimpegno | [TCL canalizzato](https://www.tcl.com/it/it/air-conditioners/duct) |

Scelte nostre, senza una fonte precisa: sottofondo di 10 cm, tappetino 0,8, solaio 20+4 in laterocemento, isolante dei tubi
di 9 mm, percorsi delle linee, posizione e altezza di attacchi, prese e collettore, tubo fumi al tetto.

Non disegnati: riscaldamento, linea del gas, prese TV e dati, luce di emergenza.

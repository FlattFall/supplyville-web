# Immagini del sito dal gioco vero

Tutte le immagini di `img/v2/` sono disegnate dal gioco (repository city-builder, clonato in /home/claude/city-builder):

- `dioramas.js` – isolette trasparenti (edifici veri su un blocchetto di terra): ogni scena si disegna due volte con l'acqua
  magenta e verde e `matte.py` toglie lo sfondo (`FREEZE` ferma il tempo così le due foto sono uguali). Uscita PNG, poi WebP.
- `city.js` – città costruita con gli strumenti del gioco (`BUILD_CITY`), usata da `shots.js` per copertina, galleria e schermo del portatile.
- `shots.js` – sfondi (copertina, campagna, città, natura del generatore vero) e foto della galleria.

Uso: `NODE_PATH=/opt/npm-tools/node_modules node tools/render/shots.js [nomi]` e `node tools/render/dioramas.js [nomi]`,
poi conversione e compressione in `img/v2/` (JPEG per le foto, WebP per le isolette).

## Versione 1.2 (img/v4/, 14/12/2026)

- `chains.js` – legge dal gioco ricette, prezzi, negozi e nomi (es/it/en) → `prueba/chains.json` per l'esploratore delle
  catene di produzione; scrive anche le icone delle merci mancanti in `img/v3/icons/`.
- `steps.js` – le 4 scene dei passi di "¿Qué es?" (`img/v4/step-*.jpg`, 1100x700 a 1,6x) e `prueba/steps.json` con la
  posizione delle etichette (in % dell'immagine, trovata disegnando con e senza l'edificio/veicolo).
- `mobile.js` – immagini nitide per il telefono: copertina `img/v4/hero-mobile.jpg` e fondo alto `img/v4/city-mobile.webp`
  (poi schiarite come le altre: luminosità 1.07, contrasto 1.04, colore 1.05).
- `gal2x.js` – foto della galleria a 2x (`img/v4/gal-*.webp` 2400x1500, `gal-*-1200.jpg` e miniature `th-*.jpg`).

## Catalogo (img/v5/, 27/12/2026)

- `catalog3-data.js` → nomi, descrizioni, misure, prezzi dal gioco (/tmp/cat/names.json e `catalog3-dims.json`)
- `catalog3.js` + `catalog3-scenes.js` → un'isoletta trasparente per ogni elemento (PNG in /tmp/cat): disegna solo i tile
  dell'isoletta su una tela trasparente, quindi non serve lo scontorno
- `catalog3_post.py` → ritaglio, WebP grandi e miniature in `img/v5/`, `prueba/catalogo.json`; `--testi` stampa i testi

## Copertina di Steam (img/v6, img/share-3.jpg)
Serve city-builder accanto a questo repository, sul ramo main (0.73 o più nuovo).
```
export NODE_PATH=/opt/npm-tools/node_modules
cp tools/render/steam-scenes.js ../city-builder/tools/steam/diorama-scenes.js     # scene con la metro nuova (finché non sono anche in city-builder)
node ../city-builder/tools/steam/diorama.js /tmp/st/dio farmland,coast,plane 6
node ../city-builder/tools/steam/diorama.js /tmp/st/dio town 12     # la città al doppio: nella copertina ci si entra dentro
node tools/render/steam.js /tmp/st/dio /tmp/st/web && python3 tools/render/steam_post.py /tmp/st/web
```

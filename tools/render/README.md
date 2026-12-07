# Immagini del sito dal gioco vero

Tutte le immagini di `img/v2/` sono disegnate dal gioco (repository city-builder, clonato in /home/claude/city-builder):

- `dioramas.js` – isolette trasparenti (edifici veri su un blocchetto di terra): ogni scena si disegna due volte con l'acqua
  magenta e verde e `matte.py` toglie lo sfondo (`FREEZE` ferma il tempo così le due foto sono uguali). Uscita PNG, poi WebP.
- `city.js` – città costruita con gli strumenti del gioco (`BUILD_CITY`), usata da `shots.js` per copertina, galleria e schermo del portatile.
- `shots.js` – sfondi (copertina, campagna, città, natura del generatore vero) e foto della galleria.

Uso: `NODE_PATH=/opt/npm-tools/node_modules node tools/render/shots.js [nomi]` e `node tools/render/dioramas.js [nomi]`,
poi conversione e compressione in `img/v2/` (JPEG per le foto, WebP per le isolette).

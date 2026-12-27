#!/usr/bin/env python3
# Porta la pagina di prova (prueba/) sul sito: copia i file alla radice sistemando percorsi, titolo e ?v=.
#   python3 tools/porta-prueba.py        poi commit, push e ramo version-X.Y (vedi CLAUDE.md, "VERSIONI DEL SITO")
# I ?v= della radice sono quelli della prova + 100 (più alti di quelli vecchi: i telefoni non tengono il CSS vecchio).
import re, pathlib
R = pathlib.Path(__file__).resolve().parent.parent; P = R / 'prueba'
FILES = ['index.html', 'site.css', 'site.js', 'anim.css', 'anim.js', 'look.css', 'explore.css', 'explore.js', 'catalogo.css', 'catalogo.js', 'transport.json', 'steps.json', 'chains.json', 'catalogo.json']
assert sorted(FILES) == sorted(f.name for f in P.iterdir()), 'file nuovi o tolti in prueba/: aggiornare FILES qui e la riga cp di pages.yml'
yml = (R / '.github/workflows/pages.yml').read_text()
assert all(f' {f} ' in yml for f in FILES), 'manca in pages.yml: ' + str([f for f in FILES if f' {f} ' not in yml])
for f in FILES:
    s = (P / f).read_text(encoding='utf-8')
    if f == 'index.html':
        for a in ['<base href="/">\n', '<meta name="robots" content="noindex, nofollow">\n', 'PRUEBA · ']:
            assert s.count(a) == 1, a; s = s.replace(a, '')
        s = re.sub(r'(prueba/[a-z]+\.(?:css|js)\?v=)(\d+)', lambda m: m[1] + str(int(m[2]) + 100), s)
    if f.endswith(('.html', '.js')): s = s.replace('prueba/', '')
    if f.endswith('.css'): s = s.replace('../img/', 'img/').replace('../fonts/', 'fonts/'); assert '../' not in s, f
    (R / f).write_text(s, encoding='utf-8')
html = (R / 'index.html').read_text()
assert 'prueba/' not in html and 'PRUEBA' not in html and html.count('?v=1') >= 8
print('ok', len(FILES), 'file')

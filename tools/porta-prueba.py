#!/usr/bin/env python3
# Porta la pagina di prova (prueba/) sul sito. Alla radice ci sono SOLO: index.html, site.css, site.js e i quattro .json.
#   python3 tools/porta-prueba.py        poi commit, push e ramo version-X.Y (vedi CLAUDE.md, "VERSIONI DEL SITO")
# Dalla 1.9 i cinque css diventano uno (site.css) e i quattro js uno (site.js), compressi con esbuild e senza i commenti:
# NON si modificano a mano, si lavora in prueba/. Il ?v= è un'impronta del contenuto: cambia da solo quando serve.
import re, pathlib, subprocess, shutil, hashlib, os
R = pathlib.Path(__file__).resolve().parent.parent; P = R / 'prueba'
CSS = ['site.css', 'anim.css', 'look.css', 'explore.css', 'catalogo.css']; JS = ['site.js', 'anim.js', 'catalogo.js', 'explore.js']   # nell'ordine di prueba/index.html
JSON = ['transport.json', 'steps.json', 'chains.json', 'catalogo.json']
assert sorted(['index.html'] + CSS + JS + JSON) == sorted(f.name for f in P.iterdir()), 'file nuovi o tolti in prueba/: aggiornare gli elenchi qui'
yml = (R / '.github/workflows/pages.yml').read_text()
assert all(f' {f} ' in yml for f in ['index.html', 'site.css', 'site.js', 'privacidad'] + JSON), 'manca un file nella riga cp di pages.yml'
ES = os.environ.get('ESBUILD') or shutil.which('esbuild') or next((x for x in ['/opt/npm-tools/node_modules/.bin/esbuild'] if os.path.exists(x)), None)
def mini(text, kind):
    cmd = ([ES] if ES else ['npx', '-y', 'esbuild@0.28.2']) + ['--minify', '--charset=utf8', '--loader=' + kind] + (['--target=es2020'] if kind == 'js' else ['--target=safari15,chrome100'])
    return subprocess.run(cmd, input=text, capture_output=True, text=True, check=True).stdout.strip() + '\n'
html = (P / 'index.html').read_text(encoding='utf-8')
order = re.findall(r'(?:href|src)="prueba/([a-z]+\.(?:css|js))\?v=\d+"', html); assert order == CSS + JS, order
css = ''.join((P / f).read_text(encoding='utf-8') + '\n' for f in CSS).replace('../img/', 'img/').replace('../fonts/', 'fonts/'); assert '../' not in css
js = ';\n'.join((P / f).read_text(encoding='utf-8') for f in JS).replace('prueba/', '')
OWNER = re.search(r"const OWNER = '([^']*)'", js).group(1)
assert os.environ.get('PROVA') or not OWNER.startswith('['), 'manca il nome del responsabile (OWNER in prueba/site.js): non si pubblica. PROVA=1 per provare qui'
subprocess.run(['python3', str(R / 'tools/privacidad.py')], check=True)
html = html.replace('{o}', OWNER).replace('{s}', 'Web3Forms')   # riga sotto il modulo, per chi non ha JavaScript
css, js = mini(css, 'css'), mini(js, 'js'); v = lambda s: hashlib.sha1(s.encode()).hexdigest()[:8]
for a in ['<base href="/">\n', '<meta name="robots" content="noindex, nofollow">\n', 'PRUEBA · ']:
    assert html.count(a) == 1, a; html = html.replace(a, '')
html = re.sub(r'<link rel="stylesheet" href="prueba/site\.css\?v=\d+">', f'<link rel="stylesheet" href="site.css?v={v(css)}">\n<script defer src="site.js?v={v(js)}"></script>', html)
html = re.sub(r'<link rel="stylesheet" href="prueba/[a-z]+\.css\?v=\d+">\n|<script src="prueba/[a-z]+\.js\?v=\d+"></script>\n', '', html)
html = re.sub(r'<!--.*?-->\n?', '', html, flags=re.S).replace('prueba/', ''); html = re.sub(r'\n\s+', '\n', html); html = re.sub(r'\n{2,}', '\n', html)
assert 'PRUEBA' not in html and html.count('<script') == 2 and html.count('stylesheet') == 1
for f, s in [('index.html', html), ('site.css', css), ('site.js', js)]: (R / f).write_text(s, encoding='utf-8')
for f in JSON: shutil.copyfile(P / f, R / f)
for f in set(CSS + JS) - {'site.css', 'site.js'}: (R / f).unlink(missing_ok=True)   # quelli di prima della 1.9
print('ok · html', len(html) // 1024, 'KB · css', len(css) // 1024, 'KB · js', len(js) // 1024, 'KB')

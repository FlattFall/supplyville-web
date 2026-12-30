#!/usr/bin/env python3
# Porta la pagina di prova (prueba/) sul sito. Alla radice ci sono SOLO: index.html, site.css, site.js e i quattro .json, più le pagine
# già tradotte it/index.html e en/index.html, robots.txt e sitemap.xml (1.15: per farsi trovare su Google nelle tre lingue).
#   python3 tools/porta-prueba.py        poi commit, push e ramo version-X.Y (vedi CLAUDE.md, "VERSIONI DEL SITO")
# Dalla 1.9 i cinque css diventano uno (site.css) e i quattro js uno (site.js), compressi con esbuild e senza i commenti:
# NON si modificano a mano, si lavora in prueba/. Il ?v= è un'impronta del contenuto: cambia da solo quando serve.
import re, pathlib, subprocess, shutil, hashlib, os, json, datetime, html as H
R = pathlib.Path(__file__).resolve().parent.parent; P = R / 'prueba'
CSS = ['site.css', 'anim.css', 'look.css', 'explore.css', 'catalogo.css']; JS = ['site.js', 'anim.js', 'catalogo.js', 'explore.js']   # nell'ordine di prueba/index.html
JSON = ['transport.json', 'steps.json', 'chains.json', 'catalogo.json']
assert sorted(['index.html'] + CSS + JS + JSON) == sorted(f.name for f in P.iterdir()), 'file nuovi o tolti in prueba/: aggiornare gli elenchi qui'
yml = (R / '.github/workflows/pages.yml').read_text()
assert all(f' {f} ' in yml for f in ['index.html', 'site.css', 'site.js', 'privacidad', 'it', 'en', 'robots.txt', 'sitemap.xml', 'jugar', 'test'] + JSON), 'manca un file nella riga cp di pages.yml'
ES = os.environ.get('ESBUILD') or shutil.which('esbuild') or next((x for x in ['/opt/npm-tools/node_modules/.bin/esbuild'] if os.path.exists(x)), None)
def mini(text, kind):
    cmd = ([ES] if ES else ['npx', '-y', 'esbuild@0.28.2']) + ['--minify', '--charset=utf8', '--loader=' + kind] + (['--target=es2020'] if kind == 'js' else ['--target=safari15,chrome100'])
    return subprocess.run(cmd, input=text, capture_output=True, text=True, check=True).stdout.strip() + '\n'
html = (P / 'index.html').read_text(encoding='utf-8')
order = re.findall(r'(?:href|src)="prueba/([a-z]+\.(?:css|js))\?v=\d+"', html); assert order == CSS + JS, order
css = ''.join((P / f).read_text(encoding='utf-8') + '\n' for f in CSS).replace('../img/', 'img/').replace('../fonts/', 'fonts/'); assert '../' not in css
js = ';\n'.join((P / f).read_text(encoding='utf-8') for f in JS).replace('prueba/', '/')
# tutti gli indirizzi partono da / : la stessa pagina e lo stesso site.js vanno bene in /, /it/ e /en/ e quando la lingua cambia senza ricaricare
root = lambda t: re.sub(r'(?<![\w./-])(img|fonts|jugar|privacidad)/', r'/\1/', t)
js = root(js)
# testi italiani e inglesi: presi da TEXT di prueba/site.js
site = (P / 'site.js').read_text(encoding='utf-8'); obj = site[site.index('const TEXT = {'):]; obj = obj[:obj.index('\n};\n') + 3]
TX = json.loads(subprocess.run(['node', '-e', obj + ';console.log(JSON.stringify(TEXT))'], capture_output=True, text=True, check=True).stdout)
OWNER = re.search(r"const OWNER = '([^']*)'", js).group(1)
subprocess.run(['python3', str(R / 'tools/privacidad.py')], check=True)
html = html.replace('PRUEBA · ', '', 1)
ELT = re.compile(r'(<(\w+)\b[^>]*\bdata-t="([^"]+)"[^>]*>)([^<]*)(?=</\2>)'); ELA = re.compile(r'aria-label="([^"]*)" data-ta="([^"]+)"')
TX['es'] = {m[3]: H.unescape(m[4]) for m in ELT.finditer(html)} | {m[2]: H.unescape(m[1]) for m in ELA.finditer(html)}
assert len(ELT.findall(html)) == html.count('data-t="') and len(ELA.findall(html)) == html.count('data-ta="'), 'un elemento con data-t deve avere dentro solo testo'
for l in ['it', 'en']: assert not set(TX['es']) - set(TX[l]), (l, 'manca la traduzione', set(TX['es']) - set(TX[l]))
js, n = re.subn(r'/\*ES\*/.*?/\*ES\*/', lambda m: 'const ES = ' + json.dumps(TX['es'], ensure_ascii=False) + ';', js, flags=re.S); assert n == 1
priv = lambda t: re.sub(r'^\S+ \{o\}\. ', lambda m: m[0].replace('{o}', OWNER) if OWNER else '', t).replace('{s}', 'Web3Forms')   # riga sotto il modulo, per chi non ha JavaScript
css, js = mini(css, 'css'), mini(js, 'js'); v = lambda s: hashlib.sha1(s.encode()).hexdigest()[:8]
for a in ['<base href="/">\n', '<meta name="robots" content="noindex, nofollow">\n']:
    assert html.count(a) == 1, a; html = html.replace(a, '')
html = re.sub(r'<link rel="stylesheet" href="prueba/site\.css\?v=\d+">', f'<link rel="stylesheet" href="/site.css?v={v(css)}">\n<script defer src="/site.js?v={v(js)}"></script>', html)
html = re.sub(r'<link rel="stylesheet" href="prueba/[a-z]+\.css\?v=\d+">\n|<script src="prueba/[a-z]+\.js\?v=\d+"></script>\n', '', html)
html = re.sub(r'<!--.*?-->\n?', '', html, flags=re.S).replace('prueba/', ''); html = root(html); html = re.sub(r'\n\s+', '\n', html); html = re.sub(r'\n{2,}', '\n', html)
assert 'PRUEBA' not in html and html.count('<script') == 2 and html.count('stylesheet') == 1
# ---------- una pagina per lingua, già tradotta, con gli indirizzi delle altre (hreflang) ----------
# descrizioni per Google e per i link condivisi (lo spagnolo è in prueba/index.html); il titolo è 'meta.title' in TEXT
WEB = 'https://www.supplyville.com'; ADDR = {'es': '/', 'it': '/it/', 'en': '/en/'}; LOC = {'es': 'es_ES', 'it': 'it_IT', 'en': 'en_US'}
META = {
    'it': ('Supplyville è un gioco per costruire città e gestire tutta la filiera, dal campo al negozio. City builder isometrico retro: demo gratis nel browser, anche sul telefono.',
           'Supplyville – City builder retro', 'Costruisci la città. Gestisci la filiera. Prova gratis la demo nel browser, anche sul telefono.'),
    'en': ('Supplyville is a city building game where you run the whole supply chain, from field to shop. Retro isometric city builder: free demo in your browser, on your phone too.',
           'Supplyville – Retro city builder', 'Build the city. Run the supply chain. Try the demo free in your browser, on your phone too.')}
# chi cerca da un paese con un'altra lingua (x-default) trova la pagina inglese
ALT = ''.join(f'<link rel="alternate" hreflang="{l}" href="{WEB}{ADDR[k]}">\n' for l, k in [('es', 'es'), ('it', 'it'), ('en', 'en'), ('x-default', 'en')])
def page(l):
    t = TX[l]; h = html
    def one(a, b, n=1):
        nonlocal h
        assert h.count(a) == n, (l, a, h.count(a)); h = h.replace(a, b)
    h = ELT.sub(lambda m: m[1] + H.escape(priv(t[m[3]]) if m[3] == 'ct.priv' else t[m[3]], quote=False), h)
    h = ELA.sub(lambda m: f'aria-label="{H.escape(t[m[2]])}" data-ta="{m[2]}"', h)
    if l != 'es':
        for name, x in zip(['name="description"', 'property="og:title"', 'property="og:description"'], META[l]):
            h, n = re.subn(rf'(<meta {name} content=")[^"]*', lambda m: m[1] + H.escape(x), h); assert n == 1, name
        one('<html lang="es">', f'<html lang="{l}">'); one(f'content="{WEB}/"', f'content="{WEB}{ADDR[l]}"'); one(f'<link rel="canonical" href="{WEB}/">', f'<link rel="canonical" href="{WEB}{ADDR[l]}">')
        h = re.sub(r'href="/privacidad/(#\w+)?"', lambda m: f'href="/privacidad/?l={l}{m[1] or ""}"', h)
    ld = {'@context': 'https://schema.org', '@graph': [
        {'@type': 'WebSite', 'name': 'Supplyville', 'url': WEB + '/'},
        {'@type': 'VideoGame', 'name': 'Supplyville', 'url': WEB + ADDR[l], 'description': H.unescape(re.search(r'<meta name="description" content="([^"]*)', h)[1]), 'image': H.unescape(re.search(r'og:image" content="([^"]*)', h)[1]),
         'genre': 'City builder', 'gamePlatform': 'Web browser', 'inLanguage': list(ADDR), 'sameAs': re.findall(r'class="soc soc-\w+" href="([^"]+)"', h)}]}
    one('<meta property="og:type"', ALT + f'<meta property="og:locale" content="{LOC[l]}">\n' + ''.join(f'<meta property="og:locale:alternate" content="{LOC[k]}">\n' for k in LOC if k != l) + '<meta property="og:type"')
    one('</head>', f'<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>\n</head>')
    one(f'data-lang="{l}">', f'data-lang="{l}" class="on" aria-current="true">')
    return h
for f, s in [('index.html', page('es')), ('it/index.html', page('it')), ('en/index.html', page('en')), ('site.css', css), ('site.js', js)]: (R / f).parent.mkdir(exist_ok=True); (R / f).write_text(s, encoding='utf-8')
# per Google: robots.txt dice dov'è l'elenco delle pagine (prueba/ e privacidad/ non ci sono: hanno noindex; non vanno vietate qui, se no Google non lo legge)
(R / 'robots.txt').write_text(f'User-agent: *\nAllow: /\n\nSitemap: {WEB}/sitemap.xml\n')
xl = ''.join(f'    <xhtml:link rel="alternate" hreflang="{l}" href="{WEB}{ADDR[k]}"/>\n' for l, k in [('es', 'es'), ('it', 'it'), ('en', 'en'), ('x-default', 'en')])
(R / 'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'
    + ''.join(f'  <url>\n    <loc>{WEB}{a}</loc>\n    <lastmod>{datetime.date.today()}</lastmod>\n{xl}  </url>\n' for a in ADDR.values()) + '</urlset>\n')
for f in JSON: shutil.copyfile(P / f, R / f)
for f in set(CSS + JS) - {'site.css', 'site.js'}: (R / f).unlink(missing_ok=True)   # quelli di prima della 1.9
print('ok · html (una lingua)', len(html) // 1024, 'KB · css', len(css) // 1024, 'KB · js', len(js) // 1024, 'KB')

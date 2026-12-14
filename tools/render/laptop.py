# Portatile del sito (sezione Jugar), disegno 2 (14/12): visto di fronte e un po' dall'alto, schermo dritto
# con l'immagine vera del gioco, base in prospettiva con tastiera e touchpad. Uso: python3 tools/render/laptop.py
import re
INK = '#14161f'
o = []
o.append('<ellipse cx="300" cy="402" rx="270" ry="16" fill="rgba(0,0,0,.28)"/>')
# coperchio
o.append('<rect x="78" y="8" width="444" height="288" rx="18" fill="url(#lid2)" stroke="%s" stroke-width="5"/>' % INK)
o.append('<rect x="84" y="14" width="432" height="276" rx="13" fill="none" stroke="#4a5070" stroke-width="2"/>')
SX, SY, SW, SH = 98, 30, 404, 252           # schermo 16:10
o.append('<rect x="%d" y="%d" width="%d" height="%d" fill="#0b0d16"/>' % (SX - 3, SY - 3, SW + 6, SH + 6))
o.append('<image href="img/v3/play-screen.jpg" x="%d" y="%d" width="%d" height="%d" preserveAspectRatio="xMidYMid slice"/>' % (SX, SY, SW, SH))
o.append('<polygon points="%d,%d %d,%d %d,%d %d,%d" fill="url(#glare2)"/>' % (SX, SY, SX + SW * .62, SY, SX + SW * .30, SY + SH, SX, SY + SH))
o.append('<circle cx="300" cy="20" r="3" fill="#5f6788"/>')
# cerniera
o.append('<rect x="70" y="294" width="460" height="10" rx="3" fill="#30354a" stroke="%s" stroke-width="4"/>' % INK)
# base (trapezio: dietro stretta, davanti larga)
BT, BB = 304, 374; TL, TR, BL, BR = 70, 530, 14, 586
def lerp(a, b, t): return a + (b - a) * t
def at(u, v):   # u 0..1 da sinistra a destra, v 0..1 da dietro a davanti
    y = lerp(BT, BB, v); xl = lerp(TL, BL, v); xr = lerp(TR, BR, v); return (lerp(xl, xr, u), y)
def quad(u0, v0, u1, v1, fill, stroke='none', sw=0):
    p = [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)]
    return '<polygon points="%s" fill="%s" stroke="%s" stroke-width="%s" stroke-linejoin="round"/>' % (' '.join('%.1f,%.1f' % q for q in p), fill, stroke, sw)
o.append('<polygon points="%d,%d %d,%d %d,%d %d,%d" fill="url(#deck2)" stroke="%s" stroke-width="5" stroke-linejoin="round"/>' % (TL, BT, TR, BT, BR, BB, BL, BB, INK))
# bordo davanti con l'incavo per aprire
o.append('<path d="M%d %d L%d %d L%d %d Q300 %d %d %d Z" fill="#9aa1b4" stroke="%s" stroke-width="5" stroke-linejoin="round"/>' % (BL, BB, BR, BB, BR - 8, BB + 14, BB + 16, BL + 8, BB + 14, INK))
o.append('<path d="M262 %d Q300 %d 338 %d" fill="none" stroke="#6d7389" stroke-width="3"/>' % (BB + 1, BB + 8, BB + 1))
# tastiera
o.append(quad(.08, .10, .92, .58, '#2a2e40', INK, 2.5))
rows = [14, 14, 13, 12, 9]
for r, n in enumerate(rows):
    v0 = .13 + r * .088; v1 = v0 + .07
    if r == 4:   # ultima fila: barra spaziatrice
        keys = [(0, 1), (1, 2), (2, 3), (3, 6.5), (6.5, 7.5), (7.5, 8.5), (8.5, 9)]
        tot = 9
    else:
        keys = [(k, k + 1) for k in range(n)]; tot = n
    for a, b in keys:
        u0 = .10 + .80 * a / tot + .004; u1 = .10 + .80 * b / tot - .004
        o.append(quad(u0, v0, u1, v1, '#5a6180'))
        o.append(quad(u0, v0, u1, v0 + .018, '#6e76a0'))
# touchpad
o.append(quad(.36, .66, .64, .93, '#c9ced9', '#8d93a6', 2.5))
# lucina accesa
o.append('<rect x="540" y="%d" width="10" height="4" rx="2" fill="#5ee06e"/>' % (BB - 12))
defs = ('<defs>'
  '<linearGradient id="lid2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d4462"/><stop offset="1" stop-color="#232739"/></linearGradient>'
  '<linearGradient id="deck2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfd4df"/><stop offset="1" stop-color="#eef0f5"/></linearGradient>'
  '<linearGradient id="glare2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity=".03"/></linearGradient>'
  '</defs>')
# coperchio in un gruppo (nella prueba si apre) e lo schermo in un altro (si accende)
o = o[:1] + ['<g class="lap-lid">'] + o[1:4] + ['<g class="lap-on">'] + o[4:6] + ['</g>'] + o[6:7] + ['</g>'] + o[7:]
svg = '<div class="lap-wrap"><svg class="lap-svg" viewBox="0 0 600 422" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Supplyville">%s%s</svg></div>' % (defs, ''.join(o))
s = open('index.html').read()
s = re.sub(r'<div class="lap-wrap">.*?</svg></div>', svg, s, flags=re.S)
open('index.html', 'w').write(s)
pass  # open('lap-test.html', 'w').write('<html><body style="margin:0;background:#fff8e7">' + svg.replace('class="lap-svg"', 'width="600"') + '</body></html>')
print('ok')

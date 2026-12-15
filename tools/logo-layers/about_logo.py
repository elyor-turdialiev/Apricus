"""Builds the About section's logo from Elio's own logo layers (images/logo/*.webp, cut by tools/logo_layers.py).
   The APRICUS wordmark is moved from inside the circle to below the laurel wreath, as Elio asked.
   Every part is revealed in its own way while you scroll (js/site.js, 'About logo'):
     rays      a circle mask grows out from the sun's centre
     mountain  rises from below its base line (clipped there)
     laurel    two wide brush strokes run from the crossing at the base up each branch to its tip
     circle    two strokes run from its open ends up to meet at the top
     wordmark  fades up under the wreath
   Output: parts/about-logo.svg, with {R} where the page's path to the site root goes."""
import json, math, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
M = json.load(open(os.path.join(ROOT, 'images/logo/layers.json')))
CX, CY, RR = 639.5, 608.7, 433.8           # the circle in the logo (fitted)
SUN = (639.5, 478.6)                       # where the rays meet (fitted)
f = lambda v: f'{v:.1f}'.rstrip('0').rstrip('.')

lx, ly, lw, lh = M['laurel']
wx, wy, ww, wh = M['word']
WORD_Y = ly + lh + 44                      # the wordmark sits under the wreath
WORD_X = CX - ww / 2
VB = (176, 146, 928, WORD_Y + wh + 24 - 146)

def pts(path):
    return 'M' + 'L'.join(f'{f(x)} {f(y)}' for x, y in path)
def arc_pts(r, a0, a1, n=80, c=(CX, CY)):
    return [(c[0] + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)), c[1] + r * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]

# laurel: from the crossing at the base, round the lower circle and up to each tip
left_branch = [(CX + 40, CY + 452)] + arc_pts(420, 92, 172)
right_branch = [(2 * CX - x, y) for x, y in left_branch]
# circle: from each open end, up to the top
ring_left = arc_pts(CR := 433.8, 171, 270)
ring_right = arc_pts(CR, 9, -90)

def img(k, x=None, y=None, cls=''):
    x0, y0, w, h = M[k]
    x = x0 if x is None else x; y = y0 if y is None else y
    return f'<image{cls} href="{{R}}images/logo/{k}.webp" x="{f(x)}" y="{f(y)}" width="{w}" height="{h}"/>'

mtn_x, mtn_y, mtn_w, mtn_h = M['mountain']
svg = (f'<svg class="ae" viewBox="{" ".join(f(v) for v in VB)}" role="img" aria-labelledby="ae-t"><title id="ae-t">The Apricus logo</title><defs>'
       f'<mask id="ae-mr" maskUnits="userSpaceOnUse" x="{VB[0]}" y="{VB[1]}" width="{VB[2]}" height="{VB[3]}"><circle class="ae-raymask" cx="{f(SUN[0])}" cy="{f(SUN[1])}" r="250" fill="#fff"/></mask>'
       f'<clipPath id="ae-mc"><rect x="{VB[0]}" y="{VB[1]}" width="{VB[2]}" height="{f(mtn_y + mtn_h - VB[1] + 1)}"/></clipPath>'
       f'<mask id="ae-ml" maskUnits="userSpaceOnUse" x="{VB[0]}" y="{VB[1]}" width="{VB[2]}" height="{VB[3]}">'
       f'<path class="ae-lm" d="{pts(left_branch)}" fill="none" stroke="#fff" stroke-width="190" stroke-linecap="round" stroke-linejoin="round"/>'
       f'<path class="ae-lm" d="{pts(right_branch)}" fill="none" stroke="#fff" stroke-width="190" stroke-linecap="round" stroke-linejoin="round"/></mask>'
       f'<mask id="ae-mo" maskUnits="userSpaceOnUse" x="{VB[0]}" y="{VB[1]}" width="{VB[2]}" height="{VB[3]}">'
       f'<path class="ae-rm" d="{pts(ring_left)}" fill="none" stroke="#fff" stroke-width="44" stroke-linecap="round"/>'
       f'<path class="ae-rm" d="{pts(ring_right)}" fill="none" stroke="#fff" stroke-width="44" stroke-linecap="round"/></mask>'
       '</defs>'
       f'<g mask="url(#ae-mr)">{img("rays")}</g>'
       f'<g clip-path="url(#ae-mc)"><g class="ae-mtn">{img("mountain")}</g></g>'
       f'<g mask="url(#ae-ml)">{img("laurel")}</g>'
       f'<g mask="url(#ae-mo)">{img("ring")}</g>'
       f'<g class="ae-word">{img("word", WORD_X, WORD_Y)}</g>'
       '</svg>')
os.makedirs(os.path.join(ROOT, 'parts'), exist_ok=True)
open(os.path.join(ROOT, 'parts/about-logo.svg'), 'w').write(svg)
print('viewBox', VB, 'word at', WORD_X, WORD_Y)

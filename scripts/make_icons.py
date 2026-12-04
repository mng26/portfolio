"""Render the MG monogram app icons and the link-preview card for Marita's site.

Letter shapes are read from src/ui/monogram.js, drawn at 4x and
downsampled for clean anti-aliasing. Output goes to public/ of the site.
"""
import re
import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter

OUT = sys.argv[1]
PAPER = (248, 238, 232)
INK = (58, 42, 46)
ROSE = (201, 143, 126)   # --mg-accent, ring and sparkle
SS = 4

# Letter shapes are read from monogram.js, so the icons can never drift from the site.
_src = open(OUT + '/../src/ui/monogram.js', encoding='utf-8').read()
_letters_block = _src[_src.index('letters: ['):_src.index('],', _src.index('letters: ['))]
LETTERS = [[tuple(map(float, p.split())) for p in re.findall(r'[ML]([\d.]+ [\d.]+)', d)]
           for d in re.findall(r"'(M[^']+Z)'", _letters_block)]
assert len(LETTERS) == 12, len(LETTERS)


def _quad(p0, p1, p2, n=10):
    return [((1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0],
             (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]) for t in (i / n for i in range(1, n + 1))]


# the four-point sparkle: four quadratic curves, as in EMBLEM.spark
SPARK = [(50, 1)] + _quad((50, 1), (50.8, 5.7), (55.5, 6.5)) + _quad((55.5, 6.5), (50.8, 7.3), (50, 12))     + _quad((50, 12), (49.2, 7.3), (44.5, 6.5)) + _quad((44.5, 6.5), (49.2, 5.7), (50, 1))


def monogram(draw, ox, oy, s, ink=INK, ring=True, bold=0.0):
    """The MG emblem (geometry from src/ui/monogram.js) at (ox, oy), s px per unit.
    bold: extra outline in units, to keep hairlines visible on small icons."""
    P = lambda x, y: (ox + x * s, oy + y * s)
    if ring:
        cx, cy = P(50, 50)
        w1 = max(1, round(1.9 * s))
        r = 44 * s + w1 / 2  # PIL strokes arcs inward; centre the stroke on r
        draw.arc([cx - r, cy - r, cx + r, cy + r], start=-80, end=260, fill=ROSE, width=w1)
        w2 = max(1, round(0.8 * s))
        r = 40 * s + w2 / 2
        draw.arc([cx - r, cy - r, cx + r, cy + r], start=0, end=360, fill=ROSE + (140,), width=w2)
        draw.polygon([P(*p) for p in SPARK], fill=ROSE)
    ow = round(bold * s)
    for shape in LETTERS:
        draw.polygon([P(*p) for p in shape], fill=ink, outline=ink if ow else None, width=max(ow, 1))


def icon(size, name, rounded=True):
    big = size * SS
    img = Image.new('RGBA', (big, big), (0, 0, 0, 0))
    d = ImageDraw.Draw(img, 'RGBA')
    if rounded:
        d.rounded_rectangle([0, 0, big - 1, big - 1], radius=big * 0.22, fill=PAPER + (255,))
    else:
        d.rectangle([0, 0, big, big], fill=PAPER + (255,))
    # maskable-safe: keep the mark inside the central 80%
    pad = big * 0.1
    monogram(d, pad, pad, (big - 2 * pad) / 100, bold=0.5 if size < 256 else 0.0)
    img.resize((size, size), Image.LANCZOS).save(f'{OUT}/{name}')


icon(192, 'icon-192.png')
icon(512, 'icon-512.png')
icon(512, 'icon-maskable-512.png', rounded=False)
icon(180, 'apple-touch-icon.png', rounded=False)

# --- link preview card, 1200 x 630 -------------------------------------------
W, H = 1200 * 2, 630 * 2
card = Image.new('RGB', (W, H), PAPER)
d = ImageDraw.Draw(card, 'RGBA')
# warm glow, top right: blend a blurred sun-coloured layer into the paper
sun = Image.new('RGB', (W, H), PAPER)
ImageDraw.Draw(sun).ellipse([W * 0.55, -H * 0.5, W * 1.3, H * 0.7], fill=(255, 212, 198))
card = sun.filter(ImageFilter.GaussianBlur(170))
d = ImageDraw.Draw(card, 'RGBA')
monogram(d, 150, 110, 3.3)

F = 'C:/Windows/Fonts/'
serif_b = ImageFont.truetype(F + 'georgia.ttf', 150)
serif_i = ImageFont.truetype(F + 'georgiai.ttf', 58)
sans = ImageFont.truetype(F + 'segoeui.ttf', 50)

d.text((150, 560), 'Marita Gereige', font=serif_b, fill=INK)
d.rectangle([150, 762, 330, 766], fill=ROSE)
d.text((150, 810), 'Electrical and Computer Engineering', font=serif_i, fill=(161, 85, 79))
d.text((150, 890), 'American University of Beirut', font=serif_i, fill=(161, 85, 79))
d.text((150, 1050), 'Explore the portfolio as a little 3D campus', font=sans, fill=(109, 86, 90))
card.resize((1200, 630), Image.LANCZOS).save(f'{OUT}/og-image.png', optimize=True)
print('ok')

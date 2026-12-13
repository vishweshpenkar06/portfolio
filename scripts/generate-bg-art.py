"""Generate Night Build pixel-art background set for section surfaces (P36).

Run: python3 scripts/generate-bg-art.py
Outputs (palette-quantized PNGs in public/art/):
  plum-tile.png    512x512 seamless-ish dither tile for plum sections
  paper-tile.png   512x512 cream paper grain tile for light sections
  arcade-wall.png  1920x900 dark arcade wall + skyline (Builds section)
  dawn-wide.png    1920x900 sunrise skyline (footer backdrop)
All art is procedural pixel rects drawn here — original, generated in code.
"""
from pathlib import Path
import random

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "art"
OUT.mkdir(parents=True, exist_ok=True)
rng = random.Random(20261213)

def save(im, name):
    q = im.quantize(colors=160, method=Image.Quantize.MEDIANCUT)
    q.save(OUT / name, optimize=True)
    print(name, (OUT / name).stat().st_size // 1024, "KB")

# ── plum dither tile ──────────────────────────────────────────────────────────
im = Image.new("RGB", (512, 512), (42, 33, 66))
d = ImageDraw.Draw(im)
for _ in range(2600):
    x, y = rng.randrange(512), rng.randrange(512)
    c = rng.choice([(36, 27, 56), (52, 42, 82), (58, 48, 92)])
    d.point((x, y), fill=c)
for _ in range(60):  # sparse stars/sparks
    x, y = rng.randrange(512), rng.randrange(512)
    d.rectangle([x, y, x + 2, y + 2], fill=(248, 204, 71) if rng.random() > 0.6 else (185, 174, 230))
# faint pixel grid crosses (very subtle)
for gx in range(0, 512, 64):
    for gy in range(0, 512, 64):
        d.rectangle([gx - 1, gy, gx + 2, gy + 3], fill=(47, 54, 112))
        d.rectangle([gx, gy - 1, gx + 3, gy + 2], fill=(47, 54, 112))
save(im, "plum-tile.png")

# ── paper grain tile ──────────────────────────────────────────────────────────
im = Image.new("RGB", (512, 512), (255, 247, 230))
d = ImageDraw.Draw(im)
for _ in range(3200):
    x, y = rng.randrange(512), rng.randrange(512)
    c = rng.choice([(232, 217, 184), (255, 252, 240), (240, 227, 196), (226, 208, 172)])
    d.rectangle([x, y, x + rng.choice([1, 2]), y + 1], fill=c)
for gy in range(0, 512, 64):  # faint rule lines
    d.line([(0, gy), (512, gy)], fill=(243, 223, 188), width=1)
for _ in range(24):  # tiny warm specks
    x, y = rng.randrange(512), rng.randrange(512)
    d.rectangle([x, y, x + 2, y + 2], fill=(242, 155, 56))
save(im, "paper-tile.png")

def skyline(d, W, base, col_a, col_b, min_h, max_h, win_p, seed):
    r = random.Random(seed)
    x = -10
    while x < W + 20:
        bw = r.randint(70, 170)
        bh = r.randint(min_h, max_h)
        top = base - bh
        d.rectangle([x, top, x + bw * 0.62, base], fill=col_a)
        d.rectangle([x + bw * 0.62, top, x + bw, base], fill=col_b)
        d.rectangle([x, top, x + bw, top + 4], fill=col_b)
        if r.random() > 0.45:
            d.rectangle([x + bw * 0.2, top - 14, x + bw * 0.2 + 24, top], fill=col_b)
        if r.random() > 0.7:
            d.rectangle([x + bw * 0.7, top - 26, x + bw * 0.7 + 4, top], fill=col_b)
        for wy in range(int(top) + 12, base - 14, 20):
            for wx in range(int(x) + 10, int(x + bw) - 10, 18):
                if r.random() > win_p:
                    d.rectangle([wx, wy, wx + 7, wy + 9], fill=(255, 209, 102) if r.random() > 0.12 else (92, 200, 255))
        x += bw + r.randint(4, 18)

# ── arcade wall (Builds backdrop) ─────────────────────────────────────────────
W, H = 1920, 900
im = Image.new("RGB", (W, H), (21, 17, 31))
d = ImageDraw.Draw(im)
for y in range(H):  # vertical plum gradient in bands
    f = y / H
    col = (21 + int(21 * f), 17 + int(16 * f), 31 + int(35 * f))
    d.line([(0, y), (W, y)], fill=col)
for _ in range(160):  # stars top half
    x, y = rng.randrange(W), rng.randrange(int(H * 0.4))
    d.rectangle([x, y, x + 3, y + 3], fill=(242, 240, 255))
# LED dot strip near top (arcade marquee vibe, dim so cards pop)
for i, x in enumerate(range(40, W - 40, 56)):
    d.rectangle([x, 26, x + 18, 34], fill=(248, 204, 71) if i % 3 else (116, 196, 140))
skyline(d, W, H, (47, 54, 112), (35, 40, 89), 160, 340, 0.55, 7)
skyline(d, W, H, (20, 24, 54), (13, 16, 43), 90, 230, 0.4, 21)
d.rectangle([0, H - 26, W, H], fill=(15, 18, 38))
save(im, "arcade-wall.png")

# ── dawn wide (footer backdrop) ───────────────────────────────────────────────
im = Image.new("RGB", (W, H), (42, 33, 66))
d = ImageDraw.Draw(im)
for y in range(H):  # night → violet → peach bands
    f = y / H
    if f < 0.5:
        col = tuple(int(a + (b - a) * (f / 0.5)) for a, b in zip((21, 17, 31), (107, 91, 149)))
    else:
        col = tuple(int(a + (b - a) * ((f - 0.5) / 0.5)) for a, b in zip((107, 91, 149), (255, 158, 122)))
    d.line([(0, y), (W, y)], fill=col)
for _ in range(120):  # stars fading upper area
    x, y = rng.randrange(W), rng.randrange(int(H * 0.45))
    d.rectangle([x, y, x + 3, y + 3], fill=(242, 240, 255))
# pixel sun low-right with halo rings
sx, sy, sr = 1380, 620, 92
for rr, col in ((sr + 34, (255, 190, 110)), (sr + 18, (255, 209, 102))):
    d.ellipse([sx - rr, sy - rr, sx + rr, sy + rr], fill=col)
d.ellipse([sx - sr, sy - sr, sx + sr, sy + sr], fill=(248, 204, 71))
d.ellipse([sx - sr + 18, sy - sr + 20, sx - sr + 44, sy - sr + 44], fill=(240, 178, 80))
# clouds silhouettes
for cx0, cy0, cs in ((280, 180, 1.2), (900, 120, 0.9), (1500, 260, 1.1)):
    d.rectangle([cx0 + 26 * cs, cy0 - 12 * cs, cx0 + 110 * cs, cy0 + 6 * cs], fill=(58, 42, 92))
    d.rectangle([cx0, cy0, cx0 + 140 * cs, cy0 + 20 * cs], fill=(42, 33, 66))
# birds
for bx, by in ((430, 210), (520, 250), (1120, 170)):
    d.line([(bx - 16, by - 6), (bx, by)], fill=(255, 247, 230), width=4)
    d.line([(bx, by), (bx + 16, by - 6)], fill=(255, 247, 230), width=4)
skyline(d, W, H, (58, 48, 92), (42, 33, 66), 120, 260, 0.7, 31)
skyline(d, W, H, (20, 24, 54), (13, 16, 43), 70, 180, 0.5, 53)
d.rectangle([0, H - 22, W, H], fill=(13, 16, 43))
save(im, "dawn-wide.png")
print("done")

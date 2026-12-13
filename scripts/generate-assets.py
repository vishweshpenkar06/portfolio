"""Generate public/og.png (1200x630 pixel skyline) and app/icon.png (Bit head favicon).

Run: python3 scripts/generate-assets.py
Drawn at quarter size and upscaled NEAREST for a chunky pixel look.
"""
import random
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
NIGHT_900 = (15, 18, 38)
NIGHT_700 = (27, 32, 69)
NIGHT_500 = (47, 54, 112)
HAZE = (107, 91, 149)
SPARK = (255, 209, 102)
BEAM = (92, 200, 255)
INK = (242, 240, 255)
DIM = (185, 182, 214)

# ---------- OG image (300x158 -> 1200x632) ----------
W, H = 300, 158
img = Image.new("RGB", (W, H), NIGHT_900)
d = ImageDraw.Draw(img)
rng = random.Random(20261213)

for _ in range(90):  # stars
    x, y = rng.randrange(W), rng.randrange(70)
    d.point((x, y), fill=INK if rng.random() > 0.3 else DIM)

# moon
d.rectangle([248, 10, 266, 28], fill=SPARK)
d.rectangle([260, 14, 268, 24], fill=NIGHT_900)

# far skyline
x = -4
while x < W:
    bw = rng.randint(22, 44)
    bh = rng.randint(34, 74)
    d.rectangle([x, 128 - bh, x + bw, 128], fill=NIGHT_500)
    for _ in range(bw * bh // 320):
        wx, wy = x + rng.randint(2, max(3, bw - 4)), 128 - bh + rng.randint(3, max(4, bh - 5))
        d.rectangle([wx, wy, wx + 2, wy + 3], fill=SPARK if rng.random() > 0.4 else NIGHT_700)
    x += bw + rng.randint(2, 8)

# near rooftops
x = -6
while x < W:
    bw = rng.randint(30, 58)
    bh = rng.randint(18, 40)
    d.rectangle([x, 146 - bh, x + bw, 146], fill=NIGHT_700)
    d.rectangle([x + bw // 4, 146 - bh - 6, x + bw // 4 + 7, 146 - bh], fill=NIGHT_700)  # water tank
    d.rectangle([x + bw - 8, 146 - bh - 9, x + bw - 6, 146 - bh], fill=NIGHT_500)  # antenna
    if rng.random() > 0.45:
        d.rectangle([x + 4, 146 - bh + 6, x + 8, 146 - bh + 11], fill=SPARK)
    x += bw + rng.randint(3, 10)

# rooftop floor + Bit silhouette (simple blocks) bottom-left
d.rectangle([0, 146, W, H], fill=NIGHT_700)
d.rectangle([0, 146, W, 148], fill=NIGHT_500)
bx, by = 22, 122
d.rectangle([bx, by, bx + 20, by + 13], outline=BEAM, width=2)
d.rectangle([bx + 3, by + 4, bx + 17, by + 9], fill=BEAM)
d.rectangle([bx + 9, by - 3, bx + 11, by], fill=DIM)
d.point((bx + 10, by - 4), fill=SPARK)
d.rectangle([bx + 4, by + 13, bx + 16, by + 21], fill=HAZE)
d.rectangle([bx + 5, by + 21, bx + 9, by + 24], fill=NIGHT_500)
d.rectangle([bx + 12, by + 21, bx + 16, by + 24], fill=NIGHT_500)

# title text
try:
    font_big = ImageFont.truetype("/usr/share/fonts/TTF/DejaVuSans-Bold.ttf", 21)
    font_small = ImageFont.truetype("/usr/share/fonts/TTF/DejaVuSans.ttf", 8)
except OSError:
    font_big = ImageFont.load_default()
    font_small = font_big

d.text((18, 58), "VISHWESH PENKAR", font=font_big, fill=INK)
d.text((19, 84), "AI/ML and Full-Stack Projects", font=font_small, fill=DIM)
d.text((19, 96), "NAVI MUMBAI - NIGHT BUILD", font=font_small, fill=SPARK)

og = img.resize((1200, 632), Image.Resampling.NEAREST)
og.save(ROOT / "public" / "og.png")
print("wrote public/og.png")

# ---------- Favicon: Bit head (16x16) ----------
ico = Image.new("RGB", (16, 16), NIGHT_900)
di = ImageDraw.Draw(ico)
di.rectangle([1, 2, 14, 13], outline=NIGHT_500, width=1)
di.rectangle([2, 3, 13, 12], fill=NIGHT_700)
di.rectangle([3, 5, 12, 9], fill=BEAM)
di.rectangle([4, 6, 6, 8], fill=INK)
di.rectangle([7, 0, 8, 2], fill=DIM)
di.point((7, 0), fill=SPARK)
ico = ico.resize((64, 64), Image.Resampling.NEAREST)
ico.save(ROOT / "app" / "icon.png")
print("wrote app/icon.png")

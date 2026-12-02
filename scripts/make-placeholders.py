#!/usr/bin/env python3
"""Draw abstract placeholder artwork in the site's style (navy + one teal accent).

These stand in for the AI-generated images described in assets/image-prompts.md.
Output: assets/generated/<name>.png at the source size. Then run `npm run images`
to produce the WebP/JPEG variants in public/images/.

Replace any PNG in assets/generated/ with a real generated image of the same
name and aspect ratio, and re-run `npm run images`.
"""
import math
import os
import random

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

BG = (11, 18, 32)        # #0b1220
ACCENT = (20, 184, 166)  # #14b8a6
OUT = os.path.join(os.path.dirname(__file__), "..", "assets", "generated")


def base(w, h, glow_xy=(0.75, 0.4), glow_r=0.6, strength=0.22):
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    cx, cy = glow_xy[0] * w, glow_xy[1] * h
    d = np.sqrt(((xx - cx) / (glow_r * w)) ** 2 + ((yy - cy) / (glow_r * w)) ** 2)
    g = np.clip(1 - d, 0, 1) ** 2 * strength
    img = np.zeros((h, w, 3), np.float32)
    for i in range(3):
        img[..., i] = BG[i] * (1 - g) + ACCENT[i] * g
    rng = np.random.default_rng(7)
    img += rng.normal(0, 1.6, img.shape)  # faint grain
    return Image.fromarray(np.clip(img, 0, 255).astype(np.uint8))


def a(alpha):
    return ACCENT + (int(alpha * 255),)


def glow_layer(size, draw_fn, blur=6):
    layer = Image.new("RGBA", size, (0, 0, 0, 0))
    draw_fn(ImageDraw.Draw(layer))
    soft = layer.filter(ImageFilter.GaussianBlur(blur))
    return Image.alpha_composite(soft, layer)


def patent_hero():
    w, h = 1600, 900
    img = base(w, h, (0.72, 0.45), 0.7, 0.25).convert("RGBA")
    random.seed(11)
    nodes = []
    for _ in range(46):
        x = random.gauss(0.68, 0.17) * w
        y = random.uniform(0.08, 0.92) * h
        if 0.32 * w < x < w * 0.98:
            nodes.append((x, y))

    def draw(d):
        for i, (x1, y1) in enumerate(nodes):
            for x2, y2 in nodes[i + 1:]:
                dist = math.hypot(x1 - x2, y1 - y2)
                if dist < 210:
                    d.line([(x1, y1), (x2, y2)], fill=a(0.32 * (1 - dist / 210) + 0.06), width=2)
        for x, y in nodes:
            r = random.choice([3, 4, 5, 7])
            d.ellipse([x - r, y - r, x + r, y + r], fill=a(0.9))
        for x, y in random.sample(nodes, 6):
            for k, rr in enumerate((22, 40, 60)):
                d.ellipse([x - rr, y - rr, x + rr, y + rr], outline=a(0.28 - k * 0.08), width=2)

    img = Image.alpha_composite(img, glow_layer((w, h), draw, 5))
    img.convert("RGB").save(os.path.join(OUT, "patent-hero.png"))


def about_bg():
    w, h = 1600, 900
    img = base(w, h, (0.9, 0.2), 0.55, 0.16).convert("RGBA")
    random.seed(5)
    grid = 40

    def draw(d):
        for _ in range(70):
            x = random.randrange(w // 2, w, grid)
            y = random.randrange(0, h, grid)
            pts = [(x, y)]
            for _ in range(random.randint(2, 5)):
                if random.random() < 0.5:
                    x += random.choice([-1, 1]) * grid * random.randint(1, 4)
                else:
                    y += random.choice([-1, 1]) * grid * random.randint(1, 3)
                pts.append((x, y))
            fade = max(0.05, min(1, (pts[0][0] - w * 0.45) / (w * 0.55)))
            d.line(pts, fill=a(0.35 * fade), width=2, joint="curve")
            ex, ey = pts[-1]
            d.ellipse([ex - 5, ey - 5, ex + 5, ey + 5], outline=a(0.6 * fade), width=2)

    img = Image.alpha_composite(img, glow_layer((w, h), draw, 4))
    img.convert("RGB").save(os.path.join(OUT, "about-bg.png"))


def music_wave():
    w, h = 1200, 675
    img = base(w, h, (0.5, 0.5), 0.6, 0.2).convert("RGBA")

    def draw(d):
        for k in range(9):
            amp = 40 + k * 14
            freq = 1.6 + k * 0.35
            phase = k * 0.7
            pts = []
            for x in range(0, w + 1, 4):
                t = x / w
                env = math.sin(math.pi * t) ** 1.5
                y = h / 2 + amp * env * math.sin(2 * math.pi * freq * t + phase) * math.cos(1.3 * t + k)
                pts.append((x, y))
            d.line(pts, fill=a(0.85 - k * 0.08), width=3 if k < 3 else 2)

    img = Image.alpha_composite(img, glow_layer((w, h), draw, 7))
    img.convert("RGB").save(os.path.join(OUT, "music-wave.png"))


def divider():
    w, h = 1920, 240
    img = base(w, h, (0.5, 0.5), 0.45, 0.3).convert("RGBA")

    def draw(d):
        for y, al in ((h * 0.35, 0.12), (h * 0.5, 0.22), (h * 0.65, 0.12)):
            d.line([(0, y), (w, y)], fill=a(al), width=1)

    img = Image.alpha_composite(img, glow_layer((w, h), draw, 2))
    img.convert("RGB").save(os.path.join(OUT, "divider.png"))


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    patent_hero()
    about_bg()
    music_wave()
    divider()
    print("Placeholders written to assets/generated/")

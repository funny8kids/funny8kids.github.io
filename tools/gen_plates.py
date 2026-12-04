"""
Generate the SHADOW TRACK visual plates.

Three plates for the three case studies, one og cover. Each plate is drawn in
the site's own language: two tracks (warm human / cool agent) moving through a
dark field, plus the generative emblem of the project as a watermark.

Everything translucent is drawn on its own RGBA layer and composited, so the
alpha survives the final RGB/WebP encode.
"""
import math, os, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'img')
os.makedirs(OUT, exist_ok=True)

W, H = 1600, 1000
BG0 = np.array([10, 11, 18], dtype=float)
BG1 = np.array([5, 6, 9], dtype=float)
A = (255, 182, 92)
B = (79, 216, 255)
V = (138, 107, 255)


def canvas():
    yy, xx = np.mgrid[0:H, 0:W]
    t = yy / H
    base = BG0[None, None, :] * (1 - t[..., None]) + BG1[None, None, :] * t[..., None]
    gx = (xx - W * 0.72) / (W * 0.62)
    gy = (yy - H * 0.42) / (H * 0.62)
    base = base + np.exp(-(gx ** 2 + gy ** 2) * 1.7)[..., None] * np.array([26, 22, 30]) * 0.55
    gx2 = (xx - W * 0.16) / (W * 0.5)
    gy2 = (yy - H * 0.78) / (H * 0.5)
    base = base + np.exp(-(gx2 ** 2 + gy2 ** 2) * 2.2)[..., None] * np.array([22, 16, 8]) * 0.5
    rng = np.random.default_rng(7)
    base = base + rng.normal(0, 2.6, (H, W, 1))
    return Image.fromarray(np.clip(base, 0, 255).astype(np.uint8)).convert('RGBA')


def layer():
    lay = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    return lay, ImageDraw.Draw(lay)


def glow_line(draw, pts, color, width, passes=5):
    for i in range(passes, 0, -1):
        w = width * (1 + i * 0.9)
        a = int(130 / (i * 1.25))
        draw.line(pts, fill=color + (a,), width=int(w), joint='curve')


def sigil(img, seed, size, cx, cy, alpha=26):
    rnd = random.Random(seed)
    patch = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(patch)
    c = size / 2
    spokes = 5 + rnd.randrange(5)
    gap = 0.18 + rnd.random() * 0.22
    a0 = rnd.random() * math.tau
    for i in range(spokes):
        start = a0 + i * (math.tau / spokes)
        sweep = (math.tau / spokes) * (1 - gap)
        r = c * (0.62 + rnd.random() * 0.3)
        d.arc([c - r, c - r, c + r, c + r], math.degrees(start), math.degrees(start + sweep),
              fill=A + (alpha,), width=2)
    ticks = 7 + rnd.randrange(6)
    for j in range(ticks):
        ang = a0 * 0.7 + j * (math.tau / ticks)
        ri = c * (0.2 + rnd.random() * 0.16)
        ro = ri + c * (0.06 + rnd.random() * 0.12)
        d.line([c + ri * math.cos(ang), c + ri * math.sin(ang),
                c + ro * math.cos(ang), c + ro * math.sin(ang)], fill=B + (alpha,), width=2)
    d.ellipse([c - 5, c - 5, c + 5, c + 5], fill=V + (alpha + 24,))
    patch = patch.rotate(rnd.random() * 40, resample=Image.BICUBIC)
    img.alpha_composite(patch, (int(cx - c), int(cy - c)))


def scanlines(img, step=5, alpha=8):
    lay, d = layer()
    for y in range(0, H, step):
        d.line([(0, y), (W, y)], fill=(255, 255, 255, alpha), width=1)
    img.alpha_composite(lay)


def vignette(img, strength=150):
    yy, xx = np.mgrid[0:H, 0:W]
    gx = (xx - W / 2) / (W / 2)
    gy = (yy - H / 2) / (H / 2)
    r = np.sqrt(gx ** 2 + gy ** 2)
    m = np.clip((r - 0.55) / 0.85, 0, 1) ** 1.6
    arr = np.array(img.convert('RGB')).astype(float)
    arr *= (1 - m[..., None] * strength / 255.0)
    return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))


def save(img, name):
    img.convert('RGB').save(os.path.join(OUT, name), 'WEBP', quality=90, method=6)
    print('wrote', name)


def plate_flow(seed=11):
    img = canvas()
    rnd = random.Random(seed)
    nodes = [(rnd.uniform(W * 0.08, W * 0.94), rnd.uniform(H * 0.12, H * 0.9)) for _ in range(78)]

    link, ld = layer()
    for i, p in enumerate(nodes):
        for q in nodes[i + 1:]:
            dist = math.hypot(p[0] - q[0], p[1] - q[1])
            if dist < 190:
                ld.line([p, q], fill=(150, 168, 210, int(40 * (1 - dist / 190))), width=1)
    img.alpha_composite(link.filter(ImageFilter.GaussianBlur(0.4)))

    dots, dd = layer()
    for p in nodes:
        r = rnd.uniform(2.0, 6.5)
        col = A if rnd.random() < 0.32 else (210, 218, 236)
        dd.ellipse([p[0] - r, p[1] - r, p[0] + r, p[1] + r], fill=col + (rnd.randint(120, 225),))
    img.alpha_composite(dots)

    tr, td = layer()
    for col, phase, amp, wid, alpha in ((A, 0.0, 90, 3, 210), (B, 1.9, 74, 2, 165)):
        pts = [(x, H * 0.54 + math.sin(x * 0.0042 + phase) * amp
                + math.sin(x * 0.011 + phase * 2) * amp * 0.22) for x in range(0, W + 6, 6)]
        glow_line(td, pts, col, wid, passes=6)
    img.alpha_composite(tr)

    sigil(img, seed, 520, W * 0.26, H * 0.60, alpha=24)
    scanlines(img, 5, 7)
    save(vignette(img), 'plate-neural-canyon.webp')


def plate_ring(seed=29):
    img = canvas()
    lay, d = layer()
    cx, cy = W * 0.5, H * 0.5
    for ring, r, col, wid, alpha in ((0, 300, (120, 140, 190), 2, 55), (1, 236, (120, 140, 190), 1, 34),
                                     (2, 176, V, 2, 62), (3, 120, V, 1, 40)):
        for k in range(72):
            a0 = k * 5 + (ring * 2.2)
            d.arc([cx - r, cy - r, cx + r, cy + r], a0, a0 + 3.4, fill=col + (alpha,), width=wid)
    r = 236
    a0, a1 = 18, 322
    d.arc([cx - r, cy - r, cx + r, cy + r], a0, a1, fill=A + (200,), width=3)
    d.arc([cx - r, cy - r, cx + r, cy + r], a1, a0 + 360, fill=A + (45,), width=1)
    for k in range(64):
        ang = math.radians(a0 + (a1 - a0) * k / 63)
        rr = r + 26 + math.sin(k * 0.4) * 10
        d.ellipse([cx + rr * math.cos(ang) - 2.4, cy + rr * math.sin(ang) - 2.4,
                   cx + rr * math.cos(ang) + 2.4, cy + rr * math.sin(ang) + 2.4], fill=A + (170,))
    pts = [(x, H * 0.5 + math.sin(x * 0.006 + 1.2) * 120
            * math.exp(-((x - W * 0.5) / (W * 0.4)) ** 2)) for x in range(0, W + 6, 5)]
    glow_line(d, pts, B, 2, passes=6)
    img.alpha_composite(lay)

    sigil(img, seed, 460, W * 0.5, H * 0.5, alpha=20)
    scanlines(img, 5, 7)
    save(vignette(img), 'plate-self-healing.webp')


def plate_dune(seed=47):
    img = canvas()
    lay, d = layer()
    sun = (W * 0.62, H * 0.44)
    for i in range(26, 0, -1):
        r = i * 7.5
        d.ellipse([sun[0] - r, sun[1] - r, sun[0] + r, sun[1] + r], fill=A + (max(0, 4 - i // 6),))
    for i in range(9):
        base = H * (0.60 + i * 0.048)
        amp = 26 + i * 9
        pts = [(x, base + math.sin(x * 0.0035 + i * 1.4 + seed) * amp
                + math.sin(x * 0.011 + i) * amp * 0.28) for x in range(0, W + 8, 8)]
        shade = 16 + i * 8
        d.line(pts, fill=(shade + 12, shade + 5, shade, 170), width=2)
    rnd = random.Random(seed)
    for _ in range(900):
        x = rnd.uniform(0, W)
        y = rnd.uniform(H * 0.3, H)
        r = rnd.uniform(0.4, 1.8)
        d.ellipse([x - r, y - r, x + r, y + r], fill=A + (rnd.randint(16, 70),))
    pts = [(x, H * 0.74 + math.sin(x * 0.0028 + 0.6) * 40) for x in range(0, W + 6, 6)]
    glow_line(d, pts, B, 2, passes=5)
    img.alpha_composite(lay)

    sigil(img, seed, 420, W * 0.25, H * 0.34, alpha=20)
    scanlines(img, 5, 6)
    save(vignette(img), 'plate-red-silence.webp')


def og_cover():
    img = canvas()
    lay, d = layer()
    for col, phase, amp in ((A, 0.0, 120), (B, 1.9, 96)):
        pts = [(x, H * 0.60 + math.sin(x * 0.0038 + phase) * amp
                + math.sin(x * 0.010 + phase * 2) * amp * 0.25) for x in range(0, W + 6, 6)]
        glow_line(d, pts, col, 4, passes=6)
    img.alpha_composite(lay)
    sigil(img, 91, 620, W * 0.5, H * 0.42, alpha=28)
    scanlines(img, 4, 6)
    save(vignette(img, 120), 'shadow-track-og.webp')


if __name__ == '__main__':
    plate_flow()
    plate_ring()
    plate_dune()
    og_cover()


#!/usr/bin/env python
"""Procedural material textures for the cabinet: oak, felt, paper, brass.

Every map is periodic (built from FFT-filtered noise), so it tiles without seams in
both CSS backgrounds and three.js textures. Development-only: the site ships the WebP
output in assets/img/tex/.

Run:  python tools/gen_materials.py
"""
import os

import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets", "img", "tex")

RNG = np.random.default_rng(20261205)


def fbm(h, w, beta=2.0, stretch=1.0):
    """Periodic fractal noise in [0,1].

    stretch > 1 elongates features along x (low frequency along the grain, high across
    it), which is what turns plain noise into wood fibre or brushed metal.
    """
    fy = np.fft.fftfreq(h)[:, None] * h
    fx = np.fft.fftfreq(w)[None, :] * w * stretch
    r = np.sqrt(fx * fx + fy * fy)
    r[0, 0] = 1.0
    filt = 1.0 / np.power(r, beta / 2.0)
    filt[0, 0] = 0.0
    spec = np.fft.fft2(RNG.standard_normal((h, w))) * filt
    n = np.real(np.fft.ifft2(spec))
    n -= n.min()
    n /= max(n.max(), 1e-9)
    return n


def hex_rgb(v):
    v = v.lstrip("#")
    return np.array([int(v[i:i + 2], 16) for i in (0, 2, 4)], dtype=np.float64)


def mix(a, b, t):
    return a + (b - a) * t[..., None]


def save(arr, name, quality=82):
    img = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), "RGB")
    path = os.path.join(OUT, name)
    img.save(path, "WEBP", quality=quality, method=6)
    print("%-22s %7.1f KB  %dx%d" % (name, os.path.getsize(path) / 1024, img.width, img.height))


def oak(size=1024, boards=4):
    """Glued-up oak panel, grain along x.

    Four boards per tile, each with its own ring count, phase, tone and hue, so the
    panel reads as joinery rather than as a striped sheet. Rings are a sawtooth
    (pale earlywood, dark latewood, hard reset), warped so they arch like flat-sawn
    figure; pores are short dark dashes; rays are pale flecks.
    """
    h = w = size
    bh = h // boards
    y, x = np.mgrid[0:bh, 0:w].astype(np.float64)
    out = np.zeros((h, w, 3))

    light, mid, dark = hex_rgb("#d0a673"), hex_rgb("#a87c48"), hex_rgb("#6f4b2a")

    for b in range(boards):
        tone_off = RNG.uniform(-0.085, 0.085)
        hue = RNG.uniform(-1.0, 1.0)
        n_rings = int(RNG.integers(7, 13))
        phase = RNG.uniform(0.0, 1.0)

        arch = fbm(bh, w, beta=3.6, stretch=1.6)
        wave = fbm(bh, w, beta=2.8, stretch=6.0)
        p = (y / bh) * n_rings + phase + 2.6 * (arch - 0.5) + 0.9 * (wave - 0.5)
        r = p - np.floor(p)
        late = np.power(r, 2.6)                       # slow rise, hard reset
        late *= 0.55 + 0.45 * np.clip(fbm(bh, w, beta=2.4, stretch=5.0) * 1.5 - 0.2, 0, 1)

        fibre = fbm(bh, w, beta=1.0, stretch=34.0)
        fine = fbm(bh, w, beta=0.55, stretch=70.0)
        broad = fbm(bh, w, beta=3.4, stretch=2.0)

        pores = fbm(bh, w, beta=0.45, stretch=40.0)
        pores = np.clip((pores - 0.71) * 6.0, 0, 1) * (0.35 + 0.65 * (1.0 - r))
        rays = fbm(bh, w, beta=0.8, stretch=7.0)
        rays = np.clip((rays - 0.80) * 5.0, 0, 1)

        tone = 0.56 + tone_off
        tone += 0.26 * (fibre - 0.5) + 0.12 * (fine - 0.5) + 0.16 * (broad - 0.5)
        tone -= 0.24 * late
        tone -= 0.15 * pores
        tone += 0.07 * rays
        tone = np.clip(tone, 0.0, 1.0)

        col = np.where(tone[..., None] < 0.5,
                       mix(dark, mid, tone * 2.0),
                       mix(mid, light, (tone - 0.5) * 2.0))
        col *= (1.0 + 0.035 * hue * np.array([1.0, 0.15, -0.9]))  # warm/cool board drift

        edge = np.minimum(y, bh - 1 - y)
        col *= (0.90 + 0.10 * np.clip(edge / 2.0, 0, 1))[..., None]  # glue line

        out[b * bh:(b + 1) * bh] = col

    save(out, "oak.webp", 82)


def felt(size=512):
    h = w = size
    base = hex_rgb("#27372f")
    fuzz = fbm(h, w, beta=0.55)
    clump = fbm(h, w, beta=2.2)
    col = base * (0.72 + 0.52 * fuzz)[..., None] * (0.88 + 0.24 * clump)[..., None]
    speck = fbm(h, w, beta=0.35)
    speck = np.clip((speck - 0.80) * 6.0, 0, 1)
    col += speck[..., None] * np.array([26.0, 38.0, 30.0])
    save(col, "felt.webp", 90)


def paper(size=512):
    h = w = size
    base = hex_rgb("#f2ede4")
    mottle = fbm(h, w, beta=2.6)
    fibre = fbm(h, w, beta=0.7, stretch=4.0)
    col = base * (0.955 + 0.06 * mottle)[..., None] * (0.975 + 0.045 * fibre)[..., None]
    speck = fbm(h, w, beta=0.3)
    speck = np.clip((speck - 0.86) * 7.0, 0, 1)
    col -= speck[..., None] * np.array([26.0, 28.0, 30.0])
    save(col, "paper.webp", 90)


def brass(size=512):
    h = w = size
    base = hex_rgb("#b08d4f")
    brush = fbm(h, w, beta=0.8, stretch=48.0)
    patina = fbm(h, w, beta=3.0)
    col = base * (0.80 + 0.34 * brush)[..., None]
    col = mix(col, hex_rgb("#6d5a34"), np.clip((patina - 0.55) * 1.6, 0, 0.5))
    save(col, "brass.webp", 88)


def main():
    os.makedirs(OUT, exist_ok=True)
    oak()
    felt()
    paper()
    brass()


if __name__ == "__main__":
    main()

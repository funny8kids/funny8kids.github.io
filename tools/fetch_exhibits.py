#!/usr/bin/env python
"""Fetch the real exhibit images used by the cabinet from their public repositories
and convert them to WebP. Development-only: the site never runs this.

Sources (both MIT, same owner as the site):
  funny8kids/ShadowSurf        docs/screenshots/*.png      product screenshots
  funny8kids/ai-agent-handbook docs/.gitbook/assets/*.svg  the author's own diagrams

Run:  python tools/fetch_exhibits.py
"""
import io
import os
import sys
import urllib.request

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets", "img")

RAW = "https://raw.githubusercontent.com/funny8kids/{repo}/main/{path}"
UA = {"User-Agent": "cabinet-exhibit-fetch/1.0"}

SHADOWSURF = [
    "browser-window.png",
    "console-light.png",
    "console-dark.png",
    "profile-drawer.png",
    "extensions.png",
]

HANDBOOK = [
    "cover-handbook.svg",
    "02-agent-loop.svg",
    "03-attention.svg",
    "05-mcp-architecture.svg",
    "06-rag-pipeline.svg",
    "10-eval-layers.svg",
    "16-continuous-batching.svg",
    "19-lab-react-loop-animated.svg",
]

MAX_W = 1600
QUALITY = 84


def get(url):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=40) as r:
        return r.read()


def save_webp(blob, dest):
    im = Image.open(io.BytesIO(blob))
    im = im.convert("RGB")
    if im.width > MAX_W:
        h = round(im.height * MAX_W / im.width)
        im = im.resize((MAX_W, h), Image.LANCZOS)
    im.save(dest, "WEBP", quality=QUALITY, method=6)
    return im.size


def main():
    jobs = [("ShadowSurf", "docs/screenshots/" + n, "shadowsurf", n) for n in SHADOWSURF]
    jobs += [("ai-agent-handbook", "docs/.gitbook/assets/" + n, "handbook", n) for n in HANDBOOK]

    for repo, path, folder, name in jobs:
        dest_dir = os.path.join(OUT, folder)
        os.makedirs(dest_dir, exist_ok=True)
        url = RAW.format(repo=repo, path=path)
        try:
            blob = get(url)
        except Exception as exc:  # noqa: BLE001 - report and continue, one bad file must not stop the rest
            print("FAIL  %-46s %s" % (path, exc))
            continue
        if name.endswith(".svg"):
            dest = os.path.join(dest_dir, name)
            with open(dest, "wb") as fh:
                fh.write(blob)
            print("ok    %-46s %6.1f KB  svg" % (folder + "/" + name, len(blob) / 1024))
        else:
            dest = os.path.join(dest_dir, os.path.splitext(name)[0] + ".webp")
            size = save_webp(blob, dest)
            print("ok    %-46s %6.1f KB  %dx%d" % (
                folder + "/" + os.path.basename(dest),
                os.path.getsize(dest) / 1024, size[0], size[1]))


if __name__ == "__main__":
    sys.exit(main())

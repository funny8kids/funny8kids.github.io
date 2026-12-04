#!/usr/bin/env python
"""Subset the CJK fonts to exactly the characters this site uses.

The full fonts are large (10-26 MB each) and are never committed: they live in
.cache/fonts/ (gitignored). This script scans the site's own HTML and JS, collects
every CJK character it finds, and writes small woff2 files into assets/fonts/.

Run after changing any Chinese copy:  python tools/subset_fonts.py
"""
import glob
import os
import sys

from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = os.path.join(ROOT, ".cache", "fonts")
OUT = os.path.join(ROOT, "assets", "fonts")

SOURCES = ["index.html", "about.html", "lab.html", "contact.html"]
SOURCES += glob.glob(os.path.join("work", "*.html"))
SOURCES += glob.glob(os.path.join("assets", "js", "*.js"))

ALWAYS = "　、。，；：？！…—·《》「」『』（）［］｛｝～％＋－×÷＝／＼｜"

FONTS = [
    ("NotoSerifSC-Regular.otf", "noto-serif-sc-400.woff2"),
    ("NotoSerifSC-SemiBold.otf", "noto-serif-sc-600.woff2"),
    ("ZCOOLXiaoWei-Regular.ttf", "zcool-xiaowei.woff2"),
    ("LXGWWenKai-Regular.ttf", "lxgw-wenkai.woff2"),
]


def is_cjk(ch):
    o = ord(ch)
    return (0x2E80 <= o <= 0x9FFF) or (0x3000 <= o <= 0x303F) or (0xFF00 <= o <= 0xFFEF) or (0xF900 <= o <= 0xFAFF)


def collect():
    chars = set(ALWAYS)
    for rel in SOURCES:
        path = os.path.join(ROOT, rel)
        if not os.path.exists(path):
            continue
        with open(path, encoding="utf-8") as fh:
            chars.update(ch for ch in fh.read() if is_cjk(ch))
    return "".join(sorted(chars))


def build(src, dest, text):
    font = TTFont(os.path.join(CACHE, src))
    options = subset.Options()
    options.flavor = "woff2"
    options.layout_features = ["kern", "liga", "locl", "ccmp"]
    options.notdef_outline = True
    options.glyph_names = False
    options.desubroutinize = True
    options.hinting = True
    sub = subset.Subsetter(options)
    sub.populate(text=text)
    sub.subset(font)
    font.flavor = "woff2"
    font.save(os.path.join(OUT, dest))
    return os.path.getsize(os.path.join(OUT, dest))


def main():
    if not os.path.isdir(CACHE):
        print("missing %s — download the full fonts first (see DESIGN.md)" % CACHE)
        return 1
    text = collect()
    print("characters used: %d" % len(text))
    for src, dest in FONTS:
        if not os.path.exists(os.path.join(CACHE, src)):
            print("skip  %-28s (not in cache)" % src)
            continue
        size = build(src, dest, text)
        print("ok    %-28s %7.1f KB" % (dest, size / 1024))
    return 0


if __name__ == "__main__":
    sys.exit(main())

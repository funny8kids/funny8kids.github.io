# SHADOW TRACK 影轨 — Design System

A personal portfolio rendered as a **two-track instrument**: the human track (warm) and
the shadow track (cool, agent-driven). The system is dark, editorial and quiet; every
colour and every motion has one job.

Tokens live in `assets/css/base.css`; the home sheet is built by `assets/css/shadow.css`
and `assets/js/shadow.js`; supporting pages by `assets/css/pages.css` and
`assets/js/pages.js`.

---

## 1. Concept

| | |
| --- | --- |
| **Track A — human** | `--track-a #ffb65c`. Warm amber: the cursor, the keystroke, the decision, the repaired arc, the open problem. |
| **Track B — shadow** | `--track-b #4fd8ff`. Cool cyan: the agent, the parallel session, the solved problem, the signal that crosses the plate. |
| **Violet** | `--violet #8a6bff`. The agent's second voice — the hub of every emblem, the accent word of one heading per page. |

Rule: **one track per surface.** The home sheet is allowed both, because the whole
premise is that they run in parallel; every other page picks one and stays with it
(`.page--a` / `.page--b` on supporting pages).

## 2. Colour

| Token | Value | Role |
| --- | --- | --- |
| `--void` | `#08080b` | Page ground. The only background. |
| `--void-2` | `#0e0f15` | Raised card, hover surface. |
| `--void-3` | `#15161e` | Hover inside the atlas grid. |
| `--ink` | `#ece7dc` | Bone. Primary text. |
| `--ink-soft` | `#a5a199` | Body copy. |
| `--ink-dim` | `#8d8a84` | Muted labels — never below 4.5:1 on `--void`. |
| `--line` / `--line-2` / `--line-3` | 12% / 24% / 42% white | Hairlines do all the structural work; there are no heavy borders and no shadows. |
| `--track-a` / `--track-b` / `--violet` | see above | The three signal colours, used sparingly. |

Depth comes from the field, the grain and the hairline grid — never from drop shadows or
nested greys.

## 3. Typography

| Token | Face | Use |
| --- | --- | --- |
| `--display` | Clash Display 500/600 | Headings, uppercase, tight tracking (-.035em to -.055em). |
| `--serif` | Instrument Serif (italic only) | One accent word per major heading — the editorial counterweight to the geometric sans. |
| `--han` | LXGW WenKai / Source Han Serif SC | Chinese lines: the 影轨 mark, project Chinese names, annotations. |
| `--body` | Iowan Old Style / Palatino / Georgia | Prose, set at 1.68 line-height. |
| `--mono` | ui-monospace / Cascadia Mono | Instrument labels only: section numbers, captions, chips, readouts. Always uppercase with ≥ .06em tracking. |

**No text below 12px anywhere.** Mono labels are 12px; chips 12px; section counters 12px.
Italic serif runs get their own line box (`line-height ≥ 1.12`, `display:inline-block`)
so no glyph ever spills out of its heading, and letter-spaced Chinese runs carry a
negative right margin so the trailing tracking space never pushes the box.

## 4. Layout

- One column of content, `--maxw 1500px`, gutters `clamp(1.15rem, 4.2vw, 4.2rem)`.
- Sections breathe: `clamp(5rem, 11vw, 9rem)` of vertical padding, hairline separators
  instead of cards.
- Two-column spreads (premise, flagship, problems) collapse to one column under 1080px;
  the home sheet's grids collapse at 760px.
- The masthead (60px) and the readout strip (32px) are fixed. The colophon reserves the
  strip's height, and `html` carries `scroll-padding-bottom`, so nothing is ever covered.

## 5. The instrument

**Field.** One WebGL2 renderer, one scene, one geometry, four materials — one per view
(cover, canyon, machine, dunes). ~72 000 points ride an analytic curve; each point is
displaced sideways by its lane, forming a ribbon. Track B is the same ribbon displaced
and delayed, so the two strands are visible at once. Additive blending, no depth write,
distance fade into the page ground.

The field belongs to the cover: scrolling past it fades the canvas from 1 to 0.12, so
the page below reads as an ambient whisper rather than noise behind the text.

**Emblems.** Every repository gets a deterministic emblem: an FNV-1a hash of its name
seeds a PRNG that lays out warm arcs on an outer ring, cool ticks on an inner ring and
one violet hub, plus a single outlier spoke. Same name, same mark, forever.

**Plates.** The three case studies use generated studies rather than screenshots:
a graph field crossed by both tracks, a closed loop whose repair arc reaches back to
its own start, and a dune horizon with a cold rover track across it.

## 6. Motion

| Element | Motion |
| --- | --- |
| Field | Constant drift; the pointer nudges the camera ±7 units; scroll adds 0.0016 to the clock. |
| Cover cue | A 1px rule that draws and retracts on a 2.8s loop. |
| ShadowSurf demo | The shadow cursor eases at 0.055 (the human cursor at 0.12), acts, hands back, waits 2.2s, repeats. |
| Problem field | A cool solver point travels to an open problem at 0.02/frame; on arrival the point dims and takes a cyan ring. |
| Plates | Hover scales the image 1.02 and raises saturation. |
| Emblems | Hover rotates the dial 6° over 0.6s. |

`prefers-reduced-motion` stops the loop, renders one static frame, and leaves the
shadow demo at its first state.

## 7. Accessibility

Skip link on every page; one `h1` per page; visible focus rings in `--track-b`;
`aria-live` announces the current section; the index and controls panels are proper
dialogs with focus moved in and restored on close; `hidden` is honoured on every
overlay; all tap targets are at least 24px tall; muted text clears 4.5:1; the atlas
filters are real buttons with `aria-pressed`; the problem canvas has a caption that
names the problem under the pointer.

## 8. Content rules

Facts come from the public repositories and their READMEs. The atlas statistics are read
from the GitHub API. No testimonials, client names, metrics, dates or numbers that the
repositories do not state. Generative artwork is captioned as generative.

## 9. Tooling

| Tool | Purpose |
| --- | --- |
| `tools/probe.js` | Headless Chrome over CDP: console errors, WebGL state, one screenshot. |
| `tools/shots.js` | The same, at a list of scroll positions and any viewport size. |
| `tools/gen_plates.py` | Regenerates the case-study plates and the OG cover (Pillow + numpy). |

`tools/` is development-only and is not loaded by the site.

# SHADOW TRACK 影轨 — Dominic Jamil

**Two tracks run through this work.** The warm line is yours — the cursor, the keystroke,
the decision. The cool line is the agent's: the one that drafts the reply, closes the
incident, files the issue, keeps the browser working while you read.

That is not a metaphor here; it is the actual shape of the projects on this site.
**ShadowSurf** puts a second agent in the same browser session. **Auto DevOps** closes the
detect → analyse → repair loop while you watch the audit trail. The **AI Agent Handbook**
documents the whole dual-track discipline across 220 pages.

The home page is an atlas of all fourteen public repositories, each carrying an emblem
generated from its own name.

Static, browser-native, no framework, no build step, no trackers.

## Local preview

```bash
python -m http.server 8123
# http://127.0.0.1:8123
```

## Structure

| File | Purpose |
| --- | --- |
| `index.html` | The home sheet: cover, premise, flagship, atlas, problem field, case studies, method, contact |
| `assets/css/base.css` | Design tokens, self-hosted fonts, primitives shared by every page |
| `assets/css/shadow.css` | Layout of the home sheet |
| `assets/css/pages.css` | Layout of the supporting pages (about / lab / contact / work) |
| `assets/js/shadow.js` | The instrument: live dual-track WebGL field, ShadowSurf demo, atlas, problem field, overlays |
| `assets/js/repos.js` | The repository dataset and the generative emblem generator |
| `assets/js/pages.js` | Mobile navigation and the local-only signal form |
| `assets/img/plate-*.webp` | Generative plates for the three case studies |
| `work/` | Case studies: AI Agent Handbook, Auto DevOps, Mars Rover 3D |
| `about.html` · `lab.html` · `contact.html` | Operator profile, working bench, direct channels |
| `archive/` | Earlier versions of the site, kept for reference |
| `tools/` | Local tooling: headless-Chrome probe, screenshot runner, plate generator |

## The instrument

- **Live field** — a single WebGL2 particle field, ~72 000 points, drawn as two tracks
  running through the dark. Track A (warm) is the human one; Track B (cool) is the
  shadow, offset in space and always slightly behind in time. The field belongs to the
  cover and dims to a whisper below it.
- **ShadowSurf demo** — a shadow agent works the same session: it picks a target,
  travels to it, acts, and hands the result back. Your own cursor is the warm one.
- **The atlas** — fourteen repositories, each with an emblem generated from its name:
  a dial of warm arcs, cool ticks and one violet hub.
- **Problem field** — open mathematical problems as points of light; an agent run closes
  a point and it joins the ledger.
- **Case plates** — generated studies for the three case studies, drawn in the site's own
  two-track language.

## Controls

- `1` – `5`: jump to a section
- `I`: open the index
- `?`: controls
- `Esc`: close any overlay
- Pointer: steer the tracks; drag inside a case plate to tilt it

## Accessibility

Skip link, one `h1` per page, visible focus rings, a live region that announces the
current section, and reduced-motion support (the field renders a single static frame and
the demos stop moving). No text below 12px anywhere, and every muted label clears 4.5:1
contrast on its surface.

## Content

Every project description comes from the public repositories and their READMEs; the
atlas stats are read from the GitHub API. No testimonials, client names, metrics or
dates have been invented.

## Contact

- GitHub: https://github.com/funny8kids
- Email: funny8kids@proton.me

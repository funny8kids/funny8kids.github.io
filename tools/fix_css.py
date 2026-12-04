import io, re, sys

p = 'assets/css/shadow.css'
s = io.open(p, encoding='utf-8').read()

subs = [
    # --- label sizes: nothing below 12px on the home sheet ---
    (".masthead__word b{font-family:var(--display);font-size:.76rem;font-weight:600;letter-spacing:.24em}",
     ".masthead__word b{font-family:var(--display);font-size:.76rem;font-weight:600;letter-spacing:.2em}"),
    (".masthead__word small{font-family:var(--mono);font-size:.5rem;letter-spacing:.14em;color:var(--ink-dim)}",
     ".masthead__word small{font-family:var(--mono);font-size:12px;letter-spacing:.08em;color:var(--ink-dim)}"),
    ("  font-size:.6rem;\n  letter-spacing:.18em;\n  text-transform:uppercase;\n  text-decoration:none;\n  color:var(--ink-soft);",
     "  font-size:12px;\n  letter-spacing:.14em;\n  text-transform:uppercase;\n  text-decoration:none;\n  color:var(--ink-soft);"),
    (".masthead__track{\n  display:flex;align-items:center;gap:.45rem;\n  margin:0;\n  font-family:var(--mono);font-size:.54rem;letter-spacing:.14em;color:var(--ink-dim);\n}",
     ".masthead__track{\n  display:flex;align-items:center;gap:.45rem;\n  margin:0;\n  font-family:var(--mono);font-size:12px;letter-spacing:.08em;color:var(--ink-dim);\n}"),
    ("  font-family:var(--mono);font-size:.56rem;letter-spacing:.16em;text-transform:uppercase;\n  cursor:pointer;",
     "  font-family:var(--mono);font-size:12px;letter-spacing:.12em;text-transform:uppercase;\n  cursor:pointer;"),
    (".hero__stats span{\n  display:block;margin-top:.5rem;\n  font-family:var(--mono);font-size:.53rem;letter-spacing:.18em;text-transform:uppercase;color:var(--ink-dim);\n}",
     ".hero__stats span{\n  display:block;margin-top:.55rem;\n  font-family:var(--mono);font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--ink-dim);\n}"),
    (".atlas__lang{\n  font-family:var(--mono);font-size:.53rem;letter-spacing:.16em;text-transform:uppercase;\n  padding:.2rem .5rem;border:1px solid var(--line);color:var(--ink-soft);\n}",
     ".atlas__lang{\n  font-family:var(--mono);font-size:11px;letter-spacing:.1em;text-transform:uppercase;\n  padding:.28rem .55rem;border:1px solid var(--line);color:var(--ink-soft);\n}"),
    (".atlas__stars{\n  display:flex;align-items:center;gap:.3rem;flex:none;\n  font-family:var(--mono);font-size:.56rem;color:var(--track-a);letter-spacing:.1em;\n}",
     ".atlas__stars{\n  display:flex;align-items:center;gap:.35rem;flex:none;\n  font-family:var(--mono);font-size:11px;color:var(--track-a);letter-spacing:.06em;\n}"),
    (".atlas__fork{font-family:var(--mono);font-size:.5rem;letter-spacing:.16em;color:var(--violet);text-transform:uppercase}",
     ".atlas__fork{font-family:var(--mono);font-size:11px;letter-spacing:.1em;color:var(--violet);text-transform:uppercase}"),
    # --- tap targets in the atlas ---
    (".atlas__links a{\n  font-family:var(--mono);font-size:.55rem;letter-spacing:.14em;text-transform:uppercase;\n  color:var(--ink-dim);text-decoration:none;\n  border-bottom:1px solid transparent;\n  transition:color .25s var(--ease),border-color .25s var(--ease);\n}",
     ".atlas__links a{\n  display:inline-flex;align-items:center;min-height:26px;padding:0 .1rem;\n  font-family:var(--mono);font-size:12px;letter-spacing:.1em;text-transform:uppercase;\n  color:var(--ink-dim);text-decoration:none;\n  border-bottom:1px solid transparent;\n  transition:color .25s var(--ease),border-color .25s var(--ease);\n}"),
    (".atlas__filters button{\n  min-height:32px;padding:0 .75rem;\n  border:1px solid var(--line);\n  background:transparent;color:var(--ink-soft);\n  font-family:var(--mono);font-size:.55rem;letter-spacing:.16em;text-transform:uppercase;",
     ".atlas__filters button{\n  min-height:34px;padding:0 .8rem;\n  border:1px solid var(--line);\n  background:transparent;color:var(--ink-soft);\n  font-family:var(--mono);font-size:12px;letter-spacing:.1em;text-transform:uppercase;"),
    # --- trailing letter-spacing must not push a box past its text ---
    (".hero__cn{\n  display:block;\n  margin-bottom:.7rem;",
     ".hero__cn{\n  display:block;\n  margin-bottom:.7rem;\n  margin-right:-.6em;\n  line-height:1.25;"),
    (".flagship__head h2 em{\n  display:block;\n  font-family:var(--han);font-style:normal;font-weight:400;\n  font-size:clamp(1rem,1.7vw,1.3rem);letter-spacing:.45em;\n  color:var(--track-b);margin-top:.9rem;text-transform:none;\n}",
     ".flagship__head h2 em{\n  display:block;\n  font-family:var(--han);font-style:normal;font-weight:400;\n  font-size:clamp(1rem,1.7vw,1.3rem);letter-spacing:.45em;\n  color:var(--track-b);margin-top:.9rem;margin-right:-.45em;text-transform:none;\n  line-height:1.5;\n}"),
    (".system__copy h3 em{\n  font-family:var(--han);font-style:normal;font-weight:400;\n  font-size:.55em;letter-spacing:.3em;color:var(--ink-dim);\n}",
     ".system__copy h3 em{\n  font-family:var(--han);font-style:normal;font-weight:400;\n  font-size:.55em;letter-spacing:.3em;margin-right:-.3em;color:var(--ink-dim);\n  line-height:1.45;\n}"),
    # --- serif italics need their own line box or the glyphs spill out ---
    (".premise__copy h2 em{\n  font-family:var(--serif);font-style:italic;font-weight:400;text-transform:none;\n  color:var(--track-b);letter-spacing:-.01em;\n}",
     ".premise__copy h2 em{\n  font-family:var(--serif);font-style:italic;font-weight:400;text-transform:none;\n  color:var(--track-b);letter-spacing:-.01em;line-height:1.12;display:inline-block;\n}"),
    (".contact h2 em{\n  font-family:var(--serif);font-style:italic;font-weight:400;text-transform:none;\n  color:var(--track-a);letter-spacing:-.01em;\n}",
     ".contact h2 em{\n  font-family:var(--serif);font-style:italic;font-weight:400;text-transform:none;\n  color:var(--track-a);letter-spacing:-.01em;line-height:1.14;display:inline-block;\n}"),
    (".atlas__head h2 em{\n  font-family:var(--serif);font-style:italic;font-weight:400;text-transform:none;\n  color:var(--track-a);letter-spacing:-.01em;\n}",
     ".atlas__head h2 em{\n  font-family:var(--serif);font-style:italic;font-weight:400;text-transform:none;\n  color:var(--track-a);letter-spacing:-.01em;line-height:1.12;display:inline-block;\n}"),
    (".systems__head h2 em{\n  font-family:var(--serif);font-style:italic;font-weight:400;text-transform:none;\n  color:var(--track-a);letter-spacing:-.01em;\n}",
     ".systems__head h2 em{\n  font-family:var(--serif);font-style:italic;font-weight:400;text-transform:none;\n  color:var(--track-a);letter-spacing:-.01em;line-height:1.12;display:inline-block;\n}"),
    (".method__head h2 em{\n  font-family:var(--serif);font-style:italic;font-weight:400;text-transform:none;\n  color:var(--track-b);letter-spacing:-.01em;\n}",
     ".method__head h2 em{\n  font-family:var(--serif);font-style:italic;font-weight:400;text-transform:none;\n  color:var(--track-b);letter-spacing:-.01em;line-height:1.12;display:inline-block;\n}"),
    (".flagship__lead{margin:1.4rem 0 0;max-width:44ch;color:var(--ink-soft);line-height:1.85}",
     ".flagship__lead{margin:1.4rem 0 0;max-width:44ch;color:var(--ink-soft);line-height:1.85}\n.flagship__head h2{line-height:.94}"),
    # --- the fixed readout strip must not sit on top of the colophon ---
    ("  padding:1.4rem var(--pad);\n  border-top:1px solid var(--line-2);\n  font-family:var(--mono);font-size:.55rem;letter-spacing:.12em;text-transform:uppercase;color:var(--ink-dim);",
     "  padding:1.4rem var(--pad) calc(1.4rem + var(--readout-h));\n  border-top:1px solid var(--line-2);\n  font-family:var(--mono);font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:var(--ink-dim);"),
    # --- a few remaining 9-10px labels ---
    (".atlas__foot-note .mono{font-size:.54rem;letter-spacing:.14em;color:var(--ink-dim);text-transform:uppercase}",
     ".atlas__foot-note .mono{font-size:12px;letter-spacing:.08em;color:var(--ink-dim);text-transform:uppercase}"),
    (".system__no{font-size:.56rem;letter-spacing:.2em;text-transform:uppercase;color:var(--track-b);margin:0}",
     ".system__no{font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:var(--track-b);margin:0}"),
    (".method__no{font-size:.55rem;letter-spacing:.2em;color:var(--track-a)}",
     ".method__no{font-size:12px;letter-spacing:.16em;color:var(--track-a)}"),
    (".surf__bar{\n  display:flex;align-items:center;justify-content:space-between;gap:1rem;\n  padding:.6rem .9rem;border-bottom:1px solid var(--line);\n  background:rgba(8,8,11,.8);\n  font-size:.54rem;letter-spacing:.14em;color:var(--ink-dim);\n}",
     ".surf__bar{\n  display:flex;align-items:center;justify-content:space-between;gap:1rem;\n  padding:.7rem .9rem;border-bottom:1px solid var(--line);\n  background:rgba(8,8,11,.8);\n  font-size:12px;letter-spacing:.08em;color:var(--ink-dim);\n}"),
    (".surf__log{\n  margin:0;padding:.7rem .9rem;border-top:1px solid var(--line);\n  font-size:.54rem;letter-spacing:.1em;color:var(--ink-dim);\n  min-height:2.6em;\n}",
     ".surf__log{\n  margin:0;padding:.8rem .9rem;border-top:1px solid var(--line);\n  font-size:12px;letter-spacing:.06em;color:var(--ink-dim);\n  min-height:2.6em;\n}"),
    (".surf__card span{font-size:.5rem;letter-spacing:.18em;color:var(--track-a)}",
     ".surf__card span{font-size:11px;letter-spacing:.14em;color:var(--track-a)}"),
    (".surf__card i{font-family:var(--mono);font-style:normal;font-size:.52rem;color:var(--ink-dim);letter-spacing:.08em}",
     ".surf__card i{font-family:var(--mono);font-style:normal;font-size:11px;color:var(--ink-dim);letter-spacing:.04em}"),
    (".problems__legend{margin-top:1.4rem!important;font-size:.56rem;letter-spacing:.1em;line-height:2;color:var(--ink-dim);text-transform:none}",
     ".problems__legend{margin-top:1.4rem!important;font-size:12px;letter-spacing:.04em;line-height:1.9;color:var(--ink-dim);text-transform:none}"),
    (".problems__caption{\n  position:absolute;left:0;right:0;bottom:0;margin:0;\n  padding:.7rem .9rem;border-top:1px solid var(--line);\n  font-size:.54rem;letter-spacing:.14em;color:var(--ink-dim);text-transform:uppercase;",
     ".problems__caption{\n  position:absolute;left:0;right:0;bottom:0;margin:0;\n  padding:.8rem .9rem;border-top:1px solid var(--line);\n  font-size:12px;letter-spacing:.08em;color:var(--ink-dim);text-transform:uppercase;"),
    (".system__media figcaption{margin:.7rem 0 0;font-size:.52rem;letter-spacing:.16em;color:var(--ink-dim);text-transform:uppercase}",
     ".system__media figcaption{margin:.8rem 0 0;font-size:12px;letter-spacing:.08em;color:var(--ink-dim);text-transform:uppercase}"),
    (".readout{\n  left:0;right:0;bottom:0;z-index:40;",
     ".readout{\n  left:0;right:0;bottom:0;z-index:40;"),
    ("  font-family:var(--mono);font-size:.53rem;letter-spacing:.18em;text-transform:uppercase;color:var(--ink-dim);\n  font-variant-numeric:tabular-nums;\n}",
     "  font-family:var(--mono);font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--ink-dim);\n  font-variant-numeric:tabular-nums;\n}"),
    (".dual__chrome span{margin-left:auto;font-size:.52rem;letter-spacing:.16em;color:var(--ink-dim)}",
     ".dual__chrome span{margin-left:auto;font-size:11px;letter-spacing:.08em;color:var(--ink-dim)}"),
    (".dual__row span{font-size:.54rem;letter-spacing:.18em;color:var(--ink-dim)}",
     ".dual__row span{font-size:12px;letter-spacing:.12em;color:var(--ink-dim)}"),
    (".dual__row b{font-family:var(--mono);font-size:.62rem;letter-spacing:.14em;font-weight:400}",
     ".dual__row b{font-family:var(--mono);font-size:12px;letter-spacing:.12em;font-weight:400}"),
    (".dual__log{\n  margin:1rem 0 0;min-height:4.6em;\n  font-family:var(--mono);font-size:.58rem;line-height:1.9;letter-spacing:.06em;color:var(--ink-dim);\n}",
     ".dual__log{\n  margin:1rem 0 0;min-height:4.6em;\n  font-family:var(--mono);font-size:12px;line-height:1.9;letter-spacing:.04em;color:var(--ink-dim);\n}"),
    (".dual figcaption{margin:0;padding:.7rem .9rem;font-size:.52rem;letter-spacing:.14em;color:var(--ink-dim);text-transform:uppercase}",
     ".dual figcaption{margin:0;padding:.8rem .9rem;font-size:11px;letter-spacing:.08em;color:var(--ink-dim);text-transform:uppercase}"),
    (".atlas__name i{\n  font-family:var(--han);font-style:normal;font-size:.8rem;color:var(--ink-dim);letter-spacing:.22em;\n}",
     ".atlas__name i{\n  font-family:var(--han);font-style:normal;font-size:.86rem;color:var(--ink-dim);letter-spacing:.2em;\n}"),
    (".index-panel__list .mono{grid-row:span 2;font-size:.56rem;letter-spacing:.18em;color:var(--track-b)}",
     ".index-panel__list .mono{grid-row:span 2;font-size:12px;letter-spacing:.12em;color:var(--track-b)}"),
    (".index-panel__list i{font-family:var(--mono);font-style:normal;font-size:.53rem;letter-spacing:.14em;text-transform:uppercase;color:var(--ink-dim)}",
     ".index-panel__list i{font-family:var(--mono);font-style:normal;font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--ink-dim)}"),
    (".index-panel__foot .mono{font-size:.53rem;letter-spacing:.16em;text-transform:uppercase;color:var(--ink-dim)}",
     ".index-panel__foot .mono{font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--ink-dim)}"),
    (".help__list dt{font-family:var(--mono);font-size:.6rem;letter-spacing:.14em;color:var(--track-a)}",
     ".help__list dt{font-family:var(--mono);font-size:12px;letter-spacing:.1em;color:var(--track-a)}"),
    ("body{position:relative}",
     "body{position:relative;padding-bottom:0}\nhtml{scroll-padding-bottom:calc(var(--readout-h) + 1rem)}"),
]

missing = []
for a, b in subs:
    if a not in s:
        missing.append(a.split('\n')[0][:70])
    else:
        s = s.replace(a, b, 1)

io.open(p, 'w', encoding='utf-8', newline='\n').write(s)
print('applied', len(subs) - len(missing), 'of', len(subs))
for m in missing:
    print('  MISS:', m)

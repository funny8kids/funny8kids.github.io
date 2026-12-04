import io
p = 'assets/css/shadow.css'
s = io.open(p, encoding='utf-8').read()
subs = [
    (".atlas__lang{\n  font-family:var(--mono);font-size:11px;letter-spacing:.1em;text-transform:uppercase;\n  padding:.28rem .55rem;border:1px solid var(--line);color:var(--ink-soft);\n}",
     ".atlas__lang{\n  font-family:var(--mono);font-size:12px;letter-spacing:.06em;text-transform:uppercase;\n  padding:.3rem .6rem;border:1px solid var(--line);color:var(--ink-soft);\n}"),
    (".atlas__fork{font-family:var(--mono);font-size:11px;letter-spacing:.1em;color:var(--violet);text-transform:uppercase}",
     ".atlas__fork{font-family:var(--mono);font-size:12px;letter-spacing:.06em;color:var(--violet);text-transform:uppercase}"),
    (".atlas__flag{\n  justify-self:start;\n  margin-top:.5rem;\n  padding:.16rem .42rem;\n  background:var(--track-b);color:var(--void);\n  font-family:var(--mono);font-size:.46rem;letter-spacing:.18em;text-transform:uppercase;\n}",
     ".atlas__flag{\n  justify-self:start;\n  margin-top:.6rem;\n  padding:.22rem .5rem;\n  background:var(--track-b);color:var(--void);\n  font-family:var(--mono);font-size:12px;letter-spacing:.06em;text-transform:uppercase;\n}"),
]
missing = []
for a, b in subs:
    if a in s:
        s = s.replace(a, b, 1)
    else:
        missing.append(a.split('\n')[0][:60])
io.open(p, 'w', encoding='utf-8', newline='\n').write(s)
print('ok', len(subs) - len(missing), 'missing:', missing)

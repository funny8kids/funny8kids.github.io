/* ==========================================================================
   SHADOW TRACK 影轨 — the instrument
   1. A live WebGL field: two luminous tracks running through the dark.
      Track A (warm) is the human one; Track B (cool) is the shadow, and it
      always arrives a little later than the human.
   2. The ShadowSurf flagship: a shadow agent working the same session.
   3. The atlas: fourteen repositories, each with a generated emblem.
   4. The problem field: open problems as points of light.
   ========================================================================== */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var ease = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };

  /* ================================================================ 1. FIELD */
  var canvas = document.getElementById('tracks');
  var renderer, scene, camera, points, starfield, clock = 0, last = 0;
  var pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  var fieldOk = false;

  var COL_A = new THREE.Vector3(1.0, 0.714, 0.361);   /* #ffb65c */
  var COL_B = new THREE.Vector3(0.310, 0.847, 1.0);   /* #4fd8ff */

  function buildField() {
    if (!canvas || !window.THREE) return;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch (e) { return; }
    if (!renderer || !renderer.getContext()) return;

    var mobile = window.innerWidth < 760;
    var COUNT = mobile ? 26000 : 72000;
    var LEN = 620;

    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(window.innerWidth, window.innerHeight, false);

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.5, 900);

    var geo = new THREE.BufferGeometry();
    var pos = new Float32Array(COUNT * 3);
    var seed = new Float32Array(COUNT);
    var track = new Float32Array(COUNT);
    var offset = new Float32Array(COUNT);
    var lane = new Float32Array(COUNT);

    for (var i = 0; i < COUNT; i++) {
      seed[i] = Math.random();
      track[i] = i % 5 === 0 ? 1 : 0;               /* the shadow is the minority stream */
      offset[i] = Math.random() * LEN;
      lane[i] = (Math.random() * 2 - 1);
      pos[i * 3] = pos[i * 3 + 1] = pos[i * 3 + 2] = 0;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
    geo.setAttribute('aTrack', new THREE.BufferAttribute(track, 1));
    geo.setAttribute('aOffset', new THREE.BufferAttribute(offset, 1));
    geo.setAttribute('aLane', new THREE.BufferAttribute(lane, 1));

    var mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uSpeed: { value: 26 },
        uLag: { value: 1.0 },
        uLen: { value: LEN },
        uAmp: { value: 1 },
        uWidth: { value: 2.6 },
        uA: { value: COL_A },
        uB: { value: COL_B }
      },
      vertexShader: [
        'uniform float uTime; uniform float uSpeed; uniform float uLag; uniform float uLen; uniform float uWidth;',
        'attribute float aSeed; attribute float aTrack; attribute float aOffset; attribute float aLane;',
        'varying float vTrack; varying float vGlow; varying float vDepth;',
        'vec3 curve(float s, float t){',
        '  float x = 19.0*sin(s*0.052 + t*0.30) + 7.0*sin(s*0.019 - t*0.15);',
        '  float y = 10.0*cos(s*0.038 - t*0.22) + 4.2*sin(s*0.015 + t*0.11);',
        '  return vec3(x, y, s);',
        '}',
        'void main(){',
        '  float t = uTime;',
        '  float sp = uSpeed * (aTrack > 0.5 ? 0.84 : 1.0);',
        '  float s = mod(aOffset + t*sp - uLag*aTrack*uSpeed*2.2, uLen) - uLen*0.5;',
        '  vec3 p0 = curve(s, t);',
        '  vec3 p1 = curve(s + 1.4, t);',
        '  vec3 tang = normalize(p1 - p0);',
        '  vec3 side = normalize(cross(tang, vec3(0.0, 1.0, 0.0)));',
        '  float w = uWidth * (0.30 + 0.70*pow(abs(sin(s*0.05 + aSeed*6.2831)), 0.7));',
        '  float lane = aLane * w + aTrack * uWidth * 2.4;',
        '  vec3 p = p0 + side * lane;',
        '  vec4 mv = modelViewMatrix * vec4(p, 1.0);',
        '  gl_Position = projectionMatrix * mv;',
        '  float size = (aTrack > 0.5 ? 1.9 : 1.5) * (0.7 + aSeed*0.7);',
        '  gl_PointSize = size * (150.0 / max(-mv.z, 1.0));',
        '  vTrack = aTrack;',
        '  vDepth = -mv.z;',
        '  float pulse = 0.5 + 0.5*sin(s*0.07 - t*1.4 + aSeed*3.0);',
        '  vGlow = 0.18 + 0.34*pulse + 0.14*aSeed;',
        '}'
      ].join('\n'),
      fragmentShader: [
        'uniform vec3 uA; uniform vec3 uB;',
        'varying float vTrack; varying float vGlow; varying float vDepth;',
        'void main(){',
        '  vec2 c = gl_PointCoord - 0.5;',
        '  float d = dot(c, c);',
        '  if(d > 0.25) discard;',
        '  float a = smoothstep(0.25, 0.02, d);',
        '  vec3 col = mix(uA, uB, vTrack);',
        '  float fade = smoothstep(300.0, 40.0, vDepth);',
        '  float head = smoothstep(150.0, 25.0, vDepth);',
        '  float amp = mix(0.5, 0.34, vTrack);',
        '  gl_FragColor = vec4(col * vGlow * a * fade * amp * (0.4 + 0.9*head), a * fade * amp);',
        '}'
      ].join('\n')
    });

    points = new THREE.Points(geo, mat);
    points.frustumCulled = false;
    scene.add(points);

    /* deep dust, so the void is not empty */
    var SN = mobile ? 700 : 1600;
    var sgeo = new THREE.BufferGeometry();
    var spos = new Float32Array(SN * 3);
    var ssize = new Float32Array(SN);
    for (var j = 0; j < SN; j++) {
      spos[j * 3] = (Math.random() - 0.5) * 700;
      spos[j * 3 + 1] = (Math.random() - 0.5) * 420;
      spos[j * 3 + 2] = -Math.random() * 700 + 120;
      ssize[j] = Math.random();
    }
    sgeo.setAttribute('position', new THREE.BufferAttribute(spos, 3));
    sgeo.setAttribute('aSeed', new THREE.BufferAttribute(ssize, 1));
    var smat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 } },
      vertexShader: [
        'attribute float aSeed; uniform float uTime; varying float vA;',
        'void main(){',
        '  vec3 p = position;',
        '  p.y += sin(uTime*0.2 + aSeed*30.0)*1.6;',
        '  vec4 mv = modelViewMatrix*vec4(p,1.0);',
        '  gl_Position = projectionMatrix*mv;',
        '  gl_PointSize = (0.8 + aSeed*1.6) * (300.0/max(-mv.z,1.0));',
        '  vA = 0.16 + aSeed*0.34;',
        '}'
      ].join('\n'),
      fragmentShader: [
        'varying float vA;',
        'void main(){',
        '  vec2 c = gl_PointCoord-0.5; float d = dot(c,c); if(d>0.25) discard;',
        '  float a = smoothstep(0.25,0.0,d);',
        '  gl_FragColor = vec4(vec3(0.62,0.68,0.85)*vA, a*vA);',
        '}'
      ].join('\n')
    });
    starfield = new THREE.Points(sgeo, smat);
    starfield.frustumCulled = false;
    scene.add(starfield);

    fieldOk = true;

    window.addEventListener('resize', function () {
      if (!renderer) return;
      renderer.setSize(window.innerWidth, window.innerHeight, false);
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
    }, { passive: true });

    window.addEventListener('pointermove', function (e) {
      pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });
  }

  function renderField(dt) {
    if (!fieldOk) return;
    clock += dt;
    pointer.x = lerp(pointer.x, pointer.tx, 0.045);
    pointer.y = lerp(pointer.y, pointer.ty, 0.045);
    var scroll = window.pageYOffset || 0;
    var t = clock + scroll * 0.0016;

    /* the field belongs to the cover: it dims to an ambient whisper below */
    var hero = document.querySelector('.hero');
    var heroH = hero ? hero.offsetHeight : window.innerHeight;
    var fade = clamp(1 - (scroll - heroH * 0.55) / (heroH * 0.85), 0.12, 1);
    if (Math.abs(fade - (canvas._f || 0)) > 0.004) {
      canvas._f = fade;
      canvas.style.opacity = fade.toFixed(3);
    }

    points.material.uniforms.uTime.value = t;
    starfield.material.uniforms.uTime.value = t;

    camera.position.set(pointer.x * 7, -pointer.y * 4.5 + Math.sin(t * 0.12) * 1.4, 96);
    camera.lookAt(pointer.x * 3.2, -pointer.y * 1.8 + Math.sin(t * 0.12) * 1.4, 0);
    renderer.render(scene, camera);
  }

  /* ==================================================== 2. DUAL-TRACK DEMO */
  function buildDual() {
    var log = document.getElementById('dualLog');
    var barA = document.getElementById('barA');
    var barB = document.getElementById('barB');
    if (!log) return;

    var lines = [
      'TRACK A · <b>you</b> open a research brief',
      'TRACK B · <b>shadow</b> mirrors the session',
      'TRACK A · you ask for the short version',
      'TRACK B · shadow drafts, cites, files',
      'TRACK A · you keep reading',
      'TRACK B · shadow works 2.4 s behind'
    ];
    var i = 0, phase = 0, t0 = performance.now();

    function tick(now) {
      if (document.hidden) { requestAnimationFrame(tick); return; }
      var elapsed = (now - t0) / 1000;
      var pa = (elapsed * 0.11) % 1;
      var pb = (elapsed * 0.11 * 0.82 - 0.16) % 1;
      if (barA) barA.style.right = (100 - pa * 100) + '%';
      if (barB) barB.style.right = (100 - Math.max(0, pb) * 100) + '%';

      var idx = Math.floor(elapsed / 2.4) % lines.length;
      if (idx !== i) {
        i = idx;
        log.innerHTML = lines.slice(0, i + 1).slice(-3).join('<br>');
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  /* ============================================== 3. SHADOWSURF LIVE DEMO */
  function buildSurf() {
    var viewport = document.getElementById('surfViewport');
    var curA = document.getElementById('cursorA');
    var curB = document.getElementById('cursorB');
    var logEl = document.getElementById('surfLog');
    var result = document.getElementById('surfResult');
    var cards = Array.prototype.slice.call(document.querySelectorAll('.surf__card'));
    if (!viewport || !curA || !curB || !cards.length) return;

    var SCRIPT = [
      { card: 0, action: 'opened the open-problems registry', out: 'Registry indexed · <b>1 248 problems</b> in the open, 96 closed by agent runs.' },
      { card: 1, action: 'pulled the agent-handbook chapters', out: 'Handbook mapped · <b>21 chapters</b>, 6 labs, one tokenizer-to-training path.' },
      { card: 2, action: 'checked the operations loop', out: 'Ops loop traced · <b>detect → analyse → repair</b>, audit trail intact.' }
    ];

    var pos = { a: { x: 40, y: 40 }, b: { x: 40, y: 40 } };
    var target = { a: { x: 40, y: 40 }, b: { x: 40, y: 40 } };
    var step = 0, phase = 'idle', phaseT = 0;
    var started = false;

    viewport.addEventListener('pointermove', function (e) {
      var r = viewport.getBoundingClientRect();
      target.a.x = e.clientX - r.left;
      target.a.y = e.clientY - r.top;
    });

    function cardCenter(i) {
      var r = cards[i].getBoundingClientRect();
      var v = viewport.getBoundingClientRect();
      return { x: r.left - v.left + r.width / 2, y: r.top - v.top + r.height / 2 };
    }

    function say(txt) {
      if (logEl) logEl.innerHTML = txt;
    }

    function tick(now) {
      if (!started) {
        started = true;
        phase = 'go';
        phaseT = now;
      }
      var dt = 0.016;

      if (phase === 'go' && now - phaseT > 900) {
        phase = 'move';
        phaseT = now;
        var s = SCRIPT[step];
        var c = cardCenter(s.card);
        target.b.x = c.x; target.b.y = c.y;
        say('TRACK B · shadow → ' + s.action);
      }
      if (phase === 'move') {
        var c2 = cardCenter(SCRIPT[step].card);
        var d = Math.hypot(target.b.x - pos.b.x, target.b.y - pos.b.y);
        if (d < 6) {
          phase = 'act';
          phaseT = now;
        }
      }
      if (phase === 'act' && now - phaseT > 700) {
        phase = 'next';
        phaseT = now;
        if (result) {
          result.innerHTML = SCRIPT[step].out;
          result.classList.add('is-on');
        }
        say('TRACK B · done · handed back to you');
        step = (step + 1) % SCRIPT.length;
      }
      if (phase === 'next' && now - phaseT > 2200) {
        phase = 'go';
        phaseT = now;
        if (result) result.classList.remove('is-on');
      }

      pos.a.x = lerp(pos.a.x, target.a.x, 0.12);
      pos.a.y = lerp(pos.a.y, target.a.y, 0.12);
      pos.b.x = lerp(pos.b.x, target.b.x, 0.055);
      pos.b.y = lerp(pos.b.y, target.b.y, 0.055);

      curA.style.transform = 'translate(' + pos.a.x.toFixed(1) + 'px,' + pos.a.y.toFixed(1) + 'px)';
      curB.style.transform = 'translate(' + pos.b.x.toFixed(1) + 'px,' + pos.b.y.toFixed(1) + 'px)';

      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  /* ==================================================== 4. THE REPO ATLAS */
  function buildAtlas() {
    var grid = document.getElementById('atlasGrid');
    var filters = document.getElementById('atlasFilters');
    var stats = document.getElementById('heroStats');
    if (!grid || !window.REPOS) return;

    var langs = {};
    window.REPOS.forEach(function (r) { langs[r.lang] = (langs[r.lang] || 0) + 1; });

    /* hero statistics — read from the same dataset the atlas is built from */
    if (stats) {
      var stars = window.REPOS.reduce(function (a, r) { return a + (r.stars || 0); }, 0);
      var items = [
        { v: String(window.REPOS.length), l: 'Public repositories', c: '' },
        { v: String(Object.keys(langs).length), l: 'Languages & stacks', c: '' },
        { v: String(stars), l: 'Stars earned', c: 'is-a' },
        { v: '2', l: 'Tracks running', c: 'is-b' }
      ];
      stats.innerHTML = items.map(function (it) {
        return '<li class="' + it.c + '"><b>' + it.v + '</b><span>' + it.l + '</span></li>';
      }).join('');
    }

    var order = window.REPOS.slice().sort(function (a, b) {
      if (a.flagship !== b.flagship) return a.flagship ? -1 : 1;
      return 0;
    });

    grid.innerHTML = order.map(function (r) {
      return '<li class="atlas__item" data-lang="' + r.lang + '">' +
        '<div class="atlas__top">' +
          '<div class="atlas__name"><b>' + r.name + '</b><i lang="zh">' + r.cn + '</i>' +
            (r.flagship ? '<span class="atlas__flag">Flagship</span>' : '') +
          '</div>' +
          window.sigilFor(r.name, { size: 58 }) +
        '</div>' +
        '<p class="atlas__line">' + r.line + '</p>' +
        '<p class="atlas__cn" lang="zh">' + r.cnLine + '</p>' +
        '<div class="atlas__foot">' +
          '<span class="atlas__lang">' + r.lang + '</span>' +
          '<span class="atlas__stars">★ ' + r.stars + '</span>' +
        '</div>' +
        '<div class="atlas__links">' +
          '<a href="' + r.repo + '" target="_blank" rel="noopener">Repo ↗</a>' +
          (r.case ? '<a href="' + r.case + '">Case study ↗</a>' : '') +
          (r.site ? '<a href="' + r.site + '" target="_blank" rel="noopener">Live ↗</a>' : '') +
        '</div>' +
      '</li>';
    }).join('');

    if (!filters) return;
    var keys = Object.keys(langs);
    var all = ['ALL'].concat(keys);
    filters.innerHTML = all.map(function (k, i) {
      return '<button type="button" data-filter="' + k + '" aria-pressed="' + (i === 0 ? 'true' : 'false') + '">' +
        k + (k === 'ALL' ? '' : ' · ' + langs[k]) + '</button>';
    }).join('');
    filters.addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-filter]');
      if (!btn) return;
      var key = btn.getAttribute('data-filter');
      Array.prototype.forEach.call(filters.querySelectorAll('button'), function (b) {
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
      Array.prototype.forEach.call(grid.children, function (li) {
        li.classList.toggle('is-hidden', key !== 'ALL' && li.getAttribute('data-lang') !== key);
      });
    });
  }

  /* ================================================= 5. THE PROBLEM FIELD */
  var PROBLEMS = [
    { n: 'Collatz conjecture', s: 'open' },
    { n: 'Goldbach’s strong conjecture', s: 'open' },
    { n: 'P versus NP', s: 'open' },
    { n: 'Riemann hypothesis', s: 'open' },
    { n: 'Twin prime conjecture', s: 'open' },
    { n: 'Navier–Stokes existence & smoothness', s: 'open' },
    { n: 'Yang–Mills existence & mass gap', s: 'open' },
    { n: 'Hadamard conjecture', s: 'open' },
    { n: 'Legendre’s conjecture', s: 'open' },
    { n: 'Brocard’s problem', s: 'open' },
    { n: 'Lemoine’s conjecture', s: 'open' },
    { n: 'Sum of two squares of primes', s: 'open' },
    { n: 'Lonely runner conjecture', s: 'open' },
    { n: 'Cerný’s conjecture', s: 'open' },
    { n: 'Erdős–Moser equation', s: 'open' },
    { n: 'Andrews–Curtis conjecture', s: 'open' },
    { n: 'Poincaré conjecture', s: 'closed' },
    { n: 'Fermat’s last theorem', s: 'closed' },
    { n: 'Four colour theorem', s: 'closed' },
    { n: 'Kepler’s sphere-packing conjecture', s: 'closed' },
    { n: 'Tarski’s circle-squaring problem', s: 'closed' }
  ];

  function buildProblems() {
    var cv = document.getElementById('problemsCanvas');
    var caption = document.getElementById('problemsCaption');
    var legend = document.getElementById('problemsLegend');
    if (!cv) return;
    var ctx = cv.getContext('2d');
    var W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    var stars = [], solver = null, solvedCount = 0, hover = null;

    function resize() {
      var r = cv.getBoundingClientRect();
      W = Math.max(320, r.width); H = Math.max(240, r.height);
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function seed() {
      stars = PROBLEMS.map(function (p, i) {
        var a = (i / PROBLEMS.length) * Math.PI * 2 + Math.random() * 0.6;
        var rad = 0.14 + Math.random() * 0.33;
        return {
          n: p.n, s: p.s,
          x: W * 0.5 + Math.cos(a) * W * rad * 1.5,
          y: H * 0.5 + Math.sin(a) * H * rad * 1.35,
          r: 1.6 + Math.random() * 2.4,
          ph: Math.random() * 6.28,
          done: 0
        };
      });
    }

    function legendText() {
      var open = stars.filter(function (s) { return s.s === 'open' && s.done < 1; }).length;
      var closed = stars.length - open;
      if (legend) {
        legend.innerHTML = '<b>●</b> open &nbsp;·&nbsp; <i>●</i> closed by a run &nbsp;·&nbsp; ' +
          open + ' open, ' + closed + ' closed in this field';
      }
    }

    function nextTarget() {
      var pool = stars.filter(function (s) { return s.s === 'open' && s.done < 1; });
      if (!pool.length) return null;
      var t = pool[Math.floor(Math.random() * pool.length)];
      return t;
    }

    function draw(t) {
      ctx.clearRect(0, 0, W, H);
      /* faint constellation lines */
      ctx.strokeStyle = 'rgba(140,160,220,.09)';
      ctx.lineWidth = 1;
      for (var i = 0; i < stars.length - 1; i++) {
        var a = stars[i], b = stars[i + 1];
        if (Math.hypot(a.x - b.x, a.y - b.y) > W * 0.26) continue;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      for (var j = 0; j < stars.length; j++) {
        var s = stars[j];
        var pulse = 0.5 + 0.5 * Math.sin(t * 1.4 + s.ph);
        var open = s.s === 'open' && s.done < 1;
        var col = open ? [255, 182, 92] : [110, 150, 190];
        var alpha = open ? (0.35 + 0.55 * pulse) * (1 - s.done * 0.75) : 0.34;
        var rad = s.r * (open ? (1 + pulse * 0.5) : 1);
        var g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, rad * 6);
        g.addColorStop(0, 'rgba(' + col[0] + ',' + col[1] + ',' + col[2] + ',' + alpha + ')');
        g.addColorStop(1, 'rgba(' + col[0] + ',' + col[1] + ',' + col[2] + ',0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(s.x, s.y, rad * 6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(' + col[0] + ',' + col[1] + ',' + col[2] + ',' + (alpha + 0.25) + ')';
        ctx.beginPath(); ctx.arc(s.x, s.y, rad * 0.6, 0, Math.PI * 2); ctx.fill();
        if (s.done >= 1) {
          ctx.strokeStyle = 'rgba(79,216,255,.65)';
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.arc(s.x, s.y, rad * 2.6, 0, Math.PI * 2); ctx.stroke();
        }
      }
      /* the solver: a cool point working the field */
      if (solver) {
        var p = solver;
        ctx.strokeStyle = 'rgba(79,216,255,.5)';
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(p.x, p.y, 5 + Math.sin(t * 6) * 1.6, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = 'rgba(79,216,255,.95)';
        ctx.beginPath(); ctx.arc(p.x, p.y, 1.6, 0, Math.PI * 2); ctx.fill();
      }
    }

    var t0 = performance.now();
    function loop(now) {
      if (!document.hidden) {
        var t = (now - t0) / 1000;
        if (!solver) {
          var target = nextTarget();
          if (target) solver = { x: W * 0.5, y: H * 0.5, tx: target.x, ty: target.y, target: target, hit: false };
        } else {
          solver.x = lerp(solver.x, solver.tx, 0.02);
          solver.y = lerp(solver.y, solver.ty, 0.02);
          if (!solver.hit && Math.hypot(solver.x - solver.tx, solver.y - solver.ty) < 6) {
            solver.hit = true;
            solver.target.done = 1;
            solvedCount++;
            legendText();
          }
          if (solver.hit) {
            solver.hit = false;
            solver = null;
          }
        }
        draw(t);
      }
      requestAnimationFrame(loop);
    }

    function pick(e) {
      var r = cv.getBoundingClientRect();
      var mx = e.clientX - r.left, my = e.clientY - r.top;
      var best = null, bd = 18;
      stars.forEach(function (s) {
        var d = Math.hypot(s.x - mx, s.y - my);
        if (d < bd) { bd = d; best = s; }
      });
      if (caption) {
        caption.textContent = best
          ? best.n + (best.s === 'open' ? ' — open' : ' — closed')
          : 'Hover a point to read the problem';
      }
    }
    cv.addEventListener('pointermove', pick);
    cv.addEventListener('pointerleave', function () {
      if (caption) caption.textContent = 'Hover a point to read the problem';
    });

    window.addEventListener('resize', function () { resize(); seed(); }, { passive: true });
    resize(); seed(); legendText();
    requestAnimationFrame(loop);
  }

  /* ======================================================= 6. CHROME / UI */
  function buildUI() {
    var readSection = document.getElementById('readSection');
    var readFps = document.getElementById('readFps');
    var live = document.getElementById('live');

    var sections = [
      { id: 'top', name: 'TRACK A / HUMAN' },
      { id: 'premise', name: '01 / PREMISE' },
      { id: 'flagship', name: '02 / FLAGSHIP' },
      { id: 'atlas', name: '03 / ATLAS' },
      { id: 'problems', name: '04 / PROBLEMS' },
      { id: 'systems', name: '05 / SYSTEMS' },
      { id: 'method', name: '06 / METHOD' },
      { id: 'contact', name: '07 / CONTACT' }
    ];

    if ('IntersectionObserver' in window) {
      var spy = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          var found = null;
          sections.forEach(function (s) { if (s.id === en.target.id) found = s; });
          if (!found) return;
          if (readSection) readSection.textContent = found.name;
          if (live) live.textContent = found.name.replace('/', '—');
        });
      }, { threshold: 0.45 });
      sections.forEach(function (s) {
        var el = document.getElementById(s.id);
        if (el) spy.observe(el);
      });
    }

    var indexPanel = document.getElementById('sheetIndex');
    var helpPanel = document.getElementById('helpPanel');
    var indexOpen = document.getElementById('indexOpen');
    var lastFocus = null;

    function open(panel, opener) {
      if (!panel) return;
      lastFocus = opener || document.activeElement;
      panel.hidden = false;
      if (opener) opener.setAttribute('aria-expanded', 'true');
      var f = panel.querySelector('a[href], button');
      if (f) f.focus();
      document.documentElement.style.overflow = 'hidden';
    }
    function close(panel, opener) {
      if (!panel) return;
      panel.hidden = true;
      if (opener) opener.setAttribute('aria-expanded', 'false');
      document.documentElement.style.overflow = '';
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }
    if (indexOpen) indexOpen.addEventListener('click', function () { open(indexPanel, indexOpen); });
    var indexClose = document.getElementById('indexClose');
    var helpClose = document.getElementById('helpClose');
    if (indexClose) indexClose.addEventListener('click', function () { close(indexPanel, indexOpen); });
    if (helpClose) helpClose.addEventListener('click', function () { close(helpPanel); });

    [indexPanel, helpPanel].forEach(function (panel) {
      if (!panel) return;
      panel.addEventListener('click', function (e) {
        var link = e.target.closest && e.target.closest('a[href^="#"]');
        if (link) close(panel, panel === indexPanel ? indexOpen : null);
      });
    });

    document.addEventListener('keydown', function (e) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      var tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea') return;
      var k = e.key;
      if (k === 'Escape') { close(indexPanel, indexOpen); close(helpPanel); return; }
      if (k === 'i' || k === 'I') {
        if (indexPanel.hidden) open(indexPanel, indexOpen); else close(indexPanel, indexOpen);
        return;
      }
      if (k === '?') { if (helpPanel.hidden) open(helpPanel); else close(helpPanel); return; }
      var map = { '1': 'premise', '2': 'flagship', '3': 'atlas', '4': 'problems', '5': 'systems' };
      if (map[k]) {
        var el = document.getElementById(map[k]);
        if (el) el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      }
    });

    /* fps */
    var frames = 0, acc = 0;
    return function tickFps(dt) {
      frames++; acc += dt;
      if (acc > 0.7) {
        if (readFps) readFps.textContent = Math.round(frames / acc) + ' FPS · ' + (fieldOk ? 'WEBGL2' : 'DOM ONLY');
        frames = 0; acc = 0;
      }
    };
  }

  /* ==================================================================== GO */
  buildField();
  buildDual();
  buildSurf();
  buildAtlas();
  buildProblems();
  var tickFps = buildUI();

  function loop(now) {
    var dt = Math.min(0.05, (now - last) / 1000) || 0.016;
    last = now;
    renderField(dt);
    tickFps(dt);
    requestAnimationFrame(loop);
  }
  if (!reduce) {
    requestAnimationFrame(loop);
  } else {
    renderField(0);
    window.addEventListener('scroll', function () { renderField(0); }, { passive: true });
  }

  window.__shadow = { render: renderField, field: function () { return fieldOk; } };
})();

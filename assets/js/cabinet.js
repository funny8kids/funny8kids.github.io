/* ==========================================================================
   器物志 — the page's own behaviour: drawers, sound, reveals, the vitrine and
   the guestbook. No framework; every page loads this one file.
   ========================================================================== */
(function () {
  'use strict';

  var sound = window.CabinetSound;
  var root = document.documentElement;

  /* ---- sound: quiet until the visitor says otherwise --------------------- */
  var soundBtn = document.querySelector('[data-sound]');
  var SOUND_KEY = 'cabinet.sound';

  function applySound(on) {
    if (!sound) return;
    var ok = sound.set(on);
    if (soundBtn) {
      soundBtn.setAttribute('aria-pressed', ok ? 'true' : 'false');
      var label = soundBtn.querySelector('.chip__label');
      if (label) label.textContent = ok ? '声音 · 开' : '声音 · 关';
    }
    try { localStorage.setItem(SOUND_KEY, ok ? '1' : '0'); } catch (e) { /* private mode */ }
  }

  if (soundBtn && sound) {
    var stored = null;
    try { stored = localStorage.getItem(SOUND_KEY); } catch (e) { /* ignore */ }
    applySound(stored === '1');
    soundBtn.addEventListener('click', function () { applySound(!sound.enabled); });
  }

  /* ---- veil: the curtain between rooms ---------------------------------- */
  var veil = document.querySelector('.veil');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (veil) {
    window.addEventListener('pageshow', function (e) {
      if (e.persisted) veil.classList.remove('is-out');
    });

    if (!reduce) {
      document.addEventListener('click', function (e) {
        var a = e.target.closest ? e.target.closest('a[href]') : null;
        if (!a || e.defaultPrevented || e.button !== 0) return;
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        if (a.target === '_blank' || a.hasAttribute('download')) return;
        var href = a.getAttribute('href') || '';
        if (!href || href.charAt(0) === '#' || /^(mailto|tel):/i.test(href)) return;
        if (a.origin !== window.location.origin) return;
        e.preventDefault();
        veil.classList.add('is-out');
        window.setTimeout(function () { window.location.href = a.href; }, 560);
      });
    }
  }

  /* ---- 3D tilt: labels, glass and books answer the pointer -------------- */
  var tilts = document.querySelectorAll('[data-tilt]');
  if (tilts.length && !reduce && window.matchMedia('(hover: hover)').matches) {
    Array.prototype.forEach.call(tilts, function (el) {
      var max = Number(el.getAttribute('data-tilt')) || 5;
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width;
        var py = (e.clientY - r.top) / r.height;
        el.style.setProperty('--rx', ((0.5 - py) * max * 2).toFixed(2) + 'deg');
        el.style.setProperty('--ry', ((px - 0.5) * max * 2).toFixed(2) + 'deg');
        el.style.setProperty('--gx', (px * 100).toFixed(1) + '%');
        el.style.setProperty('--gy', (py * 100).toFixed(1) + '%');
        el.style.setProperty('--glare', '1');
        el.classList.add('is-tilting');
      });
      el.addEventListener('pointerleave', function () {
        el.classList.remove('is-tilting');
        el.style.setProperty('--rx', '0deg');
        el.style.setProperty('--ry', '0deg');
        el.style.setProperty('--glare', '0');
      });
    });
  }

  /* ---- floor plan: the slab lies down as it reaches you ----------------- */
  var plan = document.querySelector('[data-plan]');
  if (plan && !reduce) {
    var layDown = function () {
      var r = plan.getBoundingClientRect();
      var vh = window.innerHeight || 800;
      var mid = r.top + r.height / 2;
      var p = Math.min(1, Math.max(0, (vh - mid) / (vh * 0.55)));
      plan.style.setProperty('--tilt', ((1 - p) * 42).toFixed(2) + 'deg');
      plan.style.setProperty('--lift', ((1 - p) * 24).toFixed(1) + 'px');
    };
    var queued = false;
    var onScroll = function () {
      if (queued) return;
      queued = true;
      window.requestAnimationFrame(function () { queued = false; layDown(); });
    };
    layDown();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
  }

  /* ---- drawers ----------------------------------------------------------- */
  var pulls = Array.prototype.slice.call(document.querySelectorAll('[data-pull]'));
  var api = null;

  function syncPulls() {
    pulls.forEach(function (btn) {
      var i = Number(btn.getAttribute('data-pull'));
      var open = api ? api.isOpen(i) : false;
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      var text = btn.querySelector('span');
      if (text) text.textContent = open ? '推回' : '拉开';
    });
  }

  pulls.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var i = Number(btn.getAttribute('data-pull'));
      if (api) { api.toggle(i); return; }
      /* no WebGL: the CSS cabinet already links straight to the specimen */
      var link = document.querySelector('.cabinet-fallback a[data-drawer="' + i + '"]');
      if (link) link.click();
    });
  });

  window.addEventListener('cabinet:ready', function (e) {
    api = e.detail;
    syncPulls();
  });
  window.addEventListener('cabinet:state', syncPulls);
  window.addEventListener('cabinet:fallback', function () {
    var bar = document.querySelector('.stage__bar');
    if (bar) bar.hidden = true;
  });

  /* ---- reveal ------------------------------------------------------------ */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && reveals.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---- vitrine: swap the exhibit under the glass ------------------------- */
  var vitrine = document.querySelector('[data-vitrine]');
  if (vitrine) {
    var img = vitrine.querySelector('.vitrine__img');
    var cap = vitrine.querySelector('[data-caption]');
    var credit = vitrine.querySelector('[data-credit]');
    var thumbs = vitrine.querySelectorAll('.thumb');
    thumbs.forEach(function (thumb) {
      thumb.addEventListener('click', function () {
        var src = thumb.getAttribute('data-src');
        if (!src || img.getAttribute('src') === src) return;
        thumbs.forEach(function (t) { t.setAttribute('aria-current', t === thumb ? 'true' : 'false'); });
        if (reduce) {
          img.setAttribute('src', src);
          img.setAttribute('alt', thumb.getAttribute('data-alt') || '');
          if (cap) cap.textContent = thumb.getAttribute('data-caption') || '';
          if (credit) credit.textContent = thumb.getAttribute('data-credit') || '';
          return;
        }
        /* the print turns over inside the case */
        vitrine.classList.add('is-flipping');
        window.setTimeout(function () {
          img.setAttribute('src', src);
          img.setAttribute('alt', thumb.getAttribute('data-alt') || '');
          if (cap) cap.textContent = thumb.getAttribute('data-caption') || '';
          if (credit) credit.textContent = thumb.getAttribute('data-credit') || '';
          vitrine.classList.remove('is-flipping');
        }, 260);
        if (sound) sound.paper();
      });
    });
    vitrine.addEventListener('pointerenter', function () { if (sound) sound.glass(); });
  }

  /* ---- guestbook: local only, never leaves this browser ------------------ */
  var book = document.querySelector('[data-guestbook]');
  if (book) {
    var KEY = 'cabinet.guestbook';
    var list = book.querySelector('[data-entries]');
    var form = book.querySelector('form');

    function read() {
      try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; }
    }
    function write(items) {
      try { localStorage.setItem(KEY, JSON.stringify(items.slice(0, 20))); } catch (e) { /* ignore */ }
    }
    function render() {
      var items = read();
      list.textContent = '';
      if (!items.length) {
        var empty = document.createElement('li');
        empty.className = 'entry-note entry-note--empty';
        empty.textContent = '这一页还是空的。写下第一条。';
        list.appendChild(empty);
        return;
      }
      items.forEach(function (item) {
        var li = document.createElement('li');
        li.className = 'entry-note';
        var p = document.createElement('p');
        p.textContent = item.note;
        var foot = document.createElement('footer');
        var who = document.createElement('span');
        who.textContent = item.name || '匿名访客';
        var when = document.createElement('span');
        when.textContent = item.at;
        foot.appendChild(who);
        foot.appendChild(when);
        li.appendChild(p);
        li.appendChild(foot);
        list.appendChild(li);
      });
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = form.querySelector('[name="name"]');
      var note = form.querySelector('[name="note"]');
      var text = (note.value || '').trim();
      if (!text) { note.focus(); return; }
      var items = read();
      var now = new Date();
      var pad = function (n) { return String(n).padStart(2, '0'); };
      items.unshift({
        name: (name.value || '').trim().slice(0, 24),
        note: text.slice(0, 400),
        at: now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate())
      });
      write(items);
      form.reset();
      render();
      if (sound) sound.paper();
    });

    render();
  }

  /* ---- the year in the colophon ------------------------------------------ */
  var year = document.querySelector('[data-year]');
  if (year) year.textContent = String(new Date().getFullYear());
})();

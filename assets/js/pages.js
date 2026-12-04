(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js');

  const progress = document.createElement('div');
  progress.className = 'reading-progress';
  progress.setAttribute('aria-hidden', 'true');
  progress.innerHTML = '<i></i>';
  document.body.prepend(progress);
  const progressBar = progress.querySelector('i');
  const updateProgress = () => {
    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    progressBar.style.width = `${Math.min(100, scrollY / max * 100).toFixed(2)}%`;
  };
  updateProgress();
  addEventListener('scroll', updateProgress, { passive: true });
  addEventListener('resize', updateProgress, { passive: true });

  const revealItems = document.querySelectorAll('.project-card,.case-content section,.about-copy,.principle-list article,.lab-card,.card,.page-hero__side,.section-head,.plate,.repo-list a,.cta-strip');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((el) => el.classList.add('reveal', 'is-visible'));
  } else {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -5% 0px', threshold: .01 });
    revealItems.forEach((el) => { el.classList.add('reveal'); revealObserver.observe(el); });
    /* safety net: never leave content invisible if the observer mis-fires */
    setTimeout(() => {
      revealItems.forEach((el) => { if (el.getBoundingClientRect().top < innerHeight) el.classList.add('is-visible'); });
    }, 1200);
  }

  const tocLinks = [...document.querySelectorAll('.case-toc a')];
  if (tocLinks.length && 'IntersectionObserver' in window) {
    const tocObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        tocLinks.forEach((link) => link.classList.toggle('is-active', link.getAttribute('href') === `#${entry.target.id}`));
      });
    }, { rootMargin: '-18% 0px -70% 0px', threshold: 0 });
    tocLinks.forEach((link) => {
      const section = document.querySelector(link.getAttribute('href'));
      if (section) tocObserver.observe(section);
    });
  }

  const menu = $('mobileMenu');
  const toggle = $('menuToggle');
  toggle?.addEventListener('click', () => {
    if (!menu) return;
    const open = menu.hidden;
    menu.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? 'Close' : 'Menu';
    if (open) requestAnimationFrame(() => menu.querySelector('a')?.focus());
  });
  menu?.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
    menu.hidden = true;
    toggle?.setAttribute('aria-expanded', 'false');
    if (toggle) toggle.textContent = 'Menu';
  }));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu && !menu.hidden) {
      menu.hidden = true;
      toggle?.setAttribute('aria-expanded', 'false');
      if (toggle) toggle.textContent = 'Menu';
      toggle?.focus();
    }
  });

  document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = String(new Date().getFullYear()); });
  const form = $('signalForm');
  const status = $('signalStatus');
  if (form && status) {
    const name = $('signalName');
    const signal = $('signalText');
    const saved = (() => { try { return localStorage.getItem('dj-signal'); } catch (_) { return ''; } })();
    if (saved) {
      try {
        const data = JSON.parse(saved);
        if (name) name.value = data.name || '';
        if (signal) signal.value = data.signal || '';
        status.textContent = 'Your last signal is still here.';
      } catch (_) {}
    }
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const nameValue = name?.value.trim() || '';
      const signalValue = signal?.value.trim() || '';
      if (!nameValue || !signalValue) {
        status.textContent = 'Both a name and a signal are needed.';
        (!nameValue ? name : signal)?.focus();
        return;
      }
      try { localStorage.setItem('dj-signal', JSON.stringify({ name: nameValue, signal: signalValue, at: Date.now() })); } catch (_) {}
      status.textContent = 'Signal saved on this device. Nothing was uploaded.';
    });
  }
})();

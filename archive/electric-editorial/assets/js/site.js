(() => {
  'use strict';

  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const store = {
    get(key, fallback = '') { try { return localStorage.getItem(key) || fallback; } catch (_) { return fallback; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch (_) {} }
  };

  const copy = {
    zh: {
      skip: '跳到主要内容', navWork: '作品', navAbout: '关于', navNotes: '手记', navContact: '联系', navArchive: '旧版档案 ↗',
      status: 'OPEN TO CURIOUS PROBLEMS', themeToggle: '切换主题', menuOpen: '打开菜单', menuClose: '关闭菜单',
      heroLine1: '复杂系统，', heroLine2: '有趣表达。', heroLine3: '让代码被感知。',
      heroLead: '我是 Dominic Jamil。用代码、3D 与叙事，把抽象问题变成清晰、好玩、值得记住的体验。', heroCta: '查看作品',
      aboutLabel: '关于', aboutKicker: 'PROFILE / APPROACH', portraitCaption: '开发者 / 系统思考者 / 玩家',
      manifestoLine1: '代码是材料，', manifestoLine2: '好奇心是命题。',
      manifestoBody: '我在工程与设计的交界处工作。喜欢把复杂系统拆开，再用清晰的结构、恰当的动效和一点玩心重新组装。好的体验不应该让人注意到技术，而应该让人记得那一刻。',
      meta1: 'BASED ON THE OPEN WEB', meta2: 'WORKING WORLDWIDE',
      workLabel: '作品', workKicker: 'SELECTED SYSTEMS / 2024—2026', workTitle: '被种下的三个系统。',
      workLead: '不是模板化的项目卡片，而是三种不同的问题：知识如何生长、系统如何自愈、探索如何发生。',
      project1Body: '从注意力机制到多智能体协作，一本从第一性原理生长到生产实践的花园地图册。',
      project2Body: '像自愈的生态系统一样，让部署、监控与修复在 TypeScript 管道里安静运转。',
      project3Body: '浏览器里的红色星球：地形、火星车与六十帧的耐心，把探索变成可以驾驶的体验。',
      principlesLabel: '法则', principlesKicker: 'OPERATING PRINCIPLES', principlesLine1: '少一点装饰。', principlesLine2: '多一点意义。',
      principle1Title: '先让结构成立', principle1Body: '视觉之前是信息。先弄清内容、路径与层级，再决定它应该长什么样。',
      principle2Title: '只留一个签名', principle2Body: '一个足够强的交互记忆点，胜过十处互相争抢的特效。',
      principle3Title: '为真实设备设计', principle3Body: '性能、触控、键盘与减少动态效果，不是上线后的补丁，而是设计本身。',
      notesLabel: '手记', notesKicker: 'NOTES FROM THE WORKBENCH', notesTitle: '工作台上的碎片。', notesLead: '关于代码、设计与那些还没成为项目的想法。',
      note1Title: '动效必须回答一个问题', note1Body: '用户该看哪里？什么变了？下一步能做什么？',
      note2Title: '创意工程不是装饰工程', note2Body: '技术应该扩大表达边界，而不是增加理解成本。',
      note3Title: '小屏幕需要更大的勇气', note3Body: '删掉层次，留下节奏；放大触点，而不是放大噪音。',
      contactLabel: '联系', contactKicker: 'START A CONVERSATION', contactLine1: '有一个', contactLine2: '有趣的问题？',
      contactBody: '项目、合作、开源，或者只是一句“这个怎么做”。写信给我，或者留下一条会保存在本机的信号。',
      nameLabel: '你的名字', signalLabel: '想说的话', sendSignal: '发送信号', formNote: '信号只保存在当前浏览器，不会上传。',
      namePlaceholder: '你的名字', signalPlaceholder: '留下一条信号…', signalRequired: '名字和信号都需要填写。', signalSaved: '信号已保存。下次回来，它还在这里。', signalRestored: '你上次留下的信号，还在这里。',
      footerLine: '独立创意开发者 · 常驻开放网页', backTop: '回到顶部 ↑'
    },
    en: {
      skip: 'Skip to content', navWork: 'Work', navAbout: 'About', navNotes: 'Notes', navContact: 'Contact', navArchive: 'Archive ↗',
      status: 'OPEN TO CURIOUS PROBLEMS', themeToggle: 'Toggle theme', menuOpen: 'Open menu', menuClose: 'Close menu',
      heroLine1: 'Complex systems,', heroLine2: 'playful ideas.', heroLine3: 'Code you can feel.',
      heroLead: 'I’m Dominic Jamil. I use code, 3D and narrative to turn abstract problems into clear, playful experiences worth remembering.', heroCta: 'View work',
      aboutLabel: 'About', aboutKicker: 'PROFILE / APPROACH', portraitCaption: 'Developer / systems thinker / player',
      manifestoLine1: 'Code is the material.', manifestoLine2: 'Curiosity is the brief.',
      manifestoBody: 'I work where engineering meets design. I like to take complex systems apart, then rebuild them with clear structure, purposeful motion and a little play. A good experience should not make you notice the technology; it should make you remember the moment.',
      meta1: 'BASED ON THE OPEN WEB', meta2: 'WORKING WORLDWIDE',
      workLabel: 'Work', workKicker: 'SELECTED SYSTEMS / 2024—2026', workTitle: 'Three systems, planted.',
      workLead: 'Not template project cards, but three different questions: how knowledge grows, how systems heal, and how exploration happens.',
      project1Body: 'From attention to multi-agent collaboration: a field guide grown from first principles into production practice.',
      project2Body: 'Like a self-healing ecosystem, deploys, monitoring and repair run quietly through a TypeScript pipeline.',
      project3Body: 'A red planet in the browser: terrain, a rover and the patience of sixty frames, turning exploration into something you can drive.',
      principlesLabel: 'Principles', principlesKicker: 'OPERATING PRINCIPLES', principlesLine1: 'Less decoration.', principlesLine2: 'More meaning.',
      principle1Title: 'Structure first', principle1Body: 'Before visual comes information. Understand the content, path and hierarchy, then decide what it should look like.',
      principle2Title: 'One signature', principle2Body: 'One strong interactive memory beats ten effects competing for the same attention.',
      principle3Title: 'Design for real devices', principle3Body: 'Performance, touch, keyboard and reduced motion are not post-launch patches. They are part of the design.',
      notesLabel: 'Notes', notesKicker: 'NOTES FROM THE WORKBENCH', notesTitle: 'Workbench fragments.', notesLead: 'On code, design and ideas that have not become projects yet.',
      note1Title: 'Motion must answer a question', note1Body: 'Where should I look? What changed? What can I do next?',
      note2Title: 'Creative engineering is not decoration', note2Body: 'Technology should expand expression, not increase the cost of understanding.',
      note3Title: 'Small screens need more courage', note3Body: 'Remove layers, keep rhythm. Enlarge targets, not noise.',
      contactLabel: 'Contact', contactKicker: 'START A CONVERSATION', contactLine1: 'Have an', contactLine2: 'interesting problem?',
      contactBody: 'A project, a collaboration, open source, or just a “how did you do this?” Write to me, or leave a signal that stays on this device.',
      nameLabel: 'Your name', signalLabel: 'Your signal', sendSignal: 'Send signal', formNote: 'Signals stay in this browser. Nothing is uploaded.',
      namePlaceholder: 'Your name', signalPlaceholder: 'Leave a signal…', signalRequired: 'Both a name and a signal are needed.', signalSaved: 'Signal saved. It will be here when you return.', signalRestored: 'Your last signal is still here.',
      footerLine: 'Independent creative developer · based on the open web', backTop: 'Back to top ↑'
    }
  };

  let lang = store.get('dj-lang', 'zh') === 'en' ? 'en' : 'zh';
  const t = (key) => copy[lang][key] || copy.zh[key] || key;

  function applyLanguage(next) {
    lang = next;
    store.set('dj-lang', lang);
    root.lang = lang === 'zh' ? 'zh-CN' : 'en';
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const value = t(el.dataset.i18n);
      if (value) el.textContent = value;
    });
    document.querySelectorAll('[data-i18n-aria]').forEach((el) => el.setAttribute('aria-label', t(el.dataset.i18nAria)));
    const toggle = document.getElementById('langToggle');
    if (toggle) {
      toggle.innerHTML = lang === 'zh' ? '中 <span>/</span> EN' : 'EN <span>/</span> 中';
      toggle.setAttribute('aria-label', lang === 'zh' ? 'Switch to English' : '切换到中文');
    }
    const name = document.getElementById('signalName');
    const signal = document.getElementById('signalText');
    if (name) name.placeholder = t('namePlaceholder');
    if (signal) signal.placeholder = t('signalPlaceholder');
    const menu = document.getElementById('menuToggle');
    if (menu) menu.setAttribute('aria-label', t(menu.getAttribute('aria-expanded') === 'true' ? 'menuClose' : 'menuOpen'));
  }

  document.getElementById('langToggle')?.addEventListener('click', () => applyLanguage(lang === 'zh' ? 'en' : 'zh'));

  const themeToggle = document.getElementById('themeToggle');
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  function syncTheme() {
    themeMeta?.setAttribute('content', root.dataset.theme === 'ink' ? '#111014' : '#F2F0E9');
  }
  themeToggle?.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'ink' ? 'paper' : 'ink';
    store.set('dj-theme', root.dataset.theme);
    syncTheme();
  });
  syncTheme();

  const menuToggle = document.getElementById('menuToggle');
  const nav = document.getElementById('siteNav');
  function setMenu(open) {
    document.body.classList.toggle('menu-open', open);
    nav?.classList.toggle('is-open', open);
    menuToggle?.setAttribute('aria-expanded', String(open));
    menuToggle?.setAttribute('aria-label', t(open ? 'menuClose' : 'menuOpen'));
  }
  menuToggle?.addEventListener('click', () => setMenu(menuToggle.getAttribute('aria-expanded') !== 'true'));
  nav?.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') setMenu(false); });

  const header = document.getElementById('siteHeader');
  const progress = document.getElementById('pageProgress');
  let scrollQueued = false;
  function onScroll() {
    const y = window.scrollY;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    header?.classList.toggle('is-solid', y > 24);
    if (progress) progress.style.width = `${Math.min(100, (y / max) * 100).toFixed(2)}%`;
    scrollQueued = false;
  }
  onScroll();
  window.addEventListener('scroll', () => {
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(onScroll);
  }, { passive: true });

  const reveals = document.querySelectorAll('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    reveals.forEach((el) => el.classList.add('is-visible'));
  } else {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach((el) => observer.observe(el));
  }

  if ('IntersectionObserver' in window) {
    const links = [...document.querySelectorAll('.site-nav a[href^="#"]')];
    const sections = ['work', 'about', 'notes', 'contact'].map((id) => document.getElementById(id)).filter(Boolean);
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((link) => {
          const active = link.getAttribute('href') === `#${entry.target.id}`;
          link.classList.toggle('is-active', active);
          if (active) link.setAttribute('aria-current', 'true');
          else link.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-30% 0px -60% 0px', threshold: 0 });
    sections.forEach((section) => navObserver.observe(section));
  }

  const preview = document.getElementById('projectPreview');
  const previewImg = preview?.querySelector('img');
  if (preview && previewImg && finePointer && !reduceMotion) {
    const rows = document.querySelectorAll('.project-row');
    rows.forEach((row) => {
      row.addEventListener('pointerenter', () => {
        previewImg.src = row.dataset.preview || '';
        preview.classList.add('is-visible');
      });
      row.addEventListener('pointermove', (event) => {
        const x = Math.min(window.innerWidth - 210, Math.max(210, event.clientX + 40));
        const y = Math.min(window.innerHeight - 160, Math.max(160, event.clientY));
        preview.style.left = `${x}px`;
        preview.style.top = `${y}px`;
      });
      row.addEventListener('pointerleave', () => preview.classList.remove('is-visible'));
    });
  }

  const form = document.getElementById('signalForm');
  const status = document.getElementById('signalStatus');
  const nameInput = document.getElementById('signalName');
  const signalInput = document.getElementById('signalText');
  if (form && status && nameInput && signalInput) {
    const saved = store.get('dj-signal');
    if (saved) {
      try {
        const data = JSON.parse(saved);
        nameInput.value = data.name || '';
        signalInput.value = data.signal || '';
        status.textContent = t('signalRestored');
      } catch (_) {}
    }
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const name = nameInput.value.trim();
      const signal = signalInput.value.trim();
      if (!name || !signal) {
        status.textContent = t('signalRequired');
        (!name ? nameInput : signalInput).focus();
        return;
      }
      store.set('dj-signal', JSON.stringify({ name, signal, at: Date.now() }));
      status.textContent = t('signalSaved');
    });
  }

  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
  applyLanguage(lang);
})();

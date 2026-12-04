/* ==========================================================================
   器物志 · CABINET OF MADE THINGS — the single source of truth for the collection.

   Every fact below was read from the public repositories on 2026-12-05
   (GitHub API + each repository's own README). Nothing is invented. When a
   repository changes, this file is the only thing that has to change.
   ========================================================================== */
(function () {
  'use strict';

  var COLLECTED = '2026-12-05';

  var SPECIMENS = [
    {
      no: '01',
      id: 'shadowsurf',
      name: 'ShadowSurf',
      cn: '影子浏览器',
      kind: '机器 · MACHINE',
      page: 'work/shadowsurf.html',
      repo: 'https://github.com/funny8kids/ShadowSurf',
      plate: 'assets/img/shadowsurf/console-dark.webp',
      plateAlt: 'ShadowSurf 控制台：三个隔离环境、影子待命与批量开关',
      line: '你照常冲浪，影子在另一个 Space 里把活干完。',
      lineEn: 'You browse as usual; a shadow agent finishes the work in another space.',
      card: 'TypeScript · Electron 45 · MIT',
      facts: [
        ['语言', 'TypeScript'],
        ['运行时', 'Electron 45 · React 19'],
        ['测试', '328 通过'],
        ['平台', 'Windows x64 · 安装包 / 便携版'],
        ['许可', 'MIT'],
        ['体积', '10,024 KB'],
        ['创建', '2026-10-31'],
        ['最近整理', '2026-11-22']
      ]
    },
    {
      no: '02',
      id: 'handbook',
      name: 'AI Agent Handbook',
      cn: 'AI Agent 手册',
      kind: '书 · BOOK',
      page: 'work/handbook.html',
      repo: 'https://github.com/funny8kids/ai-agent-handbook',
      site: 'https://violetnotes.gitbook.io/violetnotes-docs',
      plate: 'assets/img/handbook/02-agent-loop.svg',
      plateAlt: '手册第 2 章图解：Agent 核心循环——感知、规划、行动、观察，工具与记忆在旁支撑',
      line: '220 页、21 章，把话说实：原理给公式，结论给出处。',
      lineEn: '220 pages across 21 chapters, and every page has to show its work.',
      card: 'Python · 220 页 · MIT',
      facts: [
        ['语言', 'Python · Markdown'],
        ['篇幅', '220 页 · 21 章'],
        ['离线实验', '6 个 · 纯标准库 · 零 API Key'],
        ['图', '281 张'],
        ['含公式页', '128 页'],
        ['索引项目', '323 个'],
        ['许可', 'MIT'],
        ['创建', '2026-09-10'],
        ['最近整理', '2026-09-30']
      ]
    }
  ];

  window.CABINET = {
    collected: COLLECTED,
    specimens: SPECIMENS
  };
})();

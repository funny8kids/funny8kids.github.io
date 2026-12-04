/* ==========================================================================
   SHADOW TRACK — repository atlas data
   Facts are taken from the public GitHub API for github.com/funny8kids
   (stars / size / language / description), plus one-line summaries written
   from each repository's own README. Nothing here is invented.
   ========================================================================== */
(function () {
  'use strict';

  var REPOS = [
    {
      name: 'ShadowSurf', lang: 'TypeScript', stars: 1, kb: 10240, flagship: true,
      cn: '影子浏览器', code: 'SHDW',
      line: 'An AI-native browser. You browse on the human track while a shadow agent works the same session in a parallel space.',
      cnLine: '你照常冲浪,影子在另一个 Space 里把活干完。',
      stack: ['TypeScript', 'Extension', 'Agents'],
      repo: 'https://github.com/funny8kids/ShadowSurf'
    },
    {
      name: 'open-math-agents', lang: 'Registry', stars: 0, kb: 1238646, flagship: true,
      cn: '数学问题登记处', code: 'MATH',
      line: 'A collaborative registry of open mathematical problems and AI-solved problems, built for multi-agent research.',
      cnLine: '把未解的数学问题登记下来,让智能体群去解。',
      stack: ['Multi-agent', 'Registry', 'Research'],
      repo: 'https://github.com/funny8kids/open-math-agents',
      site: 'https://open-math-agents.vercel.app'
    },
    {
      name: 'ai-agent-handbook', lang: 'Python', stars: 1, kb: 16174, flagship: true,
      cn: '智能体手册', code: 'BOOK',
      line: '220 pages, 21 chapters, six offline labs and a GPT built from tokenizer to training — with nothing but the standard library.',
      cnLine: '从第一性原理到生产决策,一条能跑通的路。',
      stack: ['Python', 'Markdown', 'GitBook', 'MIT'],
      repo: 'https://github.com/funny8kids/ai-agent-handbook',
      case: 'work/ai-agent-handbook.html'
    },
    {
      name: 'Auto-DevOps', lang: 'TypeScript', stars: 0, kb: 2100, flagship: true,
      cn: '自愈运维', code: 'OPS',
      line: 'An operations platform built around one closed loop — detect, analyse, repair — with audit logs that keep it inspectable.',
      cnLine: '检测、分析、修复,三步在同一个系统里闭环。',
      stack: ['Next.js 14', 'TypeScript', 'PostgreSQL', 'Redis'],
      repo: 'https://github.com/funny8kids/Auto-DevOps',
      case: 'work/auto-devops.html'
    },
    {
      name: 'mars-rover-3d', lang: 'JavaScript', stars: 0, kb: 117180, flagship: true,
      cn: '红色静默', code: 'MARS',
      line: 'Red Starbase: a six-wheel rover crosses a stylised Mars base, repairs a tank leak, gathers samples and watches a launch.',
      cnLine: '一颗不存在的行星上,一台会磨损的六轮车。',
      stack: ['Three.js', 'WebGL2', 'Blender', 'WebAudio'],
      repo: 'https://github.com/funny8kids/mars-rover-3d',
      case: 'work/mars-rover-3d.html'
    },
    {
      name: 'wechat-ai-passager', lang: 'JavaScript', stars: 0, kb: 839, flagship: true,
      cn: '稿匠', code: '稿',
      line: 'A single-machine Windows writing tool: AI only ever produces suggestion cards, a human stays in the loop, keys are sealed with DPAPI.',
      cnLine: 'AI 只给建议卡片,改稿的权力始终在人手里。',
      stack: ['Windows', 'Desktop', 'Human-in-the-loop'],
      repo: 'https://github.com/funny8kids/wechat-ai-passager'
    },
    {
      name: 'meme_hunter', lang: 'TypeScript', stars: 0, kb: 4239,
      cn: '猎手终端', code: 'MEME',
      line: 'A self-hosted Solana research terminal that refuses to trade without evidence — validation, forward shadow, gated execution.',
      cnLine: '没有证据,就不下单。',
      stack: ['TypeScript', 'Solana', 'Research'],
      repo: 'https://github.com/funny8kids/meme_hunter'
    },
    {
      name: 'AutoFlow', lang: 'Kotlin', stars: 0, kb: 411,
      cn: '自动流', code: 'AUTO',
      line: 'Android automation, reimagined: your phone becomes a platform you program, with Jetpack Compose on top of Kotlin.',
      cnLine: '把手机变成你自己的自动化平台。',
      stack: ['Kotlin', 'Jetpack Compose', 'Android'],
      repo: 'https://github.com/funny8kids/AutoFlow'
    },
    {
      name: 'ProxyForge', lang: 'TypeScript', stars: 0, kb: 5430,
      cn: '出口锻造', code: 'PROX',
      line: 'Network egress infrastructure: typed proxy pipelines, pooling and health checks for traffic that has to be shaped before it leaves.',
      cnLine: '流量离开之前,先被锻造成该有的样子。',
      stack: ['TypeScript', 'Node 22', 'Networking'],
      repo: 'https://github.com/funny8kids/ProxyForge'
    },
    {
      name: 'VeilLab', lang: 'Python', stars: 0, kb: 4882,
      cn: 'veil 实验室', code: 'VEIL',
      line: 'VeilPool — fixed-denomination privacy pools with non-custodial relayers, a Groth16 proof flow and a compliance-aware edge. Testnet only.',
      cnLine: '固定面额的隐私池,合规边界写在明面上。',
      stack: ['Python', 'Solidity', 'Groth16', 'Testnet'],
      repo: 'https://github.com/funny8kids/VeilLab'
    },
    {
      name: 'fde-playbook', lang: 'Python', stars: 0, kb: 415,
      cn: '全栈手册', code: 'FDE',
      line: 'A 44-chapter, 143k-word playbook with 38 hand-drawn diagrams — the field guide behind the way this person actually builds.',
      cnLine: '44 章、14.3 万字、38 张手绘图的工程手册。',
      stack: ['Python', 'Markdown', 'Diagrams'],
      repo: 'https://github.com/funny8kids/fde-playbook'
    },
    {
      name: 'AI_Native_Software_Engineering', lang: 'Python', stars: 0, kb: 10978,
      cn: 'AI 原生软件工程', code: 'AINS',
      line: 'Not a list of what AI can do, but the takeover checklist of an organisation: what humans take back when the model cannot hold it.',
      cnLine: '不是 AI 的能力清单,是组织的接管清单。',
      stack: ['Python', 'Method', 'Writing'],
      repo: 'https://github.com/funny8kids/AI_Native_Software_Engineering'
    },
    {
      name: 'MusicFree', lang: 'TypeScript', stars: 0, kb: 22301, fork: true,
      cn: '音乐自由', code: 'MUS',
      line: 'A second-development of MusicFree — a cross-platform music player with a plugin ecosystem.',
      cnLine: '基于 MusicFree 的二次开发。',
      stack: ['TypeScript', 'Music', 'Plugins'],
      repo: 'https://github.com/funny8kids/MusicFree'
    },
    {
      name: 'AI-Game', lang: 'JavaScript', stars: 0, kb: 10024,
      cn: 'AI 游戏', code: 'GAME',
      line: 'An experiment in putting a model inside a game loop rather than beside it.',
      cnLine: '把模型放进游戏循环里,而不是放在旁边。',
      stack: ['JavaScript', 'Game'],
      repo: 'https://github.com/funny8kids/AI-Game'
    }
  ];

  /* ---------------------------------------------------------- generative sigil
     Every project gets a deterministic emblem derived from its name: an
     instrument dial with two voices — the human track and the shadow track. */
  function hash(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = (h * 16777619) >>> 0;
    }
    return h >>> 0;
  }
  function rng(seed) {
    var s = seed >>> 0;
    return function () {
      s ^= s << 13; s >>>= 0;
      s ^= s >> 17;
      s ^= s << 5; s >>>= 0;
      return s / 4294967296;
    };
  }
  function arc(cx, cy, r, a0, a1) {
    var x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
    var x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
    var large = (a1 - a0) > Math.PI ? 1 : 0;
    return 'M' + x0.toFixed(2) + ' ' + y0.toFixed(2) +
      'A' + r.toFixed(2) + ' ' + r.toFixed(2) + ' 0 ' + large + ' 1 ' + x1.toFixed(2) + ' ' + y1.toFixed(2);
  }

  function sigil(name, opts) {
    opts = opts || {};
    var size = opts.size || 72;
    var c = size / 2;
    var seed = hash(name);
    var rnd = rng(seed);
    var parts = [];

    var spokes = 5 + Math.floor(rnd() * 5);
    var gap = 0.18 + rnd() * 0.22;
    var a0 = rnd() * Math.PI * 2;

    /* human track — warm arcs on the outer ring */
    for (var i = 0; i < spokes; i++) {
      var start = a0 + i * (Math.PI * 2 / spokes);
      var sweep = (Math.PI * 2 / spokes) * (1 - gap);
      var r = c * (0.62 + rnd() * 0.3);
      parts.push('<path d="' + arc(c, c, r, start, start + sweep) + '" class="sg-a"/>');
    }
    /* shadow track — cool ticks on the inner ring */
    var ticks = 7 + Math.floor(rnd() * 6);
    for (var j = 0; j < ticks; j++) {
      var ang = a0 * 0.7 + j * (Math.PI * 2 / ticks);
      var ri = c * (0.2 + rnd() * 0.16), ro = ri + c * (0.06 + rnd() * 0.12);
      parts.push('<path d="M' + (c + ri * Math.cos(ang)).toFixed(2) + ' ' + (c + ri * Math.sin(ang)).toFixed(2) +
        'L' + (c + ro * Math.cos(ang)).toFixed(2) + ' ' + (c + ro * Math.sin(ang)).toFixed(2) + '" class="sg-b"/>');
    }
    /* hub */
    parts.push('<circle cx="' + c + '" cy="' + c + '" r="' + (c * (0.07 + rnd() * 0.05)).toFixed(2) + '" class="sg-h"/>');
    /* one off-axis spoke, the outlier */
    var oa = rnd() * Math.PI * 2;
    parts.push('<path d="M' + c + ' ' + c + 'L' + (c + c * 0.58 * Math.cos(oa)).toFixed(2) + ' ' +
      (c + c * 0.58 * Math.sin(oa)).toFixed(2) + '" class="sg-o"/>');

    return '<svg class="sigil" viewBox="0 0 ' + size + ' ' + size + '" width="' + size + '" height="' + size +
      '" aria-hidden="true" focusable="false">' + parts.join('') + '</svg>';
  }

  window.REPOS = REPOS;
  window.sigilFor = sigil;
})();

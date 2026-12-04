// Verify a page of this site: console errors, failed requests, cabinet readiness, screenshots.
// node tools/verify.js <url> <outPrefix> [--w=1440 --h=900 --mobile] [--open=0] [--full] [--wait=4000] [--eval="js"]
const { spawn } = require('child_process');
const fs = require('fs');
const http = require('http');

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 9340 + Math.floor(Math.random() * 40);
const sleep = ms => new Promise(r => setTimeout(r, ms));

const argv = process.argv.slice(2);
const url = argv[0];
const prefix = argv[1] || '.cache/verify';
const opt = (n, d) => { const f = argv.find(a => a.startsWith('--' + n + '=')); return f ? f.slice(n.length + 3) : d; };
const has = n => argv.includes('--' + n);
const w = Number(opt('w', has('mobile') ? '390' : '1440'));
const h = Number(opt('h', has('mobile') ? '844' : '900'));
const wait = Number(opt('wait', '7000'));
const open = opt('open', null);
const evalJs = opt('eval', null);

function getJson(path) {
  return new Promise((res, rej) => {
    http.get({ host: '127.0.0.1', port: PORT, path }, r => {
      let b = ''; r.on('data', d => b += d); r.on('end', () => { try { res(JSON.parse(b)); } catch (e) { rej(e); } });
    }).on('error', rej);
  });
}

(async () => {
  const chrome = spawn(CHROME, [
    '--headless=new', '--remote-debugging-port=' + PORT, '--no-first-run', '--no-default-browser-check',
    '--disable-extensions', '--window-size=' + w + ',' + h, '--enable-unsafe-swiftshader',
    '--use-angle=swiftshader', '--hide-scrollbars', '--autoplay-policy=no-user-gesture-required', 'about:blank'
  ], { stdio: 'ignore' });

  let target = null;
  for (let i = 0; i < 40 && !target; i++) {
    await sleep(400);
    try { const l = await getJson('/json/list'); target = l.find(t => t.type === 'page'); } catch (e) {}
  }
  if (!target) { console.log('NO TARGET'); chrome.kill(); process.exit(1); }

  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });

  let id = 0; const pending = new Map(); const logs = []; const bad = [];
  ws.onmessage = ev => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); return; }
    if (m.method === 'Runtime.consoleAPICalled' && (m.params.type === 'error' || m.params.type === 'warning'))
      logs.push('[' + m.params.type + '] ' + m.params.args.map(a => a.value !== undefined ? a.value : (a.description || a.type)).join(' '));
    if (m.method === 'Runtime.exceptionThrown') {
      const d = m.params.exceptionDetails;
      logs.push('[EXCEPTION] ' + (d.exception && (d.exception.description || d.exception.value) || d.text));
    }
    if (m.method === 'Network.responseReceived' && m.params.response.status >= 400)
      bad.push(m.params.response.status + ' ' + m.params.response.url);
    if (m.method === 'Network.loadingFailed' && m.params.errorText !== 'net::ERR_ABORTED')
      bad.push('FAIL ' + (m.params.errorText || '') + ' ' + (m.params.requestId || ''));
  };
  const send = (method, params = {}) => new Promise(res => {
    const mid = ++id; pending.set(mid, res); ws.send(JSON.stringify({ id: mid, method, params }));
  });
  const ev = async expr => {
    const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.result && r.result.result) return r.result.result.value;
    if (r.result && r.result.exceptionDetails) return 'EVAL-ERR ' + (r.result.exceptionDetails.exception && r.result.exceptionDetails.exception.description || r.result.exceptionDetails.text);
    return JSON.stringify(r.result);
  };
  const shot = async (file, opts = {}) => {
    const s = await send('Page.captureScreenshot', Object.assign({ format: 'png' }, opts));
    if (s.result && s.result.data) { fs.writeFileSync(file, Buffer.from(s.result.data, 'base64')); console.log('SHOT ' + file); }
  };

  await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable'); await send('Log.enable');
  await send('Network.setCacheDisabled', { cacheDisabled: true });
  const emu = await send('Emulation.setDeviceMetricsOverride', {
    width: w, height: h, deviceScaleFactor: has('mobile') ? 2 : 1, mobile: has('mobile')
  });
  if (emu.error) console.log('EMU ERROR ' + JSON.stringify(emu.error));
  if (has('mobile')) await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await send('Page.navigate', { url });
  await sleep(wait);

  const info = await ev(`(()=>{
    const c=document.getElementById('cabinet');
    const r=c?c.getBoundingClientRect():null;
    return {
      title: document.title,
      bodyClass: document.body.className,
      height: document.body.scrollHeight,
      canvas: c ? {px:c.width+'x'+c.height, css:Math.round(r.width)+'x'+Math.round(r.height), ready:c.classList.contains('is-ready')} : null,
      cabinet3d: typeof window.Cabinet3D,
      specimens: typeof window.CABINET,
      fonts: [...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family+' '+f.weight).slice(0,12),
      fontFail: [...document.fonts].filter(f=>f.status==='error').map(f=>f.family),
      overflowX: document.documentElement.scrollWidth > innerWidth ? document.documentElement.scrollWidth : 0
    };
  })()`);
  console.log('INFO ' + JSON.stringify(info, null, 1));

  await shot(prefix + '-top.png');
  if (has('full')) {
    const H = Number(info && info.height) || h;
    for (let y = 0; y < H; y += Math.round(h * 0.8)) { await ev('window.scrollTo(0,' + y + ')'); await sleep(140); }
    await ev('window.scrollTo(0,0)');
    await sleep(900);
    await shot(prefix + '-full.png', { captureBeyondViewport: true, clip: { x: 0, y: 0, width: w, height: Math.min(H, 20000), scale: 1 } });
  }
  if (open) {
    const i = open;
    console.log('OPEN ' + await ev(`(()=>{ const b=document.querySelector('[data-pull="${i}"]'); if(!b) return 'no pull button'; b.click(); return 'clicked '+b.getAttribute('aria-expanded'); })()`));
    await sleep(1800);
    console.log('STATE ' + await ev(`document.querySelector('[data-pull="${i}"]').getAttribute('aria-expanded')`));
    await shot(prefix + '-open' + i + '.png');
  }
  if (evalJs) { console.log('EVAL ' + await ev(evalJs)); await sleep(1200); await shot(prefix + '-eval.png'); }

  console.log('--- failed requests ---');
  console.log(bad.length ? bad.join('\n') : 'none');
  console.log('--- console ---');
  console.log(logs.length ? logs.slice(0, 40).join('\n') : 'clean');
  ws.close(); chrome.kill(); process.exit(0);
})();

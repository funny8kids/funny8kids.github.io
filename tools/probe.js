// Local headless probe: console errors, WebGL state, screenshot.
const { spawn } = require('child_process');
const fs = require('fs');
const http = require('http');

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const URL_ = process.argv[2] || 'http://127.0.0.1:8123/index.html';
const OUT = process.argv[3] || 'shot.png';
const PORT = 9333;

function getJson(path) {
  return new Promise((res, rej) => {
    http.get({ host: '127.0.0.1', port: PORT, path }, r => {
      let b = ''; r.on('data', d => b += d); r.on('end', () => { try { res(JSON.parse(b)); } catch (e) { rej(e); } });
    }).on('error', rej);
  });
}
const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const chrome = spawn(CHROME, [
    '--headless=new', '--remote-debugging-port=' + PORT, '--no-first-run', '--no-default-browser-check',
    '--disable-extensions', '--window-size=1440,900', '--enable-unsafe-swiftshader',
    '--use-angle=swiftshader', '--hide-scrollbars', 'about:blank'
  ], { stdio: 'ignore' });

  let target = null;
  for (let i = 0; i < 40 && !target; i++) {
    await sleep(400);
    try { const list = await getJson('/json/list'); target = list.find(t => t.type === 'page'); } catch (e) {}
  }
  if (!target) { console.log('NO TARGET'); chrome.kill(); process.exit(1); }

  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0; const pending = new Map(); const logs = [];
  ws.onmessage = ev => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
    if (m.method === 'Runtime.consoleAPICalled') {
      logs.push('[' + m.params.type + '] ' + m.params.args.map(a => a.value !== undefined ? a.value : (a.description || a.type)).join(' '));
    }
    if (m.method === 'Runtime.exceptionThrown') {
      const d = m.params.exceptionDetails;
      logs.push('[EXCEPTION] ' + (d.exception && (d.exception.description || d.exception.value) || d.text));
    }
    if (m.method === 'Log.entryAdded') logs.push('[log:' + m.params.entry.level + '] ' + m.params.entry.text);
  };
  const send = (method, params = {}) => new Promise(res => {
    const mid = ++id; pending.set(mid, res);
    ws.send(JSON.stringify({ id: mid, method, params }));
  });

  await send('Runtime.enable');
  await send('Log.enable');
  await send('Page.enable');
  await send('Network.enable');
  await send('Network.setCacheDisabled', { cacheDisabled: true });
  await send('Page.navigate', { url: URL_ });
  await sleep(4000);

  const evalJs = async expr => {
    const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.result && r.result.result) return r.result.result.value;
    return JSON.stringify(r.result);
  };

  console.log('WEBGL:', await evalJs(`(()=>{try{const c=document.createElement('canvas');const g=c.getContext('webgl2');return g? 'webgl2 ok :: '+g.getParameter(g.VERSION):'no webgl2';}catch(e){return 'err '+e.message}})()`));
  console.log('BODY CLASS:', await evalJs(`document.body.className`));
  console.log('CANVAS SIZE:', await evalJs(`(()=>{const c=document.getElementById('field');if(!c)return 'no canvas';return c.width+'x'+c.height+' css:'+c.clientWidth+'x'+c.clientHeight})()`));
  console.log('THREE:', await evalJs(`typeof THREE`));
  console.log('BODY HEIGHT:', await evalJs(`document.body.scrollHeight`));

  const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  if (shot.result && shot.result.data) fs.writeFileSync(OUT, Buffer.from(shot.result.data, 'base64'));
  console.log('SCREENSHOT:', OUT);

  console.log('--- console ---');
  logs.slice(0, 40).forEach(l => console.log(l));
  ws.close(); chrome.kill();
  process.exit(0);
})();

// Capture a page in several scroll positions.
const { spawn } = require('child_process');
const fs = require('fs');
const http = require('http');
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 9336;
const sleep = ms => new Promise(r => setTimeout(r, ms));
function getJson(path) {
  return new Promise((res, rej) => {
    http.get({ host: '127.0.0.1', port: PORT, path }, r => {
      let b = ''; r.on('data', d => b += d); r.on('end', () => { try { res(JSON.parse(b)); } catch (e) { rej(e); } });
    }).on('error', rej);
  });
}
(async () => {
  const url = process.argv[2];
  const prefix = process.argv[3] || 'work/page';
  const positions = (process.argv[4] || '0,0.14,0.28,0.42,0.56,0.7,0.84,1').split(',').map(Number);
  const w = Number(process.argv[5] || 1440), h = Number(process.argv[6] || 900);

  const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=' + PORT, '--no-first-run',
    '--disable-extensions', '--window-size=' + w + ',' + h, '--enable-unsafe-swiftshader', '--use-angle=swiftshader',
    '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
  let target = null;
  for (let i = 0; i < 40 && !target; i++) { await sleep(400); try { const l = await getJson('/json/list'); target = l.find(t => t.type === 'page'); } catch (e) {} }
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0; const pending = new Map(); const logs = [];
  ws.onmessage = ev => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
    if (m.method === 'Runtime.consoleAPICalled' && (m.params.type === 'error' || m.params.type === 'warning'))
      logs.push('[' + m.params.type + '] ' + m.params.args.map(a => a.value || a.description || '').join(' '));
    if (m.method === 'Runtime.exceptionThrown')
      logs.push('[EXCEPTION] ' + (m.params.exceptionDetails.exception && m.params.exceptionDetails.exception.description || m.params.exceptionDetails.text));
  };
  const send = (m, p = {}) => new Promise(res => { const mid = ++id; pending.set(mid, res); ws.send(JSON.stringify({ id: mid, method: m, params: p })); });
  const ev = async expr => {
    const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    return r.result && r.result.result ? r.result.result.value : JSON.stringify(r.result);
  };
  await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable');
  await send('Network.setCacheDisabled', { cacheDisabled: true });
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: url });
  await sleep(4000);
  const height = await ev('document.body.scrollHeight');
  console.log('page height', height);

  let i = 0;
  for (const p of positions) {
    await ev('window.scrollTo(0,' + Math.round((height - h) * p) + ')');
    await sleep(1600);
    const shot = await send('Page.captureScreenshot', { format: 'png' });
    const file = prefix + '-' + String(i).padStart(2, '0') + '-' + Math.round(p * 100) + '.png';
    fs.writeFileSync(file, Buffer.from(shot.result.data, 'base64'));
    console.log('saved', file);
    i++;
  }
  if (logs.length) { console.log('--- console ---'); logs.slice(0, 25).forEach(l => console.log(l)); }
  else console.log('console: clean');
  ws.close(); chrome.kill(); process.exit(0);
})();

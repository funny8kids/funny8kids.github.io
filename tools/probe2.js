// Deep probe: force a render, inspect three.js internals, sample canvas pixels.
const { spawn } = require('child_process');
const http = require('http');
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 9334;
const sleep = ms => new Promise(r => setTimeout(r, ms));
function getJson(path) {
  return new Promise((res, rej) => {
    http.get({ host: '127.0.0.1', port: PORT, path }, r => {
      let b = ''; r.on('data', d => b += d); r.on('end', () => { try { res(JSON.parse(b)); } catch (e) { rej(e); } });
    }).on('error', rej);
  });
}
(async () => {
  const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=' + PORT, '--no-first-run',
    '--disable-extensions', '--window-size=1440,900', '--enable-unsafe-swiftshader', '--use-angle=swiftshader',
    '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
  let target = null;
  for (let i = 0; i < 40 && !target; i++) { await sleep(400); try { const l = await getJson('/json/list'); target = l.find(t => t.type === 'page'); } catch (e) {} }
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0; const pending = new Map();
  ws.onmessage = ev => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } };
  const send = (method, params = {}) => new Promise(res => { const mid = ++id; pending.set(mid, res); ws.send(JSON.stringify({ id: mid, method, params })); });
  const ev = async expr => {
    const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.result && r.result.result) return r.result.result.value;
    return JSON.stringify(r.result);
  };
  await send('Runtime.enable'); await send('Page.enable');
  await send('Page.navigate', { url: 'http://127.0.0.1:8123/index.html' });
  await sleep(3500);

  console.log('reduce-motion media:', await ev(`matchMedia('(prefers-reduced-motion: reduce)').matches`));
  console.log('meridian:', await ev(`typeof window.__meridian`));
  console.log('views:', await ev(`window.__meridian ? window.__meridian.views.length : -1`));
  console.log('calls before:', await ev(`window.__meridian ? window.__meridian.renderer.info.render.calls : -1`));
  console.log('force render:', await ev(`(()=>{if(!window.__meridian) return 'none'; window.__meridian.render(0.016); const r=window.__meridian.renderer.info.render; return 'calls='+r.calls+' tris='+r.triangles;})()`));
  console.log('cam0:', await ev(`(()=>{const v=window.__meridian.views[0]; return JSON.stringify({key:v.key, pos:v.cam.position.toArray().map(n=>+n.toFixed(1)), aspect:+v.cam.aspect.toFixed(2), rect:JSON.stringify(v.el.getBoundingClientRect())})})()`));
  console.log('rect cover:', await ev(`JSON.stringify(document.querySelector('.cover').getBoundingClientRect())`));
  console.log('canvas css:', await ev(`(()=>{const c=document.getElementById('field');const s=getComputedStyle(c);return s.position+' z='+s.zIndex+' op='+s.opacity+' vis='+s.visibility+' disp='+s.display+' rect='+JSON.stringify(c.getBoundingClientRect())})()`));
  // sample pixels from the drawing buffer
  console.log('pixels:', await ev(`(()=>{const c=document.getElementById('field');const gl=c.getContext('webgl2');const px=new Uint8Array(4*9);let out=[];const pts=[[300,200],[700,400],[1100,600],[200,700],[900,150]];for(const p of pts){const v=new Uint8Array(4);gl.readPixels(p[0], c.height-p[1],1,1,gl.RGBA,gl.UNSIGNED_BYTE,v);out.push(p.join(',')+':'+Array.from(v).join('/'));}return out.join(' | ')})()`));
  console.log('drawCalls:', await ev(`window.__meridian.renderer.info.render.calls`));
  const shot = await send('Page.captureScreenshot', { format: 'png' });
  require('fs').writeFileSync('work/probe2.png', Buffer.from(shot.result.data, 'base64'));
  ws.close(); chrome.kill(); process.exit(0);
})();

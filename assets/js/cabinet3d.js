/* ==========================================================================
   器物志 — the cabinet. A procedural oak chest with two drawers, built from
   boxes and bevelled extrusions: no model files, every surface textured from
   the generated maps in assets/img/tex/.

   Light comes from the top left. The drawers slide on a spring, and the print
   inside each one lifts on its hinge as the drawer clears the carcass.
   ========================================================================== */
import * as THREE from 'three';

const canvas = document.getElementById('cabinet');
const stage = canvas && canvas.closest('.stage');

if (canvas && stage) init();

function init() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sound = window.CabinetSound || {};

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (err) {
    document.documentElement.classList.add('no-webgl');
    window.dispatchEvent(new CustomEvent('cabinet:fallback'));
    return;
  }

  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 2, 0.1, 40);

  /* ---- environment: one soft box up and to the left, a warm room --------- */
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x6f6558);
  const softbox = new THREE.Mesh(
    new THREE.PlaneGeometry(7, 7),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(7.5, 6.9, 6.1) })
  );
  softbox.position.set(-4.2, 5.2, 3.6);
  softbox.lookAt(0, 0, 0);
  envScene.add(softbox);
  const bounce = new THREE.Mesh(
    new THREE.PlaneGeometry(9, 5),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.35, 1.15) })
  );
  bounce.position.set(4.5, 0.6, 2.2);
  bounce.lookAt(0, 0, 0);
  envScene.add(bounce);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(envScene, 0.035).texture;
  scene.environmentIntensity = 0.62;
  pmrem.dispose();

  /* ---- light ------------------------------------------------------------- */
  const key = new THREE.DirectionalLight(0xfff0db, 2.5);
  key.position.set(-2.7, 3.7, 3.3);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.left = -2.8;
  key.shadow.camera.right = 2.8;
  key.shadow.camera.top = 2.2;
  key.shadow.camera.bottom = -2.2;
  key.shadow.camera.near = 0.6;
  key.shadow.camera.far = 12;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.035;
  key.shadow.radius = 3.5;
  scene.add(key);
  scene.add(new THREE.HemisphereLight(0xfff6ea, 0x8c7a64, 0.5));

  /* ---- textures ---------------------------------------------------------- */
  const loader = new THREE.TextureLoader();
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const load = (url, repeat) => new Promise((resolve) => {
    loader.load(url, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = maxAniso;
      if (repeat) {
        tex.wrapS = tex.wrapT = THREE.MirroredRepeatWrapping;
      }
      resolve(tex);
    }, undefined, () => resolve(null));
  });

  /* ---- materials --------------------------------------------------------- */
  const mats = {};
  const mat = (name) => mats[name];

  /* ---- geometry helpers -------------------------------------------------- */
  const SCALE = 1.15; // world units per texture repeat

  function oakBox(w, h, d, grain) {
    const g = new THREE.BoxGeometry(w, h, d);
    const uv = g.attributes.uv;
    const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    const off = Math.random();
    for (let f = 0; f < 6; f++) {
      const fw = dims[f][0];
      const fh = dims[f][1];
      const swap = grain === 'v' ? true : grain === 'h' ? false : fh > fw;
      for (let i = 0; i < 4; i++) {
        const idx = f * 4 + i;
        let u = uv.getX(idx);
        let v = uv.getY(idx);
        if (swap) { const t = u; u = v; v = t; }
        uv.setXY(idx, u * fw / SCALE + off, v * fh / SCALE + off * 0.37);
      }
    }
    return g;
  }

  function bevelPanel(w, h, thick, bevel) {
    const r = 0.014;
    const x = -w / 2;
    const y = -h / 2;
    const s = new THREE.Shape();
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y);
    s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r);
    s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h);
    s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r);
    s.quadraticCurveTo(x, y, x + r, y);
    const depth = thick - bevel * 2;
    const g = new THREE.ExtrudeGeometry(s, {
      depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 5
    });
    g.translate(0, 0, -depth / 2);
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, uv.getX(i) / SCALE + 0.13, uv.getY(i) / SCALE + 0.29);
    }
    return g;
  }

  function mesh(geo, material, parent, cast, receive) {
    const m = new THREE.Mesh(geo, material);
    m.castShadow = cast !== false;
    m.receiveShadow = receive !== false;
    if (parent) parent.add(m);
    return m;
  }

  function labelTexture(spec) {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#efe6d6';
    g.fillRect(0, 0, c.width, c.height);
    g.strokeStyle = 'rgba(26,24,21,.22)';
    g.lineWidth = 3;
    g.strokeRect(10, 10, c.width - 20, c.height - 20);
    g.fillStyle = '#b23a2e';
    g.font = '500 46px ui-monospace, "Cascadia Mono", Consolas, monospace';
    g.textBaseline = 'alphabetic';
    g.fillText('No. ' + spec.no, 52, 96);
    g.fillStyle = '#1a1815';
    g.font = '500 96px Newsreader, "Noto Serif SC", Georgia, serif';
    g.fillText(spec.name, 50, 196);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAniso;
    return tex;
  }

  /* ---- build ------------------------------------------------------------- */
  const root = new THREE.Group();
  scene.add(root);
  const ground = new THREE.Group();
  scene.add(ground);

  /* ---- dust in the light: motes drifting through the key light ----------- */
  const DUST = 70;
  const dustPos = new Float32Array(DUST * 3);
  const dustSeed = new Float32Array(DUST * 3);
  for (let i = 0; i < DUST; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 4.2;
    dustPos[i * 3 + 1] = -0.5 + Math.random() * 1.9;
    dustPos[i * 3 + 2] = -0.4 + Math.random() * 2.2;
    dustSeed[i * 3] = Math.random() * 6.283;
    dustSeed[i * 3 + 1] = 0.35 + Math.random() * 0.8;
    dustSeed[i * 3 + 2] = Math.random() * 6.283;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({
    color: 0xfff4e0, size: 0.016, transparent: true, opacity: 0.55,
    depthWrite: false, blending: THREE.AdditiveBlending
  }));
  scene.add(dust);
  let drawers = [];
  let layoutKey = '';
  let size = { w: 0, h: 0 };

  function build(cols, rows) {
    while (root.children.length) {
      const child = root.children[0];
      root.remove(child);
      child.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
    }
    drawers = [];

    const t = 0.044;
    const W = cols === 2 ? 2.62 : 1.36;
    const H = rows === 2 ? 1.3 : 0.66;
    const D = 0.94;
    const plinth = 0.075;

    const carcass = new THREE.Group();
    root.add(carcass);

    const top = mesh(oakBox(W + 0.03, t, D + 0.02, 'h'), mat('oak'), carcass);
    top.position.set(0, H / 2 - t / 2, 0.01);
    const bottom = mesh(oakBox(W, t, D, 'h'), mat('oak'), carcass);
    bottom.position.set(0, -H / 2 + t / 2, 0);
    const left = mesh(oakBox(t, H - t * 2, D, 'h'), mat('oak'), carcass);
    left.position.set(-W / 2 + t / 2, 0, 0);
    const right = mesh(oakBox(t, H - t * 2, D, 'h'), mat('oak'), carcass);
    right.position.set(W / 2 - t / 2, 0, 0);
    const back = mesh(oakBox(W - t * 2, H - t * 2, 0.02, 'h'), mat('oak'), carcass);
    back.position.set(0, 0, -D / 2 + 0.01);

    const innerW = (W - t * (cols + 1)) / cols;
    const innerH = (H - t * (rows + 1)) / rows;
    for (let c = 1; c < cols; c++) {
      const div = mesh(oakBox(t, H - t * 2, D - 0.05, 'h'), mat('oak'), carcass);
      div.position.set(-W / 2 + t + innerW * c + t * (c - 0.5), 0, 0.01);
    }
    for (let r = 1; r < rows; r++) {
      const div = mesh(oakBox(W - t * 2, t, D - 0.05, 'h'), mat('oak'), carcass);
      div.position.set(0, H / 2 - t - innerH * r - t * (r - 0.5), 0.01);
    }

    const base = mesh(oakBox(W - 0.14, plinth, D - 0.12, 'h'), mat('oakDark'), carcass);
    base.position.set(0, -H / 2 - plinth / 2, -0.01);

    while (ground.children.length) ground.remove(ground.children[0]);
    const floor = mesh(new THREE.PlaneGeometry(14, 8), mat('shadow'), ground, false, true);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -H / 2 - plinth;
    const wall = mesh(new THREE.PlaneGeometry(14, 8), mat('shadowSoft'), ground, false, true);
    wall.position.set(0, 0.6, -D / 2 - 0.62);

    const gap = 0.012;
    const dW = innerW - gap;
    const dH = innerH - gap;
    const dD = D - t - 0.03;
    const frontT = 0.034;
    const maxZ = dD * 0.74;

    const specs = window.CABINET ? window.CABINET.specimens : [];
    for (let i = 0; i < cols * rows; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const cx = -W / 2 + t + innerW * (col + 0.5) + t * col;
      const cy = H / 2 - t - innerH * (row + 0.5) - t * row;

      const g = new THREE.Group();
      g.position.set(cx, cy, 0);
      root.add(g);

      const front = mesh(bevelPanel(dW, dH, frontT, 0.007), mat('oak'), g);
      front.position.z = dD / 2 + frontT / 2;
      front.userData.drawer = i;

      const wallT = 0.018;
      const box = new THREE.Group();
      g.add(box);
      const sideL = mesh(oakBox(wallT, dH - 0.05, dD, 'h'), mat('oak'), box);
      sideL.position.set(-dW / 2 + wallT / 2 + 0.004, -0.012, 0);
      const sideR = mesh(oakBox(wallT, dH - 0.05, dD, 'h'), mat('oak'), box);
      sideR.position.set(dW / 2 - wallT / 2 - 0.004, -0.012, 0);
      const backP = mesh(oakBox(dW - 0.03, dH - 0.05, wallT, 'h'), mat('oak'), box);
      backP.position.set(0, -0.012, -dD / 2 + wallT / 2 + 0.004);
      const floorP = mesh(oakBox(dW - 0.02, wallT, dD, 'h'), mat('oak'), box);
      floorP.position.set(0, -dH / 2 + 0.03, 0);

      const felt = mesh(new THREE.PlaneGeometry(dW - 0.05, dD - 0.04), mat('felt'), box, false, true);
      felt.rotation.x = -Math.PI / 2;
      felt.position.set(0, -dH / 2 + 0.041, 0.002);

      /* brass label holder and pull */
      const frontZ = dD / 2 + frontT;
      const holderW = Math.min(0.68, dW * 0.58);
      const holderH = 0.2;
      const holderY = dH * 0.16;
      const frame = mesh(new THREE.BoxGeometry(holderW, holderH, 0.008), mat('brass'), g);
      frame.position.set(0, holderY, frontZ + 0.003);
      frame.userData.drawer = i;
      const spec = specs[i];
      if (spec) {
        const card = mesh(new THREE.PlaneGeometry(holderW - 0.05, holderH - 0.045), new THREE.MeshStandardMaterial({
          map: labelTexture(spec), roughness: 0.86, metalness: 0
        }), g, false, true);
        card.position.set(0, holderY, frontZ + 0.0075);
        card.userData.drawer = i;
      }
      for (const sx of [-1, 1]) {
        const screw = mesh(new THREE.CylinderGeometry(0.0085, 0.0085, 0.006, 14), mat('brass'), g, false, false);
        screw.rotation.x = Math.PI / 2;
        screw.position.set(sx * (holderW / 2 + 0.022), holderY, frontZ + 0.003);
      }

      const pullY = -dH * 0.2;
      const pullLen = Math.min(0.34, dW * 0.3);
      const bar = mesh(new THREE.CylinderGeometry(0.0115, 0.0115, pullLen, 20), mat('brass'), g);
      bar.rotation.z = Math.PI / 2;
      bar.position.set(0, pullY, frontZ + 0.052);
      bar.userData.drawer = i;
      for (const sx of [-1, 1]) {
        const post = mesh(new THREE.CylinderGeometry(0.0085, 0.0085, 0.052, 14), mat('brass'), g);
        post.rotation.x = Math.PI / 2;
        post.position.set(sx * pullLen * 0.36, pullY, frontZ + 0.026);
        post.userData.drawer = i;
      }

      /* the print, hinged at its foot */
      const plateW = Math.min(dW - 0.2, 0.98);
      const plateH = plateW * 0.625;
      const pivot = new THREE.Group();
      pivot.position.set(0, -dH / 2 + 0.046, 0.06);
      g.add(pivot);
      const mount = mesh(new THREE.PlaneGeometry(plateW + 0.07, plateH + 0.07), mat('paper'), pivot, true, true);
      mount.position.set(0, plateH / 2, -0.004);
      const plateMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8, metalness: 0 });
      const plate = mesh(new THREE.PlaneGeometry(plateW, plateH), plateMat, pivot, true, true);
      plate.position.set(0, plateH / 2, 0);
      plate.userData.drawer = i;
      if (spec) {
        load(spec.plate).then((tex) => {
          if (!tex) return;
          const img = tex.image || {};
          const a = img.width && img.height ? img.width / img.height : plateW / plateH;
          const k = Math.min(plateW / a, plateH);   // fit the print inside the mount
          plate.scale.set(k * a / plateW, k / plateH, 1);
          plateMat.map = tex;
          plateMat.needsUpdate = true;
          requestRender();
        });
      }

      drawers.push({
        index: i, group: g, pivot, plate, maxZ,
        pivotY: pivot.position.y,
        z: 0, v: 0, target: 0, open: false, hovered: false, hit: [front, frame, bar, plate, mount]
      });
    }

    layoutKey = cols + 'x' + rows;
    fit();
  }

  /* ---- framing ----------------------------------------------------------- */
  const need = { w: 0, h: 0 };

  function fit() {
    const cols = layoutKey.charAt(0) === '2' ? 2 : 1;
    const rows = layoutKey.charAt(2) === '2' ? 2 : 1;
    need.w = (cols === 2 ? 2.62 : 1.36) + (cols === 2 ? 0.75 : 0.42);
    need.h = (rows === 2 ? 1.3 : 0.66) + 1.15;

    const aspect = size.w / Math.max(size.h, 1);
    camera.aspect = aspect;
    const vFov = THREE.MathUtils.degToRad(camera.fov);
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * aspect);
    const dist = Math.max((need.w / 2) / Math.tan(hFov / 2), (need.h / 2) / Math.tan(vFov / 2));
    camera.userData.dist = dist;
    camera.userData.base = new THREE.Vector3(0, dist * 0.3, dist * 0.94);
    camera.userData.look = new THREE.Vector3(0, rows === 2 ? -0.18 : 0.02, 0.2);
    camera.position.copy(camera.userData.base);
    camera.lookAt(camera.userData.look);
    camera.updateProjectionMatrix();
  }

  function resize() {
    const rect = stage.getBoundingClientRect();
    const w = Math.max(320, Math.round(rect.width));
    const h = Math.max(240, Math.round(canvas.clientHeight || rect.height));
    if (w === size.w && h === size.h) return;
    size = { w, h };
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    const portrait = w / h < 0.82;
    const key = portrait ? '1x2' : '2x1';
    if (key !== layoutKey) build(portrait ? 1 : 2, portrait ? 2 : 1);
    else fit();
    requestRender();
  }

  /* ---- interaction ------------------------------------------------------- */
  const pointer = new THREE.Vector2(0, 0);
  const ndc = new THREE.Vector2();
  const raycaster = new THREE.Raycaster();
  const tmpA = new THREE.Vector3();
  const tmpB = new THREE.Vector3();
  let drag = null;
  let lastSlide = 0;

  function pick(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    ndc.set(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    const targets = [];
    drawers.forEach((d) => targets.push(...d.hit));
    const hits = raycaster.intersectObjects(targets, false);
    return hits.length ? hits[0].object.userData.drawer : -1;
  }

  function screenDir(drawer) {
    const rect = canvas.getBoundingClientRect();
    tmpA.set(drawer.group.position.x, drawer.group.position.y, 0).project(camera);
    tmpB.set(drawer.group.position.x, drawer.group.position.y, 1).project(camera);
    return {
      x: (tmpB.x - tmpA.x) * rect.width / 2,
      y: -(tmpB.y - tmpA.y) * rect.height / 2
    };
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch') return;
    const i = pick(e.clientX, e.clientY);
    if (i < 0) return;
    const d = drawers[i];
    drag = { i, x: e.clientX, y: e.clientY, z0: d.z, moved: false, t: performance.now(), lastZ: d.z };
    canvas.setPointerCapture(e.pointerId);
    canvas.classList.add('is-dragging');
  });

  canvas.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    pointer.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);

    if (drag) {
      const d = drawers[drag.i];
      const dir = screenDir(d);
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
      const len = dir.x * dir.x + dir.y * dir.y || 1;
      const dz = (dx * dir.x + dy * dir.y) / len;
      const now = performance.now();
      const dt = Math.max(now - drag.t, 1) / 1000;
      d.v = (d.z - drag.lastZ) / dt;
      drag.lastZ = d.z;
      drag.t = now;
      d.z = THREE.MathUtils.clamp(drag.z0 + dz, 0, d.maxZ);
      d.target = d.z;
      requestRender();
      return;
    }

    if (e.pointerType === 'touch') return;
    const i = pick(e.clientX, e.clientY);
    drawers.forEach((d) => { d.hovered = d.index === i; });
    canvas.style.cursor = i >= 0 ? 'grab' : 'default';
    if (i >= 0) requestRender();
  });

  function release(e) {
    if (!drag) return;
    const d = drawers[drag.i];
    const moved = drag.moved;
    drag = null;
    canvas.classList.remove('is-dragging');
    if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
    if (!d) return;
    const fling = Math.abs(d.v) > 0.9;
    const open = moved ? (fling ? d.v > 0 : d.z > d.maxZ * 0.42) : !d.open;
    setOpen(d.index, open);
  }

  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  canvas.addEventListener('pointerleave', () => {
    if (drag) return;
    pointer.set(0, 0);
    drawers.forEach((d) => { d.hovered = false; });
    requestRender();
  });

  /* touch: a tap toggles, because a vertical drag belongs to the page */
  let touchId = null;
  let touchStart = null;
  canvas.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) return;
    const t = e.touches[0];
    touchId = t.identifier;
    touchStart = { x: t.clientX, y: t.clientY, i: pick(t.clientX, t.clientY) };
  }, { passive: true });
  canvas.addEventListener('touchend', (e) => {
    if (!touchStart) return;
    const t = Array.from(e.changedTouches).find((x) => x.identifier === touchId);
    if (!t) return;
    const moved = Math.abs(t.clientX - touchStart.x) + Math.abs(t.clientY - touchStart.y);
    if (moved < 12 && touchStart.i >= 0) setOpen(touchStart.i, !drawers[touchStart.i].open);
    touchStart = null;
  }, { passive: true });

  function setOpen(i, open) {
    const d = drawers[i];
    if (!d) return;
    d.open = !!open;
    d.target = open ? d.maxZ : 0;
    window.dispatchEvent(new CustomEvent('cabinet:state', { detail: { index: i, open: d.open } }));
    if (reduce) { d.z = d.target; d.v = 0; }
    requestRender();
  }

  /* ---- loop -------------------------------------------------------------- */
  let raf = 0;
  let visible = true;
  let openAmt = 0;
  let last = performance.now();

  function requestRender() {
    if (raf || !visible) return;
    raf = requestAnimationFrame(tick);
  }

  function tick(now) {
    raf = 0;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    let moving = false;

    drawers.forEach((d) => {
      const goal = d.target + (d.hovered && !d.open && !drag ? d.maxZ * 0.05 : 0);
      const wasMoving = d.moving;
      d.moving = false;
      if (reduce) {
        d.z = goal;
        d.v = 0;
      } else {
        const k = drag && drag.i === d.index ? 0 : 150;
        const c = 19;
        const a = (goal - d.z) * k - d.v * c;
        d.v += a * dt;
        d.z += d.v * dt;
        if (d.z < 0) { d.z = 0; d.v = 0; }
        if (d.z > d.maxZ) { d.z = d.maxZ; d.v = 0; }
        if (Math.abs(goal - d.z) > 0.0006 || Math.abs(d.v) > 0.002) d.moving = true;
        else { d.z = goal; d.v = 0; }
      }
      if (d.moving) moving = true;

      d.group.position.z = d.z;
      const lift = THREE.MathUtils.smoothstep(d.z / d.maxZ, 0.28, 1);
      d.pivot.rotation.x = THREE.MathUtils.lerp(-Math.PI / 2 + 0.04, -0.52, lift);
      d.pivot.position.y = d.pivotY + 0.27 * lift;   // riser: clears the drawer front

      if (!reduce && Math.abs(d.v) > 0.35 && now - lastSlide > 95) {
        lastSlide = now;
        if (sound.slide) sound.slide(Math.min(1, Math.abs(d.v) / 2.4));
      }
      if (!reduce && wasMoving && !d.moving && Math.abs(d.z - d.target) < 0.02 && sound.thunk) sound.thunk();
    });

    /* crane: as a drawer clears the carcass the camera rises to look into it */
    const openGoal = drawers.reduce((m, d) => Math.max(m, d.z / d.maxZ), 0);
    openAmt = reduce ? openGoal : openAmt + (openGoal - openAmt) * Math.min(1, dt * 4.5);
    if (Math.abs(openGoal - openAmt) > 0.002) moving = true;

    const dist = camera.userData.dist;
    if (dist) {
      const look = camera.userData.look;
      const elev = THREE.MathUtils.lerp(0.309, 0.6, openAmt);
      const reach = dist * (1 + 0.26 * openAmt);
      const tx = reduce ? 0 : pointer.x * 0.34 + Math.sin(now / 2600) * 0.035;
      const ty = reduce ? 0 : pointer.y * 0.16 + Math.cos(now / 3100) * 0.02;
      const k = Math.min(1, dt * 3.2);
      camera.position.x += (tx - camera.position.x) * k;
      camera.position.y += (Math.sin(elev) * reach + ty - camera.position.y) * k;
      camera.position.z += (Math.cos(elev) * reach - camera.position.z) * k;
      camera.lookAt(look.x, look.y - 0.07 * openAmt, look.z + 0.14 * openAmt);
    }
    if (!reduce) {
      const t = now / 1000;
      for (let i = 0; i < DUST; i++) {
        const sp = dustSeed[i * 3 + 1];
        dustPos[i * 3] += Math.sin(t * 0.4 * sp + dustSeed[i * 3]) * 0.0014;
        dustPos[i * 3 + 1] += 0.0009 * sp;
        dustPos[i * 3 + 2] += Math.cos(t * 0.33 * sp + dustSeed[i * 3 + 2]) * 0.0011;
        if (dustPos[i * 3 + 1] > 1.5) dustPos[i * 3 + 1] = -0.5;
      }
      dustGeo.attributes.position.needsUpdate = true;
    }
    renderer.render(scene, camera);
    if (moving || !reduce) requestRender();
  }

  /* ---- lifecycle --------------------------------------------------------- */
  const io = new IntersectionObserver((entries) => {
    visible = entries.some((e) => e.isIntersecting);
    if (visible) { last = performance.now(); requestRender(); }
  }, { threshold: 0.02 });
  io.observe(stage);

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) { last = performance.now(); requestRender(); }
  });

  window.addEventListener('resize', resize);

  const ready = Promise.all([
    load('assets/img/tex/oak.webp', true),
    load('assets/img/tex/felt.webp', true),
    load('assets/img/tex/brass.webp', true),
    load('assets/img/tex/paper.webp', true),
    document.fonts ? document.fonts.ready : Promise.resolve()
  ]).then(([oak, felt, brass, paper]) => {
    mats.oak = new THREE.MeshStandardMaterial({ map: oak, roughness: 0.6, metalness: 0, envMapIntensity: 0.7 });
    mats.oakDark = new THREE.MeshStandardMaterial({ map: oak, color: 0x9a8c7c, roughness: 0.7, metalness: 0, envMapIntensity: 0.5 });
    mats.felt = new THREE.MeshStandardMaterial({ map: felt, roughness: 0.97, metalness: 0, envMapIntensity: 0.25 });
    mats.brass = new THREE.MeshStandardMaterial({ map: brass, color: 0xffffff, roughness: 0.33, metalness: 1, envMapIntensity: 1.35 });
    mats.paper = new THREE.MeshStandardMaterial({ map: paper, roughness: 0.88, metalness: 0, envMapIntensity: 0.4 });
    mats.shadow = new THREE.ShadowMaterial({ opacity: 0.3, color: 0x3a2a18 });
    mats.shadowSoft = new THREE.ShadowMaterial({ opacity: 0.16, color: 0x3a2a18 });
    if (mats.felt.map) mats.felt.map.repeat.set(3, 3);
    if (mats.paper.map) mats.paper.map.repeat.set(2, 2);

    size = { w: 0, h: 0 };
    resize();
    canvas.classList.add('is-ready');
    window.dispatchEvent(new CustomEvent('cabinet:ready', {
      detail: {
        open: (i) => setOpen(i, true),
        close: (i) => setOpen(i, false),
        toggle: (i) => setOpen(i, !drawers[i].open),
        isOpen: (i) => !!(drawers[i] && drawers[i].open)
      }
    }));
  });

  window.Cabinet3D = { ready };
}

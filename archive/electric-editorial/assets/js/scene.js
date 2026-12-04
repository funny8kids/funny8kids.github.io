(() => {
  'use strict';

  const canvas = document.getElementById('coreCanvas');
  const stage = document.querySelector('.core-stage');
  const T = window.THREE;
  if (!canvas || !stage || !T) {
    stage?.classList.add('no-webgl');
    return;
  }

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = window.matchMedia('(max-width: 820px)').matches;
  let renderer;
  try {
    renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: !mobile, powerPreference: 'high-performance' });
  } catch (_) {
    stage.classList.add('no-webgl');
    return;
  }

  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.35 : 1.75));

  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(34, 1, 0.1, 100);
  camera.position.set(0, 0, 8.2);

  const group = new T.Group();
  scene.add(group);

  const uniforms = {
    uTime: { value: 0 },
    uPulse: { value: 0 },
    uMouse: { value: new T.Vector2(0, 0) },
    uA: { value: new T.Color('#2C43F5') },
    uB: { value: new T.Color('#D9FF43') },
    uC: { value: new T.Color('#F2F0E9') }
  };

  const geometry = new T.IcosahedronGeometry(1.62, mobile ? 4 : 5);
  const material = new T.ShaderMaterial({
    uniforms,
    vertexShader: `
      uniform float uTime;
      uniform float uPulse;
      uniform vec2 uMouse;
      varying vec3 vNormal;
      varying vec3 vView;
      varying float vWave;
      void main() {
        float w1 = sin(position.x * 2.6 + uTime * 0.85);
        float w2 = cos(position.y * 3.1 - uTime * 0.62);
        float w3 = sin(position.z * 2.2 + uTime * 0.48);
        float wave = (w1 + w2 + w3) / 3.0;
        float ridge = sin((position.x + position.y + position.z) * 5.0 - uTime * 1.4);
        vec3 transformed = position + normal * (wave * 0.11 + ridge * 0.025 + uPulse * 0.16);
        transformed.x += uMouse.x * 0.08 * (position.y + 1.7) / 3.4;
        transformed.y += uMouse.y * 0.08 * (position.x + 1.7) / 3.4;
        vec4 mv = modelViewMatrix * vec4(transformed, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vView = normalize(-mv.xyz);
        vWave = wave;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform vec3 uA;
      uniform vec3 uB;
      uniform vec3 uC;
      uniform float uTime;
      varying vec3 vNormal;
      varying vec3 vView;
      varying float vWave;
      void main() {
        float fresnel = pow(1.0 - max(dot(normalize(vNormal), normalize(vView)), 0.0), 2.1);
        float band = smoothstep(-0.45, 0.65, vWave);
        vec3 color = mix(uA, uB, fresnel * 0.92);
        color = mix(color, uC, pow(fresnel, 5.0) * 0.72);
        color += uB * band * 0.08;
        float scan = sin(gl_FragCoord.y * 1.4 + uTime * 1.2) * 0.018;
        color += scan;
        gl_FragColor = vec4(color, 1.0);
      }
    `
  });

  const core = new T.Mesh(geometry, material);
  group.add(core);

  const wire = new T.Mesh(geometry, new T.MeshBasicMaterial({
    color: '#D9FF43', wireframe: true, transparent: true, opacity: mobile ? 0.07 : 0.11
  }));
  wire.scale.setScalar(1.004);
  group.add(wire);

  const ringMaterial = new T.MeshBasicMaterial({ color: '#2C43F5', transparent: true, opacity: 0.72 });
  const ring = new T.Mesh(new T.TorusGeometry(2.28, 0.012, 8, 180), ringMaterial);
  ring.rotation.set(1.08, 0.32, -0.28);
  group.add(ring);

  const ring2 = new T.Mesh(
    new T.TorusGeometry(2.62, 0.008, 8, 180),
    new T.MeshBasicMaterial({ color: '#D9FF43', transparent: true, opacity: 0.58 })
  );
  ring2.rotation.set(0.42, 1.12, 0.65);
  group.add(ring2);

  const pointCount = mobile ? 90 : 180;
  const positions = new Float32Array(pointCount * 3);
  for (let i = 0; i < pointCount; i++) {
    const radius = 2.7 + Math.random() * 1.5;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = radius * Math.cos(phi);
  }
  const pointsGeo = new T.BufferGeometry();
  pointsGeo.setAttribute('position', new T.BufferAttribute(positions, 3));
  const points = new T.Points(pointsGeo, new T.PointsMaterial({
    color: '#2C43F5', size: mobile ? 0.028 : 0.034, transparent: true, opacity: 0.52, sizeAttenuation: true
  }));
  group.add(points);

  let width = 0;
  let height = 0;
  let raf = 0;
  let running = false;
  let last = 0;
  let pulse = 0;
  let dragging = false;
  let dragX = 0;
  let dragY = 0;
  let velocityX = 0;
  let velocityY = 0;
  const pointer = new T.Vector2(0, 0);
  const smoothPointer = new T.Vector2(0, 0);
  let scroll = 0;

  function resize() {
    const rect = stage.getBoundingClientRect();
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    if (reduceMotion) renderer.render(scene, camera);
  }

  function frame(time) {
    if (!running) return;
    const dt = Math.min(2.4, (time - last) / 16.67 || 1);
    last = time;
    uniforms.uTime.value += 0.012 * dt;
    pulse *= Math.pow(0.92, dt);
    uniforms.uPulse.value = pulse;
    smoothPointer.lerp(pointer, 0.06 * dt);
    uniforms.uMouse.value.copy(smoothPointer);

    velocityX *= Math.pow(0.94, dt);
    velocityY *= Math.pow(0.94, dt);
    group.rotation.y += (0.0032 + velocityX + smoothPointer.x * 0.0018 + scroll * 0.0007) * dt;
    group.rotation.x += (velocityY + smoothPointer.y * 0.0014) * dt;
    group.rotation.z = Math.sin(time * 0.00018) * 0.08 + scroll * 0.0012;
    ring.rotation.z += 0.0016 * dt;
    ring2.rotation.y -= 0.0012 * dt;
    points.rotation.y -= 0.0008 * dt;
    const scale = 1 + Math.sin(time * 0.0007) * 0.018 + scroll * 0.00012;
    group.scale.setScalar(scale);

    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  }

  function start() {
    if (running || document.hidden || reduceMotion) return;
    running = true;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }
  function stop() {
    running = false;
    cancelAnimationFrame(raf);
  }

  canvas.addEventListener('pointermove', (event) => {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -(((event.clientY - rect.top) / rect.height) * 2 - 1);
    if (dragging) {
      velocityX += (event.clientX - dragX) * 0.00045;
      velocityY += (event.clientY - dragY) * 0.00045;
      dragX = event.clientX;
      dragY = event.clientY;
    }
  }, { passive: true });
  canvas.addEventListener('pointerleave', () => { pointer.set(0, 0); dragging = false; });
  canvas.addEventListener('pointerdown', (event) => {
    dragging = true;
    dragX = event.clientX;
    dragY = event.clientY;
    pulse = 1;
    canvas.setPointerCapture?.(event.pointerId);
  });
  canvas.addEventListener('pointerup', (event) => {
    dragging = false;
    canvas.releasePointerCapture?.(event.pointerId);
  });
  window.addEventListener('scroll', () => { scroll = Math.min(1.6, window.scrollY / Math.max(1, window.innerHeight)); }, { passive: true });
  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());

  resize();
  start();
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting ? start() : stop(), { threshold: 0 });
    observer.observe(stage);
  }
})();

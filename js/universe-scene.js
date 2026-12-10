import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// Connected Digital Universe 3D Scenes — Edify-Refined Physical Materials, Colors & Motion Paths
// Edify Color Palette: Navy #101f4d / Deep #0b1636 / Orange #f37021 / Sky #2f8fd6 / Yellow #ffc233 / Light Fog #f4f6fb

const SERVICE_ORBITS = [
  { key: 'websites', ringIdx: 0, phase: 0.4, color: '#f37021', speed: 0.42 },
  { key: 'payments', ringIdx: 1, phase: 1.55, color: '#2f8fd6', speed: 0.36 },
  { key: 'forms', ringIdx: 2, phase: 0.75, color: '#ffc233', speed: 0.48 },
  { key: 'apis', ringIdx: 0, phase: 3.45, color: '#2f8fd6', speed: 0.42 },
  { key: 'whatsapp', ringIdx: 1, phase: 3.7, color: '#16a34a', speed: 0.36 },
  { key: 'email', ringIdx: 2, phase: 2.95, color: '#f37021', speed: 0.48 },
  { key: 'sms', ringIdx: 1, phase: 5.3, color: '#7c3aed', speed: 0.36 },
];

function makeCoreNetworkTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d');

  // Edify globe oceanic-navy studio gradient + crisp grid + network hubs
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#0a3b66');
  grad.addColorStop(0.5, '#15589c');
  grad.addColorStop(1, '#0b1636');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 1.4;
  for (let x = 0; x <= 1024; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }
  for (let y = 0; y <= 512; y += 48) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1024, y);
    ctx.stroke();
  }

  // Stylized connected landmass/cluster contours matching Edify palette (#2f8fd6 / #f37021 / #16a34a)
  const clusters = [
    [220, 185, 88, 52, '#2f8fd6'],
    [512, 160, 118, 60, '#16a34a'],
    [765, 225, 104, 56, '#2f8fd6'],
    [340, 325, 82, 46, '#f37021'],
    [665, 340, 92, 48, '#ffc233'],
  ];
  clusters.forEach(([cx, cy, rx, ry, col]) => {
    const rad = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx);
    rad.addColorStop(0, col + '66');
    rad.addColorStop(1, col + '00');
    ctx.fillStyle = rad;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(cx, cy, 5.5, 0, Math.PI * 2);
    ctx.fill();
  });

  // Polar highlight caps (exact Edify yt() pattern)
  ctx.fillStyle = '#eaf3ff';
  ctx.fillRect(0, 0, 1024, 12);
  ctx.fillRect(0, 500, 1024, 12);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function initHeroUniverse(canvas, heroEl) {
  if (!canvas || !heroEl) return null;

  const reduceMotion = Boolean(window.__reduceMotion);
  const isMobile =
    window.matchMedia('(max-width: 960px)').matches ||
    (navigator.deviceMemory && navigator.deviceMemory <= 2);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !isMobile,
      alpha: true,
      powerPreference: 'high-performance',
    });
  } catch {
    return null;
  }

  const maxDpr = isMobile ? 1.25 : 1.5;
  const camera = new THREE.PerspectiveCamera(42, heroEl.clientWidth / Math.max(1, heroEl.clientHeight), 0.1, 100);
  camera.position.set(0, 0, 10.6);

  const updateSize = () => {
    const w = Math.max(1, heroEl.clientWidth);
    const h = Math.max(1, heroEl.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  updateSize();

  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const scene = new THREE.Scene();
  scene.environment = envTex;

  scene.add(new THREE.HemisphereLight(0xfff6ea, 0x9fb8d6, 0.8));
  const keyLight = new THREE.DirectionalLight(0xffffff, 1.55);
  keyLight.position.set(5, 9, 7);
  scene.add(keyLight);

  const orangeLight = new THREE.PointLight(0xf37021, 6.5, 22);
  orangeLight.position.set(5.2, 2.2, 4.2);
  const skyLight = new THREE.PointLight(0x2f8fd6, 6.2, 22);
  skyLight.position.set(-1.5, -2.6, 3.8);
  scene.add(orangeLight, skyLight);

  // Clean right-column placement matching Edify Ht=(3.7,.15,-1) perspective
  const coreGroup = new THREE.Group();
  const desktopOffset = isMobile ? new THREE.Vector3(0, 0.4, -3.2) : new THREE.Vector3(2.85, 0.06, 0);
  coreGroup.position.copy(desktopOffset);
  if (isMobile) coreGroup.scale.setScalar(0.54);
  scene.add(coreGroup);

  // 1. Glossy Metallic Navy TorusKnot Core + #f37021 Orange Wireframe Cage (Hero Centerpiece)
  const heroSculptGroup = new THREE.Group();
  const knotMesh = new THREE.Mesh(
    new THREE.TorusKnotGeometry(1.12, 0.285, 180, 32),
    new THREE.MeshPhysicalMaterial({
      color: '#101f4d',
      metalness: 0.82,
      roughness: 0.11,
      clearcoat: 1,
      clearcoatRoughness: 0.06,
      envMapIntensity: 1.5,
    })
  );
  const knotWire = new THREE.Mesh(
    new THREE.TorusKnotGeometry(1.155, 0.298, 110, 18),
    new THREE.MeshBasicMaterial({ color: '#f37021', wireframe: true, transparent: true, opacity: 0.42 })
  );
  heroSculptGroup.add(knotMesh, knotWire);
  coreGroup.add(heroSculptGroup);

  // 2. Three Tilted Orbital Motion Paths framing the TorusKnot (#f37021, #2f8fd6, #ffc233)
  const orbitSpecs = [
    { radius: 2.28, tube: 0.015, rot: [1.14, 0.24, 0.34], color: '#f37021' },
    { radius: 2.58, tube: 0.013, rot: [-0.82, 0.46, -0.32], color: '#2f8fd6' },
    { radius: 2.02, tube: 0.012, rot: [0.46, -0.94, 0.22], color: '#ffc233' },
  ];

  const orbitRings = orbitSpecs.map((spec) => {
    const grp = new THREE.Group();
    grp.rotation.set(...spec.rot);
    const torus = new THREE.Mesh(
      new THREE.TorusGeometry(spec.radius, spec.tube, 14, 180),
      new THREE.MeshStandardMaterial({
        color: spec.color,
        emissive: spec.color,
        emissiveIntensity: 0.55,
        roughness: 0.22,
        metalness: 0.55,
        transparent: true,
        opacity: 0.85,
      })
    );
    grp.add(torus);
    coreGroup.add(grp);
    return { group: grp, radius: spec.radius };
  });

  // Bright glossy faceted satellites + trailing sparks orbiting directly along the ring paths
  const satellites = {};
  const satCoreGeo = new THREE.SphereGeometry(0.12, 20, 16);
  const collarGeo = new THREE.TorusGeometry(0.2, 0.018, 10, 32);
  const trailGeo = new THREE.SphereGeometry(0.048, 10, 10);

  SERVICE_ORBITS.forEach((s) => {
    const orbit = orbitRings[s.ringIdx];
    const satGroup = new THREE.Group();

    const mat = new THREE.MeshPhysicalMaterial({
      color: s.color,
      metalness: 0.35,
      roughness: 0.16,
      clearcoat: 1,
      emissive: s.color,
      emissiveIntensity: 0.55,
    });
    const gem = new THREE.Mesh(satCoreGeo, mat);

    const collar = new THREE.Mesh(
      collarGeo,
      new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.85 })
    );
    collar.rotation.x = Math.PI * 0.42;

    const halo = new THREE.Mesh(
      new THREE.RingGeometry(0.22, 0.27, 28),
      new THREE.MeshBasicMaterial({ color: s.color, transparent: true, opacity: 0.55, side: THREE.DoubleSide })
    );
    satGroup.add(gem, collar, halo);
    orbit.group.add(satGroup);

    const trails = [0.1, 0.2].map((lag, i) => {
      const m = new THREE.Mesh(
        trailGeo,
        new THREE.MeshBasicMaterial({ color: s.color, transparent: true, opacity: 0.7 - i * 0.25 })
      );
      orbit.group.add(m);
      return { mesh: m, lag };
    });

    satellites[s.key] = { satGroup, gem, mat, halo, trails, orbit, spec: s };
  });

  // 3. Curved CatmullRom Signal Paths + Streaming Photons
  const arcCurves = [
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.35, 0.4, 0.45),
      new THREE.Vector3(-0.35, 1.85, 1.15),
      new THREE.Vector3(1.45, 0.9, -0.3),
    ]),
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.2, -0.95, 0.65),
      new THREE.Vector3(0.05, -2.05, 1.0),
      new THREE.Vector3(-1.4, -0.7, -0.55),
    ]),
  ];
  const arcPulses = arcCurves.map((curve, idx) => {
    const col = idx === 0 ? '#f37021' : '#2f8fd6';
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 48, 0.009, 8, false),
      new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.45 })
    );
    coreGroup.add(tube);
    const photon = new THREE.Mesh(
      new THREE.SphereGeometry(0.062, 12, 12),
      new THREE.MeshBasicMaterial({ color: '#ffc233' })
    );
    coreGroup.add(photon);
    return { curve, photon, speed: 0.34 + idx * 0.08, offset: idx * 0.5 };
  });

  // 4. Stardust Particles in Edify Accent Colors
  const pCount = isMobile ? 70 : 180;
  const pPos = new Float32Array(pCount * 3);
  const pCol = new Float32Array(pCount * 3);
  const cOrange = new THREE.Color('#f37021');
  const cSky = new THREE.Color('#2f8fd6');
  const cGold = new THREE.Color('#ffc233');

  for (let i = 0; i < pCount; i++) {
    pPos[i * 3] = (Math.random() - 0.5) * 15;
    pPos[i * 3 + 1] = (Math.random() - 0.5) * 9;
    pPos[i * 3 + 2] = (Math.random() - 0.5) * 7 - 1.5;
    const c = i % 5 === 0 ? cOrange : i % 4 === 0 ? cSky : cGold;
    pCol[i * 3] = c.r;
    pCol[i * 3 + 1] = c.g;
    pCol[i * 3 + 2] = c.b;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
  const particles = new THREE.Points(
    pGeo,
    new THREE.PointsMaterial({ size: 0.044, vertexColors: true, transparent: true, opacity: 0.68 })
  );
  scene.add(particles);

  let scrollProgress = 0;
  let activeKey = null;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

  const onPointerMove = (e) => {
    if (isMobile || reduceMotion) return;
    const r = heroEl.getBoundingClientRect();
    pointer.tx = (e.clientX - r.left) / Math.max(1, r.width) - 0.5;
    pointer.ty = (e.clientY - r.top) / Math.max(1, r.height) - 0.5;
  };
  window.addEventListener('pointermove', onPointerMove, { passive: true });

  const ro = new ResizeObserver(updateSize);
  ro.observe(heroEl);

  let isVisible = true;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(
      (entries) => {
        isVisible = entries[0].isIntersecting;
      },
      { threshold: 0 }
    ).observe(heroEl);
  }

  const clock = new THREE.Clock();
  let rafId = 0;

  function render() {
    rafId = requestAnimationFrame(render);
    if (!isVisible || document.hidden) {
      clock.getDelta();
      return;
    }

    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;

    pointer.x += (pointer.tx - pointer.x) * 0.06;
    pointer.y += (pointer.ty - pointer.y) * 0.06;

    camera.position.x = pointer.x * 1.15;
    camera.position.y = -pointer.y * 0.8 - scrollProgress * 0.9;
    camera.position.z = 10.6 - scrollProgress * 2.1;
    camera.lookAt(isMobile ? 0 : 0.35 * (1 - scrollProgress * 0.45), 0, 0);

    if (!reduceMotion) {
      heroSculptGroup.rotation.y += dt * 0.3;
      heroSculptGroup.rotation.x += dt * 0.14;
      coreGroup.position.y = desktopOffset.y + Math.sin(t * 0.8) * 0.1;
      coreGroup.rotation.y = pointer.x * 0.32 + scrollProgress * 0.65;
      particles.rotation.y = t * 0.025;

      orbitRings[0].group.rotation.z += dt * 0.07;
      orbitRings[1].group.rotation.z -= dt * 0.05;
      orbitRings[2].group.rotation.z += dt * 0.06;

      Object.entries(satellites).forEach(([key, item], idx) => {
        const ang = t * item.spec.speed + item.spec.phase;
        const r = item.orbit.radius;
        item.satGroup.position.set(Math.cos(ang) * r, Math.sin(ang) * r, 0);
        item.gem.rotation.y += dt * 0.9;

        const targetScale = activeKey === key ? 1.65 : 1;
        item.satGroup.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.14);
        item.mat.emissiveIntensity = activeKey === key ? 1.35 : 0.55;

        const pulse = 1 + ((t * 0.9 + idx * 0.22) % 1) * 0.65;
        item.halo.scale.setScalar(pulse);
        item.halo.material.opacity = (activeKey === key ? 0.95 : 0.55) * (1 - ((t * 0.9 + idx * 0.22) % 1));

        item.trails.forEach((tr) => {
          const ta = ang - tr.lag;
          tr.mesh.position.set(Math.cos(ta) * r, Math.sin(ta) * r, 0);
        });
      });

      arcPulses.forEach((p) => {
        const u = (t * p.speed + p.offset) % 1;
        p.curve.getPointAt(u, p.photon.position);
      });
    }

    renderer.render(scene, camera);
  }
  render();

  return {
    setScroll(p) {
      scrollProgress = Math.max(0, Math.min(1, p));
    },
    highlightNode(key) {
      activeKey = key;
    },
    dispose() {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      envTex.dispose();
      pmrem.dispose();
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) obj.material.dispose();
      });
      renderer.dispose();
    },
  };
}

// Software & Web Engineering 3D Factory + Interactive Cursor/Click Depth Field (#h3d-bg)
function createSoftwareMeshBuilders() {
  const matNavy = new THREE.MeshPhysicalMaterial({ color: '#101f4d', metalness: 0.42, roughness: 0.24, clearcoat: 0.7 });
  const matGlass = new THREE.MeshPhysicalMaterial({ color: '#ffffff', metalness: 0.08, roughness: 0.16, clearcoat: 0.9 });
  const matSky = new THREE.MeshStandardMaterial({ color: '#2f8fd6', metalness: 0.25, roughness: 0.28 });
  const matOrange = new THREE.MeshStandardMaterial({ color: '#f37021', emissive: '#f37021', emissiveIntensity: 0.18, metalness: 0.28, roughness: 0.26 });
  const matGreen = new THREE.MeshBasicMaterial({ color: '#16a34a' });
  const matYellow = new THREE.MeshBasicMaterial({ color: '#ffc233' });
  const matWireOrange = new THREE.LineBasicMaterial({ color: '#f37021', transparent: true, opacity: 0.48 });
  const matWireSky = new THREE.LineBasicMaterial({ color: '#2f8fd6', transparent: true, opacity: 0.42 });

  const sharedGeos = [];
  const track = (g) => { sharedGeos.push(g); return g; };

  // Shared micro-geometries
  const dotGeo = track(new THREE.SphereGeometry(0.042, 10, 8));
  const boxWinGeo = track(new THREE.BoxGeometry(1.18, 0.82, 0.12));
  const winEdgesGeo = track(new THREE.EdgesGeometry(boxWinGeo));
  const winBarGeo = track(new THREE.BoxGeometry(1.18, 0.16, 0.135));
  const winBlockGeo = track(new THREE.BoxGeometry(0.46, 0.36, 0.04));

  // Code bracket "<" shape
  const brkShape = new THREE.Shape();
  brkShape.moveTo(0.18, 0.34);
  brkShape.lineTo(-0.18, 0);
  brkShape.lineTo(0.18, -0.34);
  brkShape.lineTo(0.28, -0.24);
  brkShape.lineTo(0.02, 0);
  brkShape.lineTo(0.28, 0.24);
  brkShape.closePath();
  const brkGeo = track(new THREE.ExtrudeGeometry(brkShape, { depth: 0.11, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 }));
  brkGeo.center();
  const slashGeo = track(new THREE.BoxGeometry(0.09, 0.68, 0.11));

  // Server platter + core geometries
  const srvTierGeo = track(new THREE.CylinderGeometry(0.46, 0.46, 0.16, 24));
  const srvRingGeo = track(new THREE.TorusGeometry(0.47, 0.016, 8, 32));
  const cardGeo = track(new THREE.BoxGeometry(1.06, 0.68, 0.08));
  const cardEdgesGeo = track(new THREE.EdgesGeometry(cardGeo));
  const chipGeo = track(new THREE.BoxGeometry(0.2, 0.16, 0.095));
  const stripGeo = track(new THREE.BoxGeometry(0.62, 0.09, 0.092));
  const hubGeo = track(new THREE.OctahedronGeometry(0.38, 0));
  const hubEdgesGeo = track(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(0.58, 0)));

  const buildBrowserModule = () => {
    const g = new THREE.Group();
    const body = new THREE.Mesh(boxWinGeo, matGlass);
    const bar = new THREE.Mesh(winBarGeo, matNavy);
    bar.position.y = 0.33;
    const wire = new THREE.LineSegments(winEdgesGeo, matWireSky.clone());
    const d1 = new THREE.Mesh(dotGeo, matOrange); d1.position.set(-0.44, 0.33, 0.075);
    const d2 = new THREE.Mesh(dotGeo, matYellow); d2.position.set(-0.32, 0.33, 0.075);
    const d3 = new THREE.Mesh(dotGeo, matGreen);  d3.position.set(-0.20, 0.33, 0.075);
    const heroCard = new THREE.Mesh(winBlockGeo, matSky);
    heroCard.position.set(-0.24, -0.06, 0.055);
    const c2 = new THREE.Mesh(winBlockGeo, matOrange);
    c2.scale.set(0.75, 0.75, 1);
    c2.position.set(0.28, -0.06, 0.055);
    g.add(body, bar, wire, d1, d2, d3, heroCard, c2);
    g.userData.highlightLine = wire;
    return g;
  };

  const buildCodeModule = () => {
    const g = new THREE.Group();
    const left = new THREE.Mesh(brkGeo, matNavy);
    left.position.x = -0.34;
    const right = new THREE.Mesh(brkGeo, matOrange);
    right.rotation.y = Math.PI;
    right.position.x = 0.34;
    const slash = new THREE.Mesh(slashGeo, matSky);
    slash.rotation.z = -0.32;
    g.add(left, slash, right);
    return g;
  };

  const buildServerStack = () => {
    const g = new THREE.Group();
    [-0.24, 0, 0.24].forEach((y, i) => {
      const tier = new THREE.Mesh(srvTierGeo, i === 1 ? matSky : matNavy);
      tier.position.y = y;
      const led = new THREE.Mesh(dotGeo, i === 2 ? matGreen : matOrange);
      led.position.set(0.34, y, 0.28);
      g.add(tier, led);
    });
    const ring = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.CylinderGeometry(0.52, 0.52, 0.72, 12)), matWireOrange.clone());
    const ringGlow = new THREE.Mesh(srvRingGeo, matOrange);
    ringGlow.rotation.x = Math.PI / 2;
    ringGlow.position.y = 0.24;
    g.add(ring, ringGlow);
    g.userData.highlightLine = ring;
    return g;
  };

  const buildPaymentToken = () => {
    const g = new THREE.Group();
    const card = new THREE.Mesh(cardGeo, matNavy);
    const edge = new THREE.LineSegments(cardEdgesGeo, matWireOrange.clone());
    const chip = new THREE.Mesh(chipGeo, matOrange);
    chip.position.set(-0.26, 0.08, 0.01);
    const bar = new THREE.Mesh(stripGeo, matSky);
    bar.position.set(0.06, -0.14, 0.01);
    g.add(card, edge, chip, bar);
    g.userData.highlightLine = edge;
    return g;
  };

  const buildApiHub = () => {
    const g = new THREE.Group();
    const core = new THREE.Mesh(hubGeo, matSky);
    const cage = new THREE.LineSegments(hubEdgesGeo, matWireSky.clone());
    const ring = new THREE.Mesh(srvRingGeo, matOrange);
    ring.rotation.x = 1.1;
    g.add(core, cage, ring);
    g.userData.highlightLine = cage;
    return g;
  };

  return {
    builders: [buildBrowserModule, buildCodeModule, buildServerStack, buildPaymentToken, buildApiHub],
    dispose() {
      sharedGeos.forEach((g) => g.dispose());
      [matNavy, matGlass, matSky, matOrange, matGreen, matYellow, matWireOrange, matWireSky].forEach((m) => m.dispose());
    },
  };
}

// Interactive Software & Integration 3D Depth Field (#h3d-bg)
export function initAmbientUniverse(canvas) {
  if (!canvas) return null;
  const reduceMotion = Boolean(window.__reduceMotion);
  const isMobile = window.matchMedia('(max-width: 768px)').matches;
  if (reduceMotion || (navigator.deviceMemory && navigator.deviceMemory <= 2)) return null;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: !isMobile, alpha: true, powerPreference: 'high-performance' });
  } catch {
    return null;
  }

  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const fogLight = new THREE.Color('#f4f6fb');
  const fogNavy = new THREE.Color('#101f4d');
  const curFog = fogLight.clone();

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(curFog, 16, 60);
  const camera = new THREE.PerspectiveCamera(42, window.innerWidth / Math.max(1, window.innerHeight), 0.1, 140);
  camera.position.set(0, 0, 12);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;

  scene.add(new THREE.HemisphereLight(0xfff6ea, 0x9fb8d6, 0.85));
  const dl = new THREE.DirectionalLight(0xffffff, 1.25);
  dl.position.set(5, 9, 7);
  const dl2 = new THREE.DirectionalLight(0x2f8fd6, 0.65);
  dl2.position.set(-6, 3, -5);
  scene.add(dl, dl2);

  const resize = () => {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.35));
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    camera.aspect = window.innerWidth / Math.max(1, window.innerHeight);
    camera.updateProjectionMatrix();
  };
  resize();

  const factory = createSoftwareMeshBuilders();
  const items = [];
  const count = isMobile ? 16 : 30;
  const field = new THREE.Group();
  scene.add(field);

  for (let i = 0; i < count; i++) {
    const group = factory.builders[i % factory.builders.length]();
    const tDepth = i / count;
    const z = THREE.MathUtils.lerp(1.5, -76, tDepth);
    const side = i % 2 === 0 ? -1 : 1;
    // Widen side framing with depth so objects stay clear of center body copy
    const xSpread = isMobile ? (2.1 + Math.random() * 2.2 + tDepth * 1.4) : (3.8 + Math.random() * 4.2 + tDepth * 3.4);
    const x = side * xSpread;
    const y = (Math.random() - 0.5) * 6.8;
    group.position.set(x, y, z);
    group.rotation.set((Math.random() - 0.5) * 0.6, (Math.random() - 0.5) * 0.9, (Math.random() - 0.5) * 0.25);
    const sc = isMobile ? (0.56 + Math.random() * 0.22) : (0.72 + Math.random() * 0.34);
    group.scale.setScalar(sc);

    items.push({
      mesh: group,
      baseX: x,
      baseY: y,
      baseZ: z,
      baseScale: sc,
      phase: Math.random() * 6.28,
      sx: (Math.random() - 0.5) * 0.25,
      sy: (Math.random() - 0.5) * 0.32,
      pushX: 0,
      pushY: 0,
      spinBoost: 0,
      scaleBoost: 0,
    });
    field.add(group);
  }

  // Subtle API signal links connecting neighboring software nodes along each margin
  const linkPoints = [];
  for (let i = 0; i < items.length - 2; i++) {
    const a = items[i].mesh.position;
    const b = items[i + 2].mesh.position;
    if (a.distanceTo(b) < 16) linkPoints.push(a.clone(), b.clone());
  }
  const linksGeo = new THREE.BufferGeometry().setFromPoints(linkPoints);
  const linksMat = new THREE.LineBasicMaterial({ color: '#2f8fd6', transparent: true, opacity: 0.2 });
  const linksLines = new THREE.LineSegments(linksGeo, linksMat);
  field.add(linksLines);

  // Crisp subtle cursor-click 3D data pulse ring
  const pulseGeo = new THREE.RingGeometry(0.11, 0.14, 32);
  const pulseMat = new THREE.MeshBasicMaterial({ color: '#f37021', transparent: true, opacity: 0, side: THREE.DoubleSide });
  const pulseRing = new THREE.Mesh(pulseGeo, pulseMat);
  scene.add(pulseRing);
  let pulseAge = 99;

  let scrollNorm = 0;
  let smooth = 0;
  let lastSmooth = 0;
  let scrollVel = 0;
  let targetTone = 0; // 0 = Light #f4f6fb, 1 = Dark Navy #101f4d
  let smoothTone = 0;
  let paused = false;
  let raf = 0;

  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2(9, 9);
  const worldCursor = new THREE.Vector3(0, 0, 0);
  const targetWorld = new THREE.Vector3();
  const targetScaleVec = new THREE.Vector3();
  const ptr = { x: 0, y: 0, tx: 0, ty: 0 };

  const onPtr = (e) => {
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    ndc.x = (e.clientX / w) * 2 - 1;
    ndc.y = -(e.clientY / h) * 2 + 1;
    if (!isMobile) {
      ptr.tx = e.clientX / w - 0.5;
      ptr.ty = e.clientY / h - 0.5;
    }
  };

  // Emit interactive 3D ripple & impulse spin onto nearby software modules on click
  const onPtrDown = (e) => {
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    ndc.x = (e.clientX / w) * 2 - 1;
    ndc.y = -(e.clientY / h) * 2 + 1;
    raycaster.setFromCamera(ndc, camera);
    raycaster.ray.at(10, worldCursor);
    pulseRing.position.copy(worldCursor);
    pulseRing.lookAt(camera.position);
    pulseAge = 0;

    const hits = raycaster.intersectObjects(field.children, true);
    let hitRoot = null;
    if (hits.length) {
      let o = hits[0].object;
      while (o && o.parent !== field) o = o.parent;
      hitRoot = o;
    }

    for (const it of items) {
      if (it.mesh === hitRoot) {
        it.spinBoost = 6.5;
        it.scaleBoost = 0.38;
      } else if (Math.abs(it.mesh.position.z - worldCursor.z) < 18) {
        it.spinBoost = Math.max(it.spinBoost, 2.4);
        it.scaleBoost = Math.max(it.scaleBoost, 0.16);
      }
    }
  };

  window.addEventListener('pointermove', onPtr, { passive: true });
  window.addEventListener('pointerdown', onPtrDown, { passive: true });
  window.addEventListener('resize', resize, { passive: true });

  const clock = new THREE.Clock();
  function loop() {
    raf = requestAnimationFrame(loop);
    if (paused || document.hidden) {
      clock.getDelta();
      return;
    }
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    smooth += (scrollNorm - smooth) * 0.08;
    scrollVel = Math.min(0.08, Math.abs(smooth - lastSmooth) * 45);
    lastSmooth = smooth;

    smoothTone += (targetTone - smoothTone) * 0.07;
    curFog.copy(fogLight).lerp(fogNavy, smoothTone);
    scene.fog.color.copy(curFog);

    ptr.x += (ptr.tx - ptr.x) * 0.06;
    ptr.y += (ptr.ty - ptr.y) * 0.06;

    const camZ = 12 - smooth * 54;
    camera.position.set(ptr.x * 1.55, -ptr.y * 1.05, camZ);
    camera.lookAt(0, 0, camZ - 12);
    field.rotation.z = smooth * 0.16;

    if (!isMobile && Math.abs(ndc.x) <= 1) {
      raycaster.setFromCamera(ndc, camera);
    }

    for (const it of items) {
      it.spinBoost *= 0.92;
      it.scaleBoost *= 0.9;

      // Cursor magnetic proximity response
      let nearFactor = 0;
      if (!isMobile && Math.abs(ndc.x) <= 1) {
        const dz = Math.abs(it.mesh.position.z - (camZ - 9));
        if (dz < 14) {
          raycaster.ray.at(Math.max(3, camZ - it.mesh.position.z), targetWorld);
          const dx = it.mesh.position.x - targetWorld.x;
          const dy = it.mesh.position.y - targetWorld.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 2.8) {
            nearFactor = 1 - dist / 2.8;
            it.pushX += ((dx / (dist || 0.01)) * nearFactor * 0.55 - it.pushX) * 0.12;
            it.pushY += ((dy / (dist || 0.01)) * nearFactor * 0.45 - it.pushY) * 0.12;
          } else {
            it.pushX *= 0.92;
            it.pushY *= 0.92;
          }
        }
      }

      const targetSc = it.baseScale * (1 + nearFactor * 0.24 + it.scaleBoost);
      targetScaleVec.setScalar(targetSc);
      it.mesh.scale.lerp(targetScaleVec, 0.14);
      it.mesh.rotation.x += dt * (0.14 + it.sx + scrollVel * 1.2);
      it.mesh.rotation.y += dt * (0.2 + it.sy + it.spinBoost + nearFactor * 1.15);
      it.mesh.position.x = it.baseX + it.pushX;
      it.mesh.position.y = it.baseY + it.pushY + Math.sin(t * 0.72 + it.phase) * 0.26;

      if (it.mesh.userData.highlightLine) {
        it.mesh.userData.highlightLine.material.opacity = 0.35 + nearFactor * 0.55;
      }
    }

    if (pulseAge < 1.0) {
      pulseAge += dt * 2.1;
      pulseRing.scale.setScalar(1 + pulseAge * 3.2);
      pulseMat.opacity = Math.max(0, 0.42 * (1 - pulseAge));
    } else {
      pulseMat.opacity = 0;
    }

    renderer.render(scene, camera);
  }
  loop();

  return {
    setScroll(p) {
      scrollNorm = p;
    },
    setTone(tone) {
      targetTone = tone ? 1 : 0;
    },
    pause() {
      paused = true;
    },
    resume() {
      paused = false;
    },
    dispose() {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onPtr);
      window.removeEventListener('pointerdown', onPtrDown);
      window.removeEventListener('resize', resize);
      envTex.dispose();
      pmrem.dispose();
      linksGeo.dispose();
      linksMat.dispose();
      pulseGeo.dispose();
      pulseMat.dispose();
      factory.dispose();
      renderer.dispose();
    },
  };
}

export function initClosingObject(canvas, sectionEl) {
  if (!canvas || !sectionEl) return null;
  const reduceMotion = Boolean(window.__reduceMotion);
  const isMobile = window.matchMedia('(max-width: 768px)').matches;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: !isMobile, alpha: true });
  } catch {
    return null;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 50);
  camera.position.set(0, 0, 6.4);

  const resize = () => {
    const w = Math.max(1, sectionEl.clientWidth);
    const h = Math.max(1, sectionEl.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  resize();

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;

  scene.add(new THREE.AmbientLight(0xdbeafe, 0.75));
  const l1 = new THREE.PointLight(0xf37021, 6.2, 16);
  l1.position.set(3, 2, 3);
  const l2 = new THREE.PointLight(0x2f8fd6, 5.2, 16);
  l2.position.set(-3, -2, 3);
  scene.add(l1, l2);

  const closingCore = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.16, 1),
    new THREE.MeshPhysicalMaterial({
      color: '#101f4d',
      metalness: 0.78,
      roughness: 0.14,
      clearcoat: 1,
    })
  );
  const closingWire = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.24, 1),
    new THREE.MeshBasicMaterial({ color: '#f37021', wireframe: true, transparent: true, opacity: 0.42 })
  );
  const closingRingA = new THREE.Mesh(
    new THREE.TorusGeometry(1.72, 0.032, 14, 120),
    new THREE.MeshStandardMaterial({ color: '#f37021', emissive: '#f37021', emissiveIntensity: 0.35, metalness: 0.65, roughness: 0.2 })
  );
  closingRingA.rotation.set(1.05, 0.38, 0);
  const closingRingB = new THREE.Mesh(
    new THREE.TorusGeometry(2.04, 0.024, 12, 120),
    new THREE.MeshStandardMaterial({ color: '#2f8fd6', emissive: '#2f8fd6', emissiveIntensity: 0.35, metalness: 0.65, roughness: 0.2 })
  );
  closingRingB.rotation.set(-0.78, 0.62, 0.3);

  const group = new THREE.Group();
  group.position.set(isMobile ? 0 : 2.75, 0, 0);
  group.scale.setScalar(isMobile ? 0.56 : 0.88);
  group.add(closingCore, closingWire, closingRingA, closingRingB);
  scene.add(group);

  let visible = false;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
    }).observe(sectionEl);
  } else {
    visible = true;
  }

  const ro = new ResizeObserver(resize);
  ro.observe(sectionEl);

  let raf = 0;
  const clock = new THREE.Clock();
  function loop() {
    raf = requestAnimationFrame(loop);
    if (!visible || document.hidden) {
      clock.getDelta();
      return;
    }
    const dt = Math.min(clock.getDelta(), 0.05);
    if (!reduceMotion) {
      group.rotation.y += dt * 0.28;
      group.rotation.x += dt * 0.12;
    }
    renderer.render(scene, camera);
  }
  loop();

  return () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
    envTex.dispose();
    pmrem.dispose();
    renderer.dispose();
  };
}

// MotionSites / Google Flow Scroll-Scrubbed 5-Stage Progressive 3D Scrollytelling Canvas
// Supports optional drop-in external Flow frames via canvas.dataset.flowFrames = "assets/flow/|90"
export function initStoryUniverse(canvas, containerEl) {
  if (!canvas || !containerEl) return null;
  const reduceMotion = Boolean(window.__reduceMotion);
  const isMobile = window.matchMedia('(max-width: 768px)').matches;

  const flowSpec = canvas.getAttribute('data-flow-frames');
  if (flowSpec && flowSpec.includes('|')) {
    const [prefix, totalStr] = flowSpec.split('|');
    const total = Math.max(1, parseInt(totalStr, 10) || 60);
    const ctx2d = canvas.getContext('2d');
    const imgs = new Array(total);
    let currentIdx = 0;
    const drawFrame = (idx) => {
      const img = imgs[idx];
      if (!img || !img.complete || !img.naturalWidth) return;
      canvas.width = containerEl.clientWidth;
      canvas.height = containerEl.clientHeight;
      const scale = Math.max(canvas.width / img.naturalWidth, canvas.height / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      ctx2d.clearRect(0, 0, canvas.width, canvas.height);
      ctx2d.drawImage(img, (canvas.width - dw) * 0.5, (canvas.height - dh) * 0.5, dw, dh);
    };
    for (let i = 0; i < total; i++) {
      const img = new Image();
      const pad = String(i + 1).padStart(4, '0');
      img.src = `${prefix}${pad}.webp`;
      if (i === 0) img.onload = () => drawFrame(0);
      imgs[i] = img;
    }
    return {
      setProgress(p) {
        const next = Math.min(total - 1, Math.max(0, Math.round(p * (total - 1))));
        if (next !== currentIdx) {
          currentIdx = next;
          drawFrame(next);
        }
      },
      dispose() {},
    };
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: !isMobile, alpha: true, powerPreference: 'high-performance' });
  } catch {
    return null;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 60);
  camera.position.set(0, 0.25, 6.2);

  const resize = () => {
    const w = Math.max(1, containerEl.clientWidth);
    const h = Math.max(1, containerEl.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.4));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  resize();

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;

  scene.add(new THREE.AmbientLight(0xdbeafe, 0.7));
  const l1 = new THREE.PointLight(0xf37021, 5.5, 16);
  l1.position.set(3, 2, 4);
  const l2 = new THREE.PointLight(0x2f8fd6, 5.0, 16);
  l2.position.set(-3, -2, 4);
  scene.add(l1, l2);

  const root = new THREE.Group();
  scene.add(root);

  // Stage 1: Website Core
  const stage1 = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.76, 0),
    new THREE.MeshPhysicalMaterial({ color: '#101f4d', metalness: 0.72, roughness: 0.15, clearcoat: 1 })
  );
  const stage1Wire = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.82, 0),
    new THREE.MeshBasicMaterial({ color: '#f37021', wireframe: true, transparent: true, opacity: 0.45 })
  );
  root.add(stage1, stage1Wire);

  // Stage 2: Payments Ring
  const payRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.38, 0.045, 16, 100),
    new THREE.MeshStandardMaterial({ color: '#f37021', emissive: '#f37021', emissiveIntensity: 0.35, metalness: 0.6, roughness: 0.2 })
  );
  payRing.rotation.set(1.1, 0.4, 0);
  payRing.scale.setScalar(0.001);
  root.add(payRing);

  // Stage 3: APIs & DB Ring
  const apiRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.78, 0.036, 14, 100),
    new THREE.MeshStandardMaterial({ color: '#2f8fd6', emissive: '#2f8fd6', emissiveIntensity: 0.35, metalness: 0.6, roughness: 0.2 })
  );
  apiRing.rotation.set(-0.9, 0.5, 0.3);
  apiRing.scale.setScalar(0.001);
  root.add(apiRing);

  // Stage 4: Comms Satellites (WhatsApp / Email / SMS)
  const commsGroup = new THREE.Group();
  ['#16a34a', '#f37021', '#ffc233'].forEach((col, i) => {
    const a = (i / 3) * Math.PI * 2;
    const sat = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.16, 0),
      new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.55 })
    );
    sat.position.set(Math.cos(a) * 2.1, Math.sin(a) * 2.1, 0);
    commsGroup.add(sat);
  });
  commsGroup.scale.setScalar(0.001);
  root.add(commsGroup);

  let targetP = 0;
  let smoothP = 0;
  let visible = false;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
    }).observe(containerEl);
  } else {
    visible = true;
  }

  const ro = new ResizeObserver(resize);
  ro.observe(containerEl);

  let raf = 0;
  const clock = new THREE.Clock();
  function render() {
    raf = requestAnimationFrame(render);
    if (!visible || document.hidden) {
      clock.getDelta();
      return;
    }
    const dt = Math.min(clock.getDelta(), 0.05);
    smoothP += (targetP - smoothP) * 0.09;

    const s2 = THREE.MathUtils.clamp((smoothP - 0.14) / 0.22, 0.001, 1);
    const s3 = THREE.MathUtils.clamp((smoothP - 0.38) / 0.22, 0.001, 1);
    const s4 = THREE.MathUtils.clamp((smoothP - 0.62) / 0.22, 0.001, 1);

    payRing.scale.setScalar(s2);
    apiRing.scale.setScalar(s3);
    commsGroup.scale.setScalar(s4);

    if (!reduceMotion) {
      root.rotation.y += dt * 0.26;
      payRing.rotation.z += dt * 0.4;
      apiRing.rotation.z -= dt * 0.32;
      commsGroup.rotation.z += dt * 0.45;
    }
    root.rotation.x = smoothP * 0.45;
    camera.position.z = 5.4 + smoothP * 1.4;
    renderer.render(scene, camera);
  }
  render();

  return {
    setProgress(p) {
      targetP = Math.max(0, Math.min(1, p));
    },
    dispose() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}

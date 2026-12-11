import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// Twinfold Studio — Crystal Ecosystem Core & Burnished Copper Sculptural Surface
const HERO_NODES = [
  { key: 'websites',   pos: [-2.25, 1.05, 0.55],  color: '#38bdf8', tint: 'cyan',   cardType: 'browser' },
  { key: 'payments',   pos: [2.30, 0.96, -0.35],  color: '#f37021', tint: 'copper', cardType: 'payment' },
  { key: 'forms',      pos: [-2.05, -0.98, -0.25],color: '#38bdf8', tint: 'cyan',   cardType: 'bars' },
  { key: 'messaging',  pos: [2.05, -0.96, 0.65],  color: '#22c55e', tint: 'cyan',   cardType: 'wave' },
  { key: 'automation', pos: [0.15, 1.92, -0.95],  color: '#f37021', tint: 'copper', cardType: 'bars' },
];

function createUiPaneMesh(cardType, accentColor) {
  const grp = new THREE.Group();

  const pane = new THREE.Mesh(
    new THREE.BoxGeometry(0.92, 0.58, 0.025),
    new THREE.MeshPhysicalMaterial({
      color: '#11192c',
      metalness: 0.25,
      roughness: 0.14,
      transparent: true,
      opacity: 0.72,
      clearcoat: 1,
    })
  );
  const border = new THREE.LineSegments(
    new THREE.EdgesGeometry(pane.geometry),
    new THREE.LineBasicMaterial({ color: accentColor, transparent: true, opacity: 0.52 })
  );
  grp.add(pane, border);

  const barMat = new THREE.MeshBasicMaterial({ color: accentColor, transparent: true, opacity: 0.85 });
  const muteMat = new THREE.MeshBasicMaterial({ color: '#cbd5e1', transparent: true, opacity: 0.4 });

  if (cardType === 'browser') {
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.06, 0.032), barMat);
    head.position.set(0, 0.18, 0.008);
    const bodyL = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.24, 0.03), muteMat);
    bodyL.position.set(-0.18, -0.06, 0.008);
    const bodyR = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.03), barMat);
    bodyR.position.set(0.22, -0.06, 0.008);
    grp.add(head, bodyL, bodyR);
  } else if (cardType === 'payment') {
    const chip = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.034), barMat);
    chip.position.set(-0.24, 0.06, 0.008);
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.06, 0.032), muteMat);
    strip.position.set(0, -0.14, 0.008);
    grp.add(chip, strip);
  } else {
    [-0.22, -0.07, 0.08, 0.23].forEach((x, idx) => {
      const h = 0.12 + ((idx % 3) + 1) * 0.075;
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.09, h, 0.032), idx % 2 === 0 ? barMat : muteMat);
      bar.position.set(x, -0.04 + (h - 0.2) * 0.5, 0.008);
      grp.add(bar);
    });
  }

  return grp;
}

export function initHeroEcosystem(canvas, heroEl) {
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

  const maxDpr = isMobile ? 1.25 : 1.6;
  const camera = new THREE.PerspectiveCamera(40, heroEl.clientWidth / Math.max(1, heroEl.clientHeight), 0.1, 80);
  camera.position.set(0, 0.15, 9.6);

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
  renderer.toneMappingExposure = 1.22;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const scene = new THREE.Scene();
  scene.environment = envTex;

  scene.add(new THREE.HemisphereLight(0xdbeafe, 0x0b101d, 0.65));
  const rimLight = new THREE.DirectionalLight(0xffffff, 1.8);
  rimLight.position.set(4, 7, 6);
  scene.add(rimLight);

  const cyanLight = new THREE.PointLight(0x38bdf8, 8.5, 18);
  cyanLight.position.set(-1.5, 2.4, 3.2);
  const copperLight = new THREE.PointLight(0xf37021, 9.0, 18);
  copperLight.position.set(4.5, -1.6, 3.0);
  scene.add(cyanLight, copperLight);

  const cluster = new THREE.Group();
  const basePos = isMobile ? new THREE.Vector3(0, -0.35, -1.4) : new THREE.Vector3(1.85, 0.12, 0);
  cluster.position.copy(basePos);
  if (isMobile) cluster.scale.setScalar(0.58);
  scene.add(cluster);

  // 1. Central Refractive Crystal Cube + Glowing Core + Wireframe Cage
  const centerGroup = new THREE.Group();
  const crystalMat = new THREE.MeshPhysicalMaterial({
    color: '#cce7ff',
    metalness: 0.1,
    roughness: 0.06,
    transparent: true,
    opacity: 0.42,
    clearcoat: 1,
    envMapIntensity: 1.8,
  });
  const centerCrystal = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.18, 1.18), crystalMat);
  const centerWire = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(1.24, 1.24, 1.24)),
    new THREE.LineBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.78 })
  );
  const centerInnerCore = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.56, 0.56),
    new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      emissive: '#38bdf8',
      emissiveIntensity: 1.35,
      roughness: 0.18,
    })
  );
  const centerRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.25, 0.014, 12, 96),
    new THREE.MeshBasicMaterial({ color: '#f37021', transparent: true, opacity: 0.55 })
  );
  centerRing.rotation.set(1.18, 0.35, 0);
  centerGroup.add(centerCrystal, centerWire, centerInnerCore, centerRing);
  cluster.add(centerGroup);

  // 2. Five Interconnected Service Crystal Cubes + Floating Glass UI Slates
  const nodeGeo = new THREE.BoxGeometry(0.66, 0.66, 0.66);
  const nodeWireGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(0.7, 0.7, 0.7));
  const innerNodeGeo = new THREE.BoxGeometry(0.3, 0.3, 0.3);

  const nodeEntries = {};
  const conduits = [];
  const baseScaleVec = new THREE.Vector3();

  HERO_NODES.forEach((spec, idx) => {
    const nodeGrp = new THREE.Group();
    nodeGrp.position.set(...spec.pos);

    const glassShell = new THREE.Mesh(nodeGeo, crystalMat);
    const wire = new THREE.LineSegments(
      nodeWireGeo,
      new THREE.LineBasicMaterial({ color: spec.color, transparent: true, opacity: 0.68 })
    );
    const coreMat = new THREE.MeshStandardMaterial({
      color: spec.color,
      emissive: spec.color,
      emissiveIntensity: 1.15,
      roughness: 0.2,
    });
    const inner = new THREE.Mesh(innerNodeGeo, coreMat);
    const uiPane = createUiPaneMesh(spec.cardType, spec.color);
    uiPane.position.set(spec.pos[0] > 0 ? 0.85 : -0.85, 0.42, 0.32);
    uiPane.rotation.y = spec.pos[0] > 0 ? -0.25 : 0.25;

    nodeGrp.add(glassShell, wire, inner, uiPane);
    cluster.add(nodeGrp);

    // Fiber-optic curved conduit connecting Center Cube -> Service Node
    const pStart = new THREE.Vector3(0, 0, 0);
    const pEnd = new THREE.Vector3(...spec.pos);
    const pMid = pStart.clone().lerp(pEnd, 0.52);
    pMid.y += idx % 2 === 0 ? 0.55 : -0.45;
    pMid.z += 0.45;

    const curve = new THREE.CatmullRomCurve3([pStart, pMid, pEnd]);
    const tubeMat = new THREE.MeshBasicMaterial({ color: spec.color, transparent: true, opacity: 0.38 });
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 36, 0.012, 8, false), tubeMat);
    cluster.add(tube);

    const spark = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 10, 10),
      new THREE.MeshBasicMaterial({ color: '#ffffff' })
    );
    cluster.add(spark);

    conduits.push({ curve, spark, tubeMat, speed: 0.34 + idx * 0.06, offset: idx * 0.2, key: spec.key });
    nodeEntries[spec.key] = {
      nodeGrp,
      inner,
      uiPane,
      coreMat,
      wire,
      basePos: new THREE.Vector3(...spec.pos),
      phase: idx * 1.18,
    };
  });

  // 3. Chrome & Brushed Brass Metallic Anchor Spheres (from Reference Image 1)
  const chromeMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.96, roughness: 0.08 });
  const brassMat = new THREE.MeshStandardMaterial({ color: '#eab308', metalness: 0.92, roughness: 0.16 });
  const anchorSpecs = [
    { pos: [-1.1, 1.55, 0.25], r: 0.19, mat: chromeMat },
    { pos: [1.35, -1.42, 0.22], r: 0.22, mat: brassMat },
    { pos: [-1.45, -0.15, 0.9], r: 0.15, mat: brassMat },
    { pos: [1.45, 0.18, -0.85], r: 0.17, mat: chromeMat },
  ];
  const anchors = anchorSpecs.map((a, idx) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(a.r, 24, 18), a.mat);
    m.position.set(...a.pos);
    cluster.add(m);
    return { mesh: m, baseY: a.pos[1], phase: idx * 1.5 };
  });

  // 4. Outgoing Fiber Strands & Atmospheric Data Particles
  const outwardLeft = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-2.05, -0.98, -0.25),
    new THREE.Vector3(-3.4, -1.65, 0.4),
    new THREE.Vector3(-5.2, -2.35, -0.6),
  ]);
  const outwardRight = new THREE.CatmullRomCurve3([
    new THREE.Vector3(2.30, 0.96, -0.35),
    new THREE.Vector3(3.75, 1.65, 0.3),
    new THREE.Vector3(5.6, 2.45, -0.5),
  ]);
  cluster.add(
    new THREE.Mesh(new THREE.TubeGeometry(outwardLeft, 32, 0.011, 6, false), new THREE.MeshBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.35 })),
    new THREE.Mesh(new THREE.TubeGeometry(outwardRight, 32, 0.011, 6, false), new THREE.MeshBasicMaterial({ color: '#f37021', transparent: true, opacity: 0.35 }))
  );

  const pCount = isMobile ? 55 : 140;
  const pPos = new Float32Array(pCount * 3);
  const pCol = new Float32Array(pCount * 3);
  const colCyan = new THREE.Color('#38bdf8');
  const colCopper = new THREE.Color('#f37021');
  for (let i = 0; i < pCount; i++) {
    pPos[i * 3] = (Math.random() - 0.5) * 14;
    pPos[i * 3 + 1] = (Math.random() - 0.5) * 8.5;
    pPos[i * 3 + 2] = (Math.random() - 0.5) * 6 - 1.5;
    const c = i % 3 === 0 ? colCopper : colCyan;
    pCol[i * 3] = c.r;
    pCol[i * 3 + 1] = c.g;
    pCol[i * 3 + 2] = c.b;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
  const particles = new THREE.Points(
    pGeo,
    new THREE.PointsMaterial({ size: 0.036, vertexColors: true, transparent: true, opacity: 0.62 })
  );
  scene.add(particles);

  let scrollProgress = 0;
  let activeKey = 'websites';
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
    new IntersectionObserver((entries) => { isVisible = entries[0].isIntersecting; }, { threshold: 0 }).observe(heroEl);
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

    // Camera parallax + scroll separation choreography
    camera.position.x = pointer.x * 1.1;
    camera.position.y = 0.15 - pointer.y * 0.75 - scrollProgress * 0.85;
    camera.position.z = 9.6 - scrollProgress * 1.9;
    camera.lookAt(isMobile ? 0 : 0.45 * (1 - scrollProgress * 0.4), 0.1, 0);

    if (!reduceMotion) {
      cluster.rotation.y = pointer.x * 0.35 + scrollProgress * 0.55 + Math.sin(t * 0.25) * 0.12;
      cluster.rotation.x = pointer.y * 0.18 + Math.cos(t * 0.22) * 0.06;

      centerGroup.rotation.y += dt * 0.28;
      centerGroup.rotation.x += dt * 0.14;
      centerInnerCore.rotation.z -= dt * 0.35;
      particles.rotation.y = t * 0.018;

      const spread = 1 + scrollProgress * 0.32;
      Object.entries(nodeEntries).forEach(([key, entry]) => {
        const isHot = activeKey === key;
        entry.nodeGrp.position.set(
          entry.basePos.x * spread,
          entry.basePos.y * spread + Math.sin(t * 0.85 + entry.phase) * 0.12,
          entry.basePos.z * spread
        );
        entry.inner.rotation.y += dt * 0.7;
        entry.uiPane.position.y = 0.42 + Math.sin(t * 1.1 + entry.phase) * 0.05;

        baseScaleVec.setScalar(isHot ? 1.2 : 1);
        entry.nodeGrp.scale.lerp(baseScaleVec, 0.12);
        entry.coreMat.emissiveIntensity = isHot ? 2.1 : 1.05;
        entry.wire.material.opacity = isHot ? 0.96 : 0.58;
      });

      anchors.forEach((a) => {
        a.mesh.position.y = a.baseY + Math.sin(t * 0.9 + a.phase) * 0.1;
      });

      conduits.forEach((c) => {
        const u = (t * c.speed + c.offset) % 1;
        c.curve.getPointAt(u, c.spark.position);
        c.tubeMat.opacity = activeKey === c.key ? 0.78 : 0.34;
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
      activeKey = key || 'websites';
    },
    dispose() {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      envTex.dispose();
      pmrem.dispose();
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) o.material.dispose();
      });
      renderer.dispose();
    },
  };
}

// Atmospheric Copper Silk Surface for Section 09 Contact (Inspired by Reference Image 2)
export function initContactCopperSurface(canvas, sectionEl) {
  if (!canvas || !sectionEl) return null;
  const reduceMotion = Boolean(window.__reduceMotion);
  const isMobile = window.matchMedia('(max-width: 768px)').matches;
  if (reduceMotion || isMobile) return null;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance' });
  } catch {
    return null;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(44, 1, 0.1, 40);
  camera.position.set(0, 1.4, 7.8);
  camera.lookAt(0, 0, 0);

  const resize = () => {
    const w = Math.max(1, sectionEl.clientWidth);
    const h = Math.max(1, sectionEl.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.35));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  resize();

  const copperSpot = new THREE.PointLight(0xff7d34, 22, 26);
  copperSpot.position.set(2.2, 4.0, 4.2);
  const cyanRim = new THREE.PointLight(0x38bdf8, 6.5, 24);
  cyanRim.position.set(-4.8, 2.2, 3.0);
  scene.add(new THREE.AmbientLight(0x3a1808, 1.5), copperSpot, cyanRim);

  const planeGeo = new THREE.PlaneGeometry(18, 12, 64, 42);
  planeGeo.rotateX(-Math.PI * 0.42);
  const posAttr = planeGeo.attributes.position;
  const baseY = new Float32Array(posAttr.count);
  for (let i = 0; i < posAttr.count; i++) baseY[i] = posAttr.getY(i);

  const silkMat = new THREE.MeshStandardMaterial({
    color: '#a3491b',
    metalness: 0.82,
    roughness: 0.2,
  });
  const mesh = new THREE.Mesh(planeGeo, silkMat);
  mesh.position.y = -0.7;
  scene.add(mesh);

  let visible = false;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => { visible = entries[0].isIntersecting; }, { threshold: 0 }).observe(sectionEl);
  }
  const ro = new ResizeObserver(resize);
  ro.observe(sectionEl);

  const clock = new THREE.Clock();
  let raf = 0;

  function render() {
    raf = requestAnimationFrame(render);
    if (!visible || document.hidden) {
      clock.getDelta();
      return;
    }
    const t = clock.elapsedTime;
    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const z = posAttr.getZ(i);
      const ripple = Math.sin(x * 0.55 + t * 0.7) * 0.42 + Math.cos(z * 0.65 - t * 0.55) * 0.34;
      posAttr.setY(i, baseY[i] + ripple);
    }
    posAttr.needsUpdate = true;
    planeGeo.computeVertexNormals();
    renderer.render(scene, camera);
  }
  render();

  return () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
    planeGeo.dispose();
    silkMat.dispose();
    renderer.dispose();
  };
}

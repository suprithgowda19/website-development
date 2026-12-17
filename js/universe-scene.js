import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// Twinfold Hardware Sculpture: Raw Brushed Titanium + Aster Black Interlocked Rings (#top)
export function initHeroSculpture(canvas, heroEl) {
  if (!canvas || !heroEl) return null;

  const reduceMotion = Boolean(window.__reduceMotion);
  const isCompact = window.matchMedia('(max-width: 960px)').matches;
  const isPhone = window.matchMedia('(max-width: 640px)').matches;
  const isLowMem = navigator.deviceMemory && navigator.deviceMemory <= 2;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !(isPhone || isLowMem),
      alpha: true,
      powerPreference: 'high-performance',
    });
  } catch {
    return null;
  }

  const maxDpr = isCompact ? 1.35 : 1.75;
  const camera = new THREE.PerspectiveCamera(34, heroEl.clientWidth / Math.max(1, heroEl.clientHeight), 0.1, 60);
  camera.position.set(0, 0, 9.6);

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
  renderer.toneMappingExposure = 1.24;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.035).texture;
  const scene = new THREE.Scene();
  scene.environment = envTex;

  // Bright Studio Product Softbox Lighting (Apple / Ultrahuman Ring PRO aesthetic)
  scene.add(new THREE.HemisphereLight(0xffffff, 0xc8c2b4, 0.85));

  const overheadSoftbox = new THREE.DirectionalLight(0xffffff, 2.3);
  overheadSoftbox.position.set(4.5, 8.0, 6.0);

  const warmStudioSide = new THREE.PointLight(0xfff1d6, 20, 26);
  warmStudioSide.position.set(4.6, 1.8, 4.8);

  const cobaltFill = new THREE.DirectionalLight(0xd9e8ff, 1.3);
  cobaltFill.position.set(-6.0, 3.0, 3.5);

  scene.add(overheadSoftbox, warmStudioSide, cobaltFill);

  const rig = new THREE.Group();
  const basePos = isPhone
    ? new THREE.Vector3(0, 1.32, -1.2)
    : isCompact
      ? new THREE.Vector3(0, 1.22, -1.0)
      : new THREE.Vector3(2.25, 0.04, -0.35);
  rig.position.copy(basePos);
  rig.scale.setScalar(isPhone ? 0.56 : isCompact ? 0.68 : 1.05);
  scene.add(rig);

  const twinfoldClasp = new THREE.Group();
  twinfoldClasp.rotation.set(0.34, -0.42, 0.16);
  rig.add(twinfoldClasp);

  // Form I: Ultrahuman Aster Black Machined Ring
  const obsidianMat = new THREE.MeshPhysicalMaterial({
    color: '#1b1d22',
    metalness: 0.96,
    roughness: 0.09,
    clearcoat: 1,
    clearcoatRoughness: 0.03,
    envMapIntensity: 2.1,
  });
  const ringObsidian = new THREE.Mesh(
    new THREE.TorusGeometry(1.64, 0.24, isPhone ? 28 : 48, isPhone ? 110 : 200),
    obsidianMat
  );
  ringObsidian.position.set(-0.46, 0, 0);
  twinfoldClasp.add(ringObsidian);

  // Form II: Raw Brushed Titanium Precision Ring interlocked through Form I
  const titaniumMat = new THREE.MeshPhysicalMaterial({
    color: '#d8d2c5',
    metalness: 0.94,
    roughness: 0.16,
    clearcoat: 0.85,
    clearcoatRoughness: 0.06,
    envMapIntensity: 1.9,
  });
  const ringTitanium = new THREE.Mesh(
    new THREE.TorusGeometry(1.42, 0.18, isPhone ? 24 : 42, isPhone ? 96 : 180),
    titaniumMat
  );
  ringTitanium.position.set(0.47, 0, 0);
  ringTitanium.rotation.set(Math.PI * 0.5, 0.18, 0.24);
  twinfoldClasp.add(ringTitanium);

  // Minimal Apple-Blue Precision Caliper Arc
  const orbitHalo = new THREE.Mesh(
    new THREE.TorusGeometry(2.64, 0.005, 8, 150),
    new THREE.MeshBasicMaterial({ color: '#0071e3', transparent: true, opacity: 0.28 })
  );
  orbitHalo.rotation.set(-0.74, 0.44, 0);
  rig.add(orbitHalo);

  let scrollProgress = 0;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

  const onPointerMove = (e) => {
    if (isCompact || reduceMotion) return;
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

    pointer.x += (pointer.tx - pointer.x) * 0.05;
    pointer.y += (pointer.ty - pointer.y) * 0.05;

    camera.position.x = pointer.x * 1.0;
    camera.position.y = -pointer.y * 0.68 - scrollProgress * 0.85;
    camera.position.z = 9.6 - scrollProgress * 1.9;
    camera.lookAt(isCompact ? 0 : 0.35 * (1 - scrollProgress * 0.4), 0.04, 0);

    if (!reduceMotion) {
      twinfoldClasp.rotation.y = -0.42 + pointer.x * 0.42 + scrollProgress * 0.72 + Math.sin(t * 0.38) * 0.14;
      twinfoldClasp.rotation.x = 0.34 + pointer.y * 0.26 + scrollProgress * 0.32 + Math.cos(t * 0.32) * 0.09;
      twinfoldClasp.rotation.z = 0.16 + Math.sin(t * 0.28) * 0.07;
      ringObsidian.rotation.z += dt * 0.085;
      ringTitanium.rotation.z -= dt * 0.11;
      rig.position.y = basePos.y + Math.sin(t * 0.68) * 0.06;
      orbitHalo.rotation.z += dt * 0.04;
    }

    renderer.render(scene, camera);
  }
  render();

  return {
    setScroll(p) {
      scrollProgress = Math.max(0, Math.min(1, p));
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

// Dark Anodized Titanium Wave Surface (#contact)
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
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 40);
  camera.position.set(0, 1.55, 7.2);
  camera.lookAt(0, -0.1, 0);

  const resize = () => {
    const w = Math.max(1, sectionEl.clientWidth);
    const h = Math.max(1, sectionEl.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.4));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  resize();

  const whiteKey = new THREE.PointLight(0xffffff, 22, 28);
  whiteKey.position.set(2.8, 4.4, 4.2);
  const blueRim = new THREE.PointLight(0x2997ff, 22, 28);
  blueRim.position.set(-4.2, 2.4, 3.4);
  const rim = new THREE.DirectionalLight(0xd8d2c5, 0.85);
  rim.position.set(0, 5, -3);
  scene.add(new THREE.AmbientLight(0x14161c, 1.2), whiteKey, blueRim, rim);

  const planeGeo = new THREE.PlaneGeometry(18, 12, 88, 56);
  planeGeo.rotateX(-Math.PI * 0.42);
  const posAttr = planeGeo.attributes.position;
  const baseY = new Float32Array(posAttr.count);
  for (let i = 0; i < posAttr.count; i++) baseY[i] = posAttr.getY(i);

  const titaniumMeshMat = new THREE.MeshStandardMaterial({
    color: '#1f232c',
    metalness: 0.92,
    roughness: 0.2,
  });
  const mesh = new THREE.Mesh(planeGeo, titaniumMeshMat);
  mesh.position.y = -0.65;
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
      const ripple = Math.sin(x * 0.52 + t * 0.58) * 0.42 + Math.cos(z * 0.62 - t * 0.45) * 0.32;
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
    titaniumMeshMat.dispose();
    renderer.dispose();
  };
}

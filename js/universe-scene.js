import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// Liquid Chrome Sculptural Form for Cinematic Hero (Inspired by Reference 1)
export function initHeroSculpture(canvas, heroEl) {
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
  const camera = new THREE.PerspectiveCamera(38, heroEl.clientWidth / Math.max(1, heroEl.clientHeight), 0.1, 60);
  camera.position.set(0, 0, 8.8);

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
  renderer.toneMappingExposure = 1.26;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const scene = new THREE.Scene();
  scene.environment = envTex;

  // High-contrast studio rim lighting (Chrome silver + subtle warm champagne highlight)
  scene.add(new THREE.HemisphereLight(0xfaf9f5, 0x18181b, 0.7));
  const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
  keyLight.position.set(5, 7, 6);
  const warmAccentLight = new THREE.PointLight(0xe7c58c, 10, 18);
  warmAccentLight.position.set(-1.5, -2.2, 4.2);
  const coolRimLight = new THREE.DirectionalLight(0xe4e4e7, 1.35);
  coolRimLight.position.set(-6, 3, -4);
  scene.add(keyLight, warmAccentLight, coolRimLight);

  const rig = new THREE.Group();
  const basePos = isMobile ? new THREE.Vector3(0.35, -1.15, -1.35) : new THREE.Vector3(2.05, 0.05, 0);
  rig.position.copy(basePos);
  if (isMobile) rig.scale.setScalar(0.54);
  scene.add(rig);

  // Sculpted Liquid Metal Torus-Ribbon Core with real-time vertex wave displacement
  const geo = isMobile
    ? new THREE.TorusKnotGeometry(1.18, 0.36, 128, 28, 2, 3)
    : new THREE.TorusKnotGeometry(1.22, 0.38, 200, 42, 2, 3);

  const posAttr = geo.attributes.position;
  const normAttr = geo.attributes.normal;
  const basePositions = new Float32Array(posAttr.array.length);
  const baseNormals = new Float32Array(normAttr.array.length);
  basePositions.set(posAttr.array);
  baseNormals.set(normAttr.array);

  const chromeMat = new THREE.MeshPhysicalMaterial({
    color: '#eceef2',
    metalness: 0.96,
    roughness: 0.075,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
    envMapIntensity: 2.0,
  });

  const sculpture = new THREE.Mesh(geo, chromeMat);
  rig.add(sculpture);

  // Subtle architectural champagne-gold calibration arc around sculpture
  const arcGeo = new THREE.TorusGeometry(2.15, 0.008, 8, 120);
  const arcMat = new THREE.MeshBasicMaterial({ color: '#d4a359', transparent: true, opacity: 0.38 });
  const arcA = new THREE.Mesh(arcGeo, arcMat);
  arcA.rotation.set(1.15, 0.35, 0.2);
  const arcB = new THREE.Mesh(
    new THREE.TorusGeometry(2.42, 0.006, 8, 120),
    new THREE.MeshBasicMaterial({ color: '#a1a1aa', transparent: true, opacity: 0.22 })
  );
  arcB.rotation.set(-0.85, 0.65, -0.2);
  rig.add(arcA, arcB);

  let scrollProgress = 0;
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

    pointer.x += (pointer.tx - pointer.x) * 0.055;
    pointer.y += (pointer.ty - pointer.y) * 0.055;

    camera.position.x = pointer.x * 0.95;
    camera.position.y = -pointer.y * 0.65 - scrollProgress * 0.75;
    camera.position.z = 8.8 - scrollProgress * 1.6;
    camera.lookAt(isMobile ? 0 : 0.45 * (1 - scrollProgress * 0.4), 0, 0);

    if (!reduceMotion) {
      // Smooth liquid ripple across sculpture surface
      const count = posAttr.count;
      for (let i = 0; i < count; i++) {
        const ix = i * 3;
        const bx = basePositions[ix];
        const by = basePositions[ix + 1];
        const bz = basePositions[ix + 2];
        const nx = baseNormals[ix];
        const ny = baseNormals[ix + 1];
        const nz = baseNormals[ix + 2];
        const wave = Math.sin(bx * 2.1 + t * 0.95) * Math.cos(by * 1.9 - t * 0.75) * 0.14;
        posAttr.array[ix] = bx + nx * wave;
        posAttr.array[ix + 1] = by + ny * wave;
        posAttr.array[ix + 2] = bz + nz * wave;
      }
      posAttr.needsUpdate = true;
      geo.computeVertexNormals();

      sculpture.rotation.y += dt * 0.22;
      sculpture.rotation.x += dt * 0.11;
      rig.rotation.y = pointer.x * 0.42 + scrollProgress * 0.6;
      rig.rotation.x = pointer.y * 0.22;
      rig.position.y = basePos.y + Math.sin(t * 0.75) * 0.08;
      arcA.rotation.z += dt * 0.08;
      arcB.rotation.z -= dt * 0.06;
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

// Molten Bronze / Burnished Copper Closing Silk Surface (#contact)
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
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 40);
  camera.position.set(0, 1.5, 7.6);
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

  const warmKey = new THREE.PointLight(0xe7c58c, 18, 26);
  warmKey.position.set(2.5, 4.2, 4.0);
  const copperFill = new THREE.PointLight(0xc85828, 16, 26);
  copperFill.position.set(-4.0, 2.2, 3.2);
  scene.add(new THREE.AmbientLight(0x28150c, 1.2), warmKey, copperFill);

  const planeGeo = new THREE.PlaneGeometry(18, 12, 64, 42);
  planeGeo.rotateX(-Math.PI * 0.42);
  const posAttr = planeGeo.attributes.position;
  const baseY = new Float32Array(posAttr.count);
  for (let i = 0; i < posAttr.count; i++) baseY[i] = posAttr.getY(i);

  const silkMat = new THREE.MeshStandardMaterial({
    color: '#8f411e',
    metalness: 0.86,
    roughness: 0.22,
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
      const ripple = Math.sin(x * 0.55 + t * 0.65) * 0.4 + Math.cos(z * 0.65 - t * 0.5) * 0.32;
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

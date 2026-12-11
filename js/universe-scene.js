import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// Sculptural Obsidian-Chrome Core & Orbiting Connected Nodes (#top)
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

  const maxDpr = isMobile ? 1.25 : 1.7;
  const camera = new THREE.PerspectiveCamera(36, heroEl.clientWidth / Math.max(1, heroEl.clientHeight), 0.1, 60);
  camera.position.set(0, 0, 8.6);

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
  renderer.toneMappingExposure = 1.32;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
  const scene = new THREE.Scene();
  scene.environment = envTex;

  // High-contrast gallery chiaroscuro lighting (Obsidian reflection + golden specular edge)
  scene.add(new THREE.HemisphereLight(0xf6f5f1, 0x050507, 0.35));

  const warmKeyLight = new THREE.PointLight(0xf2b872, 22, 24);
  warmKeyLight.position.set(4.2, 2.8, 3.8);

  const champagneUnder = new THREE.PointLight(0xd4a359, 14, 20);
  champagneUnder.position.set(1.8, -3.5, 3.2);

  const coolRimLight = new THREE.DirectionalLight(0xcdd7f5, 1.9);
  coolRimLight.position.set(-6, 4.5, -3.5);

  const crispTopLight = new THREE.DirectionalLight(0xffffff, 2.4);
  crispTopLight.position.set(3.5, 6.5, 5.5);

  scene.add(warmKeyLight, champagneUnder, coolRimLight, crispTopLight);

  const isCompact = window.matchMedia('(max-width: 960px)').matches;
  const isPhone = window.matchMedia('(max-width: 640px)').matches;
  const rig = new THREE.Group();
  const basePos = isPhone
    ? new THREE.Vector3(0.45, -1.15, -1.45)
    : isCompact
      ? new THREE.Vector3(0.95, 0.85, -1.15)
      : new THREE.Vector3(2.05, -0.04, -0.45);
  rig.position.copy(basePos);
  rig.scale.setScalar(isPhone ? 0.56 : isCompact ? 0.74 : 1.06);
  scene.add(rig);

  // Dark Obsidian-Chrome Torus-Knot Core with smooth organic ripple
  const geo = isMobile
    ? new THREE.TorusKnotGeometry(1.18, 0.36, 128, 28, 2, 3)
    : new THREE.TorusKnotGeometry(1.22, 0.39, 220, 46, 2, 3);

  const posAttr = geo.attributes.position;
  const normAttr = geo.attributes.normal;
  const basePositions = new Float32Array(posAttr.array.length);
  const baseNormals = new Float32Array(normAttr.array.length);
  basePositions.set(posAttr.array);
  baseNormals.set(normAttr.array);

  const chromeMat = new THREE.MeshPhysicalMaterial({
    color: '#2b2d34',
    metalness: 0.98,
    roughness: 0.048,
    clearcoat: 1,
    clearcoatRoughness: 0.025,
    envMapIntensity: 2.6,
  });

  const sculpture = new THREE.Mesh(geo, chromeMat);
  rig.add(sculpture);

  // Architectural Calibration Filament & 5 Orbital Connected Satellites
  const arcGeo = new THREE.TorusGeometry(2.22, 0.0065, 8, 140);
  const arcMat = new THREE.MeshBasicMaterial({ color: '#d4a359', transparent: true, opacity: 0.42 });
  const arcA = new THREE.Mesh(arcGeo, arcMat);
  arcA.rotation.set(1.18, 0.35, 0.22);

  const arcB = new THREE.Mesh(
    new THREE.TorusGeometry(2.54, 0.005, 8, 140),
    new THREE.MeshBasicMaterial({ color: '#8e8e98', transparent: true, opacity: 0.22 })
  );
  arcB.rotation.set(-0.82, 0.68, -0.24);
  rig.add(arcA, arcB);

  const nodeGeo = new THREE.SphereGeometry(0.065, 16, 16);
  const nodeMat = new THREE.MeshPhysicalMaterial({
    color: '#ebd0a0',
    metalness: 0.92,
    roughness: 0.14,
    emissive: '#4d3210',
    emissiveIntensity: 0.45,
  });
  const satellites = [];
  for (let i = 0; i < 5; i++) {
    const sat = new THREE.Mesh(nodeGeo, nodeMat);
    const angle = (i / 5) * Math.PI * 2;
    sat.userData = { angle, radius: i % 2 === 0 ? 2.22 : 2.54, ring: i % 2 === 0 ? arcA : arcB };
    sat.position.set(Math.cos(angle) * sat.userData.radius, Math.sin(angle) * sat.userData.radius, 0);
    sat.userData.ring.add(sat);
    satellites.push(sat);
  }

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

    pointer.x += (pointer.tx - pointer.x) * 0.05;
    pointer.y += (pointer.ty - pointer.y) * 0.05;

    camera.position.x = pointer.x * 1.1;
    camera.position.y = -pointer.y * 0.72 - scrollProgress * 0.85;
    camera.position.z = 8.6 - scrollProgress * 1.8;
    camera.lookAt(isMobile ? 0 : 0.35 * (1 - scrollProgress * 0.45), 0.05, 0);

    if (!reduceMotion) {
      const count = posAttr.count;
      for (let i = 0; i < count; i++) {
        const ix = i * 3;
        const bx = basePositions[ix];
        const by = basePositions[ix + 1];
        const bz = basePositions[ix + 2];
        const nx = baseNormals[ix];
        const ny = baseNormals[ix + 1];
        const nz = baseNormals[ix + 2];
        const wave = Math.sin(bx * 2.0 + t * 0.85) * Math.cos(by * 1.8 - t * 0.7) * 0.13;
        posAttr.array[ix] = bx + nx * wave;
        posAttr.array[ix + 1] = by + ny * wave;
        posAttr.array[ix + 2] = bz + nz * wave;
      }
      posAttr.needsUpdate = true;
      geo.computeVertexNormals();

      sculpture.rotation.y += dt * 0.19;
      sculpture.rotation.x += dt * 0.095;
      rig.rotation.y = pointer.x * 0.44 + scrollProgress * 0.65;
      rig.rotation.x = pointer.y * 0.24;
      rig.position.y = basePos.y + Math.sin(t * 0.7) * 0.08;
      arcA.rotation.z += dt * 0.09;
      arcB.rotation.z -= dt * 0.065;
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

  const warmKey = new THREE.PointLight(0xebd0a0, 24, 28);
  warmKey.position.set(2.8, 4.4, 4.2);
  const copperFill = new THREE.PointLight(0xb84a1e, 22, 28);
  copperFill.position.set(-4.2, 2.4, 3.4);
  const rim = new THREE.DirectionalLight(0xf6f5f1, 0.75);
  rim.position.set(0, 5, -3);
  scene.add(new THREE.AmbientLight(0x28140b, 1.2), warmKey, copperFill, rim);

  const planeGeo = new THREE.PlaneGeometry(18, 12, 88, 56);
  planeGeo.rotateX(-Math.PI * 0.42);
  const posAttr = planeGeo.attributes.position;
  const baseY = new Float32Array(posAttr.count);
  for (let i = 0; i < posAttr.count; i++) baseY[i] = posAttr.getY(i);

  const silkMat = new THREE.MeshStandardMaterial({
    color: '#9b461f',
    metalness: 0.88,
    roughness: 0.18,
  });
  const mesh = new THREE.Mesh(planeGeo, silkMat);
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
      const ripple = Math.sin(x * 0.52 + t * 0.58) * 0.44 + Math.cos(z * 0.62 - t * 0.45) * 0.34;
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

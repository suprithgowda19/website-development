import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// Architectural Obsidian-Chrome Ring, Liquid Core & Volumetric Chiaroscuro Shader (#top)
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

  const maxDpr = isCompact ? 1.3 : 1.75;
  const camera = new THREE.PerspectiveCamera(34, heroEl.clientWidth / Math.max(1, heroEl.clientHeight), 0.1, 60);
  camera.position.set(0, 0, 9.2);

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
  renderer.toneMappingExposure = 1.36;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.025).texture;
  const scene = new THREE.Scene();
  scene.environment = envTex;

  // Dramatic Gallery Chiaroscuro Lighting
  scene.add(new THREE.HemisphereLight(0xf6f5f1, 0x040406, 0.28));

  const crispTopLight = new THREE.DirectionalLight(0xffffff, 2.8);
  crispTopLight.position.set(4.5, 7.2, 5.0);

  const warmKeyLight = new THREE.PointLight(0xf2b872, 24, 26);
  warmKeyLight.position.set(4.6, 2.2, 4.2);

  const champagneUnder = new THREE.PointLight(0xd4a359, 14, 22);
  champagneUnder.position.set(1.2, -3.8, 3.0);

  const coolRimLight = new THREE.DirectionalLight(0xbdd0f8, 1.85);
  coolRimLight.position.set(-6.5, 4.0, -3.5);

  scene.add(crispTopLight, warmKeyLight, champagneUnder, coolRimLight);

  // Subtle Diagonal Volumetric Light Shaft Shader (Chiaroscuro atmosphere)
  const rayUniforms = {
    uTime: { value: 0 },
    uScroll: { value: 0 },
  };
  const rayMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: rayUniforms,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      uniform float uTime;
      uniform float uScroll;
      void main() {
        vec2 uv = vUv;
        float diag = uv.x * 0.72 + uv.y * 0.56;
        float beam1 = exp(-pow((diag - 0.76 + sin(uTime * 0.25) * 0.025) * 6.5, 2.0));
        float beam2 = exp(-pow((diag - 0.94) * 9.5, 2.0)) * 0.65;
        float beam3 = exp(-pow((diag - 0.58) * 8.0, 2.0)) * 0.4;
        float edgeFade = smoothstep(0.0, 0.26, uv.x) * smoothstep(0.0, 0.3, uv.y) * smoothstep(1.0, 0.62, uv.y);
        float intensity = (beam1 + beam2 + beam3) * edgeFade * (0.28 - uScroll * 0.14);
        vec3 col = mix(vec3(0.92, 0.93, 0.97), vec3(0.92, 0.76, 0.52), uv.x * 0.42);
        gl_FragColor = vec4(col, max(0.0, intensity));
      }
    `,
  });
  const rayPlane = new THREE.Mesh(new THREE.PlaneGeometry(16, 12), rayMat);
  rayPlane.position.set(1.6, 0.9, -3.2);
  scene.add(rayPlane);

  const rig = new THREE.Group();
  const basePos = isPhone
    ? new THREE.Vector3(0.45, -1.05, -1.4)
    : isCompact
      ? new THREE.Vector3(1.0, 0.95, -1.1)
      : new THREE.Vector3(2.15, 0.02, -0.4);
  rig.position.copy(basePos);
  rig.scale.setScalar(isPhone ? 0.56 : isCompact ? 0.74 : 1.05);
  scene.add(rig);

  // Primary Obsidian-Chrome Architectural Ring (tilted spatial frame)
  const outerRingMat = new THREE.MeshPhysicalMaterial({
    color: '#1b1d22',
    metalness: 0.99,
    roughness: 0.042,
    clearcoat: 1,
    clearcoatRoughness: 0.02,
    envMapIntensity: 2.9,
  });
  const outerRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.05, 0.14, isPhone ? 24 : 40, isPhone ? 96 : 160),
    outerRingMat
  );
  outerRing.rotation.set(0.95, -0.52, 0.32);
  rig.add(outerRing);

  // Inner Liquid Obsidian-Metal Core with indexed geometry for mirror-smooth normals
  const coreGeo = isPhone
    ? new THREE.SphereGeometry(0.96, 64, 64)
    : new THREE.SphereGeometry(1.02, 96, 96);
  const posAttr = coreGeo.attributes.position;
  const normAttr = coreGeo.attributes.normal;
  const basePositions = new Float32Array(posAttr.array.length);
  const baseNormals = new Float32Array(normAttr.array.length);
  basePositions.set(posAttr.array);
  baseNormals.set(normAttr.array);

  const coreMat = new THREE.MeshPhysicalMaterial({
    color: '#23262e',
    metalness: 0.98,
    roughness: 0.052,
    clearcoat: 1,
    clearcoatRoughness: 0.025,
    envMapIntensity: 2.7,
  });
  const coreMesh = new THREE.Mesh(coreGeo, coreMat);
  rig.add(coreMesh);

  // Razor-thin Champagne Gold Calibration Filament + 3 Orbital Data Satellites
  const arcA = new THREE.Mesh(
    new THREE.TorusGeometry(2.58, 0.0055, 8, 140),
    new THREE.MeshBasicMaterial({ color: '#d4a359', transparent: true, opacity: 0.48 })
  );
  arcA.rotation.set(-0.78, 0.54, 0.15);
  rig.add(arcA);

  const nodeGeo = new THREE.SphereGeometry(0.055, 16, 16);
  const nodeMat = new THREE.MeshPhysicalMaterial({
    color: '#ebd0a0',
    metalness: 0.92,
    roughness: 0.14,
    emissive: '#593b14',
    emissiveIntensity: 0.55,
  });
  for (let i = 0; i < 3; i++) {
    const sat = new THREE.Mesh(nodeGeo, nodeMat);
    const angle = (i / 3) * Math.PI * 2 + 0.4;
    sat.position.set(Math.cos(angle) * 2.58, Math.sin(angle) * 2.58, 0);
    arcA.add(sat);
  }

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

    pointer.x += (pointer.tx - pointer.x) * 0.045;
    pointer.y += (pointer.ty - pointer.y) * 0.045;

    rayUniforms.uTime.value = t;
    rayUniforms.uScroll.value = scrollProgress;

    camera.position.x = pointer.x * 1.15;
    camera.position.y = -pointer.y * 0.72 - scrollProgress * 0.9;
    camera.position.z = 9.2 - scrollProgress * 2.1;
    camera.lookAt(isCompact ? 0 : 0.45 * (1 - scrollProgress * 0.5), 0.02, 0);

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
        const swell =
          Math.sin(bx * 2.4 + t * 0.82) * 0.11 +
          Math.cos(by * 2.1 - t * 0.65) * Math.sin(bz * 2.2 + t * 0.5) * 0.09;
        posAttr.array[ix] = bx + nx * swell;
        posAttr.array[ix + 1] = by + ny * swell;
        posAttr.array[ix + 2] = bz + nz * swell;
      }
      posAttr.needsUpdate = true;
      coreGeo.computeVertexNormals();

      outerRing.rotation.z += dt * 0.08;
      outerRing.rotation.x = 0.95 + pointer.y * 0.28 + scrollProgress * 0.45;
      outerRing.rotation.y = -0.52 + pointer.x * 0.36 + scrollProgress * 0.55;
      coreMesh.rotation.y += dt * 0.14;
      rig.rotation.y = pointer.x * 0.3 + scrollProgress * 0.35;
      rig.position.y = basePos.y + Math.sin(t * 0.68) * 0.06;
      arcA.rotation.z -= dt * 0.075;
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

  const warmKey = new THREE.PointLight(0xebd0a0, 26, 28);
  warmKey.position.set(2.8, 4.4, 4.2);
  const copperFill = new THREE.PointLight(0xb84a1e, 24, 28);
  copperFill.position.set(-4.2, 2.4, 3.4);
  const rim = new THREE.DirectionalLight(0xf6f5f1, 0.85);
  rim.position.set(0, 5, -3);
  scene.add(new THREE.AmbientLight(0x28140b, 1.2), warmKey, copperFill, rim);

  const planeGeo = new THREE.PlaneGeometry(18, 12, 88, 56);
  planeGeo.rotateX(-Math.PI * 0.42);
  const posAttr = planeGeo.attributes.position;
  const baseY = new Float32Array(posAttr.count);
  for (let i = 0; i < posAttr.count; i++) baseY[i] = posAttr.getY(i);

  const silkMat = new THREE.MeshStandardMaterial({
    color: '#a14820',
    metalness: 0.89,
    roughness: 0.16,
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

import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// Twinfold Signature Hero Sculpture: Two Physically Interlocked Metallic Forms + Fold Light Plane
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
  camera.position.set(0, 0, 9.4);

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
  renderer.toneMappingExposure = 1.34;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.025).texture;
  const scene = new THREE.Scene();
  scene.environment = envTex;

  // Sculptural Chiaroscuro Studio Lighting
  scene.add(new THREE.HemisphereLight(0xf6f5f1, 0x040406, 0.32));

  const crispTopLight = new THREE.DirectionalLight(0xffffff, 2.6);
  crispTopLight.position.set(4.5, 7.2, 5.2);

  const warmKeyLight = new THREE.PointLight(0xf2b872, 26, 26);
  warmKeyLight.position.set(4.4, 2.2, 4.4);

  const champagneUnder = new THREE.PointLight(0xd4a359, 16, 22);
  champagneUnder.position.set(0.8, -3.6, 3.2);

  const coolRimLight = new THREE.DirectionalLight(0xbdd0f8, 2.0);
  coolRimLight.position.set(-6.5, 4.0, -3.5);

  scene.add(crispTopLight, warmKeyLight, champagneUnder, coolRimLight);

  // Subtle Volumetric Fold Light Beam along the Interlocking Axis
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
        float beam1 = exp(-pow((diag - 0.76 + sin(uTime * 0.25) * 0.02) * 6.5, 2.0));
        float beam2 = exp(-pow((diag - 0.94) * 9.5, 2.0)) * 0.55;
        float edgeFade = smoothstep(0.0, 0.26, uv.x) * smoothstep(0.0, 0.3, uv.y) * smoothstep(1.0, 0.62, uv.y);
        float intensity = (beam1 + beam2) * edgeFade * (0.24 - uScroll * 0.12);
        vec3 col = mix(vec3(0.92, 0.93, 0.97), vec3(0.92, 0.76, 0.52), uv.x * 0.45);
        gl_FragColor = vec4(col, max(0.0, intensity));
      }
    `,
  });
  const rayPlane = new THREE.Mesh(new THREE.PlaneGeometry(16, 12), rayMat);
  rayPlane.position.set(1.5, 0.9, -3.4);
  scene.add(rayPlane);

  // Spatial Placement: Upper canvas on Tablet/Phone so hero copy reads sharply on clean obsidian
  const rig = new THREE.Group();
  const basePos = isPhone
    ? new THREE.Vector3(0.08, 1.38, -1.35)
    : isCompact
      ? new THREE.Vector3(0.55, 1.15, -1.2)
      : new THREE.Vector3(2.15, 0.08, -0.35);
  rig.position.copy(basePos);
  rig.scale.setScalar(isPhone ? 0.56 : isCompact ? 0.72 : 1.06);
  scene.add(rig);

  // Centered Clasp Container for the Two Physically Chained Rings
  const twinfoldClasp = new THREE.Group();
  twinfoldClasp.rotation.set(0.32, -0.38, 0.18);
  rig.add(twinfoldClasp);

  // Form I: Dark Obsidian-Chrome Iridescent Structural Ribbon Ring
  const obsidianChromeMat = new THREE.MeshPhysicalMaterial({
    color: '#1f2229',
    metalness: 0.99,
    roughness: 0.045,
    clearcoat: 1,
    clearcoatRoughness: 0.02,
    iridescence: 0.36,
    iridescenceIOR: 1.38,
    envMapIntensity: 2.9,
  });
  const ringObsidian = new THREE.Mesh(
    new THREE.TorusGeometry(1.65, 0.22, isPhone ? 28 : 48, isPhone ? 110 : 200),
    obsidianChromeMat
  );
  ringObsidian.position.set(-0.46, 0, 0);
  twinfoldClasp.add(ringObsidian);

  // Form II: Burnished Champagne-Gold Architectural Ring Chained Cleanly Through Form I
  const bronzeGoldMat = new THREE.MeshPhysicalMaterial({
    color: '#d4a359',
    metalness: 0.94,
    roughness: 0.14,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
    envMapIntensity: 2.5,
  });
  const ringGold = new THREE.Mesh(
    new THREE.TorusGeometry(1.42, 0.16, isPhone ? 24 : 42, isPhone ? 96 : 180),
    bronzeGoldMat
  );
  ringGold.position.set(0.47, 0, 0);
  ringGold.rotation.set(Math.PI * 0.5, 0.18, 0.24);
  twinfoldClasp.add(ringGold);

  // Hairline Perimeter Orbital Trace Framing the Clasp
  const orbitHalo = new THREE.Mesh(
    new THREE.TorusGeometry(2.62, 0.005, 8, 150),
    new THREE.MeshBasicMaterial({ color: '#ebd0a0', transparent: true, opacity: 0.26 })
  );
  orbitHalo.rotation.set(-0.72, 0.45, 0);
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

    pointer.x += (pointer.tx - pointer.x) * 0.045;
    pointer.y += (pointer.ty - pointer.y) * 0.045;

    rayUniforms.uTime.value = t;
    rayUniforms.uScroll.value = scrollProgress;

    camera.position.x = pointer.x * 1.1;
    camera.position.y = -pointer.y * 0.72 - scrollProgress * 0.85;
    camera.position.z = 9.4 - scrollProgress * 2.0;
    camera.lookAt(isCompact ? 0 : 0.42 * (1 - scrollProgress * 0.45), 0.04, 0);

    if (!reduceMotion) {
      // Counter-poised breathing motion preserving non-clipping interlock clearance
      twinfoldClasp.rotation.y = -0.38 + pointer.x * 0.42 + scrollProgress * 0.72 + Math.sin(t * 0.38) * 0.14;
      twinfoldClasp.rotation.x = 0.32 + pointer.y * 0.28 + scrollProgress * 0.34 + Math.cos(t * 0.32) * 0.1;
      twinfoldClasp.rotation.z = 0.18 + dt * 0 + Math.sin(t * 0.28) * 0.08;
      ringObsidian.rotation.z += dt * 0.09;
      ringGold.rotation.z -= dt * 0.12;
      rig.position.y = basePos.y + Math.sin(t * 0.7) * 0.06;
      orbitHalo.rotation.z += dt * 0.045;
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

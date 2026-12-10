import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// Exact Edify palette from scene.min.js (Kt) + #101f4d / #f4f6fb fog
const PALETTE = {
  orange: '#f37021',
  navy: '#101f4d',
  sky: '#2f8fd6',
  yellow: '#ffc233',
  green: '#16a34a',
  teal: '#0d9488',
  slate: '#1c3373',
};

const DARK_FOG = new THREE.Color('#101f4d');
const LIGHT_FOG = new THREE.Color('#f4f6fb');

const rand = (min, max) => min + Math.random() * (max - min);
const pick = (arr) => arr[(Math.random() * arr.length) | 0];
const yieldFrame = () => new Promise((r) => setTimeout(r, 0));

function makeTileTexture(label, bgHex, fgHex = '#ffffff') {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 6;
  ctx.strokeRect(5, 5, 118, 118);
  ctx.fillStyle = fgHex;
  ctx.font = '800 50px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 64, 67);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makePaymentCardTexture() {
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 400;
  const ctx = c.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 640, 400);
  grad.addColorStop(0, '#0b1636');
  grad.addColorStop(0.55, '#152a66');
  grad.addColorStop(1, '#0b1636');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 640, 400);

  ctx.strokeStyle = 'rgba(243, 112, 33, 0.72)';
  ctx.lineWidth = 3;
  ctx.strokeRect(16, 16, 608, 368);

  // Chip
  ctx.fillStyle = '#ffc233';
  ctx.fillRect(52, 58, 68, 48);
  ctx.strokeStyle = '#0b1636';
  ctx.lineWidth = 2;
  ctx.strokeRect(60, 66, 52, 32);

  // Verified Badge
  ctx.fillStyle = '#16a34a';
  ctx.fillRect(424, 58, 164, 38);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 17px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('VERIFIED RAIL', 506, 83);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '600 18px "IBM Plex Mono", monospace';
  ctx.fillText('RAZORPAY · PAYU · UPI · STRIPE', 52, 198);

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 40px "IBM Plex Mono", monospace';
  ctx.fillText('4520  ••••  ••••  9042', 52, 268);

  ctx.fillStyle = '#f37021';
  ctx.font = '700 17px "IBM Plex Mono", monospace';
  ctx.fillText('WEBHOOK SHA-256 · 200 OK', 52, 332);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makeGlobeTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#0a3b66');
  grad.addColorStop(0.5, '#1c6fb5');
  grad.addColorStop(1, '#0a3b66');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  ctx.fillStyle = 'rgba(255,255,255,0.07)';
  for (let x = 0; x < 1024; x += 64) ctx.fillRect(x, 0, 1.5, 512);
  for (let y = 0; y < 512; y += 64) ctx.fillRect(0, y, 1024, 1.5);

  const toXY = (lon, lat) => [((lon + 180) / 360) * 1024, ((90 - lat) / 180) * 512];
  ctx.fillStyle = '#3fae6a';
  const land = (lon, lat, rx, ry, rot = 0) => {
    const [x, y] = toXY(lon, lat);
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
    ctx.fill();
  };
  land(-100, 45, 95, 58, -0.2);
  land(-95, 20, 46, 28, 0.5);
  land(-62, -15, 42, 78, 0.15);
  land(15, 52, 52, 26);
  land(18, 5, 62, 80, 0.1);
  land(75, 48, 125, 52);
  land(78, 22, 36, 44);
  land(105, 12, 34, 20);
  land(134, -25, 50, 30);
  ctx.fillStyle = '#eaf3ff';
  ctx.fillRect(0, 0, 1024, 14);
  ctx.fillRect(0, 498, 1024, 14);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export async function initScene({
  canvas,
  container,
  reduceMotion = false,
  isMobile = false,
  showFocal = true,
  density = 1,
}) {
  const host = container || canvas.parentElement;
  const width = () => Math.max(1, host.clientWidth);
  const height = () => Math.max(1, host.clientHeight);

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
  const pixelCap = isMobile ? 6e5 : 12e5;
  const minDpr = 0.55;
  const computeDpr = (raw) => Math.max(minDpr, Math.min(raw, maxDpr, Math.sqrt(pixelCap / (width() * height()))));

  let currentDpr = computeDpr(window.devicePixelRatio || 1);
  const perfStats = { sum: 0, n: 0 };

  renderer.setPixelRatio(currentDpr);
  renderer.setSize(width(), height(), false);
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(DARK_FOG.clone(), 16, 70);

  const camera = new THREE.PerspectiveCamera(42, width() / height(), 0.1, 220);
  camera.position.set(0, 0, 12);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;

  await yieldFrame();

  scene.add(new THREE.HemisphereLight(0xfff4ea, 0x9fb4e6, 0.72));
  const keyLight = new THREE.DirectionalLight(0xffffff, 1.15);
  keyLight.position.set(5, 9, 7);
  scene.add(keyLight);

  const warmFill = new THREE.DirectionalLight(0xffcb9a, 0.55);
  warmFill.position.set(-6, 3, -5);
  scene.add(warmFill);

  const stdMat = (color, opts = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness: 0.42, metalness: 0.04, ...opts });

  // Edify-inspired floating studio cubes + bevelled star/prism + orbs
  const blockMats = [
    ['3D', PALETTE.orange],
    ['₹', PALETTE.green],
    ['API', PALETTE.sky],
    ['GIS', PALETTE.navy],
    ['UX', PALETTE.teal],
  ].map(([lbl, hex]) => stdMat('#ffffff', { map: makeTileTexture(lbl, hex), roughness: 0.5 }));

  const sphereMats = [PALETTE.orange, PALETTE.sky, PALETTE.yellow, PALETTE.teal].map((c) =>
    stdMat(c, { roughness: 0.18, metalness: 0.1 })
  );

  const blockGeo = new THREE.BoxGeometry(0.95, 0.95, 0.95);
  const ballGeo = new THREE.SphereGeometry(0.46, 28, 18);

  const starShape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
    const rad = i % 2 ? 0.28 : 0.62;
    const x = Math.cos(a) * rad;
    const y = Math.sin(a) * rad;
    if (i === 0) starShape.moveTo(x, y);
    else starShape.lineTo(x, y);
  }
  starShape.closePath();
  const starGeo = new THREE.ExtrudeGeometry(starShape, {
    depth: 0.16,
    bevelEnabled: true,
    bevelSize: 0.05,
    bevelThickness: 0.05,
    bevelSegments: 2,
  });
  starGeo.center();
  const starMat = stdMat(PALETTE.yellow, { roughness: 0.32, metalness: 0.25 });

  await yieldFrame();

  const count = Math.max(6, Math.round((isMobile ? 20 : 52) * density));
  const zNear = isMobile ? -4 : 3;
  const zFar = -132;
  const floaters = [];
  const fieldGroup = new THREE.Group();
  scene.add(fieldGroup);

  for (let i = 0; i < count; i++) {
    const t = i / count;
    const z = THREE.MathUtils.lerp(zNear, zFar, t) + rand(-3, 3);
    const angle = Math.random() * Math.PI * 2;
    const rad = (isMobile ? 2.4 : 2.6) + Math.random() * (isMobile ? 3.2 : 5.4);
    let x = Math.cos(angle) * rad;
    const y = Math.sin(angle) * rad * 0.7;

    if (!isMobile && z > -16) x = Math.abs(x) * 0.7 + 1.8;
    if (!showFocal) {
      scene.fog.near = 30;
      scene.fog.far = 140;
      x = (Math.random() < 0.5 ? -1 : 1) * (isMobile ? 2.2 + Math.random() * 2.2 : 3.5 + Math.random() * 4.4);
    }

    const rPick = i % 5;
    let mesh;
    if (rPick < 2) {
      mesh = new THREE.Mesh(blockGeo, pick(blockMats));
      mesh.scale.setScalar(rand(0.58, 0.92));
    } else if (rPick < 4) {
      mesh = new THREE.Mesh(ballGeo, pick(sphereMats));
      mesh.scale.setScalar(rand(0.35, 0.62));
    } else {
      mesh = new THREE.Mesh(starGeo, starMat);
      mesh.scale.setScalar(rand(0.65, 1.0));
    }
    if (!showFocal) mesh.scale.multiplyScalar(1.55);

    mesh.position.set(x, y, z);
    mesh.rotation.set(Math.random() * 6.28, Math.random() * 6.28, Math.random() * 6.28);

    floaters.push({
      m: mesh,
      baseY: y,
      bob: Math.random() * 6.28,
      amp: rand(0.2, 0.52),
      drift: rand(0.4, 1.0),
      spin: new THREE.Vector3(rand(-0.38, 0.38), rand(-0.38, 0.38), rand(-0.38, 0.38)),
    });
    fieldGroup.add(mesh);
  }

  await yieldFrame();

  // Focal Hero Sculpture: Edify Globe + Beacon + Orbital Ring + Spline Curve + 3D Payment Card
  const focalGroup = new THREE.Group();
  const globeRadius = 1.62;
  const globeTex = makeGlobeTexture();
  const globeMesh = new THREE.Mesh(
    new THREE.SphereGeometry(globeRadius, 64, 40),
    new THREE.MeshStandardMaterial({ map: globeTex, roughness: 0.55, metalness: 0.05 })
  );
  focalGroup.add(globeMesh);

  // Bengaluru Beacon
  const lonRad = 0.715361111 * Math.PI * 2;
  const latRad = ((90 - 12.84) * Math.PI) / 180;
  const beaconPos = new THREE.Vector3(
    -globeRadius * Math.cos(lonRad) * Math.sin(latRad),
    globeRadius * Math.cos(latRad),
    globeRadius * Math.sin(lonRad) * Math.sin(latRad)
  );
  const beaconGroup = new THREE.Group();
  beaconGroup.position.copy(beaconPos);
  beaconGroup.lookAt(beaconPos.clone().multiplyScalar(2));
  const beaconDot = new THREE.Mesh(
    new THREE.SphereGeometry(0.07, 16, 12),
    new THREE.MeshBasicMaterial({ color: PALETTE.orange })
  );
  const beaconRing = new THREE.Mesh(
    new THREE.RingGeometry(0.1, 0.15, 32),
    new THREE.MeshBasicMaterial({
      color: PALETTE.orange,
      transparent: true,
      opacity: 0.8,
      side: THREE.DoubleSide,
    })
  );
  beaconGroup.add(beaconDot, beaconRing);
  globeMesh.add(beaconGroup);

  // Orbital ring + satellite (Edify scene.min.js)
  const orbitGroup = new THREE.Group();
  orbitGroup.rotation.set(1.15, 0.2, 0.35);
  orbitGroup.add(
    new THREE.Mesh(
      new THREE.TorusGeometry(globeRadius * 1.38, 0.015, 8, 160),
      new THREE.MeshBasicMaterial({ color: PALETTE.orange })
    )
  );
  const satellite = new THREE.Mesh(
    new THREE.SphereGeometry(0.1, 16, 12),
    stdMat(PALETTE.yellow, { roughness: 0.2 })
  );
  orbitGroup.add(satellite);
  focalGroup.add(orbitGroup);

  // Secondary Three.js CatmullRomCurve3 spline path with green packet
  const splineCurve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(-2.3, -0.7, 0.8),
      new THREE.Vector3(-0.3, 2.0, 1.3),
      new THREE.Vector3(2.1, 0.7, -0.6),
      new THREE.Vector3(0.9, -1.9, -1.0),
    ],
    true
  );
  const splineTube = new THREE.Mesh(
    new THREE.TubeGeometry(splineCurve, 100, 0.014, 8, true),
    new THREE.MeshBasicMaterial({ color: PALETTE.sky, transparent: true, opacity: 0.7 })
  );
  const splinePacket = new THREE.Mesh(
    new THREE.SphereGeometry(0.085, 14, 12),
    new THREE.MeshBasicMaterial({ color: PALETTE.green })
  );
  focalGroup.add(splineTube, splinePacket);

  // 3D Payment Card floating cleanly in front of globe
  const cardTex = makePaymentCardTexture();
  const cardEdgeMat = stdMat('#1e326d', { metalness: 0.65, roughness: 0.3 });
  const paymentCard = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 1.32, 0.08),
    [
      cardEdgeMat,
      cardEdgeMat,
      cardEdgeMat,
      cardEdgeMat,
      new THREE.MeshStandardMaterial({ map: cardTex, roughness: 0.25, metalness: 0.15 }),
      cardEdgeMat,
    ]
  );
  paymentCard.position.set(-1.35, -0.58, 2.02);
  paymentCard.rotation.set(-0.1, 0.34, 0.04);
  focalGroup.add(paymentCard);

  const focalAnchor = isMobile ? new THREE.Vector3(-0.2, 1.95, 4) : new THREE.Vector3(3.65, 0.1, -0.8);
  focalGroup.position.copy(focalAnchor);
  focalGroup.rotation.z = 0.16;
  if (isMobile) focalGroup.scale.setScalar(0.45);

  if (showFocal && !isMobile) scene.add(focalGroup);

  if (renderer.compileAsync) {
    try {
      await renderer.compileAsync(scene, camera);
    } catch {}
  }

  let scrollNorm = 0;
  let smoothScroll = 0;
  let heroScroll = 0;
  let toneTarget = 0;
  let toneSmooth = 0;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

  const onPointerMove = (e) => {
    const r = host.getBoundingClientRect();
    pointer.tx = (e.clientX - r.left) / Math.max(1, r.width) - 0.5;
    pointer.ty = (e.clientY - r.top) / Math.max(1, r.height) - 0.5;
  };
  if (!reduceMotion && !isMobile) {
    window.addEventListener('pointermove', onPointerMove, { passive: true });
  }

  const clock = new THREE.Clock();
  const zTravel = 12 - (zFar + 24);
  const fogColor = new THREE.Color();
  let rafId = 0;
  let paused = false;
  let lastFps = 60;

  function renderLoop() {
    rafId = requestAnimationFrame(renderLoop);
    if (document.hidden || paused) {
      clock.getDelta();
      return;
    }

    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.elapsedTime;

    perfStats.sum += dt;
    perfStats.n++;
    if (perfStats.n === 90) {
      const avg = perfStats.sum / perfStats.n;
      lastFps = Math.round(1 / Math.max(0.001, avg));
      perfStats.sum = 0;
      perfStats.n = 0;
      if (avg > 0.026 && currentDpr > minDpr) {
        currentDpr = Math.max(minDpr, currentDpr - 0.15);
        renderer.setPixelRatio(currentDpr);
        renderer.setSize(width(), height(), false);
      }
    }

    smoothScroll += (scrollNorm - smoothScroll) * 0.075;
    pointer.x += (pointer.tx - pointer.x) * 0.05;
    pointer.y += (pointer.ty - pointer.y) * 0.05;

    const camZ = 12 - smoothScroll * zTravel;
    camera.position.set(pointer.x * 2, -pointer.y * 1.3, camZ);
    camera.lookAt(0, 0, camZ - 12);

    toneSmooth += (toneTarget - toneSmooth) * 0.06;
    fogColor.copy(DARK_FOG).lerp(LIGHT_FOG, Math.min(1, heroScroll * 1.15)).lerp(DARK_FOG, toneSmooth);
    scene.fog.color.copy(fogColor);

    if (!reduceMotion) {
      for (const item of floaters) {
        item.m.rotation.x += item.spin.x * dt;
        item.m.rotation.y += item.spin.y * dt;
        item.m.rotation.z += item.spin.z * dt;
        item.m.position.y = item.baseY + Math.sin(elapsed * item.drift + item.bob) * item.amp;
      }
      fieldGroup.rotation.z = smoothScroll * 0.3;

      globeMesh.rotation.y += dt * 0.22;
      orbitGroup.rotation.z += dt * 0.35;
      satellite.position.set(
        Math.cos(elapsed * 0.9) * globeRadius * 1.38,
        Math.sin(elapsed * 0.9) * globeRadius * 1.38,
        0
      );
      splineCurve.getPointAt((elapsed * 0.18) % 1, splinePacket.position);
      paymentCard.position.y = -0.58 + Math.sin(elapsed * 1.0) * 0.08;
      paymentCard.rotation.y = 0.34 + Math.sin(elapsed * 0.7) * 0.07 + pointer.x * 0.26;

      const ringScale = 1 + ((elapsed * 1.2) % 1) * 1.6;
      beaconRing.scale.setScalar(ringScale);
      beaconRing.material.opacity = 0.8 * (1 - ((elapsed * 1.2) % 1));
      focalGroup.position.y = focalAnchor.y + Math.sin(elapsed * 0.8) * 0.12;
    }

    renderer.render(scene, camera);
  }
  renderLoop();

  function onResize() {
    camera.aspect = width() / height();
    camera.updateProjectionMatrix();
    currentDpr = Math.min(currentDpr, computeDpr(window.devicePixelRatio || 1));
    renderer.setPixelRatio(currentDpr);
    renderer.setSize(width(), height(), false);
  }
  const ro = new ResizeObserver(onResize);
  ro.observe(host);

  return {
    setScroll(globalProgress, heroProgress) {
      scrollNorm = globalProgress;
      heroScroll = heroProgress;
    },
    setTone(toneVal) {
      toneTarget = toneVal;
    },
    setMode(mode) {
      if (mode === 'gis') {
        paymentCard.visible = false;
        globeMesh.material.wireframe = false;
        globeMesh.scale.setScalar(1.12);
      } else if (mode === 'wireframe') {
        paymentCard.visible = true;
        globeMesh.material.wireframe = true;
        globeMesh.scale.setScalar(1);
      } else {
        paymentCard.visible = true;
        globeMesh.material.wireframe = false;
        globeMesh.scale.setScalar(1);
      }
    },
    pause() {
      paused = true;
    },
    resume() {
      paused = false;
    },
    dispose() {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => {
            if (m.map) m.map.dispose();
            m.dispose();
          });
        }
      });
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
    info() {
      return {
        objects: floaters.length + (showFocal && !isMobile ? 5 : 0),
        calls: renderer.info.render.calls,
        triangles: renderer.info.render.triangles,
        dpr: Number(currentDpr.toFixed(2)),
        fps: lastFps,
      };
    },
  };
}

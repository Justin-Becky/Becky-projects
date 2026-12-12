// Boîte-cadeau 3D de l'accueil.
// Elle tombe doucement à l'arrivée, flotte, réagit au doigt, puis s'ouvre
// au fil du défilement : le noeud saute, le couvercle s'envole, un faisceau
// de lumière sort de la boîte et un coeur monte au milieu des étincelles.

import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/RoomEnvironment.js";

const PASTEL = [0xffc8dd, 0xcdb4db, 0xbde0fe, 0xc1f0dc, 0xffd6a5, 0xff8fab];

const UP = new THREE.Vector3(0, 1, 0);
const clamp01 = x => Math.min(1, Math.max(0, x));
const range = (p, a, b) => clamp01((p - a) / (b - a));
const easeOut = x => 1 - Math.pow(1 - x, 3);
const easeInOut = x => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const easeBack = x => { const c = 1.8; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };

// Petite texture à pois pour le papier cadeau
function dotsTexture(base, dot) {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d");
  g.fillStyle = base;
  g.fillRect(0, 0, 256, 256);
  g.fillStyle = dot;
  const pts = [[64, 64], [192, 192], [192, 64], [64, 192], [0, 0], [256, 0], [0, 256], [256, 256], [128, 128], [128, 0], [0, 128], [256, 128], [128, 256]];
  for (const [x, y] of pts) {
    const r = (x + y) % 128 === 0 ? 13 : 9;
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

// Dégradé radial doux (ombre au sol, halo, étincelles)
function radialTexture(stops) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [o, col] of stops) grad.addColorStop(o, col);
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function heartShape(s = 1) {
  const h = new THREE.Shape();
  h.moveTo(0, -0.9 * s);
  h.bezierCurveTo(-0.15 * s, -0.75 * s, -1.0 * s, -0.25 * s, -1.0 * s, 0.25 * s);
  h.bezierCurveTo(-1.0 * s, 0.75 * s, -0.4 * s, 0.95 * s, 0, 0.45 * s);
  h.bezierCurveTo(0.4 * s, 0.95 * s, 1.0 * s, 0.75 * s, 1.0 * s, 0.25 * s);
  h.bezierCurveTo(1.0 * s, -0.25 * s, 0.15 * s, -0.75 * s, 0, -0.9 * s);
  return h;
}

function roundedRect(w, r) {
  const s = new THREE.Shape();
  const h = w / 2;
  s.moveTo(-h + r, -h);
  s.lineTo(h - r, -h); s.quadraticCurveTo(h, -h, h, -h + r);
  s.lineTo(h, h - r); s.quadraticCurveTo(h, h, h - r, h);
  s.lineTo(-h + r, h); s.quadraticCurveTo(-h, h, -h, h - r);
  s.lineTo(-h, -h + r); s.quadraticCurveTo(-h, -h, -h + r, -h);
  return s;
}

// Une boîte creuse : 4 parois épaisses, un fond (ou un dessus pour le couvercle),
// et une doublure intérieure. openTop = true pour la boîte, false pour le couvercle.
function hollowBox(w, h, t, r, openTop, { paper, lining, rim }) {
  const g = new THREE.Group();
  const ext = (shape, depth) => {
    const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 8 });
    geo.rotateX(-Math.PI / 2);
    return geo;
  };
  const ring = roundedRect(w, r);
  ring.holes.push(roundedRect(w - 2 * t, Math.max(0.02, r - t)));
  g.add(new THREE.Mesh(ext(ring, h), [rim, paper]));
  const plate = new THREE.Mesh(ext(roundedRect(w, r), t), [paper, paper]);
  plate.position.y = openTop ? 0 : h - t;
  g.add(plate);
  // Doublure : on voit l'intérieur de ses faces, sauf celle du côté ouvert
  const inner = w - 2 * t - 0.006;
  const hidden = new THREE.MeshBasicMaterial({ visible: false });
  const mats = Array(6).fill(lining);
  mats[openTop ? 2 : 3] = hidden;
  const box = new THREE.Mesh(new THREE.BoxGeometry(inner, h - t - 0.004, inner), mats);
  box.position.y = openTop ? t + (h - t) / 2 + 0.002 : (h - t) / 2 - 0.002;
  g.add(box);
  return g;
}

// Une boucle du noeud : un tube aplati qui suit une courbe en goutte
function bowLoop(mat, side) {
  const pts = [
    [0, 0, 0], [0.22, 0.2, 0.06], [0.5, 0.36, 0.04], [0.74, 0.3, 0],
    [0.78, 0.12, -0.02], [0.56, 0.02, -0.04], [0.26, -0.02, -0.02]
  ].map(([x, y, z]) => new THREE.Vector3(x * side, y, z));
  const curve = new THREE.CatmullRomCurve3(pts, true, "catmullrom", 0.5);
  const geo = new THREE.TubeGeometry(curve, 80, 0.055, 10, true);
  geo.scale(1, 1, 3.2);
  return new THREE.Mesh(geo, mat);
}

function bowTail(mat, side) {
  const pts = [[0, 0, 0], [0.18, -0.04, 0.26], [0.34, -0.06, 0.62], [0.42, -0.2, 0.98], [0.46, -0.42, 1.1]]
    .map(([x, y, z]) => new THREE.Vector3(x * side, y, z));
  const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.05, 8, false);
  // Ruban plat : on écrase le tube à la verticale et on l'élargit
  geo.scale(1.5, 0.35, 1);
  return new THREE.Mesh(geo, mat);
}

export function mountGiftBox(canvas, { getProgress, reduced = false, onTap } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.75;

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  const camTarget = new THREE.Vector3(0, 1.0, 0);

  scene.add(new THREE.HemisphereLight(0xfff4fa, 0xf3c6d8, 0.9));
  const key = new THREE.DirectionalLight(0xffffff, 1.6);
  key.position.set(3.5, 6, 5);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xcdb4ff, 1.2);
  rim.position.set(-5, 3, -4);
  scene.add(rim);

  // Matériaux
  const paper = new THREE.MeshPhysicalMaterial({
    map: dotsTexture("#ffc2d8", "#fff2f7"),
    roughness: 0.62, sheen: 0.6, sheenColor: new THREE.Color(0xffffff), sheenRoughness: 0.6, clearcoat: 0.15
  });
  paper.map.repeat.set(1, 1);
  const satin = new THREE.MeshPhysicalMaterial({
    color: 0xc8a8e6, roughness: 0.32, metalness: 0.05,
    sheen: 1, sheenColor: new THREE.Color(0xfff0ff), sheenRoughness: 0.25, clearcoat: 0.5, clearcoatRoughness: 0.2
  });
  const inside = new THREE.MeshStandardMaterial({ color: 0xf3b6d0, roughness: 0.85, emissive: 0xffc8dd, emissiveIntensity: 0, side: THREE.BackSide });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xffd9e8, roughness: 0.7 });

  // La boîte
  const root = new THREE.Group();
  scene.add(root);
  const gift = new THREE.Group();
  root.add(gift);

  const W = 2, H = 1.5, T = 0.07;
  const body = hollowBox(W, H, T, 0.1, true, { paper, lining: inside, rim: rimMat });
  gift.add(body);
  // Rubans collés sur les faces extérieures seulement (l'intérieur reste vide)
  const strip = (w, h, d, x, y, z, parent) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), satin);
    m.position.set(x, y, z);
    parent.add(m);
  };
  for (const s of [-1, 1]) {
    strip(0.32, H, 0.025, 0, H / 2, s * (W / 2 + 0.012), gift);
    strip(0.025, H, 0.32, s * (W / 2 + 0.012), H / 2, 0, gift);
  }
  strip(0.32, 0.02, W, 0, -0.01, 0, gift);
  strip(W, 0.02, 0.32, 0, -0.01, 0, gift);

  // Le couvercle : creux lui aussi, il coiffe le haut de la boîte
  const lid = new THREE.Group();
  const LID_Y = H - 0.14;
  lid.position.y = LID_Y;
  gift.add(lid);
  const lidW = W + 0.16, lidH = 0.42;
  lid.add(hollowBox(lidW, lidH, 0.06, 0.11, false, { paper, lining: inside, rim: rimMat }));
  for (const s of [-1, 1]) {
    strip(0.34, lidH, 0.025, 0, lidH / 2, s * (lidW / 2 + 0.012), lid);
    strip(0.025, lidH, 0.34, s * (lidW / 2 + 0.012), lidH / 2, 0, lid);
  }
  strip(0.34, 0.025, lidW + 0.02, 0, lidH + 0.012, 0, lid);
  strip(lidW + 0.02, 0.025, 0.34, 0, lidH + 0.012, 0, lid);

  const bow = new THREE.Group();
  bow.position.y = lidH + 0.06;
  lid.add(bow);
  const loopL = bowLoop(satin, -1), loopR = bowLoop(satin, 1);
  loopL.rotation.y = 0.35; loopR.rotation.y = -0.35;
  bow.add(loopL, loopR);
  const knot = new THREE.Mesh(new RoundedBoxGeometry(0.3, 0.22, 0.3, 3, 0.09), satin);
  knot.position.y = 0.06;
  bow.add(knot);
  const tailL = bowTail(satin, -1), tailR = bowTail(satin, 1);
  tailL.position.y = tailR.position.y = -0.02;
  tailR.rotation.y = Math.PI;
  bow.add(tailL, tailR);

  // Ombre douce au sol
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(4.6, 4.6),
    new THREE.MeshBasicMaterial({ map: radialTexture([[0, "rgba(120,60,100,.35)"], [0.45, "rgba(120,60,100,.12)"], [1, "rgba(120,60,100,0)"]]), transparent: true, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -0.01;
  root.add(shadow);

  // Faisceau de lumière qui sort de la boîte
  const beamMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { uI: { value: 0 }, uT: { value: 0 }, uC: { value: new THREE.Color(0xffd6e8) } },
    vertexShader: "varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: "uniform float uI;uniform float uT;uniform vec3 uC;varying vec2 vUv;void main(){float fade=pow(1.-vUv.y,1.6);float rays=.65+.35*sin(vUv.x*62.83+uT*1.5)*sin(vUv.x*31.4-uT);gl_FragColor=vec4(uC*rays,fade*uI*.4);}"
  });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 0.9, 5, 48, 1, true), beamMat);
  beam.position.y = H + 2.5;
  gift.add(beam);

  // Halo derrière le coeur
  const glowTex = radialTexture([[0, "rgba(255,255,255,1)"], [0.25, "rgba(255,214,232,.8)"], [1, "rgba(255,200,221,0)"]]);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
  glow.scale.setScalar(3.4);
  glow.position.y = H + 0.4;
  gift.add(glow);

  // Le coeur
  const heartGeo = new THREE.ExtrudeGeometry(heartShape(0.5), { depth: 0.22, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.1, bevelSegments: 8, curveSegments: 32 });
  heartGeo.center();
  const heart = new THREE.Mesh(heartGeo, new THREE.MeshPhysicalMaterial({
    color: 0xff7fa5, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08, sheen: 0.4, sheenColor: new THREE.Color(0xffffff),
    emissive: 0xff5c8a, emissiveIntensity: 0.15
  }));
  heart.position.y = H * 0.6;
  heart.scale.setScalar(0.001);
  gift.add(heart);

  // Petits coeurs qui jaillissent
  const MINI = reduced ? 0 : 26;
  const miniGeo = new THREE.ExtrudeGeometry(heartShape(0.12), { depth: 0.05, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.012, bevelSegments: 2, curveSegments: 12 });
  miniGeo.center();
  const minis = new THREE.InstancedMesh(miniGeo, new THREE.MeshStandardMaterial({ roughness: 0.4 }), Math.max(1, MINI));
  minis.count = MINI;
  const miniData = [];
  for (let i = 0; i < MINI; i++) {
    const a = (i / MINI) * Math.PI * 2 + Math.random() * 0.4;
    miniData.push({
      a, r: 1.4 + Math.random() * 1.8, up: 2.2 + Math.random() * 2.2,
      delay: Math.random() * 0.25, spin: (Math.random() - 0.5) * 6, s: 0.6 + Math.random() * 0.8
    });
    minis.setColorAt(i, new THREE.Color(PASTEL[i % PASTEL.length]));
  }
  gift.add(minis);

  // Étincelles et confettis qui flottent tout le temps
  const sparkTex = radialTexture([[0, "rgba(255,255,255,1)"], [0.3, "rgba(255,255,255,.7)"], [1, "rgba(255,255,255,0)"]]);
  const N = reduced ? 0 : (innerWidth < 600 ? 160 : 300);
  const sPos = new Float32Array(N * 3), sCol = new Float32Array(N * 3), sSeed = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    sPos.set([(Math.random() - 0.5) * 14, Math.random() * 10 - 2, (Math.random() - 0.5) * 8 - 1], i * 3);
    const c = new THREE.Color(PASTEL[i % PASTEL.length]);
    sCol.set([c.r, c.g, c.b], i * 3);
    sSeed[i] = Math.random();
  }
  const sGeo = new THREE.BufferGeometry();
  sGeo.setAttribute("position", new THREE.BufferAttribute(sPos, 3));
  sGeo.setAttribute("color", new THREE.BufferAttribute(sCol, 3));
  const sparks = new THREE.Points(sGeo, new THREE.PointsMaterial({
    size: 0.16, map: sparkTex, vertexColors: true, transparent: true, depthWrite: false, opacity: 0.95
  }));
  scene.add(sparks);

  // Taille et caméra
  let narrow = false;
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    narrow = w / h < 0.8;
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  // Doigt ou souris : la boîte suit un peu le regard, et un tap la fait sautiller
  let px = 0, py = 0, tapT = -10;
  const onMove = e => { px = e.clientX / innerWidth - 0.5; py = e.clientY / innerHeight - 0.5; };
  addEventListener("pointermove", onMove, { passive: true });
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const onDown = e => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    if (ray.intersectObject(gift, true).length) {
      tapT = elapsed();
      onTap?.();
    }
  };
  canvas.addEventListener("pointerdown", onDown);

  // Boucle d'animation
  const t0 = performance.now();
  const elapsed = () => (performance.now() - t0) / 1000;
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3(), eul = new THREE.Euler();
  let sp = reduced ? 1 : 0, running = true, raf = 0;

  function frame() {
    const t = elapsed();
    const target = getProgress ? getProgress() : 0;
    sp += (target - sp) * (reduced ? 1 : 0.075);
    const p = sp;

    // Arrivée : la boîte tombe et rebondit
    const drop = reduced ? 1 : easeBack(clamp01(t / 1.3));
    const idle = reduced ? 0 : 1;

    // Étapes du défilement
    const kShake = range(p, 0.06, 0.22) * (1 - range(p, 0.22, 0.26));
    const kBow = range(p, 0.18, 0.3);
    const kLid = easeOut(range(p, 0.22, 0.5));
    const kLight = easeInOut(range(p, 0.3, 0.55));
    const kHeart = easeOut(range(p, 0.38, 0.72));
    const kBurst = range(p, 0.42, 0.9);
    const kEnd = easeInOut(range(p, 0.72, 1));

    // Tap : petit saut joyeux
    const tt = t - tapT;
    const hop = tt < 0.7 ? Math.sin((tt / 0.7) * Math.PI) * 0.35 : 0;
    const wob = tt < 0.7 ? Math.sin(tt * 30) * 0.06 * (1 - tt / 0.7) : 0;

    root.position.y = (1 - drop) * 4 - 0.15 + Math.sin(t * 1.3) * 0.05 * idle * (1 - kLid) + hop;
    root.rotation.y = t * 0.22 * idle * (1 - kLid * 0.7) + p * Math.PI * 0.9 + px * 0.45 - 0.5;
    root.rotation.x = py * 0.12;
    gift.rotation.z = Math.sin(t * 38) * 0.03 * kShake + wob;
    gift.rotation.x = Math.cos(t * 33) * 0.02 * kShake;

    shadow.material.opacity = 1 - clamp01(root.position.y * 0.25);
    shadow.scale.setScalar(1 - clamp01(root.position.y * 0.15));

    // Noeud qui gonfle puis couvercle qui s'envole en tournoyant
    const bowPop = Math.sin(kBow * Math.PI) * 0.25;
    bow.scale.setScalar(1 + bowPop);
    // Le couvercle part toujours vers l'arrière droite, peu importe l'angle de la boîte
    v.set(kLid * (narrow ? 1.4 : 2.2), 0, -kLid * 2.4).applyAxisAngle(UP, -root.rotation.y);
    lid.position.set(v.x, LID_Y + kLid * 2.1 - Math.pow(kLid, 3) * 0.5, v.z);
    lid.rotation.set(-kLid * 0.9, kLid * 0.8, -kLid * 1.1);

    // Lumière
    beamMat.uniforms.uI.value = kLight * (1 - kEnd * 0.6);
    beamMat.uniforms.uT.value = t;
    inside.emissiveIntensity = kLight * 0.3;
    glow.material.opacity = kLight * 0.6 * (0.3 + 0.7 * kHeart);
    // Le halo reste derrière le coeur, du point de vue de la caméra
    heart.getWorldPosition(v);
    v.add(sc.copy(v).sub(camera.position).normalize().multiplyScalar(1.6));
    glow.position.copy(gift.worldToLocal(v));
    glow.scale.setScalar(2.6 + kHeart * 1.6 + Math.sin(t * 2) * 0.15 * kLight);

    // Le coeur monte, tourne et bat doucement
    const beat = 1 + Math.max(0, Math.sin(t * 4.2)) * 0.06 * kHeart;
    heart.scale.setScalar(Math.max(0.001, kHeart * 1.15 * beat));
    heart.position.y = H * 0.5 + kHeart * 2.05;
    heart.rotation.y = t * 0.9 * idle + kHeart * Math.PI * 2;

    // Petits coeurs en gerbe
    for (let i = 0; i < MINI; i++) {
      const d = miniData[i];
      const k = easeOut(clamp01((kBurst - d.delay) / (1 - d.delay)));
      const fall = k * k * 0.8;
      v.set(Math.cos(d.a) * d.r * k, H + d.up * k - fall + Math.sin(t * 2 + i) * 0.05 * k, Math.sin(d.a) * d.r * k);
      eul.set(t * d.spin * 0.2, t * d.spin * 0.3 + d.a, 0);
      q.setFromEuler(eul);
      const s = d.s * Math.sin(Math.min(1, k * 1.4) * Math.PI * 0.5);
      sc.setScalar(Math.max(0.0001, s));
      minis.setMatrixAt(i, m4.compose(v, q, sc));
    }
    if (MINI) minis.instanceMatrix.needsUpdate = true;

    // Confettis : tombent doucement et montent un peu plus vite quand la boîte s'ouvre
    if (N) {
      const a = sGeo.attributes.position.array;
      for (let i = 0; i < N; i++) {
        const j = i * 3;
        a[j + 1] -= 0.006 + sSeed[i] * 0.008 - kLight * 0.02;
        a[j] += Math.sin(t * 0.8 + sSeed[i] * 10) * 0.002;
        if (a[j + 1] < -3) a[j + 1] = 8;
        if (a[j + 1] > 8) a[j + 1] = -3;
      }
      sGeo.attributes.position.needsUpdate = true;
      sparks.rotation.y = t * 0.02;
    }

    // Caméra : recule sur téléphone, puis suit le coeur
    const dist = (narrow ? 13.5 : 10) + kHeart * 0.8 - kEnd * 1.2;
    // La caméra monte un peu pour qu'on voie l'intérieur de la boîte
    camera.position.set(Math.sin(px * 0.3) * 0.6, 2.6 + kLid * 1.6 - py * 0.4, dist);
    camTarget.set(0, 1.0 + kHeart * 0.9 + kEnd * 0.3, 0);
    camera.lookAt(camTarget);

    renderer.render(scene, camera);
    if (running && !reduced) raf = requestAnimationFrame(frame);
  }

  frame();

  return {
    // Met la 3D en pause quand l'accueil n'est plus visible
    setActive(on) {
      if (reduced) { frame(); return; }
      if (on && !running) { running = true; raf = requestAnimationFrame(frame); }
      if (!on) { running = false; cancelAnimationFrame(raf); }
    },
    render: frame,
    dispose() {
      running = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerdown", onDown);
      renderer.dispose();
    }
  };
}

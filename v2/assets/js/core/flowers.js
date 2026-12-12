// Les 7 fleurs 3D, une par style.
// Inspirées des posts enregistrés par Justin : particules, fil de fer,
// filaments lumineux, caractères, bouquet de tulipes, pivoine guimauve, rose.
//
// Utilisation :
// const stop = showFlower(canvas, asciiCanvas, "bloom");
// stop(); // quand on ferme

import * as THREE from "three";

export const NIGHT = "#fbe9ff";
export const DAY = "#3d2c3e";

// bg : fond CSS, ink : couleur du texte, layers : [pétales, longueur, largeur, ouverture]
export const STYLES = {
  particles: { bg: "radial-gradient(circle at 50% 40%,#1d2440,#0b0d18 75%)", ink: NIGHT, layers: [[5, .85, .5, 1.1], [5, .7, .42, .7]], col: [0x8fb8ff, 0xbde0fe] },
  holo: { bg: "radial-gradient(circle at 50% 40%,#2c1a46,#120a1f 75%)", ink: NIGHT, layers: [[3, 1.25, .45, .6], [3, 1.35, .45, 1.05]], col: [0xc9a7ff, 0xe3d3ff] },
  strands: { bg: "radial-gradient(circle at 50% 40%,#2a1420,#0e070b 75%)", ink: NIGHT, layers: [[3, 1.3, .5, .75], [3, 1.35, .5, 1.2]], col: [0xff5c9a, 0xffc8dd] },
  ascii: { bg: "#120c1c", ink: NIGHT, layers: [[5, .75, .55, .5], [6, .9, .65, .95], [7, 1.05, .75, 1.35]], col: [0xff8fab, 0xffb3c6, 0xffd6e5] },
  tulips: { bg: "linear-gradient(180deg,#1b1526,#2a1a2e)", ink: NIGHT, layers: [[6, .7, .38, .22]], col: [0xff6f91] },
  toon: { bg: "radial-gradient(circle at 50% 40%,#fff,#ffe3ee 75%)", ink: DAY, layers: [[6, .7, .6, .4], [7, .85, .7, .85], [8, 1, .8, 1.3]], col: [0xffb3c6, 0xffc8dd, 0xffd6e5] },
  bloom: { bg: "radial-gradient(circle at 50% 35%,#fff,#ffd0de 80%)", ink: DAY, layers: [[4, .6, .45, .25], [5, .75, .55, .6], [6, .9, .65, .95], [7, 1.05, .75, 1.3], [8, 1.15, .8, 1.6]], col: [0xd9365e, 0xe0486f, 0xe85d80, 0xef7392, 0xf48aa5] }
};

const ease = x => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
const back = x => { x = Math.min(1, Math.max(0, x)); const c = 2.2; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };

function petalGeo(len, wid, seg) {
  const g = new THREE.SphereGeometry(1, seg || 24, seg ? Math.ceil(seg * 0.7) : 16);
  g.scale(wid, len * 0.5, 0.09);
  g.translate(0, len * 0.5, 0);
  const a = g.attributes.position;
  for (let i = 0; i < a.count; i++) {
    const y = a.getY(i) / len;
    a.setZ(i, a.getZ(i) + y * y * 0.35);
  }
  g.computeVertexNormals();
  return g;
}

// Des dizaines de filaments fins qui partent du coeur vers le bord du pétale
function strandGeo(len, wid, c1, c2) {
  const pos = [], col = [], tips = [];
  const A = new THREE.Color(c1), B = new THREE.Color(c2);
  for (let k = 0; k < 70; k++) {
    const v = 0.35 + Math.random() * 0.65, u = Math.random() * 2 - 1;
    const x = wid * Math.sin(Math.PI * v) * u, y = len * v, z = v * v * 0.35;
    let px = 0, py = 0, pz = 0;
    for (let s = 1; s <= 4; s++) {
      const f = s / 4, nx = x * f, ny = y * f, nz = z * f + Math.sin(f * Math.PI) * 0.06;
      pos.push(px, py, pz, nx, ny, nz);
      const ca = A.clone().lerp(B, (s - 1) / 4), cb = A.clone().lerp(B, s / 4);
      col.push(ca.r, ca.g, ca.b, cb.r, cb.g, cb.b);
      px = nx; py = ny; pz = nz;
    }
    tips.push(x, y, z);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  const t = new THREE.BufferGeometry();
  t.setAttribute("position", new THREE.Float32BufferAttribute(tips, 3));
  return [g, t];
}

function mat(st, c) {
  if (st === "toon" || st === "ascii") return new THREE.MeshToonMaterial({ color: c, side: THREE.DoubleSide });
  return new THREE.MeshStandardMaterial({ color: c, roughness: 0.45, side: THREE.DoubleSide });
}

function buildHead(st, S, parent) {
  const piv = [];
  S.layers.forEach(([n, len, wid, op], l) => {
    for (let i = 0; i < n; i++) {
      const ring = new THREE.Group();
      ring.rotation.y = (i / n) * Math.PI * 2 + l * 0.5;
      parent.add(ring);
      const p = new THREE.Group();
      ring.add(p);
      const c = S.col[l % S.col.length];
      let m;
      if (st === "holo") {
        const g = petalGeo(len, wid, 9);
        m = new THREE.Group();
        m.add(new THREE.LineSegments(new THREE.WireframeGeometry(g), new THREE.LineBasicMaterial({ color: c, transparent: true, opacity: 0.55 })));
        m.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 0.035 })));
      } else if (st === "strands") {
        const [g, t] = strandGeo(len, wid, 0xff2e7e, 0xfff0f6);
        m = new THREE.Group();
        m.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.85 })));
        m.add(new THREE.Points(t, new THREE.PointsMaterial({ color: 0xffe08a, size: 0.03 })));
      } else if (st === "particles") {
        m = new THREE.Points(petalGeo(len, wid, 30), new THREE.PointsMaterial({ color: c, size: 0.035, transparent: true, opacity: 0.95 }));
      } else {
        m = new THREE.Mesh(petalGeo(len, wid), mat(st, c));
      }
      p.add(m);
      piv.push({ p, op, l, i, n, m });
    }
  });
  return piv;
}

let renderer = null;

export function showFlower(canvas, asciiCanvas, st, { reduced = false } = {}) {
  const S = STYLES[st] || STYLES.bloom;
  if (!renderer || renderer.domElement !== canvas) {
    renderer?.dispose();
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  }
  const R = renderer;
  const w = canvas.clientWidth, h = canvas.clientHeight;
  R.setSize(w, h, false);
  canvas.style.visibility = st === "ascii" ? "hidden" : "visible";
  asciiCanvas.style.display = st === "ascii" ? "block" : "none";

  const sc = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(35, w / h, 0.1, 100);
  cam.position.set(0, 2.2, w < 600 ? 9 : 7);
  cam.lookAt(0, 0.75, 0);
  sc.add(new THREE.HemisphereLight(0xffffff, 0xffd6e5, 2.4));
  const dl = new THREE.DirectionalLight(0xffffff, 2.2);
  dl.position.set(3, 5, 4);
  sc.add(dl);
  const root = new THREE.Group();
  root.position.y = -0.4;
  sc.add(root);
  const night = S.ink === NIGHT;
  let piv = [];
  const stems = [];

  if (st === "tulips") {
    // Trois tulipes qui poussent l'une après l'autre
    [[-0.7, 0.15, 0xff6f91, 1.7], [0, -0.1, 0xffb3c6, 2.1], [0.7, 0.1, 0xcdb4db, 1.5]].forEach(([x, rz, c, hgt], k) => {
      const grp = new THREE.Group();
      grp.position.x = x;
      grp.rotation.z = rz;
      root.add(grp);
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1, 10), mat(st, 0x7fc8a0));
      stem.geometry.translate(0, 0.5, 0);
      grp.add(stem);
      const head = new THREE.Group();
      grp.add(head);
      const ps = buildHead(st, { layers: S.layers, col: [c] }, head);
      ps.forEach(o => { o.k = k; });
      piv = piv.concat(ps);
      stems.push({ stem, head, hgt, k });
    });
  } else {
    if (st === "holo" || st === "particles") {
      const pts = [];
      for (let i = 0; i <= 60; i++) pts.push(new THREE.Vector3(Math.sin(i / 14) * 0.06, i * 0.033 - 0.1, 0));
      const sg = new THREE.BufferGeometry().setFromPoints(pts);
      root.add(st === "holo"
        ? new THREE.Line(sg, new THREE.LineBasicMaterial({ color: 0x9ef0d0 }))
        : new THREE.Points(sg, new THREE.PointsMaterial({ color: 0x9ef0d0, size: 0.04 })));
    } else if (st === "strands") {
      const [g2] = strandGeo(1.9, 0.02, 0x2e8b57, 0x9ef0d0);
      const l = new THREE.LineSegments(g2, new THREE.LineBasicMaterial({ vertexColors: true }));
      l.position.y = -0.1;
      root.add(l);
    } else {
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 2, 12), mat(st, 0x7fc8a0));
      stem.position.y = 0.9;
      root.add(stem);
      const leaf = new THREE.Mesh(petalGeo(0.8, 0.28), mat(st, 0x8fd6ae));
      leaf.position.y = 0.6;
      leaf.rotation.z = -1;
      root.add(leaf);
    }
    const head = new THREE.Group();
    head.position.y = 1.9;
    root.add(head);
    piv = buildHead(st, S, head);
    if (st !== "particles") {
      const core = new THREE.Mesh(
        new THREE.SphereGeometry(0.16, 16, 12),
        st === "holo" || st === "strands" ? new THREE.MeshBasicMaterial({ color: 0xffe08a }) : mat(st, 0xffe8a3)
      );
      core.position.y = 0.05;
      head.add(core);
    }
  }

  // Particules : chaque point part du bas et monte rejoindre sa place
  const flies = [];
  if (st === "particles") piv.forEach(o => {
    const a = o.m.geometry.attributes.position, t = a.array.slice();
    for (let i = 0; i < a.count; i++) a.setXYZ(i, (Math.random() - 0.5) * 5, -4 - Math.random() * 3, (Math.random() - 0.5) * 3);
    flies.push({ a, t });
  });

  // Poussière d'étoiles autour des fleurs de nuit
  let dust = null;
  if (night && st !== "ascii") {
    const N = 240, p = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) p.set([(Math.random() - 0.5) * 10, Math.random() * 7 - 2, (Math.random() - 0.5) * 6], i * 3);
    const dg = new THREE.BufferGeometry();
    dg.setAttribute("position", new THREE.BufferAttribute(p, 3));
    dust = new THREE.Points(dg, new THREE.PointsMaterial({ color: 0xffffff, size: 0.03, transparent: true, opacity: 0.6 }));
    sc.add(dust);
  }

  // Rendu en caractères : la scène est rendue en petit, chaque pixel devient une lettre
  let rt = null, buf = null, ctx = null, cols = 0, rows = 0;
  const RAMP = " .:-=+*#%@";
  if (st === "ascii") {
    const cw = w < 600 ? 7 : 9;
    cols = Math.floor(w / cw);
    rows = Math.floor(h / (cw * 1.6));
    rt = new THREE.WebGLRenderTarget(cols, rows);
    buf = new Uint8Array(cols * rows * 4);
    asciiCanvas.width = w * devicePixelRatio;
    asciiCanvas.height = h * devicePixelRatio;
    ctx = asciiCanvas.getContext("2d");
    ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    ctx.font = `bold ${cw * 1.5}px monospace`;
    ctx.textBaseline = "top";
  }

  // La rose et la pivoine restent en coupe, les autres s'ouvrent plus grand
  const openFactor = st === "bloom" ? 0.55 : st === "toon" ? 0.62 : 0.78;
  const fall = [];
  let raf = 0, alive = true;
  const t0 = performance.now();

  function loop(nowMs) {
    const t = (nowMs - t0) / 1000;
    piv.forEach(o => {
      let k;
      if (st === "toon") k = back((t - 0.2 - o.l * 0.2) / 1.1);
      else if (st === "bloom") k = ease((t - 0.3 - o.l * 0.45) / 2.6);
      else if (st === "tulips") k = ease((t - 1.6 - o.k * 0.7) / 1.2);
      else if (st === "particles") k = ease((t - 1.8) / 1.5);
      else k = ease((t - 0.2 - o.l * 0.35) / 2);
      o.p.rotation.x = 0.08 + k * o.op * openFactor;
    });
    stems.forEach(s => {
      const k = ease((t - s.k * 0.7) / 1.6);
      s.stem.scale.y = Math.max(0.001, k * s.hgt);
      s.head.position.y = k * s.hgt;
      s.head.scale.setScalar(0.3 + 0.7 * k);
    });
    if (st === "particles") flies.forEach(f => {
      const k = ease((t - 0.1) / 2.4);
      for (let i = 0; i < f.a.count; i++) {
        const j = i * 3;
        for (let d = 0; d < 3; d++) f.a.array[j + d] += (f.t[j + d] - f.a.array[j + d]) * k * 0.09;
      }
      f.a.needsUpdate = true;
    });
    if (st === "holo") piv.forEach(o => { o.m.children[0].material.opacity = 0.45 + Math.sin(t * 2 + o.i) * 0.2; });
    if (dust) dust.rotation.y = t * 0.03;
    if (st === "tulips") root.rotation.y = Math.sin(t * 0.5) * 0.3;
    else if (st === "toon") root.scale.setScalar(1 + Math.max(0, Math.sin(t * 2.4)) * 0.02);
    else root.rotation.y = t * (st === "holo" || st === "strands" ? 0.35 : 0.25);
    if (st === "bloom" && t > 3.5 && fall.length < 6 && Math.random() < 0.01) {
      const m = new THREE.Mesh(petalGeo(0.5, 0.35), mat("bloom", 0xef7392));
      m.position.set((Math.random() - 0.5) * 1.4, 2.2, (Math.random() - 0.5) * 1.4);
      sc.add(m);
      fall.push(m);
    }
    fall.forEach((m, i) => {
      m.position.y -= 0.008;
      m.position.x += Math.sin(t * 2 + i) * 0.006;
      m.rotation.x += 0.02;
      m.rotation.z += 0.015;
      if (m.position.y < -1.5) m.position.y = 2.2;
    });
    if (st === "ascii") {
      R.setRenderTarget(rt);
      R.setClearColor(0x000000, 0);
      R.clear();
      R.render(sc, cam);
      R.readRenderTargetPixels(rt, 0, 0, cols, rows, buf);
      R.setRenderTarget(null);
      ctx.clearRect(0, 0, w, h);
      const cw = w / cols, ch = h / rows;
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        const i = ((rows - 1 - y) * cols + x) * 4;
        if (buf[i + 3] < 20) continue;
        const L = (buf[i] * 0.3 + buf[i + 1] * 0.59 + buf[i + 2] * 0.11) / 255;
        ctx.fillStyle = `rgb(${buf[i]},${buf[i + 1]},${buf[i + 2]})`;
        ctx.fillText(RAMP[Math.min(9, 1 + Math.floor(L * 9))], x * cw, y * ch);
      }
    } else {
      R.render(sc, cam);
    }
    if (alive && !reduced) raf = requestAnimationFrame(loop);
  }
  loop(t0 + (reduced ? 9000 : 0));

  return () => {
    alive = false;
    cancelAnimationFrame(raf);
    rt?.dispose();
    sc.traverse(o => { o.geometry?.dispose(); });
  };
}

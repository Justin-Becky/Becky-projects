// Porte 5 (21 décembre) : des papillons bleus faits de caractères.
// Sur un fond noir, une volée de papillons se promène dans tout l'écran.
// Chaque papillon est un petit modèle 3D (deux ailes avant, deux ailes arrière,
// un corps et des antennes) qui bat des ailes, tourne et s'incline. Il est
// dessiné sur sa propre grille de cases : chaque case est un petit carré bleu
// avec un caractère dedans (%, @, #, +, =, O...). Les papillons proches ont de
// grosses cases, ceux au loin de toutes petites.
// Tout est dessiné en code dans un canevas, sans image.

import { initPorte } from "../commun/porte.js";
import { reducedMotion } from "../../../../assets/js/core/motion.js";

const porte = await initPorte();

// Couleurs des ailes, du plus sombre au plus clair
const INDIGO = [58, 52, 196];
const BLEU_NUIT = [52, 92, 232];
const BLEU = [36, 150, 246];
const CYAN = [78, 200, 255];
const GLACE = [150, 228, 255];
const BLANC = [232, 244, 255];
const CORPS = [18, 22, 64];
const ANTENNE = [214, 232, 255];

const BORD_CAR = "%#@%#@&";
const DEDANS_CAR = "+=-:+=*";

// Formes des ailes dans le plan de l'aile : b va du corps (0) vers le bout de l'aile (1),
// a pointe vers la tête. [centre b, centre a, angle, demi grand axe, demi petit axe]
const AILES = [
  [0.5, 0.24, 0.62, 0.6, 0.34], // aile avant
  [0.36, -0.27, -0.7, 0.42, 0.3] // aile arrière
];

const canvas = document.querySelector(".ciel");
const ctx = canvas.getContext("2d");
// Deux petits canevas flous servent à faire briller les papillons
const halo1 = document.createElement("canvas");
const halo2 = document.createElement("canvas");
const h1 = halo1.getContext("2d");
const h2 = halo2.getContext("2d");

let W = 0, H = 0, dpr = 1, taille = 1;
let papillons = [];
let debut = 0, avant = 0;

// Nombre pseudo-aléatoire stable
function hasard(i, j, k = 0) {
  const s = Math.sin(i * 12.9898 + j * 78.233 + k * 37.719) * 43758.5453;
  return s - Math.floor(s);
}
const borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, t) => a + (b - a) * t;
const mixCouleur = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a.toFixed(3)})`;

// Dégradé des ailes : 0 indigo (bord), 1 bleu glacé (centre)
function teinte(s) {
  const pal = [INDIGO, BLEU_NUIT, BLEU, CYAN, GLACE];
  const x = borne(s) * (pal.length - 1);
  const k = Math.min(pal.length - 2, Math.floor(x));
  return mixCouleur(pal[k], pal[k + 1], x - k);
}

function mesurer() {
  dpr = Math.min(2, devicePixelRatio || 1);
  W = innerWidth;
  H = innerHeight;
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  halo1.width = Math.ceil(canvas.width / 4);
  halo1.height = Math.ceil(canvas.height / 4);
  halo2.width = Math.ceil(canvas.width / 12);
  halo2.height = Math.ceil(canvas.height / 12);
  // Envergure d'un papillon proche, en pixels
  taille = Math.min(300, Math.max(150, Math.min(W, H) * 0.46));
  if (!papillons.length) creerVolee();
}

function creerVolee() {
  const n = Math.round(borne(W * H / 32000, 17, 30));
  papillons = [];
  for (let k = 0; k < n; k++) {
    // Profondeur : quelques gros papillons proches, beaucoup de petits au loin
    const z = 0.22 + 0.85 * hasard(k, 1) ** 1.7;
    papillons.push({
      id: k,
      x: hasard(k, 2) * W,
      y: hasard(k, 3) * H,
      z,
      cap: hasard(k, 4) * Math.PI * 2,
      vitesse: 0.45 + hasard(k, 5) * 0.4,
      freq: 2.6 + hasard(k, 6) * 1.6,
      phase: hasard(k, 7) * 6.28,
      p1: hasard(k, 8) * 6.28,
      p2: hasard(k, 9) * 6.28,
      p3: hasard(k, 10) * 6.28,
      tete: [0, -1],
      virage: 0
    });
  }
}

// Fait avancer un papillon : il vire doucement au hasard et revient de l'autre côté de l'écran
function voler(p, t, dt) {
  const virage = Math.sin(t * 0.53 + p.p1) * 1.1 + Math.sin(t * 1.31 + p.p2) * 0.6 + Math.sin(t * 0.21 + p.p3) * 0.5;
  p.virage = virage;
  p.cap += virage * dt;
  // Les papillons proches traversent l'écran plus vite
  const v = p.vitesse * taille * p.z * (0.85 + 0.25 * Math.sin(t * p.freq * Math.PI * 2 + p.phase));
  const vx = Math.cos(p.cap) * v, vy = Math.sin(p.cap) * v - taille * 0.06 * p.z;
  p.x += vx * dt;
  p.y += vy * dt;
  // La tête suit la direction du vol, avec un peu de retard
  const n = Math.hypot(vx, vy) || 1;
  const f = 1 - Math.exp(-dt * 3);
  p.tete = [mix(p.tete[0], vx / n, f), mix(p.tete[1], vy / n, f)];
  const m = taille * p.z * 0.8;
  if (p.x < -m) p.x = W + m;
  if (p.x > W + m) p.x = -m;
  if (p.y < -m) p.y = H + m;
  if (p.y > H + m) p.y = -m;
}

// Passe d'un point du papillon (X vers la droite, Y vers la tête, Z vers le dos)
// à l'écran : x, y en pixels depuis le centre du papillon, z vers nous
function repere(p, t) {
  const tangage = 0.35 + 0.55 * Math.sin(t * 0.37 + p.p2) + 0.25 * Math.sin(t * 0.9 + p.p3);
  const theta = Math.atan2(p.tete[0], -p.tete[1]);
  const cp = Math.cos(tangage), sp = Math.sin(tangage);
  const ct = Math.cos(theta), st = Math.sin(theta);
  const S = taille * p.z * 0.5;
  return ([X, Y, Z]) => {
    const y1 = Y * cp - Z * sp, z1 = Y * sp + Z * cp;
    const sx = X, sy = -y1;
    return [(sx * ct - sy * st) * S, (sx * st + sy * ct) * S, z1 * S];
  };
}

// Dessine un papillon sur sa grille de cases
function dessinerPapillon(p, t) {
  const S = taille * p.z * 0.5;
  const c = Math.max(3, S / 7.5); // côté d'une case
  const vers = repere(p, t);
  // Battement des ailes, avec de petits moments où il plane
  const plane = 0.55 + 0.45 * Math.sin(t * 0.7 + p.p1);
  const bat = reducedMotion ? 0.3 : Math.sin(t * p.freq * Math.PI * 2 + p.phase);
  const angle = 0.5 + bat * mix(0.35, 0.95, plane);
  const roulis = borne(p.virage * 0.18, -0.35, 0.35);
  // Petit sursaut à chaque battement
  const cx = p.x, cy = p.y + bat * S * 0.08;

  const ailes = [];
  for (const cote of [1, -1]) {
    const a = angle + cote * roulis;
    const e1 = vers([0, 1, 0]);
    const e2 = vers([cote * Math.cos(a), 0, Math.sin(a)]);
    const o = vers([cote * 0.05, 0, 0]);
    const det = e1[0] * e2[1] - e1[1] * e2[0];
    // Normale de l'aile, pour la lumière
    const nz = det / (S * S);
    ailes.push({ cote, e1, e2, o, det, nz });
  }
  const tete = vers([0, 0.34, 0]), queue = vers([0, -0.55, 0]);

  const lum = 0.35 + 0.65 * borne(p.z * 1.1);
  const i0 = Math.floor((cx - S * 1.3) / c), i1 = Math.ceil((cx + S * 1.3) / c);
  const j0 = Math.floor((cy - S * 1.3) / c), j1 = Math.ceil((cy + S * 1.3) / c);
  const ecart = Math.max(0.6, c * 0.1);
  ctx.font = `700 ${(c * 0.72).toFixed(1)}px ui-monospace, Menlo, Consolas, "Courier New", monospace`;

  for (let j = j0; j <= j1; j++) {
    const y = (j + 0.5) * c;
    if (y < -c || y > H + c) continue;
    for (let i = i0; i <= i1; i++) {
      const x = (i + 0.5) * c;
      if (x < -c || x > W + c) continue;
      const dx = x - cx, dy = y - cy;
      let meilleur = null;
      for (const w of ailes) {
        if (Math.abs(w.det) < S * S * 0.02) continue;
        const ux = dx - w.o[0], uy = dy - w.o[1];
        const a = (ux * w.e2[1] - uy * w.e2[0]) / w.det;
        const b = (w.e1[0] * uy - w.e1[1] * ux) / w.det;
        if (b < 0 || b > 1.15 || a < -0.8 || a > 0.9) continue;
        let r = 9;
        for (const [bc, ac, ang, ga, pa] of AILES) {
          const qb = b - bc, qa = a - ac;
          const ca = Math.cos(ang), sa = Math.sin(ang);
          const u = qb * ca + qa * sa, v = -qb * sa + qa * ca;
          r = Math.min(r, Math.hypot(u / ga, v / pa));
        }
        if (r > 1) continue;
        const z = w.o[2] + a * w.e1[2] + b * w.e2[2];
        if (!meilleur || z > meilleur.z) meilleur = { w, a, b, r, z };
      }
      // Corps entre les ailes
      const qx = dx - queue[0], qy = dy - queue[1];
      const lx = tete[0] - queue[0], ly = tete[1] - queue[1];
      const tt = borne((qx * lx + qy * ly) / (lx * lx + ly * ly || 1));
      const dc = Math.hypot(qx - lx * tt, qy - ly * tt);
      const corps = dc < Math.max(c * 0.55, S * 0.07 * (1 - Math.abs(tt - 0.45)));
      const zc = mix(queue[2], tete[2], tt);
      if (corps && (!meilleur || meilleur.z < zc + S * 0.25)) {
        ctx.fillStyle = rgb(mixCouleur(CORPS, INDIGO, 0.25), lum);
        ctx.fillRect(x - c / 2 + ecart, y - c / 2 + ecart, c - 2 * ecart, c - 2 * ecart);
        ctx.fillStyle = rgb([120, 140, 230], lum);
        ctx.fillText(hasard(i, j) < 0.5 ? ":" : "#", x, y + c * 0.04);
        continue;
      }
      if (!meilleur) continue;
      const { w, a, b, r } = meilleur;
      // Le motif reste collé à l'aile : il dépend des coordonnées dans l'aile
      const qa = Math.floor(a * 11), qb = Math.floor(b * 11);
      const h = hasard(qa + p.id * 31, qb, w.cote);
      const dessous = w.nz * w.cote < 0;
      const face = 0.45 + 0.55 * Math.min(1, Math.abs(w.nz) * 1.4);
      let s = 1.05 - r * 0.75 - (b < 0.14 ? 0.3 : 0) + (h - 0.5) * 0.28;
      let car, fond;
      if (r > 0.8) {
        // Bord de l'aile : indigo avec des taches blanches
        if (h < 0.13 && r > 0.86) {
          fond = BLANC;
          car = h < 0.06 ? "0" : "O";
        } else {
          fond = teinte(s * 0.5);
          car = BORD_CAR[Math.floor(h * BORD_CAR.length)];
        }
      } else {
        fond = teinte(s);
        car = s < 0.45 ? BORD_CAR[Math.floor(h * BORD_CAR.length)] : DEDANS_CAR[Math.floor(h * DEDANS_CAR.length)];
      }
      if (dessous) fond = mixCouleur(fond, INDIGO, 0.45);
      fond = fond.map(v => v * face);
      const encre = s > 0.55 && fond !== BLANC ? mixCouleur(fond, [20, 60, 170], 0.35) : mixCouleur(fond, BLANC, 0.45);
      ctx.fillStyle = rgb(fond, lum);
      ctx.fillRect(x - c / 2 + ecart, y - c / 2 + ecart, c - 2 * ecart, c - 2 * ecart);
      ctx.fillStyle = rgb(encre, lum);
      ctx.fillText(car, x, y + c * 0.04);
    }
  }

  // Antennes : juste des caractères, sans case
  ctx.fillStyle = rgb(ANTENNE, lum * 0.95);
  for (const cote of [1, -1]) {
    const pas = 7;
    let dernier = "";
    for (let k = 1; k <= pas; k++) {
      const f = k / pas;
      const [ax, ay] = vers([cote * 0.07 + cote * 0.26 * f, 0.34 + 0.42 * f, 0.12 * f]);
      const i = Math.floor((cx + ax) / c), j = Math.floor((cy + ay) / c);
      const cle = i + "," + j;
      if (cle === dernier) continue;
      dernier = cle;
      let car = "o";
      if (k < pas) {
        const [bx, by] = vers([cote * 0.33, 0.76, 0.12]);
        const pente = Math.atan2(by, bx);
        const deg = ((pente * 180 / Math.PI) + 360) % 180;
        car = deg < 22 || deg > 158 ? "-" : deg < 68 ? "\\" : deg < 112 ? "|" : "/";
      }
      ctx.fillText(car, (i + 0.5) * c, (j + 0.5) * c + c * 0.04);
    }
  }
}

function dessiner(maintenant) {
  const t = maintenant / 1000 - debut;
  const dt = Math.min(0.05, t - avant);
  avant = t;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  if (!reducedMotion) for (const p of papillons) voler(p, t, dt);
  // Les papillons au loin d'abord, les proches par-dessus
  const ordre = [...papillons].sort((a, b) => a.z - b.z);
  for (const p of ordre) dessinerPapillon(p, t);

  // Lueur : l'image réduite puis agrandie, ajoutée par-dessus
  h1.clearRect(0, 0, halo1.width, halo1.height);
  h1.drawImage(canvas, 0, 0, halo1.width, halo1.height);
  h2.clearRect(0, 0, halo2.width, halo2.height);
  h2.drawImage(halo1, 0, 0, halo2.width, halo2.height);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = "lighter";
  ctx.globalAlpha = 0.45;
  ctx.drawImage(halo1, 0, 0, canvas.width, canvas.height);
  ctx.globalAlpha = 0.6;
  ctx.drawImage(halo2, 0, 0, canvas.width, canvas.height);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";

  if (!reducedMotion) requestAnimationFrame(dessiner);
}

if (porte) {
  mesurer();
  addEventListener("resize", mesurer);
  debut = performance.now() / 1000;
  // Les mots apparaissent doucement après quelques secondes
  setTimeout(() => document.body.classList.add("vu"), reducedMotion ? 0 : 3500);
  requestAnimationFrame(dessiner);
}

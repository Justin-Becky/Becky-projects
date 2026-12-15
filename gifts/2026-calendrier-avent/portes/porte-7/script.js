// Porte 7 (23 décembre) : une lettre d'amour en caractères.
// Sur un fond noir, des caractères en désordre se placent pour former une enveloppe
// scellée d'un coeur rouge. Quand on touche l'enveloppe, une onde part du coeur,
// le rabat s'ouvre et une petite rose sort de l'enveloppe. L'enveloppe s'effrite
// ensuite en poussière dorée pendant que la rose grandit et s'épanouit, entourée
// de rayons, d'étoiles qui scintillent et de petits coeurs.
// Tout est dessiné en code dans un canevas, caractère par caractère, sans image.
//
// Repère de la scène : (0, 0) est le centre de la scène, l'unité est la largeur
// de l'enveloppe et y pointe vers le bas.

import { initPorte } from "../commun/porte.js";
import { reducedMotion } from "../../../../assets/js/core/motion.js";

const porte = await initPorte();

// Moments de l'animation, en secondes
const T = {
  apparition: 1.9, // les caractères ont tous trouvé leur place
  // Les moments suivants comptent à partir du toucher
  onde: 0.8,
  ouverture: 0.15, // le rabat commence à s'ouvrir
  dureeOuverture: 1.1,
  pousse: 1.3, // la petite rose sort de l'enveloppe
  dureePousse: 1.8,
  effritement: 3.0, // l'enveloppe part en poussière
  croissance: 3.1, // la rose grandit
  dureeCroissance: 1.7,
  mots: 6.0
};

// Couleurs
const PECHE = [246, 196, 170];
const RABAT = [252, 214, 192];
const BORD = [255, 236, 222];
const DOS = [196, 128, 128];
const ROUGE = [255, 40, 64];
const OR = [255, 214, 150];
const VERT = [64, 224, 84];
const FEUILLE = [120, 240, 110];

const BROUILLE = "!@#$%&*+=?<>{}[]/\\01xX~^";
const RAMPE = "-=xoO0@";

// Petite rose qui sort de l'enveloppe, puis grande rose finale
const PETITE = { bx: 0, by: -0.6, R: 0.075, x0: 0, y0: 0.26, courbe: 0.02, lt: 0.12, lb: 0.07, tige: 0.012, feuille: 0.55 };
const GRANDE = { bx: 0, by: -0.34, R: 0.3, x0: -0.05, y0: 0.66, courbe: 0.09, lt: 0.32, lb: 0.07, tige: 0.024, feuille: 1 };

// Pétales de la rose, du fond vers l'avant, en unités du rayon de la fleur.
// [x, y, rayon x, rayon y, intensité, tourbillon]
const PETALES = [
  [-0.66, 0, 0.5, 0.56, 0.7, 0],
  [0.66, 0, 0.5, 0.56, 0.7, 0],
  [0, -0.44, 0.78, 0.44, 0.66, 0],
  [0, -0.12, 0.56, 0.44, 0.85, 1],
  [-0.4, 0.32, 0.62, 0.48, 0.9, 0],
  [0.4, 0.32, 0.62, 0.48, 0.9, 0],
  [0, 0.48, 0.48, 0.36, 1, 0]
];

const canvas = document.querySelector(".lettre");
const ctx = canvas.getContext("2d");
// Deux petits canevas flous servent à faire briller les caractères
const halo1 = document.createElement("canvas");
const halo2 = document.createElement("canvas");
const h1 = halo1.getContext("2d");
const h2 = halo2.getContext("2d");

let W = 0, H = 0, dpr = 1;
let S = 1, cx = 0, cy = 0, cw = 1, ch = 1, cwU = 1, chU = 1;
// Grille plus fine et plus serrée pour l'enveloppe, comme un écran à DEL
let ecw = 1, ech = 1, ecwU = 1, echU = 1;
let police = "", policeEnv = "";
let debut = 0;
let toucher = null; // moment du toucher, en secondes
let fini = false;
let temps = 0; // secondes depuis le début

// Nombre pseudo-aléatoire stable pour une case
function hasard(i, j, k = 0) {
  const s = Math.sin(i * 12.9898 + j * 78.233 + k * 37.719) * 43758.5453;
  return s - Math.floor(s);
}
const borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lisse = x => { x = borne(x); return x * x * (3 - 2 * x); };
const mix = (a, b, t) => a + (b - a) * t;
const mixCouleur = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a.toFixed(3)})`;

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
  // La légende du bas prend de la place : la scène reste au-dessus
  const cap = document.querySelector(".porte__cap");
  const dispo = Math.max(H * 0.6, (cap ? cap.getBoundingClientRect().top : H) + 30);
  S = Math.min(W * 0.84, dispo / 1.5, 560);
  cy = (dispo - 1.42 * S) / 2 + 0.74 * S;
  cx = W / 2;
  cw = S / 52;
  ch = cw * 1.62;
  cwU = cw / S;
  chU = ch / S;
  police = `700 ${(ch * 0.78).toFixed(1)}px ui-monospace, Menlo, Consolas, "Courier New", monospace`;
  ecw = S / 86;
  ech = ecw * 2.4;
  ecwU = ecw / S;
  echU = ech / S;
  policeEnv = `700 ${(ecw / 0.58).toFixed(1)}px ui-monospace, Menlo, Consolas, "Courier New", monospace`;
  preparerDecor();
}

// Étoiles, poussières et petits coeurs autour de la rose finale
let etoiles = [], poussieres = [], coeurs = [];
function preparerDecor() {
  const loin = (u, v) => Math.hypot(u - GRANDE.bx, (v - GRANDE.by) * 1.1) > GRANDE.R * 1.15 && Math.abs(u) > 0.12;
  etoiles = [];
  for (let k = 0; etoiles.length < 26 && k < 400; k++) {
    const u = (hasard(k, 1) - 0.5) * 1.8, v = -0.72 + hasard(k, 2) * 1.4;
    if (loin(u, v)) etoiles.push({ u, v, bras: 1 + Math.floor(hasard(k, 3) * 3), phase: hasard(k, 4) * 6.28, vitesse: 1.2 + hasard(k, 5) * 2 });
  }
  poussieres = [];
  for (let k = 0; poussieres.length < 70 && k < 800; k++) {
    const u = (hasard(k, 6) - 0.5) * 1.9, v = -0.75 + hasard(k, 7) * 1.5;
    if (loin(u, v)) poussieres.push({ u, v, phase: hasard(k, 8) * 6.28, vitesse: 1 + hasard(k, 9) * 3, rose: hasard(k, 10) < 0.35 });
  }
  coeurs = [];
  for (let k = 0; k < 10; k++) {
    coeurs.push({ u: (hasard(k, 11) - 0.5) * 1.6, v: -0.2 + hasard(k, 12) * 0.9, phase: hasard(k, 13), vitesse: 0.06 + hasard(k, 14) * 0.06 });
  }
}

// Rampe de caractères de l'enveloppe, du plus sombre au plus clair
const RAMPE_ENV = ".:;-=~+*x%#&";
const caractere = (l, i, j) => RAMPE_ENV[Math.floor(borne(l + (hasard(i, j, 5) - 0.5) * 0.1, 0, 0.999) * RAMPE_ENV.length)];
const lueur = (base, l) => base.map(x => x * (0.32 + 0.68 * borne(l)));

// Position de l'enveloppe et état du coeur selon l'ouverture o (0 fermée, 1 ouverte).
// Comme dans la vidéo, chaque rangée est une ligne serrée de caractères : plus une
// zone est claire, plus ses caractères sont pleins.
function enveloppe(u, v, o, i, j) {
  const ey = mix(0, 0.22, lisse(o));
  const y = v - ey;
  const L = -0.5, R = 0.5, HAUT = -0.31, BAS = 0.31;
  // Coeur qui scelle l'enveloppe, gros et brillant, avec un reflet en haut à gauche
  const hs = mix(0.125, 0.036, lisse(o * 1.4)) * (o > 0 ? 1 : 1 + 0.06 * Math.max(0, Math.sin(temps * 5.2)) ** 6);
  const hy = mix(-0.03, 0.06, lisse(o));
  const hx2 = u / hs, hy2 = -(y - hy) / hs + 0.15;
  const q = hx2 * hx2 + hy2 * hy2 - 1;
  if (q * q * q - hx2 * hx2 * hy2 * hy2 * hy2 <= 0) {
    const reflet = Math.exp(-((hx2 + 0.35) ** 2 + (hy2 - 0.35) ** 2) * 2.2);
    const c = "&%$#8@&%"[Math.floor(hasard(i, j, 3) * 8)];
    return { c, col: mixCouleur([255, 30, 55], [255, 230, 230], reflet * 0.9) };
  }
  // Rabat : triangle entre les coins du haut et une pointe qui bascule
  const pointe = HAUT + 0.36 * Math.cos(Math.PI * lisse(o));
  let largeur = -1;
  if (pointe > HAUT + 0.001 && y >= HAUT && y <= pointe) largeur = 0.5 * (pointe - y) / (pointe - HAUT);
  else if (pointe < HAUT - 0.001 && y <= HAUT && y >= pointe) largeur = 0.5 * (y - pointe) / (HAUT - pointe);
  const stries = 0.07 * Math.sin(u * 23 + j * 1.7);
  if (largeur >= 0 && Math.abs(u) <= largeur) {
    const face = pointe > HAUT;
    // Bord du rabat : une ligne claire en V
    if (Math.abs(u) > largeur - ecwU * 2.6) return { c: "%x#"[Math.floor(hasard(i, j, 4) * 3)], col: lueur(BORD, 0.95) };
    if (face) {
      const l = 0.36 + 0.24 * (1 - (y - HAUT) / (pointe - HAUT)) + stries;
      return { c: caractere(l, i, j), col: lueur(PECHE, l) };
    }
    const l = 0.32 + 0.2 * (HAUT - y) / (HAUT - pointe) + stries;
    return { c: caractere(l, i, j), col: lueur(DOS, l + 0.2) };
  }
  if (u < L || u > R || y < HAUT || y > BAS) return null;
  // Bords du rectangle : deux caractères pleins à gauche et à droite, une ligne claire en haut et en bas
  if (u < L + ecwU * 1.6) return { c: "8X0"[Math.floor(hasard(i, j, 6) * 3)], col: lueur(BORD, 0.9) };
  if (u > R - ecwU * 1.6) return { c: "XOX0"[Math.floor(hasard(i, j, 6) * 4)], col: lueur(BORD, 0.9) };
  if (y < HAUT + echU * 0.5 || y > BAS - echU * 0.5) return { c: "+o0#%"[Math.floor(hasard(i, j, 7) * 5)], col: lueur(BORD, 0.72) };
  // Plis : des coins du bas vers le centre, et des coins du haut quand c'est ouvert
  const plisBas = BAS - (0.5 - Math.abs(u)) * 0.62;
  const plisHaut = HAUT + (0.5 - Math.abs(u)) * 0.66;
  if (Math.abs(y - plisBas) < echU * 0.5 || (o > 0.5 && Math.abs(y - plisHaut) < echU * 0.5)) {
    return { c: "%x#"[Math.floor(hasard(i, j, 4) * 3)], col: lueur(PECHE, 0.6) };
  }
  // Zones : bas plus clair, côté droit moyen, côté gauche plus sombre
  let l;
  if (y > plisBas) l = 0.42 + 0.06 * (y - plisBas) / 0.31;
  else if (u < 0) l = 0.26 + 0.12 * (u - L) / 0.5;
  else l = 0.4 + 0.1 * (R - u) / 0.5;
  l += stries;
  return { c: caractere(l, i, j), col: lueur(PECHE, l) };
}

// Paramètres de la rose : sortie (g) puis croissance (m)
function parametresRose(g, m) {
  const p = {};
  const e = lisse(g);
  for (const k in PETITE) p[k] = mix(PETITE[k], GRANDE[k], lisse(m));
  if (m <= 0) {
    p.by = mix(0.2, PETITE.by, e);
    p.R = PETITE.R * lisse((g - 0.35) / 0.65);
    p.feuille = PETITE.feuille * lisse((g - 0.45) / 0.55);
  }
  return p;
}

// Point de la tige à t (0 en bas, 1 sous la fleur)
function tige(p, t) {
  const x1 = p.bx, y1 = p.by + p.R * 0.75;
  const mx = (p.x0 + x1) / 2 + p.courbe, my = (p.y0 + y1) / 2;
  const a = (1 - t) * (1 - t), b = 2 * (1 - t) * t, c = t * t;
  return [a * p.x0 + b * mx + c * x1, a * p.y0 + b * my + c * y1];
}

function rose(u, v, p, i, j) {
  // Fleur
  if (p.R > 0.004) {
    const x = (u - p.bx) / (p.R * 1.12), y = (v - p.by) / p.R;
    if (Math.abs(x) < 1.3 && Math.abs(y) < 1.1) {
      for (let k = PETALES.length - 1; k >= 0; k--) {
        const [px, py, rx, ry, force, tour] = PETALES[k];
        const d = Math.hypot((x - px) / rx, (y - py) / ry);
        if (d >= 1) continue;
        // Bord du pétale très clair, juste à l'intérieur plus sombre : les pétales se détachent
        let s = force * (0.62 + 0.3 * d) * (1.05 - 0.15 * (y + 1) / 2);
        if (d > 0.74 && d <= 0.86) s *= 0.58;
        if (tour) {
          const a = Math.atan2(y - py, x - px);
          if (Math.sin(a * 2 + d * 10) > 0.6) s *= 0.55;
        }
        if (d > 0.86) s = Math.max(s, 0.96);
        s = borne(s);
        const c = RAMPE[Math.min(RAMPE.length - 1, Math.floor(s * RAMPE.length))];
        return { c, col: [255 * (0.45 + 0.55 * s), 30 + 70 * s * s, 50 + 60 * s * s] };
      }
    }
  }
  if (p.feuille <= 0 && p.y0 - p.by < 0.01) return null;
  // Feuilles
  for (const [t, cote, longueur] of [[0.62, -1, p.lt], [0.34, 1, p.lt * 0.92]]) {
    const L = longueur * p.feuille;
    if (L < 0.01) continue;
    const [lx, ly] = tige(p, t);
    const ang = cote < 0 ? -Math.PI + 0.62 : -0.5;
    const ax = Math.cos(ang), ay = Math.sin(ang);
    const du = u - lx, dv = v - ly;
    const le = du * ax + dv * ay, tr = -du * ay + dv * ax;
    if (le < 0 || le > L) continue;
    const larg = L * 0.36 * Math.sin(Math.PI * le / L) ** 0.8;
    if (Math.abs(tr) > larg) continue;
    if (Math.abs(tr) < chU * 0.45) return { c: "-", col: mixCouleur(FEUILLE, [30, 120, 40], 0.45) };
    const s = 0.6 + 0.4 * (1 - Math.abs(tr) / larg);
    return { c: "=", col: FEUILLE.map(x => x * s) };
  }
  // Tige
  if (p.y0 - (p.by + p.R * 0.75) > 0.01) {
    let meilleur = 1, tm = 0;
    for (let k = 0; k <= 20; k++) {
      const [sx, sy] = tige(p, k / 20);
      const d = Math.hypot(u - sx, v - sy);
      if (d < meilleur) { meilleur = d; tm = k / 20; }
    }
    if (meilleur < p.tige + cwU * 0.35) {
      const [ax, ay] = tige(p, Math.max(0, tm - 0.05)), [bx, by] = tige(p, Math.min(1, tm + 0.05));
      const pente = (bx - ax) / (by - ay || 1e-6);
      const c = Math.abs(pente) < 0.12 ? "|" : pente > 0 ? "\\" : "/";
      return { c, col: VERT.map(x => x * (0.8 + 0.2 * hasard(i, j))) };
    }
  }
  return null;
}

function dessiner(maintenant) {
  temps = maintenant / 1000 - debut;
  const tc = toucher === null ? -1 : temps - toucher;
  const o = tc < 0 ? 0 : lisse((tc - T.ouverture) / T.dureeOuverture);
  const g = tc < 0 ? 0 : borne((tc - T.pousse) / T.dureePousse);
  const m = tc < 0 ? 0 : borne((tc - T.croissance) / T.dureeCroissance);
  const p = parametresRose(g, m);
  const roseVisible = g > 0;
  const finale = lisse((tc - T.croissance - T.dureeCroissance * 0.6) / 1.2);

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, W, H);
  ctx.font = police;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // Rayons derrière la fleur finale
  if (finale > 0) {
    for (let k = 0; k < 16; k++) {
      const a = -Math.PI * (0.06 + 0.88 * k / 15);
      for (let r = GRANDE.R * 1.2; r < GRANDE.R * 2.3; r += chU * 0.9) {
        const f = 1 - (r - GRANDE.R * 1.2) / (GRANDE.R * 1.1);
        const scint = 0.6 + 0.4 * Math.sin(temps * 2 + k * 1.7 + r * 30);
        const al = finale * f * scint * 0.45;
        if (al < 0.02) continue;
        ctx.fillStyle = rgb(OR, al);
        ctx.fillText(r % (chU * 1.8) < chU * 0.9 ? ":" : ".", cx + (GRANDE.bx + Math.cos(a) * r * 1.05) * S, cy + (GRANDE.by + Math.sin(a) * r) * S);
      }
    }
  }

  // Enveloppe, sur sa grille fine
  ctx.font = policeEnv;
  const iMax = Math.ceil(0.62 / ecwU), jMin = Math.floor(-0.72 / echU), jMax = Math.ceil(0.62 / echU);
  const brouille = temps < T.apparition + 0.1 && toucher === null;
  const onde = tc >= 0 && tc < T.onde ? tc / T.onde : -1;
  const enveloppePartie = tc > T.effritement + 2.3;
  for (let j = jMin; j <= jMax && !enveloppePartie; j++) {
    const v = j * echU;
    const y = cy + v * S;
    if (y < -ech || y > H + ech) continue;
    for (let i = -iMax; i <= iMax; i++) {
      const u = i * ecwU;
      const x = cx + u * S;
      if (x < -ecw || x > W + ecw) continue;
      // La rose passe devant l'enveloppe
      if (roseVisible && rose(u, v, p, i, j)) continue;
      const h = hasard(i, j);
      // Après le toucher, l'enveloppe s'effrite en poussière
      let dx = 0, dy = 0, al = 1, poussiere = false;
      if (tc > T.effritement) {
        const dt = tc - (T.effritement + h * 0.9);
        if (dt > 0) {
          if (dt > 1.3) continue;
          dx = (hasard(i, j, 2) - 0.5) * 0.3 * dt;
          dy = 0.08 * dt + 0.3 * dt * dt;
          al = 1 - dt / 1.3;
          poussiere = dt > 0.12;
        }
      }
      const e = enveloppe(u, v, o, i, j);
      if (!e) {
        // Onde du toucher
        if (onde >= 0) {
          const d = Math.hypot(u, v + 0.03);
          if (Math.abs(d - onde * 0.42) < echU * 0.5) {
            ctx.fillStyle = rgb(BORD, (1 - onde) * 0.9);
            ctx.fillText(".", x, y);
          }
        }
        continue;
      }
      let c = e.c, col = e.col;
      if (brouille) {
        const fin = 0.3 + h * (T.apparition - 0.6);
        if (temps < fin - 0.55) continue;
        if (temps < fin) {
          c = BROUILLE[Math.floor(hasard(i, j, Math.floor(temps * 14)) * BROUILLE.length)];
          col = [255, 255, 255];
        }
      }
      if (poussiere) {
        if (hasard(i, j, 9) < 0.6) continue;
        c = h < 0.5 ? "." : "'";
        col = mixCouleur(col, OR, 0.7);
      }
      ctx.fillStyle = rgb(col, al);
      ctx.fillText(c, x + dx * S, y + dy * S);
    }
  }

  // Rose, sur sa propre grille
  if (roseVisible) {
    ctx.font = police;
    const iR = Math.ceil(0.7 / cwU), jR0 = Math.floor(-0.92 / chU), jR1 = Math.ceil(0.72 / chU);
    for (let j = jR0; j <= jR1; j++) {
      const v = j * chU, y = cy + v * S;
      if (y < -ch || y > H + ch) continue;
      for (let i = -iR; i <= iR; i++) {
        const u = i * cwU;
        const r = rose(u, v, p, i, j);
        if (!r) continue;
        ctx.fillStyle = rgb(r.col);
        ctx.fillText(r.c, cx + u * S, y);
      }
    }
  }

  // Étoiles qui scintillent, poussière et petits coeurs
  if (finale > 0) {
    for (const s of etoiles) {
      const al = finale * Math.max(0, Math.sin(temps * s.vitesse + s.phase)) ** 2;
      if (al < 0.03) continue;
      const x = cx + s.u * S, y = cy + s.v * S;
      ctx.fillStyle = rgb([255, 244, 214], al);
      ctx.fillText("+", x, y);
      for (let k = 1; k <= s.bras; k++) {
        const a2 = al * (1 - k / (s.bras + 1));
        ctx.fillStyle = rgb([255, 236, 200], a2);
        ctx.fillText("-", x - k * cw, y);
        ctx.fillText("-", x + k * cw, y);
        ctx.fillText("|", x, y - k * ch * 0.75);
        ctx.fillText("|", x, y + k * ch * 0.75);
      }
    }
    for (const s of poussieres) {
      const al = finale * (0.25 + 0.75 * Math.max(0, Math.sin(temps * s.vitesse + s.phase)));
      ctx.fillStyle = rgb(s.rose ? [255, 120, 150] : OR, al * 0.8);
      ctx.fillText(".", cx + s.u * S, cy + s.v * S);
    }
    for (const c of coeurs) {
      const f = (c.phase + temps * c.vitesse) % 1;
      const al = finale * Math.sin(Math.PI * f) * 0.85;
      ctx.fillStyle = rgb([255, 90, 130], al);
      ctx.fillText("♥", cx + (c.u + Math.sin(f * 6 + c.phase * 9) * 0.02) * S, cy + (c.v - f * 0.25) * S);
    }
  }

  // Lueur : l'image réduite puis agrandie, ajoutée par-dessus
  h1.clearRect(0, 0, halo1.width, halo1.height);
  h1.drawImage(canvas, 0, 0, halo1.width, halo1.height);
  h2.clearRect(0, 0, halo2.width, halo2.height);
  h2.drawImage(halo1, 0, 0, halo2.width, halo2.height);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = "lighter";
  ctx.globalAlpha = 0.55;
  ctx.drawImage(halo1, 0, 0, canvas.width, canvas.height);
  ctx.globalAlpha = 0.7;
  ctx.drawImage(halo2, 0, 0, canvas.width, canvas.height);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";

  if (!fini && tc > T.mots) {
    fini = true;
    document.body.classList.add("vu");
  }
  requestAnimationFrame(dessiner);
}

function ouvrir() {
  if (toucher !== null) return;
  toucher = Math.max(temps, T.apparition);
  canvas.classList.remove("cliquable");
}

if (porte) {
  mesurer();
  addEventListener("resize", mesurer);
  canvas.classList.add("cliquable");
  canvas.addEventListener("pointerdown", ouvrir);
  canvas.addEventListener("keydown", e => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); ouvrir(); }
  });
  debut = performance.now() / 1000;
  // Mouvement réduit : la rose est déjà épanouie
  if (reducedMotion) {
    debut -= 30;
    toucher = 0;
    canvas.classList.remove("cliquable");
  }
  requestAnimationFrame(dessiner);
}

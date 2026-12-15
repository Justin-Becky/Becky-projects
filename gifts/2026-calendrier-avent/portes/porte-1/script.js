// Porte 1 (17 décembre) : un papillon de lumière.
// Sur un fond noir, l'aile gauche puis l'aile droite se tracent en néon bleu pâle,
// puis le corps et les antennes. Des rayons partent ensuite du centre et tout le
// papillon passe par plusieurs couleurs avant de devenir arc-en-ciel.
// Tout est dessiné en code dans un canevas, sans image.
//
// Repère du papillon : le centre (0, 0) est le point où les ailes se rejoignent,
// l'unité est la moitié de la largeur des ailes et y pointe vers le bas.

import { initPorte } from "../commun/porte.js";
import { reducedMotion } from "../../../../assets/js/core/motion.js";

const porte = await initPorte();

// Aile gauche, calquée sur la vidéo de référence. Les traits sont séparés par |,
// les points par ; et chaque point est "x,y,t" : x et y en millièmes d'unité,
// t en centièmes de seconde (le moment où le tracé passe à cet endroit).
// Le premier trait est le contour de l'aile, les autres sont les nervures.
const AILE = "0,0,0;-22,-55,2;-42,-127,4;-116,-310,11;-158,-395,14;-220,-501,18;-298,-612,23;-376,-705,27;-452,-781,30;-520,-838,33;-580,-882,35;-622,-909,37;-690,-944,40;-732,-963,41;-809,-988,44;-873,-998,46;-890,-998,47;-936,-989,48;-962,-975,49;-978,-960,50;-988,-943,51;-998,-917,52;-1000,-875,53;-993,-832,54;-982,-794,56;-954,-730,58;-891,-616,62;-854,-510,66;-847,-467,68;-847,-408,70;-865,-318,73;-868,-272,74;-830,-123,79;-816,-89,81;-804,-73,81;-785,-61,82;-762,-37,83;-732,-21,84;-648,-4,87;-571,4,90;-516,6,92;-504,11,92;-501,18,92;-502,26,93;-512,35,93;-639,92,98;-677,115,100;-698,132,100;-721,166,102;-743,232,104;-792,272,106;-804,284,107;-814,302,108;-816,318,108;-798,365,110;-796,386,110;-805,425,112;-822,463,113;-815,484,114;-776,526,116;-768,544,116;-766,599,118;-778,637,120;-779,650,120;-773,662,120;-766,669,121;-720,690,123;-698,713,124;-687,739,125;-686,794,126;-703,862,129;-732,921,131;-785,989,134;-871,1083,138;-887,1108,139;-896,1134,140;-902,1164,141;-899,1180,141;-888,1196,142;-873,1205,143;-847,1204,144;-826,1191,144;-807,1172,145;-792,1151,146;-774,1117,147;-712,968,153;-698,943,154;-664,896,156;-631,866,157;-609,857,158;-588,857,159;-571,864,159;-541,883,161;-524,890,161;-507,886,162;-482,866,163;-461,860,164;-435,863,165;-397,878,166;-380,877,167;-363,862,167;-333,807,170;-316,787,170;-295,775,171;-261,763,172;-248,751,173;-234,722,174;-216,696,175;-176,616,178;-99,497,183;-67,420,186;-52,365,188;-40,297,190;-20,132,196;-28,98,197;-23,42,199;-33,13,200;0,0,200|-461,-654,36;-372,-654,28;-350,-651,26;-342,-654,25|-461,-654,36;-465,-654,36|-461,-654,36;-465,-650,37|-469,-416,56;-465,-420,56|-469,-416,56;-465,-416,56|-469,-416,56;-618,-433,70;-664,-433,75;-694,-437,78;-758,-437,77;-788,-433,74;-822,-433,71;-843,-429,69|-397,374,149;-398,384,150;-406,399,152;-483,514,165;-572,658,181;-642,786,196;-648,802,197|-397,374,149;-397,369,149|-397,374,149;-401,369,148|-397,374,149;-393,369,149|-282,327,161;-376,366,151;-393,369,149|-282,327,161;-278,331,161|-282,327,161;-278,327,161|-847,-433,69;-843,-429,69|-860,-238,75;-856,-242,76|-465,-420,56;-514,-514,53;-537,-573,46|-465,-420,56;-465,-416,56|-393,369,149;-397,369,149|-49,102,191;-53,102,191|-49,102,191;-45,102,192|-49,102,191;-49,106,192|-843,-429,69;-847,-425,69|-843,-429,69;-847,-429,69|-444,348,144;-448,344,143|-444,348,144;-448,348,144|-444,348,144;-422,365,146;-401,369,148|-299,85,113;-299,89,114|-299,85,113;-299,81,113|-299,85,113;-295,85,113|-342,-259,38;-401,-259,43;-431,-263,46;-614,-263,62;-643,-259,65;-698,-259,70;-856,-242,76|-342,-259,38;-338,-263,37|-342,-259,38;-338,-259,37|-125,-13,129;-121,-13,129|-125,-13,129;-121,-17,129|-125,-13,129;-125,-8,128|-278,331,161;-278,327,161|-278,331,161;-282,357,164;-474,820,168;-486,858,164|-338,-654,25;-342,-654,25|0,0,1;-295,-235,32;-316,-250,35;-333,-259,37|-894,-628,62;-890,-628,63|-894,-628,62;-898,-628,62|-894,-628,62;-894,-624,62|-537,-578,46;-537,-573,46|-537,-578,46;-541,-578,46|-537,-578,46;-465,-650,37|-338,-263,37;-347,-280,39;-465,-416,56|-338,-263,37;-338,-259,37|-338,-263,37;-333,-259,37|-783,-64,82;-779,-64,82|-486,862,163;-486,866,163|-486,862,163;-486,858,164|-486,862,163;-482,862,163|-333,-259,37;-338,-259,37|-32,110,197;-51,136,200;-175,416,204;-205,510,195;-220,569,189;-240,692,177;-239,709,175;-236,718,175|-32,110,197;-28,106,196|-32,110,197;-28,110,196|0,0,134;-75,39,135;-91,47,133;-168,66,126;-261,81,116;-287,82,114;-295,85,113|0,0,0;-28,-4,1;0,0,200|-775,-64,83;-779,-59,82|-775,-64,83;-779,-64,82|-775,-64,83;-745,-72,86;-703,-76,90;-648,-76,95;-618,-81,98;-563,-81,103;-533,-76,106;-499,-76,109;-422,-68,116;-287,-47,129;-121,-17,129|-28,98,197;-32,98,193|-762,607,119;-732,588,122;-639,497,135;-580,445,142;-482,367,147;-452,348,144|-762,607,119;-766,603,118|-762,607,119;-766,612,119|-762,607,119;-766,607,118|-342,-658,25;-342,-654,25|-62,102,190;-57,102,191|-62,102,190;-57,106,191|-62,102,190;-202,255,171;-278,327,161|-431,238,133;-427,238,133|-431,238,133;-474,254,138;-622,326,132;-686,362,125;-775,419,115;-792,428,113;-800,429,112|-431,238,133;-427,242,133|-800,429,112;-805,429,112|-800,429,112;-805,425,112|-431,21,98;-435,17,98|-431,21,98;-431,17,98|-431,21,98;-424,32,99;-410,42,101;-333,65,109;-299,81,113|-465,-654,36;-495,-672,40;-597,-717,51;-669,-742,58;-745,-762,66;-885,-781,65;-953,-781,58;-970,-777,57|-465,-654,36;-465,-650,37|-970,-777,57;-970,-773,56|-970,-777,57;-974,-777,56|-427,242,133;-427,238,133|-427,242,133;-445,306,140;-448,344,143|-121,-17,129;-121,-13,129|-53,102,191;-57,102,191|-53,102,191;-57,106,191|-53,102,191;-49,106,192|-397,369,149;-401,369,148|-448,348,144;-448,344,143|-448,348,144;-452,348,144|-860,-242,75;-856,-242,76|-236,718,175;-236,722,174|-236,718,175;-231,718,174|-117,-4,128;-117,-8,128|-117,-4,128;-117,0,127|-117,-4,128;-121,-4,128|-117,-4,128;-112,-4,128|-495,17,92;-435,17,98|-541,-578,46;-537,-573,46|-541,-578,46;-656,-609,58;-716,-621,64;-775,-628,70;-890,-628,63|-299,81,113;-295,85,113|-45,102,192;-49,106,192|-45,102,192;-32,98,193|-779,-59,82;-779,-64,82|-295,85,113;-299,89,114|-299,89,114;-321,106,116;-350,123,119|-121,-13,129;-125,-8,128|-121,-13,129;-117,-8,128|-737,225,104;-732,229,104|0,0,134;-66,1,132;-112,-4,128|-350,123,119;-355,123,120|-350,123,119;-350,127,120|-435,17,98;-431,17,98|-482,862,163;-486,858,164|-32,98,193;-28,93,197|-32,98,193;-28,102,197|-57,106,191;-57,102,191|-57,106,191;-53,110,191;-49,106,192|-732,229,104;-737,229,104|-732,229,104;-711,225,106;-609,184,117;-503,151,128;-393,127,123;-355,123,120|-350,127,120;-355,123,120|-350,127,120;-356,149,122;-380,187,126;-400,212,129;-427,238,133|-125,-8,128;-121,-4,128|-448,344,143;-452,348,144|-121,-4,128;-117,-8,128|-121,-4,128;-117,0,127|-890,-628,63;-894,-624,62|-117,-8,128;-112,-4,128|-112,-4,128;-117,0,127|-117,0,127;-125,6,127;-138,8,125;-410,8,100;-422,11,99;-431,17,98";

// Moments de l'animation, en secondes
const T = {
  gauche: 0.2,
  droite: 2.4,
  corps: 4.7,
  antennes: 5.0,
  spirales: 5.7,
  rayons: 6.4,
  reflets: 10.85,
  mots: 12.3,
  fin: 12.7
};

const hasard = (a, b) => a + Math.random() * (b - a);
const borne = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const doux = t => t * t * (3 - 2 * t);
const sortie = t => 1 - (1 - t) ** 3;
// Passe de 0 à 1 entre a et b
const entre = (t, a, b) => doux(borne((t - a) / (b - a)));

// ---------- Couleurs ----------

const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const css = ([r, g, b]) => `rgb(${r | 0},${g | 0},${b | 0})`;
const melange = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

const CYAN = hex("#4fe8da");
const CYAN_COEUR = hex("#b4fff4");

// Tout le papillon : d'abord chaud vers le haut et bleus vers le bas, puis jaune au centre et violet au bout
const ARC_A = [
  [0, "#9a5cff"], [0.12, "#6a62ff"], [0.25, "#4f6bff"], [0.38, "#6a62ff"], [0.5, "#9a5cff"], [0.64, "#ff4fa0"],
  [0.72, "#ffb050"], [0.75, "#ffc060"], [0.78, "#ffb050"], [0.86, "#ff4fa0"], [1, "#9a5cff"]
];
const DEGRADE_B = ["#fff4a8", "#ffe05a", "#e070ff", "#b55cff"];
// Arc-en-ciel final selon la direction (0 = vers la droite, en tournant dans le sens horaire)
const ARC = [
  [0, "#8aa8ff"], [0.07, "#b47cff"], [0.14, "#df62ff"], [0.21, "#ff5ec8"], [0.25, "#ffb0b0"],
  [0.29, "#c8f060"], [0.36, "#ffd545"], [0.43, "#ffa040"], [0.5, "#ff7a5a"], [0.57, "#ff5a78"],
  [0.64, "#ff6ab8"], [0.7, "#b98cff"], [0.78, "#5fe0e8"], [0.86, "#4ee6d8"], [0.93, "#6cc8ff"], [1, "#8aa8ff"]
];
const PASTELS = ["#ffffff", "#ffd1f0", "#c9b8ff", "#a8f0ff", "#b8ffd6", "#fff2a8", "#ffc4a8"];
const BLANC = [255, 255, 255];

// Les listes de couleurs, déjà converties en nombres
const enNombres = arc => arc.map(([f, c]) => [f, hex(c)]);
const ARC_N = enNombres(ARC);
const ARC_A_N = enNombres(ARC_A);
const DEGRADE_B_N = enNombres(DEGRADE_B.map((c, i) => [i / (DEGRADE_B.length - 1), c]));

function lire(liste, f) {
  for (let i = 1; i < liste.length; i++) {
    if (f <= liste[i][0]) {
      const [a, ca] = liste[i - 1], [b, cb] = liste[i];
      return melange(ca, cb, (f - a) / (b - a));
    }
  }
  return liste[liste.length - 1][1];
}
function couleurArc(angle, arc = ARC_N) {
  let f = (angle / (Math.PI * 2)) % 1;
  if (f < 0) f += 1;
  return lire(arc, f);
}

// Poids de chaque étape de couleur au temps t : bleu pâle, chaud et bleu,
// jaune et violet, puis arc-en-ciel
function etapes(t) {
  const a = entre(t, 7.65, 8.15) * (1 - entre(t, 8.65, 9.05));
  const b = entre(t, 8.65, 9.05) * (1 - entre(t, 10.55, 11.35));
  const c = entre(t, 10.55, 11.35);
  return { cyan: 1 - entre(t, 7.65, 8.15), a, b, c };
}

// Couleur d'un endroit du papillon (en unités) à l'étape e
function couleurIci(x, y, e) {
  let col = CYAN_COEUR;
  const angle = Math.atan2(y, x);
  if (e.a > 0.01) col = melange(col, couleurArc(angle, ARC_A_N), e.a);
  if (e.b > 0.01) col = melange(col, lire(DEGRADE_B_N, borne(Math.hypot(x, y) / 1.15)), e.b);
  if (e.c > 0.01) col = melange(col, couleurArc(angle), e.c);
  return col;
}

// ---------- Géométrie ----------

function lireAile() {
  return AILE.split("|").map(trait => trait.split(";").map(p => {
    const [x, y, t] = p.split(",").map(Number);
    return [x / 1000, y / 1000, t / 100];
  }));
}
const gauche = lireAile().map(tr => tr.map(([x, y, t]) => [x, y, t + T.gauche]));
const droite = gauche.map(tr => tr.map(([x, y, t]) => [-x, y, t - T.gauche + T.droite]));
const traits = [...gauche, ...droite];
const contours = [gauche[0], droite[0]];

function bez(c, t) {
  const u = 1 - t;
  const a = u * u * u, b = 3 * u * u * t, d = 3 * u * t * t, e = t * t * t;
  return [a * c[0] + b * c[2] + d * c[4] + e * c[6], a * c[1] + b * c[3] + d * c[5] + e * c[7]];
}

// Ligne brisée avec ses longueurs cumulées
function mesurer(pts) {
  const lg = [0];
  for (let i = 1; i < pts.length; i++) {
    lg.push(lg[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  }
  return { pts, lg, total: lg[lg.length - 1] };
}

function ellipse(x, y, rx, ry, depart = -Math.PI / 2, tours = 1) {
  const pts = [];
  for (let i = 0; i <= 48; i++) {
    const a = depart + (i / 48) * Math.PI * 2 * tours;
    pts.push([x + Math.cos(a) * rx, y + Math.sin(a) * ry]);
  }
  return mesurer(pts);
}

// Courbe douce qui passe par une liste de points (Catmull-Rom)
function lisse(points, pas = 10) {
  const pts = [points[0]];
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)], p1 = points[i], p2 = points[i + 1], p3 = points[Math.min(points.length - 1, i + 2)];
    const c = [p1[0], p1[1], p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]];
    for (let k = 1; k <= pas; k++) pts.push(bez(c, k / pas));
  }
  return pts;
}

// Corps : tête avec deux yeux, thorax, abdomen en anneaux (comme dans la vidéo)
const corps = [];
{
  const cote = s => [[0, -0.178], [0.045 * s, -0.15], [0.068 * s, -0.07], [0.07 * s, 0.03], [0.052 * s, 0.12], [0.034 * s, 0.168], [0, 0.178]];
  const ventre = s => [[0, 0.178], [0.04 * s, 0.19], [0.048 * s, 0.3], [0.05 * s, 0.42], [0.04 * s, 0.55], [0.022 * s, 0.65], [0, 0.705]];
  corps.push(
    { forme: ellipse(0, -0.237, 0.072, 0.048), debut: 0, duree: 0.4 },
    { forme: ellipse(-0.034, -0.236, 0.022, 0.032), debut: 0.15, duree: 0.3 },
    { forme: ellipse(0.034, -0.236, 0.022, 0.032), debut: 0.15, duree: 0.3 },
    { forme: mesurer(lisse(cote(1))), debut: 0.1, duree: 0.45 },
    { forme: mesurer(lisse(cote(-1))), debut: 0.1, duree: 0.45 },
    { forme: mesurer(lisse(ventre(1))), debut: 0.3, duree: 0.5 },
    { forme: mesurer(lisse(ventre(-1))), debut: 0.3, duree: 0.5 }
  );
  const largeur = y => {
    const v = lisse(ventre(1), 20);
    let best = v[0];
    for (const p of v) if (Math.abs(p[1] - y) < Math.abs(best[1] - y)) best = p;
    return best[0];
  };
  [0.245, 0.31, 0.38, 0.45, 0.52, 0.585, 0.64].forEach((y, i) => {
    const w = largeur(y) * 0.96;
    const pts = [];
    for (let k = 0; k <= 10; k++) {
      const u = k / 10;
      pts.push([-w + 2 * w * u, y + Math.sin(Math.PI * u) * 0.012]);
    }
    corps.push({ forme: mesurer(pts), debut: 0.35 + i * 0.05, duree: 0.2 });
  });
}

// Antennes : une tige qui monte, puis une spirale qui s'enroule vers l'extérieur
function antenne(s) {
  const tige = lisse([[0.015, -0.285], [0.04, -0.4], [0.075, -0.55], [0.12, -0.7], [0.18, -0.83], [0.25, -0.94], [0.33, -1.02], [0.4, -1.055]], 8);
  const cx = 0.43, cy = -0.985;
  const a0 = Math.atan2(-1.055 - cy, 0.4 - cx);
  const spirale = [];
  for (let i = 1; i <= 80; i++) {
    const u = i / 80;
    const a = a0 + u * Math.PI * 2 * 1.6;
    const r = Math.hypot(0.4 - cx, -1.055 - cy) * (1 - u * 0.8);
    spirale.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  const m = p => p.map(([x, y]) => [x * s, y]);
  return { tige: mesurer(m(tige)), spirale: mesurer(m([tige[tige.length - 1], ...spirale])) };
}
const antennes = [antenne(1), antenne(-1)];

// Rayons : de fines lignes un peu courbées qui partent du centre vers le bord des ailes
const rayons = [];
{
  const bord = mesurer(gauche[0].map(([x, y]) => [x, y]));
  const N = 230;
  for (let i = 0; i < N; i++) {
    const d = (i + hasard(0.1, 0.9)) / N * bord.total;
    const k = Math.max(0, bord.lg.findIndex(l => l >= d));
    const p = bord.pts[k];
    if (Math.hypot(p[0], p[1]) < 0.45 || Math.abs(p[0]) < 0.33 || p[1] > 0.95) continue;
    const f = hasard(0.8, 0.98);
    const fin = [p[0] * f, p[1] * f];
    const courbe = hasard(0.55, 0.8);
    for (const s of [1, -1]) {
      const pts = [];
      const c = [0, 0, fin[0] * s * 0.35, fin[1] * 0.35 * courbe, fin[0] * s * 0.7, fin[1] * 0.7 * (0.5 + courbe / 2), fin[0] * s, fin[1]];
      for (let j = 0; j <= 16; j++) pts.push(bez(c, j / 16));
      const angle = Math.atan2(fin[1], fin[0] * s);
      rayons.push({ forme: mesurer(pts), retard: hasard(-0.08, 0.12), vitesse: hasard(0.85, 1.15), phase: hasard(0, 6.28), arc: couleurArc(angle), arcA: couleurArc(angle, ARC_A_N), dist: Math.hypot(fin[0], fin[1]), cycle: -1, fini: false });
    }
  }
}

// Longueur d'un rayon (0 à 1) : un éclat rapide, puis il pousse jusqu'au bord
function pousse(r, t) {
  const u = t - T.rayons - r.retard;
  if (u <= 0) return 0;
  const eclat = 0.3 * sortie(borne(u / 0.3));
  return eclat + 0.7 * sortie(borne((u - 0.25) / (0.95 * r.vitesse)));
}

// ---------- Dessin ----------

const canevas = document.querySelector(".ciel");
const ctx = canevas.getContext("2d");
const cap = document.querySelector(".porte__cap");
let L = 0, H = 0, dpr = 1, ech = 200, cx = 0, cy = 0;
let etoiles = [];
let cache = null;
let toutesLignes = null;
// Le pulse revient toutes les PERIODE secondes et met DUREE_VAGUE secondes à traverser
const PERIODE = 3.6;
const DUREE_VAGUE = 1.4;

function placer() {
  dpr = Math.min(devicePixelRatio || 1, 2);
  L = innerWidth;
  H = innerHeight;
  canevas.width = Math.round(L * dpr);
  canevas.height = Math.round(H * dpr);
  // Le papillon prend la place au-dessus de la légende
  const bas = Math.min(cap.offsetHeight - 30, H * 0.36);
  const haut = Math.max(16, H * 0.03);
  const dispo = H - bas - haut;
  ech = Math.min(L * 0.92 / 2.06, dispo / 2.36);
  cx = L / 2;
  cy = haut + (dispo - ech * 2.36) / 2 + ech * 1.12;
  // Quelques étoiles très discrètes au fond
  const n = Math.round(Math.min(380, L * H / 2200));
  etoiles = Array.from({ length: n }, () => ({
    x: Math.random() * L,
    y: Math.random() * H,
    r: hasard(0.3, 1.4),
    brille: Math.random() < 0.12,
    phase: hasard(0, 6.28),
    vitesse: hasard(0.6, 2),
    teinte: PASTELS[Math.floor(Math.random() * PASTELS.length)]
  }));
  cache = null;
}

// Trace un trait dont chaque point a son moment ; renvoie les bouts en train d'avancer
function tracerTemps(chemin, trait, t, bouts) {
  let leve = true;
  for (let i = 1; i < trait.length; i++) {
    const [x0, y0, t0] = trait[i - 1], [x1, y1, t1] = trait[i];
    const lo = Math.min(t0, t1), hi = Math.max(t0, t1);
    if (t <= lo) { leve = true; continue; }
    if (t >= hi) {
      if (leve) chemin.moveTo(x0, y0);
      chemin.lineTo(x1, y1);
      leve = false;
      continue;
    }
    // Segment en cours : on part du bout déjà atteint
    const k = (t - lo) / (hi - lo || 1);
    const [ax, ay, bx, by] = t0 <= t1 ? [x0, y0, x1, y1] : [x1, y1, x0, y0];
    const px = ax + (bx - ax) * k, py = ay + (by - ay) * k;
    chemin.moveTo(ax, ay);
    chemin.lineTo(px, py);
    leve = true;
    if (bouts) bouts.push([px, py]);
  }
}

// Partie d'une ligne brisée (de 0 à p), renvoie le bout
function partiel(chemin, forme, p) {
  const { pts, lg, total } = forme;
  if (p <= 0) return null;
  const lim = total * Math.min(p, 1);
  chemin.moveTo(pts[0][0], pts[0][1]);
  let i = 1;
  for (; i < pts.length && lg[i] <= lim; i++) chemin.lineTo(pts[i][0], pts[i][1]);
  if (i >= pts.length) return pts[pts.length - 1];
  const k = (lim - lg[i - 1]) / (lg[i] - lg[i - 1] || 1);
  const x = pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k;
  const y = pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k;
  chemin.lineTo(x, y);
  return [x, y];
}

// Morceau d'une ligne brisée entre deux fractions de sa longueur (a < b)
function segment(chemin, forme, a, b) {
  const { pts, lg, total } = forme;
  const la = total * a, lb = total * Math.min(b, 1);
  const ici = l => {
    let i = 1;
    while (i < pts.length - 1 && lg[i] < l) i++;
    const k = (l - lg[i - 1]) / (lg[i] - lg[i - 1] || 1);
    return [i, pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k];
  };
  const [ia, xa, ya] = ici(la);
  const [ib, xb, yb] = ici(lb);
  chemin.moveTo(xa, ya);
  for (let i = ia; i < ib; i++) chemin.lineTo(pts[i][0], pts[i][1]);
  chemin.lineTo(xb, yb);
}

// Épaisseur de base : un peu plus fine sur petit écran
const trait1 = () => Math.max(0.7, Math.min(1.4, ech / 210)) / ech;

// Lueur des passes du néon (1 = normale)
let pulse = 1;

// Néon : plusieurs passes de plus en plus fines et claires, qui s'additionnent
function neon(c, chemin, halo, coeur, alpha, epais = 1) {
  if (alpha <= 0.005) return;
  const k = trait1() * epais;
  for (const [l, a, coul, p] of [[24, 0.045, halo, 1], [11, 0.125, halo, 1], [4.6, 0.4, halo, 0.5], [1.5, 0.9, coeur, 0]]) {
    c.globalAlpha = Math.min(1, a * alpha * (1 + (pulse - 1) * p * 2));
    c.strokeStyle = coul;
    c.lineWidth = l * k;
    c.stroke(chemin);
  }
  c.globalAlpha = 1;
}

function degradeRayon(c, couleurs) {
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1.15);
  couleurs.forEach((coul, i) => g.addColorStop(i / (couleurs.length - 1), coul));
  return g;
}
function degradeArc(c, arc = ARC) {
  if (!c.createConicGradient) return arc[0][1];
  const g = c.createConicGradient(0, 0, 0);
  for (const [f, coul] of arc) g.addColorStop(f, coul);
  return g;
}

// Petite étoile à 4 branches (en coordonnées écran)
function scintille(c, x, y, r, coul, alpha) {
  if (alpha <= 0.01) return;
  c.globalAlpha = alpha;
  c.fillStyle = coul;
  c.beginPath();
  c.moveTo(x, y - r * 2.4);
  c.quadraticCurveTo(x, y, x + r * 2.4, y);
  c.quadraticCurveTo(x, y, x, y + r * 2.4);
  c.quadraticCurveTo(x, y, x - r * 2.4, y);
  c.quadraticCurveTo(x, y, x, y - r * 2.4);
  c.fill();
  c.globalAlpha = alpha * 0.35;
  c.beginPath();
  c.arc(x, y, r * 1.6, 0, Math.PI * 2);
  c.fill();
  c.globalAlpha = 1;
}

// Point lumineux (en coordonnées écran)
function point(c, x, y, r, coul, alpha) {
  if (alpha <= 0.01) return;
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, "#ffffff");
  g.addColorStop(0.25, coul);
  g.addColorStop(1, "#00000000");
  c.globalAlpha = alpha;
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
  c.globalAlpha = 1;
}

// Couleur du bout d'un rayon selon l'étape
function couleurBout(r, e) {
  let col = melange(CYAN_COEUR, r.arcA, e.a);
  col = melange(col, DEGRADE_B_N[DEGRADE_B_N.length - 1][1], e.b);
  return css(melange(col, r.arc, e.c));
}

// Néon aux couleurs de l'étape : tout le papillon change de couleur en même temps
function neonEtape(c, chemin, e, epais = 1, force = 1) {
  if (e.cyan > 0.01) neon(c, chemin, css(CYAN), css(CYAN_COEUR), e.cyan * force, epais);
  const styles = [[e.a, () => degradeArc(c, ARC_A)], [e.b, () => degradeRayon(c, DEGRADE_B)], [e.c, () => degradeArc(c)]];
  for (const [poids, style] of styles) {
    if (poids < 0.01) continue;
    const g = style();
    neon(c, chemin, g, g, poids * force, epais);
  }
  // Un filet blanc au milieu pour garder l'effet néon
  const blanc = (1 - e.cyan) * 0.3 * force;
  if (blanc > 0.01) {
    c.globalAlpha = blanc;
    c.strokeStyle = "#ffffff";
    c.lineWidth = 0.7 * trait1() * epais;
    c.stroke(chemin);
    c.globalAlpha = 1;
  }
}

// Le papillon (contour, nervures, rayons, corps) au temps t, dans le repère du papillon
function papillon(c, t, bouts, plumes) {
  c.globalCompositeOperation = "lighter";
  c.lineCap = "round";
  c.lineJoin = "round";
  const e = etapes(t);

  // Rayons, sous le reste
  if (t > T.rayons) {
    const chemin = new Path2D();
    for (const r of rayons) {
      const p = pousse(r, t);
      const bout = partiel(chemin, r.forme, p);
      if (bouts && bout && p < 1) bouts.push([bout, css(CYAN_COEUR), true]);
    }
    const k = trait1();
    const styles = [
      [e.cyan, () => css(CYAN)],
      [e.a, () => degradeArc(c, ARC_A)],
      [e.b, () => degradeRayon(c, DEGRADE_B)],
      [e.c, () => degradeArc(c)]
    ];
    for (const [poids, style] of styles) {
      if (poids < 0.01) continue;
      const s = style();
      for (const [l, a, pp] of [[5.5, 0.075, 1], [2.2, 0.21, 1], [0.8, 0.8, 0]]) {
        c.globalAlpha = Math.min(1, a * poids * (1 + (pulse - 1) * pp * 2));
        c.strokeStyle = s;
        c.lineWidth = l * k;
        c.stroke(chemin);
      }
    }
    c.globalAlpha = 1;
  }

  // Contour et nervures des deux ailes
  const ailes = new Path2D();
  const pointes = [];
  for (const tr of traits) tracerTemps(ailes, tr, t, plumes ? pointes : null);
  neonEtape(c, ailes, e);
  if (plumes) {
    // Le crayon lumineux qui dessine le contour, et les bouts de nervures
    for (const ct of contours) {
      const b = [];
      tracerTemps(new Path2D(), ct, t, b);
      for (const p of b) plumes.push([p, true]);
    }
    for (const p of pointes) if (Math.random() < 0.08) plumes.push([p, false]);
  }

  // Corps et antennes : ils se dessinent juste après les ailes, avant les rayons
  if (t > T.corps) {
    const chemin = new Path2D();
    for (const m of corps) partiel(chemin, m.forme, entre(t, T.corps + m.debut, T.corps + m.debut + m.duree));
    neonEtape(c, chemin, e, 1.1);
    const ant = new Path2D();
    const bouts2 = [];
    for (const a of antennes) {
      const b1 = partiel(ant, a.tige, entre(t, T.antennes, T.spirales));
      const b2 = partiel(ant, a.spirale, entre(t, T.spirales, T.spirales + 0.6));
      const b = t < T.spirales ? b1 : b2;
      if (b && t < T.spirales + 0.6) bouts2.push(b);
    }
    neonEtape(c, ant, e, 0.8);
    if (plumes) for (const p of bouts2) plumes.push([p, true]);
  }
  c.globalCompositeOperation = "source-over";
}

// ---------- Particules ----------

const grains = [];
function semer(g) {
  if (grains.length < 1800) grains.push({ age: 0, ...g });
}

function dessiner(t, dt) {
  const c = ctx;
  const vrai = (x, y) => [cx + x * ech, cy + y * ech];
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.globalCompositeOperation = "source-over";
  c.fillStyle = "#000";
  c.fillRect(0, 0, L, H);

  const e = etapes(t);
  const final = entre(t, 8.55, 10.55);

  // Ciel étoilé sur tout l'écran
  c.globalCompositeOperation = "lighter";
  for (const s of etoiles) {
    const v = 0.5 + 0.5 * Math.sin(t * s.vitesse + s.phase);
    const a = (0.25 + 0.5 * final) * (0.3 + 0.7 * v) * entre(t, 0, 1.5);
    const coul = final > 0.5 ? s.teinte : "#bff8ff";
    if (s.brille) scintille(c, s.x, s.y, s.r * 0.9, coul, a);
    else {
      c.globalAlpha = a;
      c.fillStyle = coul;
      c.beginPath();
      c.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      c.fill();
    }
  }
  c.globalAlpha = 1;

  const plumes = [];
  if (t < T.fin) {
    c.setTransform(dpr * ech, 0, 0, dpr * ech, dpr * cx, dpr * cy);
    papillon(c, t, null, reducedMotion ? null : plumes);
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
  } else {
    // Une fois fini, on garde le papillon en image pour ménager le téléphone
    if (!cache) {
      cache = document.createElement("canvas");
      cache.width = canevas.width;
      cache.height = canevas.height;
      const k = cache.getContext("2d");
      k.setTransform(dpr * ech, 0, 0, dpr * ech, dpr * cx, dpr * cy);
      papillon(k, T.fin + 1, null, null);
    }
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(cache, 0, 0);
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  c.globalCompositeOperation = "lighter";

  // Pulse : une vague de lumière part du centre et va jusqu'au bord des ailes.
  // En passant au bout de chaque rayon, elle projette des étincelles.
  const gerbes = [];
  if (t > T.reflets && !reducedMotion) {
    const temps = t - T.reflets;
    const tour = Math.floor(temps / PERIODE);
    const u = (temps % PERIODE) / DUREE_VAGUE;
    if (u <= 1) {
      const rr = u * 1.35;
      c.setTransform(dpr * ech, 0, 0, dpr * ech, dpr * cx, dpr * cy);
      if (!toutesLignes) {
        toutesLignes = new Path2D();
        for (const r of rayons) partiel(toutesLignes, r.forme, 1);
        for (const tr of traits) tracerTemps(toutesLignes, tr, 99, null);
      }
      const g = c.createRadialGradient(0, 0, Math.max(0, rr - 0.22), 0, 0, rr + 0.03);
      g.addColorStop(0, "#ffffff00");
      g.addColorStop(0.75, "#ffffffb0");
      g.addColorStop(1, "#ffffff00");
      const force = Math.sin(Math.PI * Math.min(1, u * 1.15));
      for (const [l, a] of [[6, 0.14], [2.4, 0.4], [1, 0.8]]) {
        c.globalAlpha = a * force;
        c.strokeStyle = g;
        c.lineWidth = l * trait1();
        c.stroke(toutesLignes);
      }
      c.globalAlpha = 1;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      for (const r of rayons) {
        if (r.cycle !== tour && rr >= r.dist) {
          r.cycle = tour;
          gerbes.push(r);
        }
      }
    }
  }

  // Lumière au centre quand les rayons sont là
  const lueur = entre(t, T.rayons - 0.2, T.rayons + 0.2) * (0.75 + 0.1 * Math.sin(t * 2.2)) * (1 - 0.5 * entre(t, 10.55, 11.55))
    + 0.6 * Math.exp(-(((t - T.rayons - 0.15) / 0.25) ** 2));
  if (lueur > 0.01) {
    const teinte = css(melange(melange(CYAN_COEUR, hex("#ffd9f0"), e.a + e.b), hex("#fff6e8"), e.c));
    point(c, cx, cy, ech * (0.09 + 0.05 * lueur), teinte, Math.min(1, lueur));
  }

  // Bouts des rayons : un point qui avance, puis une petite étoile qui scintille
  if (t > T.rayons) {
    for (const r of rayons) {
      const p = pousse(r, t);
      if (p <= 0) continue;
      const pts = r.forme.pts;
      let x, y;
      if (p >= 1) [x, y] = pts[pts.length - 1];
      else {
        const k = Math.min(pts.length - 1, Math.round(p * (pts.length - 1)));
        [x, y] = pts[k];
      }
      const [sx, sy] = vrai(x, y);
      const tw = 0.55 + 0.45 * Math.sin(t * 2.6 + r.phase);
      const coul = couleurBout(r, e);
      if (p >= 1 && !r.fini) {
        r.fini = true;
        gerbes.push(r);
      }
      if (p < 1) point(c, sx, sy, ech * 0.02, coul, 0.9);
      else scintille(c, sx, sy, ech / 230 * (0.5 + tw * 0.6), coul, 0.5 + 0.5 * tw);
    }
  }

  if (!reducedMotion) {
    // Crayons lumineux et étincelles qui restent derrière eux
    for (const [[x, y], crayon] of plumes) {
      const [sx, sy] = vrai(x, y);
      if (crayon) point(c, sx, sy, ech * 0.06, css(melange(couleurIci(x, y, e), CYAN, e.cyan * 0.5)), 0.95);
      const n = crayon ? 5 : 1;
      for (let i = 0; i < n; i++) {
        const d = hasard(0, ech * 0.06), a = hasard(0, 6.28);
        semer({ x: sx + Math.cos(a) * d, y: sy + Math.sin(a) * d, vx: hasard(-8, 8), vy: hasard(-6, 10), vie: hasard(2.5, 6), r: hasard(0.6, 1.8), halo: true });
      }
    }
    // Étincelles au bout des rayons
    for (const r of gerbes) {
      const [x, y] = r.forme.pts[r.forme.pts.length - 1];
      const [sx, sy] = vrai(x, y);
      const n = Math.hypot(x, y) || 1;
      const loin = r.fini && r.cycle >= 0;
      for (let i = 0; i < (loin ? 3 : 4); i++) {
        const v = loin ? hasard(60, 170) * ech / 180 : hasard(8, 34), a = hasard(-0.6, 0.6);
        const dx = x / n, dy = y / n;
        semer({ x: sx, y: sy, vx: (dx * Math.cos(a) - dy * Math.sin(a)) * v, vy: (dy * Math.cos(a) + dx * Math.sin(a)) * v, vie: loin ? hasard(1.2, 2.6) : hasard(0.8, 2), r: hasard(0.5, 1.5), etoile: Math.random() < 0.35, pale: true, halo: true, glisse: loin });
      }
    }
    // Pluie de points sous les ailes du bas quand les rayons jaillissent
    if (t > T.rayons && t < T.rayons + 1.6) {
      for (let i = 0; i < 4; i++) {
        const tr = contours[Math.random() < 0.5 ? 0 : 1];
        const p = tr[Math.floor(hasard(0.45, 1) * tr.length) % tr.length];
        if (p[1] < 0.2) continue;
        const [sx, sy] = vrai(p[0], p[1]);
        semer({ x: sx, y: sy, vx: hasard(-8, 8), vy: hasard(15, 55), vie: hasard(1.5, 3), r: hasard(0.6, 1.6), halo: true });
      }
    }
    // Poussière d'étoiles en couleurs autour du papillon
    for (let i = 0; i < (t > 8 ? 5 : 0); i++) {
      // Surtout autour du papillon, mais aussi partout dans l'écran
      const [sx, sy] = i < 3 ? vrai(hasard(-1.2, 1.2), hasard(-1.15, 1.3)) : [hasard(0, L), hasard(0, H)];
      semer({ x: sx, y: sy, vx: hasard(-4, 4), vy: hasard(-3, 6), vie: hasard(3, 6), r: hasard(0.5, 1.6), pale: true, etoile: Math.random() < 0.2, fondu: true, halo: true });
    }
    for (let i = grains.length - 1; i >= 0; i--) {
      const g = grains[i];
      g.age += dt;
      if (g.age > g.vie) { grains.splice(i, 1); continue; }
      const frein = g.glisse ? 0.45 : 0.8;
      g.vx *= 1 - dt * frein;
      g.vy = g.vy * (1 - dt * frein) + dt * 4;
      g.x += g.vx * dt;
      g.y += g.vy * dt;
      const u = g.age / g.vie;
      // Les grains s'allument et s'éteignent en douceur
      const a = g.fondu ? Math.sin(Math.PI * u) : 1 - u;
      // Chaque grain prend la couleur du papillon à l'endroit où il est
      let col = couleurIci((g.x - cx) / ech, (g.y - cy) / ech, e);
      if (g.pale) col = melange(col, BLANC, 0.35);
      const coul = css(col);
      if (g.etoile) scintille(c, g.x, g.y, g.r * 0.8, coul, a);
      else {
        c.fillStyle = coul;
        if (g.halo) {
          c.globalAlpha = a * 0.12;
          c.beginPath();
          c.arc(g.x, g.y, g.r * 2.2, 0, Math.PI * 2);
          c.fill();
        }
        c.globalAlpha = a;
        c.beginPath();
        c.arc(g.x, g.y, g.r, 0, Math.PI * 2);
        c.fill();
      }
    }
    c.globalAlpha = 1;
  }
  c.globalCompositeOperation = "source-over";
}

// ---------- Animation ----------

if (porte) {
  placer();
  addEventListener("resize", placer);

  if (reducedMotion) {
    // Mouvement réduit : le papillon apparaît directement en couleurs
    document.body.classList.add("vu");
    const une = () => dessiner(T.fin + 1, 0);
    une();
    addEventListener("resize", une);
  } else {
    let t = 0;
    let avant = performance.now();
    const boucle = maintenant => {
      // Le temps avance par petits pas, même si l'onglet a été mis de côté
      const dt = Math.min(0.05, Math.max(0, (maintenant - avant) / 1000));
      avant = maintenant;
      t += dt;
      dessiner(t, dt);
      if (t > T.mots) document.body.classList.add("vu");
      requestAnimationFrame(boucle);
    };
    requestAnimationFrame(boucle);
  }
}

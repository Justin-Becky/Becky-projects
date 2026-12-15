// Porte 6 (22 décembre) : un grand coeur fait de petits coeurs.
// Un petit bonhomme se dessine au crayon, sourit, puis pointe du doigt.
// Un à un, des petits coeurs rouges apparaissent. Colonne par colonne, de droite à gauche,
// ils forment un grand coeur, puis le mot apparaît dessous avec une lueur rose.
// Après, toucher l'écran fait battre le grand coeur et s'envoler des petits coeurs.
// Tout est dessiné en code (SVG), sans image.

import { initPorte } from "../commun/porte.js";
import { reducedMotion } from "../../../../assets/js/core/motion.js";

const porte = await initPorte();

// ------------------------------------------------------------------
// À MODIFIER : le mot sous le coeur et les moments de l'animation.
// ------------------------------------------------------------------
const MOT = "Je t'aime";

// Moments de l'animation, en secondes
const T = {
  visage: 1.7, // les yeux et le sourire apparaissent
  miniCoeur: 2.3, // le petit coeur rose au-dessus du doigt
  coeurs: 3.2, // le premier petit coeur apparaît
  entreCoeurs: 0.055, // temps entre deux petits coeurs
  mot: 0.5, // après le dernier petit coeur
  legende: 1.8 // après le mot
};

// Le grand coeur : 13 colonnes sur 11 rangées. « x » = un petit coeur.
const MOTIF = [
  "..xxx...xxx..",
  ".xxxxx.xxxxx.",
  "xxxxxxxxxxxxx",
  "xxxxxxxxxxxxx",
  "xxxxxxxxxxxxx",
  ".xxxxxxxxxxx.",
  "..xxxxxxxxx..",
  "...xxxxxxx...",
  "....xxxxx....",
  ".....xxx.....",
  "......x......"
];
const PAS_X = 26; // écart entre deux petits coeurs
const PAS_Y = 24;
const HAUT = 40; // centre de la rangée du haut

// Le bonhomme, trait par trait, dans l'ordre où il se dessine.
// d : chemin SVG, duree et delai en secondes
const TRAITS = [
  // La tête
  { d: "M55 7C80 6 95 24 93 46C91 69 74 82 54 82C31 82 16 67 17 45C18 23 33 8 55 7Z", duree: .7, delai: 0 },
  // Le corps et les jambes
  { d: "M29 77C26 99 25 124 28 150L46 150C47 143 49 139 53 139C57 139 59 144 60 150L77 150C79 131 79 113 77 96", duree: .6, delai: .6 },
  // Le bras, puis la main : le pouce levé et l'index qui pointe
  { d: "M79 79L101.4 68.1", duree: .2, delai: 1.15 },
  { d: "M101.4 68.1C102 64 101 61 102.5 59.5C104 58 107 58 108 60C109 61.5 108 63 108.3 64.6L118.7 60.2C121 59.3 123.5 59.4 123.4 61.3C123.3 63 121 63.8 119.8 64L115.8 65.2C118 66.5 119.5 70 117.5 73C116 74.3 113.5 74 111.8 73.8L104.9 76.7", duree: .5, delai: 1.35 },
  { d: "M104.9 76.7L78 92", duree: .2, delai: 1.85 }
];
const NS = "http://www.w3.org/2000/svg";
const PETIT_COEUR = "#petit-coeur"; // le dessin du petit coeur, dans index.html
const scene = document.querySelector(".scene");
const grand = scene.querySelector(".grand-coeur");
const mot = scene.querySelector(".mot");
const bonhomme = scene.querySelector(".bonhomme");
scene.querySelector(".mot__texte").textContent = MOT;

function el(nom, attrs = {}, parent) {
  const n = document.createElementNS(NS, nom);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  if (parent) parent.append(n);
  return n;
}

// ---- Le bonhomme ----
for (const t of TRAITS) {
  const p = el("path", { d: t.d, class: "trait", pathLength: 1 }, bonhomme);
  p.style.setProperty("--d", `${t.duree}s`);
  p.style.setProperty("--delai", `${t.delai}s`);
}

const visage = el("g", { class: "visage" }, bonhomme);
el("circle", { cx: 44, cy: 43, r: 3.2, fill: "#2b2326" }, visage);
el("circle", { cx: 67, cy: 43, r: 3.2, fill: "#2b2326" }, visage);
el("path", { d: "M47 53Q55.5 61 64 53", class: "trait", pathLength: 1, style: "stroke-dashoffset:0;stroke-width:2.3" }, visage);

// Joues roses faites de petits traits, comme au crayon
const joues = el("g", { class: "joues" }, bonhomme);
for (const cx of [33, 77]) {
  for (let i = 0; i < 3; i++) {
    const x = cx - 4 + i * 3.6;
    el("line", { x1: x, y1: 56, x2: x + 2.4, y2: 51 }, joues);
  }
}

// Petit coeur rose hachuré au-dessus du bout du doigt
const mini = el("g", { class: "mini-coeur", transform: "translate(1 -1)" }, bonhomme);
el("path", { d: "M129 50C121 45 119 38 123 35.5C126 34 128 36 129 38.5C130 36 132 34 135 35.5C139 38 137 45 129 50Z" }, mini);
for (let i = 0; i < 3; i++) el("line", { x1: 124 + i * 3.5, y1: 44 - i, x2: 126 + i * 3.5, y2: 38 - i }, mini);

// ---- Le grand coeur ----
// Ordre d'apparition : colonne par colonne, de droite à gauche, du haut vers le bas
const coeurs = [];
const COLS = MOTIF[0].length;
for (let c = COLS - 1; c >= 0; c--) {
  MOTIF.forEach((ligne, r) => {
    if (ligne[c] !== "x") return;
    const x = 200 + (c - (COLS - 1) / 2) * PAS_X;
    const y = HAUT + r * PAS_Y;
    // Le groupe place le coeur, le coeur grossit à partir de son centre
    const g = el("g", { transform: `translate(${x} ${y})` }, grand);
    coeurs.push(el("use", { href: PETIT_COEUR, x: -12, y: -11, width: 24, height: 22, class: "pc" }, g));
  });
}

// ---- Déroulement ----
const finCoeurs = T.coeurs + coeurs.length * T.entreCoeurs;
const plus = (s, f) => setTimeout(f, s * 1000);

function toutAfficher() {
  bonhomme.querySelectorAll(".trait").forEach(p => (p.style.strokeDashoffset = 0));
  for (const g of [visage, joues, mini]) g.classList.add("la");
  coeurs.forEach(c => c.classList.add("la"));
  mot.classList.add("la");
  document.body.classList.add("vu");
  scene.classList.add("cliquable");
}

if (!porte) {
  // La porte est verrouillée : initPorte redirige vers le calendrier
} else if (reducedMotion) {
  toutAfficher();
} else {
  bonhomme.querySelectorAll(".trait").forEach(p => {
    if (p.style.getPropertyValue("--d")) p.classList.add("dessine");
  });
  plus(T.visage, () => { visage.classList.add("la"); joues.classList.add("la"); });
  plus(T.miniCoeur, () => mini.classList.add("la"));
  coeurs.forEach((c, i) => plus(T.coeurs + i * T.entreCoeurs, () => c.classList.add("la")));
  plus(finCoeurs + T.mot, () => mot.classList.add("la"));
  plus(finCoeurs + T.mot + T.legende, () => {
    document.body.classList.add("vu");
    scene.classList.add("cliquable");
  });
}

// ---- Toucher : le grand coeur bat et des petits coeurs s'envolent ----
scene.addEventListener("pointerdown", () => {
  if (!scene.classList.contains("cliquable")) return;
  grand.classList.remove("bat");
  void grand.getBBox();
  grand.classList.add("bat");
  if (reducedMotion) return;
  for (let i = 0; i < 9; i++) {
    const s = 10 + Math.random() * 10;
    const e = el("use", {
      href: PETIT_COEUR,
      x: 200 - s / 2 + (Math.random() - .5) * 220,
      y: 170 + (Math.random() - .5) * 140,
      width: s,
      height: s * .92,
      class: "envol"
    }, scene);
    e.style.setProperty("--dx", `${(Math.random() - .5) * 120}px`);
    e.style.setProperty("--dy", `${-60 - Math.random() * 120}px`);
    e.style.setProperty("--r", `${(Math.random() - .5) * 60}deg`);
    e.style.animationDelay = `${i * 40}ms`;
    e.addEventListener("animationend", () => e.remove());
  }
});

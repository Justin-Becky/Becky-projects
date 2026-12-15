// Porte 2 (18 décembre) : « Combien tu m'aimes? »
// Un curseur règle le pourcentage, l'aiguille de la jauge suit et le chat réagit.

import { initPorte } from "../commun/porte.js";

// Les humeurs du chat, de la plus basse à la plus haute.
// jusqua : pourcentage maximal pour cette humeur
// gif : fichier dans le dossier chats/ (s'il manque, le chat dessiné en code s'affiche)
const HUMEURS = [
  { etat: "fache", jusqua: 39, gif: "chats/fache.gif", texte: "Ouch… ça fait mal." },
  { etat: "pleure", jusqua: 60, gif: "chats/pleure.gif", texte: "La moitié? Sérieux?" },
  { etat: "espoir", jusqua: 99, gif: "chats/espoir.gif", texte: "Tu y es presque…" },
  { etat: "ravi", jusqua: 100, gif: "chats/ravi.gif", texte: "Bonne réponse!" }
];
// Avant qu'elle touche au curseur
const DEPART = { etat: "question", gif: "chats/question.gif", texte: "Combien tu m'aimes?" };

// Couleurs des 6 secteurs de la jauge, du plus pâle au plus foncé
const ROSES = ["#f8d3de", "#f3b2c5", "#e98aa7", "#dc5f87", "#c33a69", "#a8194c"];

const svgNS = "http://www.w3.org/2000/svg";
const CX = 150, CY = 156, R_EXT = 146, R_INT = 76;

// Point sur le demi-cercle : 0 % à gauche, 100 % à droite
function point(r, t) {
  const a = Math.PI * (1 - t);
  return [CX + r * Math.cos(a), CY - r * Math.sin(a)];
}

function dessinerJauge() {
  const groupe = document.querySelector(".jauge__secteurs");
  ROSES.forEach((couleur, i) => {
    const t1 = i / ROSES.length, t2 = (i + 1) / ROSES.length;
    const [x1, y1] = point(R_EXT, t1), [x2, y2] = point(R_EXT, t2);
    const [x3, y3] = point(R_INT, t2), [x4, y4] = point(R_INT, t1);
    const p = document.createElementNS(svgNS, "path");
    p.setAttribute("d", `M${x1} ${y1}A${R_EXT} ${R_EXT} 0 0 1 ${x2} ${y2}L${x3} ${y3}A${R_INT} ${R_INT} 0 0 0 ${x4} ${y4}Z`);
    p.setAttribute("fill", couleur);
    groupe.append(p);
  });
  // Un petit coeur dans le premier et le dernier secteur
  for (const t of [0.07, 0.93]) {
    const [x, y] = point((R_EXT + R_INT) / 2, t);
    const c = document.createElementNS(svgNS, "path");
    c.setAttribute("class", "jauge__coeur");
    c.setAttribute("d", `M${x} ${y + 9}s-12-7-12-15c0-6 8-8 12-2c4-6 12-4 12 2c0 8-12 15-12 15z`);
    groupe.append(c);
  }
}

// Précharge les GIF : ceux qui existent remplacent le chat dessiné
const gifsOk = new Set();
function prechargerGifs() {
  for (const h of [DEPART, ...HUMEURS]) {
    const img = new Image();
    img.onload = () => {
      gifsOk.add(h.gif);
      if (humeurActuelle === h) afficherChat(h);
    };
    img.src = h.gif;
  }
}

let humeurActuelle = null;

function afficherChat(h) {
  const gif = document.querySelector(".chat__gif");
  const svg = document.querySelector(".chat__svg");
  svg.dataset.etat = h.etat;
  if (gifsOk.has(h.gif)) {
    if (!gif.src.endsWith(h.gif)) gif.src = h.gif;
    gif.hidden = false;
    svg.toggleAttribute("hidden", true);
  } else {
    gif.hidden = true;
    svg.toggleAttribute("hidden", false);
  }
}

function humeurDe(valeur) {
  return HUMEURS.find(h => valeur <= h.jusqua);
}

function mettreAJour(valeur, touche) {
  const h = touche ? humeurDe(valeur) : DEPART;
  document.querySelector("[data-pourcent]").textContent = valeur;
  document.querySelector(".jauge__aiguille").style.transform = `rotate(${valeur * 1.8}deg)`;
  const curseur = document.querySelector(".amour__curseur input");
  curseur.style.setProperty("--p", `${valeur}%`);
  curseur.setAttribute("aria-valuetext", `${valeur} %`);
  if (h !== humeurActuelle) {
    humeurActuelle = h;
    document.querySelector(".amour__question").textContent = h.texte;
    afficherChat(h);
  }
}

if (await initPorte()) {
  dessinerJauge();
  prechargerGifs();
  const curseur = document.querySelector(".amour__curseur input");
  curseur.value = 0;
  mettreAJour(0, false);
  curseur.addEventListener("input", () => mettreAJour(Number(curseur.value), true));
}

// Porte 8 (24 décembre) : un sapin de Noël style jeu vidéo, en 3D, avec des cadeaux à ouvrir.
// L'effet 3D du sapin vient d'une carte de profondeur (sapin-profondeur.webp : blanc = proche),
// comme le bouquet de la porte 3. Les cadeaux sont posés devant, à différentes profondeurs.
// Toucher la scène demande le gyroscope sur iPhone.

import { initPorte } from "../commun/porte.js";
import { reducedMotion } from "../../../../assets/js/core/motion.js";

// ------------------------------------------------------------------
// LES CADEAUX : c'est ici qu'on les change.
//
// couleur : rouge, vert, bleu, rose ou violet (images dans cadeaux/)
// x : position de gauche à droite sous le sapin, en % (50 = milieu)
// y : où le cadeau touche le sol, en % de haut en bas (plus grand = plus devant)
// taille : largeur du cadeau, en % de la scène
// titre, texte : ce qui est écrit sur la carte quand on l'ouvre
// photo : image du vrai cadeau (ex. "cadeaux/photos/collier.webp"), vide = carte sans photo
//
// Pour une nouvelle couleur : ajouter cadeaux/<couleur>-boite.webp,
// <couleur>-couvercle.webp et <couleur>-ouverte.webp.
// ------------------------------------------------------------------
const CADEAUX = [
  { couleur: "bleu", x: 15, y: 90, taille: 19, titre: "Gifts v2", texte: "", photo: "cadeaux/photos/gifts-v2.webp" },
  { couleur: "rose", x: 85, y: 89, taille: 18, titre: "Sculpd", texte: "", photo: "cadeaux/photos/sculpd.webp" },
  { couleur: "rouge", x: 31, y: 97, taille: 26, titre: "Christmas soc", texte: "", photo: "cadeaux/photos/bas.png" },
  { couleur: "vert", x: 70, y: 98, taille: 24, titre: "Heart QR code", texte: "", photo: "cadeaux/photos/qr-coeur-liste.png" },
  { couleur: "violet", x: 50, y: 100, taille: 17, titre: "Mini calendrier de l'avent", texte: "", photo: "cadeaux/photos/mini-calendrier.webp" }
];

// Lumières de la guirlande (en % de l'image du sapin), pour les faire scintiller
const LUMIERES = [[62.4,20.5],[34.7,21.6],[56.2,23.6],[37.7,25.8],[46.5,26.2],[56.9,29.0],[59.3,31.7],[74.0,34.0],[35.8,34.0],[45.5,36.6],[66.4,37.9],[56.1,38.0],[20.6,44.4],[29.5,44.7],[61.0,44.9],[67.4,44.9],[32.7,45.2],[51.6,48.3],[25.4,48.7],[41.8,49.6],[85.3,57.8],[33.6,58.5],[40.1,58.7],[43.3,59.2],[67.5,61.3],[77.3,61.7],[48.1,62.0],[57.6,63.3],[7.9,70.1],[50.9,73.2],[40.7,75.4],[29.4,75.7]];

const scene = document.querySelector(".scene");
const monde = document.querySelector(".monde");
const sapin = document.querySelector(".sapin");
const canevas = document.querySelector(".relief");
const hasard = (a, b) => a + Math.random() * (b - a);
const image = (couleur, quoi) => `cadeaux/${couleur}-${quoi}.webp`;
const pos = { x: 0, y: 0 };
let relief = null;

// Proportions du monde (largeur / hauteur) : le sapin en haut, les cadeaux en bas
const RATIO = 0.8;

// Le monde prend la plus grande taille possible dans la scène, sans être déformé
new ResizeObserver(() => {
  const l = Math.min(scene.clientWidth, scene.clientHeight * RATIO);
  monde.style.setProperty("--l", `${Math.round(l)}px`);
  monde.style.setProperty("--h", `${Math.round(l / RATIO)}px`);
  const dpr = Math.min(devicePixelRatio || 1, 2);
  canevas.width = Math.round(sapin.clientWidth * dpr);
  canevas.height = Math.round(sapin.clientHeight * dpr);
  if (relief) relief.dessiner(pos.x, pos.y);
}).observe(scene);

// ---------- Les cadeaux sous le sapin
function placerCadeaux() {
  const zone = document.querySelector(".cadeaux");
  // Ceux du fond d'abord, pour que ceux de devant passent par-dessus
  const ordre = CADEAUX.map((c, i) => i).sort((a, b) => CADEAUX[a].y - CADEAUX[b].y);
  for (const i of ordre) {
    const c = CADEAUX[i];
    const b = document.createElement("button");
    b.type = "button";
    b.className = "cadeau";
    b.setAttribute("aria-label", `Ouvrir le cadeau : ${c.titre}`);
    b.style.cssText = `--x:${c.x}%;--y:${c.y}%;--t:${c.taille}%;--z:${Math.round((c.y - 80) * 3)}px;--delai:${hasard(0, 5).toFixed(1)}s`;
    const img = document.createElement("img");
    img.alt = "";
    img.draggable = false;
    b.append(img);
    img.src = image(c.couleur, "boite");
    b.addEventListener("click", () => ouvrir(i));
    zone.append(b);
    // On précharge l'image de la boîte ouverte et du couvercle
    new Image().src = image(c.couleur, "ouverte");
    new Image().src = image(c.couleur, "couvercle");
  }
}

// ---------- Ouvrir un cadeau
const ouverture = document.querySelector(".ouverture");
const grand = ouverture.querySelector(".grand");
const carteImage = ouverture.querySelector(".carte__image");
let minuteurs = [];
let dernierFocus = null;

function ouvrir(i) {
  const c = CADEAUX[i];
  dernierFocus = document.activeElement;
  grand.querySelector(".g-boite").src = image(c.couleur, "boite");
  grand.querySelector(".g-ouverte").src = image(c.couleur, "ouverte");
  grand.querySelector(".g-couvercle").src = image(c.couleur, "couvercle");
  ouverture.querySelector("h2").textContent = c.titre;
  ouverture.querySelector(".carte__texte").textContent = c.texte;
  carteImage.replaceChildren();
  if (c.photo) {
    const img = document.createElement("img");
    img.src = c.photo;
    img.alt = c.titre;
    carteImage.append(img);
  } else {
    const vide = document.createElement("span");
    vide.className = "carte__vide";
    vide.textContent = "Ton cadeau t'attend ici";
    carteImage.append(vide);
  }

  // Étincelles
  const etincelles = grand.querySelector(".etincelles");
  etincelles.replaceChildren();
  for (let k = 0; k < 18; k++) {
    const e = document.createElement("i");
    const angle = hasard(-Math.PI * .95, -Math.PI * .05);
    const dist = hasard(90, 190);
    e.style.cssText = `--dx:${(Math.cos(angle) * dist).toFixed(0)}px;--dy:${(Math.sin(angle) * dist).toFixed(0)}px;--delai:${hasard(0, .25).toFixed(2)}s`;
    etincelles.append(e);
  }

  ouverture.className = "ouverture";
  ouverture.hidden = false;
  // Rejoue l'animation d'arrivée
  grand.style.animation = "none";
  void grand.offsetWidth;
  grand.style.animation = "";

  const etapes = reducedMotion
    ? [[0, "ouvert"], [0, "montre"]]
    : [[550, "secoue"], [1250, "ouvert"], [1900, "montre"]];
  for (const [t, classe] of etapes) {
    minuteurs.push(setTimeout(() => {
      ouverture.classList.add(classe);
      if (classe === "montre") ouverture.querySelector("[data-retour]").focus({ preventScroll: true });
    }, t));
  }
}

function fermerCadeau() {
  minuteurs.forEach(clearTimeout);
  minuteurs = [];
  ouverture.hidden = true;
  ouverture.className = "ouverture";
  if (dernierFocus) dernierFocus.focus({ preventScroll: true });
}
ouverture.querySelector("[data-retour]").addEventListener("click", fermerCadeau);
ouverture.querySelector(".voile").addEventListener("click", () => {
  if (ouverture.classList.contains("montre")) fermerCadeau();
});
// Échap ferme le cadeau d'abord, pas la porte
addEventListener("keydown", e => {
  if (e.key === "Escape" && !ouverture.hidden) {
    e.stopImmediatePropagation();
    fermerCadeau();
  }
}, true);

// ---------- Sapin en relief avec WebGL
const SOMMETS = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = vec2(a_pos.x + 1.0, 1.0 - a_pos.y) * 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}`;
const PIXELS = `
precision mediump float;
uniform sampler2D u_photo;
uniform sampler2D u_prof;
uniform vec2 u_penche;
varying vec2 v_uv;
void main() {
  // Quelques passes pour suivre la profondeur là où le pixel arrive
  vec2 decal = vec2(0.0);
  for (int i = 0; i < 4; i++) {
    float d = texture2D(u_prof, v_uv - decal).r;
    decal = u_penche * (d - 0.55) * vec2(0.06, 0.035);
  }
  vec2 uv = v_uv - decal;
  if (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) {
    gl_FragColor = vec4(0.0);
  } else {
    gl_FragColor = texture2D(u_photo, uv);
  }
}`;

function chargerImage(src) {
  return new Promise((ok, non) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = non;
    img.src = src;
  });
}

async function preparerRelief() {
  const gl = canevas.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false });
  if (!gl) return null;
  const [photo, prof] = await Promise.all([chargerImage("sapin.webp"), chargerImage("sapin-profondeur.webp")]);
  const shader = (type, code) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, code);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  const prog = gl.createProgram();
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, SOMMETS));
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, PIXELS));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog);

  const tampon = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, tampon);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(prog, "a_pos");
  gl.enableVertexAttribArray(a);
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);

  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  const texture = (img, unite) => {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unite);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
  };
  texture(photo, 0);
  texture(prof, 1);
  gl.uniform1i(gl.getUniformLocation(prog, "u_photo"), 0);
  gl.uniform1i(gl.getUniformLocation(prog, "u_prof"), 1);
  const penche = gl.getUniformLocation(prog, "u_penche");

  return {
    dessiner(x, y) {
      gl.viewport(0, 0, canevas.width, canevas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(penche, x, y);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
  };
}

// ---------- Décor : lumières qui scintillent, neige qui tombe
function allumerLumieres() {
  const zone = document.querySelector(".lumieres");
  for (const [x, y] of LUMIERES) {
    const l = document.createElement("i");
    l.style.cssText = `--x:${x}%;--y:${y}%;--duree:${hasard(1.6, 3.4).toFixed(1)}s;--delai:${hasard(-3, 0).toFixed(1)}s`;
    zone.append(l);
  }
}

function faireNeiger() {
  const petit = innerWidth < 700;
  const couches = [
    [".neige--fond", petit ? 30 : 50, 3, 7, 0, .6, .5, .9],
    [".neige--avant", petit ? 6 : 10, 12, 22, 2, 4, .4, .7]
  ];
  for (const [sel, n, tMin, tMax, fMin, fMax, oMin, oMax] of couches) {
    const zone = document.querySelector(sel);
    for (let i = 0; i < n; i++) {
      const f = document.createElement("i");
      f.className = "flocon";
      f.style.cssText = `--x:${hasard(-5, 100)}%;--t:${hasard(tMin, tMax).toFixed(1)}px;--flou:${hasard(fMin, fMax).toFixed(1)}px;`
        + `--o:${hasard(oMin, oMax).toFixed(2)};--duree:${hasard(10, 20)}s;--delai:${hasard(-20, 0)}s;--dx:${hasard(-80, 80)}px`;
      zone.append(f);
    }
  }
}

// ---------- Effet 3D : téléphone qui penche, doigt qui glisse ou souris.
// Sans rien de tout ça, la scène tourne toute seule très doucement.
const cible = { x: 0, y: 0 };
let derniereAction = -1e9;
let doigt = false;
let gyroOk = false;
let repere = null;
const borne = v => Math.max(-1, Math.min(1, v));

function viser(x, y) {
  cible.x = borne(x);
  cible.y = borne(y);
  derniereAction = performance.now();
}

addEventListener("pointermove", e => {
  if (!ouverture.hidden) return;
  if (e.pointerType === "mouse" || doigt) {
    viser((e.clientX / innerWidth - .5) * 2, (e.clientY / innerHeight - .5) * 2);
  }
});
monde.addEventListener("pointerdown", e => {
  if (e.pointerType !== "mouse") doigt = true;
  demanderGyro();
});
addEventListener("pointerup", () => { doigt = false; });
addEventListener("pointercancel", () => { doigt = false; });

function surInclinaison(e) {
  if (e.beta == null) return;
  if (!repere) repere = { b: e.beta, g: e.gamma };
  gyroOk = true;
  viser((e.gamma - repere.g) / 25, (e.beta - repere.b) / 25);
}
// Sur iPhone, il faut demander la permission après un toucher
async function demanderGyro() {
  if (gyroOk || typeof DeviceOrientationEvent === "undefined") return;
  try {
    if (typeof DeviceOrientationEvent.requestPermission === "function") {
      if (await DeviceOrientationEvent.requestPermission() !== "granted") return;
    }
    addEventListener("deviceorientation", surInclinaison);
  } catch {
    // Pas de gyroscope : le doigt et le mouvement automatique suffisent
  }
}
if (typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission !== "function") {
  addEventListener("deviceorientation", surInclinaison);
}

function boucle(t) {
  // Mouvement automatique quand personne ne touche à rien depuis 2,5 s
  if (!gyroOk && !doigt && t - derniereAction > 2500) {
    cible.x = Math.sin(t / 2300) * .55;
    cible.y = Math.sin(t / 3100) * .3;
  }
  pos.x += (cible.x - pos.x) * .07;
  pos.y += (cible.y - pos.y) * .07;
  monde.style.setProperty("--px", pos.x.toFixed(3));
  monde.style.setProperty("--py", pos.y.toFixed(3));
  if (relief) relief.dessiner(pos.x, pos.y);
  requestAnimationFrame(boucle);
}

if (await initPorte()) {
  // Le bouton dit toujours « Fermer », même quand la page est ouverte seule
  document.querySelector("[data-fermer]").textContent = "Fermer";
  placerCadeaux();
  if (reducedMotion) document.body.classList.add("calme");
  else {
    allumerLumieres();
    faireNeiger();
  }
  try {
    relief = await preparerRelief();
    if (relief) {
      relief.dessiner(0, 0);
      document.body.classList.add("en-relief");
    }
  } catch (err) {
    console.warn("Relief indisponible, image simple :", err);
  }
  if (!reducedMotion) requestAnimationFrame(boucle);
}

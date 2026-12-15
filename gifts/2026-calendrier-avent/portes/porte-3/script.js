// Porte 3 (19 décembre) : un vrai bouquet de roses rouges qui flotte, en 3D.
// L'effet 3D vient d'une carte de profondeur (profondeur.webp : blanc = proche) :
// WebGL déplace chaque pixel selon sa profondeur, en douceur, donc sans trou ni bord.
// Toucher le bouquet demande le gyroscope sur iPhone.

import { initPorte } from "../commun/porte.js";
import { reducedMotion } from "../../../../assets/js/core/motion.js";

const scene = document.querySelector(".scene");
const bouquet = document.querySelector(".bouquet");
const hasard = (a, b) => a + Math.random() * (b - a);
const pos = { x: 0, y: 0 };
const canevas = document.querySelector(".relief");
let relief = null;

// Proportions de la photo (largeur / hauteur)
const RATIO = 744 / 901;

// Le bouquet prend la plus grande taille possible dans la scène, sans être déformé
new ResizeObserver(() => {
  const l = Math.min(scene.clientWidth, scene.clientHeight * RATIO);
  bouquet.style.setProperty("--l", `${Math.round(l)}px`);
  bouquet.style.setProperty("--h", `${Math.round(l / RATIO)}px`);
  const dpr = Math.min(devicePixelRatio || 1, 2);
  canevas.width = Math.round(l * dpr);
  canevas.height = Math.round(l / RATIO * dpr);
  if (relief) relief.dessiner(pos.x, pos.y);
}).observe(scene);

// Photo en relief avec WebGL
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
    decal = u_penche * (d - 0.55) * 0.05;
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
  const [photo, prof] = await Promise.all([chargerImage("bouquet.webp"), chargerImage("profondeur.webp")]);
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

// Pétales qui flottent : petits derrière, gros et flous devant
function remplirPluie() {
  const petit = innerWidth < 700;
  const couches = [
    [".pluie--fond", petit ? 14 : 24, 10, 20, 0, 1.2],
    [".pluie--avant", petit ? 4 : 7, 26, 44, 2, 5]
  ];
  for (const [sel, n, tMin, tMax, fMin, fMax] of couches) {
    const zone = document.querySelector(sel);
    for (let i = 0; i < n; i++) {
      const p = document.createElement("i");
      p.className = "petale-vol";
      p.style.cssText = `--x:${hasard(-5, 100)}%;--t:${hasard(tMin, tMax)}px;--flou:${hasard(fMin, fMax).toFixed(1)}px;`
        + `--duree:${hasard(11, 22)}s;--delai:${hasard(-22, 2)}s;--dx:${hasard(-160, 160)}px;--rot:${hasard(-420, 420)}deg`;
      zone.append(p);
    }
  }
}

// Sur iPhone, le gyroscope ne marche qu'après un toucher
bouquet.addEventListener("click", () => demanderGyro());

// Effet 3D : on suit le téléphone qui penche, le doigt qui glisse ou la souris.
// Sans rien de tout ça, le bouquet tourne tout seul très doucement.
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
  if (e.pointerType === "mouse" || doigt) {
    viser((e.clientX / innerWidth - .5) * 2, (e.clientY / innerHeight - .5) * 2);
  }
});
bouquet.addEventListener("pointerdown", e => { if (e.pointerType !== "mouse") doigt = true; });
addEventListener("pointerup", () => { doigt = false; });
addEventListener("pointercancel", () => { doigt = false; });

// Inclinaison du téléphone, mesurée à partir de la position du début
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
    cible.y = Math.sin(t / 3100) * .35;
  }
  pos.x += (cible.x - pos.x) * .07;
  pos.y += (cible.y - pos.y) * .07;
  bouquet.style.setProperty("--px", pos.x.toFixed(3));
  bouquet.style.setProperty("--py", pos.y.toFixed(3));
  if (relief) relief.dessiner(pos.x, pos.y);
  requestAnimationFrame(boucle);
}

if (await initPorte()) {
  if (reducedMotion) document.body.classList.add("calme");
  else remplirPluie();
  try {
    relief = await preparerRelief();
    if (relief) {
      relief.dessiner(0, 0);
      document.body.classList.add("en-relief");
    }
  } catch (err) {
    console.warn("Relief indisponible, photo simple :", err);
  }
  if (!reducedMotion) requestAnimationFrame(boucle);
}

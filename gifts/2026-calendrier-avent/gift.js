// Mini calendrier de l'Avent : portes verrouillées par date.
// Chaque porte ouvre sa propre page (portes/porte-N/) en plein écran par-dessus le calendrier.

import { initPreview, stateOf, formatDate, countdown } from "../../assets/js/core/lock.js";
import { reducedMotion, toast, shake, hearts } from "../../assets/js/core/motion.js";
import { UI } from "../../assets/js/core/icons.js";
import { pinToScreen } from "../../assets/js/core/embed.js";
import { DOORS, unlockOf } from "./portes.js";

await initPreview();

if (window.self !== window.top) document.body.classList.add("in-viewer");

const $ = s => document.querySelector(s);

// Toutes les portes ont la même allure : seul le cadenas disparaît quand elles se débloquent
function render() {
  $("#doors").innerHTML = DOORS.map((d, i) => {
    const locked = stateOf(unlockOf(d)) === "locked";
    const label = `Porte du ${d.day} décembre${locked ? ", verrouillée" : ""}`;
    const area = d.w * d.h;
    const size = area >= 8 ? "is-big" : d.w === 1 ? "is-small" : "";
    return `<li class="${size}" style="grid-column:${d.x} / span ${d.w};grid-row:${d.y} / span ${d.h}">
      <button type="button" class="door${locked ? " is-locked" : ""}" data-i="${i}" aria-label="${label}" style="--door:${d.color}">
        <span class="door__inside"></span>
        <span class="door__leaf"><span class="door__num">${d.day}</span>${locked ? `<span class="door__lock">${UI.lock}</span>` : ""}</span>
      </button>
    </li>`;
  }).join("");
}

// Prochaine porte à venir
function tickNext() {
  const next = DOORS.filter(d => stateOf(unlockOf(d)) === "locked").sort((a, b) => a.day - b.day)[0];
  const el = $("#next");
  if (!el) return; // le texte « Prochaine porte » a été retiré de la page
  if (!next) {
    el.textContent = "Toutes les portes sont ouvertes. Joyeux Noël!";
    return;
  }
  const c = countdown(unlockOf(next));
  const parts = c.days ? `${c.days} j ${c.hours} h` : `${c.hours} h ${String(c.minutes).padStart(2, "0")} min`;
  el.textContent = `Prochaine porte : le ${formatDate(unlockOf(next))} (dans ${parts})`;
}

// Ouvrir une porte : le battant pivote, puis la page de la porte s'affiche
$("#doors").addEventListener("click", e => {
  const btn = e.target.closest(".door");
  if (!btn || btn.classList.contains("is-opening")) return;
  const d = DOORS[btn.dataset.i];
  if (btn.classList.contains("is-locked")) {
    toast(`Patience! Cette porte s'ouvre le ${formatDate(unlockOf(d))}.`);
    shake(btn);
    return;
  }
  btn.classList.add("is-opening");
  const r = btn.getBoundingClientRect();
  hearts(r.left + r.width / 2, r.top + r.height / 2, 12);
  setTimeout(() => openDoor(d, btn), reducedMotion ? 0 : 750);
});

// La fenêtre plein écran qui affiche la page d'une porte
const box = $("#surprise");
const frame = $("#s-frame");
let lastDoor = null;
let unpin = null;

function openDoor(d, btn) {
  lastDoor = btn;
  frame.title = `Porte du ${d.day} décembre`;
  frame.addEventListener("load", () => frame.contentWindow?.focus(), { once: true });
  frame.src = `portes/${d.dossier}/`;
  unpin?.();
  unpin = pinToScreen();
  box.hidden = false;
}

function closeDoor() {
  if (box.hidden) return;
  box.hidden = true;
  frame.src = "about:blank";
  unpin?.();
  unpin = null;
  // Le battant se referme d'un coup, sans animation : sinon on voit le fond pâle
  // de la porte pendant qu'il revient, ce qui fait un flash blanc
  if (lastDoor) {
    const leaf = lastDoor.querySelector(".door__leaf");
    leaf.style.transition = "none";
    lastDoor.classList.remove("is-opening");
    leaf.offsetWidth; // applique la position fermée tout de suite
    leaf.style.transition = "";
  }
  lastDoor?.focus({ preventScroll: true });
}

// La page de la porte demande à se fermer (bouton Fermer ou touche Échap)
addEventListener("message", e => {
  if (e.origin === location.origin && e.data?.type === "fermer-porte") closeDoor();
});
addEventListener("keydown", e => { if (e.key === "Escape") closeDoor(); });

render();
tickNext();
setInterval(tickNext, 30000);
// Si une porte se débloque pendant que la page est ouverte
let last = DOORS.map(d => stateOf(unlockOf(d))).join();
setInterval(() => {
  const now = DOORS.map(d => stateOf(unlockOf(d))).join();
  if (now !== last) { last = now; render(); }
}, 30000);

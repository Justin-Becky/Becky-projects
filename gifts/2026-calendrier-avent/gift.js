// Mini calendrier de l'Avent : portes verrouillées par date, surprises derrière

import { initPreview, stateOf, formatDate, countdown } from "../../assets/js/core/lock.js";
import { reducedMotion, toast, shake, hearts } from "../../assets/js/core/motion.js";
import { UI } from "../../assets/js/core/icons.js";
import { pinToScreen } from "../../assets/js/core/embed.js";
import { DOORS, OPEN_HOUR, MONTH } from "./doors.js";

await initPreview();

if (window.self !== window.top) document.body.classList.add("in-viewer");

const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const unlockOf = d => `${MONTH}-${String(d.day).padStart(2, "0")}T${OPEN_HOUR}`;

// Portes déjà ouvertes, gardées sur l'appareil
const STORE = "becky-avent-2026";
let opened;
try { opened = new Set(JSON.parse(localStorage.getItem(STORE) || "[]")); } catch { opened = new Set(); }
const save = () => { try { localStorage.setItem(STORE, JSON.stringify([...opened])); } catch { /* rien */ } };

// Petites icônes de l'intérieur des portes
const INSIDE = {
  fleur: '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="#ff8fab"><ellipse cx="50" cy="28" rx="11" ry="16"/><ellipse cx="50" cy="28" rx="11" ry="16" transform="rotate(72 50 46)"/><ellipse cx="50" cy="28" rx="11" ry="16" transform="rotate(144 50 46)"/><ellipse cx="50" cy="28" rx="11" ry="16" transform="rotate(216 50 46)"/><ellipse cx="50" cy="28" rx="11" ry="16" transform="rotate(288 50 46)"/></g><circle cx="50" cy="46" r="8" fill="#ffd6a5"/><path d="M50 62v28" stroke="#7fc8a0" stroke-width="5" stroke-linecap="round"/></svg>',
  mot: '<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="14" y="26" width="72" height="50" rx="8" fill="#cdb4db"/><path d="M16 30l34 26 34-26" fill="none" stroke="#fff" stroke-width="5"/><path d="M50 70c-8-6-12-10-9-14 2-3 6-2 9 1 3-3 7-4 9-1 3 4-1 8-9 14z" fill="#ff8fab"/></svg>',
  coupon: '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M12 30h76v14a6 6 0 0 0 0 12v14H12V56a6 6 0 0 0 0-12z" fill="#ffc8dd"/><path d="M62 32v36" stroke="#fff" stroke-width="3" stroke-dasharray="4 4"/><path d="M36 58c-8-6-12-10-9-14 2-3 6-2 9 1 3-3 7-4 9-1 3 4-1 8-9 14z" fill="#ff8fab"/></svg>',
  photo: '<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="18" y="20" width="64" height="66" rx="4" fill="#fff" stroke="#e8cfdc" stroke-width="2"/><rect x="24" y="26" width="52" height="44" fill="#bde0fe"/><circle cx="62" cy="38" r="6" fill="#ffd6a5"/><path d="M24 70l16-18 12 12 8-8 16 14z" fill="#c1f0dc"/></svg>'
};

function render() {
  $("#doors").innerHTML = DOORS.map((d, i) => {
    const st = stateOf(unlockOf(d));
    const locked = st === "locked";
    const isOpen = !locked && opened.has(d.day);
    const cls = locked ? "is-locked" : isOpen ? "is-open" : "is-ready";
    const label = locked
      ? `Porte du ${d.day} décembre, verrouillée`
      : `Porte du ${d.day} décembre${isOpen ? ", déjà ouverte" : ", à ouvrir"}`;
    const area = d.w * d.h;
    const size = area >= 8 ? "is-big" : d.w === 1 ? "is-small" : "";
    return `<li class="${size}" style="grid-column:${d.x} / span ${d.w};grid-row:${d.y} / span ${d.h}">
      <button type="button" class="door ${cls}" data-i="${i}" aria-label="${label}" style="--door:${d.color};--wig:${(i * 0.37) % 3}s">
        <span class="door__inside">${locked ? "" : INSIDE[d.surprise.type] || INSIDE.mot}<span>${isOpen ? "Revoir" : ""}</span></span>
        <span class="door__leaf"><span class="door__num">${d.day}</span>${locked ? `<span class="door__lock">${UI.lock}</span>` : ""}</span>
      </button>
    </li>`;
  }).join("");
}

// Prochaine porte à venir
function tickNext() {
  const next = DOORS.filter(d => stateOf(unlockOf(d)) === "locked").sort((a, b) => a.day - b.day)[0];
  const el = $("#next");
  if (!next) {
    el.textContent = "Toutes les portes sont ouvertes. Joyeux Noël!";
    return;
  }
  const c = countdown(unlockOf(next));
  const parts = c.days ? `${c.days} j ${c.hours} h` : `${c.hours} h ${String(c.minutes).padStart(2, "0")} min`;
  el.textContent = `Prochaine porte : le ${formatDate(unlockOf(next))} (dans ${parts})`;
}

// Ouvrir une porte
$("#doors").addEventListener("click", e => {
  const btn = e.target.closest(".door");
  if (!btn) return;
  const d = DOORS[btn.dataset.i];
  if (btn.classList.contains("is-locked")) {
    toast(`Naughty! La porte du ${d.day} décembre est encore barrée.`, 3000);
    shake(btn);
    return;
  }
  if (btn.classList.contains("is-ready")) {
    opened.add(d.day);
    save();
    btn.classList.remove("is-ready");
    btn.classList.add("is-open");
    btn.querySelector(".door__inside span").textContent = "Revoir";
    const r = btn.getBoundingClientRect();
    hearts(r.left + r.width / 2, r.top + r.height / 2, 12);
    setTimeout(() => openSurprise(d), reducedMotion ? 0 : 750);
    return;
  }
  openSurprise(d);
});

// La fenêtre de surprise
const box = $("#surprise");
let stopFlower = null;
let lastFocus = null;
let unpin = null;

async function openSurprise(d) {
  const s = d.surprise;
  lastFocus = document.activeElement;
  $("#s-day").textContent = `Porte du ${d.day} décembre`;
  $("#s-title").textContent = s.title || "";
  $("#s-text").textContent = s.text || "";
  box.classList.toggle("is-card", s.type !== "fleur");
  unpin?.();
  unpin = pinToScreen();
  box.hidden = false;
  $("#s-close").focus();

  if (s.type === "fleur") {
    const { showFlower, STYLES, DAY } = await import("../../assets/js/core/flowers.js");
    const S = STYLES[s.style] || STYLES.bloom;
    box.style.setProperty("--sbg", S.bg);
    box.style.setProperty("--sink", S.ink);
    box.style.setProperty("--scap", S.ink === DAY ? "#fff8fbee" : "#0e0a16ee");
    $("#s-gl").style.display = "block";
    try {
      stopFlower = showFlower($("#s-gl"), $("#s-ascii"), s.style, { reduced: reducedMotion });
    } catch (err) {
      console.warn("Fleur 3D indisponible :", err);
    }
    return;
  }

  box.style.setProperty("--sbg", "linear-gradient(170deg,#e3f8ee,#fde4ef)");
  box.style.setProperty("--sink", "var(--c-ink)");
  box.style.setProperty("--scap", "#fff8fbee");
  $("#s-gl").style.display = "none";
  $("#s-ascii").style.display = "none";
  const card = $("#s-card");
  if (s.type === "coupon") {
    $("#s-title").textContent = "Un petit bon pour toi";
    card.innerHTML = `<div class="coupon"><small>Bon valable une fois</small><b>${esc(s.title)}</b><span>Signé : Ju</span></div>`;
  } else if (s.type === "photo") {
    card.innerHTML = `<figure class="polaroid" style="margin:0">${s.src ? `<img src="${esc(s.src)}" alt="${esc(s.title || "")}">` : `<div class="ph">Ta photo ici</div>`}</figure>`;
  } else {
    card.innerHTML = `<div class="note">${esc(s.text)}</div>`;
    $("#s-text").textContent = "";
  }
}

function closeSurprise() {
  if (box.hidden) return;
  stopFlower?.();
  stopFlower = null;
  box.hidden = true;
  $("#s-card").innerHTML = "";
  unpin?.();
  unpin = null;
  lastFocus?.focus({ preventScroll: true });
}

$("#s-close").addEventListener("click", closeSurprise);
addEventListener("keydown", e => { if (e.key === "Escape") closeSurprise(); });

render();
tickNext();
setInterval(tickNext, 30000);
// Si une porte se débloque pendant que la page est ouverte
let last = DOORS.map(d => stateOf(unlockOf(d))).join();
setInterval(() => {
  const now = DOORS.map(d => stateOf(unlockOf(d))).join();
  if (now !== last) { last = now; render(); }
}, 30000);

// Construit les cartes de cadeaux à partir de data/gifts.js

import { ICONS, UI } from "./icons.js";
import { stateOf, formatDate } from "./lock.js";
import { tilt, watchReveals, hearts } from "./motion.js";

const LIKES = "becky-coeurs";
let likes;
try { likes = new Set(JSON.parse(localStorage.getItem(LIKES) || "[]")); } catch { likes = new Set(); }

const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// Pastille « Version 1 », « Version 2 »... selon le champ version du cadeau
export function versionChip(gift) {
  const n = /^v(\d+)$/.exec(gift.version || "")?.[1];
  return n ? `<span class="chip chip--v${n}">Version ${n}</span>` : "";
}

export function cardHTML(gift, { label = "", tint = "", showLike = true } = {}) {
  const state = stateOf(gift.unlockAt);
  const locked = state === "locked";
  const soon = !locked && !gift.href;
  const [c1, c2] = gift.colors || [];
  const cover = gift.cover
    ? `<img src="${esc(gift.cover)}" alt="" loading="lazy" decoding="async" onerror="this.remove()">`
    : "";
  const chips = [
    label && `<span class="chip chip--occ"${tint ? ` style="background:${tint}"` : ""}>${esc(label)}</span>`,
    state === "new" && `<span class="chip chip--new">Nouveau</span>`,
    soon && `<span class="chip chip--soon">En préparation</span>`,
    versionChip(gift)
  ].filter(Boolean).join("");
  const liked = likes.has(gift.id);
  return `
  <article class="card reveal${locked ? " is-locked" : ""}" data-gift="${esc(gift.id)}" style="--c1:${c1};--c2:${c2}">
    <button class="card__open" type="button" aria-label="${esc(gift.title)}${locked ? ", verrouillé" : ""}">
      <div class="card__cover">
        <span class="card__icon">${ICONS[gift.icon] || ICONS.box}</span>
        ${cover}
        ${locked ? `<div class="lock"><span>${UI.lock}${esc(formatDate(gift.unlockAt))}</span></div>` : ""}
      </div>
      <div class="card__body">
       <h3>${esc(locked && gift.lockedTitle ? gift.lockedTitle : gift.title)}</h3>
        <p>${esc(locked ? "Encore un peu de patience..." : gift.text)}</p>
        <div class="card__meta">${chips}</div>
      </div>
    </button>
    ${showLike && !locked ? `<button class="like" type="button" aria-pressed="${liked}" aria-label="J'aime ce cadeau">${UI.heart}</button>` : ""}
  </article>`;
}

export function enhanceCards(root) {
  root.querySelectorAll(".card").forEach(c => tilt(c));
  watchReveals(root);
}

// Coeurs « j'aime », gardés sur l'appareil
document.addEventListener("click", e => {
  const btn = e.target.closest(".like");
  if (!btn) return;
  const id = btn.closest(".card").dataset.gift;
  const on = !likes.has(id);
  on ? likes.add(id) : likes.delete(id);
  btn.setAttribute("aria-pressed", on);
  try { localStorage.setItem(LIKES, JSON.stringify([...likes])); } catch { /* stockage indisponible */ }
  if (on) {
    const r = btn.getBoundingClientRect();
    hearts(r.left + r.width / 2, r.top + r.height / 2, 8);
  }
});

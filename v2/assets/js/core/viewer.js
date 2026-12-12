// Visionneuse plein écran : ouvre un cadeau par-dessus l'accueil,
// avec une transition fluide depuis sa carte. Le bouton « retour »
// du téléphone la referme sans quitter la page.

import { UI } from "./icons.js";
import { transition } from "./motion.js";

let el, frame, titleEl, extLink, loading, lastCard, lastFocus;

function build() {
  el = document.createElement("div");
  el.className = "viewer";
  el.setAttribute("role", "dialog");
  el.setAttribute("aria-modal", "true");
  el.setAttribute("aria-labelledby", "viewer-title");
  el.innerHTML = `
    <div class="viewer__bar">
      <button class="viewer__btn" type="button" data-close>${UI.back}<span>Retour</span></button>
      <div class="viewer__title" id="viewer-title"></div>
      <a class="viewer__btn" data-ext target="_blank" rel="noopener" aria-label="Ouvrir dans un nouvel onglet">${UI.external}</a>
    </div>
    <div class="viewer__frame">
      <div class="viewer__loading"><div><i></i>Ton cadeau arrive...</div></div>
    </div>`;
  document.body.append(el);
  titleEl = el.querySelector(".viewer__title");
  extLink = el.querySelector("[data-ext]");
  loading = el.querySelector(".viewer__loading");
  el.querySelector("[data-close]").addEventListener("click", () => history.back());
  addEventListener("keydown", e => {
    if (e.key === "Escape" && el.classList.contains("is-open")) history.back();
  });
  addEventListener("popstate", () => {
    if (el.classList.contains("is-open")) close();
  });
}

export async function openGift(gift, card) {
  if (!el) build();
  lastCard = card;
  lastFocus = document.activeElement;
  const cover = card?.querySelector(".card__cover");
  if (cover) cover.style.viewTransitionName = "gift-open";

  await transition(() => {
    if (cover) cover.style.viewTransitionName = "";
    el.style.viewTransitionName = "gift-open";
    titleEl.textContent = gift.title;
    extLink.href = gift.href;
    loading.style.opacity = 1;
    frame?.remove();
    frame = document.createElement("iframe");
    frame.title = gift.title;
    frame.src = gift.href;
    frame.addEventListener("load", () => { loading.style.opacity = 0; }, { once: true });
    el.querySelector(".viewer__frame").prepend(frame);
    el.classList.add("is-open");
    document.documentElement.style.overflow = "hidden";
  });
  el.style.viewTransitionName = "";
  history.pushState({ viewer: gift.id }, "", `#cadeau-${gift.id}`);
  el.querySelector("[data-close]").focus();
}

async function close() {
  const cover = lastCard?.querySelector(".card__cover");
  el.style.viewTransitionName = "gift-open";
  await transition(() => {
    el.style.viewTransitionName = "";
    el.classList.remove("is-open");
    document.documentElement.style.overflow = "";
    if (cover) cover.style.viewTransitionName = "gift-open";
  });
  if (cover) cover.style.viewTransitionName = "";
  frame?.remove();
  frame = null;
  lastFocus?.focus({ preventScroll: true });
}

// Page d'accueil : assemble les modules partagés

import { YEARS, OCCASIONS, GIFTS, VERSION_1 } from "../../data/gifts.js";
import { initPreview, stateOf, formatDate } from "./core/lock.js";
import { cardHTML, enhanceCards, versionChip } from "./core/gifts.js";
import { reducedMotion, watchReveals, scrollProgress, toast, shake, hearts } from "./core/motion.js";
import { openGift } from "./core/viewer.js";
import { ICONS, UI } from "./core/icons.js";

const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ALL = [...GIFTS, VERSION_1];
const byId = id => ALL.find(g => g.id === id);

await initPreview();

// Ouvrir un cadeau (ou expliquer pourquoi il ne s'ouvre pas encore)
function tryOpen(gift, el) {
  const state = stateOf(gift.unlockAt);
  if (state === "locked") {
    toast(`« ${gift.lockedTitle || gift.title} » s'ouvre le ${formatDate(gift.unlockAt)}. Encore un peu de patience.`);
    shake(el);
    return;
  }
  if (!gift.href) {
    toast("Celui-là est encore en train d'être emballé. Reviens bientôt!");
    shake(el);
    return;
  }
  const r = el.getBoundingClientRect();
  hearts(r.left + r.width / 2, r.top + r.height / 3, 10);
  openGift(gift, el.closest(".card") || el);
}

// Les cadeaux, rangés par année. L'occasion s'affiche en petit sur chaque carte.
const occasionOf = g => OCCASIONS.find(o => o.id === g.occasion) || {};
const occasionRank = g => OCCASIONS.findIndex(o => o.id === g.occasion);

function renderYears() {
  const host = $("#occasions");
  host.innerHTML = YEARS.map(y => {
    const gifts = GIFTS.filter(g => occasionOf(g).year === y.year).sort((a, b) => occasionRank(a) - occasionRank(b));
    if (!gifts.length) return "";
    return `
    <section class="band occ" id="annee-${y.year}" aria-labelledby="t-${y.year}">
      <div class="wrap">
        <div class="occ__head reveal">
          <div>
            <h2 class="occ__title occ__year" id="t-${y.year}">${y.year}</h2>
          </div>
          <span class="occ__tag">${gifts.length} cadeau${gifts.length > 1 ? "x" : ""}</span>
        </div>
        <div class="grid">${gifts.map(g => cardHTML(g, { label: occasionOf(g).title, tint: occasionOf(g).tint })).join("")}</div>
      </div>
    </section>`;
  }).join("");
  enhanceCards(host);
}

// À la une : les cadeaux marqués featured, en haut de la page.
// Un cadeau ouvert et refait (pas l'ancien site) se joue directement ici, dans une iframe.
// Sinon (verrouillé, pas encore construit, Version 1), il s'affiche en grande carte.
const FEATURED = GIFTS.filter(g => g.featured);
const playable = g => stateOf(g.unlockAt) !== "locked" && g.href && !g.href.startsWith("legacy/");
let featuredSig = "";

function renderFeatured() {
  const section = $("#a-la-une");
  section.hidden = !FEATURED.length;
  // On ne recharge pas un cadeau en cours de jeu si rien n'a changé
  const sig = FEATURED.map(g => g.id + (playable(g) ? ":jeu" : ":" + stateOf(g.unlockAt))).join();
  if (sig === featuredSig) return;
  featuredSig = sig;
  $("#une-list").innerHTML = FEATURED.map(g => playable(g) ? embedHTML(g) : featureHTML(g)).join("");
  $("#une-list").querySelectorAll("iframe").forEach(autoHeight);
}

function embedHTML(g) {
  const sep = g.href.includes("?") ? "&" : "?";
  return `
    <div class="une__item">
      <div class="une__bar">
        <span class="eyebrow">À la une${g.featuredNote ? ` · ${esc(g.featuredNote)}` : ""}</span>
        <button type="button" class="btn btn--soft une__full" data-gift="${esc(g.id)}">${UI.external.replace("<svg", '<svg width="16" height="16"')} Plein écran</button>
      </div>
      <div class="une__frame">
        <iframe src="${esc(g.href + sep + "integre=1")}" title="${esc(g.title)}" loading="lazy" allow="fullscreen"></iframe>
      </div>
    </div>`;
}

function featureHTML(g) {
  const st = stateOf(g.unlockAt);
  const locked = st === "locked";
  const occ = occasionOf(g);
  const [c1, c2] = g.colors || [];
  const art = g.cover
    ? `<img src="${esc(g.cover)}" alt="" loading="lazy" decoding="async" onerror="this.remove()">`
    : "";
  return `
    <button type="button" class="feature reveal${locked ? " is-locked" : ""}" data-gift="${esc(g.id)}" style="--c1:${c1};--c2:${c2}">
      <div class="feature__art"><span class="feature__icon">${ICONS[g.icon] || ICONS.box}</span>${art}</div>
      <div class="feature__body">
        <span class="eyebrow">À la une${g.featuredNote ? ` · ${esc(g.featuredNote)}` : ""}</span>
        <h3>${esc(g.title)}</h3>
        <p>${esc(locked ? "Encore un peu de patience..." : g.text)}</p>
        <div class="card__meta">
          ${occ.title ? `<span class="chip chip--occ"${occ.tint ? ` style="background:${occ.tint}"` : ""}>${esc(occ.title)}</span>` : ""}
          ${st === "new" ? `<span class="chip chip--new">Nouveau</span>` : ""}
          ${versionChip(g)}
          ${locked ? `<span class="chip">${UI.lock.replace("<svg", '<svg width="12" height="12" style="display:inline;vertical-align:-1px"')} ${esc(formatDate(g.unlockAt))}</span>` : ""}
          ${!locked && !g.href ? `<span class="chip chip--soon">En préparation</span>` : ""}
        </div>
        ${!locked && g.href ? `<span class="btn feature__go">Ouvrir</span>` : ""}
      </div>
    </button>`;
}

// L'iframe prend la hauteur de la page du cadeau, comme si elle faisait partie de l'accueil
function autoHeight(frame) {
  frame.addEventListener("load", () => {
    let doc;
    try { doc = frame.contentDocument; } catch { return; }
    if (!doc) return;
    doc.documentElement.classList.add("is-embed");
    const fit = () => {
      if (frame.classList.contains("is-full")) return;
      frame.style.height = `${Math.ceil(doc.body.getBoundingClientRect().height)}px`;
    };
    new ResizeObserver(fit).observe(doc.body);
    fit();
  });
}

// Ce que les cadeaux intégrés peuvent demander à l'accueil (voir core/embed.js)
window.beckyEmbed = {
  toast,
  fullscreen(frame, on) {
    if (!frame) return;
    const holder = frame.parentElement;
    if (on) {
      holder.style.height = `${frame.offsetHeight}px`;
      frame.classList.add("is-full");
      document.documentElement.style.overflow = "hidden";
    } else {
      frame.classList.remove("is-full");
      document.documentElement.style.overflow = "";
      holder.style.height = "";
      frame.contentWindow?.dispatchEvent(new Event("resize"));
    }
  }
};

// Barre de navigation entre les occasions.
// Une pastille foncée glisse sous le lien de la section où l'on se trouve.
const NAV_LINKS = [
  ...(FEATURED.length ? [["a-la-une", "À la une"]] : []),
  ...YEARS.filter(y => GIFTS.some(g => occasionOf(g).year === y.year)).map(y => [`annee-${y.year}`, String(y.year)]),
  ["version-1", "Version 1"]
];
let navActive = null;
let navLockUntil = 0;

function renderNav() {
  const box = $("#topnav-links");
  box.innerHTML = `<span class="topnav__pill" aria-hidden="true"></span>` +
    NAV_LINKS.map(([id, t]) => `<a href="#${id}" data-to="${id}">${esc(t)}</a>`).join("");
  box.addEventListener("click", e => {
    const a = e.target.closest("a[data-to]");
    if (!a) return;
    // Pendant le défilement vers la section choisie, la pastille reste sur ce lien
    setNavActive(a.dataset.to);
    navLockUntil = performance.now() + 1200;
  });
  addEventListener("scrollend", () => { navLockUntil = 0; updateNav(); });
  addEventListener("resize", () => placePill(false));
}

function currentSection() {
  const line = innerHeight * 0.35;
  let current = null;
  for (const [id] of NAV_LINKS) {
    const el = document.getElementById(id);
    if (el && el.getBoundingClientRect().top <= line) current = id;
  }
  return current || NAV_LINKS[0][0];
}

function setNavActive(id) {
  if (id === navActive) return;
  navActive = id;
  $("#topnav-links").querySelectorAll("a[data-to]").forEach(a => {
    const on = a.dataset.to === id;
    a.classList.toggle("is-active", on);
    if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
  });
  placePill(true);
}

function placePill(animate) {
  const box = $("#topnav-links");
  const a = box.querySelector("a.is-active");
  const pill = box.querySelector(".topnav__pill");
  if (!a || !pill) return;
  if (!animate) pill.style.transition = "none";
  pill.style.width = `${a.offsetWidth}px`;
  pill.style.transform = `translateX(${a.offsetLeft}px)`;
  pill.style.opacity = 1;
  if (!animate) { pill.offsetWidth; pill.style.transition = ""; }
  // Garde le lien actif visible dans la barre, sans faire bouger la page
  const target = a.offsetLeft - (box.clientWidth - a.offsetWidth) / 2;
  box.scrollTo({ left: Math.max(0, target), behavior: animate && !reducedMotion ? "smooth" : "auto" });
}

function updateNav() {
  if (performance.now() < navLockUntil) return;
  setNavActive(currentSection());
}

// Hero : progression du défilement et boîte 3D
const hero = $(".hero");
const heroTitle = $("#hero-title");
let progress = 0;
function onScroll() {
  progress = scrollProgress(hero);
  heroTitle.style.setProperty("--p", progress.toFixed(3));
  $("#hero-hint").classList.toggle("is-off", progress > 0.03);
  $("#hero-reveal").classList.toggle("is-on", progress > 0.62);
  const navOn = hero.getBoundingClientRect().bottom < innerHeight * 0.6;
  const nav = $("#topnav");
  if (navOn !== nav.classList.contains("is-on")) {
    nav.classList.toggle("is-on", navOn);
    if (navOn) requestAnimationFrame(() => placePill(false));
  }
  if (navOn) updateNav();
}
renderNav();
addEventListener("scroll", onScroll, { passive: true });
addEventListener("resize", onScroll);
onScroll();

async function startHero() {
  const canvas = $("#gift-canvas");
  if (reducedMotion) { hero.classList.add("no-3d"); return; }
  try {
    const test = document.createElement("canvas");
    if (!(test.getContext("webgl2") || test.getContext("webgl"))) throw new Error("Pas de WebGL");
    const { mountGiftBox } = await import("./core/three-scene.js");
    const box = mountGiftBox(canvas, {
      getProgress: () => progress,
      onTap: () => { if (progress < 0.05) toast("Fais défiler pour l'ouvrir", 1800); }
    });
    canvas.classList.add("is-ready");
    // La 3D se met en pause quand on ne la voit plus
    new IntersectionObserver(([e]) => box.setActive(e.isIntersecting)).observe(hero);
    document.addEventListener("visibilitychange", () => box.setActive(!document.hidden));
  } catch (err) {
    console.warn("Boîte 3D indisponible :", err);
    hero.classList.add("no-3d");
  }
}

// Clics sur les cartes, la une et la Version 1
document.addEventListener("click", e => {
  if (e.target.closest(".like")) return;
  const v1 = e.target.closest("#open-v1, #open-v1-card");
  if (v1) { tryOpen(VERSION_1, v1); return; }
  const el = e.target.closest("[data-gift]");
  if (!el) return;
  const gift = byId(el.dataset.gift);
  if (gift) tryOpen(gift, el.querySelector(".card__open") ? el : el);
});

function renderAll() {
  renderFeatured();
  renderYears();
  watchReveals(document);
}

renderAll();
// Si un cadeau se débloque pendant que la page est ouverte, on redessine
let lastStates = ALL.map(g => stateOf(g.unlockAt)).join();
setInterval(() => {
  const s = ALL.map(g => stateOf(g.unlockAt)).join();
  if (s !== lastStates) { lastStates = s; renderAll(); }
}, 30000);
startHero();

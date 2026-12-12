// Mouvement partagé : apparitions au défilement, cartes qui se penchent,
// transitions fluides et petits messages.

import { hostToast } from "./embed.js";

export const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Apparition en fondu des éléments .reveal quand ils entrent dans l'écran
const io = new IntersectionObserver(entries => {
  for (const e of entries) {
    if (!e.isIntersecting) continue;
    e.target.classList.add("is-in");
    io.unobserve(e.target);
  }
}, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });

export function watchReveals(root = document) {
  root.querySelectorAll(".reveal:not(.is-in)").forEach((el, i) => {
    if (reducedMotion) { el.classList.add("is-in"); return; }
    // Petit décalage en cascade dans une même grille
    const siblings = el.parentElement ? [...el.parentElement.children].indexOf(el) : i;
    el.style.setProperty("--delay", `${Math.min(siblings, 6) * 70}ms`);
    io.observe(el);
  });
}

// Cartes qui se penchent en 3D sous le doigt ou la souris
export function tilt(el, strength = 10) {
  if (reducedMotion) return;
  el.addEventListener("pointermove", e => {
    if (e.pointerType === "touch") return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `rotateY(${x * strength}deg) rotateX(${-y * strength}deg) translateY(-6px)`;
  });
  el.addEventListener("pointerleave", () => { el.style.transform = ""; });
}

// Transition fluide entre deux états de la page (View Transitions si disponible)
export function transition(update) {
  if (reducedMotion || !document.startViewTransition) {
    update();
    return Promise.resolve();
  }
  return document.startViewTransition(update).finished;
}

export function toast(message, ms = 3000) {
  if (document.documentElement.classList.contains("is-embed") && hostToast(message, ms)) return;
  document.querySelectorAll(".toast").forEach(t => t.remove());
  const t = document.createElement("div");
  t.className = "toast";
  t.setAttribute("role", "status");
  t.textContent = message;
  document.body.append(t);
  setTimeout(() => t.remove(), ms);
}

export function shake(el) {
  if (reducedMotion || !el.animate) return;
  el.animate(
    [{ translate: "0" }, { translate: "-7px" }, { translate: "7px" }, { translate: "-4px" }, { translate: "0" }],
    { duration: 380, easing: "ease-in-out" }
  );
}

// Progression (0 à 1) du défilement à travers un élément plus haut que l'écran
export function scrollProgress(el) {
  const r = el.getBoundingClientRect();
  const span = r.height - innerHeight;
  return span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
}

// Confettis de cœurs en CSS, pour les petites célébrations
export function hearts(x, y, count = 10) {
  if (reducedMotion) return;
  const colors = ["#ff8fab", "#ffc8dd", "#cdb4db", "#bde0fe", "#c1f0dc"];
  for (let i = 0; i < count; i++) {
    const h = document.createElement("span");
    h.textContent = "♥";
    h.setAttribute("aria-hidden", "true");
    h.style.cssText = `position:fixed;left:${x}px;top:${y}px;z-index:95;pointer-events:none;font-size:${14 + Math.random() * 14}px;color:${colors[i % colors.length]}`;
    document.body.append(h);
    const a = Math.random() * Math.PI * 2;
    const d = 40 + Math.random() * 70;
    h.animate(
      [
        { transform: "translate(-50%,-50%) scale(.4)", opacity: 1 },
        { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d - 40}px)) scale(1)`, opacity: 0 }
      ],
      { duration: 700 + Math.random() * 400, easing: "cubic-bezier(.2,.8,.2,1)" }
    ).onfinish = () => h.remove();
  }
}

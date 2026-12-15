// Outils communs aux pages de porte.
// Chaque porte appelle initPorte() au chargement, puis fait ce qu'elle veut.

import { initPreview, stateOf } from "../../../../assets/js/core/lock.js";
import { reducedMotion } from "../../../../assets/js/core/motion.js";
import { DOORS, unlockOf } from "../../portes.js";

const dansCalendrier = window.self !== window.top;

// Demande au calendrier de fermer la porte, ou y retourne si la page est ouverte seule
function fermer() {
  if (dansCalendrier) window.parent.postMessage({ type: "fermer-porte" }, location.origin);
  else location.href = "../../";
}

// Retrouve la porte à partir du nom du dossier (ex. porte-3), vérifie la date,
// remplit le jour et branche le bouton Fermer
export async function initPorte() {
  await initPreview();
  const dossier = location.pathname.match(/(porte-\d+)\/?(index\.html)?$/)?.[1];
  const porte = DOORS.find(d => d.dossier === dossier);
  if (!porte || stateOf(unlockOf(porte)) === "locked") {
    location.replace("../../");
    return null;
  }
  const jour = document.querySelector("[data-jour]");
  if (jour) jour.textContent = `Porte du ${porte.day} décembre`;
  const btn = document.querySelector("[data-fermer]");
  if (btn) {
    if (!dansCalendrier) btn.textContent = "Retour au calendrier";
    btn.addEventListener("click", fermer);
  }
  addEventListener("keydown", e => { if (e.key === "Escape") fermer(); });
  return porte;
}

// Affiche une fleur 3D dans les canevas #gl et #ascii
export async function afficherFleur(style) {
  const { showFlower, STYLES, DAY } = await import("../../../../assets/js/core/flowers.js");
  const S = STYLES[style] || STYLES.bloom;
  const root = document.documentElement.style;
  root.setProperty("--sbg", S.bg);
  root.setProperty("--sink", S.ink);
  root.setProperty("--scap", S.ink === DAY ? "#fff8fbee" : "#0e0a16ee");
  try {
    return showFlower(document.querySelector("#gl"), document.querySelector("#ascii"), style, { reduced: reducedMotion });
  } catch (err) {
    console.warn("Fleur 3D indisponible :", err);
    return null;
  }
}

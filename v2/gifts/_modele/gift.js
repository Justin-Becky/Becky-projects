// Code propre à ce cadeau
import { initPreview, isUnlocked, formatDate } from "../../assets/js/core/lock.js";
import { watchReveals, toast } from "../../assets/js/core/motion.js";

await initPreview();

// Exemple : un contenu qui s'ouvre à une date précise (heure du Québec)
const OUVERTURE = "2026-12-24T18:00";
const contenu = document.getElementById("contenu");
contenu.textContent = isUnlocked(OUVERTURE)
  ? "C'est ouvert!"
  : `Ça s'ouvre le ${formatDate(OUVERTURE)}.`;

watchReveals();

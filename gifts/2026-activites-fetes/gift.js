// Liste des activités des fêtes : chaque étiquette se coche, gardé sur l'appareil
import { initPreview } from "../../assets/js/core/lock.js";
import { watchReveals, hearts, toast } from "../../assets/js/core/motion.js";

await initPreview();

// Petits dessins au trait (24 x 24), aucune émoji. Une activité peut aussi avoir une image à elle.
const I = {
  igloo: '<path d="M3 19h18M4 19a8 8 0 0 1 16 0"/><path d="M10 19v-3a2 2 0 0 1 4 0v3M6 14h12M8.5 11.5V14M15.5 11.5V14M12 11v3"/>',
  maison: '<path d="M4 11l8-7 8 7"/><path d="M6 10v10h12V10"/><path d="M10 20v-5h4v5"/><path d="M7 13h2M15 13h2"/><circle cx="12" cy="10" r="1"/>',
  dessin: '<path d="M15 4l5 5L9 20H4v-5z"/><path d="M13 6l5 5"/>',
  boule: '<circle cx="12" cy="14" r="7"/><path d="M10 7V5h4v2M12 5V3"/><path d="M5.5 12.5c2 1.5 4.5 1.5 6.5 0s4.5-1.5 6.5 0"/>',
  patins: '<path d="M6 4h5v7l7 3a2 2 0 0 1 1 2v1H6z"/><path d="M4 20h16M8 17v3M16 17v3"/><path d="M11 7h2M11 9.5h3"/>',
  ballet: '<circle cx="12" cy="4.5" r="1.8"/><path d="M12 6.5v5M8 8.5l4 1.5 4-1.5"/><path d="M6 15l6-3.5 6 3.5z"/><path d="M10.5 15l-1 6M13.5 15l1 6"/>',
  marche: '<path d="M3 9l2-5h14l2 5"/><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/><path d="M5 11v9h14v-9M10 20v-5h4v5"/>',
  shopping: '<path d="M5 8h14l-1 12H6z"/><path d="M9 10V6a3 3 0 0 1 6 0v4"/>',
  chambre: '<path d="M2 5c4 4 16 4 20 0"/><path d="M6 7.5v2M12 8.5v2M18 7.5v2"/><path d="M5 9.5h2v3a1 1 0 0 1-2 0zM11 10.5h2v3a1 1 0 0 1-2 0zM17 9.5h2v3a1 1 0 0 1-2 0z"/><path d="M4 21v-4h16v4M4 19h16"/>',
  vision: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M6 7h5v5H6zM14 7h4v3h-4zM14 13h4v4h-4zM6 15h5"/>',
  glisse: '<path d="M3 18l15-4M4 14l12-3"/><path d="M6 13.5v3.5M14 11.5v3.5"/><path d="M16 11c2 0 3.5-1 4-3"/><path d="M2 21c6-1 14-3 20-7"/>',
  karaoke: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4M9 21h6"/>',
  cheer: '<path d="M4 10v4l3 .5 9 4.5V5L7 9.5z"/><path d="M7 14.5l1 4.5h2.5l-1-4"/><path d="M19 9.5a3 3 0 0 1 0 5"/>',
  films: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M8 21h8M12 18v3M9 3l3 3 3-3"/><path d="M10 9.5v5l4-2.5z"/>'
};

const ACTIVITES = [
  { id: "igloo", titre: "Igloo", icone: "igloo" },
  { id: "pain-epice", titre: "Maison en pain d'épice (Oreo)", icone: "maison" },
  { id: "dessin", titre: "Dessin de Noël", icone: "dessin" },
  { id: "boule", titre: "Boule", icone: "boule" },
  { id: "patins", titre: "Patins", icone: "patins" },
  { id: "casse-noisette", titre: "Ballet <span class=\"nowrap\">Casse-Noisette</span>", icone: "ballet" },
  { id: "marche", titre: "Marché de Noël", icone: "marche" },
  { id: "shopping", titre: "Christmas shopping", icone: "shopping" },
  { id: "chambre", titre: "Décorer ta chambre", icone: "chambre" },
  { id: "vision-board", titre: "Vision board", icone: "vision" },
  { id: "glissade", titre: "Pente à glisser", icone: "glisse" },
  { id: "karaoke", titre: "Karaoké", icone: "karaoke" },
  { id: "cheerleading", titre: "Cheerleading", icone: "cheer" },
  { id: "films", titre: "Regarder des films de Noël", icone: "films" },
  { id: "grinch", titre: "Le Grinch", image: "grinch.png" }
];

// Couleurs pastel du site, en alternance
const TEINTES = ["#ffc8dd", "#c1f0dc", "#e3d3ee", "#bde0fe", "#ffd6a5"];

const CLE = "becky-activites-fetes-2026";
let faites;
try { faites = new Set(JSON.parse(localStorage.getItem(CLE) || "[]")); } catch { faites = new Set(); }

const liste = document.getElementById("liste");
const barre = document.getElementById("barre");
const compte = document.getElementById("compte");
const bravo = document.getElementById("bravo");

liste.innerHTML = ACTIVITES.map((a, i) => {
  const fait = faites.has(a.id);
  const pente = ((i * 7) % 5 - 2) * 0.8;
  return `
  <li class="reveal" style="--teinte:${TEINTES[i % TEINTES.length]};--pente:${pente}deg">
    <button class="tag${fait ? " is-done" : ""}" type="button" data-id="${a.id}" aria-pressed="${fait}">
      <span class="tag__trou" aria-hidden="true"></span>
      <span class="tag__num">${String(i + 1).padStart(2, "0")}</span>
      ${a.image
        ? `<img class="tag__icone" src="${a.image}" alt="" aria-hidden="true">`
        : `<svg class="tag__icone" viewBox="0 0 24 24" aria-hidden="true">${I[a.icone]}</svg>`}
      <span class="tag__titre">${a.titre}</span>
      <span class="tag__tampon" aria-hidden="true">Fait</span>
    </button>
  </li>`;
}).join("");

function majProgres() {
  const n = ACTIVITES.filter(a => faites.has(a.id)).length;
  barre.style.width = `${(n / ACTIVITES.length) * 100}%`;
  compte.textContent = `${n} sur ${ACTIVITES.length}`;
  bravo.hidden = n !== ACTIVITES.length;
  return n;
}
majProgres();

liste.addEventListener("click", e => {
  const btn = e.target.closest(".tag");
  if (!btn) return;
  const id = btn.dataset.id;
  const on = !faites.has(id);
  on ? faites.add(id) : faites.delete(id);
  btn.classList.toggle("is-done", on);
  btn.setAttribute("aria-pressed", on);
  try { localStorage.setItem(CLE, JSON.stringify([...faites])); } catch { /* stockage indisponible */ }
  const n = majProgres();
  if (on) {
    const r = btn.getBoundingClientRect();
    hearts(r.left + r.width / 2, r.top + r.height / 2, n === ACTIVITES.length ? 24 : 10);
    if (n === ACTIVITES.length) toast("Les 15 activités sont faites!");
  }
});

watchReveals();

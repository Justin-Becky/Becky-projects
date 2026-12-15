// Porte 4 (20 décembre) : une invitation à une date.
// Elle répond oui (le bouton Non se sauve), puis choisit quand, où, ce que j'apporte
// et ce qu'on fait après. À la fin : un billet pour deux, un compte à rebours
// et un petit calendrier avec le jour encerclé (tout reste sur le site).

import { initPorte } from "../commun/porte.js";
import { quebecDate, countdown, TIME_ZONE } from "../../../../assets/js/core/lock.js";

// ------------------------------------------------------------------
// À MODIFIER : tout le contenu de la porte est ici.
// Chaque choix : emoji, titre, detail (petit texte gris, optionnel).
// ------------------------------------------------------------------

// Les journées proposées. date : "AAAA-MM-JJ" (heure du Québec).
// Le titre et le détail sont écrits tout seuls à partir de la date,
// sauf si tu les donnes toi-même.
// Pour une option « Surprise » : { date: null, titre: "Surprise", detail: "je choisis" }
// (pas de compte à rebours ni de calendrier pour celle-là)
const JOURS = [
  { date: "2027-01-07" },
  { date: "2027-01-14" },
  { date: "2027-01-21" },
  { date: "2027-01-28" }
];

// Les moments de la journée. heure : "HH:MM"
const HEURES = [
  { emoji: "🌤️", titre: "Après-midi", heure: "14:00" },
  { emoji: "🌆", titre: "Soirée", heure: "18:30" }
];

// Sans detail : juste l'emoji et le titre
const LIEUX = [
  { emoji: "📌", titre: "Vision board" },
  { emoji: "🍣", titre: "Sushis maison" },
  { emoji: "🔥", titre: "BBQ coréen" },
  { emoji: "🏺", titre: "Ceramic café" }
];

const APPORTER = [
  { emoji: "💐", titre: "Des fleurs" },
  { emoji: "🍸", titre: "Un drink" },
  { emoji: "🎧", titre: "Une playlist" },
  { emoji: "🫶", titre: "Juste moi" }
];

const APRES = [
  { emoji: "🍰", titre: "Un dessert" },
  { emoji: "✨", titre: "Les étoiles" },
  { emoji: "🤗", titre: "Des snuggles" },
  { emoji: "🏡", titre: "Film en pyjama" }
];

// Le bouton Non change de texte à chaque fois qu'elle essaie de le toucher
const NON = ["Non", "Réfléchis encore…", "Es-tu sûre?", "Vraiment?", "Mauvais bouton", "Essaie l'autre ♥"];

// Les textes de chaque étape
const TEXTES = {
  question: "Veux-tu aller en date avec moi?",
  questionPetit: "Il y a une bonne réponse.",
  quand: "Youpi! On y va quand?",
  vers: "et vers…",
  ou: "Et on fait quoi?",
  apporter: "Et j'apporte quoi?",
  apres: "Et après?",
  fin: "C'est une date!",
  calendrier: "J'ai déjà hâte. Je compte les dodos."
};

// ------------------------------------------------------------------

const MEMOIRE = "porte-20-date";
const $ = s => document.querySelector(s);
const carte = $(".carte");
const etapeEl = $(".etape");
const retour = $(".retour");
const progres = $(".progres");

const ETAPES = ["question", "quand", "ou", "apporter", "apres", "fin"];
let index = 0;
let choix = lire() || {};
let minuterie = null;

// Mémoire : le billet reste là si elle rouvre la porte
function lire() {
  try { return JSON.parse(localStorage.getItem(MEMOIRE)); } catch { return null; }
}
function garder() {
  try { localStorage.setItem(MEMOIRE, JSON.stringify(choix)); } catch { /* rien */ }
}

// Titre et détail d'une journée à partir de sa date
function nommerJour(j) {
  if (!j.date) return { ...j, emoji: j.emoji || "🎁" };
  const d = quebecDate(`${j.date}T12:00`);
  const fmt = o => d.toLocaleDateString("fr-CA", { timeZone: TIME_ZONE, ...o });
  const titre = fmt({ weekday: "long" });
  return {
    ...j,
    titre: j.titre || titre[0].toUpperCase() + titre.slice(1),
    detail: j.detail || fmt({ day: "numeric", month: "short" })
  };
}
const jours = JOURS.map(nommerJour);

function texteHeure(h) {
  const [hh, mm] = h.split(":");
  return `${+hh} h ${mm === "00" ? "" : mm}`.trim();
}

function el(tag, cls, txt) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt != null) e.textContent = txt;
  return e;
}

// Barre de progression : un trait par étape
function majProgres() {
  progres.replaceChildren(...ETAPES.map((_, i) => el("i", i <= index ? "plein" : "")));
  retour.hidden = index < 2 || index === ETAPES.length - 1;
}

// Une grille de tuiles à choisir. cle : où ranger le choix dans `choix`
function tuiles(liste, cle, { petit = false, fini } = {}) {
  const grille = el("div", petit ? "tuiles tuiles--petit" : "tuiles");
  grille.setAttribute("role", "radiogroup");
  if (petit) grille.style.gridTemplateColumns = `repeat(${liste.length <= 4 ? liste.length : 3}, 1fr)`;
  liste.forEach((c, i) => {
    const b = el("button", "tuile");
    b.type = "button";
    b.setAttribute("role", "radio");
    b.setAttribute("aria-checked", String(choix[cle] === i));
    b.style.setProperty("--i", i);
    if (c.emoji) b.append(el("span", "tuile__emoji", c.emoji));
    b.append(el("b", "", c.titre));
    const detail = c.detail || (c.heure && texteHeure(c.heure));
    if (detail) b.append(el("small", "", detail));
    b.addEventListener("click", () => {
      choix[cle] = i;
      grille.querySelectorAll(".tuile").forEach((t, k) => t.setAttribute("aria-checked", String(k === i)));
      fini?.();
    });
    grille.append(b);
  });
  return grille;
}

function entete(emoji, titre, petit) {
  const frag = document.createDocumentFragment();
  frag.append(el("div", "illu", emoji), el("h1", "", titre));
  if (petit) frag.append(el("p", "sous", petit));
  return frag;
}

// Passe à l'étape suivante après un petit moment, pour voir la tuile choisie
function suivant() {
  clearTimeout(minuterie);
  minuterie = setTimeout(() => aller(index + 1), 420);
}

function aller(i) {
  index = i;
  majProgres();
  etapeEl.classList.remove("entre");
  void etapeEl.offsetWidth;
  etapeEl.classList.add("entre");
  etapeEl.replaceChildren(...construire[ETAPES[i]]());
  carte.scrollTop = 0;
}

const construire = {
  question() {
    const boutons = el("div", "oui-non");
    const oui = el("button", "btn btn--pink oui", "Oui!");
    const non = el("button", "btn btn--soft non", NON[0]);
    oui.type = non.type = "button";
    boutons.append(oui, non);
    let essais = 0;

    // Le bouton Non se sauve, rapetisse et change de texte. Le Oui grandit.
    const fuir = e => {
      e.preventDefault();
      essais++;
      if (essais >= NON.length) { non.hidden = true; oui.style.scale = 1.35; return; }
      non.textContent = NON[essais];
      non.classList.add("fuit");
      const zone = boutons.getBoundingClientRect();
      const b = non.getBoundingClientRect();
      const x = Math.random() * Math.max(0, zone.width - b.width);
      const y = 58 + Math.random() * 40; // sous le Oui, pour ne jamais le cacher
      non.style.left = `${x}px`;
      non.style.top = `${y}px`;
      non.style.scale = Math.max(.55, 1 - essais * .09);
      oui.style.scale = Math.min(1.35, 1 + essais * .07);
    };
    non.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") fuir(e); });
    non.addEventListener("pointerdown", fuir);
    non.addEventListener("click", e => { if (e.detail === 0) fuir(e); }); // clavier
    oui.addEventListener("click", () => aller(1));

    return [...entete("💌", TEXTES.question, TEXTES.questionPetit).childNodes, boutons];
  },

  quand() {
    const fini = () => { if (choix.jour != null && choix.heure != null) suivant(); };
    return [
      ...entete("🗓️", TEXTES.quand).childNodes,
      tuiles(jours, "jour", { petit: true, fini }),
      el("p", "vers", TEXTES.vers),
      tuiles(HEURES, "heure", { petit: true, fini })
    ];
  },
  ou: () => [...entete("📍", TEXTES.ou).childNodes, tuiles(LIEUX, "lieu", { fini: suivant })],
  apporter: () => [...entete("🎁", TEXTES.apporter).childNodes, tuiles(APPORTER, "apporter", { fini: suivant })],
  apres() {
    return [...entete("🌙", TEXTES.apres).childNodes, tuiles(APRES, "apres", {
      fini: () => { garder(); suivant(); }
    })];
  },
  fin: billet
};

// Moment de la date (objet Date), ou null pour « Surprise »
function moment() {
  const j = jours[choix.jour];
  const h = HEURES[choix.heure];
  if (!j?.date || !h) return null;
  return quebecDate(`${j.date}T${h.heure}`);
}
function cleMoment() {
  return `${jours[choix.jour].date}T${HEURES[choix.heure].heure}`;
}

function billet() {
  const j = jours[choix.jour];
  const h = HEURES[choix.heure];
  const lignes = [
    ["Quand", j.date ? `${j.titre} ${j.detail}` : j.titre],
    ["Heure", `${h.titre} · ${texteHeure(h.heure)}`],
    ["Où", LIEUX[choix.lieu].titre],
    ["J'apporte", APPORTER[choix.apporter].titre],
    ["Ensuite", APRES[choix.apres].titre]
  ];

  const ticket = el("div", "billet");
  const talon = el("div", "billet__talon");
  const gif = el("img", "billet__gif");
  gif.src = "chien-timide.gif";
  gif.alt = "Un petit chien gêné qui rougit";
  talon.append(gif);
  if (choix.ajoute) talon.append(el("span", "tampon", "Noté ♥"));
  const infos = el("dl", "billet__infos");
  infos.append(el("small", "billet__haut", "Billet pour une date"));
  for (const [k, v] of lignes) infos.append(el("dt", "", k), el("dd", "", v));
  ticket.append(talon, infos);

  const rebours = el("p", "rebours");
  const quand = moment();
  if (quand) {
    const tic = () => {
      if (!document.contains(rebours) && rebours.dataset.vu) return;
      rebours.dataset.vu = "1";
      const c = countdown(cleMoment());
      const p = n => String(n).padStart(2, "0");
      rebours.innerHTML = c.done
        ? "<b>C'est aujourd'hui!</b>"
        : `<small>Ça commence dans</small> <b>${c.days} j ${p(c.hours)}:${p(c.minutes)}:${p(c.seconds)}</b>`;
      setTimeout(tic, 1000);
    };
    tic();
  }

  const actions = el("div", "actions");
  if (quand) {
    const cal = el("button", choix.ajoute ? "btn btn--vert" : "btn btn--pink", choix.ajoute ? "✓ C'est noté" : "Voir le calendrier");
    cal.type = "button";
    cal.addEventListener("click", ouvrirCalendrier);
    actions.append(cal);
  }
  const refaire = el("button", "btn btn--soft", "Changer");
  refaire.type = "button";
  refaire.addEventListener("click", () => {
    choix = {};
    try { localStorage.removeItem(MEMOIRE); } catch { /* rien */ }
    aller(1);
  });
  actions.append(refaire);

  const signe = el("p", "signature");
  signe.innerHTML = 'Ju <span class="coeur" aria-hidden="true">♥</span>';

  return [el("h1", "titre-fin", TEXTES.fin), ticket, rebours, actions, signe];
}

// Fenêtre avec le mois et le jour encerclé
const voile = $(".voile");
function ouvrirCalendrier() {
  const d = moment();
  const part = o => d.toLocaleDateString("fr-CA", { timeZone: TIME_ZONE, ...o });
  const jour = +part({ day: "numeric" });
  const mois = +part({ month: "numeric" });
  const an = +part({ year: "numeric" });
  const titre = part({ month: "long", year: "numeric" });
  $("#mc-titre").textContent = titre[0].toUpperCase() + titre.slice(1);

  const grille = $(".mc-grille");
  grille.replaceChildren(...["L", "M", "M", "J", "V", "S", "D"].map(l => el("b", "", l)));
  const premier = (new Date(Date.UTC(an, mois - 1, 1)).getUTCDay() + 6) % 7;
  const total = new Date(Date.UTC(an, mois, 0)).getUTCDate();
  for (let i = 0; i < premier; i++) grille.append(el("span"));
  for (let n = 1; n <= total; n++) grille.append(el("span", n === jour ? "le-jour" : "", n));

  const j = jours[choix.jour];
  const h = HEURES[choix.heure];
  $(".mc-texte").innerHTML = `C'est ${j.titre.toLowerCase()} ${j.detail}, <b>${texteHeure(h.heure)}</b>.<br>${TEXTES.calendrier}`;
  voile.hidden = false;
  voile.querySelector("[data-ok]").focus();
}

voile.querySelector("[data-ok]").addEventListener("click", () => {
  choix.ajoute = true;
  garder();
  voile.hidden = true;
  aller(ETAPES.length - 1);
});
voile.addEventListener("click", e => { if (e.target === voile) voile.hidden = true; });

retour.addEventListener("click", () => {
  clearTimeout(minuterie);
  if (index > 1) aller(index - 1);
});

// Le fond : quelques coeurs et flocons qui flottent
const fond = $(".fond");
for (let i = 0; i < 18; i++) {
  const s = el("span", "", i % 3 ? "♥" : "❄");
  s.style.cssText = `left:${Math.random() * 100}%;--d:${14 + Math.random() * 16}s;--t:${-Math.random() * 30}s;--s:${.6 + Math.random() * .9}`;
  fond.append(s);
}

await initPorte();
// Si les listes ont changé depuis, on recommence au début
const listes = { jour: jours, heure: HEURES, lieu: LIEUX, apporter: APPORTER, apres: APRES };
const fini = Object.entries(listes).every(([k, l]) => l[choix[k]] != null);
if (!fini) choix = {};
aller(fini ? ETAPES.length - 1 : 0);

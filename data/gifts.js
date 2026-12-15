// La liste de tous les cadeaux du site.
// L'accueil les range par année ; l'occasion s'affiche en petit sur chaque carte.
// Ajouter un cadeau = créer son dossier dans gifts/ et ajouter une entrée ici.
//
// Champs d'un cadeau :
// id : identifiant unique, minuscules avec tirets
// occasion : id d'une occasion ci-dessous
// title : titre affiché sur la carte
// text : petite phrase sous le titre
// href : page du cadeau (null = pas encore construit)
// cover : image de la carte (optionnel, sinon dégradé + icône)
// icon : icône si pas d'image : box, cal, heart, star, leaf, run, moon, egg, mail, tree, flower
// colors : deux couleurs du dégradé de la carte
// unlockAt : date de déverrouillage, heure du Québec, "AAAA-MM-JJTHH:MM" (optionnel)
// version : pastille sur la carte : "v1" pour un cadeau de l'ancien site, "v2" pour un nouveau
// featured : true pour mettre la carte « À la une », en grand en haut de la page (optionnel)
// featuredNote : petite phrase au-dessus du titre dans « À la une » (optionnel)

export const YEARS = [
  { year: 2026 },
  { year: 2025 }
];

// Occasions, de la plus récente à la plus ancienne (l'ordre des cartes dans une année)
export const OCCASIONS = [
  {
    id: "noel-2026",
    year: 2026,
    title: "Noël 2026",
    tint: "var(--t-noel)",
    lead: "Un calendrier de l'Avent plein de surprises."
  },
  {
    id: "anniversaire-2026",
    year: 2026,
    title: "Anniversaire 2026",
    tint: "var(--t-anniv)",
    lead: "Tes 20 ans, une lettre par jour."
  },
  {
    id: "printemps-2026",
    year: 2026,
    title: "Printemps 2026",
    tint: "var(--t-paques)",
    lead: "Nos soirées et quelques projets utiles."
  },
  {
    id: "saint-valentin-2026",
    year: 2026,
    title: "Saint-Valentin 2026",
    tint: "var(--t-valentin)",
    lead: "Une question, puis une étoile."
  },
  {
    id: "noel-2025",
    year: 2025,
    title: "Noël 2025",
    tint: "var(--t-archives)",
    lead: "Là où tout a commencé."
  }
];

export const GIFTS = [
  // Noël 2026
  {
    id: "2026-calendrier-avent",
    occasion: "noel-2026",
    title: "Mini calendrier de l'Avent",
    text: "Un calendrier de l'Avent pour la semaine avant Noël",
    href: "gifts/2026-calendrier-avent/",
    icon: "cal",
    colors: ["#c1f0dc", "#ffc8dd"],
    featured: true,
    featuredNote: "Ton calendrier de l'Avent",
    version: "v2",
    cover: "assets/img/covers/2026-mini_-calendrier_de-lavent.png",
  },

  {
    id: "2026-activites-fetes",
    occasion: "noel-2026",
    title: "Nos activités des fêtes",
    text: "Une liste d'activités pour cet hiver",
    href: "gifts/2026-activites-fetes/",
    icon: "tree",
    colors: ["#ffc8dd", "#e3d3ee"],
    version: "v2",
    cover: "assets/img/covers/2026-activites-fetes.webp?v=2",
    unlockAt: "2026-12-25T00:00",
    lockedTitle: "Une surprise",
  },

  // Anniversaire 2026
  {
    id: "2026-mailbox",
    occasion: "anniversaire-2026",
    title: "Becky 20th birthday",
    text: "C'est une super surprise, thihi!",
    href: "legacy/v1/becky-mailbox/index.html",
    cover: "assets/img/covers/2026-mailbox.webp",
    icon: "mail",
    colors: ["#cdb4db", "#ffc8dd"],
    version: "v1"
  },

  // Printemps 2026
  {
    id: "2026-easter",
    occasion: "printemps-2026",
    title: "Easter Date Night",
    text: "C'est le plan pour nos moments fantstiques de pâque",
    href: "legacy/v1/easter/index.html",
    cover: "assets/img/covers/2026-easter.webp",
    icon: "egg",
    colors: ["#ffd6a5", "#ffc8dd"],
    version: "v1"
  },
  {
    id: "2026-date-night",
    occasion: "printemps-2026",
    title: "Date Night",
    text: "C'est le plan pour une soirée spéciale ensemble.",
    href: "legacy/v1/date_night/index.html",
    cover: "assets/img/covers/2026-date-night.webp",
    icon: "moon",
    colors: ["#cdb4db", "#bde0fe"],
    version: "v1"
  },
  {
    id: "2026-hydro-plante",
    occasion: "printemps-2026",
    title: "Hydro-Plante",
    text: "C'est enfin arrivé. Ton app hygro-plante est en Beta. Il va peux-être avoir quelque bug encore",
    href: "legacy/v1/hydro-plante/index.html",
    cover: "assets/img/covers/2026-hydro-plante.webp",
    icon: "leaf",
    colors: ["#c1f0dc", "#bde0fe"],
    version: "v1"
  },
  {
    id: "2026-training-plan-jay",
    occasion: "printemps-2026",
    title: "Training Plan Jay",
    text: "C'est le plan d'entrainement a mon frère, je voulais juste le mettre quelque part.",
    href: "legacy/v1/training-plan-Jay/index.html",
    cover: "assets/img/covers/2026-training-plan-jay.webp",
    icon: "run",
    colors: ["#bde0fe", "#e3d3ee"],
    version: "v1"
  },

  // Saint-Valentin 2026
  {
    id: "2026-saint-valentin",
    occasion: "saint-valentin-2026",
    title: "Saint-Valentin",
    text: "C'est peux-être moi qui te demande d'être ma valentine",
    href: "legacy/v1/Saint-Valentin/index.html",
    cover: "assets/img/covers/2026-saint-valentin.webp",
    icon: "heart",
    colors: ["#ff8fab", "#ffc8dd"],
    version: "v1"
  },
  {
    id: "2026-etoile",
    occasion: "saint-valentin-2026",
    title: "Ton cadeau de Saint-Valentin",
    text: "C'est une surprise pour le 14, essaye même pas de clicker dessus, ça ne va pas fonctionner",
    href: "legacy/v1/cadeau-Saint-Valentin/index.html",
    cover: "assets/img/covers/2026-etoile.webp",
    icon: "star",
    colors: ["#ffc8dd", "#cdb4db"],
    unlockAt: "2026-02-14T00:00",
    version: "v1"
  },

  // Noël 2025
  {
    id: "2025-calendrier-avent",
    occasion: "noel-2025",
    title: "Calendrier de l'avent Noel",
    text: "Un petit site avec 24 cases qui montrent des belles petites phrases ou des mini-projets",
    href: "legacy/v1/calendrier-de-noel/index.html",
    cover: "assets/img/covers/2025-calendrier-avent.webp",
    icon: "cal",
    colors: ["#bde0fe", "#ffc8dd"],
    version: "v1"
  },
  {
    id: "2025-noel-surprises",
    occasion: "noel-2025",
    title: "Ton cadeau de Noel 2025",
    text: "C'est une surprise, essaye même pas de clicker dessus, ça ne va pas fonctionner",
    href: "legacy/v1/cadeau-de-noel/index.html",
    cover: "assets/img/covers/2025-noel-surprises.webp",
    icon: "box",
    colors: ["#ffc8dd", "#bde0fe"],
    version: "v1"
  }
];

// L'ancien site complet, gardé tel quel
export const VERSION_1 = {
  id: "version-1",
  title: "Version 1",
  text: "L'ancien site, gardé tel quel, comme un cadeau parmi les autres. Rien n'est perdu.",
  href: "legacy/v1/index.html",
  cover: "assets/img/covers/version-1.webp",
  icon: "box",
  colors: ["#ffdee9", "#b5fffc"]
};

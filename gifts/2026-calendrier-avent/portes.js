// Les portes du mini calendrier de l'Avent : où elles sont et quand elles s'ouvrent.
// Ce qu'il y a derrière chaque porte est dans son propre dossier : portes/porte-N/
//
// Champs d'une porte :
// day : jour de décembre
// dossier : nom du dossier de la porte dans portes/
// x, y : case de départ (colonne 1 à 6, rangée 1 à 8)
// w, h : largeur et hauteur de la porte en cases
// color : couleur de la porte
//
// La grille fait 6 colonnes sur 8 rangées (48 cases). Les portes doivent la remplir
// sans se chevaucher : si tu changes une porte, ajuste ses voisines.

export const OPEN_HOUR = "00:01"; // heure du Québec où chaque porte se débloque
export const MONTH = "2026-11";

export const DOORS = [
  { day: 24, dossier: "porte-8", x: 1, y: 1, w: 3, h: 4, color: "#ffc8dd" },
  { day: 17, dossier: "porte-1", x: 4, y: 1, w: 3, h: 2, color: "#ffd6a5" },
  { day: 21, dossier: "porte-5", x: 4, y: 3, w: 1, h: 4, color: "#cdb4db" },
  { day: 18, dossier: "porte-2", x: 5, y: 3, w: 2, h: 3, color: "#c1f0dc" },
  { day: 19, dossier: "porte-3", x: 1, y: 5, w: 2, h: 4, color: "#e3d3ee" },
  { day: 20, dossier: "porte-4", x: 3, y: 5, w: 1, h: 2, color: "#bde0fe" },
  { day: 22, dossier: "porte-6", x: 5, y: 6, w: 2, h: 3, color: "#bde0fe" },
  { day: 23, dossier: "porte-7", x: 3, y: 7, w: 2, h: 2, color: "#ffd0de" }
];

// Date et heure où une porte se débloque, ex. "2026-12-17T07:00"
export const unlockOf = d => `${MONTH}-${String(d.day).padStart(2, "0")}T${OPEN_HOUR}`;

// Les portes du mini calendrier de l'Avent.
// Le seul fichier à modifier pour changer les surprises.
//
// Champs d'une porte :
// day : jour de décembre
// x, y : case de départ (colonne 1 à 6, rangée 1 à 8)
// w, h : largeur et hauteur de la porte en cases
// color : couleur de la porte
// surprise : ce qu'il y a derrière (voir les types plus bas)
//
// Types de surprise :
// { type: "fleur", style: "bloom", title, text }
// styles : particles, holo, strands, ascii, tulips, toon, bloom
// { type: "mot", title, text }
// { type: "coupon", title, text }
// { type: "photo", src: "photos/nous.webp", title, text }
//
// La grille fait 6 colonnes sur 8 rangées (48 cases). Les portes doivent la remplir
// sans se chevaucher : si tu changes une porte, ajuste ses voisines.
// Les textes ci-dessous sont des exemples : remplace-les par tes propres mots.

export const OPEN_HOUR = "02:00"; // heure du Québec où chaque porte se débloque
export const MONTH = "2026-12";

export const DOORS = [
  { day: 24, x: 1, y: 1, w: 3, h: 4, color: "#ffc8dd", surprise: { type: "fleur", style: "bloom", title: "La rose qui éclot", text: "La dernière porte. Joyeux Noël, mon amour." } },
  { day: 17, x: 4, y: 1, w: 3, h: 2, color: "#ffd6a5", surprise: { type: "mot", title: "La première porte", text: "Chaque matin jusqu'à Noël, une petite porte s'ouvre pour toi. Celle-ci, c'est juste pour te dire que je t'aime." } },
  { day: 21, x: 4, y: 3, w: 1, h: 4, color: "#cdb4db", surprise: { type: "fleur", style: "ascii", title: "La fleur en caractères", text: "Une fleur écrite juste avec des lettres. Un peu comme moi quand j'essaie de te dire ce que je ressens." } },
  { day: 18, x: 5, y: 3, w: 2, h: 3, color: "#c1f0dc", surprise: { type: "fleur", style: "particles", title: "La bourrache de lumière", text: "Des milliers de petits points qui se rassemblent pour faire une fleur. C'est ce que tu fais avec mes journées." } },
  { day: 19, x: 1, y: 5, w: 2, h: 4, color: "#e3d3ee", surprise: { type: "fleur", style: "holo", title: "Le lys holographique", text: "Un lys en fil de lumière, qui tourne doucement. Comme toi dans ma tête toute la journée." } },
  { day: 20, x: 3, y: 5, w: 1, h: 2, color: "#bde0fe", surprise: { type: "coupon", title: "Bon pour un déjeuner au lit", text: "Crêpes, fruits et café, servis par moi, le matin de ton choix." } },
  { day: 22, x: 5, y: 6, w: 2, h: 3, color: "#bde0fe", surprise: { type: "fleur", style: "tulips", title: "Le bouquet de tulipes", text: "Trois tulipes qui poussent l'une après l'autre. Une pour toi, une pour moi, une pour nous." } },
  { day: 23, x: 3, y: 7, w: 2, h: 2, color: "#ffd0de", surprise: { type: "fleur", style: "toon", title: "La pivoine guimauve", text: "Toute ronde, toute douce, et elle rebondit quand elle s'ouvre." } }
];

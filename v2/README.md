# Pour Becky, version 2

Le nouveau site de cadeaux : une seule page continue, pastel, avec une boîte-cadeau 3D à l'accueil.
L'ancien site complet est gardé tel quel dans `legacy/v1/` et s'ouvre comme un cadeau parmi les autres (« Version 1 »).

## Tester sur ton ordinateur

Les modules JavaScript ne marchent pas en double-cliquant sur `index.html`. Il faut un petit serveur :

```bash
cd v2
python -m http.server 8000
```

Puis ouvre http://localhost:8000

Sur ton iPhone (même Wi-Fi) : http://<adresse-de-ton-ordi>:8000

## Mode aperçu (toi seulement)

Pour voir le site comme s'il était une autre date :

    http://localhost:8000/?apercu=2026-12-20T09:00&cle=sapin-rose-2026

- La clé disparaît de l'adresse tout de suite après.
- Un petit bandeau « Aperçu » en bas à droite le rappelle, avec un bouton « Date réelle ».
- `?apercu=off` revient aussi à la date réelle.

Changer la clé : calcule son empreinte, puis remplace `KEY_HASH` dans `assets/js/core/lock.js`.

```bash
python -c "import hashlib; print(hashlib.sha256(b'ma-nouvelle-cle').hexdigest())"
```

## Où est quoi

| Fichier | Rôle |
| --- | --- |
| `index.html` | L'accueil (hero 3D, À la une, années, Version 1) |
| `data/gifts.js` | La liste de tous les cadeaux : le seul fichier à toucher pour en ajouter un |
| `assets/css/tokens.css` | Couleurs pastel, typo, espacements |
| `assets/css/base.css`, `components.css` | Styles partagés par toutes les pages |
| `assets/js/core/lock.js` | Verrous de date, heure du Québec, mode aperçu |
| `assets/js/core/gifts.js` | Construit les cartes |
| `assets/js/core/motion.js` | Apparitions, cartes qui se penchent, transitions |
| `assets/js/core/viewer.js` | Ouvre un cadeau en plein écran par-dessus l'accueil |
| `assets/js/core/three-scene.js` | La boîte-cadeau 3D |
| `assets/js/core/flowers.js` | Les 7 fleurs 3D (un style chacune) |
| `assets/js/vendor/three/` | Three.js r187, copié ici (pas de CDN) |
| `gifts/_modele/` | Gabarit d'une page de cadeau refaite |
| `gifts/2026-calendrier-avent/` | Le mini calendrier de l'Avent. Les surprises sont dans `doors.js` |
| `legacy/v1/` | Copie exacte de l'ancien site, jamais modifiée |
| `tools/make_covers.py` | Refait les images des cartes à partir de l'ancien site |
| `tools/check_site.py` | Cherche les liens cassés |
| `netlify.toml` | Redirige les anciennes adresses vers `legacy/v1/` |

## Ajouter un cadeau

1. Copie `gifts/_modele/` vers `gifts/<annee>-<nom>/`.
2. Ajoute une entrée dans `data/gifts.js` (occasion, titre, texte, `href`, couleurs, `unlockAt` si besoin).
3. C'est tout : la carte apparaît dans la section de son année, avec son occasion en petit.

Nouvelle année : ajoute-la dans `YEARS`. Nouvelle occasion : ajoute-la dans `OCCASIONS` (avec son `year`).

## Mettre un cadeau « À la une »

Dans `data/gifts.js`, ajoute `featured: true` au cadeau (et, si tu veux, `featuredNote: "Ton cadeau de Noël"`).

- Si le cadeau est ouvert et refait dans `gifts/`, il se joue directement sur l'accueil, tout en haut, sans avoir à l'ouvrir. Un bouton « Plein écran » l'ouvre aussi en grand.
- S'il est verrouillé, pas encore construit, ou de la Version 1, il s'affiche en grande carte.
- Un lien « À la une » apparaît dans la barre du haut. Le cadeau reste aussi dans son année.
- Enlève `featured` pour le retirer ; sans aucun cadeau à la une, la section disparaît.

Pour qu'un cadeau marche bien une fois intégré :
- les messages `toast()` s'affichent tout seuls sur l'accueil ;
- si le cadeau ouvre une fenêtre plein écran (comme les surprises du calendrier), appelle `pinToScreen()` de `assets/js/core/embed.js` en l'ouvrant, puis la fonction qu'elle renvoie en la fermant. Voir `gifts/2026-calendrier-avent/gift.js`.

## Mise en ligne

Le dossier `v2` se publie tel quel sur Netlify (dossier de publication : `.`). Aucun build.
;jnzsdvad
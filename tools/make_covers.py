"""Crée les images des cartes (WebP, 800 px de large) à partir des images
de l'ancien site. Ne modifie jamais les originaux.

Utilisation, depuis le dossier v2 :
    python tools/make_covers.py
Demande Pillow : pip install pillow
"""

from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
LEGACY = ROOT / "legacy" / "v1"
OUT = ROOT / "assets" / "img" / "covers"

# id du cadeau -> image source dans legacy/v1
COVERS = {
    "2025-calendrier-avent": "calendrier-de-noel/calendrier.png",
    "2025-noel-surprises": "cadeau-de-noel/cadeau-de-noel-1/fleures/fleures.png",
    "2026-saint-valentin": "Saint-Valentin/bg-valentine.png",
    "2026-etoile": "cadeau-Saint-Valentin/cadeau-etoile.png",
    "2026-hydro-plante": "hydro-plante/bg.png",
    "2026-date-night": "date_night/bg.png",
    "2026-easter": "easter/bg.png",
    "2026-training-plan-jay": "training-plan-Jay/icon.png",
    "2026-mailbox": "becky-mailbox/apple-touch-icon.png",
}

WIDTH = 800
RATIO = 16 / 10


def make_cover(src: Path, dest: Path) -> None:
    with Image.open(src) as im:
        im = ImageOps.exif_transpose(im)
        # Fond blanc sous les parties transparentes, comme sur la carte de la V1
        if im.mode in ("RGBA", "LA", "P"):
            im = im.convert("RGBA")
            bg = Image.new("RGBA", im.size, "white")
            im = Image.alpha_composite(bg, im)
        im = im.convert("RGB")
        h = round(WIDTH / RATIO)
        im = ImageOps.fit(im, (WIDTH, h), Image.LANCZOS, centering=(0.5, 0.5))
        im.save(dest, "WEBP", quality=80, method=6)


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for gift_id, rel in COVERS.items():
        src = LEGACY / rel
        dest = OUT / f"{gift_id}.webp"
        if not src.exists():
            print(f"absent : {rel}")
            continue
        make_cover(src, dest)
        print(f"{dest.name:32} {src.stat().st_size // 1024:>6} Ko -> {dest.stat().st_size // 1024:>4} Ko")


if __name__ == "__main__":
    main()

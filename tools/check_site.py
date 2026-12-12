"""Cherche les liens cassés dans le nouveau site (hors legacy/v1).

Utilisation, depuis le dossier v2 :
    python tools/check_site.py
"""

import re
from pathlib import Path
from urllib.parse import unquote

ROOT = Path(__file__).resolve().parent.parent
PATTERNS = [
    re.compile(r'(?:href|src)="([^"#?]+)'),
    re.compile(r'(?:href|cover):\s*"([^"]+)"'),
    re.compile(r'from\s+"(\.[^"]+)"'),
    re.compile(r'url\("?(\.\.?/[^")]+)'),
]


def main() -> None:
    broken = 0
    for f in ROOT.rglob("*"):
        if f.suffix not in {".html", ".js", ".css"} or "legacy" in f.parts or "vendor" in f.parts:
            continue
        text = f.read_text(encoding="utf-8")
        for pat in PATTERNS:
            for link in pat.findall(text):
                if link.startswith(("http", "data:", "mailto:", "$")) or "${" in link:
                    continue
                base = ROOT if f.name == "gifts.js" and f.parent.name == "data" else f.parent
                target = (base / unquote(link)).resolve()
                if not target.exists():
                    broken += 1
                    print(f"{f.relative_to(ROOT)} -> {link}")
    print("Aucun lien cassé." if not broken else f"{broken} lien(s) cassé(s).")


if __name__ == "__main__":
    main()

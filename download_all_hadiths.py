# -*- coding: utf-8 -*-
"""
Télécharge les fichiers JSON de hadith-api dans le dossier du site.
Source: https://github.com/fawazahmed0/hadith-api
"""

from pathlib import Path
from urllib.request import urlopen, Request
from urllib.error import HTTPError, URLError
import json
import time

BASE = "https://raw.githubusercontent.com/fawazahmed0/hadith-api/1/editions"

LANGS = {
    "fr": "fra",
    "ar": "ara",
    "en": "eng",
}

BOOKS = [
    "bukhari",
    "muslim",
    "abudawud",
    "tirmidhi",
    "nasai",
    "ibnmajah",
    "malik",
    "ahmad",
    "darimi",
    "riyadussalihin",
    "nawawi",
    "qudsi",
]

OUT_DIR = Path("data") / "hadith_api"


def download(url: str, dest: Path) -> bool:
    req = Request(url, headers={"User-Agent": "HadithIA downloader"})
    try:
        with urlopen(req, timeout=60) as response:
            raw = response.read()
        # Vérifie que c'est bien du JSON valide
        json.loads(raw.decode("utf-8"))
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_bytes(raw)
        print(f"OK   {dest}  ({len(raw):,} bytes)")
        return True
    except HTTPError as e:
        print(f"MISS {url}  HTTP {e.code}")
    except URLError as e:
        print(f"ERR  {url}  {e}")
    except Exception as e:
        print(f"ERR  {url}  {e}")
    return False


def main():
    print("=== HadithIA downloader ===")
    print(f"Dossier de sortie: {OUT_DIR.resolve()}")
    print()

    ok = 0
    fail = 0
    manifest = []

    for lang_folder, lang_code in LANGS.items():
        for book in BOOKS:
            filename = f"{lang_code}-{book}.min.json"
            url = f"{BASE}/{filename}"
            dest = OUT_DIR / lang_folder / f"{book}.json"
            if download(url, dest):
                ok += 1
                manifest.append({
                    "lang": lang_folder,
                    "code": lang_code,
                    "book": book,
                    "file": str(dest).replace("\\\\", "/"),
                    "source": url,
                })
            else:
                fail += 1
            time.sleep(0.15)

    (OUT_DIR / "manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )

    print() 
    print("=== Résultat ===")
    print(f"Téléchargés: {ok}")
    print(f"Échecs:      {fail}")
    print(f"Manifest:    {OUT_DIR / 'manifest.json'}")
    print()
    print("Terminé. Appuie sur Entrée pour fermer.")
    input()


if __name__ == "__main__":
    main()

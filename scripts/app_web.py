"""Copy the page into app/web/, which the desktop app bundles.

The app shows the same page in app mode (index.html?app), so it uses exactly the
search, data and favourites logic of the website. Only what the page loads is
copied: no server files, no offline worker, no JSON copies of the index.
"""
from pathlib import Path
import shutil

from scripts.release import PUBLIC_FILES, verify

ROOT = Path(__file__).resolve().parent.parent
WEB = ROOT / 'app/web'
SERVER_ONLY = {'.htaccess', 'sw.js', 'unicode.json', 'emoji.json', 'webfonts/OFL.txt'}


def main():
    verify()
    shutil.rmtree(WEB, ignore_errors=True)
    for name in PUBLIC_FILES:
        if name in SERVER_ONLY:
            continue
        dest = WEB / name
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(ROOT / name, dest)
    print(f'app/web: {sum(1 for f in WEB.rglob("*") if f.is_file())} Dateien')


if __name__ == '__main__':
    main()

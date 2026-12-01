"""Create dist/zeichen.zip, with paths relative to the web server's /zeichen/ directory."""
import hashlib
import json
from pathlib import Path
import re
from tempfile import NamedTemporaryFile
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parent.parent
# Only the public distribution belongs in this archive.
PUBLIC_FILES = (
    '.htaccess', 'index.html', 'zeichen.css', 'zeichen.js', 'tools.js', 'keys.js', 'sw.js',
    'search-data.js', 'unicode.json', 'emoji.json', 'webfonts/inter-latin.woff2', 'webfonts/OFL.txt',
)


def verify():
    page = (ROOT / 'index.html').read_text(encoding='utf-8')
    worker = (ROOT / 'sw.js').read_text(encoding='utf-8')
    cached = json.loads(re.search(r'^const FILES = (.+);$', worker, re.M)[1])
    refs = re.findall(r'(?:src|href|data-index)="([^"#?]+\.(?:css|js))\?v=([0-9a-f]{10})"', page)
    for name, version in refs:
        actual = hashlib.sha256((ROOT / name).read_bytes()).hexdigest()[:10]
        if version != actual:
            raise ValueError(f'{name}: Versionsstempel ist veraltet')
    font = 'webfonts/inter-latin.woff2'
    expected = {'./', font, *(f'{name}?v={v}' for name, v in refs)}
    if expected != set(cached):
        raise ValueError('Offline-Cache und Seite verwenden unterschiedliche Dateien')
    for path in cached:
        asset = path.split('?')[0] if path != './' else 'index.html'
        if asset not in PUBLIC_FILES:
            raise ValueError(f'{asset} fehlt im Upload-Paket')
    if font not in page or font not in (ROOT / 'zeichen.css').read_text(encoding='utf-8'):
        raise ValueError('Lokale Schrift fehlt in HTML oder CSS')
    if 'name="robots" content="noindex' not in page or 'X-Robots-Tag "noindex' not in (ROOT / '.htaccess').read_text():
        raise ValueError('Indexierungsausschluss fehlt')


def main():
    verify()
    dest = ROOT / 'dist/zeichen.zip'
    dest.parent.mkdir(exist_ok=True)
    with NamedTemporaryFile(dir=dest.parent, suffix='.zip', delete=False) as tmp:
        temp_path = Path(tmp.name)
    try:
        with ZipFile(temp_path, 'w') as archive:
            for name in PUBLIC_FILES:
                # Stable timestamps and permissions make identical builds byte-identical.
                info = ZipInfo(name)
                info.create_system = 3
                info.external_attr = 0o100644 << 16
                archive.writestr(info, (ROOT / name).read_bytes(), compress_type=ZIP_DEFLATED)
        temp_path.replace(dest)
    finally:
        temp_path.unlink(missing_ok=True)
    print(f'{dest.name} enthält {len(PUBLIC_FILES)} Dateien. Inhalt nach /zeichen/ hochladen.')


if __name__ == '__main__':
    main()

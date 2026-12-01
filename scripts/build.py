#!/usr/bin/env python3
"""Builds the generated files of /zeichen/.

    python3 scripts/build.py

Writes
  unicode.json  searchable character index: [code point, name, HTML entity?]
  search-data.js Unicode and emoji data usable over HTTPS and file URLs
  keys.js       German Mac keyboard (from mac-de.json): MAC maps a character
                     to its keys, KEYS holds the four layers of every key
and stamps ?v=<hash> on the CSS and scripts in index.html and on the
cache name in sw.js.

The index is taken from Python's unicodedata (the Unicode version Python ships).
It keeps symbols, punctuation, spaces, numbers and the letters of Latin, Greek
and Cyrillic, which is what one copies from such a page. Other scripts would
triple the file without being useful here.

mac-de.json comes from mac-layout.swift (macOS only), see the comment there.
"""
import hashlib
import html.entities
import json
import pathlib
import re
import sys
import unicodedata

HERE = pathlib.Path(__file__).resolve().parent
SITE = HERE.parent

LETTERS = ('LATIN', 'GREEK', 'CYRILLIC', 'COMBINING', 'MODIFIER', 'MATHEMATICAL',
           'SUPERSCRIPT', 'SUBSCRIPT', 'CIRCLED', 'PARENTHESIZED', 'NEGATIVE',
           'SQUARED', 'FULLWIDTH LATIN', 'DOUBLE-STRUCK', 'SCRIPT', 'BLACK-LETTER',
           'SMALL CAPITAL', 'ROMAN NUMERAL', 'TURNED', 'IPA', 'PLANCK',
           'INFORMATION SOURCE', 'KELVIN', 'ANGSTROM', 'OHM', 'ALEF SYMBOL')
# Symbols and punctuation of scripts nobody here writes in.
FOREIGN = re.compile(r'^(ARABIC|SYRIAC|THAANA|NKO|SAMARITAN|MANDAIC|DEVANAGARI|BENGALI|GURMUKHI|'
                     r'GUJARATI|ORIYA|TAMIL|TELUGU|KANNADA|MALAYALAM|SINHALA|THAI|LAO|TIBETAN|'
                     r'MYANMAR|GEORGIAN|ETHIOPIC|CHEROKEE|CANADIAN|OGHAM|RUNIC|TAGALOG|HANUNOO|'
                     r'BUHID|TAGBANWA|KHMER|MONGOLIAN|LIMBU|TAI|NEW TAI|BUGINESE|BALINESE|SUNDANESE|'
                     r'BATAK|LEPCHA|OL CHIKI|VEDIC|CJK|IDEOGRAPHIC|HIRAGANA|KATAKANA|BOPOMOFO|HANGUL|'
                     r'KANBUN|YI|LISU|VAI|BAMUM|SYLOTI|PHAGS|SAURASHTRA|KAYAH|REJANG|JAVANESE|CHAM|'
                     r'MEETEI|ARMENIAN|HEBREW|NKO|ADLAM|AEGEAN|ANCIENT GREEK NUMBER|ANCIENT GREEK MUSICAL|'
                     r'BYZANTINE|GREEK VOCAL|GREEK INSTRUMENTAL|MUSICAL SYMBOL|TAI XUAN|COUNTING ROD|'
                     r'MAHJONG|DOMINO|SIGNWRITING|ZNAMENNY|SUTTON|EGYPTIAN|CUNEIFORM|LINEAR|CYPRIOT|'
                     r'PHOENICIAN|LYDIAN|KHAROSHTHI|OLD |AVESTAN|INSCRIPTIONAL|PSALTER|BRAHMI|KAITHI|'
                     r'SORA|CHAKMA|SHARADA|TAKRI|AHOM|TIRHUTA|MODI|GRANTHA|NEWA|SIDDHAM|MULTANI|'
                     r'KHOJKI|MAHAJANI|KHUDAWADI|DOGRA|NANDINAGARI|SOYOMBO|ZANABAZAR|BHAIKSUKI|'
                     r'MARCHEN|MASARAM|GUNJALA|MAKASAR|KAWI|TAMIL|INDIC|RUMI|SIYAQ|OTTOMAN|MAYAN|'
                     r'KAKTOVIK|GARAY|TODHRI|SUNUWAR|GURUNG|KIRAT|TULU|OL ONAL|MEDEFAIDRIN|NYIAKENG|'
                     r'WANCHO|TOTO|MIAO|PAHAWH|MENDE|BASSA|MRO|TANGSA|DUPLOYAN|NUSHU|KHITAN|TANGUT|'
                     r'ANATOLIAN|BALINESE|MODIFIER LETTER CHINESE|VITHKUQI|CYPRO|CHORASMIAN|ELYMAIC|'
                     r'SOGDIAN|HANIFI|YEZIDI|NABATAEAN|PALMYRENE|HATRAN|MANICHAEAN|PAU CIN|'
                     r'ZERO WIDTH NO-BREAK|IMPERIAL ARAMAIC|NAG MUNDARI|SHAVIAN|OSMANYA|OSAGE|DESERET|'
                     r'ELBASAN|CAUCASIAN|GOTHIC|UGARITIC|CARIAN|LYCIAN|MEROITIC|GLAGOLITIC|COPTIC|'
                     r'TIFINAGH|KANGXI|BRAILLE PATTERN DOTS-[0-9]{4,})')


def entities() -> dict[int, str]:
    best: dict[int, str] = {}
    for name, value in html.entities.html5.items():
        if name.endswith(';') and len(value) == 1:
            cp = ord(value)
            if cp not in best or (len(name), name.lower() != name) < (len(best[cp]), best[cp].lower() != best[cp]):
                best[cp] = name
    return best


def index() -> list[list]:
    ent = entities()
    rows = []
    for cp in range(0x20, 0x110000):
        c = chr(cp)
        cat = unicodedata.category(c)
        if cat in ('Cc', 'Cs', 'Co', 'Cn'):
            continue
        name = unicodedata.name(c, '')
        if not name or FOREIGN.match(name) or name.startswith(('VARIATION SELECTOR', 'TAG ')):
            continue
        if cat[0] in 'LM' and not name.startswith(LETTERS):
            continue
        row = [cp, name.lower()]
        if cp in ent:
            row.append('&' + ent[cp])
        rows.append(row)
    return rows


def stamp(html: str, name: str) -> str:
    digest = hashlib.sha256((SITE / name).read_bytes()).hexdigest()[:10]
    return re.sub(rf'{re.escape(name)}(\?v=[0-9a-f]+)?"', f'{name}?v={digest}"', html)


def main() -> int:
    rows = index()
    (SITE / 'unicode.json').write_text(
        json.dumps({'unicode': unicodedata.unidata_version, 'rows': rows,
                    'entities': {k: v for k, v in html.entities.html5.items() if k.endswith(';')}},
                   ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    # Classic scripts also work when index.html is opened directly in WebKit.
    unicode_data = (SITE / 'unicode.json').read_text(encoding='utf-8')
    emoji_data = (SITE / 'emoji.json').read_text(encoding='utf-8')
    (SITE / 'search-data.js').write_text(
        'window.zeichenSearchData = {"unicode":' + unicode_data + ',"emoji":' + emoji_data + '};\n',
        encoding='utf-8')
    layout = json.loads((HERE / 'mac-de.json').read_text(encoding='utf-8'))
    # Plain letters and digits need no shortcut.
    mac = {k: v for k, v in layout['chars'].items() if not (k.isalnum() and len(v) <= 3 and '⌥' not in v)}
    (SITE / 'keys.js').write_text(
        '// Generated by scripts/build.py from the German Mac keyboard layout.\n'
        'const MAC = ' + json.dumps(mac, ensure_ascii=False, sort_keys=True) + ';\n'
        'const KEYS = ' + json.dumps(layout['keys'], ensure_ascii=False, sort_keys=True) + ';\n', encoding='utf-8')
    page = SITE / 'index.html'
    html_text = page.read_text(encoding='utf-8')
    for name in ('zeichen.css', 'keys.js', 'zeichen.js', 'tools.js', 'search-data.js'):
        html_text = stamp(html_text, name)
    page.write_text(html_text, encoding='utf-8')
    sw = SITE / 'sw.js'
    worker = sw.read_text(encoding='utf-8')
    files = ['./', *re.findall(r'(?:src|href|data-index)="([^"/]+\.(?:css|js)\?v=[0-9a-f]+)"', html_text),
             'webfonts/inter-latin.woff2']
    worker = re.sub(r'const FILES = .*?;', 'const FILES = ' + json.dumps(files) + ';', worker)
    template = re.sub(r"const VERSION = '[^']*';", "const VERSION = '';", worker)
    release = hashlib.sha256((html_text + template).encode())
    release.update((SITE / 'webfonts/inter-latin.woff2').read_bytes())
    sw.write_text(template.replace("const VERSION = '';", f"const VERSION = '{release.hexdigest()[:10]}';"),
                  encoding='utf-8')
    size = (SITE / 'unicode.json').stat().st_size // 1024
    print(f'{len(rows)} characters (Unicode {unicodedata.unidata_version}), unicode.json {size} KB, '
          f'{len(mac)} Mac shortcuts.')
    return 0


if __name__ == '__main__':
    sys.exit(main())

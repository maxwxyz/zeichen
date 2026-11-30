"""Refresh emoji.json from emojibase-data 18.0.0.tgz and the Teams Markdown reference.

Usage: python3 scripts/import_emoji.py package.tgz teams-reactions-reference.md
The regular offline build uses the checked-in result. See PLAN.md for sources.
"""
import argparse
from collections import defaultdict
import hashlib
import json
from pathlib import Path
import re
import tarfile

HERE = Path(__file__).resolve().parent
PACKAGE_SHA = 'ed207c64f31baab5db419686135be3696bbd196a88228a3564383d7918db8f34'
TEAMS_SHA = 'df4aaa4433cbf9e63a89f0fd6678ac58eb8c247014be42abaf47a288e5c82a7d'

# Selected AppleName entries (CoreEmoji, de/en), Samsung Community names and Windows design names.
VENDOR = {
    'apple': {'🙏': ['zusammengepresste Hände', 'hands pressed together'], '💩': ['Hundehaufen'],
              '🙈': ['Affe (nichts Böses sehen)'], '🎉': ['Konfettikanone'], '🥳': ['Party-Gesicht'],
              '😋': ['lächelndes, die Lippen leckendes Gesicht', 'smiling face licking lips'],
              '🤗': ['Gesicht mit Umarmung'], '🧑‍💻': ['Technolog:in'], '🤟': ['I love you']},
    'samsung': {'🤪': ['grinning-face-with-one-large-and-one-small-eye'], '🤯': ['shocked-face-with-exploding-head'],
                '🤬': ['serious-face-with-symbols-covering-mouth'], '🖖': ['raised-hand-with-part-between-middle-and-ring-fingers'],
                '🤟': ['i-love-you-hand'], '🤞': ['hand-with-index-and-middle-fingers-crossed']},
    'windows': {'📎': ['Clippy', 'Karl Klammer'], '🫣': ['face with peeking eye'],
                '👀': ['eyes'], '🫡': ['saluting face']},
}
COMMON_NAMES = {'🇪🇺': ['Europa', 'Europaflagge', 'EU-Flagge', 'europäische Flagge'], '❤️': ['Herz']}
COMMON = {'🙏': ['beten', 'danke', 'high five'], '😂': ['Lachtränen', 'Tränen lachen'],
          '😄': ['lachender Smiley', 'lachendes Gesicht'], '☹️': ['trauriges Gesicht', 'trauriger Smiley'],
          '🇩🇪': ['Deutschlandflagge', 'Deutschlandfahne', 'deutsche Flagge'],
          '💩': ['Kackhaufen', 'Häufchen'], '👍': ['Daumenhoch', 'gefällt mir'],
          '👎': ['Daumenrunter', 'gefällt mir nicht'], '🎉': ['Feier', 'Konfetti'], '🤦': ['fremdschämen'], '📱': ['Handy', 'iPhone', 'Samsung Galaxy']}


def verified(path, digest):
    if hashlib.sha256(path.read_bytes()).hexdigest() != digest:
        raise ValueError(f'Unerwarteter Datenstand: {path}')


def teams_names(source):
    names = defaultdict(list)
    for line in source.splitlines():
        match = re.match(r'^\|\s*(\S+)\s*\|\s*\*\*(.+?)\*\*\s*\|\s*`([^`]+)`\s*\|(.*)', line)
        if match:
            glyph, label, reaction, variants = match.groups()
            names[glyph.replace('\ufe0f', '')].extend([label, reaction])
            for char, alias in re.findall(r'(\S+)\s*-\s*`([^`]+)`', variants):
                # Some source cells repeat the base glyph next to a tone-specific ID.
                tone = re.search(r'-tone([1-5])$', alias)
                if tone and char == glyph:
                    char = glyph[0] + chr(0x1F3FA + int(tone[1])) + glyph[1:]
                names[char.replace('\ufe0f', '')].append(alias)
    return names


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    sources = HERE / 'sources'
    parser.add_argument('package', type=Path, nargs='?', default=sources / 'emojibase-data-18.0.0.tgz')
    parser.add_argument('teams', type=Path, nargs='?', default=sources / 'teams-reactions-reference.md')
    paths = parser.parse_args()
    verified(paths.package, PACKAGE_SHA)
    verified(paths.teams, TEAMS_SHA)
    teams = teams_names(paths.teams.read_text())
    with tarfile.open(paths.package) as archive:
        def read(name):
            return json.load(archive.extractfile(f'package/{name}.json'))

        de, en = read('de/data'), read('en/data')
        groups = read('meta/groups')['groups']
        shortcodes = {source: read('en/shortcodes/' + preset) for source, preset in
                      [('discord', 'joypixels'), ('slack', 'iamcal'), ('github', 'github')]}
        license_text = archive.extractfile('package/LICENSE').read().decode()

    def entry(d, e):
        key, glyph = d['hexcode'], d['emoji']
        assert e['hexcode'] == key
        tags = d.get('tags', []) + e.get('tags', []) + COMMON.get(glyph, [])
        aliases = {}
        if glyph in COMMON_NAMES:
            aliases['de'] = COMMON_NAMES[glyph]
        if faces := d.get('emoticon'):
            aliases['emoticon'] = faces if isinstance(faces, list) else [faces]
        for source, codes in shortcodes.items():
            values = codes.get(key, [])
            if values:
                aliases[source] = [values] if isinstance(values, str) else values
        for source, names in VENDOR.items():
            if glyph in names:
                aliases[source] = names[glyph]
        if values := teams.get(glyph.replace('\ufe0f', '')):
            aliases['teams'] = list(dict.fromkeys(values))
        row = [glyph, d['label'], e['label'], list(dict.fromkeys(tags)), aliases]
        if children := d.get('skins'):
            row.append([entry(ds, es) for ds, es in zip(children, e['skins'], strict=True)])
        return row

    rows = [entry(d, e) for d, e in zip(de, en, strict=True) if 'order' in d]
    flags = [row['emoji'] for row in de if groups.get(str(row.get('group'))) == 'flags' and 'order' in row]
    data = {'flags': flags, 'version': 'emojibase-data 18.0.0', 'credits': [
        license_text, (HERE / 'UNICODE-LICENSE.txt').read_text(encoding='utf-8'),
        'Teams names and IDs adapted from Microsoft Learn (CC BY 4.0), '
        'https://learn.microsoft.com/en-us/microsoftteams/platform/agents-in-teams/teams-reactions-reference '
        'https://creativecommons.org/licenses/by/4.0/'], 'rows': rows}
    out = HERE.parent / 'emoji.json'
    out.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    print(f'{len(rows)} Grundeinträge, {sum(1 + len(r[5]) if len(r) > 5 else 1 for r in rows)} mit Varianten')


if __name__ == '__main__':
    main()

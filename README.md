# Zeichen & Regeln

Persönliches Nachschlagewerk für Sonderzeichen, Emoji, Schreibregeln und Textwerkzeuge. Zum Benutzen genügt ein Doppelklick auf [index.html](index.html). Suche, Schrift und Daten liegen im Repository. Auch ein frisch geklontes Repository ist sofort benutzbar.

## Was kommt auf den Server?

Das zuletzt als Release bereitgestellte **[zeichen.zip direkt herunterladen](https://github.com/maxwxyz/zeichen/releases/latest/download/zeichen.zip)**. Für deinen aktuellen Arbeitsstand erzeugt `make release` dieselbe Paketstruktur lokal.

**Entpacke `zeichen.zip` und lade seinen Inhalt direkt in den Serverordner `/zeichen/` hoch.**

```text
.htaccess
index.html
zeichen.css
zeichen.js
tools.js
keys.js
sw.js
search-data.js
unicode.json
emoji.json
webfonts/
  inter-latin.woff2
  OFL.txt
```

Im Upload-Programm die Anzeige versteckter Dateien einschalten, damit die Datei `.htaccess` mitübertragen wird. Beim Aktualisieren zuerst die Schrift, Daten und Skripte übertragen, danach `index.html` und zuletzt `sw.js`. Die JSON-Dateien unterstützen frühere Seitenstände. Der Upload benötigt ausschließlich den oben gezeigten Paketinhalt.

## Suche

Tippen startet die Suche von überall auf der Seite, ebenso `/`, ⌘F bzw. Strg+F und ⌘K. Gesucht wird nach deutschen und englischen Namen, Umgangsnamen (Klammeraffe, Spiegelstrich), Zeichen, Codes (`U+2013`, `&ndash;`, `\alpha`, `alt+0150`, `⌥-`), Kürzeln (`+-`, `->`) und Emoji-Kurzcodes. Oben erscheinen Vorschläge: Datum und Uhrzeit (`datum`, `jetzt`), Umrechnungen (`10 cm in m`), Formeln (`U = R*I^2`), verbesserter Text und eigene Textbausteine. Rechtsklick oder ⌘D bzw. Strg+D setzt Favoriten.

## App für macOS, Windows und Linux

Dieselbe Suche gibt es als App im Hintergrund: ⌃⌥Z bzw. Strg+Alt+Z öffnet in jeder App ein Suchfenster an der Einfügemarke und fügt das gewählte Zeichen ein oder kopiert es. Aufbau, Bauen und Grenzen stehen in [app/README.md](app/README.md).

## Bauen und prüfen

Aus dem Repository-Stamm aufrufen. Der Build verwendet Python 3.14 und dessen Unicode-Daten. Für die JavaScript-Syntaxprüfung werden Node.js und für die Sammelbefehle Make benötigt. Die Python-Skripte verwenden die Standardbibliothek.

| Befehl | Ergebnis |
| --- | --- |
| `make build` | Erzeugt Unicode-Index, Emoji-Suchpaket, Tastaturlayout, Versionsstempel und Offline-Manifest. |
| `make test` | Baut die Seite und prüft JavaScript, Asset-Versionen, Cache und Indexierungsausschluss. |
| `make browser-test` | Öffnet die Seite auf macOS in WebKit und prüft Suche, Navigation und Textwerkzeuge. Benötigt Swift und die Xcode Command Line Tools. |
| `make release` | Baut und prüft die Seite und erzeugt das fertige `dist/zeichen.zip`. |
| `python3 scripts/import_emoji.py` | Erzeugt `emoji.json` erneut aus den mitgelieferten, per SHA-256 geprüften Originaldaten. Danach `make release` ausführen. |

Für einen HTTP-Test lokal das Upload-ZIP in ein leeres Verzeichnis entpacken und dort `python3 -m http.server 8000 --bind 127.0.0.1` starten. Im Browser `http://localhost:8000/` öffnen. Der Service Worker funktioniert auf localhost und über HTTPS. Die Suchoberfläche unterstützt auch lokale Datei-URLs.

## GitHub und manueller Upload

Der [GitHub-Workflow](.github/workflows/build.yml) läuft bei Pushes auf `main`, bei Pull Requests und bei manuellem Start. Er läuft auf Linux, baut den Datenbestand erneut, prüft JavaScript, Versionsstempel und Paketinhalt sowie Abweichungen vom eingecheckten Stand und hinterlegt das ZIP drei Tage lang als Artefakt **zeichen-upload**. Den WebKit-Browsertest führt er nicht aus, weil der macOS braucht und macOS-Runner bei privaten Repositorys die freien Minuten zehnfach verbrauchen. Vor einem Upload deshalb lokal `make browser-test` ausführen.

In GitHub unter **Actions → Zeichen prüfen und Upload-ZIP bauen → erfolgreicher Lauf → Artifacts** das Artefakt herunterladen. Das GitHub-Downloadarchiv enthält `zeichen.zip`. Dieses innere ZIP entpacken und seinen Inhalt wie oben beschrieben übertragen. Alternativ erzeugt `make release` das Upload-ZIP direkt auf deinem Rechner. Der Webserver-Upload erfolgt manuell.

Ein Release entsteht über einen Tag: `git tag v1.2.0 && git push origin v1.2.0`. Dann baut der Workflow **App für macOS, Windows und Linux bauen** die App für alle drei Systeme mit dieser Versionsnummer und die Seite und legt `zeichen.zip`, DMG, Windows-Installer, portable Windows-Version (ZIP), DEB und AppImage als GitHub-Release ab. Releases bleiben, bis sie gelöscht werden; die Artefakte der Läufe verfallen nach wenigen Tagen.

Das private GitHub-Repository schützt den Quellcode auf GitHub. Die Website liefert eine `noindex`-Anweisung mit. Bei einem Upload auf einen öffentlich erreichbaren Server bleibt die Seite über ihre URL abrufbar.

## Pflege

- Inhalt, Bedienlogik und Gestaltung stehen in `index.html`, `zeichen.js`, `tools.js` und `zeichen.css`. Die vorgebauten Dateien werden zusammen mit ihren Quellen eingecheckt.
- Die Originaldaten für den Emoji-Import liegen unter `scripts/sources/`. Das deutsche Mac-Tastaturlayout ist in `scripts/mac-de.json` eingecheckt. Auf macOS kann es mit `scripts/mac-layout.swift` neu ausgelesen werden.
- Herkunft, Regelwerke, bisherige Befunde und Abnahmekriterien stehen im [Plan und Review](PLAN.md). Die [Pflegehinweise](AGENTS.md) gelten für Änderungen im Repository.
- Inter wird unter der [SIL Open Font License](webfonts/OFL.txt) ausgeliefert. Die Emoji-Daten enthalten ihren Lizenz- und Quellenvermerk unter `credits` in `emoji.json`. Die [Unicode-Lizenz](scripts/UNICODE-LICENSE.txt) liegt bei.

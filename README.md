# Zeichen & Regeln

Persönliches Nachschlagewerk für Sonderzeichen, Emoji, Schreibregeln und Textwerkzeuge. Zum Benutzen genügt ein Doppelklick auf [index.html](index.html). Suche, Schrift und Daten liegen im Repository. Auch ein frisch geklontes Repository ist sofort benutzbar.

## Was kommt auf den Server?

Das zuletzt als Release bereitgestellte **[zeichen.zip direkt herunterladen](https://github.com/maxwxyz/zeichen/releases/latest/download/zeichen.zip)**. Für deinen aktuellen Arbeitsstand erzeugt `make release` dieselbe Paketstruktur lokal.

**Entpacke `zeichen.zip` und lade seinen Inhalt direkt in den Serverordner `/zeichen/` hoch.**

Bis zum 1. Dezember 2026 hieß die Seite „Docs“ und lag unter `/docs/`. Die Hauptseite (`personal-website`) leitet `/docs/` dauerhaft auf `/zeichen/` um und liefert unter `/docs/sw.js` einen Service Worker, der die alte Offline-Kopie entfernt. Gespeicherte Favoriten und Einstellungen übernimmt die Seite automatisch. Danach liegt die Startdatei unter `/zeichen/index.html`. Das ZIP enthält zwölf Dateien.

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

Der [GitHub-Workflow](.github/workflows/build.yml) läuft bei Pushes auf `main`, bei Pull Requests und bei manuellem Start. Er läuft auf Linux, baut den Datenbestand erneut, prüft JavaScript, Versionsstempel und Paketinhalt sowie Abweichungen vom eingecheckten Stand und hinterlegt das ZIP als Artefakt **zeichen-upload**. Den WebKit-Browsertest führt er nicht aus, weil der macOS braucht und macOS-Runner bei privaten Repositorys die freien Minuten zehnfach verbrauchen. Vor einem Upload deshalb lokal `make browser-test` ausführen.

In GitHub unter **Actions → Zeichen prüfen und Upload-ZIP bauen → erfolgreicher Lauf → Artifacts** das Artefakt herunterladen. Das GitHub-Downloadarchiv enthält `zeichen.zip`. Dieses innere ZIP entpacken und seinen Inhalt wie oben beschrieben übertragen. Alternativ erzeugt `make release` das Upload-ZIP direkt auf deinem Rechner. Der Webserver-Upload erfolgt manuell.

Das private GitHub-Repository schützt den Quellcode auf GitHub. Die Website liefert eine `noindex`-Anweisung mit. Bei einem Upload auf einen öffentlich erreichbaren Server bleibt die Seite über ihre URL abrufbar.

## Pflege

- Inhalt, Bedienlogik und Gestaltung stehen in `index.html`, `zeichen.js`, `tools.js` und `zeichen.css`. Die vorgebauten Dateien werden zusammen mit ihren Quellen eingecheckt.
- Die Originaldaten für den Emoji-Import liegen unter `scripts/sources/`. Das deutsche Mac-Tastaturlayout ist in `scripts/mac-de.json` eingecheckt. Auf macOS kann es mit `scripts/mac-layout.swift` neu ausgelesen werden.
- Herkunft, Regelwerke, bisherige Befunde und Abnahmekriterien stehen im [Plan und Review](PLAN.md). Die [Pflegehinweise](AGENTS.md) gelten für Änderungen im Repository.
- Inter wird unter der [SIL Open Font License](webfonts/OFL.txt) ausgeliefert. Die Emoji-Daten enthalten ihren Lizenz- und Quellenvermerk unter `credits` in `emoji.json`. Die [Unicode-Lizenz](scripts/UNICODE-LICENSE.txt) liegt bei.

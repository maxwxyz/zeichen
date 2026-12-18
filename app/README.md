# Zeichen als App

Die App läuft im Hintergrund, auf dem Mac in der Menüleiste, unter Windows und Linux im Infobereich der Taskleiste. Die Tastenkombination öffnet in jeder App ein kleines Suchfenster:

| System | Tastenkombination |
| --- | --- |
| macOS | ⌃ ⌥ Z |
| Windows, Linux | Strg + Alt + Z |

Der erste Treffer ist vorausgewählt: Enter fügt ihn ein. Die Fußzeile nennt Zeichen, Namen, Unicode und Tastenkürzel dieses Systems für den gewählten Treffer und die wichtigsten Tasten; in schmalen Fenstern nur Namen und Tasten. Das Fenster lässt sich an der Ecke unten rechts größer ziehen; die Größe bleibt gespeichert (`fenster.txt`). Regeln zeigt die App nicht, die bleiben auf der Website; verbesserter Text erscheint weiter als Vorschlag.

Runde Ecken: macOS und Linux zeichnen das Fenster durchsichtig und runden es per CSS (`tauri.macos.conf.json`, `tauri.linux.conf.json`; auf macOS mit `macOSPrivateApi`). Windows 11 rundet das rahmenlose Fenster selbst (DWM), Windows 10 bleibt eckig.

Textgröße: Die App übernimmt die Textgröße des Systems. Windows: Bedienungshilfen → Textgröße. Linux: GNOME-Textskalierung. macOS hat keine allgemeine Textgröße, die Apps auslesen können; die App richtet sich dort nach der Größe der Systemschrift (`-apple-system-body`), die normalerweise gleich bleibt. Die Bildschirmskalierung wenden alle Systeme ohnehin an.

Tippen sucht wie auf der Website (Name, Zeichen, `+-`, `U+2013`, `⌥-`, `\alpha`, Emoji). Ohne Eingabe stehen oben die neun zuletzt genutzten Zeichen („Zuletzt“), dann die Favoriten und darunter die übrigen häufig genutzten („Häufig“). Pfeiltasten wählen, Enter oder Klick übernimmt, Esc leert die Suche und schließt beim zweiten Mal.

- **⌘1–9 bzw. Strg+1–9** nimmt direkt einen der ersten neun Treffer, ohne Suche einen der ersten neun Favoriten. Solange ⌘ bzw. Strg gedrückt ist, stehen die Nummern an den Zeichen.
- **Sammeln:** Umschalt+Enter oder Umschalt-Klick legt ein Zeichen in die Sammlung über den Treffern; Enter oder „Einfügen“ fügt alle zusammen ein, Esc leert die Sammlung.
- **Nur kopieren:** Kann die App nicht einfügen (kein Textfeld, keine Freigabe, Linux), zeigt das Fenster kurz „Kopiert – mit ⌘V einfügen“ bzw. Strg+V, bevor es schließt.
- **Erster Start:** Das Fenster öffnet sich in der Bildschirmmitte mit einer Kurzanleitung (gemerkt in `willkommen.txt`). Später steht sie in den Einstellungen.

- **War ein Textfeld aktiv,** öffnet sich das Fenster an der Einfügemarke und die Auswahl wird dort eingefügt. Einzeilige Texte werden direkt getippt, die Zwischenablage bleibt unberührt. Mehrzeilige Texte gehen über die Zwischenablage; danach kommt ihr vorheriger Inhalt zurück (Text, Bild oder Dateien), aber nur, wenn in der Zwischenablage noch der eingefügte Text liegt. Was in der Wartezeit neu kopiert wurde, bleibt. Lässt sich der vorherige Inhalt nicht verlustfrei sichern (formatierter Text, Bild mit Text), wird getippt.
- **Getippt wird nur in das Programm, das beim Drücken der Tastenkombination vorn war.** Kommt in der Zwischenzeit ein anderes Fenster nach vorn, legt die App den Text nur in die Zwischenablage. In den Verlauf („Häufig“) kommt nur, was eingefügt oder kopiert wurde.
- **Die Fußzeile nennt die wirksame Aktion:** „Einfügen“ oder „Kopieren“ (kein Textfeld erkannt oder keine Freigabe), dazu die gerade wirksamen Tasten.
- **Sonst** öffnet es sich am Mauszeiger, und die Auswahl liegt in der Zwischenablage.
- **War Text markiert** (macOS), steht er gleich in der Suche. Die Vorschläge oben ersetzen ihn: Formel, verbesserter Text, Schriftstile. Unter Windows und Linux nicht, weil die App dort einen Kopierbefehl senden müsste, während Strg+Alt noch gedrückt sind.

Weitere Vorschläge erscheinen beim Tippen: `datum`, `uhrzeit` und `jetzt` (im Format der Systemsprache), Umrechnungen wie `10 cm in m`, Formeln wie `U = R*I^2` und eigene Textbausteine.

**Favoriten** setzt oder entfernt ein Rechtsklick oder ⌘D bzw. Strg+D auf ein Zeichen. „Favoriten bearbeiten“ im Fenster: Klick entfernt, Ziehen sortiert. **Textbausteine** (Kürzel und Text) über den Knopf im Fenster oder „Textbausteine bearbeiten …“ im Menü; sie werden über ihr Kürzel gesucht. Beides speichert die App nur auf diesem Gerät, getrennt vom Browser. **Sichern** in den Einstellungen legt beides als `Zeichen-Daten-JJJJ-MM-TT.json` in den Download-Ordner; **Laden** ergänzt aus so einer Datei, was noch fehlt, und überschreibt nichts. Die Website hat dieselben Knöpfe unter Favoriten, so lassen sich Favoriten zwischen Browser, App und Rechnern mitnehmen.

## Einstellungen

Der Knopf „Einstellungen“ im Fenster und „Einstellungen …“ im Menü öffnen:

- **Fenster öffnen mit:** eine der festen Kombinationen oder **Eigene aufnehmen**: die nächste Taste mit zwei Sondertasten, darunter ⌃, ⌥ oder ⌘ (Strg, Alt oder Win), wird die neue Kombination. Kombinationen, die ein Zeichen tippen (⌥ allein auf dem Mac, AltGr unter Windows), lehnt die App ab, damit z. B. @ und € tippbar bleiben. Erlaubt sind Buchstaben, Ziffern, F1–F12, Leertaste, Punkt und Komma. Ist sie schon belegt, bleibt die bisherige, und die App sagt es. Gespeichert in `tastenkombination.txt`.
- **Emoji-Hautton** für Emoji in der Suche
- **Symbol in der Menüleiste** bzw. im Infobereich: Kontur oder farbig
- **Beim Anmelden starten**
- **Favoriten und Textbausteine** sichern und laden
- **Kurzanleitung**

## Menü

Das Symbol in der Menüleiste bzw. im Infobereich öffnet ein Menü:

- **Zeichen öffnen** mit der aktuellen Tastenkombination
- **Textbausteine bearbeiten …**
- **Einstellungen …**
- **Tastenkombination:** ⌃⌥ bzw. Strg+Alt mit Z (Standard), G, Punkt oder Leertaste, oder **Eigene …** (öffnet die Einstellungen). Die Wahl bleibt gespeichert (`tastenkombination.txt` im Einstellungsordner der App). Ist eine Kombination schon belegt, bleibt die bisherige (beim Start ersatzweise Z, ohne die gespeicherte Wahl zu überschreiben). Auf dem Mac schaltet ⌃⌥ Leertaste bei mehreren Eingabequellen auch die Tastatur um.
- **Symbol in der Menüleiste bzw. im Infobereich:** „Kontur“ (Standard) oder „Farbig“. Die Kontur passt sich an: auf dem Mac färbt das System sie wie seine eigenen Symbole, unter Windows richtet sie sich nach der Farbe der Taskleiste, unter Linux nach dem hellen oder dunklen Stil des Desktops. Gespeichert in `symbol.txt`.
- **Beim Anmelden starten:** trägt die App beim System ein (macOS: Startobjekt unter `~/Library/LaunchAgents`, Windows: Autostart in der Registry, Linux: Eintrag unter `~/.config/autostart`).
- **Verwendete Bibliotheken** mit Lizenz, je mit Link auf die Seite der Bibliothek, und **© Max Wilfinger** mit dem Jahr des Builds
- **Beenden**

Tastenlage: Der Mac registriert eine Taste nach ihrer Position, Windows und Linux nach ihrem Aufdruck. Die festen Kombinationen berücksichtigen das (Z ist auf dem Mac `KeyY`). Eine eigene Kombination übernimmt deshalb auf dem Mac die Position der gedrückten Taste (`code`), unter Windows und Linux ihren Tastencode (`keyCode`), sodass sie auf der gedrückten Taste landet. Die Beschriftung auf dem Mac nimmt bei ⌥ das deutsche Layout an (Y und Z getauscht).

## Was je System geht

| | macOS | Windows | Linux |
| --- | --- | --- | --- |
| Fenster an der Einfügemarke | in den meisten Apps; in Browsern und Electron-Apps teils am Mauszeiger | in klassischen Textfeldern (Office, Editor) und einzeiligen Feldern in Browsern und Teams; in großen Textbereichen am Mauszeiger | am Mauszeiger |
| Direkt einfügen | ja | ja: klassische Textfelder über die Einfügemarke, Browser, Teams, Electron- und moderne Apps über UI Automation; unklare Felder bekommen den Text eingefügt und zusätzlich in die Zwischenablage | nein, nur kopieren |

macOS fragt beim ersten Start nach der Freigabe unter **Systemeinstellungen → Datenschutz & Sicherheit → Bedienungshilfen**. Fehlt sie, zeigt das Fenster einen Hinweis, und die App kopiert nur. Weil die App nur ad hoc signiert ist, bindet macOS die Freigabe an genau einen Build: Nach einem Update steht der Schalter noch auf ein, gilt aber nicht mehr. Der Knopf „Freigabe erneuern“ entfernt dann den alten Eintrag (`tccutil reset Accessibility com.maxwilfinger.zeichen`), macOS fragt neu, und der Schalter muss wieder eingeschaltet werden. Dauerhaft hilft nur eine Signatur mit Developer-ID.

Mindestens macOS 12.3: Die Seite braucht WebKit ab Safari 15.4 (`Object.hasOwn`, `:has()`). Ältere WebKit-Fassungen ohne `light-dark()` bekommen dieselbe Farbpalette über Medienabfragen.

Electron-Apps (Slack, VS Code, Claude) bittet die App, ihre Textfelder zu melden. Meldet eine App kein Feld (etwa Firefox, bevor dessen Bedienungshilfen laufen), fügt sie trotzdem ein und legt den Text zusätzlich in die Zwischenablage. Unter Linux mit Wayland verlangt die Tastenkombination je nach Desktop eine Bestätigung des Systems.

Die Kombination ist für eine deutsche Tastatur eingestellt: Auf dem Mac zählt die Position der Taste, deshalb steht im Code die Y-Position einer US-Tastatur. Weitere Kombinationen kommen in `src-tauri/src/main.rs` in die Liste `SHORTCUTS`.

## Aufbau

Die App zeigt dieselbe Seite wie die Website im App-Modus (`index.html?app`): nur Suchfeld, Favoriten und Zeichentreffer. Suche, Daten, Favoriten und Codes gibt es dadurch nur einmal. Die App hat eigene Favoriten, getrennt vom Browser.

| Pfad | Inhalt |
| --- | --- |
| `src-tauri/src/main.rs` | Tastenkombination, Fenster, Infobereich, Einfügen oder Kopieren |
| `src-tauri/src/platform/` | Einfügemarke finden und Fokus zurückgeben, je System |
| `src-tauri/tauri.conf.json` | Fenster, Sicherheitsregeln, Paket |
| `tray/` | Quellen der Kontur-Symbole (dunkel und hell), daraus `src-tauri/icons/tray/` |
| `icon.svg` | Favicon der Website (aus `index.html`), Quelle der App-Symbole: `npx tauri icon icon.svg` |
| `web/` | Kopie der Seite, erzeugt von `scripts/app_web.py`, nicht eingecheckt |

## Bauen

Voraussetzungen: Rust (`brew install rust` oder rustup), Node.js und Python 3.14. Unter Linux zusätzlich die Pakete aus dem App-Workflow.

```bash
make app-dev    # App zum Ausprobieren starten
make app        # fertiges Paket bauen
```

`make app` erzeugt auf dem Mac `app/src-tauri/target/release/bundle/macos/Zeichen.app`; zum Installieren in den Ordner Programme ziehen. Ein DMG-Abbild baut nur der Workflow, weil sein Skript lokal die Erlaubnis bräuchte, den Finder zu steuern. Windows- und Linux-Pakete entstehen auf dem jeweiligen System oder über den Workflow **App für macOS, Windows und Linux bauen** (von Hand gestartet baut er Windows und Linux, macOS auf Wunsch; die Pakete liegen sieben Tage unter Artifacts). Ein Tag wie `v1.2.0` baut alle drei Systeme und stellt sie mit der Seite als Release bereit. Für Windows gibt es neben dem Installer eine portable ZIP (`Zeichen.exe` ohne Installation; braucht WebView2, das Windows 10 und 11 mitbringen). Auch sie speichert Einstellungen und Favoriten im Benutzerordner (`AppData`), und „Beim Anmelden starten“ zeigt auf den Ort der exe: nach dem Verschieben neu einschalten.

Die Pakete sind nicht signiert. macOS warnt deshalb beim ersten Öffnen: im Finder per Rechtsklick → Öffnen bestätigen. Windows zeigt einen SmartScreen-Hinweis: „Weitere Informationen“ → „Trotzdem ausführen“.


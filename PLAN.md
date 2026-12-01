# Review und Umsetzungsplan für Zeichen & Regeln

Stand 30. November 2026. Unter `zeichen/` liegen ein Nachschlagewerk und seine Werkzeuge in einer gemeinsamen HTML-Seite.

| Priorität | Befund | Umsetzung und Abnahme |
| --- | --- | --- |
| 1 | Der Unicode-Index speichert einen Codepunkt je Eintrag. Mehrteilige Emoji fehlen als Suchtreffer, die deutschen Übersetzungen decken nur einige englische Wörter ab. | Deutschen und englischen Emoji-Index mit Stichwörtern, Chatkürzeln und ausgewählten Herstellernamen lokal ausliefern. Eine Flagge, ein Hautton und eine ZWJ-Folge müssen sich als Ganzes finden, kopieren und als Favorit speichern lassen. |
| 1 | Ungültige numerische Codes und Direktlinks gelangen ungeprüft zu `fromCodePoint`. HTML-Entitäten werden ohne Beachtung der Großschreibung gesucht. | Unicode-Skalarwerte prüfen, vollständige Codepunktfolgen unterstützen und benannte HTML-Referenzen mit korrekter Großschreibung auflösen. |
| 1 | Der Service Worker löscht beim Aktivieren auch Caches anderer Werkzeuge. Nach einem Ladefehler meldet die Suche weiterhin einen Ladevorgang. | Einen eigenen Cache verwenden, Einstieg und Suchdaten offline prüfen, Fehler mit einer erneuten Lademöglichkeit anzeigen. |
| 2 | Die Detailleiste teilt auf kleinen Bildschirmen den Platz für den Namen mit vier Knöpfen. Die Suche erklärt ihre Möglichkeiten erst nach der Eingabe. | Namen und Aktionen mobil auf getrennte Zeilen legen, geeignete Tippflächen schaffen und Beispielsuchen direkt bei der Emoji-Sammlung anbieten. |
| 2 | Der Umrechner kann Hex- und Binäreingaben als Zahl plus Einheit lesen und bei unbekannten Zieleinheiten andere Ergebnisse anzeigen. Die SI-Tabelle lässt den Nullpunktversatz bei Celsius offen. | Zahlenbasen und Ziele explizit auswerten. Temperaturbeispiel und Zahlenwerte in beiden Richtungen prüfen. |

## Vergleich

SYMBL gruppiert Zeichen nach ihrem Verwendungszweck und bietet häufige Symbole direkt zum Kopieren an. Zeichen hat dafür bereits Sammlungen, Favoriten und häufig kopierte Zeichen. Eine zusätzliche Einstiegsmöglichkeit fehlt bei der Emoji-Suche. [SYMBL](https://symbl.cc/de/)

amp-what macht die Suche mit anklickbaren Beispielen sichtbar und verbindet die gefundene Darstellung mit ihren Kodierungen. In Zeichen bieten sich dafür dieselbe Suchzeile und die vorhandene Detailleiste an. [amp-what](https://www.amp-what.com/)

## Prüfung

- Suche per Wort, Alias, eingefügtem Emoji, HTML-Entität und Codepunktfolge. Für exakte Kürzel den ersten Treffer prüfen.
- Kopieren, Favoriten, Detail-Link, Tastatur, leere Ergebnisse und unterbrochenes Laden prüfen.
- Detailleiste bei 320 px und in breiten Fenstern ansehen, Hell und Dunkel prüfen. Offline über den Service Worker erneut öffnen.
- Texte und Werkzeuge anhand konkreter Beispiele prüfen. Eine vollständige Normprüfung aller Schreib- und Zitierstile würde Zugriff auf die jeweiligen Normtexte erfordern.

## Daten und Pflege

- Deutsche und englische Kurzbezeichnungen, Stichwörter, Flaggen, Berufs- und Hautvarianten stammen aus Emojibase. Das Paket bündelt Unicode/CLDR sowie Shortcodes. Für Discord dient das JoyPixels-Preset, für Slack das iamcal-Preset. Diese beiden Zuordnungen sind Community-Daten. [Datensätze](https://emojibase.dev/zeichen/datasets/) · [Shortcode-Presets](https://emojibase.dev/zeichen/shortcodes/)
- Bei Teams durchsucht die Seite die veröffentlichten englischen Namen und Reaktions-IDs mit Unicode-Entsprechung. Die Detailleiste nennt sie als Suchnamen. Einige benutzerdefinierte Reaktionen teilen sich ein Unicode-Ersatzzeichen. Beim Kopieren entsteht dieses Zeichen. [Microsoft Teams](https://learn.microsoft.com/en-us/microsoftteams/platform/agents-in-teams/teams-reactions-reference)
- Die zusätzlichen Apple-Begriffe sind eine Auswahl aus den deutschen und englischen `AppleName.strings` von CoreEmoji auf macOS sowie Apples Beschreibung der „I love you“-Geste. „iPhone“ und „iOS“ sind Suchpräfixe für Apple. Die Samsung-Aliasse stammen aus der Samsung Community. Eine vollständige Liste der Suchwörter der Galaxy-Tastatur liegt hier nicht vor. Windows-Beispiele umfassen „Clippy“ für 📎. [Apple](https://www.apple.com/mu/newsroom/2017/10/apple-reveals-new-emoji-coming-to-iphone-and-ipad-including-i-love-you/) · [Samsung Community](https://eu.community.samsung.com/t5/util/emoticonspopuppage) · [Windows](https://blogs.windows.com/windows-insider/2021/10/14/announcing-windows-11-insider-preview-build-22478/)
- Die Celsius-Tabelle zeigt die Umrechnung zwischen Temperaturwerten. Für Temperaturdifferenzen entsprechen 1 °C und 1 K einander. [BIPM, SI-Broschüre](https://www.bipm.org/en/publications/si-brochure)

Der Ordner `scripts/sources/` enthält das [Emojibase-Archiv 18.0.0](https://registry.npmjs.org/emojibase-data/-/emojibase-data-18.0.0.tgz) und den [Teams-Quelldatensatz](https://raw.githubusercontent.com/MicrosoftDocs/msteams-docs/5f4b944ac8745bf0ca3d0e583a5fc7dfa02eca63/msteams-platform/agents-in-teams/teams-reactions-reference.md). Zur Reproduktion im Repository ausführen:

```sh
python3 scripts/import_emoji.py
python3 scripts/build.py
```

Der Import prüft die SHA-256-Prüfsummen beider Eingaben. Im normalen Build wird der mitgelieferte Emoji-Index verwendet. Die Seite funktioniert ohne externe Dienste.

## Erweiterung um den Hautton

Eine lokale Voreinstellung gilt für die Emoji-Sammlung und allgemeine Suchtreffer. „Alle Hauttöne“ zeigt die verfügbaren Varianten. Ein gewählter Hautton setzt nur im Katalog vorhandene Folgen ein. Ausdrücklich eingegebene Varianten, direkte Links und gespeicherte Favoriten behalten ihre Zeichenfolge.

## Ergebnis der Prüfung

Der Build liefert 10.517 Unicode-Einträge und 3.972 eindeutige Emoji einschließlich Varianten. Der Emoji-Index benötigt rund 161 KiB mit gzip. Der reguläre Build, die JavaScript-Syntax und die Zeichen-Versionsstempel wurden geprüft.

| Test im lokalen Firefox | Ergebnis |
| --- | --- |
| Deutsche Namen und Umschriften, Apple- und Samsung-Aliasse, Windows-Bezeichnung, Teams-ID, Discord-Kürzel | Erwartetes Zeichen jeweils als erster Treffer. `Teams (smile)` ergibt 🙂, `Discord :smile:` ergibt 😄. |
| Flagge, Beruf mit Hautton, Direktlink und Favorit | Die gesamte Codepunktfolge bleibt erhalten. Beim Kopiertest wurde das Argument der Zwischenablage im Browser aufgezeichnet. |
| Fünf Hauttöne, Standardfarbe und Rückkehr zu allen Varianten | Sammlung und Suche folgen der Auswahl. Neuladen behält sie bei. Explizit gesuchte Varianten bleiben erreichbar. |
| 320, 390, 768, 1024 und 1440 CSS-Pixel, hell und dunkel | Kein horizontaler Seitenüberlauf. Bei 320 px passen Titel, Darstellungswahl und Detailaktionen ins Fenster. |
| Datenabruf mit HTTP 503, erneuter Versuch, anschließend Offline-Neuladen | Fehlermeldung und erneutes Laden funktionieren. Sowohl `/zeichen/` als auch `/zeichen/index.html` öffnen sich aus dem Cache und finden Teams-Aliasse. |
| Werkzeuge | Hex-/Binärzahlen, Zoll, Celsius, Leistungseinheiten, falsche Zieleinheiten sowie Beispiele für Textverbesserung, Textumwandlung und Formeln geprüft. |

Geräte-Emoji wurden anhand ihrer Zeichenfolge geprüft. Aussehen und Bezeichnungen können je nach Betriebssystem, Geräteschrift und App-Version abweichen. Physische Geräte und eine vollständige Prüfung der DIN-Volltexte waren nicht Teil des Tests. Der separate websiteweite Fingerprint-Check meldet drei offene Verweise außerhalb von Zeichen in `3d/` und `color/`.

## Zweiter Review am 30. November 2026

| Bereich | Befund und Korrektur |
| --- | --- |
| Auffindbarkeit | Ein öffentlicher Kommentar in der robots.txt nannte den Pfad. Der Kommentar ist entfernt. Die Zeichen sind in der lokalen Website unverlinkt und fehlen in Sitemap und llms.txt. Die Apache-Regel im Zeichen-Ordner sendet für Seite, Skripte und Daten `X-Robots-Tag: noindex, nofollow, noarchive` sowie `Referrer-Policy: no-referrer`. Die Seite bleibt per Direktlink erreichbar. |
| Navigation und Gestaltung | Das mobile Inhaltsverzeichnis lässt sich öffnen und zeigt alle Bereiche einschließlich der Werkzeuge. Desktop und Mobilansicht verwenden dieselben Links. Die Überschrift enthält nur den Seitentitel. Markierte Zeichen in Beispielen sind per Tastatur erreichbar. Der Fokus folgt Suchtreffern zur Regel bzw. vom Zeichen zu seinen Aktionen. |
| Suche und Zwischenablage | Alle gezählten Regeltreffer sind zugänglich. Eingefügte Einzelzeichen erscheinen auch außerhalb des Zeichenindex. Mehrteilige Emoji lassen sich über die angezeigten JavaScript-, CSS- und numerischen HTML-Codes wiederfinden. Im Direktlink kopiert das große Zeichen die vollständige Folge. |
| Offlinebetrieb | Der Service Worker verwendet die versionierten Asset-URLs. Bei Serverfehlern kann er eine bereits gespeicherte Fassung liefern. Ein fehlgeschlagener Cache-Schreibzugriff verwirft die erfolgreiche Netzwerkantwort nicht. |
| Werkzeuge | Verschachtelte Wurzeln, Mikro- und Ohmzeichen liefern gültige LaTeX-Ausgaben. Der Umrechner unterscheidet Milli- und Megawatt, erkennt `0.125` als Dezimalzahl, verarbeitet große ganzzahlige Eingaben bei der Basenumrechnung und rechnet 32 °F exakt in 0 °C um. |
| Fachtexte | Briefbeispiel und Normverweis, Kommasetzung bei Infinitivgruppen, Großschreibung nach Doppelpunkt und die Erläuterung von ppm wurden korrigiert. |

**Nachweis.** Lokaler Apache mit den .htaccess-Dateien des Projekts, HTTP-Prüfung für fünf Zeichen-URLs und die Startseite als Gegenprobe. Firefox mit temporärem Profil bei 320, 390, 768, 861, 1024, 1440 und 1920 CSS-Pixeln, jeweils hell und dunkel. Geprüft wurden unter anderem Menü, Fokus, Zwischenablage-Aufruf, Hautton, Favoriten, Ladefehler, HTTP 503 mit vorhandenem Cache und Neuladen ohne Netzwerk. Die HTML-Prüfung bestätigt 26 gültige interne Sprunglinks und die lokalen Asset-Versionen. Der separate siteweite Fingerprint-Check meldete beim zweiten Review drei fremde Verweise in charts/ und color/. Der öffentliche Indexstatus und die Konfiguration des Produktivservers wurden nicht abgefragt.

**Quellen.** Für die Indexierung müssen Suchmaschinen das Ausschlusssignal abrufen können. [Google Search Central](https://developers.google.com/search/docs/crawling-indexing/block-indexing)

Die Hinweise zum Brief orientieren sich an DIN 5008 und den Angaben der Post zum Adressblock. [DIN Media](https://www.dinmedia.de/de/norm/din-5008/318422674) · [Deutsche Post zum internationalen Briefversand](https://www.deutschepost.de/dam/jcr%3Ab9b656cf-9879-4a66-87a3-25b869d15f99/dp-handlingbroschuere-brief-international-092025.pdf)

Für Infinitivgruppen gilt § 73 des amtlichen Regelwerks. Die Bedeutung von ppm bei Verhältnissen ist in der SI-Broschüre erläutert. [Rat für deutsche Rechtschreibung über grammis](https://grammis.ids-mannheim.de/rechtschreibung/6203) · [BIPM](https://www.bipm.org/en/publications/si-brochure)

## Nachprüfung der lokalen Dateiöffnung

Beim Öffnen von `zeichen/index.html` über eine Datei-URL konnte WebKit die beiden JSON-Indizes nicht per `fetch` laden. Im lokalen Firefox gelang derselbe Abruf. Die Seite lädt den gemeinsamen, versionierten Suchindex jetzt als klassisches Skript. Der Build behält die JSON-Dateien für frühere Seitenstände bei. Die neue Seite benötigt zur Suche nur `search-data.js`.

Der macOS-Test `swift scripts/test-search.swift` öffnet die Datei in WebKit und prüft die Treffer über das sichtbare Suchfeld. Zu den Fällen gehören „europa“ (🇪🇺), „flag“ (Flaggen), „island“ (🇮🇸) und „schwitzend lachen“ (😅). Das ausdrücklich eingegebene Discord-Kürzel `:island:` führt zur Insel 🏝️. Die Emoji-Sammlung liegt im Abschnitt „Sammlungen“. Im Inhaltsverzeichnis folgt auf „Favoriten“ wieder „Leerzeichen“.

Die Texte zu Ligaturen und dekorativen Unicode-Buchstaben beschreiben mögliche Einschränkungen beim Suchen und Vorlesen. Die Einheitenregel unterscheidet Mikrozeichen und griechisches My und nennt das verwendete Omega für Ohm. [Unicode zu gleich aussehenden Zeichen](https://www.unicode.org/faq/casemap_charprop.html)

## Rechtschreibung, Grammatik und zweisprachige Suche

Die 115 Regeleinträge haben stabile Sprungziele und englische Suchbegriffe. „Nur Regeln anzeigen“ grenzt eine laufende Suche ein. Beim Leeren des Suchfelds beginnt die nächste Suche wieder über alle Inhalte. Der deutsche Regeltext bleibt auch bei englischen Suchbegriffen lesbar und durchsuchbar.

| Frage | Grundlage |
| --- | --- |
| Wann dürfen neben einem Schrägstrich Leerzeichen stehen? In welchen Eigennamen ist ein Genitivapostroph möglich? | [Amtliche Schrägstrichregel](https://grammis.ids-mannheim.de/rechtschreibung/6122) und [Apostrophregel](https://grammis.ids-mannheim.de/rechtschreibung/6212) |
| Wie schreibt man Anredepronomen, Substantivierungen, ss und ß? | [Amtliche Anrederegeln](https://grammis.ids-mannheim.de/rechtschreibung/6197), [Substantivierungen](https://grammis.ids-mannheim.de/rechtschreibung/6194) und [Duden zu ss und ß](https://www.duden.de/sprachwissen/rechtschreibregeln/doppel-s-und-scharfes-s) |
| Wie funktionieren Vergleiche und Relativsätze? | [Duden zu als und wie](https://www.duden.de/sprachwissen/sprachratgeber/als-oder-wie-steigerung-komparation), [Duden zum Vergleichskomma](https://www.duden.de/sprachwissen/sprachratgeber/Das-Komma-vor-wie-und-als) und [IDS zum Relativsatz](https://grammis.ids-mannheim.de/sgt/2256) |
| Wie richten sich Verbform, Verbstellung und Kasus nach dem Satz? | [IDS zu Subjekt und Verb](https://grammis.ids-mannheim.de/systematische-grammatik/1623), [Verbstellung](https://grammis.ids-mannheim.de/vggf/2289) und [Wechselpräpositionen](https://grammis.ids-mannheim.de/systematische-grammatik/1448) |
| Welcher Standard gehört zu welcher Anwendung? | [DIN 5008 zur Textgestaltung](https://www.dinmedia.de/de/norm/din-5008/318422674) und [ISO 8601-1 zum Datenaustausch](https://www.iso.org/standard/70907.html). Für Überschriften illustrieren [APA](https://apastyle.apa.org/style-grammar-guidelines/paper-format/headings) und [ONS](https://service-manual.ons.gov.uk/content/writing-for-users/titles-and-headings) zwei konkrete Hausstile. |

Beim technischen Review wurden der deutsche Pfundwert und die Verarbeitung mehrteiliger Maßangaben in der Textverbesserung korrigiert. Der lokale WebKit-Test prüft 22 Zeichensuchen, acht Regelsuchen, Filterwechsel und Navigation. Der Firefox-Durchlauf umfasste auch Ladefehler, erneutes Laden, Offline-Cache, die Werkzeuge, Favoriten und Hauttöne.

Der Designreview zeigte durchscheinenden Regeltext hinter der fixierten Kopfzeile. Der Hintergrund ist jetzt deckend. Der Bedienreview erfasste die Filterung per Tastatur, den Sprung zur Regel und ein auf schmalen Bildschirmen geöffnetes Inhaltsverzeichnis. Beim Tippen schließt es sich und gibt den Platz für die Treffer frei. Für „comma“ stehen die allgemeinen Kommaregeln vor länderspezifischen Beispielen. Die Bildschirmbreiten wurden von 320 bis 1920 CSS-Pixeln in Hell und Dunkel geprüft.

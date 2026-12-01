# Arbeit an Zeichen & Regeln

Lies zuerst die README für Build und Release und den PLAN für bestehende Entscheidungen und Datenquellen.

- Behalte die direkte Dateiöffnung, die deutsch-englische Suche und den Offlinebetrieb über HTTPS bei. Schrift, Skripte und Daten werden aus diesem Repository geladen.
- Behandle Emoji-Sequenzen, Varianten, Favoriten und ihre Direktlinks als vollständige Zeichenfolgen. Prüfe Änderungen an der Suche mit den bestehenden Browserfällen.
- Behalte Suchmaschinen-Ausschluss und lokale Browserspeicherung bei. Der Inhaber überträgt ausschließlich den Inhalt des Release-ZIP manuell auf den Server.
- Ändere generierte Dateien über ihre Quellen. Führe nach Änderungen `make release` und auf macOS `make browser-test` aus. Prüfe Bedienänderungen mit Tastatur und auf 320 Pixel Breite in beiden Farbschemata.
- Bei einer neuen Laufzeitdatei auch die Upload-Liste in `scripts/release.py`, den Offline-Cache im Build und den Paketinhalt in der README aktualisieren.
- Die App unter `app/` zeigt dieselbe Seite im App-Modus (`index.html?app`). Änderungen an Suche und Treffern wirken auf beide; den App-Modus im schmalen Fenster mitprüfen. Rust-Code mit `cargo build` in `app/src-tauri/` prüfen, siehe `app/README.md`.

// macOS regression test for opening index.html directly in WebKit.
// Run from the repository root: swift scripts/test-search.swift
import AppKit
import WebKit

let root = URL(fileURLWithPath: CommandLine.arguments.dropFirst().first ?? FileManager.default.currentDirectoryPath)
let page = root.appendingPathComponent("index.html")
guard FileManager.default.fileExists(atPath: page.path) else {
    print("index.html fehlt im Testverzeichnis.")
    exit(1)
}

let app = NSApplication.shared
app.setActivationPolicy(.prohibited)
let view = WKWebView(frame: NSRect(x: 0, y: 0, width: 1024, height: 768))

final class SearchCheck: NSObject, WKNavigationDelegate {
    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        let check = """
        const input = document.querySelector('#q');
        function search(term) {
          input.value = term;
          input.dispatchEvent(new Event('input', { bubbles: true }));
          return document.querySelector('#results [data-c]')?.dataset.c;
        }
        search('europa');
        const status = document.querySelector('#search-status');
        for (let i = 0; i < 100 && !status.textContent.endsWith(' Treffer'); i++) {
          await new Promise(resolve => setTimeout(resolve, 50));
        }
        const cases = [
          ['europa', '🇪🇺'], ['flag', '🏁'], ['island', '🇮🇸'], ['schwitzend lachen', '😅'],
          ['flag island', '🇮🇸'], [':island:', '🏝️'], ['Microsoft Teams (cwl)', '😂'],
          ['Discord :smile:', '😄'], ['iPhone Hundehaufen', '💩'], ['Windows Clippy', '📎'],
          ['Samsung shocked-face-with-exploding-head', '🤯'], ['👩🏽‍💻', '👩🏽‍💻'],
          ['geschütztes Leerzeichen', String.fromCharCode(160)], ['non-breaking space', String.fromCharCode(160)],
          ['en dash', '–'], ['grinning face with sweat', '😅'], ['Iceland', '🇮🇸'], ['100', '💯'], ['<3', '❤️'], ['Herz', '❤️'], ['+-', '±'], ['U+2013', '–'], ['Winkel', '∠'], ['Halbgeviertstrich', '–'],
          ['\\\\u2013', '–'], ['0x2013', '–'], ['&#8211;', '–'], ['Alt+0150', '–'], ['zeichen für euro', '€'], ['pfeil links', '←'], ['pfeil rechts', '→'], ['alpha', 'α'], ['Omega', 'ω']
        ];
        for (const [term, expected] of cases) {
          const found = search(term);
          if (found !== expected) throw Error(term + ' → ' + found + ' (erwartet ' + expected + ')');
        }
        const filter = document.querySelector('#rules-only');
        filter.click();
        const rules = [
          ['subject-verb agreement', 'kongruenz'], ['Subjekt und Verb', 'kongruenz'],
          ['relative pronoun', 'relativsatz'], ['Dativ Akkusativ', 'wechselpraeposition'],
          ['dative accusative', 'wechselpraeposition'], ['word order', 'verbstellung'],
          ['ss oder ß', 'ss-eszett'], ['nonbreaking space', 'r1']
        ];
        for (const [term, expected] of rules) {
          if (search(term)) throw Error('Zeichen im Regelfilter');
          const first = document.querySelector('#results [data-go]');
          if (first?.dataset.go !== expected) throw Error(term + ' → ' + first?.dataset.go);
        }
        search('europa');
        if (!document.querySelector('#results .empty')) throw Error('Leerzustand im Regelfilter');
        search('');
        if (filter.checked || search('europa') !== '🇪🇺') throw Error('Filter nach dem Leeren');
        const edit = (id, value) => {
          const field = document.getElementById(id);
          field.value = value;
          field.dispatchEvent(new Event('input', {bubbles: true}));
        };
        const output = document.querySelector('#tool-out');
        edit('tool-in', 'zB, z.B. und zB mit 12 kg');
        const thin = String.fromCharCode(8239), nbsp = String.fromCharCode(160);
        const zb = 'z.' + thin + 'B.';
        if (output.value !== zb + ', ' + zb + ' und ' + zb + ' mit 12' + nbsp + 'kg') throw Error('Abkürzungen und Einheiten');
        if (document.querySelector('#change-count').textContent !== '4 Änderungen' ||
            document.querySelectorAll('#change-list li').length !== 3) throw Error('Änderungsliste');
        document.querySelector('#change-count').click();
        if (!document.querySelector('#tool-changes').open || !document.querySelector('#change-list').textContent.includes('2×')) throw Error('Wiederholungen');
        edit('tool-in', output.value);
        if (!document.querySelector('#tool-changes').hidden || document.querySelector('#tool-count').textContent !== 'Nichts zu ändern') throw Error('Zweiter Durchlauf');
        edit('tool-in', '12 ZB, AzB, zB.de');
        if (output.value !== '12 ZB, AzB, zB.de') throw Error('Wortgrenzen');
        const slash = String.fromCharCode(92);
        const formulas = [
          ['sqr(12)', slash+'sqrt{12}'], ['WURZEL(12)', slash+'sqrt{12}'],
          ['√12', slash+'sqrt{12}'], ['cbrt(27)', slash+'sqrt[3]{27}'], ['Math.sqrt(12)', slash+'sqrt{12}'],
          ['2**-3', '2^{-3}'], ['pow(a+b,2)', '(a+b)^{2}'], ['POTENZ(1,5;2)', '1{,}5^{2}'],
          ['frac(a+b,c)', slash+'frac{a+b}{c}'], ['abs(x-1)', slash+'left|x-1'+slash+'right|'],
          ['sqrt(sqr(12))', slash+'sqrt{'+slash+'sqrt{12}}'], ['mysqrt(12)', 'mysqrt(12)'],
          [slash+'text{sqr(12)}', slash+'text{sqr(12)}']
        ];
        for (const [term, expected] of formulas) {
          edit('f-in', term);
          const rows = document.querySelectorAll('#f-out .out-value');
          if (rows.length !== 5 || rows[2].dataset.copy !== expected ||
              rows[3].dataset.copy !== '$' + expected + '$' || !rows[4].dataset.copy) throw Error(term);
        }
        edit('f-in', 'pow(2,pow(2,3))');
        if (document.querySelectorAll('#f-out .out-value')[1].dataset.copy !== '2^(2³)') throw Error('Verschachtelte Hochzahlen');
        // Arithmetic in the search: set as a formula, with its result; dates stay text.
        for (const [term, formula, result] of [['2+2+4', '2 + 2 + 4', '8'], ['3-1+4', '3 − 1 + 4', '6'], ['12*7=', '12 ⋅ 7', '84'], ['100 / 8', '100 ÷ 8', '12,5']]) {
          const got = toolSuggestions(term);
          if (got[0]?.[1] !== formula || got[1]?.[1] !== result) throw Error('Rechnung ' + term + ' → ' + JSON.stringify(got));
        }
        for (const term of ['2026-12-18', '18/12/2026', '1.2.3+1', 'Sternchen *']) if (toolSuggestions(term).length) throw Error('Keine Rechnung: ' + term);
        const links = [...document.querySelectorAll('nav a')].map(a => a.hash);
        if (links[1] !== '#leerzeichen' || links.includes('#emoji')) throw Error('Inhaltsverzeichnis');
        return cases.length + ' Zeichensuchen, ' + rules.length + ' Regelsuchen, Navigation, Änderungsliste und Formelausgaben per Dateiöffnung geprüft.';
        """
        webView.callAsyncJavaScript(check, arguments: [:], in: nil, in: .page) { result in
            switch result {
            case .success(let message): print(message ?? "OK"); exit(0)
            case .failure(let error): print(error); exit(1)
            }
        }
    }
}

let check = SearchCheck()
view.navigationDelegate = check
view.loadFileURL(page, allowingReadAccessTo: root)
DispatchQueue.main.asyncAfter(deadline: .now() + 20) { print("Zeitüberschreitung beim lokalen Test."); exit(1) }
app.run()

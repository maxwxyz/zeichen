// Zeichen & Regeln: tiles, copy on click, detail bar, favourites, theme and
// search over characters, rules and the Unicode index. The tools are in tools.js.
// keys.js provides the keyboard layout. The versioned search index also loads from file URLs.
'use strict';

// ===================== Data =====================

// [character, German name, hint]. A hint marks the character as a wrong choice.
const TILES = {
  leer: [
    ['\u00A0', 'Geschütztes Leerzeichen'], ['\u202F', 'Schmales geschütztes Leerzeichen'],
    ['\u2009', 'Schmales Leerzeichen'], ['\u200A', 'Haarspatium'],
    ['\u2002', 'Halbgeviert-Leerzeichen'], ['\u2003', 'Geviert-Leerzeichen'],
    ['\u2007', 'Ziffernleerzeichen'], ['\u200B', 'Breitenloses Leerzeichen'],
    ['\u2060', 'Wortverbinder'], ['\u00AD', 'Bedingter Trennstrich'], ['‑', 'Geschützter Bindestrich'],
  ],
  quotes: [
    ['„', 'Deutsch, öffnend'], ['“', 'Deutsch, schließend'], ['‚', 'Deutsch einfach, öffnend'], ['‘', 'Deutsch einfach, schließend'],
    ['»', 'Guillemet, öffnend (DE)'], ['«', 'Guillemet, schließend (DE)'], ['›', 'Guillemet einfach, öffnend (DE)'], ['‹', 'Guillemet einfach, schließend (DE)'],
    ['“', 'Englisch, öffnend'], ['”', 'Englisch, schließend'], ['‘', 'Englisch einfach, öffnend'], ['’', 'Englisch einfach, schließend'],
    ['"', 'Gerades Anführungszeichen', 'kein Anführungszeichen'], ["'", 'Gerades Hochkomma', 'kein Apostroph'],
  ],
  apos: [
    ['’', 'Apostroph'], ['´', 'Akut', 'Akzent, kein Apostroph'], ['`', 'Gravis', 'Akzent, kein Apostroph'],
    ['′', 'Strich, Minute, Fuß'], ['″', 'Doppelstrich, Sekunde, Zoll'],
  ],
  dash: [
    ['-', 'Bindestrich (Tastatur)'], ['‑', 'Geschützter Bindestrich'], ['–', 'Halbgeviertstrich'], ['—', 'Geviertstrich'],
    ['−', 'Minus'], ['‒', 'Ziffernstrich'], ['⁄', 'Bruchstrich'], ['/', 'Schrägstrich'],
  ],
  brackets: [
    ['(', 'Runde Klammer auf'], [')', 'Runde Klammer zu'], ['[', 'Eckige Klammer auf'], [']', 'Eckige Klammer zu'],
    ['{', 'Geschweifte Klammer auf'], ['}', 'Geschweifte Klammer zu'], ['⟨', 'Spitze Klammer auf'], ['⟩', 'Spitze Klammer zu'],
    ['<', 'Kleiner als', 'keine Klammer'], ['|', 'Senkrechter Strich'], ['‖', 'Doppelter senkrechter Strich'], ['\\', 'Backslash'],
  ],
  punct: [
    ['…', 'Auslassungspunkte'], ['•', 'Aufzählungspunkt'], ['·', 'Mittelpunkt'], ['◦', 'Aufzählung, hohl'],
    ['‣', 'Aufzählung, Dreieck'], ['§', 'Paragraf'], ['¶', 'Absatzmarke'], ['†', 'Kreuz (gestorben)'],
    ['‡', 'Doppelkreuz'], ['*', 'Sternchen'], ['⁂', 'Asterismus'], ['〃', 'Unterführungszeichen'],
    ['¡', 'Umgekehrtes Ausrufezeichen'], ['¿', 'Umgekehrtes Fragezeichen'], ['‽', 'Interrobang'],
  ],
  letters: [
    ['ẞ', 'Versal-Eszett'], ['ß', 'Eszett'], ['Æ', 'AE-Ligatur, groß'], ['æ', 'AE-Ligatur'], ['Œ', 'OE-Ligatur, groß'], ['œ', 'OE-Ligatur'],
    ['Ø', 'O mit Strich'], ['ø', 'o mit Strich'], ['Å', 'A mit Ring'], ['ı', 'i ohne Punkt'], ['ª', 'Ordinalzeichen a'],
    ['ﬁ', 'Ligatur fi', 'nicht von Hand setzen'],
  ],
  math: [
    ['+', 'Plus'], ['−', 'Minus'], ['×', 'Mal (Kreuz)'], ['⋅', 'Mal (Punkt)'], [':', 'Geteilt, Verhältnis'],
    ['÷', 'Geteilt (Obelus)', 'nach ISO vermeiden'], ['=', 'Gleich'], ['≠', 'Ungleich'], ['≈', 'Ungefähr gleich'],
    ['≙', 'Entspricht'], ['≡', 'Identisch'], ['<', 'Kleiner'], ['>', 'Größer'], ['≤', 'Kleiner gleich'], ['≥', 'Größer gleich'],
    ['≪', 'Viel kleiner'], ['≫', 'Viel größer'], ['±', 'Plus-minus'], ['∓', 'Minus-plus'], ['∞', 'Unendlich'],
    ['√', 'Wurzel'], ['∑', 'Summe'], ['∏', 'Produkt'], ['∫', 'Integral'], ['∂', 'Partielle Ableitung'],
    ['∆', 'Delta, Differenz'], ['∇', 'Nabla'], ['∝', 'Proportional'], ['∠', 'Winkel'], ['⊥', 'Senkrecht'],
    ['∥', 'Parallel'], ['⌀', 'Durchmesser'], ['%', 'Prozent'], ['‰', 'Promille'], ['‱', 'Pro Zehntausend'],
  ],
  logic: [
    ['∈', 'Element von'], ['∉', 'Kein Element von'], ['⊂', 'Echte Teilmenge'], ['⊆', 'Teilmenge'], ['∪', 'Vereinigung'],
    ['∩', 'Schnittmenge'], ['∅', 'Leere Menge'], ['∀', 'Für alle'], ['∃', 'Es existiert'], ['¬', 'Nicht'],
    ['∧', 'Und'], ['∨', 'Oder'], ['⇒', 'Daraus folgt'], ['⇔', 'Genau dann, wenn'], ['→', 'Pfeil, Abbildung'],
    ['↦', 'Wird abgebildet auf'], ['ℕ', 'Natürliche Zahlen'], ['ℤ', 'Ganze Zahlen'], ['ℚ', 'Rationale Zahlen'],
    ['ℝ', 'Reelle Zahlen'], ['ℂ', 'Komplexe Zahlen'],
  ],
  units: [
    ['°', 'Grad'], ['′', 'Winkelminute'], ['″', 'Winkelsekunde'], ['µ', 'Mikro'], ['Ω', 'Ohm'],
    ['²', 'Hoch 2'], ['³', 'Hoch 3'], ['Å', 'Ångström'],
    ['℃', 'Grad Celsius als ein Zeichen', 'besser ° und C'], ['º', 'Ordinalzeichen o', 'kein Grad'],
  ],
  frac: [
    ['½', 'Ein Halb'], ['⅓', 'Ein Drittel'], ['⅔', 'Zwei Drittel'], ['¼', 'Ein Viertel'], ['¾', 'Drei Viertel'],
    ['⅕', 'Ein Fünftel'], ['⅛', 'Ein Achtel'], ['⅜', 'Drei Achtel'], ['⅝', 'Fünf Achtel'], ['⅞', 'Sieben Achtel'], ['⅒', 'Ein Zehntel'],
  ],
  money: [
    ['€', 'Euro'], ['$', 'Dollar'], ['£', 'Pfund'], ['¥', 'Yen, Yuan'], ['¢', 'Cent'], ['₹', 'Rupie'], ['₽', 'Rubel'],
    ['₺', 'Lira'], ['₩', 'Won'], ['₪', 'Schekel'], ['₿', 'Bitcoin'], ['¤', 'Währungszeichen allgemein'],
  ],
  legal: [
    ['©', 'Copyright'], ['®', 'Eingetragene Marke'], ['™', 'Marke'], ['℠', 'Dienstleistungsmarke'], ['℗', 'Tonträger-Copyright'],
    ['№', 'Nummer'], ['&', 'Und-Zeichen'], ['@', 'At-Zeichen'], ['#', 'Raute'], ['℅', 'Zu Händen'], ['※', 'Hinweis'],
    ['✓', 'Häkchen'], ['✗', 'Kreuz'],
  ],
  keys: [
    ['⌘', 'Befehl'], ['⌥', 'Wahl (Option)'], ['⇧', 'Umschalt'], ['⌃', 'Control'], ['⇪', 'Feststell'], ['⇥', 'Tab'],
    ['⇤', 'Tab zurück'], ['↩', 'Zeilenschalter'], ['⏎', 'Eingabe'], ['⌫', 'Rückschritt'], ['⌦', 'Entfernen'],
    ['⎋', 'Escape'], ['␣', 'Leertaste'], ['⏏', 'Auswerfen'], ['⇞', 'Seite hoch'], ['⇟', 'Seite runter'],
    ['↖', 'Pos1'], ['↘', 'Ende'], ['⊞', 'Windows-Taste'],
  ],
};

const CHIPS = {
  arrows: '← → ↑ ↓ ↔ ↕ ↖ ↗ ↘ ↙ ⇐ ⇒ ⇑ ⇓ ⇔ ⇕ ⟵ ⟶ ⟷ ⟸ ⟹ ⟺ ↩ ↪ ↺ ↻ ↰ ↱ ↲ ↳ ↴ ↵ ⇄ ⇅ ⇆ ⇇ ⇉ ⇊ ⇈ ↯ ➔ ➜ ➝ ➞ ➟ ➠ ➡ ➤ ➥ ➦ ▶ ◀ ▲ ▼ ▸ ◂ ▴ ▾ ☚ ☛ ☜ ☞ ☝ ☟',
  checks: '✓ ✔ ✗ ✘ ✕ ✖ ☐ ☑ ☒ ● ○ ◉ ◎ ■ □ ▪ ▫ ◆ ◇ ▲ △ ▼ ▽ ★ ☆ ✦ ✧ ✱ ✳ ❖ ♠ ♣ ♥ ♦ ♤ ♧ ♡ ♢',
  emoji: '✅ ❌ ⚠️ ❗ ❓ 👍 👎 👏 🙏 🙌 💪 👀 🎉 ✨ 🔥 💡 📌 📎 🔗 📅 ⏰ ⏳ ✉️ 📞 💬 📝 📄 📁 🔒 🔑 ⚙️ 🛠️ 🚀 📈 📉 💰 🏠 🚗 ✈️ ☕ 🍻 ❤️ 😊 😉 😂 🤔 😅 🙈 🤷 👋 🇩🇪 🇪🇺',
  general: '☺ ☹ ☻ ✉ ✆ ☎ ✂ ✎ ✏ ✐ ⚠ ⚡ ☀ ☁ ☂ ☃ ❄ ☕ ⌚ ⌛ ⏳ ⚙ ⚒ ⚓ ⚑ ⚐ ✈ ☢ ☣ ♻ ♲ ♿ ⚕ ☮ ☯ ✝ ✡ ☪ ♀ ♂ ⚥ ⚭ ⚮ ♩ ♪ ♫ ♬ ❦ ❧ ❝ ❞ ❛ ❜',
  circled: '⓪ ① ② ③ ④ ⑤ ⑥ ⑦ ⑧ ⑨ ⑩ ⑪ ⑫ ⑬ ⑭ ⑮ ⑯ ⑰ ⑱ ⑲ ⑳ ⓿ ❶ ❷ ❸ ❹ ❺ ❻ ❼ ❽ ❾ ❿ Ⓐ Ⓑ Ⓒ Ⓓ Ⓔ Ⓕ Ⓖ Ⓗ Ⓘ Ⓙ Ⓚ Ⓛ Ⓜ Ⓝ Ⓞ Ⓟ Ⓠ Ⓡ Ⓢ Ⓣ Ⓤ Ⓥ Ⓦ Ⓧ Ⓨ Ⓩ ⓐ ⓑ ⓒ ⓓ ⓔ ⓕ ⓖ ⓗ ⓘ ⓙ ⓚ ⓛ ⓜ ⓝ ⓞ ⓟ ⓠ ⓡ ⓢ ⓣ ⓤ ⓥ ⓦ ⓧ ⓨ ⓩ',
  roman: 'Ⅰ Ⅱ Ⅲ Ⅳ Ⅴ Ⅵ Ⅶ Ⅷ Ⅸ Ⅹ Ⅺ Ⅻ Ⅼ Ⅽ Ⅾ Ⅿ ⅰ ⅱ ⅲ ⅳ ⅴ ⅵ ⅶ ⅷ ⅸ ⅹ ⅺ ⅻ ⅼ ⅽ ⅾ ⅿ',
  sup: '⁰ ¹ ² ³ ⁴ ⁵ ⁶ ⁷ ⁸ ⁹ ⁺ ⁻ ⁼ ⁽ ⁾ ⁿ ⁱ ₀ ₁ ₂ ₃ ₄ ₅ ₆ ₇ ₈ ₉ ₊ ₋ ₌ ₍ ₎ ₐ ₑ ₒ ₓ',
  greek: 'Α Β Γ Δ Ε Ζ Η Θ Ι Κ Λ Μ Ν Ξ Ο Π Ρ Σ Τ Υ Φ Χ Ψ Ω α β γ δ ε ζ η θ ι κ λ μ ν ξ ο π ρ σ ς τ υ φ χ ψ ω ϑ ϕ ϵ',
  smallcaps: 'ᴀ ʙ ᴄ ᴅ ᴇ ꜰ ɢ ʜ ɪ ᴊ ᴋ ʟ ᴍ ɴ ᴏ ᴘ ꞯ ʀ ꜱ ᴛ ᴜ ᴠ ᴡ ʏ ᴢ',
  fraktur: '𝔄 𝔅 ℭ 𝔇 𝔈 𝔉 𝔊 ℌ ℑ 𝔍 𝔎 𝔏 𝔐 𝔑 𝔒 𝔓 𝔔 ℜ 𝔖 𝔗 𝔘 𝔙 𝔚 𝔛 𝔜 ℨ 𝔞 𝔟 𝔠 𝔡 𝔢 𝔣 𝔤 𝔥 𝔦 𝔧 𝔨 𝔩 𝔪 𝔫 𝔬 𝔭 𝔮 𝔯 𝔰 𝔱 𝔲 𝔳 𝔴 𝔵 𝔶 𝔷',
  script: '𝒜 ℬ 𝒞 𝒟 ℰ ℱ 𝒢 ℋ ℐ 𝒥 𝒦 ℒ ℳ 𝒩 𝒪 𝒫 𝒬 ℛ 𝒮 𝒯 𝒰 𝒱 𝒲 𝒳 𝒴 𝒵 𝒶 𝒷 𝒸 𝒹 ℯ 𝒻 ℊ 𝒽 𝒾 𝒿 𝓀 𝓁 𝓂 𝓃 ℴ 𝓅 𝓆 𝓇 𝓈 𝓉 𝓊 𝓋 𝓌 𝓍 𝓎 𝓏',
  double: '𝔸 𝔹 ℂ 𝔻 𝔼 𝔽 𝔾 ℍ 𝕀 𝕁 𝕂 𝕃 𝕄 ℕ 𝕆 ℙ ℚ ℝ 𝕊 𝕋 𝕌 𝕍 𝕎 𝕏 𝕐 ℤ 𝟘 𝟙 𝟚 𝟛 𝟜 𝟝 𝟞 𝟟 𝟠 𝟡',
  accents: 'À Á Â Ã Ä Å Ā Ă Ą Ç Ć Ĉ Ċ Č Ď Đ È É Ê Ë Ē Ĕ Ė Ę Ě Ĝ Ğ Ġ Ģ Ĥ Ħ Ì Í Î Ï Ĩ Ī Ĭ Į İ Ĵ Ķ Ĺ Ļ Ľ Ł Ñ Ń Ņ Ň Ò Ó Ô Õ Ö Ō Ŏ Ő Ŕ Ŗ Ř Ś Ŝ Ş Š Ș Ţ Ť Ț Ŧ Ù Ú Û Ü Ũ Ū Ŭ Ů Ű Ų Ŵ Ý Ŷ Ÿ Ź Ż Ž à á â ã ä å ā ă ą ç ć ĉ ċ č ď đ è é ê ë ē ĕ ė ę ě ĝ ğ ġ ģ ĥ ħ ì í î ï ĩ ī ĭ į ĵ ķ ĺ ļ ľ ł ñ ń ņ ň ò ó ô õ ö ō ŏ ő ŕ ŗ ř ś ŝ ş š ș ţ ť ț ŧ ù ú û ü ũ ū ŭ ů ű ų ŵ ý ŷ ÿ ź ż ž ð þ Ð Þ',
  upside: 'ɐ q ɔ p ǝ ɟ ƃ ɥ ı ɾ ʞ ꞁ ɯ u o d b ɹ s ʇ n ʌ ʍ x ʎ z ∀ ꓭ Ɔ ꓷ Ǝ Ⅎ ⅁ H I ſ ꓘ ꓶ W N O Ԁ Ꝺ ꓤ S ꓕ ∩ Λ M X ⅄ Z ¡ ¿ ˙',
};

// The favourites. Changes on the page are kept in this browser only (Safari drops
// them after seven days without a visit); "Liste kopieren" gives the line to paste here.
const DEFAULT_FAVS = ['\u00A0', '\u202F', '„', '“', '‚', '‘', '»', '«', '”', '’', '–', '—', '−', '…', '•', '×', '⋅', '±', '≈', '≠', '≤', '≥', '°', '€', '⌀'];

// Search words (folded, see fold()) -> parts of the English Unicode names.
const SYN = {
  marks: ['mark'], quotes: ['quotation'], arrows: ['arrow'], spaces: ['space'],
  brackets: ['bracket', 'parenthesis'], nonbreaking: ['no break', 'non breaking'],
  pfeil: ['arrow'], links: ['left'], rechts: ['right'], linker: ['left'], linke: ['left'], linken: ['left'],
  rechter: ['right'], rechte: ['right'], rechten: ['right'], oben: ['up', 'upper'], unten: ['down', 'lower'],
  hoch: ['up', 'superscript'], doppelt: ['double'], einfach: ['single'], herz: ['heart'], stern: ['star', 'asterisk'],
  kreis: ['circle'], eingekreist: ['circled'], kreuz: ['cross', 'x mark', 'dagger', 'ballot x'], haken: ['check'], hakchen: ['check'],
  kastchen: ['ballot box'], quadrat: ['square'], dreieck: ['triangle'], raute: ['diamond', 'number sign'],
  punkt: ['dot', 'bullet', 'full stop'], strich: ['dash', 'line', 'stroke', 'hyphen'], bindestrich: ['hyphen'],
  gedankenstrich: ['en dash'], minus: ['minus'], plus: ['plus'], mal: ['multiplication', 'dot operator'],
  geteilt: ['division'], gleich: ['equal'], ungleich: ['not equal'], ungefahr: ['almost equal'], kleiner: ['less'],
  grosser: ['greater'], wurzel: ['root'], summe: ['summation'], unendlich: ['infinity'], winkel: ['angle'], grad: ['degree'],
  prozent: ['percent'], promille: ['per mille'], bruch: ['fraction'], halfte: ['one half'], viertel: ['quarter'], drittel: ['third'],
  anfuhrungszeichen: ['quotation'], gansefusschen: ['quotation'], zitat: ['quotation'], apostroph: ['apostrophe'],
  klammer: ['bracket', 'parenthesis'], leerzeichen: ['space'], schragstrich: ['solidus', 'slash'],
  fragezeichen: ['question'], ausrufezeichen: ['exclamation'], komma: ['comma'], doppelpunkt: ['colon'],
  unterstrich: ['low line'], akzent: ['acute', 'grave', 'accent'], umlaut: ['diaeresis'], griechisch: ['greek'],
  kyrillisch: ['cyrillic'], hochgestellt: ['superscript'], tiefgestellt: ['subscript'], romisch: ['roman numeral'],
  ziffer: ['digit'], null: ['zero'], eins: ['one'], zwei: ['two'], drei: ['three'], vier: ['four'], funf: ['five'],
  fraktur: ['fraktur', 'black-letter'], schreibschrift: ['script'], wahrung: ['currency', 'sign'], geld: ['money', 'banknote'],
  pfund: ['pound'], marke: ['trade mark', 'registered'], paragraf: ['section sign'], absatz: ['pilcrow'],
  tastatur: ['keyboard'], taste: ['key'], befehl: ['place of interest'], umschalt: ['upwards white arrow'],
  gesicht: ['face'], lachen: ['grinning', 'joy', 'laughing'], lacheln: ['smiling'], traurig: ['sad', 'frowning', 'crying'],
  weinen: ['crying'], wutend: ['angry', 'pouting'], zwinkern: ['wink'], kuss: ['kiss'], liebe: ['love', 'heart'],
  daumen: ['thumbs'], hand: ['hand'], finger: ['finger', 'index'], winken: ['waving'], klatschen: ['clapping'],
  beten: ['folded hands'], auge: ['eye'], augen: ['eyes'], feuer: ['fire'], blitz: ['lightning', 'high voltage'],
  sonne: ['sun'], mond: ['moon'], wolke: ['cloud'], regen: ['rain', 'umbrella'], schnee: ['snow'], baum: ['tree'],
  blume: ['flower', 'blossom'], katze: ['cat'], hund: ['dog'], vogel: ['bird'], fisch: ['fish'], pferd: ['horse'],
  kaffee: ['hot beverage'], bier: ['beer'], wein: ['wine'], kuchen: ['cake'], auto: ['automobile'], fahrrad: ['bicycle'],
  zug: ['train'], flugzeug: ['airplane'], rakete: ['rocket'], haus: ['house'], uhr: ['clock', 'watch'],
  kalender: ['calendar'], brief: ['envelope'], telefon: ['telephone'], handy: ['mobile phone'], buch: ['book'],
  stift: ['pencil', 'pen'], schere: ['scissors'], schloss: ['lock'], schlussel: ['key'], glocke: ['bell'],
  musik: ['music', 'note'], lampe: ['bulb'], idee: ['light bulb'], werkzeug: ['hammer', 'wrench'], zahnrad: ['gear'],
  warnung: ['warning'], achtung: ['warning'], verboten: ['prohibited', 'no entry'], richtig: ['check mark'],
  falsch: ['cross mark'], flagge: ['flag'], pokal: ['trophy'], geschenk: ['gift'], feier: ['party', 'confetti'],
  schach: ['chess'], wurfel: ['die'], mannlich: ['male'], weiblich: ['female'], schwarz: ['black'], weiss: ['white'],
  rot: ['red'], blau: ['blue'], grun: ['green'], gelb: ['yellow'], lila: ['purple'], braun: ['brown'],
};

// What people type for a symbol (lower case).
// Everyday names, German and English, that neither the tile names nor Unicode use.
const NICKNAMES = {
  '→': 'pfeil nach rechts rechtspfeil', '←': 'pfeil nach links linkspfeil', '↔': 'pfeil links rechts doppelpfeil',
  '↑': 'pfeil nach oben', '↓': 'pfeil nach unten',
  '@': 'klammeraffe affenschwanz affenohr at-zeichen', '#': 'hashtag raute nummernzeichen hash',
  '&': 'kaufmanns-und kaufmannsund ampersand et-zeichen', '^': 'zirkumflex dach caret hochdach',
  '|': 'pipe senkrechter strich verkettungsstrich', '\\': 'backslash ruckstrich umgekehrter schragstrich',
  '–': 'spiegelstrich bis-strich streckenstrich gegenstrich en dash', '—': 'em dash langer strich',
  '✓': 'haken hakchen abgehakt check erledigt', '✗': 'kreuzchen falsch',
  '§': 'paragraph paragraf', '¶': 'absatzzeichen pilcrow', '~': 'tilde welle schlangenlinie',
  '*': 'stern sternchen asterisk', '…': 'ellipse ellipsis drei punkte', '·': 'interpunkt mittelpunkt',
  '•': 'bullet aufzahlungspunkt', '°': 'gradzeichen kringel', '€': 'euro eurozeichen', '©': 'copyright',
  '×': 'malzeichen kreuz', '÷': 'obelus geteiltzeichen', '±': 'plusminus', '√': 'wurzelzeichen',
  '„': 'ganse-fusschen gansefusschen', '’': 'hochkomma apostroph', '_': 'unterstrich underscore tiefstrich',
  '%': 'prozentzeichen', '‰': 'promillezeichen', '\u00A0': 'nbsp festes leerzeichen',
};
// Windows Alt codes (Alt+0150) are Windows-1252 bytes.
const windows1252 = new TextDecoder('windows-1252');

const ALIAS = {
  '+-': '±', '+/-': '±', '+.': '±', '-+': '∓', '!=': '≠', '=/=': '≠', '<>': '≠', '/=': '≠', '<=': '≤', '>=': '≥',
  '~': '≈', '~=': '≈', '=~': '≈', '==': '≡', '<<': '≪«', '>>': '≫»', '->': '→', '<-': '←', '<->': '↔', '=>': '⇒',
  '<=>': '⇔', '...': '…', '..': '…', '--': '–', '---': '—', '-': '‑–—−', 'x': '×', '*': '×⋅•', '.': '⋅·•…',
  '(c)': '©', '(r)': '®', '(tm)': '™', 'tm': '™', '1/2': '½', '1/3': '⅓', '2/3': '⅔', '1/4': '¼', '3/4': '¾', '1/8': '⅛',
  '^2': '²', '^3': '³', '^o': '°', 'deg': '°', 'inf': '∞', 'sqrt': '√', 'pi': 'π', 'mu': 'µμ', 'micro': 'µ',
  'ohm': 'Ω', 'eur': '€', 'ss': 'ßẞ', 'sz': 'ßẞ', '"': '„“”»«', "'": '’‚‘', ',,': '„', 'nbsp': '\u00A0', 'shy': '\u00AD',
  'zwsp': '\u200B', 'dagger': '†', 'section': '§', 'para': '§¶', 'no': '№',
};

// LaTeX for characters whose code is not plain text. Greek and accents are derived below.
const LATEX = {
  '\u00A0': '~', '\u202F': '\\,', '\u2009': '\\,', '\u00AD': '\\-', '„': '\\glqq{}', '“': '\\grqq{}', '‚': '\\glq{}',
  '‘': '\\grq{}', '»': '\\frqq{}', '«': '\\flqq{}', '›': '\\frq{}', '‹': '\\flq{}', '”': "''", '’': "'",
  '–': '--', '—': '---', '−': '$-$', '…': '\\dots', '•': '\\textbullet{}', '·': '\\textperiodcentered{}', '§': '\\S{}',
  '¶': '\\P{}', '†': '\\dag{}', '‡': '\\ddag{}', '©': '\\textcopyright{}', '®': '\\textregistered{}', '™': '\\texttrademark{}',
  '€': '\\texteuro{}', '£': '\\pounds{}', '°': '\\textdegree{}', 'µ': '\\textmu{}', '‰': '\\textperthousand{}',
  '½': '\\textonehalf{}', '¼': '\\textonequarter{}', '¾': '\\textthreequarters{}', 'ß': '\\ss{}', 'ẞ': '\\SS{}',
  'æ': '\\ae{}', 'Æ': '\\AE{}', 'œ': '\\oe{}', 'Œ': '\\OE{}', 'ø': '\\o{}', 'Ø': '\\O{}', 'å': '\\aa{}', 'Å': '\\AA{}',
  'ı': '\\i{}', '¡': '!`', '¿': '?`', '&': '\\&', '%': '\\%', '#': '\\#', '$': '\\$', '_': '\\_', '{': '\\{', '}': '\\}',
  '\\': '\\textbackslash{}', '|': '\\textbar{}', '×': '$\\times$', '⋅': '$\\cdot$', '÷': '$\\div$', '±': '$\\pm$',
  '∓': '$\\mp$', '≠': '$\\neq$', '≈': '$\\approx$', '≡': '$\\equiv$', '≤': '$\\leq$', '≥': '$\\geq$', '≪': '$\\ll$',
  '≫': '$\\gg$', '∞': '$\\infty$', '√': '$\\sqrt{}$', '∑': '$\\sum$', '∏': '$\\prod$', '∫': '$\\int$', '∂': '$\\partial$',
  '∆': '$\\Delta$', '∇': '$\\nabla$', '∝': '$\\propto$', '∠': '$\\angle$', '⊥': '$\\perp$', '∥': '$\\parallel$',
  '∈': '$\\in$', '∉': '$\\notin$', '⊂': '$\\subset$', '⊆': '$\\subseteq$', '∪': '$\\cup$', '∩': '$\\cap$', '∅': '$\\emptyset$',
  '∀': '$\\forall$', '∃': '$\\exists$', '¬': '$\\neg$', '∧': '$\\land$', '∨': '$\\lor$', '⇒': '$\\Rightarrow$',
  '⇔': '$\\Leftrightarrow$', '⇐': '$\\Leftarrow$', '→': '$\\rightarrow$', '←': '$\\leftarrow$', '↔': '$\\leftrightarrow$',
  '↦': '$\\mapsto$', '↑': '$\\uparrow$', '↓': '$\\downarrow$', 'ℕ': '$\\mathbb{N}$', 'ℤ': '$\\mathbb{Z}$', 'ℚ': '$\\mathbb{Q}$',
  'ℝ': '$\\mathbb{R}$', 'ℂ': '$\\mathbb{C}$', '′': "$'$", '″': "$''$", '⟨': '$\\langle$', '⟩': '$\\rangle$', '‖': '$\\|$',
  '²': '\\textsuperscript{2}', '³': '\\textsuperscript{3}', 'Ω': '$\\Omega$', 'φ': '$\\varphi$', 'ϕ': '$\\phi$',
  'ε': '$\\varepsilon$', 'ϵ': '$\\epsilon$', 'ϑ': '$\\vartheta$', 'ς': '$\\varsigma$', 'ο': 'o', 'ℓ': '$\\ell$',
  '✓': '$\\checkmark$', '★': '$\\star$', '⌀': '\\diameter{} (wasysym)',
};
const LATEX_ACCENT = { '́': "\\'", '̀': '\\`', '̂': '\\^', '̈': '\\"', '̃': '\\~', '̄': '\\=',
  '̇': '\\.', '̧': '\\c', '̌': '\\v', '̆': '\\u', '̊': '\\r', '̋': '\\H', '̨': '\\k' };
const GREEK_CAPS = ['gamma', 'delta', 'theta', 'lamda', 'xi', 'pi', 'sigma', 'upsilon', 'phi', 'psi', 'omega'];

// Windows-1252 0x80–0x9F, for Alt+0nnn codes.
const CP1252 = '€\u0081‚ƒ„…†‡ˆ‰Š‹Œ\u008DŽ\u008F\u0090‘’“”•–—˜™š›œ\u009DžŸ';
// Labels for characters that would be invisible.
const INVISIBLE = {
  ' ': 'SPACE', '\u00A0': 'NBSP', '\u202F': 'NNBSP', '\u2009': 'THIN', '\u200A': 'HAIR', '\u2002': 'EN', '\u2003': 'EM',
  ' ': '1/3', ' ': '1/4', ' ': '1/6', '\u2007': 'FIG', ' ': 'PUNC', '\u200B': 'ZWSP', '\u200C': 'ZWNJ',
  '\u200D': 'ZWJ', '\u2060': 'WJ', '\u00AD': 'SHY', '\uFEFF': 'BOM', ' ': 'MATH', '\u3000': 'IDEO', '\t': 'TAB',
};

// Characters that are easily mixed up; a search for one shows the others.
const CONFUSABLE = ['±∓+−', '-‐‑‒–—―−⁃﹣－', '\'’‘‚‛′ʼ`´', '"“”„‟″〃«»', ' \u00A0\u202F\u2009\u200A\u2002\u2003\u2007\u200B\u2060',
  '.·⋅•∙‧・', 'x×✕✗╳⨯', '*∗⁎✱✳', '°º˚⁰∘', 'µμ', 'ΩΩ', 'Ø⌀∅ø', '|‖¦∣ǀ', '/⁄∕⧸', '~≈∼〜≃', '<‹⟨〈', '>›⟩〉', '…⋯', '!¡ǃ', '?¿'];

// ===================== Helpers =====================

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const cps = s => [...s].map(c => c.codePointAt(0));
const hex = n => n.toString(16).toUpperCase().padStart(4, '0');
const segmenter = 'Segmenter' in Intl ? new Intl.Segmenter('de', { granularity: 'grapheme' }) : null;
const graphemes = s => segmenter ? [...segmenter.segment(s)].map(x => x.segment) : [...s];
// Lower case without accents, ß as ss, ä/ae as a: "groesse", "größe" and "grosse" are the same word.
// Only inside a word: "toe", "true", "glue" and "ae" (for æ) stay as typed.
const fold = s => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/ß/g, 'ss').replace(/([aou])e(?=\p{L})/gu, '$1');
// Matches at a word start; "arrow" does not find "narrow".
const atWord = (hay, term) => (' ' + hay.replace(/[-,()/]/g, ' ')).includes(' ' + term);
const shown = c => INVISIBLE[c] ? `<span class="inv">${INVISIBLE[c]}</span>` : esc(/^\p{M}$/u.test(c) ? '◌' + c : c);
const store = {
  get(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch (e) { return fallback; } },
  set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* private mode */ } },
};
// Settings saved before the page was renamed from docs to zeichen.
for (const key of ['Favs', 'Recent', 'Counts', 'Theme', 'EmojiTone']) {
  try {
    const old = localStorage.getItem('docs' + key);
    if (old !== null && localStorage.getItem('zeichen' + key) === null) localStorage.setItem('zeichen' + key, old);
    localStorage.removeItem('docs' + key);
  } catch (e) { /* private mode */ }
}

const DE = new Map();    // character -> German name
const HINT = new Map();  // character -> why not to use it
for (const list of Object.values(TILES)) for (const [c, name, hint] of list) {
  if (!DE.has(c)) DE.set(c, name);
  if (hint) HINT.set(c, hint);
}
let INDEX = null;        // code point -> [cp, English name, HTML entity]
let ROWS = null;
const enName = c => (INDEX && cps(c).length === 1 && INDEX.get(c.codePointAt(0))?.[1]) || '';
const emojiIndex = new Map();
const nameOf = c => DE.get(c) || emojiIndex.get(c)?.label || (enName(c) ? enName(c)[0].toUpperCase() + enName(c).slice(1) : 'U+' + cps(c).map(hex).join(' '));

// ===================== Codes =====================

function winCode(c) {
  if (c.length !== 1) return '';
  const i = CP1252.indexOf(c), n = c.charCodeAt(0);
  if (i >= 0 && !/[\u0081\u008D\u008F\u0090\u009D]/.test(c)) return 'Alt 0' + (128 + i);
  return n >= 0xA0 && n <= 0xFF ? 'Alt 0' + n : '';
}
const macCode = c => (typeof MAC !== 'undefined' && MAC[c]) || '';
function latex(c) {
  if (LATEX[c]) return LATEX[c];
  if (/^[A-Za-z0-9 .,;:!?()\[\]+=\/<>*@'"-]$/.test(c)) return '';
  const m = enName(c).match(/^greek (small|capital) letter (\w+)$/);
  if (m) {
    const g = m[2] === 'lamda' ? 'lambda' : m[2];
    if (m[1] === 'small') return g === 'omicron' ? 'o' : `$\\${g}$`;
    return GREEK_CAPS.includes(m[2]) ? `$\\${g[0].toUpperCase() + g.slice(1)}$` : '';
  }
  const [base, mark] = c.normalize('NFD');
  if (mark && LATEX_ACCENT[mark] && c.normalize('NFD').length === 2) {
    const b = base === 'i' ? '\\i' : base;
    return /[a-z]$/.test(LATEX_ACCENT[mark]) ? `${LATEX_ACCENT[mark]}{${b}}` : `${LATEX_ACCENT[mark]}${b}`;
  }
  return '';
}
function codes(c) {
  const list = cps(c), row = list.length === 1 && INDEX ? INDEX.get(list[0]) : null;
  const out = [['Unicode', list.map(n => 'U+' + hex(n)).join(' ')]];
  if (row && row[2]) out.push(['HTML', row[2]]);
  out.push(['HTML', list.map(n => `&#${n};`).join('')]);
  const tex = latex(c);
  if (tex) out.push(['LaTeX', tex]);
  out.push(['CSS', list.map(n => '\\' + hex(n)).join('')], ['JS', list.map(n => n > 0xFFFF ? `\\u{${hex(n)}}` : `\\u${hex(n)}`).join('')]);
  if (list.length === 1 && list[0] < 128) out.push(['ASCII', String(list[0])]);
  if (macCode(c)) out.push(['Mac', macCode(c)]);
  if (winCode(c)) out.push(['Windows', winCode(c)]);
  else if (list.length === 1) out.push(['Word', hex(list[0]) + ' Alt X']);
  return out;
}

// ===================== Rendering =====================

const TONES = ['Alle Hauttöne', 'Hell', 'Mittelhell', 'Mittel', 'Mitteldunkel', 'Dunkel', 'Standardfarbe'];
let preferredTone = store.get('zeichenEmojiTone', 0);
if (!Number.isInteger(preferredTone) || !TONES[preferredTone]) preferredTone = 0;
function toneControl() {
  return `<label class="tone">Hautton <select data-tone>${TONES.map((name, i) =>
    `<option value="${i}"${preferredTone === i ? ' selected' : ''}>${i ? '👋' + (i <= 5 ? String.fromCodePoint(0x1F3FA + i) : '') + ' ' : ''}${name}</option>`).join('')}</select></label>`;
}
function preferredGlyph(glyph) {
  const family = emojiIndex.get(glyph)?.family;
  if (!preferredTone || preferredTone === 6 || !family || family[0] !== glyph) return glyph;
  const modifier = String.fromCodePoint(0x1F3FA + preferredTone);
  return family.find(c => {
    const tones = c.match(/\p{Emoji_Modifier}/gu);
    return tones?.every(t => t === modifier);
  }) || glyph;
}
function renderEmojiSet() {
  $('[data-chips="emoji"]').innerHTML = CHIPS.emoji.split(' ').map(preferredGlyph).map(chipHTML).join('');
}

function savedChars(key, fallback = []) {
  const list = store.get(key, fallback);
  return Array.isArray(list) ? [...new Set(list.filter(c => typeof c === 'string' && c.length))] : [...fallback];
}
function savedCounts() {
  const value = store.get('zeichenCounts', {});
  return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
}
let favs = savedChars('zeichenFavs', DEFAULT_FAVS);
const isFav = c => favs.includes(c);

// The system decides which shortcut a tile shows: ⌥ keys on a Mac, Alt codes on
// Windows, the Unicode code elsewhere (Linux: Ctrl+Shift+U and the code).
const SYSTEM = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent) ? 'mac'
  : /Win/.test(navigator.platform || navigator.userAgent) ? 'windows' : 'other';
const systemKey = c => SYSTEM === 'mac' ? macCode(c) : SYSTEM === 'windows' ? winCode(c) : '';
function tileHTML(c, name = nameOf(c)) {
  const hint = HINT.get(c);
  const key = hint || systemKey(c) || 'U+' + cps(c).map(hex).join(' ');
  return `<button type="button" class="tile${hint ? ' bad' : ''}${isFav(c) ? ' fav' : ''}" data-c="${esc(c)}">` +
    `<span class="g">${shown(c)}</span><span class="n">${esc(name)}</span><span class="k">${esc(key)}</span></button>`;
}
const chipHTML = c => `<button type="button" class="chip${isFav(c) ? ' fav' : ''}" data-c="${esc(c)}" aria-label="${esc(nameOf(c))}" title="${esc(nameOf(c))}">${shown(c)}</button>`;

function renderSets() {
  $$('[data-tiles]').forEach(el => {
    el.className = 'tiles';
    // A character in two sets (German “ and English “) keeps the name of each set.
    el.innerHTML = TILES[el.dataset.tiles].map(([c, name]) => tileHTML(c, name)).join('');
  });
  $$('[data-chips]').forEach(el => { el.className = 'chips'; el.innerHTML = CHIPS[el.dataset.chips].split(' ').map(chipHTML).join(''); });
  $('[data-tone-control]').innerHTML = toneControl();
  renderEmojiSet();
  renderFavs();
  renderRecent();
}
function renderFavs() {
  const box = $('#favtiles');
  box.innerHTML = favs.length ? favs.map(c => tileHTML(c)).join('')
    : '<p class="empty">Noch keine Favoriten. Rechtsklick, ⌘D bzw. Strg+D auf ein Zeichen oder ☆ in der Detailleiste setzt einen.</p>';
  const editing = document.documentElement.classList.contains('fav-editing');
  box.querySelectorAll('[data-c]').forEach(el => { el.draggable = editing; });
}
function saveFavs(list) {
  favs = list;
  store.set('zeichenFavs', favs);
  renderFavs();
  markFavs();
}
// Most copied first, recent ones break ties.
function renderRecent() {
  const counts = savedCounts(), recent = savedChars('zeichenRecent');
  const list = recent.slice().sort((a, b) => (counts[b] || 0) - (counts[a] || 0)).slice(0, 18);
  $('#recent').innerHTML = list.length ? list.map(chipHTML).join('') : '<p class="note">Noch nichts kopiert</p>';
  // App: the last nine in order of use on top, the most used of the rest below.
  const lately = recent.slice(0, 9), frequent = $('#frequent');
  if (!frequent) return;
  $('#lately').innerHTML = lately.map(chipHTML).join('');
  $('#lately-block').hidden = !lately.length;
  const rest = list.filter(c => !lately.includes(c));
  frequent.innerHTML = rest.map(chipHTML).join('') || (recent.length ? '' : '<p class="note">Erscheint, sobald du Zeichen einfügst.</p>');
  $('#frequent-block').hidden = recent.length > 0 && !rest.length;
}
function markFavs() { $$('[data-c]').forEach(el => el.classList.toggle('fav', isFav(el.dataset.c) && !el.closest('#favtiles, .ex'))); }

// Special characters inside the examples become copyable spans.
const PLAIN = /[\p{L}\p{N} .,;:!?()\[\]'"&+=\/*#%@]/u;
function markExamples() {
  $$('.ex .y, .ex .n').forEach(span => {
    const walk = document.createTreeWalker(span, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walk.nextNode()) nodes.push(walk.currentNode);
    nodes.forEach(node => {
      if (![...node.data].some(ch => !PLAIN.test(ch))) return;
      const frag = document.createDocumentFragment();
      for (const ch of node.data) {
        if (PLAIN.test(ch)) { frag.append(ch); continue; }
        const s = document.createElement('button');
        s.type = 'button';
        s.className = 'sp';
        s.dataset.c = ch;
        s.title = nameOf(ch);
        s.setAttribute('aria-label', s.title + ' kopieren');
        s.textContent = ch;
        frag.append(s);
      }
      node.replaceWith(frag);
    });
  });
}

// ===================== Detail bar, copy, favourites =====================

const detail = $('#detail');
let current = null;
let hoverTimer, detailTrigger;

function showDetail(c, trigger) {
  if (trigger) detailTrigger = trigger;
  current = c;
  const hint = HINT.get(c), en = enName(c), de = DE.get(c);
  const rules = rulesForChar(c).slice(0, 3);
  const aliases = emojiIndex.get(c)?.aliases;
  const sources = { apple: 'Apple', samsung: 'Samsung Community', windows: 'Windows', teams: 'Teams', discord: 'Discord', github: 'GitHub', slack: 'Slack', emoticon: 'Emoticon', de: 'Deutsche Suchbegriffe' };
  const names = aliases ? Object.entries(aliases).map(([key, terms]) =>
    `<div><b>${sources[key]}</b> ${esc(terms.join(', '))}</div>`).join('') : '';
  detail.querySelector('.dbody').innerHTML =
    `<button type="button" class="dg" data-copy="${esc(c)}" aria-label="${esc(nameOf(c))} kopieren" title="Zeichen kopieren">${shown(c)}</button>` +
    `<div class="dname">${esc(nameOf(c))}${de && en ? `<small>${esc(en)}</small>` : ''}${hint ? `<em>${esc(hint)}</em>` : ''}</div>` +
    `<div class="dactions"><button type="button" class="pill star" aria-pressed="${isFav(c)}">${isFav(c) ? '★ Favorit' : '☆ Favorit'}</button>` +
    `<button type="button" class="pill similar">Ähnliche</button><button type="button" class="pill" data-copy="${esc(linkTo(c))}">Link</button>` +
    `<button type="button" class="pill close" aria-label="Schließen">×</button></div>` +
    `<div class="codes">${codes(c).map(([k, v]) => `<button type="button" class="pill" data-copy="${esc(v)}"><span>${k}</span><code>${esc(v)}</code></button>`).join('')}` +
    rules.map(u => `<a class="pill" href="#${u.el.id}" data-go="${u.el.id}"><span>Regel</span>${esc(u.short)}</a>`).join('') + '</div>' +
    (names ? `<details class="emoji-names"><summary>Suchnamen</summary>${names}</details>` : '');
  detail.classList.add('on');
  $$('.sel').forEach(el => el.classList.remove('sel'));
  if (detailTrigger?.dataset.c === c) detailTrigger.classList.add('sel');
}
function hideDetail(restoreFocus = false) {
  clearTimeout(hoverTimer);
  if (restoreFocus && detail.contains(document.activeElement)) {
    const source = detailTrigger?.isConnected && detailTrigger.getClientRects().length ? detailTrigger : input;
    source.focus({ preventScroll: true });
  }
  detailTrigger?.classList.remove('sel');
  detail.classList.remove('on');
  detailTrigger = null;
  current = null;
}
// Direct links: …/zeichen/#U+2013 opens the details of that character.
const linkTo = c => new URL('#U+' + cps(c).map(hex).join('-'), location.href).href;
function openFromHash() {
  const m = location.hash.match(/^#U\+([0-9A-F]{2,6}(?:-[0-9A-F]{2,6})*)$/i);
  if (m) {
    const chars = decodeSequence(m[1].split('-'));
    if (chars) showDetail(chars);
  }
}
addEventListener('hashchange', openFromHash);
addEventListener('popstate', e => {
  const state = e.state;
  if (state?.search) {
    input.value = state.search;
    rulesOnly.checked = !!state.rulesOnly;
    loadIndex();
    runSearch();
    requestAnimationFrame(() => scrollTo({ top: state.y || 0 }));
  } else if (state?.rule) goTo(state.rule, false);
});

const toast = $('#toast');
let toastTimer;
function say(text) {
  toast.textContent = text;
  toast.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('on'), 1400);
}
async function writeClipboard(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch (e) { /* older browsers */ }
  const ta = Object.assign(document.createElement('textarea'), { value: text });
  ta.style.cssText = 'position:fixed;opacity:0';
  document.body.append(ta);
  ta.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
  ta.remove();
  return ok;
}
// Formatted copy (italic, superscript) for Word, PowerPoint and mail, with plain text as fallback.
async function writeRich(html, text) {
  try {
    await navigator.clipboard.write([new ClipboardItem({
      'text/html': new Blob([html], { type: 'text/html' }), 'text/plain': new Blob([text], { type: 'text/plain' }) })]);
    return true;
  } catch (e) { return writeClipboard(text); }
}
// App mode (index.html?app inside the desktop app): the app inserts or copies the
// character itself and closes its window.
// In the app on macOS and Linux the body scrolls inside the rounded window, not the page.
const toTop = () => { window.scrollTo({ top: 0 }); document.body.scrollTop = 0; };
const appCall = (cmd, args) => window.__TAURI__?.core.invoke(cmd, args);
const appPick = document.documentElement.classList.contains('app') && window.__TAURI__ ? text => appCall('pick', { text }) : null;
function recordCopy(c) {
  store.set('zeichenRecent', [c, ...savedChars('zeichenRecent').filter(x => x !== c)].slice(0, 40));
  const counts = savedCounts();
  counts[c] = (counts[c] || 0) + 1;
  store.set('zeichenCounts', counts);
  renderRecent();
}
let appTake = null;  // set in app mode: inserts, copies or collects
async function copyChar(el, collect = false) {
  const c = el.dataset.c;
  if (appTake) { appTake(c, collect, true); return; }
  const ok = await writeClipboard(c);
  if (!ok) { say('Kopieren nicht möglich'); showDetail(c, el); return; }
  el.classList.add('copied');
  setTimeout(() => el.classList.remove('copied'), 700);
  say(`${INVISIBLE[c] ? nameOf(c) : c} kopiert`);
  recordCopy(c);
  showDetail(c, el);
}
let removedFav = null;  // { c, at } for undo in the favourites editor
function toggleFav(c, quiet = false) {
  const was = isFav(c), at = favs.indexOf(c);
  const inList = document.activeElement?.closest?.('#favtiles [data-c]');
  saveFavs(was ? favs.filter(x => x !== c) : [...favs, c]);
  removedFav = was ? { c, at } : null;
  const undo = $('#fav-undo');
  if (undo) undo.hidden = !removedFav || !document.documentElement.classList.contains('fav-editing');
  // The list was rebuilt: keep the focus on the neighbour, or on the next sensible control.
  if (inList) {
    const tiles = $$('#favtiles [data-c]');
    (tiles[Math.min(at, tiles.length - 1)] || (undo && !undo.hidden ? undo : null) || input).focus({ preventScroll: true });
  }
  if (quiet) {
    say(`${INVISIBLE[c] ? nameOf(c) : c} ${was ? 'aus den Favoriten entfernt' : 'als Favorit gespeichert'}`);
    if (current === c) showDetail(c);
  } else showDetail(c);
}
function setFavEditing(on) {
  document.documentElement.classList.toggle('fav-editing', on);
  const button = $('#fav-edit');
  if (button) button.textContent = on ? 'Fertig' : 'Favoriten bearbeiten';
  const hint = $('#fav-hint');
  if (hint) hint.textContent = on ? 'Klick entfernt einen Favoriten. Ziehen oder ⌥/Alt + Pfeiltaste ändert die Reihenfolge.'
    : 'Rechtsklick oder ⌘D bzw. Strg+D auf ein Zeichen setzt einen Favoriten.';
  removedFav = null;
  if ($('#fav-undo')) $('#fav-undo').hidden = true;
  dragged = null;
  renderFavs();
}
function goTo(id, push = true) {
  const el = document.getElementById(id);
  if (!el) return;
  // The search stays in the history: Back returns to the hits, the address names the rule.
  if (push) {
    if (trim(input.value)) history.replaceState({ search: input.value, rulesOnly: rulesOnly.checked, y: scrollY }, '');
    history.pushState({ rule: id }, '', '#' + id);
  }
  clearSearch();
  hideDetail();
  el.tabIndex = -1;
  el.focus({ preventScroll: true });
  el.scrollIntoView({ block: 'center' });
  el.classList.remove('flash');
  void el.offsetWidth;
  el.classList.add('flash');
}

document.addEventListener('change', e => {
  if (!e.target.matches('[data-tone]')) return;
  const inResults = !!e.target.closest('#results');
  preferredTone = Number(e.target.value);
  store.set('zeichenEmojiTone', preferredTone);
  $$('[data-tone]').forEach(select => { select.value = String(preferredTone); });
  renderEmojiSet();
  emojiLimit = EMOJI_PAGE;
  runSearch();
  if (inResults) $('#results [data-tone]')?.focus();
});

document.addEventListener('click', async e => {
  const t = e.target;
  const go = t.closest('[data-go]');
  if (go) {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      goTo(go.dataset.go);
    }
    return;
  }
  const code = t.closest('[data-copy]');
  if (code) {
    const v = code.dataset.copy, ok = code.dataset.html ? await writeRich(code.dataset.html, v) : await writeClipboard(v);
    if (ok && code.classList.contains('dg')) recordCopy(v);
    say(!ok ? 'Kopieren nicht möglich' : [...v].length > 24 || !v.trim() ? 'Kopiert' : `${v} kopiert`);
    return;
  }
  if (t.closest('.star')) { toggleFav(current); $('.star').focus({ preventScroll: true }); return; }
  if (t.closest('.similar')) { rulesOnly.checked = false; input.value = current; runSearch(); loadIndex().then(runSearch); toTop(); return; }
  if (t.closest('#fav-export')) {
    // Invisible characters as \u escapes, so the line stays readable in the code.
    const literal = c => INVISIBLE[c] ? `'\\u${hex(c.codePointAt(0))}'` : `'${c.replace(/[\\']/g, '\\$&')}'`;
    const ok = await writeClipboard(`const DEFAULT_FAVS = [${favs.map(literal).join(', ')}];`);
    say(ok ? 'Liste kopiert' : 'Kopieren nicht möglich');
    return;
  }
  if (t.closest('[data-export]')) { saveData(); return; }
  if (t.closest('[data-import]')) { appCall('keep_open', { on: true }); $('#import-file').click(); return; }
  if (t.closest('#fav-reset') && !confirm('Favoriten auf die Vorgabe zurücksetzen? Eigene Favoriten gehen dabei verloren; vorher „Sichern“ bewahrt sie.')) return;
  if (t.closest('#fav-reset')) { favs = DEFAULT_FAVS.slice(); store.set('zeichenFavs', null); renderFavs(); markFavs(); say('Favoriten zurückgesetzt'); return; }
  if (t.closest('.close')) { hideDetail(true); return; }
  const theme = t.closest('[data-theme-set]');
  if (theme) { setTheme(theme.dataset.themeSet); return; }
  if (t.closest('.clear')) { clearSearch(); input.focus(); return; }
  const example = t.closest('[data-query]');
  if (example) {
    input.value = example.dataset.query;
    input.dispatchEvent(new Event('input'));
    input.focus();
    return;
  }
  if (t.closest('.retry')) { loadIndex(true); runSearch(); return; }
  if (t.closest('.more')) {
    const group = t.closest('.more').dataset.group || 'unicode';
    const old = group === 'emoji' ? emojiLimit : group === 'near' ? nearLimit : limit;
    if (group === 'emoji') emojiLimit += EMOJI_PAGE; else if (group === 'near') nearLimit += 200; else limit += 300;
    runSearch();
    $(`#results [data-group-results="${group}"]`)?.children[old]?.focus();
    return;
  }
  const finding = t.closest('[data-show]');
  if (finding) { showDetail(finding.dataset.show); return; }
  if (t.closest('#fav-edit')) { setFavEditing(!document.documentElement.classList.contains('fav-editing')); return; }
  if (t.closest('#fav-undo') && removedFav) {
    const { c, at } = removedFav;
    if (!isFav(c)) saveFavs([...favs.slice(0, at), c, ...favs.slice(at)]);
    removedFav = null;
    t.closest('#fav-undo').hidden = true;
    $$('#favtiles [data-c]')[at]?.focus({ preventScroll: true });
    return;
  }
  if (t.closest('#snip-edit')) { openSnippetEditor(true); return; }
  if (t.closest('#snip-done')) { openSnippetEditor(false); return; }
  if (t.closest('#snip-add')) { store.set('zeichenSnippets', [...savedSnippets(), { key: '', text: '' }]); renderSnippetEditor(true); return; }
  const remove = t.closest('[data-snip-remove]');
  if (remove) {
    store.set('zeichenSnippets', savedSnippets().filter((_, i) => i !== Number(remove.dataset.snipRemove)));
    renderSnippetEditor();
    return;
  }
  // While editing favourites a click removes one.
  const editingFav = document.documentElement.classList.contains('fav-editing') && t.closest('#favtiles [data-c]');
  if (editingFav) { toggleFav(editingFav.dataset.c, true); return; }
  const snip = t.closest('[data-text]');
  if (snip) {
    const live = snip.dataset.live && textSnippets(liveTokens).find(([label]) => label === snip.dataset.live);
    const text = live ? live[1] : snip.dataset.text;
    if (live) snip.querySelector('b').textContent = text;
    if (appTake) { appTake(text, e.shiftKey, false); return; }
    say(await writeClipboard(text) ? `${text} kopiert` : 'Kopieren nicht möglich');
    return;
  }
  const ch = t.closest('[data-c]');
  if (ch) {
    await copyChar(ch, e.shiftKey);
    if (e.detail === 0 && document.activeElement === ch) $('.star').focus({ preventScroll: true });
  }
});
// Resting on a character shows its details: quickly while the bar is open,
// after a longer pause while it is closed, so passing over does nothing.
document.addEventListener('pointerover', e => {
  const ch = e.target.closest('[data-c]');
  clearTimeout(hoverTimer);
  if (ch && e.pointerType === 'mouse' && !ch.closest('#detail')) {
    hoverTimer = setTimeout(() => showDetail(ch.dataset.c, ch), detail.classList.contains('on') ? 160 : 600);
  }
});
document.addEventListener('focusin', e => { const ch = e.target.closest('[data-c]'); if (ch) showDetail(ch.dataset.c, ch); });

// ===================== Theme =====================

function setTheme(mode) {
  if (mode === 'auto') document.documentElement.removeAttribute('data-theme');
  else document.documentElement.dataset.theme = mode;
  store.set('zeichenTheme', mode);
  $$('[data-theme-set]').forEach(b => b.setAttribute('aria-pressed', b.dataset.themeSet === mode));
}

// ===================== Rules index =====================

// Every [data-rule] is one searchable unit; a heading takes the content up to the next unit.
function readableText(el) {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const parts = [];
  while (walker.nextNode()) parts.push(walker.currentNode.data);
  return parts.join(' ').replace(/\s+/g, ' ').trim();
}
const UNITS = $$('[data-rule]').map(el => {
  const title = el.dataset.rule;
  let raw = readableText(el);
  let preview = raw;
  if (/^H\d$/.test(el.tagName)) {
    const parts = [];
    for (let n = el.nextElementSibling; n && !n.matches('[data-rule], h2, h3'); n = n.nextElementSibling) parts.push(readableText(n));
    preview = parts.join(' · ');
    raw += ' ' + preview;
  } else if (el.matches('tr')) {
    preview = [...el.cells].slice(1).map(readableText).filter(Boolean).join(' · ');
  } else {
    preview = [...el.childNodes].filter(n => n.nodeType === Node.TEXT_NODE).map(n => n.data.trim()).join(' ').trim()
      || [...el.querySelectorAll('.ex .y, .ex .n')].map(readableText).join(' · ');
  }
  const tags = fold(el.dataset.en || '');
  return { el, title, short: title.split(': ').pop(), raw, preview, ftitle: fold(title),
    tags, text: fold(title + ' ' + raw) + ' ' + tags };
});
function rulesForChar(c) {
  const name = fold(DE.get(c) || '');
  return UNITS.filter(u => u.raw.includes(c)).sort((a, b) => (b.ftitle.includes(name) && name ? 1 : 0) - (a.ftitle.includes(name) && name ? 1 : 0));
}

// ===================== Search =====================

const input = $('#q');
const rulesOnly = $('#rules-only');
rulesOnly.addEventListener('change', () => { hideDetail(); runSearch(); });
const EMOJI_PAGE = 12;
let limit = 300, emojiLimit = EMOJI_PAGE;
// Filler words that name nothing; single letters stay (a, e) because they are searched for.
const STOPWORDS = new Set(['nach', 'fur', 'das', 'der', 'die', 'den', 'dem', 'des', 'mit', 'von', 'zum', 'zur', 'ein', 'eine', 'einen',
  'the', 'of', 'for', 'with', 'zeichen', 'symbol', 'sign', 'character']);
const SYNF = Object.fromEntries(Object.entries(SYN).map(([k, v]) => [fold(k), v]));

const validScalar = n => Number.isInteger(n) && n >= 0 && n <= 0x10FFFF && !(n >= 0xD800 && n <= 0xDFFF);
function decodeSequence(hexes) {
  if (hexes.length > 64) return '';
  const points = hexes.map(h => parseInt(h, 16));
  return points.every(validScalar) ? String.fromCodePoint(...points) : '';
}
let entities = {};
function parseCode(q) {
  let m;
  // Accept the exact representations produced by the detail bar, including sequences.
  if (/^(?:&#(?:x[\da-f]+|\d+);)+$/i.test(q)) {
    const points = Array.from(q.matchAll(/&#(x[\da-f]+|\d+);/gi), ([, n]) =>
      /^x/i.test(n) ? parseInt(n.slice(1), 16) : Number(n));
    return points.length <= 64 && points.every(validScalar) ? [String.fromCodePoint(...points)] : [];
  }
  if (/^(?:\\u(?:\{[\da-f]{1,6}\}|[\da-f]{4}))+$/i.test(q) || /^(?:\\[\da-f]{1,6})+$/i.test(q)) {
    const value = decodeSequence([...q.matchAll(/[\da-f]+/gi)].map(match => match[0]));
    return value ? [value] : [];
  }
  if ((m = q.match(/^&([A-Za-z][A-Za-z0-9]+);?$/))) {
    const key = m[1] + ';';
    return Object.hasOwn(entities, key) ? [entities[key]] : [];
  }
  if (/^U\+[0-9a-f]{1,6}(?:(?:\s+U\+|-)[0-9a-f]{1,6})*$/i.test(q)) {
    const value = decodeSequence(q.slice(2).split(/\s+U\+|-/i));
    return value ? [value] : [];
  }
  let points;
  if ((m = q.match(/^0x([0-9a-f]{1,6})$/i))) points = [parseInt(m[1], 16)];
  else if ((m = q.match(/^&#x([0-9a-f]+);?$/i))) points = [parseInt(m[1], 16)];
  else if ((m = q.match(/^&#(\d+);?$/))) points = [Number(m[1])];
  else if (/^[0-9a-f]{4,6}$/i.test(q) && /\d/.test(q)) points = /^\d+$/.test(q) ? [parseInt(q, 16), Number(q)] : [parseInt(q, 16)];
  else if (/^\d{2,3}$/.test(q)) points = [Number(q)];
  else return null;
  return [...new Set(points.filter(validScalar))].map(n => String.fromCodePoint(n));
}

// Prepare the alternatives once per query, outside the Unicode row loop.
const matchDe = (hay, t) => t.length > 3 ? hay.includes(t) : atWord(hay, t);
const alternatives = t => [t, ...(Object.hasOwn(SYNF, t) ? SYNF[t] : []), ...(t.length > 3
  ? Object.entries(SYNF).filter(([k]) => k.startsWith(t)).flatMap(([, v]) => v) : [])];

const PLATFORM = {
  apple: 'apple', iphone: 'apple', ios: 'apple', ipad: 'apple', mac: 'apple',
  samsung: 'samsung', galaxy: 'samsung', 'one ui': 'samsung',
  'microsoft teams': 'teams', teams: 'teams', windows: 'windows', discord: 'discord', slack: 'slack', github: 'github',
};
let flagGlyphs = new Set();
const flagWords = new Set(['flag', 'flags', 'flagge', 'flaggen', 'fahne', 'fahnen']);
const emoticons = new Map();
const emojiWords = s => fold(s).replace(/[_:(),]/g, ' ').replace(/(?!-\d)-/g, ' ').replace(/\s+/g, ' ').trim();
function indexEmoji([glyph, label, english, tags, aliases, variants], inherited = '', family = [glyph, ...(variants || []).map(row => row[0])]) {
  const terms = emojiWords(tags.join(' ') + ' ' + inherited);
  const names = [label, english].map(emojiWords);
  for (const face of aliases.emoticon || []) emoticons.set(face.toLowerCase(), glyph);
  const byPlatform = Object.fromEntries(Object.entries(aliases).filter(([key]) => key !== 'emoticon').map(([k, v]) => [k, v.map(emojiWords)]));
  const all = [...new Set(Object.values(byPlatform).flat())];
  const words = [...names, terms].join(' ');
  const country = label.startsWith('Flagge: ') ? emojiWords(label.slice(8)) : '';
  emojiIndex.set(glyph, { label, names, words, searchText: words + ' ' + all.join(' '), country,
    byPlatform, all, aliases, family, variant: !!inherited });
  variants?.forEach(row => indexEmoji(row, terms + ' ' + names.join(' '), family));
}

function findEmoji(raw) {
  // A device name also works as an ordinary search (e.g. apple -> 🍎).
  const browse = /^emojis?$/i.test(raw.trim());
  const q = fold(raw.trim()).replace(/\bemojis?\b/g, ' ').replace(/\s+/g, ' ').trim();
  const prefix = Object.keys(PLATFORM).find(k => q.startsWith(k + ' ') || q.startsWith(k + ':'));
  const suffix = !prefix && Object.keys(PLATFORM).find(k => q.endsWith(' ' + k));
  const platform = prefix || suffix;
  const term = (prefix ? q.slice(prefix.length) : suffix ? q.slice(0, -suffix.length) : q).trim();
  const face = emoticons.get(term) || emoticons.get(term.replace(/^([:;8])-/, '$1'));
  if (face) return [preferredGlyph(face)];
  const phrase = emojiWords(term);
  if (!browse && (!phrase || (phrase.length < 2 && !platform))) return [];
  const tokens = phrase.split(' ').map(t => t === 'hautton' ? 'hautfarbe' : t);
  // The catalog uses infinitives in its keywords, e.g. „schwitzen“ for „schwitzend“.
  const stems = tokens.map(t => t.replace(/^(.{2,}(?:en|eln|ern))d(?:e[nmrs]?)?$/, '$1'));
  const flagsOnly = flagWords.has(phrase);
  const country = tokens.filter(t => !flagWords.has(t)).join(' ');
  const matches = [];
  for (const [glyph, entry] of emojiIndex) {
    const aliases = platform ? entry.byPlatform[PLATFORM[platform]] || [] : entry.all;
    const exactAlias = aliases.includes(phrase);
    const words = platform ? entry.words + ' ' + aliases.join(' ') : entry.searchText;
    let score;
    if (flagsOnly && flagGlyphs.has(glyph)) score = -2;
    else if (browse) score = 0;
    else if (!platform && /^\(.+\)$/.test(q) && entry.byPlatform.teams?.includes(phrase)) score = -1;
    else if (!platform && /^:.+:$/.test(q) && entry.byPlatform.discord?.includes(phrase)) score = -1;
    else if (!platform && term === phrase && country && entry.country === country) score = -1;
    else if (exactAlias) score = 0;
    else if (/^\d+$/.test(term)) continue;
    else if (entry.names.includes(phrase)) score = 1;
    else if (entry.names.some(n => (' ' + n + ' ').includes(' ' + phrase + ' '))) score = 2;
    else if (tokens.every(t => matchDe(words, t))) score = entry.names.some(n => n.includes(phrase)) ? 3 : 4;
    else if (stems.every((stem, i) => matchDe(words, stem) || (tokens[i] !== stem && matchDe(words, tokens[i])))) score = 5;
    else continue;
    matches.push({ glyph, score: score * 2 + Number(entry.variant) });
  }
  const ordered = matches.sort((a, b) => a.score - b.score).map(hit => hit.glyph);
  if (!preferredTone) return ordered;
  const found = new Set(ordered);
  return [...new Set(ordered.map(glyph => {
    const base = emojiIndex.get(glyph).family[0];
    return found.has(base) ? preferredGlyph(base) : glyph;
  }))];
}

function edits(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 9;
  // Damerau distance: an adjacent swap (pfiel → pfeil) counts as one edit.
  let before = null, prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (before && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], before[j - 2] + 1);
    }
    before = prev;
    prev = row;
  }
  return prev[b.length];
}
let VOCAB = null;
function correct(tokens) {
  VOCAB ??= [...new Set([...DE.values(), ...UNITS.map(u => u.title), ...[...emojiIndex.values()].flatMap(e => [e.label, ...e.names])].flatMap(s => fold(s).split(/[^a-z0-9]+/)).filter(w => w.length > 3))];
  let changed = false;
  const out = tokens.map(t => {
    if (t.length < 4) return t;
    let best = t, dist = t.length > 6 ? 2 : 1;
    for (const w of VOCAB) { const d = edits(t, w.slice(0, t.length + 1)); if (d <= dist && w !== t) { best = w; dist = d - 0.5; } }
    if (best !== t) changed = true;
    return best;
  });
  return changed ? out : null;
}

// Related characters: the confusable group, then Unicode names that end alike
// ("rightwards arrow" finds every arrow to the right).
function similar(c) {
  const out = new Set(emojiIndex.get(c)?.family);
  for (const g of CONFUSABLE) if (g.includes(c)) [...g].forEach(x => out.add(x));
  // Names that end alike, but not on a generic word alone: „plus-minus sign“ and
  // „copyright sign“ share only „sign“.
  const words = enName(c).split(' ').filter(Boolean);
  const GENERIC = new Set(['sign', 'symbol', 'mark', 'letter', 'character', 'with', 'and', 'small', 'capital', 'form', 'digit']);
  if (ROWS && words.length) {
    let hits = words.length > 1 ? ROWS.filter(r => atWord(r[1], words.slice(-2).join(' '))) : [];
    if (hits.length < 6 && !GENERIC.has(words[words.length - 1])) hits = ROWS.filter(r => atWord(r[1], words[words.length - 1]));
    if (words.length > 1 && GENERIC.has(words[words.length - 1]) && hits.length > 40) hits = [];
    hits.slice(0, 200).forEach(r => out.add(String.fromCodePoint(r[0])));
  }
  out.delete(c);
  return [...out];
}
// Every form of a letter: a finds A, ä, á, ª, ⓐ, 𝒶 …
let BASES = null;
function variants(letter) {
  if (!ROWS) return [];
  BASES ??= ROWS.map(r => [String.fromCodePoint(r[0]), String.fromCodePoint(r[0]).normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase()]);
  const base = letter.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase();
  return BASES.filter(([c, b]) => b === base && c !== letter).map(([c]) => c);
}

// Trims only typed whitespace, so a search for a no-break space still works.
const trim = s => s.replace(/^[ \t\r\n]+|[ \t\r\n]+$/g, '');
const ruleTopics = new Map(Object.entries({
  comma: 'komma', commas: 'komma', grammar: 'grammatik', spelling: 'rechtschreibung',
  apostrophe: 'apostroph', units: 'einheiten', dates: 'datum', abbreviations: 'abkurzungen',
}));
// English subject terms and German text share one index, so mixed queries also work.
function findRules(q, single, code) {
  if (single) return /[\p{L}\p{N}]/u.test(single) ? [] : rulesForChar(single);
  if (code) return [...new Set(code.flatMap(rulesForChar))];
  const tokens = fold(q).match(/[\p{L}\p{N}]+/gu) || [];
  if (!tokens.length) return [];
  const exact = q.toLowerCase();
  const topic = ruleTopics.get(fold(q)) || fold(q);
  const score = u => {
    if (u.ftitle.startsWith(topic + ':')) return -1;
    if (tokens.every(t => matchDe(u.ftitle, t))) return 0;
    if (tokens.every(t => atWord(u.tags, t))) return 1;
    if (u.raw.toLowerCase().includes(exact)) return 2;
    return tokens.every(t => matchDe(u.text, t)) ? 3 : 4;
  };
  return UNITS.map(u => ({ u, rank: score(u) })).filter(hit => hit.rank < 4)
    .sort((a, b) => a.rank - b.rank).map(hit => hit.u);
}
function find(raw) {
  const q = trim(raw), f = fold(q);
  const split = s => s.replace(/non[- ‑]breaking/gi, 'nonbreaking').replace(/(\p{L})[-‑](?=\p{L})/gu, '$1 ').split(/\s+/).filter(Boolean);
  // Filler words ("Pfeil nach rechts", "Zeichen für Euro") would match no name; drop them
  // as long as something else is left. The typed tokens keep case and spelling.
  let tokens = split(f), raws = split(q);
  if (raws.length !== tokens.length) raws = tokens;
  const keep = tokens.map(t => !STOPWORDS.has(t));
  if (keep.some(Boolean) && keep.some(k => !k)) {
    tokens = tokens.filter((_, i) => keep[i]);
    raws = raws.filter((_, i) => keep[i]);
  }
  // A number that only names a control character (10, 31) searches as text.
  let code = parseCode(q)?.filter(c => !/[\u0000-\u001F\u007F-\u009F]/.test(c)) ?? null;
  if (code && !code.length) code = null;
  const single = emojiIndex.has(q) || graphemes(q).length === 1 ? q : null;
  if (rulesOnly.checked) {
    return { rules: findRules(q, single, code), page: [], emoji: [], near: [], uni: [], tokens };
  }
  // fold() turns "ue" into "u" for German; English Unicode names need the word as typed too.
  const typed = raws.map(t => t.toLowerCase());
  const terms = tokens.map((t, i) => typed.length === tokens.length && typed[i] !== t ? [...alternatives(t), typed[i]] : alternatives(t));
  const matchEn = (hay, i) => terms[i].some(word => atWord(hay, word));
  const alias = Object.hasOwn(ALIAS, q.toLowerCase()) ? graphemes(ALIAS[q.toLowerCase()]) : [];
  const seen = new Set();
  const page = [];
  const add = c => { if (!seen.has(c)) { seen.add(c); page.push(c); } };
  alias.forEach(add);
  // A LaTeX command: \alpha, \leq, \rightarrow (tables in tools.js).
  const tex = q.match(/^\\([A-Za-z]+)$/)?.[1];
  if (tex && typeof GREEK !== 'undefined') [GREEK[tex], SYMS[tex]].filter(Boolean).forEach(add);
  // A Windows Alt code: alt+0150, alt 0150, 0150.
  const alt = q.match(/^(?:alt\s*\+?\s*)?0(\d{3})$/i)?.[1];
  if (alt && Number(alt) >= 128 && Number(alt) <= 255) add(windows1252.decode(Uint8Array.of(Number(alt))));
  // A Mac shortcut: "⌥-", "⌥⇧-", "opt -", "option shift w" finds what it types.
  const mac = q.replace(/\b(?:option|opt|alt)\b/gi, '⌥').replace(/\b(?:shift|umschalt)\b/gi, '⇧').replace(/[+\s]/g, '');
  const macKey = mac.match(/^(⌥⇧|⇧⌥|⌥)(.)$/u);
  if (macKey && typeof MAC !== 'undefined') {
    const wanted = (macKey[1].includes('⇧') ? '⌥ ⇧ ' : '⌥ ') + macKey[2].toUpperCase();
    for (const [c, keys] of Object.entries(MAC)) if (keys === wanted || keys === wanted + ' ␣') add(c);
  }
  if (code) code.filter(c => !/[\u0000-\u001F\u007F-\u009F]/.test(c)).forEach(add);
  if (single && !/[\u0000-\u001F\u007F-\u009F]/.test(single)) add(single);
  // Found by name: the character called exactly so first („Winkel“ → ∠), then names
  // with the word, then names starting with it, then nicknames and partial words.
  const named = [];
  if (!single && !code && tokens.length) {
    for (const [c, words] of Object.entries(NICKNAMES)) if (tokens.every(t => matchDe(fold(words), t))) named.push(c);
  }
  for (const [set, list] of Object.entries(TILES)) for (const [c, name] of list) {
    const hit = single ? c === single
      : code ? code.includes(c)
      : tokens.every((t, i) => matchDe(fold(name + ' ' + set), t) || matchEn(enName(c), i));
    if (hit) named.push(c);
  }
  // Greek letters by name (alpha, Omega), small ones first: they are no tiles, only chips.
  if (!single && !code && tokens.length) {
    const greek = CHIPS.greek.split(' ');
    for (const c of [...greek.filter(x => x !== x.toUpperCase()), ...greek.filter(x => x === x.toUpperCase())]) {
      const words = fold(nameOf(c) + ' griechisch griechischer buchstabe').split(/[^\p{L}]+/u);
      if (tokens.every(t => words.includes(t))) named.push(c);
    }
  }
  const rank = c => {
    const own = fold(nameOf(c)).split(/[^\p{L}\p{N}]+/u).filter(Boolean);
    if (own.join(' ') === tokens.join(' ')) return 0;
    const words = [...own, ...fold(NICKNAMES[c] || '').split(/\s+/)];
    if (tokens.every(t => words.includes(t))) return 1;
    if (tokens.every(t => words.some(w => w.startsWith(t)))) return 2;
    return 3;
  };
  const ranked = [...new Set(named)].map((c, i) => [c, rank(c), i]);
  ranked.sort((a, b) => a[1] - b[1] || a[2] - b[2]);
  ranked.forEach(([c]) => add(c));
  // The app inserts characters; rules stay on the website.
  const rules = document.documentElement.classList.contains('app') ? [] : findRules(q, single, code);
  const emoji = single || (code && !/^\d+$/.test(q)) ? [] : findEmoji(q).filter(c => !seen.has(c));
  emoji.forEach(c => seen.add(c));
  let uni = [];
  if (ROWS && !code && !single && tokens.length) {
    uni = ROWS.filter(r => tokens.every((t, i) => matchEn(r[1], i) || r[2] === '&' + raws[i] + ';' || r[2] === '&' + typed[i] + ';'));
    const score = r => (tokens.includes(r[1]) ? 0 : 1000) + r[1].length;
    uni.sort((a, b) => score(a) - score(b));
    uni = uni.map(r => String.fromCodePoint(r[0]));
    if (preferredTone) uni = uni.map(preferredGlyph);
    uni = uni.filter(c => !seen.has(c));
  }
  let near = [];
  const anchor = single || alias[0] || (code?.length === 1 ? code[0] : null);
  if (anchor && ROWS) near = (/^\p{L}$/u.test(anchor) ? variants(anchor) : similar(anchor)).filter(c => !seen.has(c));
  if (/^[a-f]{4,6}$/i.test(q)) {
    const literal = decodeSequence([q]);
    if (literal && !seen.has(literal) && !uni.includes(literal)) uni.push(literal);
  }
  uni = uni.filter(c => !near.includes(c));
  // Keep explicit character shortcuts first. A partial character name such as
  // „Zu Händen“ should follow an exact emoji name or alias for „Hand“.
  const best = emojiIndex.get(emoji[0]);
  const pageWord = page.some(c => emojiWords(nameOf(c)).split(' ').includes(f));
  const directEmoji = best && (best.country === f || best.all.includes(f) ||
    best.names.some(n => n.split(' ').includes(f)));
  const emojiFirst = /^\d+$/.test(q) || /\bemojis?\b/i.test(q) ||
    (!single && !code && !alias.length && !pageWord && directEmoji);
  return { page, emoji, emojiFirst, near, rules, uni, tokens };
}

// Text snippets of the user, kept only in this browser or app ("Textbausteine").
const savedSnippets = () => store.get('zeichenSnippets', []).filter(x => x && typeof x.text === 'string');
function ownSnippets(tokens) {
  if (!tokens.length) return [];
  return savedSnippets().filter(x => x.text && tokens.every(t => fold(x.key || '').includes(t) || fold(x.text).includes(t)))
    .map(x => [x.key || 'Textbaustein', x.text]);
}

// Date and time to insert: "datum", "heute", "uhrzeit", "jetzt", "date", "time" and so on.
// Formatted for the system's language; ISO 8601 for files and data.
const DATE_WORDS = ['datum', 'heute', 'date', 'today'];
const TIME_WORDS = ['uhrzeit', 'zeit', 'uhr', 'jetzt', 'time', 'now'];
function textSnippets(tokens) {
  const asks = words => tokens.some(t => words.some(w => t.length >= 4 ? w.startsWith(t) : w === t));
  const date = asks(DATE_WORDS), time = asks(TIME_WORDS);
  if (!date && !time) return [];
  const now = new Date(), format = options => new Intl.DateTimeFormat(undefined, options).format(now);
  const pad = n => String(n).padStart(2, '0');
  const iso = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const out = [];
  if (date) {
    out.push(['Datum', format({ dateStyle: 'medium' })], ['Datum lang', format({ dateStyle: 'long' })],
      ['Mit Wochentag', format({ dateStyle: 'full' })], ['ISO 8601', iso]);
  }
  if (time) {
    out.push(['Uhrzeit', format({ timeStyle: 'short' })], ['Mit Sekunden', format({ timeStyle: 'medium' })]);
  }
  out.push(['Datum und Uhrzeit', format({ dateStyle: 'medium', timeStyle: 'short' })]);
  if (time) out.push(['ISO 8601 mit Uhrzeit', `${iso}T${pad(now.getHours())}:${pad(now.getMinutes())}`]);
  return out;
}

let handedOver = '';  // text the app took from the other app's selection
let liveTokens = [];   // query words of the shown date and time suggestions
const NEAR_PAGE = 24;
let nearLimit = NEAR_PAGE;
function runSearch() {
  const raw = input.value;
  const status = $('#search-status');
  document.body.classList.toggle('searching', !!trim(raw));
  if (!trim(raw)) { rulesOnly.checked = false; $('#results .out').replaceChildren(); status.textContent = ''; return; }
  const ready = allLoaded() || (rulesOnly.checked && !raw.trim().startsWith('&'));
  let r = find(raw), hint = '';
  if (ready && !r.emoji.length && !r.page.length && !r.near.length && !r.rules.length && !r.uni.length) {
    const fixed = correct(r.tokens);
    if (fixed) {
      const candidate = find(fixed.join(' '));
      if (candidate.page.length || candidate.emoji.length || candidate.rules.length || candidate.uni.length || candidate.near.length) {
        r = candidate;
        hint = fixed.join(' ');
      }
    }
  }
  let html = hint ? `<p class="note">Ergebnisse für „${esc(hint)}“</p>` : '';
  // „Nur Regeln anzeigen“ applies to every kind of result, suggestions included.
  liveTokens = r.tokens;
  const dated = rulesOnly.checked ? [] : textSnippets(r.tokens);
  const snippets = rulesOnly.checked ? [] : [...ownSnippets(r.tokens), ...dated,
    ...(typeof toolSuggestions === 'function'
      ? toolSuggestions(raw, trim(raw) === handedOver || (r.tokens.length > 1 && !r.page.length && !r.emoji.length)) : [])];
  const snippetHTML = snippets.length ? `<div class="rhead"><h3>Vorschläge</h3></div><div class="snips">` +
    snippets.map(([label, text]) => `<button type="button" class="snip" data-text="${esc(text)}"${dated.some(d => d[0] === label && d[1] === text) ? ` data-live="${esc(label)}"` : ''}>` +
      `<b>${esc(text)}</b><span>${esc(label)}</span></button>`).join('') + '</div>' : '';
  // A character written as a code (\u2013, 0x2013, U+2013, &#8211;, Alt+0150) is the answer:
  // it comes before any formula or number conversion of the same text.
  const explicit = r.page.length && /^(?:\\u|\\x|\\[\da-f]|u\+|0x|&#|alt\s*\+?\s*0\d{3}$|0\d{3}$)/i.test(trim(raw));
  const pageHTML = r.page.length ? `<div class="rhead"><h3>Zeichen</h3><span>${r.page.length}</span></div><div class="tiles">${r.page.map(c => tileHTML(c)).join('')}</div>` : '';
  if (explicit) html += pageHTML + snippetHTML;
  else html += snippetHTML;
  // A formula or a conversion is the answer; single letters like U, R, I would only
  // pull in unrelated rules and Unicode names.
  if (!explicit && snippets.some(([label]) => /^(Formel|Umgerechnet)/.test(label))) { r.rules = []; r.uni = []; r.near = []; r.emoji = []; }
  if (!r.emojiFirst && !explicit) html += pageHTML;
  if (r.emoji.length) {
    const visible = r.emoji.slice(0, emojiLimit);
    html += `<div class="rhead"><h3>Emoji</h3><span>${visible.length < r.emoji.length ? visible.length + ' von ' : ''}${r.emoji.length}</span>${toneControl()}</div>` +
      `<div class="tiles" data-group-results="emoji">${visible.map(c => tileHTML(c)).join('')}</div>` +
      (visible.length < r.emoji.length ? '<button type="button" class="pill more" data-group="emoji">Mehr Emoji anzeigen</button>' : '');
  }
  if (r.emojiFirst && !explicit) html += pageHTML;
  // Related characters: a first handful, the rest on request.
  if (r.near.length) {
    const shownNear = r.near.slice(0, nearLimit);
    html += `<div class="rhead"><h3>Ähnliche Zeichen</h3><span>${shownNear.length < r.near.length ? shownNear.length + ' von ' : ''}${r.near.length}</span></div>` +
      `<div class="chips" data-group-results="near">${shownNear.map(chipHTML).join('')}</div>` +
      (shownNear.length < r.near.length ? '<button type="button" class="pill more" data-group="near">Mehr ähnliche Zeichen</button>' : '');
  }
  if (r.rules.length) {
    html += `<div class="rhead"><h3>Regeln</h3><span>${r.rules.length}</span></div><div class="hits">` +
      r.rules.map(u => `<a class="hit" href="#${u.el.id}" data-go="${u.el.id}"><b>${esc(u.title)}</b>` +
        `<span>${esc(u.preview.slice(0, 160))}</span></a>`).join('') + '</div>';
  }
  if (r.uni.length) {
    html += `<div class="rhead"><h3>Alle Zeichen</h3><span>${r.uni.length > limit ? limit + ' von ' : ''}${r.uni.length}</span></div>` +
      `<div class="chips" data-group-results="unicode">${r.uni.slice(0, limit).map(chipHTML).join('')}</div>` +
      (r.uni.length > limit ? '<button type="button" class="pill more">Mehr anzeigen</button>' : '');
  }
  if (ready && !snippets.length && !r.emoji.length && !r.page.length && !r.near.length && !r.rules.length && !r.uni.length) {
    html += `<p class="empty">${rulesOnly.checked ? 'Keine passende Regel. Ändere den Suchbegriff oder deaktiviere „Nur Regeln anzeigen“.' : 'Keine Treffer. Probiere ein anderes Suchwort oder füge das Zeichen ein.'}</p>`;
  }
  if (!ready) {
    html += indexFailed ? '<p class="note">Ein Teil der Suchdaten fehlt. <button type="button" class="pill retry">Erneut laden</button></p>'
      : '<p class="note">Suchdaten werden geladen …</p>';
  }
  $('#results .out').innerHTML = html;
  selectResult($(appPick ? '#results [data-text], #results [data-c]' : '#results [data-text], #results [data-c], #results [data-go]'));
  const count = snippets.length + r.page.length + r.emoji.length + r.near.length + r.rules.length + r.uni.length;
  status.textContent = ready ? `${count} Treffer` : indexFailed ? 'Suchdaten teilweise verfügbar' : 'Suchdaten werden geladen';
  markFavs();
}
function clearSearch() { input.value = ''; limit = 300; emojiLimit = EMOJI_PAGE; nearLimit = NEAR_PAGE; runSearch(); }
// One selected result: highlighted, named in the app footer and taken by Enter.
function selectResult(el) {
  $$('#results .active').forEach(x => x !== el && x.classList.remove('active'));
  el?.classList.add('active');
}
document.addEventListener('focusin', e => {
  const item = e.target.closest?.('#results [data-text], #results [data-c], #results [data-go]');
  if (item) selectResult(item);
});

input.addEventListener('input', () => {
  hideDetail();
  if (narrow.matches && trim(input.value)) contents.open = false;
  limit = 300;
  emojiLimit = EMOJI_PAGE;
  nearLimit = NEAR_PAGE;
  toTop();
  loadIndex();
  runSearch();
});
input.addEventListener('keydown', e => {
  if (e.key === 'Escape') { hideDetail(); clearSearch(); e.stopPropagation(); }
  if (e.key === 'ArrowDown' && trim(input.value)) {
    const first = $('#results [data-text], #results [data-c], #results [data-go]');
    if (first) { e.preventDefault(); first.focus(); }
  }
  if (e.key === 'Enter' && trim(input.value) && !e.isComposing) {
    const chosen = $('#results .active') || $(appPick ? '#results [data-text], #results [data-c]' : '#results [data-text], #results [data-c], #results [data-go]');
    if (chosen) chosen.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, shiftKey: e.shiftKey }));
  }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && document.activeElement !== input) {
    if (current) hideDetail(true);
    else if (input.value) { clearSearch(); input.focus(); }
  }
  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName) || document.activeElement.isContentEditable;
  // ⌘F / Strg+F and ⌘K / Strg+K always go to the search; "/" only outside text fields.
  if ((/^[fk]$/i.test(e.key) && (e.metaKey || e.ctrlKey) && !e.altKey) || (e.key === '/' && !typing)) {
    e.preventDefault(); input.focus(); input.select();
    return;
  }
  // Typing anywhere else starts a new search with that character. Option and AltGr
  // characters count (⌥ ^ types „); shortcuts with ⌘ or Strg alone do not.
  if (!typing && !e.isComposing && [...e.key].length === 1 && e.key !== ' ' && !e.metaKey && !(e.ctrlKey && !e.altKey)) {
    e.preventDefault();
    input.value = e.key;
    input.focus();
    input.dispatchEvent(new Event('input'));
  }
});
const contents = $('#contents');
const narrow = matchMedia('(max-width: 860px)');
const fitContents = () => { contents.open = !narrow.matches; };
narrow.addEventListener('change', fitContents);
fitContents();
$$('nav a, .top h1 a').forEach(a => a.addEventListener('click', () => {
  if (input.value) clearSearch();
  hideDetail();
  if (narrow.matches) contents.open = false;
}));

const indexURL = document.currentScript.dataset.index;
let indexRequest, indexFailed = false;
const allLoaded = () => !!ROWS && emojiIndex.size > 0;
function loadIndex(retry = false) {
  if (indexRequest && !(retry && indexFailed)) return indexRequest;
  indexFailed = false;
  indexRequest = new Promise(resolve => {
    const script = document.createElement('script');
    script.src = indexURL;
    script.onload = script.onerror = () => {
      script.remove();
      const data = window.zeichenSearchData;
      if (data) {
        delete window.zeichenSearchData;
        ROWS = data.unicode.rows;
        entities = data.unicode.entities;
        INDEX = new Map(ROWS.map(r => [r[0], r]));
        flagGlyphs = new Set(data.emoji.flags);
        data.emoji.rows.forEach(row => indexEmoji(row));
        VOCAB = null;
        renderEmojiSet();
        renderFavs();
        renderRecent();
        if ($('#tool-in').value && typeof runImprove === 'function') runImprove();
        if (current && !detail.contains(document.activeElement)) showDetail(current);
      } else {
        indexFailed = true;
      }
      if (trim(input.value)) runSearch();
      resolve();
    };
    document.head.append(script);
  });
  return indexRequest;
}

// ===================== Navigation =====================

function spy() {
  const links = new Map($$('nav a').map(a => [a.hash.slice(1), a]));
  const sections = $$('main [id]').filter(s => links.has(s.id));
  let queued = false;
  const update = () => {
    queued = false;
    const line = $('.top').offsetHeight + 120;
    const searching = !!trim(input.value);
    let cur = sections[0];
    if (!searching) {
      for (const s of sections) if (s.getBoundingClientRect().top <= line) cur = s;
    }
    links.forEach(a => {
      const active = !searching && a === links.get(cur.id);
      a.classList.toggle('on', active);
      if (active) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
  };
  const schedule = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  new MutationObserver(schedule).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  update();
}

// ===================== Start =====================

setTheme(store.get('zeichenTheme', 'auto'));
renderSets();
// Wide tables scroll sideways on narrow screens: focusable, so the keyboard can scroll them.
$$('.tablewrap').forEach(wrap => {
  wrap.tabIndex = 0;
  wrap.setAttribute('role', 'region');
  wrap.setAttribute('aria-label', `Tabelle: ${wrap.closest('section')?.querySelector('h2')?.textContent || 'Übersicht'}`);
});
markExamples();
markFavs();
spy();
openFromHash();
loadIndex();
// Offline copy; only over HTTPS, where service workers run.
if ('serviceWorker' in navigator && window.isSecureContext && location.protocol !== 'file:' && !document.documentElement.classList.contains('app')) {
  navigator.serviceWorker.register('sw.js').catch(() => { /* offline copy is optional */ });
}

// ===================== Backup =====================

// Favourites and snippets as a file: to move to another computer, or between browser and app.
function backup() {
  return JSON.stringify({ format: 'zeichen', version: 1, favourites: favs, snippets: savedSnippets() }, null, 2);
}
function dataNote(text) {
  const note = $('#set-data-note');
  if (appPick && note) note.textContent = text; else say(text);
}
async function saveData() {
  const name = `Zeichen-Daten-${new Date().toISOString().slice(0, 10)}.json`;
  if (appPick) {
    // macOS may ask once for access to Downloads: that must not close the window.
    appCall('keep_open', { on: true });
    appCall('export_data', { name, json: backup() })
      .then(path => dataNote(`Gesichert: ${path}`), error => dataNote(String(error)))
      .finally(() => appCall('keep_open', { on: false }));
    return;
  }
  const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([backup()], { type: 'application/json' })), download: name });
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  say('Gesichert');
}
// Adds what is missing; nothing that is there is changed or removed.
function restore(text) {
  let data;
  try { data = JSON.parse(text); } catch (e) { data = null; }
  if (!data || data.format !== 'zeichen') return 'Die Datei ist keine Sicherung von Zeichen.';
  if (!Array.isArray(data.favourites) && !Array.isArray(data.snippets)) return 'Die Datei enthält keine Favoriten oder Textbausteine.';
  const chars = (Array.isArray(data.favourites) ? data.favourites : [])
    .filter(c => typeof c === 'string' && c.length <= 64).map(c => c.normalize('NFC'))
    .filter(c => graphemes(c).length === 1 && !/[\u0000-\u001F\u007F-\u009F]/.test(c) && !isFav(c));
  const have = savedSnippets();
  const snippets = (Array.isArray(data.snippets) ? data.snippets : [])
    .filter(x => x && typeof x.text === 'string' && x.text && x.text.length <= 20000)
    .map(x => ({ key: typeof x.key === 'string' ? x.key.slice(0, 200) : '', text: x.text }))
    .filter((x, i, list) => !have.some(h => h.key === x.key && h.text === x.text) && list.findIndex(y => y.key === x.key && y.text === x.text) === i);
  const added = [...new Set(chars)];
  if (added.length) saveFavs([...favs, ...added]);
  if (snippets.length) store.set('zeichenSnippets', [...have, ...snippets]);
  return `${added.length} ${added.length === 1 ? 'Favorit' : 'Favoriten'} und ${snippets.length} ${snippets.length === 1 ? 'Textbaustein' : 'Textbausteine'} übernommen.`;
}
$('#import-file').addEventListener('change', async e => {
  appCall('keep_open', { on: false });
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  dataNote(file.size > 2e6 ? 'Die Datei ist zu groß für eine Sicherung.' : restore(await file.text()));
});
window.addEventListener('focus', () => appCall('keep_open', { on: false }));

// ===================== App mode =====================

// Panels in the app window: snippet editor, settings, short guide. One at a time.
const PANELS = ['snippet-editor', 'settings', 'welcome'];
const openPanel = () => PANELS.find(id => $('#' + id) && !$('#' + id).hidden) || null;
let welcomePending = false;  // the first-run guide stays until it is closed
let cancelRecording = () => {};
function showPanel(id) {
  if (id !== 'welcome') welcomePending = false;
  if (id !== 'settings') cancelRecording();
  PANELS.forEach(p => { if ($('#' + p)) $('#' + p).hidden = p !== id; });
  document.documentElement.classList.toggle('panel-open', !!id);
  if (!id) input.focus();
}
const MOD = SYSTEM === 'mac' ? '⌘' : 'Strg+';
let collected = [];  // [text, isCharacter] waiting to be inserted together
// The first nine results while searching, otherwise the first nine favourites.
const quickItems = () => $$(document.body.classList.contains('searching') ? '#results [data-text], #results [data-c]' : '#favtiles [data-c]')
  .filter(el => el.offsetParent).slice(0, 9);
const take = (el, collect) => el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, shiftKey: collect }));

if (appPick) {
  input.placeholder = 'Zeichen, Emoji, Datum, Formel …';
  // Arrow keys move between characters, Escape clears the search or closes the window.
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !e.isComposing) {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (openPanel()) showPanel(null);
      else if (collected.length) { collected = []; renderCollect(); }
      else if (trim(input.value)) { clearSearch(); input.focus(); } else appCall('hide');
      return;
    }
    // ⌘1–9 / Strg+1–9 takes one of the first nine results or favourites directly.
    const digit = /^Digit([1-9])$/.exec(e.code);
    const editingFavs = document.documentElement.classList.contains('fav-editing');
    if (digit && (SYSTEM === 'mac' ? e.metaKey : e.ctrlKey) && !e.altKey && !editingFavs) {
      const el = quickItems()[digit[1] - 1];
      if (el) { e.preventDefault(); take(el, e.shiftKey); }
      return;
    }
    // Shift+Enter on a selected item collects it.
    if (e.key === 'Enter' && e.shiftKey && !editingFavs && document.activeElement?.closest?.('[data-c], [data-text]')) {
      e.preventDefault();
      take(document.activeElement.closest('[data-c], [data-text]'), true);
      return;
    }
    if (e.key === 'Enter' && !e.shiftKey && collected.length && document.activeElement === input && !trim(input.value)) {
      e.preventDefault();
      appTake('', false, false);
      return;
    }
    if (!/^Arrow(Up|Down|Left|Right)$/.test(e.key) || document.activeElement === input && e.key !== 'ArrowDown') return;
    if (document.activeElement !== input && /^(SELECT|TEXTAREA|INPUT)$/.test(document.activeElement.tagName)) return;
    const items = $$(document.body.classList.contains('searching') ? '#results [data-text], #results [data-c]' : '#lately [data-c], #favtiles [data-c], #frequent [data-c]')
      .filter(el => el.offsetParent);
    if (!items.length) return;
    e.preventDefault();
    const at = items.indexOf(document.activeElement);
    if (at < 0) { items[0].focus(); if (items[0].closest('#results')) selectResult(items[0]); return; }
    // Up and down jump one row of the focused group (suggestions, tiles, chips).
    const group = items[at].parentElement;
    const inGroup = items.filter(el => el.parentElement === group);
    const perRow = Math.max(1, inGroup.filter(el => el.offsetTop === inGroup[0].offsetTop).length);
    const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: perRow, ArrowUp: -perRow }[e.key];
    const next = at + step;
    if (next < 0) { input.focus(); return; }
    const item = items[Math.min(next, items.length - 1)];
    item.focus();
    if (item.closest('#results')) selectResult(item);
  }, true);
  // Each time the window opens: start in the search field with the last query selected.
  // The app hands over text selected in the other app (macOS); it becomes the query.
  // What Enter does in the other app: "insert", "copy" (no text field, or no permission).
  let takeMode = 'copy';
  window.__TAURI__.event.listen('shown', event => {
    // A fresh start: no editor stays open across closing (a click would remove a favourite).
    if (!welcomePending) showPanel(null);
    setFavEditing(false);
    collected = [];
    renderCollect();
    toTop();
    const payload = event.payload && typeof event.payload === 'object' ? event.payload : { selection: event.payload };
    takeMode = payload.mode === 'copy' ? 'copy' : 'insert';
    const selection = typeof payload.selection === 'string' ? payload.selection.trim() : '';
    handedOver = selection;
    if (selection && selection.length <= 2000) { input.value = selection; input.dispatchEvent(new Event('input')); }
    // Date and time suggestions are recomputed for the current moment.
    else if (trim(input.value)) runSearch();
    input.focus();
    input.select();
    describe();
  });
  window.__TAURI__.event.listen('edit-snippets', () => openSnippetEditor(true));
  window.__TAURI__.event.listen('settings', () => openSettings());
  // Without the macOS Accessibility permission the app can only copy; say so.
  const checkPermission = () => appCall('permission').then(ok => { $('#perm-banner').hidden = ok !== false; describe(); });
  window.__TAURI__.event.listen('shown', checkPermission);
  // Text size from the system: Windows (Accessibility → Text size), Linux (GNOME text scaling);
  // macOS through the system font size, which follows the system text size setting.
  const probe = document.createElement('span');
  probe.style.cssText = 'font: -apple-system-body; position: absolute; visibility: hidden';
  const applyScale = () => appCall('text_scale').then(scale => {
    if (!scale && /Mac/.test(navigator.platform)) {
      document.body.append(probe);
      const size = parseFloat(getComputedStyle(probe).fontSize);
      probe.remove();
      scale = size > 0 ? size / 13 : 1;
    }
    const zoom = scale > 0.5 && scale < 3 ? scale : 1;
    document.documentElement.style.setProperty('--zoom', zoom);
    document.documentElement.style.setProperty('--zoom-foot', Math.min(zoom, 1.5));
  });
  window.__TAURI__.event.listen('shown', applyScale);
  applyScale();
  checkPermission();
  $('#perm-open').addEventListener('click', () => appCall('open_permission'));
  // Grip in the corner: drag to resize the window; the app keeps the size.
  const grip = document.createElement('div');
  grip.className = 'resize-grip';
  grip.title = 'Größe ändern';
  grip.addEventListener('pointerdown', e => { e.preventDefault(); window.__TAURI__.window.getCurrentWindow().startResizeDragging('SouthEast'); });
  document.body.append(grip);
  // Footer: what Enter inserts (name, code, shortcut on this system) and the keys.
  const foot = document.createElement('footer');
  foot.className = 'app-foot';
  foot.innerHTML = '<span class="foot-item"></span><span class="foot-keys"></span>';
  const slot = foot.querySelector('.foot-item'), keys = foot.querySelector('.foot-keys');
  // Only the keys that do something right now, named after what they do.
  function describe() {
    const editor = !!openPanel();
    const focused = document.activeElement?.closest?.('#results [data-c], #results [data-text], #lately [data-c], #favtiles [data-c], #frequent [data-c]');
    const el = editor ? null : focused || (document.body.classList.contains('searching') ? $('#results .active') : null);
    const copyOnly = takeMode === 'copy' || !$('#perm-banner').hidden;
    if (!el?.isConnected) slot.innerHTML = copyOnly ? '<span class="foot-name">Enter kopiert nur</span>' : '';
    else if (el.dataset.c) {
      const c = el.dataset.c, key = systemKey(c);
      const code = [cps(c).map(n => 'U+' + hex(n)).join(' '), key].filter(Boolean).join(' · ');
      slot.innerHTML = `<b>${shown(c)}</b><span class="foot-name">${esc(nameOf(c))}</span><code>${esc(code)}</code>`;
    } else {
      slot.innerHTML = `<span class="foot-name">${esc(el.querySelector('span')?.textContent || '')}</span>`;
    }
    const fav = document.documentElement.classList.contains('fav-editing') && focused?.closest('#favtiles');
    const list = [];
    if (!editor && !el && document.activeElement === input) list.push(['↓', 'Wählen', 'foot-move']);
    if (!editor && !document.documentElement.classList.contains('fav-editing') && quickItems().length) list.push([MOD + '1–9', 'Direkt', 'foot-move']);
    if (el && !fav) list.push(['↵', collected.length ? (copyOnly ? 'Alle kopieren' : 'Alle einfügen') : copyOnly ? 'Kopieren' : 'Einfügen']);
    if (fav) list.push(['↵', 'Entfernen']);
    list.push(['esc', editor ? 'Fertig' : collected.length ? 'Sammlung leeren' : trim(input.value) ? 'Leeren' : 'Schließen']);
    keys.innerHTML = list.map(([k, label, cls]) => `<span${cls ? ` class="${cls}"` : ''}><kbd>${k}</kbd> ${label}</span>`).join('');
  }
  const later = () => requestAnimationFrame(describe);
  document.addEventListener('focusin', later);
  document.addEventListener('focusout', later);
  document.addEventListener('keyup', later);
  input.addEventListener('input', later);
  new MutationObserver(later).observe($('#results'), { childList: true, subtree: true });
  new MutationObserver(later).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  new MutationObserver(later).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  document.body.append(foot);

  // Collecting: Shift+Enter or Shift+click adds to the collection, Enter inserts all of it.
  function renderCollect() {
    $('#collect').hidden = !collected.length;
    $('#collect-text').textContent = collected.map(([text]) => text).join('');
    later();
  }
  appTake = (text, collect, isChar) => {
    if (collect) {
      collected.push([text, isChar]);
      renderCollect();
      say(`${INVISIBLE[text] ? nameOf(text) : text} gesammelt`);
      return;
    }
    // Enter right after Shift+Enter on the same result means "insert what I collected".
    const repeat = collected.length && collected.at(-1)[0] === text;
    const parts = text && !repeat ? [...collected, [text, isChar]] : collected;
    collected = [];
    renderCollect();
    if (!parts.length) return;
    const all = parts.map(([t]) => t).join('');
    // The history counts only what was inserted or copied.
    const done = status => { if (status !== 'failed') parts.forEach(([t, char]) => { if (char) recordCopy(t); }); };
    if (takeMode === 'copy' || !$('#perm-banner').hidden) {
      // Nothing is typed: say where the text went before the window closes.
      flash.textContent = `Kopiert – mit ${MOD}V einfügen`;
      flash.hidden = false;
      setTimeout(() => { flash.hidden = true; appPick(all).then(done); }, 700);
    } else appPick(all).then(done);
  };
  const flash = Object.assign(document.createElement('div'), { className: 'app-flash', hidden: true });
  flash.setAttribute('role', 'status');
  document.body.append(flash);
  $('#collect-take').addEventListener('click', () => appTake('', false, false));
  $('#collect-clear').addEventListener('click', () => { collected = []; renderCollect(); input.focus(); });

  // Holding ⌘ / Strg shows the numbers of the quick keys.
  const numbers = on => {
    $$('[data-n]').forEach(el => el.removeAttribute('data-n'));
    if (on) quickItems().forEach((el, i) => { el.dataset.n = i + 1; });
    document.documentElement.classList.toggle('show-n', on);
  };
  document.addEventListener('keydown', e => { if (e.key === (SYSTEM === 'mac' ? 'Meta' : 'Control')) numbers(true); });
  document.addEventListener('keyup', e => { if (e.key === (SYSTEM === 'mac' ? 'Meta' : 'Control')) numbers(false); });
  window.addEventListener('blur', () => numbers(false));

  // Settings: shortcut (preset or own), emoji skin tone, tray icon, start at login, backup.
  const shortcutNote = $('#set-shortcut-note');
  async function openSettings() {
    setFavEditing(false);
    clearSearch();
    showPanel('settings');
    $('#set-tone').innerHTML = toneControl();
    const s = await appCall('settings');
    if (!s) return;
    const select = $('#set-shortcut');
    select.innerHTML = s.presets.map(p => `<option value="${esc(p.id)}">${esc(p.label)}</option>`).join('') +
      (s.shortcut?.id === 'custom' ? `<option value="custom">${esc(s.shortcut.label)} (eigene)</option>` : '');
    select.value = s.shortcut?.id || '';
    shortcutNote.textContent = s.shortcut ? '' : 'Keine Kombination aktiv: alle sind belegt.';
    $('#set-icon').value = s.icon;
    $('#set-icon-label').textContent = s.system === 'mac' ? 'Symbol in der Menüleiste' : 'Symbol im Infobereich';
    $('#set-autostart').checked = s.autostart;
    select.focus();
  }
  const setShortcut = args => appCall('set_shortcut', args).then(
    label => { shortcutNote.textContent = `Aktiv: ${label}`; return true; },
    error => { shortcutNote.textContent = String(error); return false; });
  $('#set-shortcut').addEventListener('change', e => {
    if (e.target.value === 'custom') return;
    cancelRecording();
    setShortcut({ id: e.target.value }).then(() => {
      const note = shortcutNote.textContent;
      openSettings().then(() => { shortcutNote.textContent = note; });
    });
  });
  $('#set-icon').addEventListener('change', e => appCall('set_icon', { style: e.target.value }));
  $('#set-autostart').addEventListener('change', e => appCall('set_autostart', { on: e.target.checked }).then(on => { e.target.checked = on; }));
  $('#settings-open').addEventListener('click', openSettings);
  $('#settings-done').addEventListener('click', () => showPanel(null));

  // Recording an own combination: the next key with ⌃, ⌥ or ⌘ (Strg, Alt or Win).
  // The Mac registers a key by its position (e.code), Windows and Linux by what it types (keyCode).
  let recording = false;
  const record = $('#set-record');
  function stopRecording() {
    recording = false;
    record.textContent = 'Eigene aufnehmen';
    appCall('pause_shortcut', { paused: false });
  }
  cancelRecording = () => { if (recording) { stopRecording(); shortcutNote.textContent = ''; } };
  window.addEventListener('blur', () => cancelRecording());
  record.addEventListener('click', () => {
    if (recording) { stopRecording(); return; }
    recording = true;
    record.textContent = 'Abbrechen';
    shortcutNote.textContent = `Jetzt die Kombination drücken, mit ${SYSTEM === 'mac' ? '⌃, ⌥ oder ⌘' : 'Strg, Alt oder Win'}. esc bricht ab.`;
    appCall('pause_shortcut', { paused: true });
  });
  function keyOf(e) {
    if (SYSTEM === 'mac') {
      let m = /^Key([A-Z])$/.exec(e.code);
      // The label is what the key types; with ⌥ it types a special character, then the
      // German layout names it (Y and Z are swapped against the US position).
      if (m) return [e.code, /^[a-z]$/i.test(e.key) ? e.key.toUpperCase() : ({ Y: 'Z', Z: 'Y' })[m[1]] || m[1]];
      if ((m = /^Digit(\d)$/.exec(e.code))) return [e.code, m[1]];
    } else {
      const k = e.keyCode;
      if (k >= 65 && k <= 90) return ['Key' + String.fromCharCode(k), String.fromCharCode(k)];
      if (k >= 48 && k <= 57) return ['Digit' + (k - 48), String(k - 48)];
    }
    if (/^F([1-9]|1[0-2])$/.test(e.code)) return [e.code, e.code];
    return { Space: ['Space', SYSTEM === 'mac' ? 'Leertaste' : 'Leertaste'], Period: ['Period', '.'], Comma: ['Comma', ','] }[e.code] || null;
  }
  // On the window, so it comes before the app's own key handling (Escape, arrows).
  window.addEventListener('keydown', e => {
    if (!recording) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (e.key === 'Escape') { stopRecording(); shortcutNote.textContent = ''; return; }
    if (/^(Control|Alt|Shift|Meta|AltGraph|CapsLock)$/.test(e.key)) return;
    const count = [e.ctrlKey, e.altKey, e.shiftKey, e.metaKey].filter(Boolean).length;
    if ((!e.ctrlKey && !e.altKey && !e.metaKey) || count < 2) {
      shortcutNote.textContent = `Bitte zwei Sondertasten nehmen, darunter ${SYSTEM === 'mac' ? '⌃, ⌥ oder ⌘' : 'Strg, Alt oder Win'}, z. B. ${SYSTEM === 'mac' ? '⌃⌥' : 'Strg+Umschalt'} und eine Taste.`;
      return;
    }
    // Keys that type a character with these modifiers (⌥L → @ on a Mac, AltGr+Q → @ on Windows) stay free for typing.
    const typesCharacter = e.getModifierState?.('AltGraph') || (SYSTEM !== 'mac' && e.ctrlKey && e.altKey && [...e.key].length === 1 && !/^[a-z0-9 ]$/i.test(e.key));
    if (typesCharacter || (SYSTEM === 'mac' && e.altKey && !e.ctrlKey && !e.metaKey)) {
      shortcutNote.textContent = SYSTEM === 'mac' ? 'Mit ⌥ allein tippt die Taste ein Sonderzeichen; bitte ⌃ oder ⌘ dazunehmen.' : 'Diese Kombination tippt ein Zeichen (AltGr); bitte eine andere nehmen.';
      return;
    }
    const key = keyOf(e);
    if (!key) { shortcutNote.textContent = 'Diese Taste geht nicht. Buchstaben, Ziffern, F1–F12, Leertaste, Punkt und Komma gehen.'; return; }
    const mods = [e.ctrlKey && 'Control', e.altKey && 'Alt', e.shiftKey && 'Shift', e.metaKey && 'Super'].filter(Boolean);
    const label = SYSTEM === 'mac'
      ? [e.ctrlKey && '⌃', e.altKey && '⌥', e.shiftKey && '⇧', e.metaKey && '⌘'].filter(Boolean).join('') + key[1]
      : [e.ctrlKey && 'Strg', e.altKey && 'Alt', e.shiftKey && 'Umschalt', e.metaKey && 'Win', key[1]].filter(Boolean).join('+');
    recording = false;
    record.textContent = 'Eigene aufnehmen';
    // set_shortcut registers the new one, or the previous one again.
    setShortcut({ id: 'custom', accel: [...mods, key[0]].join('+'), label }).then(ok => {
      const note = shortcutNote.textContent;
      openSettings().then(() => { shortcutNote.textContent = note; });
      if (!ok) appCall('pause_shortcut', { paused: false });
    });
  }, true);

  // Short guide: on the first start, and from the settings.
  async function openWelcome() {
    const s = await appCall('settings');
    $$('[data-key-open]').forEach(el => { el.textContent = s?.shortcut?.label || '–'; });
    $$('[data-key-mod]').forEach(el => { el.textContent = MOD; });
    $$('[data-key-hold]').forEach(el => { el.textContent = SYSTEM === 'mac' ? '⌘' : 'Strg'; });
    if (s?.system === 'linux') {
      $$('[data-where]').forEach(el => { el.textContent = 'am Mauszeiger'; });
      $$('[data-enter]').forEach(el => { el.textContent = 'kopiert; mit Strg+V einfügen'; });
    }
    $$('[data-tray-place]').forEach(el => { el.textContent = s?.system === 'mac' ? 'in der Menüleiste' : 'im Infobereich'; });
    showPanel('welcome');
    $('#welcome-done').focus();
  }
  $('#welcome-open').addEventListener('click', openWelcome);
  $('#welcome-done').addEventListener('click', () => { welcomePending = false; showPanel(null); });
  appCall('first_run').then(first => { if (first) { welcomePending = true; openWelcome(); } });

  describe();
  input.focus();
}

// ===================== Favourites and snippets =====================

// Right click or ⌘D / Strg+D on a character sets or removes it as a favourite.
document.addEventListener('contextmenu', e => {
  const ch = e.target.closest('.tile[data-c], .chip[data-c]');
  if (!ch || ch.closest('.ex')) return;
  e.preventDefault();
  toggleFav(ch.dataset.c, true);
});
document.addEventListener('keydown', e => {
  const ch = document.activeElement?.closest?.('[data-c]');
  if (ch && e.key.toLowerCase() === 'd' && (e.metaKey || e.ctrlKey) && !e.altKey) {
    e.preventDefault();
    toggleFav(ch.dataset.c, true);
  }
});
// Option/Alt + arrow moves a favourite while editing, like dragging.
document.addEventListener('keydown', e => {
  const tile = document.activeElement?.closest?.('#favtiles [data-c]');
  if (!tile || !e.altKey || !document.documentElement.classList.contains('fav-editing')) return;
  const step = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key];
  if (!step) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  const c = tile.dataset.c, at = favs.indexOf(c), to = Math.max(0, Math.min(favs.length - 1, at + step));
  if (to === at) return;
  const list = favs.filter(x => x !== c);
  list.splice(to, 0, c);
  saveFavs(list);
  $$('#favtiles [data-c]')[to]?.focus();
  say(`${INVISIBLE[c] ? nameOf(c) : c} an Position ${to + 1}`);
}, true);
// Drag to reorder while editing favourites.
var dragged = null;
$('#favtiles').addEventListener('dragstart', e => { dragged = e.target.closest('[data-c]')?.dataset.c ?? null; });
$('#favtiles').addEventListener('dragover', e => { if (dragged) e.preventDefault(); });
$('#favtiles').addEventListener('dragend', () => { dragged = null; });
$('#favtiles').addEventListener('drop', e => {
  e.preventDefault();
  const onto = e.target.closest('[data-c]')?.dataset.c;
  if (!dragged || !onto || onto === dragged) { dragged = null; return; }
  const list = favs.filter(c => c !== dragged);
  list.splice(list.indexOf(onto) + (favs.indexOf(dragged) < favs.indexOf(onto) ? 1 : 0), 0, dragged);
  saveFavs(list);
  dragged = null;
});

// Snippet editor: shortcut or name plus text, saved while typing.
function renderSnippetEditor(focusLast = false) {
  const list = savedSnippets();
  $('#snippet-list').innerHTML = list.length ? list.map((x, i) =>
    `<div class="snippet-row" data-index="${i}">` +
    `<input type="text" class="field" data-snip-field="key" value="${esc(x.key || '')}" placeholder="Kürzel, z. B. sig" aria-label="Kürzel">` +
    `<textarea class="field" data-snip-field="text" rows="2" placeholder="Text" aria-label="Text">${esc(x.text)}</textarea>` +
    `<button type="button" class="pill" data-snip-remove="${i}" aria-label="Textbaustein löschen">Löschen</button></div>`).join('')
    : '<p class="note">Noch keine Textbausteine.</p>';
  if (focusLast) $$('#snippet-list [data-snip-field="key"]').at(-1)?.focus();
}
$('#snippet-list').addEventListener('input', e => {
  const field = e.target.closest('[data-snip-field]');
  if (!field) return;
  const list = savedSnippets();
  const i = Number(field.closest('.snippet-row').dataset.index);
  list[i] = { ...list[i], [field.dataset.snipField]: field.value };
  store.set('zeichenSnippets', list);
});
function openSnippetEditor(open) {
  showPanel(open ? 'snippet-editor' : null);
  if (open) { setFavEditing(false); clearSearch(); renderSnippetEditor(); $('#snippet-list [data-snip-field]')?.focus(); }
}

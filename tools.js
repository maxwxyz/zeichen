// Zeichen & Regeln, tools: text improver and character check, text styles,
// formulas, unit converter, keyboard map, text replacements.
// Uses the helpers of zeichen.js ($, esc, shown, nameOf, graphemes, loadIndex, …).
'use strict';

const row = (label, value, note = '') => `<div class="out-row"><span class="out-label">${esc(label)}</span>` +
  `<button type="button" class="out-value" data-copy="${esc(value)}" title="Kopieren">${esc(value) || '&nbsp;'}</button>` +
  (note ? `<span class="out-note">${note}</span>` : '') + '</div>';

// ===================== Text verbessern =====================

const UNIT_AFTER_NUMBER = /(^|\D)(\d+(?:[.,]\d+)*) ?(%|‰|°C|°F|€|EUR|USD|km\/h|km|cm|mm|µm|m²|m³|m|kg|mg|g|t|ms|min|s|h|kHz|MHz|GHz|Hz|kV|mV|V|mA|A|kWh|Wh|kW|MW|W|kJ|J|kN|N|kPa|Pa|bar|ml|l|dB|px|pt|kB|KB|MB|GB|TB|Uhr)(?![\p{L}\d])/gu;
const MONTHS = 'Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember|Jan|Feb|Mär|Apr|Jun|Jul|Aug|Sep|Sept|Okt|Nov|Dez';

// Only known compact forms can acquire missing dots. Uppercase ZB is also a data unit.
const ABBREVIATIONS = ['z. B.', 'd. h.', 'u. a.', 'u. U.', 'z. T.', 'i. d. R.', 'i. A.', 'i. V.', 'o. Ä.', 'u. Ä.', 'u. v. m.', 'm. E.', 'v. a.'];
const abbrKey = s => s.toLowerCase().replace(/[. \t\u00A0\u202F]/g, '');
const abbrByKey = new Map(ABBREVIATIONS.map(s => [abbrKey(s), s]));
const dottedForms = ABBREVIATIONS.map(form => [...abbrKey(form)]
  .map(c => '[' + c + c.toUpperCase() + ']').join('\\.[ \\t\\u00A0\\u202F]*') + '\\.?');
const abbreviations = new RegExp('(^|[^\\p{L}\\p{N}_./@])((?:' +
  [...dottedForms, '(?:zB|zb|Zb|idR)\\.?', '[a-zäöü]\\.[ \\t]?[a-zA-ZÄÖÜäöü]\\.'].join('|') +
  '))(?![\\p{L}\\p{N}_/@]|\\.[\\p{L}\\p{N}])', 'gu');

function formatAbbreviation(original) {
  const canonical = abbrByKey.get(abbrKey(original));
  if (!canonical) return original.replace(/\.[ \t]?(?=\p{L})/u, '. ');
  return (original[0] === original[0].toUpperCase() ? canonical[0].toUpperCase() : canonical[0]) + canonical.slice(1);
}

function improve(text, english) {
  const changes = new Map();
  let count = 0;
  function record(before, after, reason) {
    if (before !== after) {
      const key = JSON.stringify([reason, before, after]);
      const previous = changes.get(key);
      if (previous) previous.count++;
      else changes.set(key, { before, after, reason, count: 1 });
      count++;
    }
    return after;
  }
  // lead: the first group is the character before the match (instead of a lookbehind);
  // it stays as it is and out of the list of changes.
  const rep = (re, to, reason, lead = false) => {
    text = text.replace(re, (...m) => {
      const after = typeof to === 'function' ? to(...m) : to.replace(/\$(\d)/g, (_, i) => m[i] ?? '');
      if (!lead) return record(m[0], after, reason);
      const p = m[1].length;
      return m[1] + record(m[0].slice(p), after.slice(p), reason);
    });
  };
  const [d0, d1, s0, s1] = english ? ['“', '”', '‘', '’'] : ['„', '“', '‚', '‘'];
  let singleOpen = false;
  rep(/["']/g, (ch, i, src) => {
    const prev = src[i - 1] || ' ', next = src[i + 1] || ' ';
    const opening = /[\s(\[{–—\/„‚“"]/.test(prev);
    if (ch === '"') return opening ? d0 : d1;
    if (/[\p{L}\p{N}]/u.test(prev) && /\p{L}/u.test(next)) return '’';
    if (opening) { singleOpen = true; return s0; }
    if (singleOpen) { singleOpen = false; return s1; }
    return '’';
  }, 'Typografisches Anführungszeichen oder Apostroph');
  rep(/\.{3}/g, '…', 'Auslassungspunkte');
  rep(/---/g, '—', 'Geviertstrich');
  if (/[+*×÷=^]|\d\s?\/\s?\d/.test(text) || (text.match(/\d - (?=\d)/g) || []).length > 1) rep(/(\d)( - )(?=\d)/g, '$1 − ', 'Minuszeichen zwischen Zahlen', true);
  else rep(/(\d)( - )(?=\d)/g, '$1–', 'Halbgeviertstrich für Bereiche (9–17 Uhr)', true);
  rep(/ --? /g, ' – ', 'Gedankenstrich');
  rep(/--/g, '–', 'Halbgeviertstrich');
  rep(/(^|[\s(])-(\d)/gm, '$1−$2', 'Minuszeichen');
  // 0x1F is hex, not 0 × 1F.
  rep(/(\d)( ?[x×] ?)(?=\d)/g, (m, d, sign, at, all) =>
    sign === 'x' && d === '0' && !/\d/.test(all[at - 1] || '') ? m : d + ' × ', 'Malzeichen mit Abständen', true);
  rep(abbreviations, (m, before, form) => before + formatAbbreviation(form), 'Abkürzung mit schmalem geschütztem Leerzeichen', true);
  const spaceReason = 'Geschütztes Leerzeichen';
  rep(new RegExp(`(\\d{1,2}\\.) (${MONTHS})(?![\\p{L}])`, 'gu'), '$1\u00A0$2', spaceReason);
  rep(/(§§?|Nr\.|S\.|Abb\.|Tab\.|Kap\.|Abs\.|Art\.|Bd\.|Dr\.|Prof\.) (?=[\d\p{Lu}])/gu, '$1\u00A0', spaceReason);
  rep(UNIT_AFTER_NUMBER, '$1$2\u00A0$3', spaceReason, true);
  rep(/ {2,}/g, ' ', 'Mehrfache Leerzeichen');
  rep(/ +([,;:!?)])/g, '$1', 'Leerzeichen vor Satzzeichen');
  return { text, count, changes: [...changes.values()] };
}
function analyse(text) {
  const counts = new Map();
  for (const c of graphemes(text)) if (!/^[A-Za-z0-9 .,;:!?()\-\n\räöüÄÖÜß]$/.test(c)) counts.set(c, (counts.get(c) || 0) + 1);
  const warn = c => !emojiIndex.has(c) && (c === '"' || c === "'" || /[\u200B\u200C\u200D\u2060\uFEFF\u00AD\t]/.test(c) || /\p{C}/u.test(c));
  return [...counts].map(([c, n]) => ({ c, n, warn: warn(c) })).sort((a, b) => b.warn - a.warn || b.n - a.n);
}
function runImprove() {
  const src = $('#tool-in').value;
  const { text, count, changes } = improve(src, $('#tool-en').checked);
  $('#tool-out').value = text;
  $('#tool-copy').dataset.copy = text;
  $('#tool-copy').disabled = !text;
  $('#tool-count').textContent = src && !count ? 'Nichts zu ändern' : '';
  $('#tool-changes').hidden = !count;
  $('#change-count').textContent = count === 1 ? '1 Änderung' : count + ' Änderungen';
  const preview = value => {
    if (/^ +$/.test(value)) return value.length + ' Leerzeichen';
    return esc(value).replace(/[\u00A0\u202F]/g, space => {
      const label = space === '\u202F' ? 'Schmales geschütztes Leerzeichen' : 'Geschütztes Leerzeichen';
      return `<span class="change-space" role="img" aria-label="${label}" title="${label}">${space}</span>`;
    });
  };
  $('#change-list').innerHTML = changes.map(c =>
    `<li><code>${preview(c.before)}</code> → <code>${preview(c.after)}</code>` +
    `<small>${esc(c.reason)}${c.count > 1 ? ' · ' + c.count + '×' : ''}</small></li>`).join('');
  const findings = analyse(src);
  $('#tool-chars-heading').hidden = !findings.length;
  $('#tool-chars').innerHTML = findings.map(f => `<button type="button" class="finding${f.warn ? ' warn' : ''}" data-show="${esc(f.c)}">` +
    `<span class="chip">${shown(f.c)}</span>${esc(nameOf(f.c))} · ${f.n}×</button>`).join('');
}
$('#tool-in').addEventListener('input', runImprove);
$('#tool-en').addEventListener('change', runImprove);

// ===================== Text umwandeln =====================

// Mathematical alphabets: [A, a, 0, exceptions that live elsewhere in Unicode].
const ALPHABETS = [
  ['Fett', 0x1D400, 0x1D41A, 0x1D7CE],
  ['Kursiv', 0x1D434, 0x1D44E, 0, { h: 'ℎ' }],
  ['Fett kursiv', 0x1D468, 0x1D482],
  ['Schreibschrift', 0x1D49C, 0x1D4B6, 0, { B: 'ℬ', E: 'ℰ', F: 'ℱ', H: 'ℋ', I: 'ℐ', L: 'ℒ', M: 'ℳ', R: 'ℛ', e: 'ℯ', g: 'ℊ', o: 'ℴ' }],
  ['Schreibschrift fett', 0x1D4D0, 0x1D4EA],
  ['Fraktur', 0x1D504, 0x1D51E, 0, { C: 'ℭ', H: 'ℌ', I: 'ℑ', R: 'ℜ', Z: 'ℨ' }],
  ['Fraktur fett', 0x1D56C, 0x1D586],
  ['Doppelstrich', 0x1D538, 0x1D552, 0x1D7D8, { C: 'ℂ', H: 'ℍ', N: 'ℕ', P: 'ℙ', Q: 'ℚ', R: 'ℝ', Z: 'ℤ' }],
  ['Serifenlos', 0x1D5A0, 0x1D5BA, 0x1D7E2],
  ['Serifenlos fett', 0x1D5D4, 0x1D5EE, 0x1D7EC],
  ['Schreibmaschine', 0x1D670, 0x1D68A, 0x1D7F6],
];
function alphabet(text, [, upper, lower, digit, extra = {}]) {
  return [...text.normalize('NFD')].map(ch => {
    if (extra[ch]) return extra[ch];
    const n = ch.charCodeAt(0);
    if (n >= 65 && n <= 90) return String.fromCodePoint(upper + n - 65);
    if (n >= 97 && n <= 122) return String.fromCodePoint(lower + n - 97);
    if (digit && n >= 48 && n <= 57) return String.fromCodePoint(digit + n - 48);
    return ch;
  }).join('').normalize('NFC');
}
const pairs = (from, to) => Object.fromEntries([...from].map((c, i) => [c, [...to][i]]));
const SUPER = pairs('0123456789+-=()abcdefghijklmnoprstuvwxyzABDEGHIJKLMNOPRTUVW', '⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾ᵃᵇᶜᵈᵉᶠᵍʰⁱʲᵏˡᵐⁿᵒᵖʳˢᵗᵘᵛʷˣʸᶻᴬᴮᴰᴱᴳᴴᴵᴶᴷᴸᴹᴺᴼᴾᴿᵀᵁⱽᵂ');
const SUB = pairs('0123456789+-=()aehijklmnoprstuvx', '₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎ₐₑₕᵢⱼₖₗₘₙₒₚᵣₛₜᵤᵥₓ');
const SMALL = pairs('abcdefghijklmnopqrstuvwyz', 'ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘꞯʀꜱᴛᴜᴠᴡʏᴢ');
const UPSIDE = pairs('abcdefghijklmnopqrstuvwxyzABCDEFGJKLMPQRTUVWY1234567.,?!()[]{}<>&_;"\'',
  'ɐqɔpǝɟƃɥıɾʞꞁɯuodbɹsʇnʌʍxʎz∀ꓭƆꓷƎℲ⅁ſꓘꓶWԀꝹꓤꓕ∩ΛM⅄ƖᄅƐㄣϛ9ㄥ˙\'¿¡)(][}{><⅋‾؛„,');
const unmap = map => Object.fromEntries(Object.entries(map).map(([a, b]) => [b, a]));
const UNSMALL = unmap(SMALL), UNUPSIDE = unmap(UPSIDE);
const each = (text, map) => [...text.normalize('NFD')].map(c => map[c] ?? c).join('').normalize('NFC');
const STYLES = [
  ...ALPHABETS.map(a => [a[0], t => alphabet(t, a)]),
  ['Kapitälchen', t => each(t.toLowerCase(), SMALL)],
  ['Hochgestellt', t => each(t, SUPER)],
  ['Tiefgestellt', t => each(t.toLowerCase(), SUB)],
  ['Eingekreist', t => [...t].map(c => /[A-Z]/.test(c) ? String.fromCodePoint(0x24B6 + c.charCodeAt(0) - 65)
    : /[a-z]/.test(c) ? String.fromCodePoint(0x24D0 + c.charCodeAt(0) - 97) : /[1-9]/.test(c) ? String.fromCodePoint(0x2460 + +c - 1) : c === '0' ? '⓪' : c).join('')],
  ['Breit', t => [...t].map(c => c === ' ' ? '\u3000' : c > ' ' && c <= '~' ? String.fromCharCode(c.charCodeAt(0) + 0xFEE0) : c).join('')],
  ['Kopfstehend', t => graphemes(t).reverse().map(g => each(g, UPSIDE)).join('')],
  ['Durchgestrichen', t => graphemes(t).map(c => c + '̶').join('')],
  ['Unterstrichen', t => graphemes(t).map(c => c + '̲').join('')],
];
// Back to plain text: compatibility forms (all of the above but small caps and upside down) fold with NFKC.
const plain = t => each(t.replace(/[̶̲]/g, ''), UNSMALL).normalize('NFKC');
function runConvert() {
  const t = $('#conv-in').value;
  if (!t) { $('#conv-out').innerHTML = ''; return; }
  const back = plain(t), flipped = graphemes(t).reverse().map(c => each(c, UNUPSIDE)).join('');
  $('#conv-out').innerHTML = (back !== t ? row('Normaler Text', back) : '') +
    (flipped !== graphemes(t).reverse().join('') && /[ɐɔǝɟƃɥɾʞꞁɯɹʇʌʍʎ∀]/.test(t) ? row('Zurückgedreht', flipped) : '') +
    STYLES.map(([name, f]) => row(name, f(back))).join('');
}
$('#conv-in').addEventListener('input', runConvert);

// ===================== Formeln =====================

const GREEK = { alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ϵ', varepsilon: 'ε', zeta: 'ζ', eta: 'η', theta: 'θ',
  vartheta: 'ϑ', iota: 'ι', kappa: 'κ', lambda: 'λ', mu: 'μ', nu: 'ν', xi: 'ξ', pi: 'π', rho: 'ρ', sigma: 'σ', varsigma: 'ς',
  tau: 'τ', upsilon: 'υ', phi: 'ϕ', varphi: 'φ', chi: 'χ', psi: 'ψ', omega: 'ω', Gamma: 'Γ', Delta: 'Δ', Theta: 'Θ',
  Lambda: 'Λ', Xi: 'Ξ', Pi: 'Π', Sigma: 'Σ', Upsilon: 'Υ', Phi: 'Φ', Psi: 'Ψ', Omega: 'Ω' };
const SYMS = { cdot: '⋅', times: '×', div: '÷', pm: '±', mp: '∓', leq: '≤', le: '≤', geq: '≥', ge: '≥', neq: '≠', ne: '≠',
  approx: '≈', equiv: '≡', sim: '∼', propto: '∝', infty: '∞', partial: '∂', nabla: '∇', sum: '∑', prod: '∏', int: '∫',
  oint: '∮', to: '→', rightarrow: '→', leftarrow: '←', Rightarrow: '⇒', Leftarrow: '⇐', Leftrightarrow: '⇔',
  leftrightarrow: '↔', mapsto: '↦', in: '∈', notin: '∉', subset: '⊂', subseteq: '⊆', cup: '∪', cap: '∩', emptyset: '∅',
  forall: '∀', exists: '∃', neg: '¬', land: '∧', lor: '∨', angle: '∠', perp: '⊥', parallel: '∥', circ: '∘', degree: '°',
  dots: '…', ldots: '…', cdots: '⋯', ell: 'ℓ', hbar: 'ℏ', prime: '′', langle: '⟨', rangle: '⟩', ',': '\u2009', ';': ' ',
  quad: ' ', qquad: '  ', '!': '', '{': '{', '}': '}', '%': '%', '\\': ' ' };
const FUNCS = ['sin', 'cos', 'tan', 'cot', 'arcsin', 'arccos', 'arctan', 'sinh', 'cosh', 'tanh', 'ln', 'log', 'lg', 'exp', 'lim', 'max', 'min', 'det'];
const DOUBLE = { N: 'ℕ', Z: 'ℤ', Q: 'ℚ', R: 'ℝ', C: 'ℂ', P: 'ℙ', H: 'ℍ' };
const BACK = {};
for (const [k, v] of Object.entries({ ...SYMS, ...GREEK })) if (/^[A-Za-z]+$/.test(k) && v.length === 1 && !BACK[v]) BACK[v] = k;
BACK['·'] = 'cdot';
const UNSUPER = unmap(SUPER), UNSUB = unmap(SUB);

// Match a balanced argument. A literal text argument keeps its original contents.
function calls(s, re, fn, nested = true) {
  let out = '', m;
  while ((m = s.match(re))) {
    const open = m[0].at(-1), close = open === '{' ? '}' : ')';
    let depth = 1, j = m.index + m[0].length;
    for (; j < s.length && depth; j++) {
      if (s[j] === '\\' && (s[j + 1] === open || s[j + 1] === close)) { j++; continue; }
      depth += s[j] === open ? 1 : s[j] === close ? -1 : 0;
    }
    if (depth) break;
    const inner = s.slice(m.index + m[0].length, j - 1);
    out += s.slice(0, m.index) + fn(m, nested ? calls(inner, re, fn) : inner);
    s = s.slice(j);
  }
  return out + s;
}
// Split only the outer arguments. With decimal commas the separator is a semicolon.
function formulaArguments(inner) {
  const commas = [], semicolons = [];
  let depth = 0;
  for (let i = 0; i < inner.length; i++) {
    const ch = inner[i];
    if ('({['.includes(ch)) depth++;
    else if (')}]'.includes(ch)) depth--;
    else if (!depth && ch === ',') commas.push(i);
    else if (!depth && ch === ';') semicolons.push(i);
  }
  const separators = semicolons.length ? semicolons : commas;
  if (separators.length !== 1) return null;
  const at = separators[0];
  const args = [inner.slice(0, at).trim(), inner.slice(at + 1).trim()];
  return args.every(Boolean) ? args : null;
}

function normalizeFormulaCalls(s) {
  // The name must start a word: (^|non-word) is kept in front of the result.
  const namedCall = /(^|[^\p{L}\p{N}_.\\])(?:Math\.)?(sqrt|sqr|wurzel|cbrt|abs|pow|potenz|frac)\s*\(/iu;
  s = calls(s, namedCall, (m, inner) => m[1] + (() => {
    const name = m[2].toLowerCase();
    if (['sqrt', 'sqr', 'wurzel'].includes(name)) return `\\sqrt{${inner}}`;
    if (name === 'cbrt') return `\\sqrt[3]{${inner}}`;
    if (name === 'abs') return `\\left|${inner}\\right|`;
    const args = formulaArguments(inner);
    if (!args) return m[0] + inner + ')';
    const [base, exponent] = args;
    if (name === 'frac') return `\\frac{${base}}{${exponent}}`;
    // Keep the full base together, e.g. pow(-2,2) and pow(a+b,2).
    const atom = /^(?:[\p{L}]|\d+(?:[.,]\d+)?)$/u.test(base) ? base : `(${base})`;
    return `${atom}^{${exponent}}`;
  })());
  const radical = c => c === '√' ? '\\sqrt' : '\\sqrt[' + (c === '∛' ? 3 : 4) + ']';
  s = calls(s, /([√∛∜])\s*\(/, (m, inner) => radical(m[1]) + '{' + inner + '}');
  return s.replace(/([√∛∜])\s*(\d+(?:[.,]\d+)?|[\p{L}])/gu, (_, c, atom) => radical(c) + '{' + atom + '}');
}

// Units after a number: set upright and joined with a no-break space (DIN 1338).
const FORMULA_UNITS = new Set(('m cm mm µm nm km dm m² m³ cm² cm³ mm² km² g kg mg µg t s ms µs ns min h d Hz kHz MHz GHz ' +
  'V kV mV µV A mA µA kA W kW MW mW Wh kWh MWh J kJ MJ eV N kN mN Pa kPa MPa hPa bar mbar Ω kΩ MΩ mΩ S F µF nF pF ' +
  'H mH µH T mT Wb C K °C °F rad sr lm lx cd mol l ml dB % ‰ km/h m/s m/s² N/m² W/m² V/m A/m kg/m³ g/cm³ rpm').split(' '));
const isUnit = u => FORMULA_UNITS.has(u.replace(/\^?2$/, '²').replace(/\^?3$/, '³').replace(/^[uμ](?=[A-Za-zΩ])/, 'µ'));
function unitTex(u) {
  u = u.replace(/\^?([23])$/, '^$1').replace(/[²³]$/, c => '^' + (c === '²' ? 2 : 3)).replace(/^[uμ](?=[A-Za-zΩ])/, 'µ');
  if (u === '%') return '\\,\\%';
  if (u.startsWith('°')) return `\\,{}^\\circ\\mathrm{${u.slice(1)}}`;
  const body = u.split(/([µΩ])/).filter(Boolean).map(part => {
    if (part === 'µ') return '\\mu';
    if (part === 'Ω') return '\\Omega';
    return `\\mathrm{${part}}`;
  }).join('');
  return '\\,' + body;
}
// Any input (LaTeX, plain like U = R*I_eff^2, or Unicode like α²) to LaTeX.
function toLatex(s) {
  const verbatim = [];
  const keep = value => '\u0001' + (verbatim.push(value) - 1) + '\u0001';
  s = calls(s, /\\(?:text|textrm|mbox|operatorname)\s*\{/, (m, inner) => keep(m[0] + inner + '}'), false);
  s = normalizeFormulaCalls(s).replace(/\*\*/g, '^').replace(/\s*\^\s*/g, '^').replace(/\^([+−-]?\d+[.,]\d+|[+−-]\d+)/g, '^{$1}');
  s = s.replace(/(\d)\s*(°[CF]|[%‰]|[µμuA-Za-zΩ]+(?:\/[A-Za-z]+)?(?:\^?[23]|[²³])?)(?![\p{L}\d])/gu,
    (m, d, u) => isUnit(u) ? d + keep(unitTex(u)) : m);
  s = s.replace(/(\d),(\d)/g, '$1{,}$2').replace(/(\d)\s*[x×]\s*(?=\d)/g, '$1 \\times ')
    .replace(/°/g, '^\\circ ').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾ⁿⁱ]+/g, m => `^{${[...m].map(c => UNSUPER[c]).join('')}}`)
    .replace(/[₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎ₐₑₕᵢⱼₖₗₘₙₒₚᵣₛₜᵤᵥₓ]+/g, m => `_{${[...m].map(c => UNSUB[c]).join('')}}`)
    .replace(/−/g, '-').replace(/√/g, '\\sqrt ')
    .replace(/[^\x00-\x7F\u0001]/g, c => BACK[c] ? `\\${BACK[c]} ` : Object.entries(DOUBLE).find(([, v]) => v === c) ? `\\mathbb{${Object.entries(DOUBLE).find(([, v]) => v === c)[0]}}` : c);
  // Descriptive subscripts (eff, max, ges) are upright by ISO 80000; one or two letters stay indices.
  s = s.replace(/_\{?([A-Za-z]{3,})\}?(?![A-Za-z])/g, '_{\\mathrm{$1}}');
  const word = list => new RegExp(`(^|[^\\\\A-Za-z])(${list.join('|')})(?![A-Za-z])`, 'g');
  s = s.replace(word(Object.keys(GREEK)), '$1\\$2').replace(word(FUNCS), '$1\\$2').replace(word(['sum', 'prod', 'int']), '$1\\$2')
    .replace(word(['infinity', 'inf']), '$1\\infty')
    .replace(/<=>/g, ' \\Leftrightarrow ').replace(/=>/g, ' \\Rightarrow ').replace(/->/g, ' \\to ').replace(/<=/g, ' \\leq ')
    .replace(/>=/g, ' \\geq ').replace(/!=/g, ' \\neq ').replace(/\+\/?-/g, ' \\pm ').replace(/~=/g, ' \\approx ')
    .replace(/\.\.\./g, '\\dots ').replace(/\*/g, ' \\cdot ');
  s = s.replace(/\\mathrm\{\\([A-Za-z]+) ?\}/g, '\\mathrm{$1}');
  s = calls(s, /([\^_])\(/, (m, inner) => `${m[1]}{${inner}}`);
  s = s.replace(/_([A-Za-z0-9]{2,})/g, '_{$1}').replace(/\^(\d{2,})/g, '^{$1}');
  // a^b^c is a^(b^c): one superscript inside the other, never two in a row.
  const atom = '(\\{[^{}]*\\}|[+−-]?[A-Za-z0-9.,]+)';
  const nested = new RegExp(`\\^${atom}\\^${atom}(?!.*\\^)`);
  for (let m; (m = nested.exec(s));) {
    const bare = x => x.startsWith('{') ? x.slice(1, -1) : x;
    s = s.slice(0, m.index) + `^{${bare(m[1])}^{${bare(m[2])}}}` + s.slice(m.index + m[0].length);
  }
  s = s.replace(/ +/g, ' ').replace(/ ([}^_)])/g, '$1').trim();
  return s.replace(/\u0001(\d+)\u0001/g, (m, n) => verbatim[n] ?? m);
}
// LaTeX to plain Unicode ("text"), formatted HTML ("html") or Word's linear format ("word").
function fromLatex(src, mode, italic) {
  let i = 0;
  const html = mode === 'html';
  const bare = s => s.replace(/<[^>]+>/g, '');
  const wrap = s => /^[\p{L}\p{N}.,′]+$/u.test(bare(s)) ? s : `(${s})`;
  const raw = () => {
    while (src[i] === ' ') i++;
    if (src[i] !== '{') return src[i++] || '';
    let depth = 0;
    const start = ++i;
    for (; i < src.length; i++) { if (src[i] === '{') depth++; else if (src[i] === '}') { if (!depth) break; depth--; } }
    return src.slice(start, i++);
  };
  const arg = () => { while (src[i] === ' ') i++; return src[i] === '{' ? (i++, seq('}', true)) : atom(); };
  const script = (a, op) => {
    if (op === '^' && bare(a) === '∘') return '°';
    if (html) return op === '^' ? `<sup>${a}</sup>` : `<sub>${a}</sub>`;
    const map = op === '^' ? SUPER : SUB, base = a.normalize('NFKC').replace(/−/g, '-');
    const nested = [...a].some(c => Object.hasOwn(UNSUPER, c) || Object.hasOwn(UNSUB, c));
    if (mode === 'text' && !nested && base && [...base].every(c => map[c])) return [...base].map(c => map[c]).join('');
    return op + (a.length > 1 && !/^".*"$/.test(a) ? `(${a})` : a);
  };
  const variable = ch => html ? `<i>${ch}</i>` : ch === 'h' ? 'ℎ' : String.fromCodePoint((ch < 'a' ? 0x1D434 - 65 : 0x1D44E - 97) + ch.charCodeAt(0));
  function atom() {
    const ch = src[i];
    if (ch === undefined) return '';
    if (ch === '\\') {
      const cmd = src.slice(i + 1).match(/^([A-Za-z]+|.)/)?.[1] || '';
      i += 1 + cmd.length;
      if (cmd === 'frac') { const a = arg(), b = arg(); return `${wrap(a)}/${wrap(b)}`; }
      if (cmd === 'sqrt') {
        let n = '';
        if (src[i] === '[') {
          const end = src.indexOf(']', i + 1);
          if (end >= 0) { n = src.slice(i + 1, end); i = end + 1; }
          if (html) n = esc(n);
        }
        const a = arg();
        if (mode === 'word') return n ? `√(${n}&${a})` : `√(${a})`;
        return ({ '': '√', 3: '∛', 4: '∜' }[n] || script(n, '^') + '√') + wrap(a);
      }
      // Text and units stay upright; in Word's linear format quoted text is upright.
      if (/^(text|mathrm|operatorname|mbox|textrm)$/.test(cmd)) { const t = fromLatex(raw(), mode, false); return mode === 'word' ? `"${t}"` : t; }
      if (cmd === 'mathbb') {
        const value = [...raw()].map(c => DOUBLE[c] || c).join('');
        return html ? esc(value) : value;
      }
      if (/^(left|right|big|Big|bigl|bigr|displaystyle|limits)$/.test(cmd)) return '';
      if (cmd === ',') return mode === 'word' ? ' ' : '\u00A0';
      if (FUNCS.includes(cmd)) return cmd;
      if (Object.hasOwn(GREEK, cmd)) return html && italic && cmd !== 'pi' && /^[a-z]/.test(cmd) ? `<i>${GREEK[cmd]}</i>` : GREEK[cmd];
      const sym = Object.hasOwn(SYMS, cmd) ? SYMS[cmd] : '\\' + cmd;
      return html ? esc(sym) : sym;
    }
    if (ch === '{') { i++; return seq('}', true); }
    if (ch === '^' || ch === '_') { i++; return script(arg(), ch); }
    i++;
    if (ch === '-') return '−';
    if (ch === '*') return '⋅';
    // Runs of one or two letters are variables (m, mc); longer runs are words (eff, max).
    if (italic && /[A-Za-z]/.test(ch)) {
      const before = /[A-Za-z]/.test(src[i - 2] || ''), after = /[A-Za-z]/.test(src[i] || '');
      const inWord = (before && after) || (before && /[A-Za-z]/.test(src[i - 3] || '')) ||
        (after && /[A-Za-z]/.test(src[i + 1] || ''));
      if (!inWord && src[i - (before ? 3 : 2)] !== '\\') return variable(ch);
    }
    return html ? esc(ch) : ch;
  }
  function seq(end, close) {
    let out = '';
    while (i < src.length && src[i] !== end) out += atom();
    if (close) i++;
    return out;
  }
  let out = seq();
  if (mode !== 'word') {
    // Spaces around relations and binary operators; a minus after an operand is binary.
    out = out.replace(/ *([=+×⋅±∓≤≥≠≈≡∝→⇒⇔]) */g, ' $1 ')
      .replace(/([\p{L}\p{N})\]²³¹⁰-⁹>]) *− */gu, '$1 − ')
      .replace(/(^|[(\[{]) +/g, '$1').replace(/ +([)\]}])/g, '$1');
  }
  return out.replace(/ {2,}/g, ' ').trim();
}
function runFormula() {
  const input = $('#f-in').value.trim();
  if (!input) { $('#f-out').innerHTML = ''; return; }
  const tex = toLatex(input), italic = $('#f-italic').checked;
  const text = fromLatex(tex, 'text', italic), html = fromLatex(tex, 'html', italic);
  $('#f-out').innerHTML =
    `<div class="out-row"><span class="out-label">Formatiert</span>` +
    `<button type="button" class="out-value rich" data-copy="${esc(text)}" data-html="${esc(html)}" title="Kopieren">${html}</button>` +
    `<span class="out-note">Word, PowerPoint, Outlook, Pages: echtes Kursiv und Hochstellung in der Schrift des Dokuments. In Word mit „Formatierung zusammenführen“ einfügen.</span></div>` +
    row('Text (Unicode)', text, 'Chat, Betreff, Notizen: überall, wo Formatierung verloren geht') +
    row('LaTeX', tex) +
    row('Markdown', `$${tex}$`, 'GitHub, Obsidian, Notion, Typora') +
    row('Word-Formel', fromLatex(tex, 'word', false), 'Formeleditor (Alt + =, Mac: ⌃ =), einfügen, Enter; oder im Editor auf LaTeX umstellen und die LaTeX-Zeile einfügen');
}
$('#f-in').addEventListener('input', runFormula);
$('#f-italic').addEventListener('change', runFormula);

// ===================== Umrechnen =====================

// Unit -> [quantity, factor to the base unit]. Temperatures are handled apart.
const QUANTITIES = {
  Länge: { pm: 1e-12, nm: 1e-9, 'µm': 1e-6, mm: 1e-3, cm: 1e-2, dm: 0.1, m: 1, km: 1e3, 'Å': 1e-10, in: 0.0254, ft: 0.3048, yd: 0.9144, mi: 1609.344, sm: 1852 },
  Fläche: { 'mm²': 1e-6, 'cm²': 1e-4, 'dm²': 1e-2, 'm²': 1, a: 100, ha: 1e4, 'km²': 1e6, 'in²': 0.00064516, 'ft²': 0.09290304, acre: 4046.8564224 },
  Volumen: { ml: 1e-6, cl: 1e-5, dl: 1e-4, l: 1e-3, hl: 0.1, 'mm³': 1e-9, 'cm³': 1e-6, 'm³': 1, gal: 3.785411784e-3, floz: 2.95735295625e-5 },
  Masse: { 'µg': 1e-9, mg: 1e-6, g: 1e-3, kg: 1, t: 1e3, Pfund: 0.5, oz: 0.028349523125, lb: 0.45359237, ct: 2e-4 },
  Zeit: { ns: 1e-9, 'µs': 1e-6, ms: 1e-3, s: 1, min: 60, h: 3600, d: 86400, Woche: 604800, Jahr: 31557600 },
  Geschwindigkeit: { 'm/s': 1, 'km/h': 1 / 3.6, mph: 0.44704, kn: 1852 / 3600, 'ft/s': 0.3048 },
  Druck: { mPa: 1e-3, Pa: 1, hPa: 100, kPa: 1e3, MPa: 1e6, mbar: 100, bar: 1e5, psi: 6894.757293168, atm: 101325, mmHg: 133.322387415, Torr: 101325 / 760 },
  Energie: { mJ: 1e-3, J: 1, kJ: 1e3, MJ: 1e6, Wh: 3600, kWh: 3.6e6, MWh: 3.6e9, cal: 4.184, kcal: 4184, eV: 1.602176634e-19, BTU: 1055.05585262 },
  Leistung: { mW: 1e-3, W: 1, kW: 1e3, MW: 1e6, PS: 735.49875, hp: 745.69987158227 },
  Kraft: { mN: 1e-3, N: 1, kN: 1e3, kp: 9.80665, lbf: 4.4482216152605 },
  Frequenz: { mHz: 1e-3, Hz: 1, kHz: 1e3, MHz: 1e6, GHz: 1e9, rpm: 1 / 60 },
  Winkel: { rad: 1, '°': Math.PI / 180, gon: Math.PI / 200 },
  Daten: { bit: 0.125, B: 1, kB: 1e3, MB: 1e6, GB: 1e9, TB: 1e12, KiB: 1024, MiB: 1024 ** 2, GiB: 1024 ** 3, TiB: 1024 ** 4 },
};
// [reading at 0 °C, unit sizes per degree Celsius].
const TEMPS = { '°C': [0, 1], K: [273.15, 1], '°F': [32, 1.8] };
const ALIASES = { um: 'µm', zoll: 'in', inch: 'in', '"': 'in', fuß: 'ft', fuss: 'ft', foot: 'ft', feet: 'ft', meile: 'mi', mile: 'mi',
  liter: 'l', L: 'l', ltr: 'l', qm: 'm²', cbm: 'm³', ccm: 'cm³', pfund: 'Pfund', pound: 'lb', pounds: 'lb', unze: 'oz', std: 'h', sek: 's', sec: 's',
  tag: 'd', tage: 'd', woche: 'Woche', jahr: 'Jahr', a: 'a', kmh: 'km/h', kt: 'kn', grad: '°', deg: '°', c: '°C', f: '°F',
  celsius: '°C', fahrenheit: '°F', kelvin: 'K', ug: 'µg', us: 'µs', kwh: 'kWh', ps: 'PS', byte: 'B', 'fl oz': 'floz' };

function unitOf(u) {
  if (!u) return null;
  u = u.replace(/2$/, '²').replace(/3$/, '³').replace(/^[uμ](?=[gms])/, 'µ');
  if (Object.hasOwn(ALIASES, u)) u = ALIASES[u];
  else if (Object.hasOwn(ALIASES, u.toLowerCase())) u = ALIASES[u.toLowerCase()];
  if (Object.hasOwn(TEMPS, u)) return { q: 'Temperatur', u };
  for (const [q, units] of Object.entries(QUANTITIES)) if (Object.hasOwn(units, u)) return { q, u };
  // Typed in one case (kwh, MHZ, Kwh), the case is left to us. Mixed case is deliberate:
  // mPa is not MPa, so a prefix with the wrong case stays unknown instead of off by 10⁹.
  if (u !== u.toLowerCase() && u !== u.toUpperCase() && u.slice(1) !== u.slice(1).toLowerCase()) return null;
  const matches = [];
  for (const [q, units] of Object.entries(QUANTITIES)) {
    for (const symbol of Object.keys(units)) {
      if (symbol.toLowerCase() === u.toLowerCase()) matches.push({ q, u: symbol });
    }
  }
  if (matches.length > 1) return { ambiguous: matches.map(hit => hit.u) };
  return matches[0] || null;
}
function parseNumber(s) {
  s = s.replace(/[\s\u00A0\u202F']/g, '').replace('−', '-');
  if (s.includes(',') && s.includes('.')) s = s.lastIndexOf(',') > s.lastIndexOf('.') ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '');
  else if (s.includes(',')) s = s.replace(',', '.');
  else if (/^[+-]?[1-9]\d{0,2}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  return Number(s);
}
// A whole number with groups of three (narrow space) from five digits on.
const groupDe = n => {
  const s = String(Math.abs(n)), sign = n < 0 ? '−' : '';
  return sign + (s.length > 4 ? s.replace(/\B(?=(\d{3})+$)/g, '\u202F') : s);
};
const SUPER_DIGITS = n => String(n).replace(/[-\d]/g, c => SUPER[c]);
// German number: decimal comma, groups of three with a narrow space from five digits on.
// digits: significant digits; results of conversions use 7, typed numbers stay exact.
function formatDe(n, digits = 15) {
  if (!isFinite(n)) return '–';
  if (n !== 0 && (Math.abs(n) >= 1e12 || Math.abs(n) < 1e-4)) {
    const [m, e] = n.toExponential(Math.min(digits, 7) - 1).split('e');
    return `${formatDe(Number(m))} ⋅ 10${SUPER_DIGITS(Number(e))}`;
  }
  const [int, dec] = String(Number(n.toPrecision(digits))).replace('-', '').split('.');
  const grouped = int.length > 4 ? int.replace(/\B(?=(\d{3})+$)/g, '\u202F') : int;
  return (n < 0 ? '−' : '') + grouped + (dec ? ',' + dec : '');
}
function toRoman(n) {
  const R = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  return R.reduce((out, [v, r]) => { while (n >= v) { out += r; n -= v; } return out; }, '');
}
function fromRoman(s) {
  const V = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
  const n = [...s.toUpperCase()].reduce((t, c, i, a) => t + (V[c] < (V[a[i + 1]] || 0) ? -V[c] : V[c]), 0);
  return n < 4000 && toRoman(n) === s.toUpperCase() ? n : null;
}
// Returns { note, rows: [[label, text]] } for "10 cm in m", "5 in", "1987", "MCMLXXXVII".
function convertUnits(input) {
  if (/^[IVXLCDM]+$/i.test(input) && fromRoman(input)) return { rows: [['Arabisch', String(fromRoman(input))]] };
  const m = input.match(/^(0x[0-9a-f]+|0b[01]+|[-+−]?[\d.,'\s]*\d)\s*(.*)$/i);
  if (!m) return { note: 'Beispiele: 10 cm in m, 5 in, 20 °C in °F, 1,5 kWh, 1987, MCMLXXXVII', rows: [] };
  const value = /^0x/i.test(m[1]) ? parseInt(m[1], 16) : /^0b/i.test(m[1]) ? parseInt(m[1].slice(2), 2) : parseNumber(m[1]);
  if (!Number.isFinite(value)) return { note: 'Bitte eine gültige Zahl eingeben.', rows: [] };
  const [source, target, extra] = m[2].split(/\s+(?:in|to|nach|zu)\s+|\s*(?:→|->|=)\s*/i);
  if (extra !== undefined) return { note: 'Bitte eine Zieleinheit angeben.', rows: [] };
  const from = unitOf(source), to = unitOf(target);
  const ambiguous = from?.ambiguous || to?.ambiguous;
  if (ambiguous) return { note: `Welche Einheit meinst du? ${ambiguous.join(' oder ')}.`, rows: [] };
  if (!source && target === undefined) {
    // Keep large decimal, hex and binary integers exact when converting bases.
    const integer = m[1].replace(/[\s']/g, '').replace('−', '-');
    if ((!Number.isSafeInteger(value) || Math.abs(value) >= 1e12) && /^(?:[+-]?\d+|0x[\da-f]+|0b[01]+)$/i.test(integer)) {
      const n = BigInt(integer);
      const digits = (n < 0n ? -n : n).toString();
      return { rows: [['Deutsch', (n < 0n ? '−' : '') + digits.replace(/\B(?=(\d{3})+$)/g, '\u202F')], ['Englisch', n.toLocaleString('en-US')],
        ...(n >= 0n ? [['Hexadezimal', '0x' + n.toString(16).toUpperCase()], ['Binär', n.toString(2)]] : [])] };
    }
    const n = Math.trunc(value);
    return { rows: [['Deutsch', formatDe(value)], ['Englisch', value.toLocaleString('en-US', { maximumFractionDigits: 10 })],
      ...(Number.isInteger(value) && n > 0 && n < 4000 ? [['Römisch', toRoman(n)]] : []),
      ...(Number.isSafeInteger(value) && n >= 0 ? [['Hexadezimal', '0x' + n.toString(16).toUpperCase()], ['Binär', n.toString(2)]] : [])] };
  }
  if (!from) return { note: `Einheit „${source}“ kenne ich nicht.`, rows: [] };
  if (target !== undefined && !to) return { note: `Unbekannte Zieleinheit „${target}“.`, rows: [] };
  if (to && to.q !== from.q) return { note: `${from.u} und ${to.u} gehören zu unterschiedlichen Größen.`, rows: [] };
  const convert = (v, a, b) => {
    if (a === b) return v;
    if (from.q === 'Temperatur') {
      const celsius = (v - TEMPS[a][0]) / TEMPS[a][1];
      return celsius * TEMPS[b][1] + TEMPS[b][0];
    }
    return v * QUANTITIES[from.q][a] / QUANTITIES[from.q][b];
  };
  // Without a target: every unit of the quantity in which the number stays readable.
  let targets = to ? [to.u] : Object.keys(from.q === 'Temperatur' ? TEMPS : QUANTITIES[from.q]).filter(u => u !== from.u);
  if (targets.length > 1) {
    const readable = targets.filter(u => { const v = Math.abs(convert(value, from.u, u)); return v === 0 || (v >= 1e-3 && v < 1e7); });
    if (readable.length) targets = readable;
  }
  return { note: from.q, rows: targets.map(u => [u, `${formatDe(convert(value, from.u, u), 7)}${u === '°' ? '' : ' '}${u}`]) };
}
function runUnits() {
  const input = $('#u-in').value.trim();
  const out = $('#u-out');
  if (!input) { out.innerHTML = ''; return; }
  const { note, rows } = convertUnits(input);
  out.innerHTML = (note ? `<p class="note">${esc(note)}</p>` : '') + rows.map(([label, text]) => row(label, text)).join('');
}
$('#u-in').addEventListener('input', runUnits);

// ===================== Tastatur =====================

// Key codes of the German ISO Mac keyboard, row by row.
const KEY_ROWS = [[10, 18, 19, 20, 21, 23, 22, 26, 28, 25, 29, 27, 24], [12, 13, 14, 15, 17, 16, 32, 34, 31, 35, 33, 30],
  [0, 1, 2, 3, 5, 4, 38, 40, 37, 41, 39, 42], [50, 6, 7, 8, 9, 11, 45, 46, 43, 47, 44]];
function legend(out) {
  const dead = out.endsWith('␣'), c = dead ? out.slice(0, -1) : out;
  if (!c || c.charCodeAt(0) < 32) return '<span></span>';
  return `<button type="button" class="kl${dead ? ' dead' : ''}" data-c="${esc(c)}"${dead ? ' title="Tottaste: danach Leertaste oder Buchstabe"' : ''}>${esc(c)}</button>`;
}
// Legend order like a key cap: ⇧ top left, plain bottom left, ⌥ ⇧ top right, ⌥ bottom right.
$('#keyboard').innerHTML = KEY_ROWS.map((r, n) => `<div class="krow" style="--indent:${[0, 0.5, 0.75, 0.25][n]}">` +
  r.map(code => { const k = KEYS[code] || ['', '', '', '']; return `<div class="key">${legend(k[1])}${legend(k[3])}${legend(k[0])}${legend(k[2])}</div>`; }).join('') +
  '</div>').join('');

// Touch: one layer at a time, so a finger hits one character per key.
$('.klayers').addEventListener('click', e => {
  const b = e.target.closest('[data-layer]');
  if (!b) return;
  $('#keyboard').dataset.layer = b.dataset.layer;
  $$('.klayers [data-layer]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
});

// ===================== Textersetzungen =====================

const REPLACEMENTS = [
  [';-', '–'], [';--', '—'], [';m', '−'], [';x', '×'], [';.', '⋅'], [';+-', '±'], [';~', '≈'], [';!=', '≠'], [';<=', '≤'],
  [';>=', '≥'], [';...', '…'], [';"', '„'], [';""', '“'], [";'", '‚'], [";''", '‘'], [';a', '’'], [';<<', '»'], [';>>', '«'],
  [';nb', '\u00A0'], [';nn', '\u202F'], [';deg', '°'], [';d', '⌀'], [';eur', '€'], [';->', '→'], [';=>', '⇒'], [';tm', '™'],
  [';c', '©'], [';mu', 'µ'], [';2', '²'], [';3', '³'], [';12', '½'], [';14', '¼'], [';p', '§'], [';b', '•'], [';zb', 'z.\u202FB.'],
];
$('#repl-list').innerHTML = REPLACEMENTS.map(([k, v]) => `<button type="button" class="finding" data-c="${esc(v)}"><span class="chip">${shown(v)}</span><code>${esc(k)}</code></button>`).join('');
function download(name, text, type) {
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([text], { type })), download: name });
  document.body.append(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 0);
}
const xml = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
$('#repl-mac').addEventListener('click', () => download('Textersetzungen.plist',
  '<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">\n<plist version="1.0">\n<array>\n' +
  REPLACEMENTS.map(([k, v]) => `\t<dict>\n\t\t<key>phrase</key>\n\t\t<string>${xml(v)}</string>\n\t\t<key>shortcut</key>\n\t\t<string>${xml(k)}</string>\n\t</dict>\n`).join('') +
  '</array>\n</plist>\n', 'application/x-plist'));
$('#repl-win').addEventListener('click', () => download('Textersetzungen.ahk',
  '#Requires AutoHotkey v2.0\n; Zeichen & Regeln: Kürzel tippen, dann Leertaste oder Satzzeichen.\n' +
  REPLACEMENTS.map(([k, v]) => `:?:${k.replace(/[`;:]/g, '`$&')}::${v.replace(/[`;]/g, '`$&')}`).join('\n') + '\n', 'text/plain'));

// ===================== Werkzeuge in der Suche =====================

// What the search offers for longer input, in this order: formula, improved
// text, text styles. Numbers with units are converted. Single words return nothing.
// styles: also offer text styles (for text handed over by the app, or longer
// text without other hits); otherwise a two-word search would get them on top.
// Plain arithmetic: numbers with + − × ÷ ^ and brackets. A hyphen alone counts only
// with spaces around it, so dates (2026-12-18) and phone numbers stay text.
const ARITHMETIC = /^\(*[-−]?\d[\d.,]*\)*(?:\s*[-+−*/×÷⋅^]\s*\(*[-−]?\d[\d.,]*\)*)+$/;
// "/" alone is a fraction or a date (1/2, 18/12) unless spaced or with a long operand (100/7).
// A lone "a - b" is a range (9 - 17); with a second operator or a real minus it is arithmetic.
function isArithmetic(q) {
  if (!ARITHMETIC.test(q)) return false;
  const slashes = (q.match(/\//g) || []).length;
  return /[+*×÷⋅^−]/.test(q) || (q.match(/\s-\s/g) || []).length > 1
    || /\s\/\s/.test(q) || (slashes === 1 && /\d{3,}|[.,]\d/.test(q));
}
// Computes such an expression without eval; null when it cannot (division by zero).
function calculate(q) {
  const tokens = q.replace(/\s+/g, '').match(/\d[\d.,]*|[-+−*/×÷⋅^()]/g) || [];
  // One reading of "." for the whole expression: a point with one or two decimals
  // anywhere (1.2+1.234) makes every point a decimal point.
  const decimalPoint = tokens.some(t => /^\d+\.(?:\d{1,2}|\d{4,})$/.test(t));
  const parse = t => decimalPoint && !t.includes(',') ? Number(t) : parseNumber(t);
  let i = 0;
  const peek = () => tokens[i], next = () => tokens[i++];
  const primary = () => {
    const t = next();
    if (t === '(') { const v = sum(); if (next() !== ')') throw Error(); return v; }
    if (t === '-' || t === '−') return -power();
    const v = parse(t ?? '');
    if (!Number.isFinite(v)) throw Error();
    return v;
  };
  const power = () => { const base = primary(); return peek() === '^' ? (next(), base ** power()) : base; };
  const product = () => {
    let v = power();
    while (/^[*×⋅/÷]$/.test(peek() ?? '')) {
      const op = next(), r = power();
      if (/[/÷]/.test(op) && r === 0) throw Error();
      v = /[/÷]/.test(op) ? v / r : v * r;
    }
    return v;
  };
  const sum = () => {
    let v = product();
    while (/^[-+−]$/.test(peek() ?? '')) v = next() === '+' ? v + product() : v - product();
    return v;
  };
  try {
    const v = sum();
    return i === tokens.length && Number.isFinite(v) ? v : null;
  } catch { return null; }
}

function toolSuggestions(query, styles = false) {
  const q = query.trim();
  if (!q) return [];
  const out = [];
  // Arithmetic (2+2+4, 3-1+4, 2 × (3 + 4), 12*7=): set properly, with the result.
  // Only what can be computed; a version number (1.2.3+1) stays with the search.
  const sum = q.replace(/\s*=\s*$/, '');
  const value = isArithmetic(sum) ? calculate(sum) : null;
  if (value !== null) {
    const tex = toLatex(sum.replace(/[/÷]/g, ' ÷ '));
    const set = fromLatex(tex, 'text', true);
    // Whole numbers are written out as long as they are exact (2^40 = 1 099 511 627 776).
    const result = Number.isSafeInteger(value) ? groupDe(value) : formatDe(value, 12);
    return [['Formel', set], ['Ergebnis', result], ['Formel mit Ergebnis', `${set} = ${result}`], ['Formel als LaTeX', tex]];
  }
  // Conversion: "10 cm in m", "5 in", "20 °C in °F". Plain numbers stay with the code search.
  // Hex code points such as 205f or 200b stay with the character search.
  if (/^[-+−]?[\d.,']*\d\s*[^\d\s.,']/.test(q) && !/[=^*]/.test(q) && !/^[0-9a-f]{4,6}$/i.test(q)) {
    convertUnits(q).rows.slice(0, 4).forEach(([label, text]) => out.push([`Umgerechnet (${label})`, text]));
    if (out.length) return out;
    // A measurement with an unknown unit (1 mPa in Pa) is no text to restyle.
    styles = false;
  }
  const words = q.split(/\s+/).length;
  // "_" is an index only before a brace, a digit or a single letter (x_1, v_0, x_a);
  // emoji shortcodes and snake_case words (:thumbs_up:, heart_eyes) are no formulas.
  const formula = (/[\w)}\]]\s*(?:[=^*]|<=|>=|!=)\s*[\w(\\{+−-]|[√∛∜]|\b(?:Math\.)?(?:sqrt|sqr|wurzel|cbrt|abs|pow|potenz|frac)\s*\(|\\[a-z]+/i.test(q) || /_(?:\{|\d|[a-z](?![a-z]))/i.test(q))
    && /[a-z0-9]/i.test(q) && !/^:[\w+-]+:$/.test(q);
  if (formula) {
    const tex = toLatex(q);
    out.push(['Formel', fromLatex(tex, 'text', true)], ['Formel als LaTeX', tex]);
  }
  const fancy = /[\u{1D400}-\u{1D7FF}℀-⅏Ⓐ-ⓩ！-～ᴀ-ᴫ]/u.test(q);
  if (fancy) out.push(['Normaler Text', plain(q)]);
  let text = q;
  if (!formula && (words > 1 || /["'.]|--/.test(q))) {
    const better = improve(q, false);
    if (better.count && better.text !== q) { out.push(['Verbessert', better.text]); text = better.text; }
  }
  if (styles && !formula && !fancy && /\p{L}/u.test(q)) {
    for (const name of ['Fett', 'Kursiv', 'Schreibschrift']) {
      const style = STYLES.find(st => st[0] === name);
      if (style) out.push([name, style[1](text)]);
    }
  }
  return out;
}

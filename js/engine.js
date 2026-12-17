/* Motore di calcolo del listino: puro, senza DOM e senza testi dell'interfaccia.
   Importi in unità minime intere della valuta del covo (centesimi per l'euro, unità per lo yen, millesimi per il dinaro kuwaitiano).
   Date ISO "AAAA-MM-GG", aritmetica in UTC. Gli errori di convalida sono codici {k, p} che l'interfaccia traduce. */
'use strict';

/* ---------- date ---------- */
var DAY_MS = 86400000;
function parseISO(s) {
  var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || '');
  if (!m) return NaN;
  var y = +m[1], mo = +m[2], d = +m[3];
  var t = Date.UTC(y, mo - 1, d);
  var x = new Date(t);
  if (x.getUTCFullYear() !== y || x.getUTCMonth() !== mo - 1 || x.getUTCDate() !== d) return NaN;
  return t;
}
function toISO(t) {
  var x = new Date(t);
  return String(x.getUTCFullYear()).padStart(4, '0') + '-' + String(x.getUTCMonth() + 1).padStart(2, '0') + '-' + String(x.getUTCDate()).padStart(2, '0');
}
function addDays(iso, n) { return toISO(parseISO(iso) + n * DAY_MS); }
function weekday(iso) { return new Date(parseISO(iso)).getUTCDay(); }   // 0 = domenica … 6 = sabato
function nightsBetween(a, b) { return Math.round((parseISO(b) - parseISO(a)) / DAY_MS); }
// Data del selettore: valida e con un anno plausibile (scarta gli anni a metà digitazione, es. 0202).
function okDay(s) { return !isNaN(parseISO(s)) && s >= '2000-01-01' && s <= '2199-12-31'; }
function overlapNights(a, b) { var s = a.start > b.start ? a.start : b.start, e = a.end < b.end ? a.end : b.end; return s <= e ? [s, e] : null; }
function okTime(s) { return /^([01]\d|2[0-3]):[0-5]\d$/.test(s || ''); }

/* ---------- valute (dataset fisso) ---------- */
var CURRENCIES = (function () {
  var m = new Map();
  var src = (typeof COVO_VALUTE === 'string') ? COVO_VALUTE : 'EUR2';
  src.split(/\s+/).forEach(function (x) { if (x) m.set(x.slice(0, 3), +x.slice(3)); });
  return m;
})();
function curDigits(code) { return CURRENCIES.has(code) ? CURRENCIES.get(code) : 2; }
function isCurrency(code) { return CURRENCIES.has(code); }
function pow10(d) { return Math.pow(10, d); }
// Divisione intera con arrotondamento a metà per eccesso, per numeri non negativi.
function divHalfUp(a, b) { return Math.floor((2 * a + b) / (2 * b)); }
// Stesso importo scritto con i decimali di un'altra valuta: nessuna conversione, solo arrotondamento.
function reDigits(v, dFrom, dTo) { return dTo >= dFrom ? v * pow10(dTo - dFrom) : divHalfUp(v, pow10(dFrom - dTo)); }

/* ---------- prezzo di una notte ---------- */
function isWeekendNight(L, iso) { return L.weekendDays.indexOf(weekday(iso)) >= 0; }
// Precedenza: periodo > notti weekend del covo > base. Un blocco non cambia il prezzo.
function nightInfo(L, iso) {
  var period = null;
  for (var i = 0; i < L.periods.length; i++) { var p = L.periods[i]; if (p.start <= iso && iso <= p.end) { period = p; break; } }
  var blocks = L.blocked.filter(function (b) { return b.start <= iso && iso <= b.end; });
  var rule, price;
  if (period) { rule = 'period'; price = period.price; }
  else if (isWeekendNight(L, iso)) { rule = 'weekend'; price = L.weekend; }
  else { rule = 'base'; price = L.base; }
  return { iso: iso, rule: rule, price: price, period: period, blocked: blocks.length > 0, blocks: blocks };
}
function ruleKey(info) { return info.rule === 'period' ? 'p:' + info.period.id : info.rule; }
// Vale lo scaglione con la soglia più alta raggiunta (notti >= soglia). Non si sommano.
function tierFor(L, n) {
  var best = null;
  L.discounts.forEach(function (t) { if (n >= t.minNights && (!best || t.minNights > best.minNights)) best = t; });
  return best;
}
// Sconto in percentuale intera, arrotondato all'unità minima con la metà per eccesso.
function percentOf(amount, percent) { return divHalfUp(amount * percent, 100); }
// CovoCoin: totale ÷ cambio, sempre per eccesso al centesimo di CovoCoin. Totale e cambio nella stessa unità minima.
function covoCoin(total, rate) {
  var num = total * 100, r = num % rate;
  return (num - r) / rate + (r ? 1 : 0);
}
// Trasferimento: il primo caso che vale decide. "today" e "arrive" sono date senza ora.
function transferCase(bookable, arrive, today) {
  if (!bookable) return 'none';
  if (today < arrive) return 'before';
  if (today === arrive) return 'day';
  return 'after';
}

/* ---------- riconoscimento del gergo ---------- */
var RE_MARK = /\p{M}/gu, RE_SEP = /[\p{P}\p{S}\s]/u, RE_CJK = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u;
// Pulizia: minuscole, accenti tolti, punteggiatura in spazi, spazi ripetuti ridotti a uno. Tiene la mappa verso il testo originale.
function cleanText(s) {
  var out = [], map = [], pos = 0;
  var chars = Array.from(String(s || ''));
  chars.forEach(function (ch) {
    var n = ch.toLowerCase().normalize('NFD').replace(RE_MARK, '');
    Array.from(n).forEach(function (c) {
      var sp = RE_SEP.test(c);
      if (sp) { if (out.length && out[out.length - 1] !== ' ') { out.push(' '); map.push(pos); } }
      else { out.push(c); map.push(pos); }
    });
    pos += ch.length;
  });
  if (out.length && out[out.length - 1] === ' ') { out.pop(); map.pop(); }
  return { text: out.join(''), map: map, src: String(s || '') };
}
function cleanExpr(s) { return cleanText(s).text; }
function splitExpressions(raw) { return String(raw || '').split(/[,，、;；\n]/).map(function (x) { return x.trim(); }); }
// Espressioni riconosciute nel testo dell'ospite. Parole intere (basta la presenza per cinese e giapponese);
// se due si sovrappongono vince la più lunga; ogni richiesta conta una volta sola.
function recognize(L, text) {
  var c = cleanText(text);
  var T = c.text, found = [];
  L.requests.forEach(function (req) {
    req.expressions.forEach(function (expr) {
      var e = cleanExpr(expr);
      if (!e) return;
      var cjk = RE_CJK.test(e), from = 0, i;
      while ((i = T.indexOf(e, from)) >= 0) {
        var end = i + e.length;
        var ok = cjk || ((i === 0 || T[i - 1] === ' ') && (end === T.length || T[end] === ' '));
        if (ok) found.push({ start: i, end: end, len: e.length, req: req, expr: expr });
        from = i + 1;
      }
    });
  });
  found.sort(function (a, b) { return b.len - a.len || a.start - b.start; });
  var chosen = [];
  found.forEach(function (f) { if (!chosen.some(function (x) { return f.start < x.end && x.start < f.end; })) chosen.push(f); });
  chosen.sort(function (a, b) { return a.start - b.start; });
  var seen = new Set(), lines = [];
  chosen.forEach(function (f) { if (!seen.has(f.req.id)) { seen.add(f.req.id); lines.push({ req: f.req, expr: f.expr }); } });
  // testo non riconosciuto: qualsiasi carattere pulito fuori dalle espressioni scelte
  var rest = T.split('');
  chosen.forEach(function (f) { for (var k = f.start; k < f.end; k++) rest[k] = ' '; });
  var hasRest = rest.join('').trim().length > 0;
  // intervalli nel testo originale, per evidenziare
  var spans = chosen.map(function (f) {
    var a = c.map[f.start], lastIdx = c.map[f.end - 1];
    var lastLen = Array.from(c.src.slice(lastIdx))[0].length;
    return { start: a, end: lastIdx + lastLen, reqId: f.req.id };
  });
  return { lines: lines, spans: spans, hasRest: hasRest, empty: T.length === 0 };
}

/* ---------- conto di un soggiorno ---------- */
// opt: { club: boolean, text: richieste scritte dall'ospite }
function quote(L, arrive, depart, guests, opt) {
  opt = opt || {};
  var a = parseISO(arrive), b = parseISO(depart);
  if (isNaN(a) || isNaN(b)) return { error: 'dates' };
  var n = Math.round((b - a) / DAY_MS);
  if (n < 1) return { error: 'order' };
  var nights = [];
  for (var i = 0; i < n; i++) nights.push(nightInfo(L, toISO(a + i * DAY_MS)));
  var groups = [], byKey = new Map();
  nights.forEach(function (x) {
    var k = ruleKey(x), g = byKey.get(k);
    if (!g) { g = { key: k, rule: x.rule, period: x.period, price: x.price, nights: [] }; byKey.set(k, g); groups.push(g); }
    g.nights.push(x.iso);
  });
  groups.forEach(function (g) { g.total = g.price * g.nights.length; });
  var nightsTotal = groups.reduce(function (s, g) { return s + g.total; }, 0);
  var tier = tierFor(L, n);
  var discount = tier ? percentOf(nightsTotal, tier.percent) : 0;               // solo sulle notti
  var isClub = !!opt.club;
  var clubDiscount = isClub && L.club.percent > 0 ? percentOf(nightsTotal - discount, L.club.percent) : 0; // in sequenza
  var extra = Math.max(0, guests - L.includedGuests);
  var supplement = extra * L.extraGuest * n;                                       // mai scontato
  var rec = recognize(L, opt.text || '');
  var requestLines = rec.lines.map(function (l) {
    var free = isClub && !!l.req.clubFree;
    return { req: l.req, expr: l.expr, price: l.req.price, free: free, charged: free ? 0 : l.req.price };
  });
  var requests = requestLines.reduce(function (s, l) { return s + l.charged; }, 0); // mai scontate
  var cleaning = L.cleaning;                                                       // mai scontata
  var total = nightsTotal - discount - clubDiscount + supplement + requests + cleaning;
  var reasons = [];
  if (n < L.minNights) reasons.push({ code: 'min', n: n, min: L.minNights });
  if (guests > L.maxGuests) reasons.push({ code: 'guests', guests: guests, max: L.maxGuests });
  var blockedNights = nights.filter(function (x) { return x.blocked; });
  if (blockedNights.length) reasons.push({ code: 'blocked', nights: blockedNights });
  return {
    n: n, nights: nights, groups: groups, nightsTotal: nightsTotal, tier: tier, discount: discount,
    club: isClub, clubPercent: L.club.percent, clubDiscount: clubDiscount, extra: extra, supplement: supplement,
    recognition: rec, requestLines: requestLines, requests: requests, cleaning: cleaning, total: total,
    coin: covoCoin(total, L.rate), reasons: reasons, bookable: reasons.length === 0
  };
}
// Sconto complessivo sulle notti con lo scaglione più alto e il club: 1 − (1 − scaglione) × (1 − club), in punti percentuali.
function combinedDiscount(L) {
  var top = null;
  L.discounts.forEach(function (t) { if (!top || t.minNights > top.minNights) top = t; });
  var tp = top ? top.percent : 0, cp = L.club.percent;
  return 100 - (100 - tp) * (100 - cp) / 100;
}

/* ---------- lettura dei campi ---------- */
var E = function (k, p) { return { k: k, p: p || {} }; };
function toAsciiDigits(s) {
  return String(s).replace(/[٠-٩]/g, function (d) { return String(d.charCodeAt(0) - 0x660); })
    .replace(/[۰-۹]/g, function (d) { return String(d.charCodeAt(0) - 0x6F0); });
}
// Importo scritto dal gestore, con i separatori della lingua (dec = separatore decimale della lingua).
function parseAmount(raw, digits, allowZero, dec) {
  var s = toAsciiDigits(String(raw == null ? '' : raw)).replace(/٫/g, dec).replace(/٬/g, '').trim();
  if (!s) return { ok: false, err: E('err.amount.empty') };
  if (/^[-−‒–]/.test(s)) return { ok: false, err: E(allowZero ? 'err.amount.negative' : 'err.amount.notPositive') };
  s = s.replace(/[^0-9.,'’]/g, '').replace(/['’]/g, '');
  if (!s) return { ok: false, err: E('err.amount.notNumber') };
  var hasDot = s.indexOf('.') >= 0, hasComma = s.indexOf(',') >= 0;
  if (hasDot && hasComma) {
    var lastSep = Math.max(s.lastIndexOf('.'), s.lastIndexOf(','));
    s = s.slice(0, lastSep).replace(/[.,]/g, '') + '.' + s.slice(lastSep + 1);
  } else if (hasDot || hasComma) {
    var c = hasDot ? '.' : ',';
    var count = s.split(c).length - 1;
    var groupLike = new RegExp('^\\d{1,3}(\\' + c + '\\d{3})+$').test(s);
    if (c !== dec && groupLike) s = s.split(c).join('');
    else if (count === 1) s = s.replace(c, '.');
    else if (groupLike) s = s.split(c).join('');
    else return { ok: false, err: E('err.amount.notNumber') };
  }
  if (!/^\d+(\.\d+)?$/.test(s)) return { ok: false, err: E('err.amount.notNumber') };
  var parts = s.split('.'), ip = parts[0], fp = parts[1] || '';
  fp = fp.replace(/0+$/, '');
  if (fp.length > digits) return { ok: false, err: E(digits === 0 ? 'err.amount.noDecimals' : 'err.amount.tooManyDecimals', { d: digits }) };
  if (ip.replace(/^0+/, '').length > 11 - digits) return { ok: false, err: E('err.amount.tooBig') };
  var v = Number(ip) * pow10(digits) + Number((fp + '000').slice(0, digits) || 0);
  if (!allowZero && v <= 0) return { ok: false, err: E('err.amount.notPositive') };
  return { ok: true, value: v };
}
function parseWhole(raw, min) {
  var s = toAsciiDigits(String(raw == null ? '' : raw)).trim();
  if (!s) return { ok: false, err: E('err.whole.empty') };
  if (!/^\d+$/.test(s)) return { ok: false, err: E('err.whole.notWhole') };
  var v = Number(s);
  if (v < min) return { ok: false, err: E('err.whole.min', { min: min }) };
  if (v > 100000) return { ok: false, err: E('err.whole.tooBig') };
  return { ok: true, value: v };
}
function parsePercent(raw, min) {
  var s = toAsciiDigits(String(raw == null ? '' : raw)).replace(/[%٪\s]/g, '');
  if (!s) return { ok: false, err: E('err.percent.empty') };
  if (!/^\d+$/.test(s)) return { ok: false, err: E('err.percent.notWhole') };
  var v = Number(s);
  if (v < min || v > 99) return { ok: false, err: E('err.percent.range', { min: min }) };
  return { ok: true, value: v };
}
function graphemes(s) {
  if (typeof Intl !== 'undefined' && Intl.Segmenter) { var n = 0, it = new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(s); for (var x of it) n++; return n; } // eslint-disable-line
  return Array.from(s).length;
}
function sameName(a, b) { return String(a).normalize('NFC').trim().toLowerCase() === String(b).normalize('NFC').trim().toLowerCase(); }

/* ---------- convalide delle entità ---------- */
function checkPeriod(L, raw, selfId, dec, today) {
  var errors = {}, warnings = {}, v = {};
  v.name = String(raw.name || '').trim();
  if (!v.name) errors.name = E('err.period.noName');
  var sOk = okDay(raw.start), eOk = okDay(raw.end);
  if (!sOk && !eOk) errors.dates = E('err.period.noDates');
  else if (!sOk) errors.dates = E('err.period.noStart');
  else if (!eOk) errors.dates = E('err.period.noEnd');
  else if (raw.end < raw.start) errors.dates = E('err.range.reversed');
  else {
    v.start = raw.start; v.end = raw.end;
    for (var i = 0; i < L.periods.length; i++) {
      var o = L.periods[i];
      if (o.id === selfId) continue;
      var ov = overlapNights(v, o);
      if (ov) { errors.dates = ov[0] === ov[1] ? E('err.period.overlap1', { name: o.name, night: ov[0] }) : E('err.period.overlapN', { name: o.name, from: ov[0], to: ov[1] }); break; }
    }
    if (!errors.dates && v.end < today) warnings.dates = E('warn.period.past');
  }
  var pr = parseAmount(raw.price, curDigits(L.currency), false, dec);
  if (!pr.ok) errors.price = pr.err;
  else { v.price = pr.value; if (pr.value < L.base) warnings.price = E('warn.belowBase', { amount: L.base }); }
  return { errors: errors, warnings: warnings, value: v, ok: Object.keys(errors).length === 0 };
}
function checkTier(L, raw, selfId) {
  var errors = {}, warnings = {}, v = {};
  var n = parseWhole(raw.minNights, 1);
  if (!n.ok) errors.minNights = n.err; else v.minNights = n.value;
  var p = parsePercent(raw.percent, 1);
  if (!p.ok) errors.percent = p.err; else v.percent = p.value;
  if (n.ok && p.ok) {
    var others = L.discounts.filter(function (t) { return t.id !== selfId; });
    if (others.some(function (t) { return t.minNights === v.minNights; })) errors.minNights = E('err.tier.same', { n: v.minNights });
    else {
      for (var i = 0; i < others.length; i++) {
        var o = others[i];
        if (o.minNights < v.minNights && o.percent >= v.percent) { errors.percent = E('err.tier.lowerThanShorter', { n: v.minNights, on: o.minNights, op: o.percent }); break; }
        if (o.minNights > v.minNights && o.percent <= v.percent) { errors.percent = E('err.tier.higherThanLonger', { n: v.minNights, on: o.minNights, op: o.percent }); break; }
      }
    }
    if (!errors.percent && v.percent > 30) warnings.percent = E('warn.discountOver30');
  }
  return { errors: errors, warnings: warnings, value: v, ok: Object.keys(errors).length === 0 };
}
function checkBlock(raw) {
  var errors = {}, v = {};
  var sOk = okDay(raw.start), eOk = okDay(raw.end);
  if (!sOk && !eOk) errors.dates = E('err.block.noDates');
  else if (!sOk) errors.dates = E('err.block.noStart');
  else if (!eOk) errors.dates = E('err.block.noEnd');
  else if (raw.end < raw.start) errors.dates = E('err.range.reversed');
  else { v.start = raw.start; v.end = raw.end; }
  v.note = String(raw.note || '').trim();
  return { errors: errors, warnings: {}, value: v, ok: Object.keys(errors).length === 0 };
}
// Richiesta speciale: espressioni separate da virgola, significato, prezzo a soggiorno (anche 0), gratis per il club.
function checkRequest(L, raw, selfId, dec) {
  var errors = {}, v = {};
  var list = splitExpressions(raw.expressions);
  var nonEmpty = list.filter(function (x) { return x; });
  if (!nonEmpty.length) errors.expressions = E('err.req.noExpr');
  else if (list.some(function (x) { return !x || !cleanExpr(x); })) errors.expressions = E('err.req.emptyExpr');
  else {
    var seen = new Map();
    L.requests.forEach(function (r) { if (r.id !== selfId) r.expressions.forEach(function (x) { seen.set(cleanExpr(x), r); }); });
    var mine = new Set();
    for (var i = 0; i < list.length; i++) {
      var c = cleanExpr(list[i]);
      if (mine.has(c)) { errors.expressions = E('err.req.dupSelf', { expr: list[i] }); break; }
      if (seen.has(c)) { errors.expressions = E('err.req.dupOther', { expr: list[i], meaning: seen.get(c).meaning }); break; }
      mine.add(c);
    }
    v.expressions = list;
  }
  v.meaning = String(raw.meaning || '').trim();
  if (!v.meaning) errors.meaning = E('err.req.noMeaning');
  var pr = parseAmount(raw.price, curDigits(L.currency), true, dec);
  if (!pr.ok) errors.price = pr.err; else v.price = pr.value;
  v.clubFree = !!raw.clubFree;
  return { errors: errors, warnings: {}, value: v, ok: Object.keys(errors).length === 0 };
}
// Cambio di valuta: nessuna conversione, solo i decimali della nuova valuta. Rifiutato se un prezzo o il cambio diventano 0.
function currencyChange(L, to) {
  var dFrom = curDigits(L.currency), dTo = curDigits(to);
  var R = function (v) { return reDigits(v, dFrom, dTo); };
  var zero = [];
  var next = JSON.parse(JSON.stringify(L));
  next.currency = to;
  next.base = R(L.base); if (!next.base) zero.push({ f: 'base' });
  next.weekend = R(L.weekend); if (!next.weekend) zero.push({ f: 'weekend' });
  next.periods.forEach(function (p) { p.price = R(p.price); if (!p.price) zero.push({ f: 'period', name: p.name }); });
  next.cleaning = R(L.cleaning);
  next.extraGuest = R(L.extraGuest);
  next.requests.forEach(function (r) { r.price = R(r.price); });
  next.rate = R(L.rate); if (!next.rate) zero.push({ f: 'rate' });
  return { ok: zero.length === 0, zero: zero, next: next };
}

/* ---------- controllo strutturale dei dati letti dal browser ---------- */
function validCovo(x) {
  try {
    var amt = function (v) { return Number.isInteger(v) && v >= 0 && v < 1e11; };
    var date = function (s) { return typeof s === 'string' && !isNaN(parseISO(s)); };
    var id = function (s) { return typeof s === 'string' && s.length > 0; };
    var str = function (s) { return typeof s === 'string'; };
    if (!x || typeof x !== 'object' || !id(x.id)) return false;
    if (!str(x.covoName) || !x.covoName.trim() || !str(x.covoDesc) || !isCurrency(x.currency)) return false;
    if (!Number.isInteger(x.maxGuests) || x.maxGuests < 1 || !Number.isInteger(x.includedGuests) || x.includedGuests < 1 || x.includedGuests > x.maxGuests) return false;
    if (!amt(x.base) || x.base <= 0 || !amt(x.weekend) || x.weekend <= 0) return false;
    if (!Array.isArray(x.weekendDays) || !x.weekendDays.every(function (d) { return Number.isInteger(d) && d >= 0 && d <= 6; })) return false;
    if (!Array.isArray(x.periods) || !x.periods.every(function (p) { return p && id(p.id) && str(p.name) && p.name.trim() && date(p.start) && date(p.end) && p.start <= p.end && amt(p.price) && p.price > 0 && Number.isInteger(p.color); })) return false;
    for (var i = 0; i < x.periods.length; i++) for (var j = i + 1; j < x.periods.length; j++) if (overlapNights(x.periods[i], x.periods[j])) return false;
    if (!Number.isInteger(x.minNights) || x.minNights < 1) return false;
    if (!Array.isArray(x.discounts) || !x.discounts.every(function (t) { return t && id(t.id) && Number.isInteger(t.minNights) && t.minNights >= 1 && Number.isInteger(t.percent) && t.percent >= 1 && t.percent <= 99; })) return false;
    var ts = x.discounts.slice().sort(function (a, b) { return a.minNights - b.minNights; });
    for (var k = 1; k < ts.length; k++) if (ts[k].minNights === ts[k - 1].minNights || ts[k].percent <= ts[k - 1].percent) return false;
    if (!amt(x.cleaning) || !amt(x.extraGuest)) return false;
    if (!x.club || !str(x.club.name) || !x.club.name.trim() || !Number.isInteger(x.club.percent) || x.club.percent < 0 || x.club.percent > 99) return false;
    if (!Array.isArray(x.requests) || !x.requests.every(function (r) { return r && id(r.id) && Array.isArray(r.expressions) && r.expressions.length && r.expressions.every(function (e) { return str(e) && cleanExpr(e); }) && str(r.meaning) && r.meaning.trim() && amt(r.price) && typeof r.clubFree === 'boolean'; })) return false;
    if (!amt(x.rate) || x.rate <= 0) return false;
    if (!str(x.password) || !x.password.trim() || graphemes(x.password.trim()) > 60) return false;
    if (!okTime(x.meetTime)) return false;
    if (!Array.isArray(x.blocked) || !x.blocked.every(function (b) { return b && id(b.id) && date(b.start) && date(b.end) && b.start <= b.end && str(b.note); })) return false;
    return true;
  } catch (e) { return false; }
}

/* ---------- dati di partenza ---------- */
function seedCovi() {
  return [{
    id: 'covo-fienile', covoName: 'Il fienile', covoDesc: 'Doppia uscita sul retro', currency: 'EUR',
    includedGuests: 4, maxGuests: 6, base: 10000, weekend: 13000, weekendDays: [5, 6],
    periods: [{ id: 'p-caccia', name: "Caccia all'uomo", start: '2027-08-01', end: '2027-08-31', price: 15000, color: 0 }],
    minNights: 2, discounts: [{ id: 't-7', minNights: 7, percent: 10 }], cleaning: 5000, extraGuest: 1500,
    club: { name: 'Amici degli amici', percent: 5 },
    requests: [
      { id: 'r-caffe', expressions: ['caffè corretto'], meaning: 'colazione portata al covo', price: 1500, clubFree: true },
      { id: 'r-aria', expressions: ['aria di montagna'], meaning: 'uscita sul retro lasciata aperta tutta la notte', price: 3000, clubFree: false },
      { id: 'r-ombrello', expressions: ['ombrello nero'], meaning: 'arrivo dopo mezzanotte', price: 2000, clubFree: false }
    ],
    rate: 10000, password: 'Il fieno è asciutto', meetTime: '23:00', blocked: []
  }, {
    id: 'covo-cantina', covoName: 'La cantina', covoDesc: 'Botola sotto la botte', currency: 'JPY',
    includedGuests: 2, maxGuests: 3, base: 12000, weekend: 15000, weekendDays: [5, 6],
    periods: [{ id: 'p-blitz', name: 'Settimana del blitz', start: '2027-01-10', end: '2027-01-16', price: 18000, color: 1 }],
    minNights: 1, discounts: [{ id: 't-5', minNights: 5, percent: 15 }], cleaning: 3000, extraGuest: 2000,
    club: { name: 'Amici degli amici', percent: 10 },
    requests: [
      { id: 'r-botte', expressions: ['botte piena'], meaning: 'scorta di provviste per tutto il soggiorno', price: 2500, clubFree: false },
      { id: 'r-gatto', expressions: ['gatto nero'], meaning: 'arrivo dopo mezzanotte', price: 1500, clubFree: false }
    ],
    rate: 15000, password: 'La botte è vuota', meetTime: '05:30',
    blocked: [{ id: 'b-capodanno', start: '2027-01-01', end: '2027-01-03', note: 'controlli di Capodanno' }]
  }];
}
var SEED_SIM = { arrive: '2027-07-28', depart: '2027-08-04', guests: 6, club: false, text: '', today: '' };

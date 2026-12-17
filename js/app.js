/* Interfaccia: listino, calendario, simulazione. Ogni testo viene dai file di traduzione (i18n/*.js). */
'use strict';

/* ================= lingue e formati ================= */
const I18N = window.COVO_I18N || {};
const LANGS = ['it', 'en', 'es', 'fr', 'ar', 'zh'].filter(l => I18N[l]);
let LANG = 'it';
function pickLang(saved) {
  if (saved && I18N[saved]) return saved;
  const list = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || ''];
  for (const l of list) { const p = String(l).toLowerCase().split('-')[0]; if (I18N[p]) return p; }
  return I18N.en ? 'en' : 'it';
}
function raw(key) {
  const own = I18N[LANG] && I18N[LANG].t[key];
  return own != null ? own : (I18N.it && I18N.it.t[key]);
}
function fill(s, p) { return String(s).replace(/\{(\w+)\}/g, (m, k) => (p && p[k] != null ? p[k] : m)); }
function t(key, p) { let s = raw(key); if (s == null) return key; if (typeof s === 'object') s = s.other; return fill(s, p); }
const PR = new Map();
function tn(key, n, p) {
  let forms = raw(key);
  if (forms == null) return key;
  if (typeof forms === 'string') return fill(forms, Object.assign({ n: N(n) }, p));
  let pr = PR.get(LANG); if (!pr) { pr = new Intl.PluralRules(LANG); PR.set(LANG, pr); }
  const cat = pr.select(n);
  return fill(forms[cat] != null ? forms[cat] : forms.other, Object.assign({ n: N(n) }, p));
}
// testo con **grassetto**: si scappa tutto, poi si ripristina solo il grassetto
function tb(key, p) { return esc(t(key, p)).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'); }

const FC = new Map();
function fmtr(kind, opts) {
  const k = LANG + kind + JSON.stringify(opts);
  let f = FC.get(k);
  if (!f) {
    if (kind === 'n') f = new Intl.NumberFormat(LANG, opts);
    else if (kind === 'd') f = new Intl.DateTimeFormat(LANG, Object.assign({ timeZone: 'UTC' }, opts));
    else f = new Intl.ListFormat(LANG, opts);
    FC.set(k, f);
  }
  return f;
}
function N(n, o) { return fmtr('n', o || {}).format(n); }
function money(minor, cur, short) {
  cur = cur || L.currency;
  const d = curDigits(cur);
  const shown = short && minor % pow10(d) === 0 ? 0 : d;
  const f = fmtr('n', { style: 'currency', currency: cur, minimumFractionDigits: shown, maximumFractionDigits: shown, useGrouping: 'always' });
  return f.formatToParts(minor / pow10(d)).map(x => (x.type === 'minusSign' ? '\u2212' : x.value)).join('');
}
const moneyShort = (v, cur) => money(v, cur, true);
function curSymbol(cur) {
  const p = fmtr('n', { style: 'currency', currency: cur }).formatToParts(1).find(x => x.type === 'currency');
  return p ? p.value : cur;
}
let DN = null, DN_LANG = '';
function curName(code) {
  try { if (DN_LANG !== LANG) { DN = new Intl.DisplayNames(LANG, { type: 'currency' }); DN_LANG = LANG; } return DN.of(code) || code; } catch (e) { return code; }
}
const curLabel = code => code + ' · ' + curName(code);
function coinText(cc) { return N(cc / 100, { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' }) + ' CovoCoin'; }
function pct(p) { return N(p / 100, { style: 'percent', maximumFractionDigits: 1 }); }
function decChar() { const p = fmtr('n', {}).formatToParts(1.5).find(x => x.type === 'decimal'); return p && p.value === ',' ? ',' : '.'; }
// importo per un campo modificabile: cifre latine, separatore decimale della lingua, senza migliaia
function fieldAmount(minor, cur) {
  const d = curDigits(cur || L.currency);
  const s = String(Math.floor(minor / pow10(d))) + (d ? decChar() + String(minor % pow10(d)).padStart(d, '0') : '');
  return s;
}
const dt = iso => parseISO(iso);
const cap = s => (s ? s.charAt(0).toLocaleUpperCase(LANG) + s.slice(1) : s);
const D = {
  dmy: iso => fmtr('d', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(dt(iso)),
  dayMon: iso => fmtr('d', { day: 'numeric', month: 'short' }).format(dt(iso)),
  dayShort: iso => fmtr('d', { weekday: 'short', day: 'numeric', month: 'short' }).format(dt(iso)),
  dayShortY: iso => fmtr('d', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }).format(dt(iso)),
  long: iso => fmtr('d', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(dt(iso)),
  monthYear: ym => cap(fmtr('d', { month: 'long', year: 'numeric' }).format(dt(ym + '-01'))),
  monAbbr: ym => fmtr('d', { month: 'short' }).format(dt(ym + '-01')).replace(/\.$/, ''),
  year: ym => fmtr('d', { year: 'numeric' }).format(dt(ym + '-01')),
  time: hhmm => fmtr('d', { hour: '2-digit', minute: '2-digit' }).format(Date.UTC(2000, 0, 1, +hhmm.slice(0, 2), +hhmm.slice(3, 5))),
  range: (a, b) => {
    const f = fmtr('d', { day: 'numeric', month: 'short' });
    if (a === b) return f.format(dt(a));
    return f.formatRange ? f.formatRange(dt(a), dt(b)) : f.format(dt(a)) + '–' + f.format(dt(b));
  },
  // giorno della settimana: 0 = domenica (2024-01-07 era domenica)
  wd: (i, w) => fmtr('d', { weekday: w || 'short' }).format(dt(addDays('2024-01-07', i)))
};
function listAnd(arr) { try { return fmtr('l', { type: 'conjunction' }).format(arr); } catch (e) { return arr.join(', '); } }
function listUnit(arr) { try { return fmtr('l', { type: 'unit', style: 'short' }).format(arr); } catch (e) { return arr.join(', '); } }
const WEEK = [1, 2, 3, 4, 5, 6, 0]; // la settimana parte da lunedì in tutte le lingue
function nightRuns(isos) {
  const runs = [];
  for (const iso of isos) { const r = runs[runs.length - 1]; if (r && addDays(r[1], 1) === iso) r[1] = iso; else runs.push([iso, iso]); }
  return listUnit(runs.map(([s, e]) => D.range(s, e)));
}
function rangeText(s, e) { return s === e ? t('range.one', { d: D.dayShortY(s) }) : t('range.many', { from: D.dayShort(s), to: D.dayShortY(e) }); }
function ruleName(rule, period) { return rule === 'period' ? period.name : t('rule.' + rule); }
function weekendDaysText(days, w) { return listAnd(WEEK.filter(d => days.indexOf(d) >= 0).map(d => D.wd(d, w))); }
function fmtParams(p) {
  const o = {};
  for (const k in p) {
    const v = p[k];
    if (k === 'night' || k === 'from' || k === 'to') o[k] = D.dayMon(v);
    else if (k === 'amount') o[k] = moneyShort(v);
    else if (typeof v === 'number') o[k] = N(v);
    else o[k] = v;
  }
  return o;
}
function msgText(e) { return e ? t(e.k, fmtParams(e.p)) : ''; }

/* ================= stato ================= */
const STORE_KEY = 'covo-listino-v2';
const OLD_KEY = 'covo-listino-il-fienile-v1';
const PCOL = ['#D9822B', '#7B52A6', '#1F7F78', '#A87A12', '#9B3F6E', '#5E7A1F'];
const clone = o => JSON.parse(JSON.stringify(o));
const uid = p => p + '-' + Math.random().toString(36).slice(2, 9);
function freshStore() { const c = seedCovi(); return { v: 2, lang: null, selected: c[0].id, covi: c }; }
let ST = freshStore();                // tutto ciò che si salva: covi, covo selezionato, lingua
let L = ST.covi[0];                   // covo selezionato: l'unico su cui lavorano listino, calendario e simulazione
let S = clone(SEED_SIM);              // simulazione: resta tra schede e covi, non tra un'apertura e l'altra
const undoBy = new Map();             // modifiche annullabili, per covo
let last = null;                      // ultima modifica: { label, kind, changed: Map(iso -> info precedente), first }
const ui = { view: 'listino', month: monthOf(todayISO()), selected: null, drafts: { period: null, tier: null, block: null, request: null }, invalid: new Set(), storage: 'ok' };
const lite = { on: false, manual: false };

function todayISO() { const d = new Date(); return toISO(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); }
function monthOf(iso) { return iso.slice(0, 7); }
function addMonths(ym, k) {
  let y = +ym.slice(0, 4), m = +ym.slice(5, 7) + k;
  y += Math.floor((m - 1) / 12); m = ((m - 1) % 12 + 12) % 12 + 1;
  return String(y).padStart(4, '0') + '-' + String(m).padStart(2, '0');
}
function daysInMonth(ym) { return new Date(Date.UTC(+ym.slice(0, 4), +ym.slice(5, 7), 0)).getUTCDate(); }

function validStore(d) {
  if (!d || d.v !== 2 || !Array.isArray(d.covi) || !d.covi.length) return false;
  if (!d.covi.every(validCovo)) return false;
  const ids = new Set(d.covi.map(c => c.id));
  if (ids.size !== d.covi.length) return false;
  for (let i = 0; i < d.covi.length; i++) for (let j = i + 1; j < d.covi.length; j++) if (sameName(d.covi[i].covoName, d.covi[j].covoName)) return false;
  if (d.lang != null && !I18N[d.lang]) d.lang = null;
  if (!ids.has(d.selected)) d.selected = d.covi[0].id;
  return true;
}
// Dati della versione con un solo covo: diventano «Il fienile», con i campi nuovi presi dai dati di partenza.
function migrateV1(o) {
  if (!o || !o.listino || typeof o.listino !== 'object') return null;
  const seed = seedCovi();
  const f = Object.assign({}, seed[0]);
  for (const k of ['covoName', 'covoDesc', 'includedGuests', 'maxGuests', 'base', 'weekend', 'periods', 'minNights', 'discounts', 'cleaning', 'extraGuest', 'rate', 'password', 'meetTime', 'blocked']) if (k in o.listino) f[k] = o.listino[k];
  if (!validCovo(f)) return null;
  const covi = [f];
  if (!sameName(f.covoName, seed[1].covoName)) covi.push(seed[1]);
  return { v: 2, lang: null, selected: f.id, covi };
}
function load() {
  try {
    const r = localStorage.getItem(STORE_KEY);
    if (r) { const d = JSON.parse(r); if (validStore(d)) { ST = d; return 'loaded'; } return 'corrupt'; }
    const old = localStorage.getItem(OLD_KEY);
    if (old) { const m = migrateV1(JSON.parse(old)); if (m) { ST = m; return 'migrated'; } }
    return 'empty';
  } catch (e) { ui.storage = 'off'; return 'off'; }
}
function persist() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(ST));
    try { localStorage.removeItem(OLD_KEY); } catch (e) { /* niente */ }
    ui.storage = 'ok';
  } catch (e) { ui.storage = 'off'; }
}
function selectedCovo() { return ST.covi.find(c => c.id === ST.selected) || ST.covi[0]; }

/* ---------- prima e dopo: quali notti ha toccato una modifica ---------- */
function diffRange(a, b) {
  const start = todayISO();
  let end = addMonths(monthOf(start), 18) + '-01';
  for (const X of [a, b]) for (const r of X.periods.concat(X.blocked)) if (r.end >= end) end = addDays(r.end, 1);
  return [start, end];
}
function diffNights(before, after) {
  const changed = new Map();
  const [start, end] = diffRange(before, after);
  for (let iso = start; iso < end; iso = addDays(iso, 1)) {
    const o = nightInfo(before, iso), n = nightInfo(after, iso);
    if (o.price !== n.price || o.blocked !== n.blocked || ruleKey(o) !== ruleKey(n)) changed.set(iso, o);
  }
  return changed;
}
// Ogni modifica valida passa da qui: entra nel listino del covo, si salva, si confronta, si può annullare.
function commit(mutate, label, kind) {
  const before = clone(L);
  const draft = clone(L);
  mutate(draft);
  if (JSON.stringify(draft) === JSON.stringify(L)) return false;
  const stack = undoBy.get(L.id) || [];
  stack.push({ state: before, label });
  if (stack.length > 50) stack.shift();
  undoBy.set(L.id, stack);
  replaceCovo(draft);
  setLast(label, kind, before, L);
  persist();
  afterCommit();
  return true;
}
function replaceCovo(next) { const i = ST.covi.findIndex(c => c.id === next.id); ST.covi[i] = next; L = next; }
function setLast(label, kind, before, after) {
  const changed = (kind === 'nights') ? diffNights(before, after) : new Map();
  let first = null;
  for (const k of changed.keys()) if (!first || k < first) first = k;
  last = { label, kind, changed, first };
}
function undo() {
  const stack = undoBy.get(L.id) || [];
  const h = stack.pop();
  if (!h) return;
  const before = L;
  replaceCovo(h.state);
  setLast(t('chg.undone', { label: h.label }), 'nights', before, L);
  persist();
  ui.drafts = { period: null, tier: null, block: null, request: null };
  renderAll();
  flashSave();
}

/* ================= utilità DOM ================= */
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
const icon = (id, cls) => '<svg class="i' + (cls ? ' ' + cls : '') + '" aria-hidden="true"><use href="#' + id + '"/></svg>';
function setMsg(el, text, type) {
  if (!el) return;
  if (!text) { el.hidden = true; el.textContent = ''; return; }
  el.hidden = false;
  el.innerHTML = icon(type === 'warn' ? 'i-alert' : 'i-x') + '<span>' + esc(text) + '</span>';
}
let toastTimer = null;
function toast(text) {
  const el = $('#toast');
  el.textContent = text; el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 4200);
}
let dlgResolve = null;
function confirmBox(o) {
  return new Promise(res => {
    $('#dlg-title').textContent = o.title;
    $('#dlg-text').textContent = o.text;
    $('#dlg-no').textContent = o.no;
    $('#dlg-yes').textContent = o.yes;
    dlgResolve = res;
    $('#dlg').showModal();
    $('#dlg-no').focus();
  });
}
function closeDlg(v) { const d = $('#dlg'); if (d.open) d.close(); const r = dlgResolve; dlgResolve = null; if (r) r(v); }
function cssId(s) { return String(s).replace(/["\\]/g, '\\$&'); }
const smooth = () => (lite.on || matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');

/* ================= testi fissi della pagina ================= */
function applyStatic() {
  document.documentElement.lang = LANG;
  document.documentElement.dir = (I18N[LANG].meta && I18N[LANG].meta.dir) || 'ltr';
  $$('[data-i18n]').forEach(el => { el.textContent = t(el.getAttribute('data-i18n')); });
  $$('[data-i18n-attr]').forEach(el => {
    el.getAttribute('data-i18n-attr').split(';').forEach(pair => { const [a, k] = pair.split(':'); if (a && k) el.setAttribute(a, t(k)); });
  });
}

/* ================= intestazione ================= */
function renderHead() {
  $('#covo-name').textContent = L.covoName;
  $('#covo-desc').textContent = L.covoDesc.trim() || t('head.noDesc');
  document.title = t('head.docTitle', { name: L.covoName });
  const pick = $('#covo-pick');
  pick.innerHTML = ST.covi.map(c => '<option value="' + esc(c.id) + '"' + (c.id === L.id ? ' selected' : '') + '>' + esc(c.covoName) + '</option>').join('');
  const only = ST.covi.length === 1;
  const del = $('#del-covo');
  del.disabled = only;
  $('#del-covo-why').hidden = !only;
  del.setAttribute('aria-label', t('head.delCovoNamed', { name: L.covoName }));
  $('#lang-pick').innerHTML = LANGS.map(l => '<option value="' + l + '"' + (l === LANG ? ' selected' : '') + ' lang="' + l + '">' + esc(I18N[l].meta.name) + '</option>').join('');
  const sw = $('#lite-toggle');
  sw.setAttribute('aria-checked', String(lite.on));
  renderSave();
}
function renderSave() {
  const el = $('#save');
  const n = ui.invalid.size;
  if (ui.storage === 'off') { el.className = 'save off'; el.innerHTML = icon('i-alert') + esc(t('save.off')); return; }
  if (n) { el.className = 'save pending'; el.innerHTML = icon('i-alert') + esc(tn('save.pending', n)); return; }
  el.className = 'save ok';
  el.innerHTML = icon('i-check') + esc(t('save.ok'));
}
function flashSave() {
  renderSave();
  const el = $('#save');
  el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
}
function renderLite() {
  document.documentElement.classList.toggle('lite', lite.on);
  $('#lite-toggle').setAttribute('aria-checked', String(lite.on));
  const b = $('#lite-banner');
  if (!lite.on) { b.hidden = true; return; }
  b.hidden = false;
  b.innerHTML = '<p>' + icon('i-feather') + '<span>' + esc(t(lite.manual ? 'lite.bannerManual' : 'lite.bannerAuto')) + '</span></p>' +
    '<button type="button" class="btn-quiet" data-act="lite-off">' + esc(t('lite.off')) + '</button>';
}

/* ================= barra dell'ultima modifica ================= */
function renderBar() {
  const bar = $('#bar');
  if (!last || ui.view !== 'listino') { bar.hidden = true; return; }
  let detail = '';
  if (last.kind === 'nights') detail = last.changed.size ? tn('bar.nights', last.changed.size, { first: D.dayShortY(last.first) }) : t('bar.none');
  else if (last.kind === 'stay') detail = t('bar.stay');
  else if (last.kind === 'pay') detail = t('bar.pay');
  else if (last.kind === 'transfer') detail = t('bar.transfer');
  const canUndo = (undoBy.get(L.id) || []).length > 0;
  const toSim = last.kind === 'stay' || last.kind === 'pay' || last.kind === 'transfer';
  bar.hidden = false;
  bar.innerHTML = '<div class="bar-inner">' + icon('i-tick') +
    '<p><strong>' + esc(last.label) + '</strong>' + (detail ? ' <span>' + esc(detail) + '</span>' : '') + '</p>' +
    (last.changed.size ? '<button type="button" class="btn-quiet" data-act="show-change">' + icon('i-cal') + esc(t('bar.show')) + '</button>' : '') +
    (toSim ? '<button type="button" class="btn-quiet" data-act="go-sim">' + esc(t('bar.trySim')) + '</button>' : '') +
    (canUndo ? '<button type="button" class="btn-quiet" data-act="undo">' + icon('i-undo', 'flip') + esc(t('bar.undo')) + '</button>' : '') +
    '<button type="button" class="icon-btn sm" data-act="dismiss-bar" aria-label="' + esc(t('bar.close')) + '">' + icon('i-x') + '</button></div>';
}

/* ================= colonna del listino ================= */
// Campi semplici: come si leggono, si convalidano e si scrivono.
const SCALAR = {
  covoName: { kind: 'name', type: 'text' },
  covoDesc: { kind: 'text', type: 'text' },
  includedGuests: { kind: 'int', type: 'stay', unit: 'unit.guests' },
  maxGuests: { kind: 'int', type: 'stay', unit: 'unit.guests' },
  base: { kind: 'money', type: 'nights' },
  weekend: { kind: 'money', type: 'nights' },
  minNights: { kind: 'int', type: 'stay', unit: 'unit.nights' },
  cleaning: { kind: 'money0', type: 'stay' },
  extraGuest: { kind: 'money0', type: 'stay' },
  clubName: { kind: 'clubname', type: 'text' },
  clubPercent: { kind: 'percent0', type: 'stay' },
  rate: { kind: 'money', type: 'pay' },
  password: { kind: 'secret', type: 'transfer' },
  meetTime: { kind: 'time', type: 'transfer' }
};
function getF(X, key) { return key === 'clubName' ? X.club.name : key === 'clubPercent' ? X.club.percent : X[key]; }
function setF(X, key, v) { if (key === 'clubName') X.club.name = v; else if (key === 'clubPercent') X.club.percent = v; else X[key] = v; }
const isMoney = k => k === 'money' || k === 'money0';
function fieldValue(key) {
  const k = SCALAR[key].kind, v = getF(L, key);
  return isMoney(k) ? fieldAmount(v) : String(v);
}
function unitOf(key) { const s = SCALAR[key]; return isMoney(s.kind) ? curSymbol(L.currency) : s.kind === 'percent0' ? '%' : s.unit ? t(s.unit) : ''; }
function scalarRow(key, sub) {
  const k = SCALAR[key].kind;
  const im = isMoney(k) ? 'decimal' : 'numeric';
  return '<div class="row" data-host="f:' + key + '">' +
    '<label class="row-label" for="f-' + key + '">' + esc(t('field.' + key)) + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</label>' +
    '<span class="amt"><input class="ink" id="f-' + key + '" data-f="' + key + '" inputmode="' + im + '" autocomplete="off" value="' + esc(fieldValue(key)) + '" aria-describedby="m-' + key + ' w-' + key + '"><span class="unit">' + esc(unitOf(key)) + '</span></span>' +
    '</div><p class="msg err" id="m-' + key + '" hidden></p><p class="msg warn" id="w-' + key + '" hidden></p>';
}
function textRow(key, sub, placeholder, max) {
  return '<div class="row text" data-host="f:' + key + '">' +
    '<label class="row-label" for="f-' + key + '">' + esc(t('field.' + key)) + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</label>' +
    '<input class="ink" id="f-' + key + '" data-f="' + key + '" autocomplete="off" maxlength="' + (max || 80) + '" placeholder="' + esc(placeholder || '') + '" value="' + esc(getF(L, key)) + '" aria-describedby="m-' + key + ' w-' + key + '"></div>' +
    '<p class="msg err" id="m-' + key + '" hidden></p><p class="msg warn" id="w-' + key + '" hidden></p>';
}
function currencyRow() {
  return '<div class="row text" data-host="f:currency"><label class="row-label" for="f-currency">' + esc(t('field.currency')) + '<small>' + esc(t('field.currencySub')) + '</small></label>' +
    '<div class="combo"><input class="ink" id="f-currency" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="cur-list" autocomplete="off" spellcheck="false" value="' + esc(curLabel(L.currency)) + '" aria-describedby="m-currency">' +
    icon('i-chev-d', 'combo-i') + '<ul class="cur-list" id="cur-list" role="listbox" aria-label="' + esc(t('field.currency')) + '" hidden></ul></div></div>' +
    '<p class="msg err" id="m-currency" hidden></p>';
}
function weekendDaysRow() {
  return '<fieldset class="wdays" data-host="f:weekendDays"><legend>' + esc(t('field.weekendDays')) + '<small>' + esc(t('field.weekendDaysSub')) + '</small></legend><div class="wd-boxes">' +
    WEEK.map(d => '<label class="wd"><input type="checkbox" data-wd="' + d + '"' + (L.weekendDays.indexOf(d) >= 0 ? ' checked' : '') + '><span>' + esc(D.wd(d)) + '</span></label>').join('') +
    '</div></fieldset><p class="msg warn" id="w-weekendDays" hidden></p>';
}
function renderAccounts() {
  ui.invalid.clear();
  $('#accounts').innerHTML =
    '<p class="ink-key">' + tb('acct.inkKey') + '</p>' +
    '<section class="acct" aria-labelledby="h-covo"><h2 id="h-covo">' + esc(t('acct.covo')) + '</h2>' +
      textRow('covoName', '', t('ph.covoName'), 60) +
      textRow('covoDesc', t('field.covoDescSub'), t('ph.covoDesc'), 80) +
      currencyRow() +
      scalarRow('includedGuests', t('field.includedGuestsSub')) +
      scalarRow('maxGuests', t('field.maxGuestsSub')) +
    '</section>' +
    '<section class="acct" aria-labelledby="h-prezzi"><h2 id="h-prezzi">' + esc(t('acct.prices')) + '</h2>' +
      scalarRow('base', t('field.baseSub')) +
      scalarRow('weekend', '') +
      weekendDaysRow() +
      '<p class="plain">' + tb('acct.precedence') + '</p>' +
    '</section>' +
    '<section class="acct" aria-labelledby="h-periodi"><h2 id="h-periodi">' + esc(t('acct.periods')) + '</h2>' +
      '<p class="note">' + esc(t('acct.periodsNote')) + '</p><div id="periods"></div>' +
    '</section>' +
    '<section class="acct" aria-labelledby="h-soggiorno"><h2 id="h-soggiorno">' + esc(t('acct.stay')) + '</h2>' +
      scalarRow('minNights', t('field.minNightsSub')) +
      scalarRow('cleaning', t('field.cleaningSub')) +
      scalarRow('extraGuest', t('field.extraGuestSub')) +
      '<h3>' + esc(t('label.longStay')) + '</h3>' +
      '<p class="note">' + esc(t('acct.tiersNote')) + '</p><div id="tiers"></div>' +
    '</section>' +
    '<section class="acct" aria-labelledby="h-club"><h2 id="h-club">' + esc(t('acct.club')) + '</h2>' +
      '<p class="note">' + esc(t('acct.clubNote')) + '</p>' +
      textRow('clubName', t('field.clubNameSub'), t('ph.clubName'), 60) +
      scalarRow('clubPercent', t('field.clubPercentSub')) +
    '</section>' +
    '<section class="acct" aria-labelledby="h-rich"><h2 id="h-rich">' + esc(t('acct.requests')) + '</h2>' +
      '<p class="note">' + esc(t('acct.requestsNote')) + '</p><div id="requests"></div>' +
    '</section>' +
    '<section class="acct" aria-labelledby="h-pagamento"><h2 id="h-pagamento">' + esc(t('acct.payment')) + '</h2>' +
      scalarRow('rate', t('field.rateSub')) +
      '<p class="note">' + esc(t('acct.paymentNote')) + '</p>' +
    '</section>' +
    '<section class="acct" aria-labelledby="h-trasf"><h2 id="h-trasf">' + esc(t('acct.transfer')) + '</h2>' +
      '<p class="note">' + esc(t('acct.transferNote')) + '</p>' +
      '<div class="row text" data-host="f:password"><label class="row-label" for="f-password">' + esc(t('field.password')) + '<small>' + esc(t('field.passwordSub')) + '</small></label>' +
        '<div class="pw-line"><input class="ink" type="password" id="f-password" data-f="password" autocomplete="off" spellcheck="false" value="' + esc(L.password) + '" aria-describedby="m-password w-password">' +
        '<button type="button" class="btn-quiet" data-act="toggle-pw" aria-pressed="false" aria-controls="f-password">' + esc(t('pw.show')) + '</button></div></div>' +
      '<p class="msg err" id="m-password" hidden></p><p class="msg warn" id="w-password" hidden></p>' +
      '<div class="row" data-host="f:meetTime"><label class="row-label" for="f-meetTime">' + esc(t('field.meetTime')) + '<small id="meet-sub">' + esc(t('field.meetTimeSub', { time: D.time(L.meetTime) })) + '</small></label>' +
        '<span class="amt"><input class="ink" type="time" id="f-meetTime" data-f="meetTime" value="' + esc(L.meetTime) + '" aria-describedby="m-meetTime meet-sub"><span class="unit"></span></span></div>' +
      '<p class="msg err" id="m-meetTime" hidden></p>' +
    '</section>' +
    '<section class="acct" aria-labelledby="h-blocchi"><h2 id="h-blocchi">' + esc(t('acct.blocked')) + '</h2>' +
      '<p class="note">' + esc(t('acct.blockedNote')) + '</p><div id="blocks"></div>' +
    '</section>';
  renderPeriods(); renderTiers(); renderRequests(); renderBlocks();
  refreshWarnings();
  renderSave();
}
function refreshWarnings() {
  const W = (key, text) => { const el = $('#w-' + key); if (el && !ui.invalid.has('f:' + key)) setMsg(el, text, 'warn'); };
  W('weekend', L.weekend < L.base ? t('warn.weekendBelowBase', { amount: moneyShort(L.base) }) : '');
  W('weekendDays', L.weekendDays.length ? '' : t('warn.noWeekendDays'));
  const comb = combinedDiscount(L);
  let cw = '';
  if (L.club.percent > 30) cw = t('warn.clubOver30');
  else if (comb > 30) cw = t('warn.combined', { pct: pct(comb) });
  W('clubPercent', cw);
  const same = ST.covi.filter(c => c.id !== L.id && c.password.trim() === L.password.trim()).map(c => '«' + c.covoName + '»');
  W('password', same.length ? t('warn.samePassword', { names: listAnd(same) }) : '');
}

/* ---------- periodi ---------- */
function periodColor(p) { return PCOL[((p.color % PCOL.length) + PCOL.length) % PCOL.length]; }
function periodFields(prefix, v, isDraft) {
  const a = isDraft ? 'data-df' : 'data-pf';
  return '<div class="pl-name">' +
      '<label class="sr" for="' + prefix + '-name">' + esc(t('period.name')) + '</label>' +
      '<input class="ink" id="' + prefix + '-name" ' + a + '="name" autocomplete="off" maxlength="60" placeholder="' + esc(t('ph.periodName')) + '" value="' + esc(v.name) + '" aria-describedby="' + prefix + '-m-name">' +
      (isDraft ? '' : '<button type="button" class="icon-btn del" data-act="del-period" aria-label="' + esc(t('period.del', { name: v.name })) + '">' + icon('i-trash') + '</button>') +
    '</div>' +
    '<p class="msg err" id="' + prefix + '-m-name" data-for="name" hidden></p>' +
    '<div class="pl-dates">' +
      '<label>' + esc(t('range.fromLabel')) + '<input type="date" class="ink" ' + a + '="start" value="' + esc(v.start) + '" aria-describedby="' + prefix + '-m-dates"></label>' +
      '<label>' + esc(t('range.toLabel')) + '<input type="date" class="ink" ' + a + '="end" value="' + esc(v.end) + '" aria-describedby="' + prefix + '-m-dates"></label>' +
    '</div>' +
    '<p class="msg err" id="' + prefix + '-m-dates" data-for="dates" hidden></p><p class="msg warn" data-wfor="dates" hidden></p>' +
    '<div class="pl-price"><label for="' + prefix + '-price">' + esc(t('period.price')) + '</label>' +
      '<span class="amt"><input class="ink" id="' + prefix + '-price" ' + a + '="price" inputmode="decimal" autocomplete="off" placeholder="' + esc(t('ph.example', { v: fieldAmount(L.base + L.base / 2 - (L.base / 2) % pow10(curDigits(L.currency)) ) })) + '" value="' + esc(v.price) + '" aria-describedby="' + prefix + '-m-price"><span class="unit">' + esc(curSymbol(L.currency)) + '</span></span></div>' +
    '<p class="msg err" id="' + prefix + '-m-price" data-for="price" hidden></p><p class="msg warn" data-wfor="price" hidden></p>';
}
function periodMeta(p) { return t('meta.join', { a: tn('n.nights', nightsBetween(p.start, p.end) + 1), b: rangeText(p.start, p.end) }); }
function checkP(raw, selfId) { return checkPeriod(L, raw, selfId, decChar(), todayISO()); }
function renderPeriods() {
  const box = $('#periods');
  const list = L.periods.slice().sort((a, b) => (a.start < b.start ? -1 : 1));
  let html = '';
  if (list.length) {
    html += '<ul class="plates">' + list.map(p =>
      '<li class="plate" data-pid="' + esc(p.id) + '" style="--pc:' + periodColor(p) + '">' +
        periodFields('p-' + esc(p.id), { name: p.name, start: p.start, end: p.end, price: fieldAmount(p.price) }, false) +
        '<div class="pl-meta"><span data-meta>' + esc(periodMeta(p)) + '</span><button type="button" class="link" data-act="goto-period">' + esc(t('period.goto')) + '</button></div>' +
      '</li>').join('') + '</ul>';
  } else html += '<p class="empty">' + esc(t('period.empty')) + '</p>';
  const d = ui.drafts.period;
  if (d) {
    html += '<ul class="plates"><li class="plate draft" id="draft-period" style="--pc:#7F9DBD"><h3>' + esc(t('period.new')) + '</h3>' +
      periodFields('dp', d, true) +
      '<p class="note">' + esc(t('draft.note')) + '</p>' +
      '<div class="pl-actions"><button type="button" class="btn" data-act="save-period">' + icon('i-check') + esc(t('period.add')) + '</button>' +
      '<button type="button" class="btn-quiet" data-act="drop-period">' + esc(t('draft.cancel')) + '</button></div></li></ul>';
  } else html += '<button type="button" class="add" data-act="new-period">' + icon('i-plus') + esc(t('period.new')) + '</button>';
  box.innerHTML = html;
  for (const p of list) showChecks($('[data-pid="' + cssId(p.id) + '"]'), checkP({ name: p.name, start: p.start, end: p.end, price: fieldAmount(p.price) }, p.id));
  if (d && d.tried) showChecks($('#draft-period'), checkP(d, null));
}

/* ---------- scaglioni ---------- */
function tierMeta(x) { return t('tier.meta', { nights: tn('n.nights', x.minNights), gift: tn('n.nights', Math.round(x.minNights * x.percent) / 100) }); }
function tierFields(prefix, v, isDraft) {
  const a = isDraft ? 'data-dtf' : 'data-tf';
  return '<span>' + esc(t('tier.from')) + '</span>' +
    '<input class="ink" ' + a + '="minNights" inputmode="numeric" autocomplete="off" value="' + esc(v.minNights) + '" aria-label="' + esc(t('tier.nightsAria')) + '" aria-describedby="' + prefix + '-m">' +
    '<span>' + esc(t('tier.nightsUp')) + '</span><span></span><span class="minus">\u2212</span>' +
    '<input class="ink" ' + a + '="percent" inputmode="numeric" autocomplete="off" value="' + esc(v.percent) + '" aria-label="' + esc(t('tier.percentAria')) + '" aria-describedby="' + prefix + '-m">' +
    '<span>%</span>';
}
function renderTiers() {
  const box = $('#tiers');
  const list = L.discounts.slice().sort((a, b) => a.minNights - b.minNights);
  let html = '';
  if (list.length) {
    html += '<ul class="tiers">' + list.map(x =>
      '<li class="tier" data-tid="' + esc(x.id) + '">' + tierFields('t-' + esc(x.id), x, false) +
      '<button type="button" class="icon-btn sm del" data-act="del-tier" aria-label="' + esc(t('tier.del', { n: N(x.minNights) })) + '">' + icon('i-trash') + '</button>' +
      '<p class="msg err" id="t-' + esc(x.id) + '-m" data-for="any" hidden></p><p class="msg warn" data-wfor="any" hidden></p>' +
      '<p class="note tier-meta" data-meta>' + esc(tierMeta(x)) + '</p></li>').join('') + '</ul>';
  } else html += '<p class="empty">' + esc(t('tier.empty')) + '</p>';
  const d = ui.drafts.tier;
  if (d) {
    html += '<ul class="tiers"><li class="tier draft" id="draft-tier">' + tierFields('dt', d, true) + '<span></span>' +
      '<p class="msg err" id="dt-m" data-for="any" hidden></p><p class="msg warn" data-wfor="any" hidden></p>' +
      '<div class="pl-actions"><button type="button" class="btn" data-act="save-tier">' + icon('i-check') + esc(t('tier.add')) + '</button>' +
      '<button type="button" class="btn-quiet" data-act="drop-tier">' + esc(t('draft.cancel')) + '</button></div></li></ul>';
  } else html += '<button type="button" class="add" data-act="new-tier">' + icon('i-plus') + esc(t('tier.new')) + '</button>';
  box.innerHTML = html;
  for (const x of list) showChecks($('[data-tid="' + cssId(x.id) + '"]'), checkTier(L, x, x.id));
  if (d && d.tried) showChecks($('#draft-tier'), checkTier(L, d, null));
}

/* ---------- richieste speciali ---------- */
function requestFields(prefix, v, isDraft) {
  const a = isDraft ? 'data-drf' : 'data-rf';
  return '<label class="rq-l">' + esc(t('req.expr')) + '<small>' + esc(t('req.exprSub')) + '</small>' +
      '<input class="ink" ' + a + '="expressions" autocomplete="off" maxlength="200" placeholder="' + esc(t('ph.reqExpr')) + '" value="' + esc(v.expressions) + '" aria-describedby="' + prefix + '-m-expr"></label>' +
    '<p class="msg err" id="' + prefix + '-m-expr" data-for="expressions" hidden></p>' +
    '<label class="rq-l">' + esc(t('req.meaning')) +
      '<input class="ink" ' + a + '="meaning" autocomplete="off" maxlength="120" placeholder="' + esc(t('ph.reqMeaning')) + '" value="' + esc(v.meaning) + '" aria-describedby="' + prefix + '-m-meaning"></label>' +
    '<p class="msg err" id="' + prefix + '-m-meaning" data-for="meaning" hidden></p>' +
    '<div class="rq-price"><label for="' + prefix + '-price">' + esc(t('req.price')) + '</label>' +
      '<span class="amt"><input class="ink" id="' + prefix + '-price" ' + a + '="price" inputmode="decimal" autocomplete="off" value="' + esc(v.price) + '" aria-describedby="' + prefix + '-m-price"><span class="unit">' + esc(curSymbol(L.currency)) + '</span></span></div>' +
    '<p class="msg err" id="' + prefix + '-m-price" data-for="price" hidden></p>' +
    '<label class="check"><input type="checkbox" ' + a + '="clubFree"' + (v.clubFree ? ' checked' : '') + '><span>' + esc(t('req.clubFree')) + '</span></label>';
}
function readReq(host, attr) {
  const o = {};
  $$('[' + attr + ']', host).forEach(i => { o[i.getAttribute(attr)] = i.type === 'checkbox' ? i.checked : i.value; });
  return o;
}
function renderRequests() {
  const box = $('#requests');
  let html = '';
  if (L.requests.length) {
    html += '<ul class="reqs">' + L.requests.map(r =>
      '<li class="rq" data-rid="' + esc(r.id) + '">' +
        '<div class="rq-head"><span class="rq-tag">«' + esc(r.expressions[0]) + '»</span>' +
        '<button type="button" class="icon-btn sm del" data-act="del-req" aria-label="' + esc(t('req.del', { expr: r.expressions[0] })) + '">' + icon('i-trash') + '</button></div>' +
        requestFields('r-' + esc(r.id), { expressions: r.expressions.join(', '), meaning: r.meaning, price: fieldAmount(r.price), clubFree: r.clubFree }, false) +
      '</li>').join('') + '</ul>';
  } else html += '<p class="empty">' + esc(t('req.empty')) + '</p>';
  const d = ui.drafts.request;
  if (d) {
    html += '<ul class="reqs"><li class="rq draft" id="draft-req"><h3>' + esc(t('req.new')) + '</h3>' + requestFields('dr', d, true) +
      '<div class="pl-actions"><button type="button" class="btn" data-act="save-req">' + icon('i-check') + esc(t('req.add')) + '</button>' +
      '<button type="button" class="btn-quiet" data-act="drop-req">' + esc(t('draft.cancel')) + '</button></div></li></ul>';
  } else html += '<button type="button" class="add" data-act="new-req">' + icon('i-plus') + esc(t('req.new')) + '</button>';
  box.innerHTML = html;
  if (d && d.tried) showChecks($('#draft-req'), checkRequest(L, d, null, decChar()));
}

/* ---------- date bloccate ---------- */
function blockFields(prefix, v, isDraft) {
  const a = isDraft ? 'data-dbf' : 'data-bf';
  return '<div class="blk-dates">' +
      '<label>' + esc(t('range.fromLabel')) + '<input type="date" class="ink" ' + a + '="start" value="' + esc(v.start) + '" aria-describedby="' + prefix + '-m"></label>' +
      '<label>' + esc(t('range.toLabel')) + '<input type="date" class="ink" ' + a + '="end" value="' + esc(v.end) + '" aria-describedby="' + prefix + '-m"></label>' +
    '</div>' +
    '<p class="msg err" id="' + prefix + '-m" data-for="dates" hidden></p>' +
    '<div class="blk-note"><label class="sr" for="' + prefix + '-note">' + esc(t('block.note')) + '</label><input class="ink" id="' + prefix + '-note" ' + a + '="note" autocomplete="off" maxlength="80" placeholder="' + esc(t('ph.blockNote')) + '" value="' + esc(v.note) + '">' +
      (isDraft ? '' : '<button type="button" class="icon-btn del" data-act="del-block" aria-label="' + esc(t('block.del', { range: rangeText(v.start, v.end) })) + '">' + icon('i-trash') + '</button>') + '</div>';
}
function blockMeta(b) { return tn('block.meta', nightsBetween(b.start, b.end) + 1, { range: rangeText(b.start, b.end) }); }
function renderBlocks() {
  const box = $('#blocks');
  const list = L.blocked.slice().sort((a, b) => (a.start < b.start ? -1 : 1));
  let html = '';
  if (list.length) {
    html += '<ul class="blks">' + list.map(b =>
      '<li class="blk" data-bid="' + esc(b.id) + '">' + blockFields('b-' + esc(b.id), b, false) +
      '<div class="pl-meta"><span data-meta>' + esc(blockMeta(b)) + '</span></div></li>').join('') + '</ul>';
  } else html += '<p class="empty">' + esc(t('block.empty')) + '</p>';
  const d = ui.drafts.block;
  if (d) {
    html += '<ul class="blks"><li class="blk draft" id="draft-block"><h3>' + esc(t('block.new')) + '</h3>' + blockFields('db', d, true) +
      '<div class="pl-actions"><button type="button" class="btn" data-act="save-block">' + icon('i-check') + esc(t('block.add')) + '</button>' +
      '<button type="button" class="btn-quiet" data-act="drop-block">' + esc(t('draft.cancel')) + '</button></div></li></ul>';
  } else html += '<button type="button" class="add" data-act="new-block">' + icon('i-plus') + esc(t('block.new')) + '</button>';
  box.innerHTML = html;
  if (d && d.tried) showChecks($('#draft-block'), checkBlock(d));
}

// Errori e avvisi di un'entità accanto ai suoi campi.
function showChecks(host, res) {
  if (!host) return;
  const ANY = ['minNights', 'percent', 'dates'];
  $$('[data-for]', host).forEach(el => {
    const k = el.getAttribute('data-for');
    const e = k === 'any' ? ANY.map(x => res.errors[x]).find(Boolean) : res.errors[k];
    setMsg(el, msgText(e), 'err');
  });
  $$('[data-wfor]', host).forEach(el => {
    const k = el.getAttribute('data-wfor');
    const w = k === 'any' ? res.warnings.percent : res.warnings[k];
    setMsg(el, res.errors[k] ? '' : msgText(w), 'warn');
  });
  $$('input', host).forEach(inp => {
    const f = ['data-pf', 'data-df', 'data-tf', 'data-dtf', 'data-bf', 'data-dbf', 'data-rf', 'data-drf'].map(a => inp.getAttribute(a)).find(Boolean);
    if (!f || inp.type === 'checkbox') return;
    const grp = (f === 'start' || f === 'end') ? 'dates' : f;
    inp.setAttribute('aria-invalid', res.errors[grp] || res.errors[f] ? 'true' : 'false');
  });
}

/* ================= foglio del mese ================= */
function monthMarks(ym) {
  const marks = { periods: [], blocked: false, changed: false };
  const s = ym + '-01', e = ym + '-' + String(daysInMonth(ym)).padStart(2, '0');
  for (const p of L.periods.slice().sort((a, b) => (a.start < b.start ? -1 : 1))) if (p.start <= e && p.end >= s) marks.periods.push(p);
  marks.blocked = L.blocked.some(b => b.start <= e && b.end >= s);
  if (last) for (const k of last.changed.keys()) if (k >= s && k <= e) { marks.changed = true; break; }
  return marks;
}
function renderCalendar() {
  const ym = ui.month;
  const today = todayISO();
  const first = ym + '-01';
  const lead = (weekday(first) + 6) % 7; // lunedì per primo
  const nDays = daysInMonth(ym);
  let cells = '';
  for (let i = 0; i < lead; i++) cells += '<li class="pad" aria-hidden="true"></li>';
  for (let d = 1; d <= nDays; d++) {
    const iso = ym + '-' + String(d).padStart(2, '0');
    const info = nightInfo(L, iso);
    const ch = last ? last.changed.get(iso) : null;
    const cls = ['day', info.rule];
    if (info.blocked) cls.push('blocked');
    if (iso < today) cls.push('past');
    if (iso === today) cls.push('today');
    const tag = ruleName(info.rule, info.period);
    const price = info.blocked ? t('cal.blocked') : moneyShort(info.price);
    const style = info.rule === 'period' ? ' style="--pc:' + periodColor(info.period) + '"' : '';
    let was = '';
    if (ch) {
      if (ch.blocked !== info.blocked) was = ch.blocked ? t('cal.wasBlocked') : t('cal.wasFree');
      else if (ch.price !== info.price) was = t('cal.was', { v: moneyShort(ch.price) });
      else was = t('cal.was', { v: ruleName(ch.rule, ch.period) });
    }
    const aria = [D.long(iso), info.blocked ? t('cal.blocked') : moneyShort(info.price), tag];
    if (iso < today) aria.push(t('cal.past'));
    if (iso === today) aria.push(t('cal.today'));
    if (was) aria.push(was);
    cells += '<li><button type="button" class="' + cls.join(' ') + '" data-iso="' + iso + '" data-rule="' + esc(ruleKey(info)) + '"' + style +
      ' aria-pressed="' + (ui.selected === iso) + '" aria-label="' + esc(aria.join(', ') + '. ' + t('cal.enterHint')) + '">' +
      '<span class="dn" aria-hidden="true">' + N(d) + '</span>' +
      '<span class="pv" aria-hidden="true">' + esc(price) + '</span>' +
      (ch ? '<span class="was" aria-hidden="true">' + icon('i-tick') + esc(was) + '</span>' : '') +
      '<span class="tg" aria-hidden="true">' + esc(tag) + '</span></button></li>';
  }
  const trail = (7 - ((lead + nDays) % 7)) % 7;
  for (let i = 0; i < trail; i++) cells += '<li class="pad" aria-hidden="true"></li>';

  const allPeriods = L.periods.slice().sort((a, b) => (a.start < b.start ? -1 : 1));
  const wkText = L.weekendDays.length ? t('cal.weekendDays', { days: weekendDaysText(L.weekendDays) }) : t('cal.noWeekend');
  const lg = [
    '<li data-focus="base"><span class="sw" style="--sw-c:var(--base-c);--sw-t:var(--base-t)"></span><span><b>' + esc(t('rule.base')) + '</b> ' + esc(moneyShort(L.base)) + '</span></li>',
    '<li data-focus="weekend"><span class="sw" style="--sw-c:var(--wknd-c);--sw-t:var(--wknd-t)"></span><span><b>' + esc(t('rule.weekend')) + '</b> ' + esc(moneyShort(L.weekend)) + ' · ' + esc(wkText) + '</span></li>'
  ].concat(allPeriods.map(p => '<li data-focus="p:' + esc(p.id) + '"><span class="sw" style="--sw-c:' + periodColor(p) + ';--sw-t:color-mix(in srgb,' + periodColor(p) + ' 17%,var(--sheet))"></span><span><b>' + esc(p.name) + '</b> ' + esc(moneyShort(p.price)) + '</span></li>'));
  lg.push('<li data-focus="blocked"><span class="sw blocked"></span><span><b>' + esc(t('cal.blocked')) + '</b></span></li>');
  if (last && last.changed.size) lg.push('<li data-focus="changed"><span class="sw changed">' + icon('i-tick') + '</span><span>' + esc(t('cal.changedLegend')) + '</span></li>');

  // linguette: 18 mesi dal mese corrente; in modalità leggera non si disegnano (si disegna solo il mese visibile)
  const startYm = monthOf(today);
  let tabs = '';
  for (let k = 0; k < (lite.on ? 0 : 18); k++) {
    const m = addMonths(startYm, k);
    let marks = '', lbl = D.monthYear(m);
    if (!lite.on) {
      const mk = monthMarks(m);
      marks = mk.periods.slice(0, 3).map(p => '<i style="--mc:' + periodColor(p) + '"></i>').join('') + (mk.blocked ? '<i class="b"></i>' : '') + (mk.changed ? '<i class="c"></i>' : '');
      if (mk.periods.length) lbl += ', ' + t('cal.tabPeriods', { names: listAnd(mk.periods.map(p => p.name)) });
      if (mk.blocked) lbl += ', ' + t('cal.tabBlocked');
      if (mk.changed) lbl += ', ' + t('cal.tabChanged');
    }
    tabs += '<button type="button" class="itab" data-month="' + m + '"' + (m === ym ? ' aria-current="true"' : '') + ' aria-label="' + esc(lbl) + '">' +
      '<span class="m">' + esc(D.monAbbr(m)) + '</span><span class="y">' + esc(D.year(m)) + '</span><span class="mk">' + marks + '</span></button>';
  }
  $('#ledger').innerHTML =
    '<section class="sheet" aria-labelledby="month-title">' +
      '<div class="sheet-head"><h2 class="month-title" id="month-title">' + esc(D.monthYear(ym)) + '</h2>' +
        '<div class="month-nav">' +
          '<button type="button" class="icon-btn" data-act="prev-month" aria-label="' + esc(t('cal.prev', { m: D.monthYear(addMonths(ym, -1)) })) + '">' + icon('i-chev-l', 'flip') + '</button>' +
          (ym !== startYm ? '<button type="button" class="btn-quiet" data-act="this-month">' + esc(t('cal.thisMonth')) + '</button>' : '') +
          '<button type="button" class="icon-btn" data-act="next-month" aria-label="' + esc(t('cal.next', { m: D.monthYear(addMonths(ym, 1)) })) + '">' + icon('i-chev-r', 'flip') + '</button>' +
        '</div></div>' +
      '<ul class="legend" aria-label="' + esc(t('cal.legend')) + '">' + lg.join('') + '</ul>' +
      '<div class="wk" aria-hidden="true">' + WEEK.map(d => '<span>' + esc(D.wd(d)) + '</span>').join('') + '</div>' +
      '<ol class="days" aria-label="' + esc(t('cal.nightsOf', { m: D.monthYear(ym) })) + '">' + cells + '</ol>' +
      '<p class="cal-note">' + esc(t('cal.note')) + '</p>' +
      '<p class="cal-hint">' + esc(t('cal.hint')) + '</p>' +
    '</section>' +
    (lite.on ? '' : '<nav class="index-tabs" aria-label="' + esc(t('cal.goMonth')) + '">' + tabs + '</nav>');
}
function focusRule(key) {
  const days = $('.days');
  if (!days) return;
  if (!key) { days.classList.remove('focusing'); $$('.day.match', days).forEach(d => d.classList.remove('match')); return; }
  let any = false;
  $$('.day', days).forEach(d => {
    let m;
    if (key === 'blocked') m = d.classList.contains('blocked');
    else if (key === 'changed') m = !!d.querySelector('.was');
    else m = d.getAttribute('data-rule') === key;
    d.classList.toggle('match', m);
    if (m) any = true;
  });
  days.classList.toggle('focusing', any);
}

/* ================= simulazione ================= */
function renderToday() {
  const inp = $('#s-today');
  if (document.activeElement !== inp) inp.value = S.today;
  $('#s-today-hint').textContent = S.today ? t('sim.todaySet') : t('sim.todayEmpty', { date: D.dmy(todayISO()) });
  $('#s-today-clear').hidden = !S.today;
  $('[data-act="today-arrival"]').disabled = !okDay(S.arrive);
}
function renderSimForm() {
  $('#s-arr').value = S.arrive;
  $('#s-dep').value = S.depart;
  const g = $('#s-g');
  if (document.activeElement !== g) g.value = String(S.guests);
  $('#s-club').checked = S.club;
  $('#s-club-label').textContent = t('sim.club', { name: L.club.name });
  const r = $('#s-req');
  if (document.activeElement !== r) r.value = S.text;
  setMsg($('#s-arr-err'), '', 'err'); setMsg($('#s-dep-err'), '', 'err'); setMsg($('#s-g-err'), '', 'err');
  $('#s-arr').removeAttribute('aria-invalid'); $('#s-dep').removeAttribute('aria-invalid'); $('#s-g').removeAttribute('aria-invalid');
  renderGuestsBounds();
  renderReqOut();
  renderToday();
}
function renderGuestsBounds() {
  const v = parseWhole($('#s-g').value, 1);
  $('[data-act="g-dec"]').disabled = !v.ok || v.value <= 1;
  $('[data-act="g-inc"]').disabled = !v.ok || v.value >= L.maxGuests;
  $('#s-g-max').textContent = t('sim.guestsRange', { max: N(L.maxGuests) });
}
function readSim() {
  const a = $('#s-arr').value, d = $('#s-dep').value;
  const aOk = okDay(a), dOk = okDay(d);
  setMsg($('#s-arr-err'), aOk ? '' : t('sim.errArrive'), 'err');
  $('#s-arr').setAttribute('aria-invalid', String(!aOk));
  let depMsg = '';
  if (!dOk) depMsg = t('sim.errDepart');
  else if (aOk && d <= a) depMsg = t('sim.errOrder');
  setMsg($('#s-dep-err'), depMsg, 'err');
  $('#s-dep').setAttribute('aria-invalid', String(!!depMsg));
  S.arrive = a; S.depart = d;
  return aOk && !depMsg;
}
function readGuests(commitValue) {
  const inp = $('#s-g');
  const r = parseWhole(inp.value, 1);
  let msg = '';
  if (!r.ok) msg = r.err.k === 'err.whole.min' ? t('sim.errGuestsMin') : msgText(r.err);
  else if (r.value > L.maxGuests && r.value !== S.guests) msg = t('sim.errGuestsMax', { max: N(L.maxGuests) });
  setMsg($('#s-g-err'), msg, 'err');
  inp.setAttribute('aria-invalid', String(!!msg));
  if (!msg && commitValue) S.guests = r.value;
  renderGuestsBounds();
  return !msg;
}
function renderReqOut() {
  const box = $('#s-req-out');
  const text = S.text;
  if (!text.trim()) {
    box.innerHTML = L.requests.length
      ? '<p class="note">' + esc(t('sim.reqKnown', { list: listUnit(L.requests.map(r => '«' + r.expressions[0] + '»')) })) + '</p>'
      : '<p class="note">' + esc(t('sim.reqNoList')) + '</p>';
    return;
  }
  const rec = recognize(L, text);
  let html = '', pos = 0;
  for (const s of rec.spans) { html += esc(text.slice(pos, s.start)) + '<mark>' + esc(text.slice(s.start, s.end)) + '</mark>'; pos = s.end; }
  html += esc(text.slice(pos));
  let note = '';
  if (!rec.lines.length) note = t('sim.reqNone');
  else if (rec.hasRest) note = t('sim.reqRest');
  box.innerHTML = '<p class="echo" dir="auto">' + html + '</p>' + (note ? '<p class="req-note">' + icon('i-alert') + '<span>' + esc(note) + '</span></p>' : '');
}
function reasonText(r) {
  if (r.code === 'min') return t('reason.min', { min: tn('n.nights', r.min), n: N(r.n) });
  if (r.code === 'guests') return t('reason.guests', { guests: N(r.guests), max: N(r.max) });
  const parts = r.nights.map(x => D.dayShort(x.iso) + (x.blocks[0] && x.blocks[0].note ? ' (' + x.blocks[0].note + ')' : ''));
  return tn('reason.blocked', r.nights.length, { list: listUnit(parts) });
}
function renderStatement() {
  const box = $('#statement');
  const okDates = okDay(S.arrive) && okDay(S.depart) && S.depart > S.arrive;
  const nEl = $('#s-nights');
  renderToday();
  if (!okDates) {
    nEl.textContent = '';
    box.innerHTML = '<h2 class="stmt-title">' + esc(t('bill.title')) + '</h2><p class="sim-empty">' + esc(t('bill.noDates')) + '</p>';
    $('#pay-card').innerHTML = '<h3 id="pay-h">' + esc(t('guest.pay')) + '</h3><p class="choose">' + esc(t('guest.chooseDates')) + '</p>';
    $('#tr-card').innerHTML = '<h3 id="tr-h">' + esc(t('guest.transfer')) + '</h3><p class="choose">' + esc(t('guest.chooseDates')) + '</p>';
    return;
  }
  const q = quote(L, S.arrive, S.depart, S.guests, { club: S.club, text: S.text });
  nEl.textContent = '= ' + tn('n.nights', q.n);
  const rows = [];
  for (const g of q.groups) {
    const c = g.rule === 'period' ? periodColor(g.period) : (g.rule === 'weekend' ? 'var(--wknd-c)' : 'var(--base-c)');
    const tint = g.rule === 'period' ? 'color-mix(in srgb,' + c + ' 17%,var(--sheet))' : (g.rule === 'weekend' ? 'var(--wknd-t)' : 'var(--base-t)');
    rows.push('<tr><td><span class="voce"><span class="sw" style="--sw-c:' + c + ';--sw-t:' + tint + '"></span><span>' + esc(tn('bill.nights', g.nights.length, { rule: ruleName(g.rule, g.period) })) + ' <span class="dates">(' + esc(nightRuns(g.nights)) + ')</span></span></span></td>' +
      '<td class="unitp">× ' + esc(moneyShort(g.price)) + '</td><td class="num">' + esc(money(g.total)) + '</td></tr>');
  }
  if (q.discount > 0) rows.push('<tr><td>' + esc(t('bill.longStay', { label: t('label.longStay'), pct: pct(q.tier.percent) })) + ' <span class="dates">(' + esc(tn('n.nights', q.n)) + ')</span></td><td class="unitp"></td><td class="num neg">' + esc(money(-q.discount)) + '</td></tr>');
  if (q.clubDiscount > 0) rows.push('<tr><td>' + esc(t('bill.club', { label: t('label.club'), name: L.club.name, pct: pct(q.clubPercent) })) + '</td><td class="unitp"></td><td class="num neg">' + esc(money(-q.clubDiscount)) + '</td></tr>');
  if (q.supplement > 0) rows.push('<tr><td>' + esc(tn('bill.supplement', q.extra, { label: t('label.supplement'), inc: N(L.includedGuests), nights: tn('n.nights', q.n) })) + '</td><td class="unitp">× ' + esc(moneyShort(L.extraGuest)) + '</td><td class="num">' + esc(money(q.supplement)) + '</td></tr>');
  for (const l of q.requestLines) {
    rows.push('<tr class="req-row"><td><span class="rq-tag">«' + esc(l.expr) + '»</span>: ' + esc(l.req.meaning) + (l.free ? ' <span class="dates">' + esc(t('bill.reqFree')) + '</span>' : '') + '</td>' +
      '<td class="unitp">' + (l.free ? '<s>' + esc(money(l.price)) + '</s><span class="sr"> ' + esc(t('bill.struck')) + '</span>' : '') + '</td><td class="num">' + esc(money(l.charged)) + '</td></tr>');
  }
  if (q.cleaning > 0) rows.push('<tr><td>' + esc(t('label.cleaning')) + '</td><td class="unitp"></td><td class="num">' + esc(money(q.cleaning)) + '</td></tr>');

  let banner = '';
  if (!q.bookable) banner = '<div class="banner" role="alert"><strong>' + icon('i-alert') + esc(t('bill.notBookable')) + '</strong><ul>' + q.reasons.map(r => '<li>' + esc(reasonText(r)) + '</li>').join('') + '</ul></div>';
  const sub = [t('sim.span', { from: D.dayShortY(S.arrive), to: D.dayShortY(S.depart) }), tn('n.nights', q.n), tn('n.guests', S.guests)];
  if (S.club) sub.push(t('bill.subClub', { name: L.club.name }));
  const stamp = q.bookable ? '' : '<span class="stamp">' + esc(t('bill.indicative')) + '</span>';
  const rate = t('bill.rate', { rate: money(L.rate) });
  box.innerHTML =
    '<h2 class="stmt-title">' + esc(t('bill.title')) + stamp + '</h2>' +
    '<p class="stmt-sub">' + esc(sub.join(' · ')) + '</p>' + banner +
    '<table class="bill"><caption class="sr">' + esc(t('bill.caption')) + '</caption><thead><tr><th scope="col">' + esc(t('bill.item')) + '</th><th scope="col" class="unitp">' + esc(t('bill.price')) + '</th><th scope="col" class="num">' + esc(t('bill.amount')) + '</th></tr></thead>' +
    '<tbody>' + rows.join('') + '</tbody>' +
    '<tfoot><tr class="total"><th scope="row">' + esc(t('bill.total')) + '</th><td class="unitp"></td><td class="num"><span>' + esc(money(q.total)) + '</span></td></tr>' +
    '<tr class="coin-row"><th scope="row">' + esc(t('bill.coinRow')) + '</th><td class="unitp">' + esc(rate) + '</td><td class="num">' + esc(coinText(q.coin)) + '</td></tr></tfoot></table>' +
    '<p class="pay-note">' + esc(coinHow(q)) + '</p>' +
    '<p class="sim-foot">' + esc(t('bill.foot')) + '</p>';
  renderGuest(q);
}
function coinHow(q) {
  const num = q.total * 100;
  if (num % L.rate === 0) return t('bill.coinExact', { total: money(q.total), rate: money(L.rate), coin: coinText(q.coin) });
  const n4 = q.total * 10000, q4 = (n4 - n4 % L.rate) / L.rate;
  const approx = N(q4 / 10000, { minimumFractionDigits: 4, maximumFractionDigits: 4 }) + '…';
  const worth = q.coin * L.rate, worthMinor = (worth - worth % 100) / 100; // per difetto all'unità minima: resta ≥ totale
  return t('bill.coinUp', { total: money(q.total), rate: money(L.rate), approx, coin: coinText(q.coin), worth: money(worthMinor) });
}
function renderGuest(q) {
  const stamp = q.bookable ? '' : '<span class="stamp">' + esc(t('bill.indicative')) + '</span>';
  $('#pay-card').innerHTML =
    '<h3 id="pay-h">' + esc(t('guest.pay')) + stamp + '</h3>' +
    '<p class="cc">' + esc(coinText(q.coin)) + '</p>' +
    '<p class="eq">' + esc(t('guest.payEq', { total: money(q.total), rate: money(L.rate) })) + '</p>' +
    '<p class="sim-note">' + icon('i-info') + '<span>' + esc(t('guest.paySim')) + '</span></p>';
  const today = S.today || todayISO();
  const arr = D.dmy(S.arrive), time = D.time(L.meetTime);
  const tc = transferCase(q.bookable, S.arrive, today);
  let body;
  if (tc === 'none') body = '<p class="tr-state">' + icon('i-x') + '<span>' + esc(t('tr.none')) + '</span></p>';
  else if (tc === 'before') body = '<p class="tr-state">' + icon('i-clock') + '<span>' + esc(t('tr.before', { date: arr })) + '</span></p>';
  else if (tc === 'day') body = '<div class="slip"><p class="meet">' + esc(t('tr.meetLabel')) + ' <b>' + esc(t('tr.meetAt', { date: arr, time })) + '</b> · ' + esc(t('tr.pwLabel')) + ' <span class="pw" dir="auto">«' + esc(L.password) + '»</span></p>' +
    '<p class="slip-note">' + esc(t('tr.dayNote')) + '</p></div>';
  else body = '<p class="tr-state">' + icon('i-lock') + '<span>' + esc(t('tr.after', { date: arr, time })) + '</span></p>';
  $('#tr-card').innerHTML = '<h3 id="tr-h">' + esc(t('guest.transfer')) + '</h3>' +
    '<p class="ref">' + esc(t(S.today ? 'tr.refTest' : 'tr.refReal', { date: D.dmy(today) })) + '</p>' + body;
}

/* ================= viste ================= */
function setView(v) {
  ui.view = v;
  const isL = v === 'listino';
  $('#view-listino').hidden = !isL;
  $('#view-simula').hidden = isL;
  $('#tab-listino').setAttribute('aria-selected', String(isL));
  $('#tab-simula').setAttribute('aria-selected', String(!isL));
  if (!isL) { renderSimForm(); if (!(okDay(S.arrive) && okDay(S.depart) && S.depart > S.arrive)) readSim(); renderStatement(); }
  renderBar();
  const want = isL ? '#listino' : '#simula';
  if (location.hash.split('?')[0] !== want) { try { window.history.replaceState(null, '', want); } catch (e) { /* file:// */ } }
}
function goMonth(ym) { ui.month = ym; renderCalendar(); }
function renderAll() {
  applyStatic();
  renderHead();
  renderLite();
  renderAccounts();
  renderCalendar();
  renderBar();
  if (ui.view === 'simula') { renderSimForm(); renderStatement(); }
}
function afterCommit() {
  renderHead();
  refreshWarnings();
  for (const p of L.periods) { const el = $('[data-pid="' + cssId(p.id) + '"] [data-meta]'); if (el) el.textContent = periodMeta(p); }
  for (const x of L.discounts) { const el = $('[data-tid="' + cssId(x.id) + '"] [data-meta]'); if (el) el.textContent = tierMeta(x); }
  for (const b of L.blocked) { const el = $('[data-bid="' + cssId(b.id) + '"] [data-meta]'); if (el) el.textContent = blockMeta(b); }
  renderCalendar();
  renderBar();
  flashSave();
}

/* ================= campi semplici ================= */
function checkScalar(key, rawV) {
  const k = SCALAR[key].kind;
  const v = String(rawV);
  if (k === 'text') return { ok: true, value: v.trim() };
  if (k === 'name') {
    const s = v.trim();
    if (!s) return { ok: false, msg: t('err.name.empty') };
    const other = ST.covi.find(c => c.id !== L.id && sameName(c.covoName, s));
    if (other) return { ok: false, msg: t('err.name.dup', { name: other.covoName }) };
    return { ok: true, value: s };
  }
  if (k === 'clubname') { const s = v.trim(); return s ? { ok: true, value: s } : { ok: false, msg: t('err.club.noName') }; }
  if (k === 'secret') {
    const s = v.trim();
    if (!s) return { ok: false, msg: t('err.password.empty') };
    const n = graphemes(s);
    if (n > 60) return { ok: false, msg: t('err.password.long', { n: N(n) }) };
    return { ok: true, value: s };
  }
  if (k === 'time') return okTime(v.slice(0, 5)) ? { ok: true, value: v.slice(0, 5) } : { ok: false, msg: t('err.time.empty') };
  if (isMoney(k)) { const r = parseAmount(v, curDigits(L.currency), k === 'money0', decChar()); return r.ok ? r : { ok: false, msg: msgText(r.err) }; }
  if (k === 'percent0') { const r = parsePercent(v, 0); return r.ok ? r : { ok: false, msg: msgText(r.err) }; }
  const r = parseWhole(v, 1);
  if (!r.ok) return { ok: false, msg: msgText(r.err) };
  if (key === 'includedGuests' && r.value > L.maxGuests) return { ok: false, msg: t('err.guests.incOverMax', { max: N(L.maxGuests) }) };
  if (key === 'maxGuests' && r.value < L.includedGuests) return { ok: false, msg: t('err.guests.maxUnderInc', { inc: N(L.includedGuests) }) };
  return r;
}
function fmtScalar(key, v) {
  const k = SCALAR[key].kind;
  if (isMoney(k)) return moneyShort(v);
  if (k === 'percent0') return pct(v);
  if (k === 'time') return D.time(v);
  if (k === 'text' || k === 'name' || k === 'clubname') return '«' + v + '»';
  return N(v);
}
function onScalar(inp, isCommit) {
  const key = inp.getAttribute('data-f');
  const res = checkScalar(key, inp.value);
  const m = $('#m-' + key);
  if (!res.ok) {
    ui.invalid.add('f:' + key);
    inp.setAttribute('aria-invalid', 'true');
    setMsg(m, res.msg, 'err');
    setMsg($('#w-' + key), '', 'warn');
    renderSave();
    return;
  }
  ui.invalid.delete('f:' + key);
  inp.setAttribute('aria-invalid', 'false');
  setMsg(m, '', 'err');
  renderSave();
  if (!isCommit) return;
  const old = getF(L, key);
  if (old === res.value) { normalizeScalar(inp, key); refreshWarnings(); return; }
  const kind = SCALAR[key].type;
  const label = key === 'password' ? t('chg.password') : t('chg.scalar', { field: t('field.' + key), from: fmtScalar(key, old), to: fmtScalar(key, res.value) });
  commit(d => setF(d, key, res.value), label, kind);
  normalizeScalar(inp, key);
  if (key === 'base') renderPeriods();
  if (key === 'meetTime') { const s = $('#meet-sub'); if (s) s.textContent = t('field.meetTimeSub', { time: D.time(L.meetTime) }); }
}
function normalizeScalar(inp, key) { inp.value = SCALAR[key].kind === 'secret' || SCALAR[key].kind === 'time' ? getF(L, key) : fieldValue(key); }
function onWeekendDay(inp) {
  const d = +inp.getAttribute('data-wd');
  const days = new Set(L.weekendDays);
  if (inp.checked) days.add(d); else days.delete(d);
  const next = Array.from(days).sort((a, b) => a - b);
  commit(x => { x.weekendDays = next; }, t('chg.weekendDays', { days: next.length ? weekendDaysText(next) : t('cal.noWeekend') }), 'nights');
}

/* ================= periodi, scaglioni, richieste, blocchi ================= */
function readFields(host, attr) { const o = {}; $$('[' + attr + ']', host).forEach(i => { o[i.getAttribute(attr)] = i.value; }); return o; }
function onPeriodEdit(inp, isCommit) {
  const host = inp.closest('[data-pid]');
  const id = host.getAttribute('data-pid');
  const res = checkP(readFields(host, 'data-pf'), id);
  showChecks(host, res);
  if (!res.ok) { ui.invalid.add('p:' + id); renderSave(); return; }
  ui.invalid.delete('p:' + id); renderSave();
  if (!isCommit) return;
  const old = L.periods.find(p => p.id === id);
  if (!old) return;
  const v = res.value;
  const bits = [];
  if (v.name !== old.name) bits.push(t('chg.periodRename', { to: v.name }));
  if (v.start !== old.start || v.end !== old.end) bits.push(t('chg.periodDates', { range: rangeText(v.start, v.end) }));
  if (v.price !== old.price) bits.push(t('chg.periodPrice', { from: moneyShort(old.price), to: moneyShort(v.price) }));
  const onlyName = bits.length === 1 && v.name !== old.name;
  const done = commit(d => { const p = d.periods.find(x => x.id === id); p.name = v.name; p.start = v.start; p.end = v.end; p.price = v.price; },
    t('chg.period', { name: old.name, what: listUnit(bits) }), onlyName ? 'text' : 'nights');
  if (done) {
    const pr = $('[data-pf="price"]', host); if (pr && document.activeElement !== pr) pr.value = fieldAmount(v.price);
    if (v.start !== old.start || v.end !== old.end) goMonth(monthOf(v.start));
  }
}
function onTierEdit(inp, isCommit) {
  const host = inp.closest('[data-tid]');
  const id = host.getAttribute('data-tid');
  const res = checkTier(L, readFields(host, 'data-tf'), id);
  showChecks(host, res);
  if (!res.ok) { ui.invalid.add('t:' + id); renderSave(); return; }
  ui.invalid.delete('t:' + id); renderSave();
  if (!isCommit) return;
  const old = L.discounts.find(x => x.id === id);
  if (!old) return;
  const v = res.value;
  commit(d => { const x = d.discounts.find(y => y.id === id); x.minNights = v.minNights; x.percent = v.percent; },
    t('chg.tier', { from: t('tier.short', { n: N(old.minNights), pct: pct(old.percent) }), to: t('tier.short', { n: N(v.minNights), pct: pct(v.percent) }) }), 'stay');
  refreshWarnings();
}
function onRequestEdit(inp, isCommit) {
  const host = inp.closest('[data-rid]');
  const id = host.getAttribute('data-rid');
  const res = checkRequest(L, readReq(host, 'data-rf'), id, decChar());
  showChecks(host, res);
  if (!res.ok) { ui.invalid.add('r:' + id); renderSave(); return; }
  ui.invalid.delete('r:' + id); renderSave();
  if (!isCommit) return;
  const v = res.value;
  const done = commit(d => { const r = d.requests.find(x => x.id === id); r.expressions = v.expressions; r.meaning = v.meaning; r.price = v.price; r.clubFree = v.clubFree; },
    t('chg.req', { expr: v.expressions[0] }), 'stay');
  if (done) {
    const tag = $('.rq-tag', host); if (tag) tag.textContent = '«' + v.expressions[0] + '»';
    const pr = $('[data-rf="price"]', host); if (pr && document.activeElement !== pr) pr.value = fieldAmount(v.price);
  }
}
function onBlockEdit(inp, isCommit) {
  const host = inp.closest('[data-bid]');
  const id = host.getAttribute('data-bid');
  const res = checkBlock(readFields(host, 'data-bf'));
  showChecks(host, res);
  if (!res.ok) { ui.invalid.add('b:' + id); renderSave(); return; }
  ui.invalid.delete('b:' + id); renderSave();
  if (!isCommit) return;
  const old = L.blocked.find(b => b.id === id);
  if (!old) return;
  const v = res.value;
  const onlyNote = v.start === old.start && v.end === old.end;
  commit(d => { const b = d.blocked.find(x => x.id === id); b.start = v.start; b.end = v.end; b.note = v.note; },
    onlyNote ? t('chg.blockNote', { note: v.note }) : t('chg.block', { range: rangeText(v.start, v.end) }), onlyNote ? 'text' : 'nights');
}
function onDraftEdit(inp) {
  const kinds = { 'data-df': 'period', 'data-dtf': 'tier', 'data-dbf': 'block', 'data-drf': 'request' };
  const attr = Object.keys(kinds).find(a => inp.hasAttribute(a));
  const kind = kinds[attr];
  const d = ui.drafts[kind];
  if (!d) return;
  d[inp.getAttribute(attr)] = inp.type === 'checkbox' ? inp.checked : inp.value;
  if (!d.tried) return;
  const host = inp.closest('.draft');
  showChecks(host, kind === 'period' ? checkP(d, null) : kind === 'tier' ? checkTier(L, d, null) : kind === 'block' ? checkBlock(d) : checkRequest(L, d, null, decChar()));
}
function nextColor() {
  const used = new Set(L.periods.map(p => p.color % PCOL.length));
  for (let i = 0; i < PCOL.length; i++) if (!used.has(i)) return i;
  return L.periods.length % PCOL.length;
}
function openPeriodDraft(start, end) {
  const prev = ui.drafts.period;
  ui.drafts.period = { name: prev ? prev.name : '', start: start || '', end: end || '', price: prev ? prev.price : '', tried: false };
  renderPeriods();
  const host = $('#draft-period');
  if (start) { const res = checkP(ui.drafts.period, null); if (res.errors.dates) showChecks(host, { errors: { dates: res.errors.dates }, warnings: {} }); }
  host.scrollIntoView({ block: 'center', behavior: smooth() });
  $('[data-df="name"]', host).focus({ preventScroll: true });
}
function failDraft(host) { const bad = $('[aria-invalid="true"]', host); if (bad) bad.focus(); }
function savePeriodDraft() {
  const d = ui.drafts.period; d.tried = true;
  const res = checkP(d, null), host = $('#draft-period');
  showChecks(host, res);
  if (!res.ok) return failDraft(host);
  const v = res.value;
  const p = { id: uid('p'), name: v.name, start: v.start, end: v.end, price: v.price, color: nextColor() };
  ui.drafts.period = null; ui.selected = null;
  commit(x => { x.periods.push(p); }, t('chg.newPeriod', { name: p.name, range: rangeText(p.start, p.end), price: moneyShort(p.price) }), 'nights');
  renderPeriods();
  goMonth(monthOf(p.start));
  const el = $('[data-pid="' + cssId(p.id) + '"]'); if (el) { el.scrollIntoView({ block: 'nearest' }); $('[data-pf="name"]', el).focus({ preventScroll: true }); }
}
function saveTierDraft() {
  const d = ui.drafts.tier; d.tried = true;
  const res = checkTier(L, d, null), host = $('#draft-tier');
  showChecks(host, res);
  if (!res.ok) return failDraft(host);
  const x = { id: uid('t'), minNights: res.value.minNights, percent: res.value.percent };
  ui.drafts.tier = null;
  commit(c => { c.discounts.push(x); c.discounts.sort((a, b) => a.minNights - b.minNights); }, t('chg.newTier', { tier: t('tier.short', { n: N(x.minNights), pct: pct(x.percent) }) }), 'stay');
  renderTiers(); refreshWarnings();
  const add = $('[data-act="new-tier"]'); if (add) add.focus();
}
function saveRequestDraft() {
  const d = ui.drafts.request; d.tried = true;
  const res = checkRequest(L, d, null, decChar()), host = $('#draft-req');
  showChecks(host, res);
  if (!res.ok) return failDraft(host);
  const v = res.value;
  const r = { id: uid('r'), expressions: v.expressions, meaning: v.meaning, price: v.price, clubFree: v.clubFree };
  ui.drafts.request = null;
  commit(c => { c.requests.push(r); }, t('chg.newReq', { expr: r.expressions[0] }), 'stay');
  renderRequests();
  const add = $('[data-act="new-req"]'); if (add) add.focus();
}
function saveBlockDraft() {
  const d = ui.drafts.block; d.tried = true;
  const res = checkBlock(d), host = $('#draft-block');
  showChecks(host, res);
  if (!res.ok) return failDraft(host);
  const b = { id: uid('b'), start: res.value.start, end: res.value.end, note: res.value.note };
  ui.drafts.block = null;
  commit(x => { x.blocked.push(b); }, t('chg.newBlock', { range: rangeText(b.start, b.end) }), 'nights');
  renderBlocks();
  goMonth(monthOf(b.start));
  const add = $('[data-act="new-block"]'); if (add) add.focus();
}

/* ================= covi ================= */
function resetCovoUi() {
  last = null;
  ui.drafts = { period: null, tier: null, block: null, request: null };
  ui.selected = null;
  ui.invalid.clear();
}
function selectCovo(id) {
  if (id === L.id) return;
  ST.selected = id;
  L = selectedCovo();
  resetCovoUi();
  persist();
  renderAll();
  if (ui.view === 'simula') { readGuests(false); renderStatement(); }
}
function copyName(name) {
  const base = t('covo.copyOf', { name });
  if (!ST.covi.some(c => sameName(c.covoName, base))) return base;
  for (let i = 2; ; i++) { const n = t('covo.copyOfN', { name, n: i }); if (!ST.covi.some(c => sameName(c.covoName, n))) return n; }
}
function newCovo() {
  const c = clone(L);
  c.id = uid('covo');
  c.covoName = copyName(L.covoName);
  ST.covi.push(c);
  ST.selected = c.id;
  L = c;
  resetCovoUi();
  persist();
  renderAll();
  toast(t('toast.newCovo', { name: c.covoName }));
  const f = $('#f-covoName'); if (f && ui.view === 'listino') f.focus();
}
async function askDeleteCovo() {
  if (ST.covi.length === 1) return;
  const name = L.covoName;
  const yes = await confirmBox({ title: t('dlg.delTitle', { name }), text: t('dlg.delText', { name }), no: t('dlg.delNo'), yes: t('dlg.delYes') });
  if (!yes) return;
  const id = L.id;
  ST.covi = ST.covi.filter(c => c.id !== id);
  undoBy.delete(id);
  ST.selected = ST.covi[0].id;
  L = selectedCovo();
  resetCovoUi();
  persist();
  renderAll();
  toast(t('toast.delCovo', { name, now: L.covoName }));
}

/* ---------- valuta: menu con ricerca per codice o per nome ---------- */
const combo = { items: [], active: -1 };
function curMatches(q) {
  const s = cleanExpr(q);
  const all = Array.from(CURRENCIES.keys());
  if (!s || s === cleanExpr(curLabel(L.currency))) return all.sort((a, b) => curName(a).localeCompare(curName(b), LANG));
  const hit = all.filter(c => c.toLowerCase().indexOf(s) === 0 || cleanExpr(curName(c)).indexOf(s) >= 0 || cleanExpr(curLabel(c)).indexOf(s) >= 0);
  return hit.sort((a, b) => {
    const ca = a.toLowerCase().indexOf(s) === 0 ? 0 : 1, cb = b.toLowerCase().indexOf(s) === 0 ? 0 : 1;
    return ca - cb || curName(a).localeCompare(curName(b), LANG);
  });
}
function openCombo(q) {
  const inp = $('#f-currency'), ul = $('#cur-list');
  combo.items = curMatches(q);
  combo.active = combo.items.indexOf(L.currency);
  if (combo.active < 0) combo.active = combo.items.length ? 0 : -1;
  ul.innerHTML = combo.items.length
    ? combo.items.map((c, i) => '<li role="option" id="cur-opt-' + c + '" data-cur="' + c + '" aria-selected="' + (i === combo.active) + '"><b>' + c + '</b> ' + esc(curName(c)) + ' <span>' + esc(curSymbol(c)) + '</span></li>').join('')
    : '<li class="none" role="option" aria-disabled="true">' + esc(t('cur.none')) + '</li>';
  ul.hidden = false;
  inp.setAttribute('aria-expanded', 'true');
  moveCombo(0);
}
function moveCombo(step) {
  if (!combo.items.length) return;
  combo.active = Math.max(0, Math.min(combo.items.length - 1, combo.active + step));
  $$('#cur-list [data-cur]').forEach((li, i) => li.setAttribute('aria-selected', String(i === combo.active)));
  const li = $('#cur-opt-' + combo.items[combo.active]);
  $('#f-currency').setAttribute('aria-activedescendant', li ? li.id : '');
  if (li) li.scrollIntoView({ block: 'nearest' });
}
function closeCombo(restore) {
  const ul = $('#cur-list'), inp = $('#f-currency');
  if (!ul) return;
  ul.hidden = true;
  inp.setAttribute('aria-expanded', 'false');
  inp.removeAttribute('aria-activedescendant');
  if (restore) inp.value = curLabel(L.currency);
}
async function pickCurrency(code) {
  closeCombo(true);
  if (!code || code === L.currency) return;
  const m = $('#m-currency');
  const r = currencyChange(L, code);
  if (!r.ok) {
    const names = r.zero.map(z => (z.f === 'period' ? t('cur.zeroPeriod', { name: z.name }) : t('field.' + z.f)));
    setMsg(m, t('err.currency.zero', { cur: code, list: listAnd(names) }), 'err');
    return;
  }
  setMsg(m, '', 'err');
  const yes = await confirmBox({
    title: t('dlg.curTitle', { from: L.currency, to: code }),
    text: t('dlg.curText', { a: moneyShort(L.base), b: moneyShort(r.next.base, code) }),
    no: t('dlg.curNo'), yes: t('dlg.curYes', { cur: code })
  });
  if (!yes) { $('#f-currency').focus(); return; }
  const from = L.currency;
  commit(d => { Object.assign(d, clone(r.next)); }, t('chg.currency', { from, to: code }), 'nights');
  renderAccounts();
  if (ui.view === 'simula') renderStatement();
  const f = $('#f-currency'); if (f) f.focus();
}

/* ================= ripristino ================= */
function doReset() {
  try { localStorage.removeItem(STORE_KEY); localStorage.removeItem(OLD_KEY); } catch (e) { /* niente */ }
  const lang = ST.lang;
  ST = freshStore();
  ST.lang = lang;                      // «Ripristina dati di prova» non cambia la lingua
  L = selectedCovo();
  S = clone(SEED_SIM);
  S.guests = Math.min(SEED_SIM.guests, L.maxGuests);
  undoBy.clear();
  resetCovoUi();
  ui.month = monthOf(todayISO());
  persist();
  renderAll();
  flashSave();
  toast(t('toast.reset'));
}

/* ================= lingua ================= */
function setLang(l) {
  if (!I18N[l] || l === LANG) return;
  LANG = l; ST.lang = l;
  FC.clear();
  last = null;                         // le etichette dell'ultima modifica erano nella lingua precedente
  persist();
  renderAll();
  if (ui.view === 'simula') renderStatement();
  const p = $('#lang-pick'); if (p) p.focus();
}

/* ================= modalità leggera ================= */
function liteAuto() { if (lite.manual || lite.on) return; lite.on = true; renderLite(); renderCalendar(); }
function liteSet(on) { lite.manual = true; lite.on = on; renderLite(); renderCalendar(); }
function checkConnection() {
  const c = navigator.connection;
  if (!c) return;
  if (c.saveData || c.effectiveType === '2g' || c.effectiveType === 'slow-2g' || (typeof c.rtt === 'number' && c.rtt >= 600)) liteAuto();
}
function checkLoadTime() {
  const nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
  if (nav && nav.loadEventEnd > 3000) liteAuto();
}
function startLiteDetection() {
  checkConnection();
  if (navigator.connection && navigator.connection.addEventListener) navigator.connection.addEventListener('change', checkConnection);
  if (navigator.onLine === false) liteAuto();
  window.addEventListener('offline', liteAuto);
  if (document.readyState === 'complete') setTimeout(checkLoadTime, 0);
  else window.addEventListener('load', () => setTimeout(checkLoadTime, 0));
}

/* ================= eventi ================= */
document.addEventListener('click', e => {
  const tEl = e.target.closest('[data-act], [data-view], .day, .itab, .plate, [data-cur]');
  if (!tEl) return;
  if (tEl.hasAttribute('data-cur')) return; // gestito al mousedown
  if (tEl.hasAttribute('data-view')) { setView(tEl.getAttribute('data-view')); return; }
  if (tEl.classList.contains('day')) {
    const iso = tEl.getAttribute('data-iso');
    ui.selected = iso;
    renderCalendar();
    openPeriodDraft(iso, iso);
    return;
  }
  if (tEl.classList.contains('itab')) { goMonth(tEl.getAttribute('data-month')); const b = $('.itab[aria-current="true"]'); if (b) b.focus(); return; }
  const act = tEl.getAttribute('data-act');
  if (!act && tEl.classList.contains('plate')) {
    if (tEl.classList.contains('draft')) return;
    const p = L.periods.find(x => x.id === tEl.getAttribute('data-pid'));
    if (p && monthOf(p.start) !== ui.month) goMonth(monthOf(p.start));
    return;
  }
  switch (act) {
    case 'ask-reset':
      confirmBox({ title: t('dlg.resetTitle'), text: t('dlg.resetText'), no: t('dlg.resetNo'), yes: t('dlg.resetYes') }).then(y => { if (y) doReset(); });
      break;
    case 'dlg-no': closeDlg(false); break;
    case 'dlg-yes': closeDlg(true); break;
    case 'new-covo': newCovo(); break;
    case 'ask-del-covo': askDeleteCovo(); break;
    case 'lite-toggle': liteSet(!lite.on); break;
    case 'lite-off': liteSet(false); $('#lite-toggle').focus(); break;
    case 'prev-month': goMonth(addMonths(ui.month, -1)); $('[data-act="prev-month"]').focus(); break;
    case 'next-month': goMonth(addMonths(ui.month, 1)); $('[data-act="next-month"]').focus(); break;
    case 'this-month': goMonth(monthOf(todayISO())); $('[data-act="next-month"]').focus(); break;
    case 'goto-period': {
      const p = L.periods.find(x => x.id === tEl.closest('[data-pid]').getAttribute('data-pid'));
      if (p) { goMonth(monthOf(p.start)); focusRule('p:' + p.id); setTimeout(() => focusRule(null), 1400); }
      break;
    }
    case 'new-period': openPeriodDraft('', ''); break;
    case 'save-period': savePeriodDraft(); break;
    case 'drop-period': ui.drafts.period = null; ui.selected = null; renderPeriods(); renderCalendar(); $('[data-act="new-period"]').focus(); break;
    case 'del-period': {
      const id = tEl.closest('[data-pid]').getAttribute('data-pid');
      const p = L.periods.find(x => x.id === id);
      ui.invalid.delete('p:' + id);
      commit(x => { x.periods = x.periods.filter(y => y.id !== id); }, t('chg.delPeriod', { name: p.name }), 'nights');
      renderPeriods();
      const add = $('[data-act="new-period"]'); if (add) add.focus();
      break;
    }
    case 'new-tier': ui.drafts.tier = { minNights: '', percent: '' }; renderTiers(); $('[data-dtf="minNights"]').focus(); break;
    case 'save-tier': saveTierDraft(); break;
    case 'drop-tier': ui.drafts.tier = null; renderTiers(); $('[data-act="new-tier"]').focus(); break;
    case 'del-tier': {
      const id = tEl.closest('[data-tid]').getAttribute('data-tid');
      const o = L.discounts.find(x => x.id === id);
      ui.invalid.delete('t:' + id);
      commit(x => { x.discounts = x.discounts.filter(y => y.id !== id); }, t('chg.delTier', { tier: t('tier.short', { n: N(o.minNights), pct: pct(o.percent) }) }), 'stay');
      renderTiers(); refreshWarnings();
      const add = $('[data-act="new-tier"]'); if (add) add.focus();
      break;
    }
    case 'new-req': ui.drafts.request = { expressions: '', meaning: '', price: fieldAmount(0), clubFree: false }; renderRequests(); $('[data-drf="expressions"]').focus(); break;
    case 'save-req': saveRequestDraft(); break;
    case 'drop-req': ui.drafts.request = null; renderRequests(); $('[data-act="new-req"]').focus(); break;
    case 'del-req': {
      const id = tEl.closest('[data-rid]').getAttribute('data-rid');
      const r = L.requests.find(x => x.id === id);
      ui.invalid.delete('r:' + id);
      commit(x => { x.requests = x.requests.filter(y => y.id !== id); }, t('chg.delReq', { expr: r.expressions[0] }), 'stay');
      renderRequests();
      const add = $('[data-act="new-req"]'); if (add) add.focus();
      break;
    }
    case 'new-block': ui.drafts.block = { start: '', end: '', note: '' }; renderBlocks(); $('[data-dbf="start"]').focus(); break;
    case 'save-block': saveBlockDraft(); break;
    case 'drop-block': ui.drafts.block = null; renderBlocks(); $('[data-act="new-block"]').focus(); break;
    case 'del-block': {
      const id = tEl.closest('[data-bid]').getAttribute('data-bid');
      const b = L.blocked.find(x => x.id === id);
      ui.invalid.delete('b:' + id);
      commit(x => { x.blocked = x.blocked.filter(y => y.id !== id); }, t('chg.delBlock', { range: rangeText(b.start, b.end) }), 'nights');
      renderBlocks();
      const add = $('[data-act="new-block"]'); if (add) add.focus();
      break;
    }
    case 'undo': undo(); break;
    case 'dismiss-bar': last = null; renderBar(); renderCalendar(); break;
    case 'show-change': if (last && last.first) { goMonth(monthOf(last.first)); focusRule('changed'); setTimeout(() => focusRule(null), 1600); } break;
    case 'go-sim': setView('simula'); break;
    case 'toggle-pw': {
      const i = $('#f-password'); const show = i.type === 'password';
      i.type = show ? 'text' : 'password'; tEl.textContent = t(show ? 'pw.hide' : 'pw.show'); tEl.setAttribute('aria-pressed', String(show));
      break;
    }
    case 'today-arrival': if (okDay(S.arrive)) { S.today = S.arrive; $('#s-today').value = S.today; renderStatement(); } break;
    case 'today-clear': S.today = ''; $('#s-today').value = ''; renderStatement(); $('#s-today').focus(); break;
    case 'g-dec': if (S.guests > 1) { S.guests -= 1; $('#s-g').value = String(S.guests); readGuests(false); renderStatement(); } break;
    case 'g-inc': if (S.guests < L.maxGuests) { S.guests += 1; $('#s-g').value = String(S.guests); readGuests(false); renderStatement(); } break;
  }
});
document.addEventListener('mousedown', e => {
  const li = e.target.closest && e.target.closest('#cur-list [data-cur]');
  if (li) { e.preventDefault(); pickCurrency(li.getAttribute('data-cur')); }
});
document.addEventListener('input', e => {
  const inp = e.target;
  if (inp.id === 's-req') { S.text = inp.value; renderReqOut(); renderStatement(); return; }
  if (!(inp instanceof HTMLInputElement)) return;
  if (inp.id === 'f-currency') { openCombo(inp.value); return; }
  if (inp.type === 'checkbox') return;
  if (inp.hasAttribute('data-f')) onScalar(inp, false);
  else if (inp.hasAttribute('data-pf')) onPeriodEdit(inp, false);
  else if (inp.hasAttribute('data-tf')) onTierEdit(inp, false);
  else if (inp.hasAttribute('data-rf')) onRequestEdit(inp, false);
  else if (inp.hasAttribute('data-bf')) onBlockEdit(inp, false);
  else if (inp.hasAttribute('data-df') || inp.hasAttribute('data-dtf') || inp.hasAttribute('data-dbf') || inp.hasAttribute('data-drf')) onDraftEdit(inp);
  else if (inp.id === 's-arr' || inp.id === 's-dep') { readSim(); renderStatement(); }
  else if (inp.id === 's-g') { readGuests(true); renderStatement(); }
  else if (inp.id === 's-today') { S.today = okDay(inp.value) ? inp.value : ''; renderStatement(); }
});
document.addEventListener('change', e => {
  const inp = e.target;
  if (inp.id === 'covo-pick') { selectCovo(inp.value); return; }
  if (inp.id === 'lang-pick') { setLang(inp.value); return; }
  if (!(inp instanceof HTMLInputElement)) return;
  if (inp.id === 'f-currency') return;
  if (inp.hasAttribute('data-wd')) { onWeekendDay(inp); return; }
  if (inp.id === 's-club') { S.club = inp.checked; renderStatement(); return; }
  if (inp.hasAttribute('data-f')) onScalar(inp, true);
  else if (inp.hasAttribute('data-pf')) onPeriodEdit(inp, true);
  else if (inp.hasAttribute('data-tf')) onTierEdit(inp, true);
  else if (inp.hasAttribute('data-rf')) onRequestEdit(inp, true);
  else if (inp.hasAttribute('data-bf')) onBlockEdit(inp, true);
  else if (inp.type === 'checkbox' && inp.hasAttribute('data-drf')) onDraftEdit(inp);
  else if (inp.id === 's-arr' || inp.id === 's-dep') { readSim(); renderStatement(); }
  else if (inp.id === 's-g') { readGuests(true); renderStatement(); }
  else if (inp.id === 's-today') { S.today = okDay(inp.value) ? inp.value : ''; renderStatement(); }
});
document.addEventListener('focusin', e => {
  if (e.target.id === 'f-currency') { e.target.select(); openCombo(''); }
});
document.addEventListener('focusout', e => {
  if (e.target.id === 's-today') renderToday();
  if (e.target.id === 'f-currency') closeCombo(true);
});
document.addEventListener('keydown', e => {
  const tg = e.target;
  if (tg.id === 'f-currency') {
    if (e.key === 'ArrowDown') { e.preventDefault(); if ($('#cur-list').hidden) openCombo(tg.value); else moveCombo(1); return; }
    if (e.key === 'ArrowUp') { e.preventDefault(); moveCombo(-1); return; }
    if (e.key === 'Enter') { e.preventDefault(); if (!$('#cur-list').hidden && combo.active >= 0) pickCurrency(combo.items[combo.active]); return; }
    if (e.key === 'Escape') { e.preventDefault(); closeCombo(true); return; }
    return;
  }
  if (e.key === 'Enter' && tg instanceof HTMLInputElement && tg.type !== 'checkbox') {
    if (tg.closest('#sim-form')) { e.preventDefault(); tg.dispatchEvent(new Event('change', { bubbles: true })); return; }
    const draft = tg.closest('.draft');
    if (draft) { e.preventDefault(); const b = $('.btn', draft); if (b) b.click(); return; }
    if (tg.matches('[data-f],[data-pf],[data-tf],[data-bf],[data-rf]')) { e.preventDefault(); tg.dispatchEvent(new Event('change', { bubbles: true })); return; }
  }
  if (e.key === 'Escape' && tg instanceof HTMLElement) {
    const draft = tg.closest('.draft');
    if (draft) { const b = $('.btn-quiet', draft); if (b) b.click(); }
  }
  // frecce tra le notti: in arabo il calendario è specchiato, quindi destra e sinistra si scambiano
  if (tg instanceof HTMLElement && tg.classList.contains('day') && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
    e.preventDefault();
    const rtl = document.documentElement.dir === 'rtl';
    const step = { ArrowLeft: rtl ? 1 : -1, ArrowRight: rtl ? -1 : 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    const next = addDays(tg.getAttribute('data-iso'), step);
    if (monthOf(next) !== ui.month) goMonth(monthOf(next));
    const b = $('.day[data-iso="' + next + '"]'); if (b) b.focus();
  }
});
document.addEventListener('mouseover', e => {
  const li = e.target.closest && e.target.closest('.legend li[data-focus]');
  const plate = e.target.closest && e.target.closest('.plate[data-pid]');
  if (li) focusRule(li.getAttribute('data-focus'));
  else if (plate) focusRule('p:' + plate.getAttribute('data-pid'));
});
document.addEventListener('mouseout', e => {
  const from = e.target.closest && (e.target.closest('.legend li[data-focus]') || e.target.closest('.plate[data-pid]'));
  const to = e.relatedTarget && e.relatedTarget.closest ? (e.relatedTarget.closest('.legend li[data-focus]') || e.relatedTarget.closest('.plate[data-pid]')) : null;
  if (from && from !== to) focusRule(null);
});
window.addEventListener('hashchange', () => {
  const [v, qs] = location.hash.replace('#', '').split('?');
  const mm = /(?:^|&)mese=(\d{4}-\d{2})/.exec(qs || '');
  if (mm) goMonth(mm[1]);
  if (v === 'simula' || v === 'listino') setView(v);
});
window.addEventListener('storage', e => {
  if (e.key !== STORE_KEY) return;
  const r = load();
  if (r === 'loaded' || r === 'empty') {
    if (r === 'empty') ST = freshStore();
    L = selectedCovo(); undoBy.clear(); resetCovoUi();
    if (ST.lang && ST.lang !== LANG) { LANG = ST.lang; FC.clear(); }
    renderAll();
    toast(t('toast.otherTab'));
  }
});

/* ================= avvio ================= */
(function init() {
  const r = load();
  if (r === 'corrupt') { ST = freshStore(); persist(); }
  else if (r === 'empty' || r === 'migrated') persist();
  LANG = pickLang(ST.lang);
  L = selectedCovo();
  S.guests = Math.min(SEED_SIM.guests, L.maxGuests);
  const [v, qs] = location.hash.replace('#', '').split('?');
  const mm = /(?:^|&)mese=(\d{4}-\d{2})/.exec(qs || '');
  if (mm) ui.month = mm[1];
  $('#dlg').addEventListener('cancel', e => { e.preventDefault(); closeDlg(false); });
  startLiteDetection();
  renderAll();
  setView(v === 'simula' ? 'simula' : 'listino');
  if (r === 'corrupt') toast(t('toast.corrupt'));
  if (r === 'migrated') toast(t('toast.migrated'));
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => { /* senza service worker l'app funziona lo stesso, ma non senza rete */ });
})();

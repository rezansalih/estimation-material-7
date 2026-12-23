#!/usr/bin/env node
// v105 language fixer: re-author Sorani (ks) as genuine Sorani (not Bahdini-with-tweaks),
// fix ku (Bahdini) rule violations + broken error strings, fix ar code omissions.
// Runs once; validates placeholders/numbers; writes src/app.src.js.
'use strict';
const fs = require('fs');
const path = require('path');
const SRC = path.join(__dirname, '..', 'src', 'app.src.js');

const KS = {
  // --- A1: ژمیر family (real Sorani) replacing bogus ئەژمار/هەژمار ---
  workspaceHistory: 'ژمیرکردنەکانی دوایی',
  mobileGuide: 'بەشەکان لە سەرەوە بۆ خوارەوە پڕ بکە، پاشان لەسەر «ژمیر بکە» کلیک بکە.',
  calcHistory: 'مێژووی ژمیرکردنەکان',
  noHistory: 'هیچ مێژوویەکی ژمیرکردن نییە',
  reviewStep: 'پێداچوونەوە و ژمیرکردن',
  calculateBtn: 'ژمیر بکە',
  concreteTitle: 'ژمیرکەری کۆنکریت',
  blocksTitle: 'ژمیرکەری بلۆکی چیمەنتۆ',
  calcMode: 'ژمیرکردن بەپێی',
  bricksTitle: 'ژمیرکەری خشت',
  steelTitle: 'ژمیرکەری شیش',
  intro3Body: '«ژمیر بکە» دابگرە. ژمارە گەورەکە ئەوەی پێویستە؛ «ئەوەی دەیکڕیت» لیستی کڕینەکەتە. پاشەکەوتی بکە، چاپی بکە یان هاوبەشی بکە.',
  quoteNoItems: 'سەرەتا ژمیر بکە، پاشان پوختەکە بکەرەوە.',
  docCalc: 'ئەم ژمیرکردنە',
  earthworkTitle: 'ژمیرکەری کاری زەوی',
  calculationDetails: 'وردەکارییەکانی ژمیرکردن',
  includeMortar: 'بەکارهێنانی ئەستووری مۆرتەر لە ژمیرکردندا',
  includeMortarBricks: 'بەکارهێنانی ئەستووری مۆرتەر لە ژمیرکردندا',
  includeStirrups: 'لەخۆگرتنی ژمیرکردنی ئەتاری',
  grandTotalEmpty: 'هیچ ژمیرکردنێک لەم دانیشتنەیەدا نییە — سەرەتا لە هەر ئامرازێکدا ژمیر بکە.',
  pricesHint: 'لێرە نرخەکانت بنووسە — هەموو ژمیرکەرەکان خانە نرخەکان بە هەمان بەها بە شێوەی خۆکار پڕ دەکەنەوە.',
  calculatorsNav: 'ژمیرکەرەکان',
  homeScreenLabel: 'ژمیرکەرێک هەڵبژێرە',
  activeToolMeta: 'ژمیرکەرێک لە خوارەوە هەڵبژێرە',
  appTitle: 'ژمیرکەری کەرەستەی بیناسازی',
  // --- A2: زەواڵ (waste) replacing Bahdini بەفیڕۆچوون ---
  defaultWastageLabel: 'زەواڵی بنەڕەت',
  wastageLabel: 'ڕێژەی گشتیی زەواڵ (%)',
  homeTip: 'ئەنجامەکان تەنها خەمڵاندنن. پێش دەستپێکردن ڕێژەی زەواڵ لە ڕێکخستنەکانی پڕۆژە دیاری بکە.',
  schedNote: 'لیستی برینە بۆ یەک ئەندام ({n} ئەندام لە کۆدا) — درێژی ساف پێش زەواڵ. لیستی داواکردن زەواڵی تێدایە.',
  withWastage: 'بە زەواڵ',
  wasteWord: 'زەواڵ',
  trailCementBeforeWaste: 'چیمەنتۆی پێویست پێش زەواڵ',
  trailCementWasteAllowance: 'هامشی زەواڵی چیمەنتۆ',
  trailMaterialLine: '{name}: {a} {u} پێش زەواڵ + {b} {u} هامش = {c} {u} داواکراو',
  trailBeforeWaste: 'پێش زەواڵ',
  trailNetToBatch: '{a} م³ ساف → {b} م³ بۆ تێکەڵکردن (زەواڵ {c} م³)',
  trailWasteWord: 'زەواڵ',
  errWastage: 'ڕێژەی زەواڵ دەبێت لە نێوان ٠ و ٥٠ بێت.',
  brcOverlap: 'جێگیری هاوبەشکردن و زەواڵ (%)',
  hintOverlap: 'تۆڕی زیاتر بۆ هاوبەشکردن و زەواڵی برین. ١٠٪ ئاسایییە.',
  // --- A3: مۆرتەر (mortar) replacing گیراوە/مۆرتار ---
  mortarMixRatio: 'ڕێژەی تێکەڵەی مۆرتەر (چیمەنتۆ:خۆڵ)',
  mortarThickness: 'ئەستووری مۆرتەر (سم)',
  hintMortar: 'ئەستووری هێلی مۆرتەر نێوان بلۆک/خشتەکان.',
  hintDryFactor: 'مۆرتەری وشک کەم دەبێت کاتێئاو زیاد دەکرێت. 1.33 ئاسایییە.',
  hintMixRatio: 'چەند خۆڵ و چەو لەگەڵ هەر کیسەی چیمەنتۆ. 1:6 بۆ مۆرتەر ئاسایییە.',
  glueMortar: 'مۆرتەری چیمەنتی (دەستڕایگە)',
  mortarVolume: 'قەبارەی مۆرتەر',
  tableHeaderMortarCement: 'چیمەنتۆی مۆرتەر',
  tableHeaderMortarSand: 'خۆڵی مۆرتەر',
  homeBricksDesc: 'دیواری خشت لەگەڵ مۆرتەر و کونەکان',
  // --- A4: خۆڵ (sand) replacing لم (inconsistent/unclear) ---
  mixRatio: 'چیمەنتۆ : خۆڵ : چەو، بەپێی قەبارەی سست',
  sand: 'خۆڵ',
  sandCost: 'تێچووی خۆڵ',
  grandTotalHint: 'چیمەنتۆ، خۆڵ، چەو، شیش، بلۆک، خشت و قاڵب هەر ئامرازێک لەم دانیشتنەیەدا کۆدەکاتەوە.',
  tableHeaderSand: 'خۆڵ',
  priceSand: 'خۆڵ (بۆ هەر م³)',
  customRatioPlaceholder: 'ڕێژەی دڵخواز: چیمەنتۆ:خۆڵ:چەو',
  // --- A5: ئاسایییە (is common) replacing broken باوەڕییە ---
  hintCover: 'کۆنکریت نێوان شیش و ڕووی دەرەوەوە — شیشەکە دەپارێزێت. 40 مم ئاسایییە.',
  hintStirrupDiameter: 'ئەستووری ئەتارییەکە. Ø8 ئاسایییە.',
  hintSwell: 'خاکی کندراو گەورەتر دەبێت. 25–30% ئاسایییە.',
  hintCementDensity: 'کێشی م³ چیمەنتۆی سست. 1440 کگم/م³ ئاسایییە.',
  // --- A6: وشک (dry) consistency + سست (loose) ---
  trailDryVolume: 'قەبارەی وشک',
  trailDryFactorNote: 'فاکتەری قەبارەی وشک؛ تەنها خەمڵاندنە',
  // --- A7: کیسە (one bag) / کیسک (bags) per user rule ---
  bagsWord: 'کیسک',
  cementBags: 'کیسکەکانی چیمەنتۆ',
  trailBagsOrdered: '{n} × {kg} کگ کیسک = {w} کگ داواکراو',
  glueBag: 'قەبارەی کیسەی چەسپ (کگم)',
  glueCost: 'نرخی هەر کیسەی چەسپ',
  // --- A8: broken text / typos / quality ---
  hintEndExt: 'ئەوەی شیشە تا چەند دەگاتە پاگردەکان. 0.3 م ئاسایییە.',
  trailSteelNote: 'خەمڵاندنی نزیکەیی بۆ ئەندامێکی هەڵبژێردراو؛ خشتەی دیزاینی سێمان نییە. جێگیری سێمان، قاوەکان، لەکردن، ناوچە زیادەکان، ئەندامە دووبارەکان و برینی شیشەکانی ستۆک لەخۆ نەگیراون.',
  trailAssumption: 'ڕێژەی هەڵبژێردراو دیزاینی بەهێزی دڵنیاکراو نییە و تێکەڵەیەکی ڕەسمی نییە؛ ئاو و زیادەکارییەکان لەخۆ نەگیراون.',
  trailAssumptionNominal: 'ڕێژە خەمڵێنراوەکان بەهێزی دڵنیا ناکەن.',
  trailMixRatioWord: 'ڕێژەی تێکەڵەی ناودار',
  installApp: 'ئەپ دامەزرێنە',
  priceBrc: 'تۆڕی سیمی BRC (بۆ هەر پارچە)',
  cumulativeTotal: 'کۆی گشتی کۆکراوە',
  updateToast: 'وەشانێکی نوێ ئامادەیە',
  workspaceStatusLabel: 'دۆخی شوێنی کار',
  hintStairGoing: 'درێژیی ئاسوی پلەکان، لە ڕووییەک پاگردەوە بۆ ئەوی تر.',
  stairEndExt: 'زیادکراوی بۆ پاگردەکان (هڕ لەواریەک، م)',
  hintCrankDepth: 'قورسیی تەختە کەمتر لە پووشین. هڕ هەلکەوتنەکە 0.42 × D بۆ شیشە زیاد دەکات.',
  soilExport: 'زیادکراوی بۆ دەرهینان',
  errSwellRange: 'ڕێژەی ئاوسانی خاک دەبێت لە نێوان ٠ و ١٠٠ بێت.',
  errShrinkRange: 'ڕێژەی کەمبوونی پپراکتیککردن دەبێت لە نێوان ٠ و ٥٠ بێت.',
  errEarthworkTruck: 'تکایە ئەوەی یەک بارھەڵگر دەگرێت بە م³ بنووسە (ژمارەیەکی سووپ).',
  errNumElements: 'ژمارەی ئەندامەکان دەبێت ژمارەیەکی سووپ بێت.',
  errExchangeRate: 'تکایە نرخێکی دروست و سووپ بۆ گۆڕینەوە بنووسە.',
  errLapSplice: 'تکایە نرخی دروست و سووپ بۆ ڕێکخستنەکانی تێهەڵکێش بنووسە.',
  errStirrups: 'تکایە هەموو خانەکانی ئەتاری بە ژمارەی دروست و سووپ پڕبکەرەوە.',
  errRequiredFields: 'تکایە هەموو خانە پێویستەکان بە ژمارەی دروست و سووپ پڕبکەرەوە.',
  shareBtn: 'هاوبەشکردن / کۆپی',
  selectOption: 'ئەندامێک هەڵبژێرە…',
  // keep genuinely shared words as-is; list for the pin allowlist lives in the test.
};

const KU = {
  // bag rule: هەر کیسە (one bag) for per-bag prices
  priceCementBag: 'چیمەنتۆ (بۆ هەر کیسە)',
  priceGlue: 'چەسپ (بۆ هەر کیسە)',
  pcsPerM2: 'دانە/م²',
  // رێژە spelling consistency (ڕەژە → رێژە)
  mixModeNominal: 'رێژەیا ناونراو',
  mixModeCustom: 'رێژەیا ناونراوی تایبەت',
  trailMixRatioWord: 'رێژەیا خەمڵاندنێ',
  trailAssumption: 'پێشگرتن: ڕێژەیێن هەلبژێرییەکێ نییە دیزاینێ ستوورییا ئێمانەتپێبوو یان چارەسەرێ تێکەلیا ڕەسمی؛ ئاڤ و زیادکراوان ل دەرەوەیین.',
  trailAssumptionNominal: 'پێشگرتن: ڕێژەیێن خەمڵاندنێ ستوورییا ئێمانەتپێبوو نییە.',
  // "Order" = buying, not selling
  intro3Title: 'کڕین',
  intro3Body: '«هەژمار بکە» دابخە. ژمارە گەورەئەوەی پێویستە؛ «ئەو چی دڤێت بکڕیت» لیستا کڕینە. پاشەکەوت بکە، چاپ بکە یان هاوبەش بکە.',
  // broken error words → سوپ (positive) / proper forms
  errNumElements: 'ژمارا ئەندامان پێدڤیە ژمارەیەکا سوپ بیت.',
  errExchangeRate: 'هیڤییە نرخەکێ دروست و سوپ بۆ گوهۆڕینێ بنڤیسە.',
  errLapSplice: 'هیڤییە بهایێن دروست و سوپ بۆ رێکخستنێن لێکدانێ بنڤیسە.',
  errStirrups: 'هیڤییە هەمی خانەیێن ئێترییان ب ژمارەیێن دروست و سوپ تژی بکە.',
  errRequiredFields: 'هیڤییە هەمی خانەیێن پێدڤی ب ژمارەیێن دروست و سوپ تژی بکە.',
  errEarthworkTruck: 'هیڤییە ئەوەی یێک ترومبێل دگرت ب م³ بنڤیسە (ژمارەیەکی سوپ).',
  errSwellRange: 'ڕێژەیا ئاوسانا ئاخێ پێدڤیە دناڤبەرا ٠ و ١٠٠ دا بیت.',
  errShrinkRange: 'ڕێژەیا کەمبوونا پپراکتیککرنێ پێدڤیە دناڤبەرا ٠ و ٥٠ دا بیت.',
  shareBtn: 'هاوبەشکری / کۆپی',
  priceBrc: 'تۆری سیمی BRC (بۆ هەر پارچە)',
};

const AR = {
  hintGlue: 'غراء الطبقة الرقيقة لبلوكات الثرمستون والأوتوكلاف AAC، بسماكة 2–3 مم. حوالي 4 كجم لكل م² من الجدار.',
  priceBrc: 'سيم مش BRC (لكل قطعة)',
};

// ---------- apply ----------
let src = fs.readFileSync(SRC, 'utf8');
const anchor = src.indexOf('const translations = {');
if (anchor < 0) throw new Error('translations anchor not found');
function blockRange(lang, nextLang) {
  const head = '\n                ' + lang + ': {';
  const s = src.indexOf(head, anchor);
  if (s < 0) throw new Error('block ' + lang + ' not found');
  const e = nextLang ? src.indexOf('\n                ' + nextLang + ': {', s + 1) : src.indexOf('\n            };', s + 1);
  if (e < 0) throw new Error('block end for ' + lang + ' not found');
  return [s, e];
}
const ranges = {
  en: blockRange('en', 'ku'),
  ku: blockRange('ku', 'ks'),
  ks: blockRange('ks', 'ar'),
  ar: blockRange('ar', null),
};
// sanity: blocks in order
if (!(ranges.en[0] < ranges.ku[0] && ranges.ku[0] < ranges.ks[0] && ranges.ks[0] < ranges.ar[0])) throw new Error('block order broken');

function replaceKey(lang, key, value) {
  const [s, e] = ranges[lang];
  const seg = src.slice(s, e);
  const re = new RegExp('(\\b' + key + '\\s*:\\s*)("(?:[^"\\\\]|\\\\.)*"|\'(?:[^\'\\\\]|\\\\.)*\')');
  const m = seg.match(re);
  if (!m) throw new Error(lang + '.' + key + ' not found in block');
  const newVal = JSON.stringify(value);
  const seg2 = seg.replace(re, '$1' + newVal.replace(/\$/g, '$$$$'));
  src = src.slice(0, s) + seg2 + src.slice(e);
  // ranges shift by delta; recompute lazily by full re-scan is safest:
}
// Because replacements change offsets, recompute ranges before each batch entry.
function applyMap(lang, map) {
  for (const [key, value] of Object.entries(map)) {
    // recompute the block range fresh each time
    const [s, e] = blockRange(lang, lang === 'en' ? 'ku' : lang === 'ku' ? 'ks' : lang === 'ks' ? 'ar' : null);
    const seg = src.slice(s, e);
    const re = new RegExp('(\\b' + key + '\\s*:\\s*)("(?:[^"\\\\]|\\\\.)*"|\'(?:[^\'\\\\]|\\\\.)*\')');
    const m = seg.match(re);
    if (!m) throw new Error(lang + '.' + key + ' not found');
    const oldCount = (seg.match(new RegExp('\\b' + key + '\\s*:', 'g')) || []).length;
    if (oldCount !== 1) throw new Error(lang + '.' + key + ' appears ' + oldCount + ' times');
    const seg2 = seg.replace(re, (_x, p1) => p1 + JSON.stringify(value));
    src = src.slice(0, s) + seg2 + src.slice(e);
  }
}
applyMap('ks', KS);
applyMap('ku', KU);
applyMap('ar', AR);

// ---------- validate ----------
const start = src.indexOf('const translations = {');
let i = src.indexOf('{', start), depth = 0, end = -1;
for (let j = i; j < src.length; j++) {
  const c = src[j];
  if (c === '{') depth++;
  else if (c === '}') { depth--; if (depth === 0) { end = j; break; } }
}
const obj = eval('(' + src.slice(i, end + 1) + ')');
const before = JSON.parse(fs.readFileSync(path.join(__dirname, 'lang-table.json'), 'utf8'));
const problems = [];
function toks(v) { return (String(v).match(/\{[a-zA-Z]+\}/g) || []).sort().join(','); }
function nums(v) {
  return (String(v).replace(/[\u0660-\u0669]/g, d => String(d.charCodeAt(0) - 0x0660)).replace(/\u066B/g, '.').match(/\d+(?:[.,]\d+)*/g) || [])
    .map(s => s.replace(/^0+(?=\d)/, '')).sort().join('|');
}
for (const k of Object.keys(before.en)) {
  for (const L of ['en', 'ku', 'ks', 'ar']) {
    if (!(k in obj[L])) { problems.push('missing ' + L + '.' + k); continue; }
    if (toks(obj[L][k]) !== toks(before.en[k])) problems.push('placeholders ' + L + '.' + k);
    if (nums(obj[L][k]) !== nums(before[L][k])) problems.push('numbers changed ' + L + '.' + k);
  }
}
// every ks value must be a non-empty string; no ئەژمار/بەفیڕۆچوون/گیراوە(mortar)/باوەڕییە/لم(sand) residue
for (const k of Object.keys(obj.ks)) {
  const v = String(obj.ks[k]);
  if (!v.trim()) problems.push('empty ks.' + k);
  if (/ئەژمار|هەژمار/.test(v)) problems.push('jemar residue ks.' + k);
  if (/بەفیڕۆچوون/.test(v)) problems.push('waste residue ks.' + k);
  if (/باوەڕییە/.test(v)) problems.push('bawer residue ks.' + k);
  if (/(^|[^پ])لم( | |\)|:|$|،)/.test(v)) problems.push('lam residue ks.' + k);
  if (v.replace(/نەگیراوە/g, '').includes('گیراوە')) problems.push('girawe residue ks.' + k);
}
for (const [k, v] of Object.entries(KS)) if (obj.ks[k] !== v) problems.push('ks.' + k + ' not applied');
for (const [k, v] of Object.entries(KU)) if (obj.ku[k] !== v) problems.push('ku.' + k + ' not applied');
for (const [k, v] of Object.entries(AR)) if (obj.ar[k] !== v) problems.push('ar.' + k + ' not applied');
// only intended keys changed
for (const L of ['en', 'ku', 'ks', 'ar']) {
  for (const k of Object.keys(before[L])) {
    const intended = (L === 'ks' && k in KS) || (L === 'ku' && k in KU) || (L === 'ar' && k in AR);
    if (!intended && obj[L][k] !== before[L][k]) problems.push('unintended change ' + L + '.' + k);
  }
}
if (problems.length) {
  console.error('VALIDATION FAILED:\n' + problems.join('\n'));
  process.exit(1);
}
fs.writeFileSync(SRC, src);
console.log('applied: ks=' + Object.keys(KS).length + ' ku=' + Object.keys(KU).length + ' ar=' + Object.keys(AR).length + ' — validation OK');

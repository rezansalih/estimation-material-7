#!/usr/bin/env node
// v105 extras fixer: dialect correctness in concreteExtraLabels/concreteRecipeLabels/blockExtraLabels/brickExtraLabels
'use strict';
const fs = require('fs');
const SRC = __dirname + '/../src/app.src.js';
let src = fs.readFileSync(SRC, 'utf8');

const REPL = [
  // concreteExtraLabels
  ['ks', "cementRequiredWeight: 'کێشی چیمەنتۆ پێش بەفیڕۆچوون'", "cementRequiredWeight: 'کێشی چیمەنتۆ پێش زەواڵ'"],
  ['ku', "cementOrderQuantity: 'بڕی داواکراوی چیمەنتۆ'", "cementOrderQuantity: 'بڕێ سیارەکراوی چیمەنتوی'"],
  ['ks', "formworkNotIncludedVolume: 'ناتوانرێت ڕووبەری فۆرم‌وەرک تەنها لە کۆی حەجمەوە دیاری بکرێت.'", "formworkNotIncludedVolume: 'ناتوانرێت ڕووبەری قاڵب تەنها لە کۆی قەبارەوە دیاری بکرێت.'"],
  ['ku', "formworkNotIncludedVolume: 'ناتوانرێت ڕووبەری فۆرم‌وەرک تەنها لە کۆی حەجمەوە دیاری بکرێت.'", "formworkNotIncludedVolume: 'ناتوانرێت ڕووبەرا قالبی تنێ ژ قەبارێ گشتییێ دیاری بکرێت.'"],
  // concreteRecipeLabels
  ['ks', "customNominalWord: 'ناونراوی تایبەت'", "customNominalWord: 'ناوداری تایبەت'"],
  ['ks', "nominalWord: 'ناونراو'", "nominalWord: 'ناودار'"],
  ['ks', "looseDensity: 'چڕیی سائیبی چیمەنتۆ'", "looseDensity: 'چڕی سستی چیمەنتۆ'"],
  ['ku', "looseDensity: 'چڕیی سائیبی چیمەنتۆ'", "looseDensity: 'چڕیا سستی چیمەنتوی'"],
  ['ks', "ratioLooseVolume: 'ڕێژەی چیمەنتۆ : لم : چەو بە پێی حەجمی سائب'", "ratioLooseVolume: 'ڕێژەی چیمەنتۆ : خۆڵ : چەو بە پێی قەبارەی سست'"],
  // blockExtraLabels (ks only; ku keeps Bahdini هەژمارتن)
  ['ks', "hollowBlockNote: 'بلۆکی بەتاڵ بە دوورییەکانی دەرەوە و مۆرتاری درزەکان هەژمار دەکرێت. پڕکردنەوەی خانەکان لەخۆناگیرێت؛ ئەگەر پێویستە خەمڵاندنی جیاوازی گراوت زیاد بکە.'", "hollowBlockNote: 'بلۆکی بەتاڵ بە دوورییەکانی دەرەوە و مۆرتەری درزەکان ژمیر دەکرێت. پڕکردنەوەی خانەکان لەخۆناگیرێت؛ ئەگەر پێویستە خەمڵاندنی جیاوازی گراوت زیاد بکە.'"],
  // brickExtraLabels
  ['ks', "hollowBrickNote: 'خشتە بەتاڵەکان تەنها بە دوورییەکانی دەرەوە و مۆرتاری درزەکان هەژمار دەکرێن. پڕکردنەوەی ناوەوە یان گراوت لەخۆناگیرێت؛ ئەگەر پێویستە خەمڵاندنی جیاواز زیاد بکە.'", "hollowBrickNote: 'خشتە بەتاڵەکان تەنها بە دوورییەکانی دەرەوە و مۆرتەری درزەکان ژمیر دەکرێن. پڕکردنەوەی ناوەوە یان گراوت لەخۆناگیرێت؛ ئەگەر پێویستە خەمڵاندنی جیاواز زیاد بکە.'"],
  ['ks', "brickCalculationDetails: 'وردەکارییەکانی هەژمارکردن'", "brickCalculationDetails: 'وردەکارییەکانی ژمیرکردن'"],
];

for (const [lang, oldS, newS] of REPL) {
  // ku and ks values can be byte-identical (that was the bug) — replace positionally:
  // the dicts appear in order ku-before-ks, so first occurrence = ku, last = ks.
  const parts = src.split(oldS);
  const count = parts.length - 1;
  if (count < 1) throw new Error('not found: ' + oldS.slice(0, 60));
  if (lang === 'ku') {
    src = parts[0] + newS + parts.slice(1).join(oldS);
  } else {
    if (count < 2 && oldS === newS) throw new Error('bad');
    src = parts.slice(0, count).join(oldS) + newS + parts[count];
  }
  console.log('  [' + lang + '] x' + count + ' → ' + oldS.slice(0, 40));
}
fs.writeFileSync(SRC, src);
console.log('extras applied:', REPL.length, 'edits');

// validate: re-grab dicts, run residue + distinctness checks
function grab(name) {
  const i = src.indexOf('const ' + name + ' = {');
  if (i < 0) throw new Error(name + ' missing');
  let depth = 0, start = src.indexOf('{', i);
  for (let j = start; j < src.length; j++) {
    if (src[j] === '{') depth++;
    else if (src[j] === '}') { depth--; if (depth === 0) return (new Function('return ' + src.slice(start, j + 1)))(); }
  }
}
const problems = [];
for (const name of ['concreteExtraLabels', 'concreteRecipeLabels', 'blockExtraLabels', 'brickExtraLabels']) {
  const o = grab(name);
  for (const [k, v] of Object.entries(o.ks)) {
    const s = String(v);
    if (/ئەژمار|هەژمار/.test(s)) problems.push('jemar ' + name + '.ks.' + k);
    if (/بەفیڕۆچوون/.test(s)) problems.push('waste ' + name + '.ks.' + k);
    if (s.replace(/نەگیراوە/g, '').includes('گیراوە')) problems.push('girawe ' + name + '.ks.' + k);
    if (/(^|[^پ])لم( | |\)|:|$|،)/.test(s)) problems.push('lam ' + name + '.ks.' + k);
    if (o.ku[k] === v) problems.push('ku==ks ' + name + '.' + k);
  }
}
if (problems.length) { console.error('EXTRAS VALIDATION FAILED:\n' + problems.join('\n')); process.exit(1); }
console.log('extras validation OK');

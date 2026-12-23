// dump exact value strings for the extras keys we need to edit
const fs = require('fs');
const src = fs.readFileSync(__dirname + '/../src/app.src.js', 'utf8');
function grabText(name) {
  const i = src.indexOf('const ' + name + ' = {');
  if (i < 0) return null;
  let depth = 0, start = src.indexOf('{', i);
  for (let j = start; j < src.length; j++) {
    if (src[j] === '{') depth++;
    else if (src[j] === '}') { depth--; if (depth === 0) return src.slice(start, j + 1); }
  }
}
const KEYS = ['cementRequiredWeight', 'cementOrderQuantity', 'formworkNotIncludedVolume', 'customNominalWord', 'nominalWord', 'looseDensity', 'ratioLooseVolume', 'hollowBlockNote', 'hollowBrickNote', 'brickCalculationDetails'];
for (const name of ['concreteExtraLabels', 'concreteRecipeLabels', 'blockExtraLabels', 'brickExtraLabels']) {
  const txt = grabText(name);
  for (const lang of ['ku', 'ks']) {
    const seg = txt.slice(txt.indexOf(lang + ': {'));
    for (const k of KEYS) {
      const re = new RegExp(k + "\\s*:\\s*('(?:[^'\\\\]|\\\\.)*'|\"(?:[^\"\\\\]|\\\\.)*\")");
      const m = seg.match(re);
      if (m) console.log(name + '.' + lang + '.' + k + ' = ' + m[1]);
    }
  }
}

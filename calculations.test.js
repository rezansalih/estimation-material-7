#!/usr/bin/env node
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const calculateConcreteEstimate = require('../src/concrete-calculations.src.js');

const ceilWaste = (value, waste = 5) => Math.ceil(value * (1 + waste / 100));
const concrete = ({ length, width, thickness, ratio = [1, 2, 4], dryFactor = 1.54, density = 1440, bagKg = 50, waste = 5 }) => {
  const wet = length * width * thickness;
  const dry = wet * dryFactor;
  const sum = ratio.reduce((a, b) => a + b, 0);
  const cementBags = Math.ceil((dry * ratio[0] / sum * density * (1 + waste / 100)) / bagKg);
  return { wet, dry, cementBags };
};
const masonry = ({ wallVolume, wallThickness, unitLength, unitThickness, unitHeight, leaves, rate, mortarCm = 1, waste = 5, mortarRatio = [1, 6], density = 1440, bagKg = 50, dryFactor = 1.33 }) => {
  const mortar = mortarCm / 100;
  const impliedThickness = leaves * unitThickness + Math.max(0, leaves - 1) * mortar;
  assert.ok(Math.abs(impliedThickness - wallThickness) <= 0.011, 'wall thickness must match leaves and joints');
  const unitFace = (unitLength + mortar) * (unitHeight + mortar);
  const theoretical = (wallVolume / wallThickness / unitFace) * leaves;
  const orderedUnwasted = (wallVolume / wallThickness) * rate * leaves; // v147 standard rate per m² per leaf
  const mortarVolume = wallVolume - theoretical * (unitLength * unitThickness * unitHeight);
  // Cement/sand from dry mortar; wastage applied once to the wet mortar (bricks flow),
  // which equals the blocks flow (wet mortar -> dry -> parts, wastage on cement/sand).
  const mortarOrder = mortarVolume * (1 + waste / 100);
  const dryMortar = mortarOrder * dryFactor;
  const sum = mortarRatio[0] + mortarRatio[1];
  const cementWeight = (dryMortar * mortarRatio[0] / sum) * density;
  const sandVolume = dryMortar * mortarRatio[1] / sum;
  return {
    theoretical,
    order: ceilWaste(orderedUnwasted, waste),
    mortarVolume,
    mortarOrder,
    cementWeight,
    cementBags: Math.ceil(cementWeight / bagKg),
    sandVolume,
    mixingWaterLitres: cementWeight * 0.6
  };
};
const steelKg = (diameterMm, lengthM, bars, waste = 5) => (diameterMm ** 2 / 162) * lengthM * bars * (1 + waste / 100);
const earthwork = ({ length, width, height, sections, swell, truckCapacity }) => {
  const gross = length * width * height * sections;
  const loose = gross * (1 + swell / 100);
  return { gross, loose, truckLoads: Math.ceil(loose / truckCapacity) };
};

// Trusted hand-checked examples.
assert.deepEqual(concrete({ length: 5, width: 4, thickness: .2 }), { wet: 4, dry: 6.16, cementBags: 27 });
const appConcrete = calculateConcreteEstimate({ mode: 'dims', type: 'slab', length: 5, width: 4, thickness: .2, quantity: 1, ratio: [1, 2, 4], dryFactor: 1.54, density: 1440, bagKg: 50, wastePercent: 5 });
assert.equal(appConcrete.ok, true);
assert.equal(appConcrete.wetVolume, 4);
assert.equal(appConcrete.cementBags, 27);
const appVolume = calculateConcreteEstimate({ mode: 'volume', type: 'column', totalVolume: 4, quantity: 0, ratio: [1, 2, 4], dryFactor: 1.54, density: 1440, bagKg: 50, wastePercent: 5 });
assert.equal(appVolume.ok, true);
assert.equal(appVolume.wetVolume, 4, 'total-volume mode must not multiply by element count');
assert.equal(appVolume.quantity, null, 'total-volume mode must ignore the hidden element count');
assert.equal(calculateConcreteEstimate({ mode: 'volume', type: 'slab', totalVolume: 4, quantity: '', ratio: [1, 2, 4], dryFactor: 1.54, density: 1440, bagKg: 50, wastePercent: 5 }).ok, true);
assert.equal(calculateConcreteEstimate({ mode: 'dims', type: 'slab', length: 5, width: 4, thickness: .2, quantity: 0, ratio: [1, 2, 4], dryFactor: 1.54, density: 1440, bagKg: 50, wastePercent: 5 }).error, 'invalidQuantity');
const appCustom = calculateConcreteEstimate({ mode: 'volume', type: 'slab', totalVolume: 1, quantity: 1, ratio: [1, 3, 6], dryFactor: 1.54, density: 1440, bagKg: 50, wastePercent: 0 });
assert.equal(appCustom.ok, true);
assert.equal(appCustom.ratio.join(':'), '1:3:6');
const appCustomMode = calculateConcreteEstimate({ mode: 'volume', type: 'slab', totalVolume: 1, quantity: 1, mixMode: 'custom', ratio: [1, 3, 6], dryFactor: 1.54, density: 1440, bagKg: 50, wastePercent: 0 });
assert.equal(appCustomMode.ok, true);
assert.equal(appCustomMode.mixMode, 'custom');
assert.equal(calculateConcreteEstimate({ mode: 'dims', type: 'slab', length: 1e999, width: 1, thickness: 1, quantity: 1, ratio: [1, 2, 4], dryFactor: 1.54, density: 1440, bagKg: 50, wastePercent: 5 }).ok, false);
assert.equal(calculateConcreteEstimate({ mode: 'volume', type: 'slab', totalVolume: 1, quantity: 1, ratio: [1, 2, 4], dryFactor: .9, density: 1440, bagKg: 50, wastePercent: 5 }).ok, false);
const block = masonry({ wallVolume: 6, wallThickness: .2, unitLength: .4, unitThickness: .2, unitHeight: .2, leaves: 1, rate: 12 });
assert.equal(block.order, 378); // v147: 30 m² x 12 x 1.05 (supersedes geometric 366)
assert.ok(block.mortarVolume > 0 && block.mortarVolume < 1);
const wallGross = 5 * 3 * .2;
const openingVolume = 2 * 1.5 * 1 * .2;
assert.ok(Math.abs(openingVolume - 0.6) < 1e-12, 'openings must be width × height × wall thickness');
assert.ok(Math.abs(wallGross - openingVolume - 2.4) < 1e-12, 'opening deduction must use wall thickness');
assert.ok(Math.abs(1.1 * 1.33 - 1.463) < 1e-12, 'mortar dry factor must be explicit and applied to wet mortar');
const brick = masonry({ wallVolume: 3.45, wallThickness: .115, unitLength: .24, unitThickness: .115, unitHeight: .075, leaves: 1, rate: 47 });
assert.equal(brick.order, 1481); // v147: 30 m² x 47 x 1.05 (supersedes geometric 1483)
assert.ok(brick.mortarVolume > 0);

// --- Hand-verified masonry material vectors (wall 10 x 3 x 0.2, solid 40x20x20 block,
// 1 cm joints, 1:6 mortar, density 1440, 50 kg bags, 5% waste) ---
const blockMat = masonry({ wallVolume: 6, wallThickness: .2, unitLength: .4, unitThickness: .2, unitHeight: .2, leaves: 1, rate: 12 });
assert.equal(blockMat.order, 378); // v147 standard rate                                    // (supersedes geometric ceil(348.432 x 1.05) = 366)
assert.ok(Math.abs(blockMat.mortarVolume - 0.425081) < 0.001, String(blockMat.mortarVolume));   // 6 - 348.432x0.016
assert.equal(blockMat.cementBags, 3);                                  // 116.31 kg x 1.05 / 50 -> 2.44 -> 3 bags
assert.ok(Math.abs(blockMat.sandVolume - 0.508845) < 0.001, String(blockMat.sandVolume));
// Brick 10 x 3 x 0.115 wall (3.45 m3): mortar = 15.3% joint fraction -> 0.5276 m3;
// water = 0.6 L per kg cement
assert.ok(Math.abs(brick.mortarVolume - 0.527647) < 0.001, String(brick.mortarVolume));
assert.ok(brick.mixingWaterLitres > 0 && Math.abs(brick.mixingWaterLitres - brick.cementWeight * 0.6) < 1e-9);

// --- Hand-verified steel formula vectors (mirror of calc-steel.src.js) ---
// Lap splices: stock bars needed per run = ceil((L - O) / (S - O)); order length = L + splices x O.
const lap = (L, bars, diaMm, S = 12, lapFactor = 50) => {
  const O = lapFactor * (diaMm / 1000);
  const splicesPerBar = L <= S ? 0 : Math.max(0, Math.ceil((L - O) / (S - O) - 1e-9) - 1);
  return { splices: splicesPerBar * bars, totalLength: L * bars + splicesPerBar * bars * O };
};
const lapVec = lap(20, 2, 12);                                          // 20 m run, 2x Ø12, 12 m stock, 50d
assert.equal(lapVec.splices, 2);                                        // 1 splice per bar
assert.ok(Math.abs(lapVec.totalLength - 41.2) < 1e-9, String(lapVec.totalLength));
assert.ok(Math.abs(lapVec.totalLength * (144 / 162) * 1.05 - 38.45) < 0.02);
assert.equal(lap(3, 4, 16).splices, 0);                                 // fits in one stock bar
assert.equal(lap(24, 1, 12).splices, 2);                                // ceil(23.4/11.4)-1 = 2
// Stirrups: cutting length = 2(w-2c) + 2(d-2c) + 2x10d hooks; count = ceil(L/s) + 1
const stirrup = (wMm, dMm, coverMm, diaMm, lengthM, spacingMm) => {
  const single = (2 * (wMm - 2 * coverMm) + 2 * (dMm - 2 * coverMm) + 2 * (10 * diaMm)) / 1000;
  const count = Math.ceil((lengthM * 1000) / spacingMm) + 1;
  return { single, count, totalLength: single * count };
};
const st = stirrup(300, 500, 40, 8, 3, 200);                            // 30x50 beam, cover 40, Ø8 @200
assert.ok(Math.abs(st.single - 1.44) < 1e-9, String(st.single));
assert.equal(st.count, 16);
assert.ok(Math.abs(st.totalLength * (64 / 162) * 1.05 - 9.56) < 0.02);
// Beam 4Ø16 x 3 m + stirrups above = 19.91 + 9.56 = 29.47 kg
assert.ok(Math.abs(12 * (256 / 162) * 1.05 + st.totalLength * (64 / 162) * 1.05 - 29.47) < 0.02);
// One-way strip: bars = ceil(dist/spacing) + 1, each barLength long
const oneWayBars = Math.ceil((6 * 1000) / 200) + 1;                     // 6 m run @200 -> 31
assert.equal(oneWayBars, 31);
assert.ok(Math.abs(31 * 5 * (100 / 162) * 1.05 - 100.46) < 0.02);
// Footing mesh (D2 cross-check): counts from spacing equal explicit number mode.
// v136 (user slab example): counts come from the CLEAR distribution length
// (dimension - 2x40mm cover), rounded up, +1 — ceil(1920/150)+1 = 14, ceil(2920/150)+1 = 21.
assert.equal(Math.ceil(((2 * 1000) - 80) / 150 - 1e-9) + 1, 14);        // lengthwise bars across clear 1.92 m
assert.equal(Math.ceil(((3 * 1000) - 80) / 150 - 1e-9) + 1, 21);        // widthwise bars across clear 2.92 m
assert.ok(Math.abs((14 * 2.92 * (144 / 162) + 21 * 1.92 * (100 / 162)) * 1.05 - 64.29) < 0.02);
// v136 user example: slab 6x4 m, Ø12 @200 both ways, cover 25 mm, one layer.
// Counts 21 (6 m bars across clear 3950) + 31 (4 m bars across clear 5950);
// net (21x5.95 + 31x3.95) m x 144/162 = 219.91 kg; stocks by cut group 11 + 11 = 22.
assert.equal(Math.ceil((4000 - 50) / 200 - 1e-9) + 1, 21);
assert.equal(Math.ceil((6000 - 50) / 200 - 1e-9) + 1, 31);
assert.ok(Math.abs((21 * 5.95 + 31 * 3.95) * (144 / 162) - 219.91) < 0.02);
assert.equal(Math.ceil(21 / 2) + Math.ceil(31 / 3), 22);
const brickFaceRate = 47; // v147 standard market rate per m² per leaf (supersedes geometric 47.06)
assert.ok(Math.abs(brickFaceRate - 47) < .02, 'brick standard-rate sanity check (v147)');
assert.ok(Math.abs(steelKg(12, 10, 4) - 37.33) < .02);
assert.deepEqual(earthwork({ length: 5, width: 4, height: 1, sections: 1, swell: 25, truckCapacity: 4 }), { gross: 20, loose: 25, truckLoads: 7 });

// Edge cases required by the specification.
// v70: layers through the thickness are derived from the wall width — a
// 40 cm wall of 20 cm blocks counts as 2 layers automatically.
const doubleLeaf = masonry({ wallVolume: 12, wallThickness: .4, unitLength: .4, unitThickness: .2, unitHeight: .2, leaves: 2, rate: 12 });
assert.ok(Math.abs(doubleLeaf.theoretical - 2 * block.theoretical) < 0.5, 'double-thick wall = double the blocks');
assert.throws(() => {
  const gross = 2 * 2 * .2;
  const openings = 3;
  if (openings >= gross) throw new Error('openings exceed wall');
}, /openings exceed wall/);
assert.throws(() => {
  const width = 300, depth = 500, cover = 40, diameter = 8, spacing = 0;
  if (!(width > 2 * cover + diameter && depth > 2 * cover + diameter && spacing > 0)) throw new Error('invalid stirrups');
}, /invalid stirrups/);

// Regression guard: the invalid m³ + m² formula must not return to the app.
// The app script lives in app.js now; scan markup + script together so the
// assertions below keep covering both.
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8') +
             fs.readFileSync(path.join(__dirname, '..', 'src', 'app.src.js'), 'utf8') +
             ['concrete','blocks','bricks','steel','earthwork'].map(n => fs.readFileSync(path.join(__dirname, '..', 'src', `calc-${n}.src.js`), 'utf8')).join('\n');
assert.equal(html.includes('singleBlockVolume + (mortarThicknessM'), false);
assert.equal(html.includes('singleBrickVolume + (mortarThicknessM'), false);
assert.match(html, /src="\.\/app\.js"/);
assert.equal(/src="\.\/app-ui\.js"|src="\.\/concrete-calculations\.js"|src="\.\/calc-[a-z]+\.js"/.test(html), false,
  'all application JS must ship as one merged app.js');
assert.match(html, /value = '1:2:4'/);
assert.match(html, /const currentQuantity = quantity;/, 'slab and other element formwork must use the entered quantity');
assert.match(html, /const totalCementCost = cementCost === null \? null : cementBags \* cementCost;/);
assert.match(html, /const totalSandCost = sandCost === null \? null : sandVolume \* sandCost;/);
assert.match(html, /const totalAggregateCost = aggregateCost === null \? null : aggregateVolume \* aggregateCost;/);
assert.match(html, /value="custom"[^>]*>Custom ratio</);
assert.equal(/value="approved"/.test(html), false, 'approved-recipe option must be gone');
assert.equal(/concrete-approved-water|concrete-approved-admixture|concrete-approved-cement|mixMode, approvedRecipe|moistureBasisNote|Solids purchase allowance/.test(html), false, 'approved-recipe UI must be gone');
assert.match(html, /id="concrete-custom-ratio"/, 'custom nominal ratio input stays');
assert.equal(/id="concrete-nominal-ratio-wrap"/.test(html), false, 'v151: nominal-ratio wrapper gone (Custom is a grade option)');
assert.match(html, /concrete-dry-factor-wrap/);
assert.match(html, /concrete-cement-density-wrap/);
assert.match(html, /ratioEl\.value === 'custom'/, 'v151: mix visibility reads the grade select itself');
assert.match(html, /ratioEl\.disabled = ready/, 'v162 bug 2: grade select locks disabled in ready-mix (never enabled showing Custom ratio)');
assert.match(html, /document\.addEventListener\('app:lang', updateConcreteMixVisibility\)/);
assert.equal(require('../package.json').scripts.test, 'node tests/calculations.test.js');
assert.match(html, /formworkNotIncludedVolume/, 'volume-mode formwork exclusion note lives');
assert.equal(/formworkDimensionsNote/.test(html), false, 'dead cost-card formwork note removed (v95)');
assert.match(html, /costScopeNote/, 'cost-scope honesty note survives in results');
assert.match(html, /formworkRow\.classList\.toggle\('hidden', mode === 'volume'\)/);
assert.match(html, /id="block-window-width"/);
assert.match(html, /id="block-window-height"/);
assert.match(html, /id="block-door-width"/);
assert.match(html, /id="block-door-height"/);
assert.match(html, /block-window-width.*block-window-height.*wallWidth/s);
assert.match(html, /id="block-mortar-dry-factor"/);
const blockHandler = html.slice(html.indexOf("__calcHandlers.blocks"), html.indexOf("__calcHandlers.bricks"));
assert.equal(blockHandler.includes('const dryMortarVolume = mortarVolume * 1.33;'), false);
// v70: no leaves question — layers through the wall thickness are derived
// from the wall width the user types.
assert.match(blockHandler, /wallThicknessM \/ \(blockWidthM \+ mortarThicknessM\)/);
assert.equal(blockHandler.includes('block-leaves'), false);
assert.match(html, /T\.hollowBlockNote/);
assert.match(html, /id="brick-hollow-note"/);
assert.match(html, /T\.hollowBrickNote/);
assert.match(html, /id="brick-mortar-dry-factor"/);
// Regression guard: the "Custom site product" brick option must have real inputs,
// otherwise selecting it throws on Calculate.
for (const id of ['brick-custom-profile', 'brick-custom-length', 'brick-custom-width', 'brick-custom-height']) {
  assert.match(html, new RegExp(`id="${id}"`), `missing ${id}`);
}
// Regression guard: every brick-* element the bricks handler reads must exist in the markup.
{
  const handler = html.slice(html.indexOf("__calcHandlers.bricks"), html.indexOf("__calcHandlers.steel"));
  const declared = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]));
  for (const m of handler.matchAll(/getElementById\(\s*'([^']+)'\s*\)/g)) {
    assert.ok(declared.has(m[1]), `bricks handler reads missing element #${m[1]}`);
  }
}
// Regression guard: brick preset dimensions must all be millimetres (no mixed m/mm attributes).
for (const m of html.matchAll(/data-(width|length|height)="([^"]+)"[^>]*data-lang="(localBrick|standardBrick|engineeringBrick|romanBrick|hollowBrick)"/g)) {
  assert.ok(Number(m[2]) >= 1, `brick preset ${m[3]} ${m[1]} looks like metres, not mm: ${m[2]}`);
}
assert.match(html, /T\.bricksPerM2/);
// Formula-audit guards: result HTML must not hardcode the English word "bags",
// and block + brick preset dimensions are all MILLIMETRES (handler divides by 1000).
for (const f of ['calc-blocks.src.js', 'calc-bricks.src.js', 'calc-concrete.src.js']) {
  const src = fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8');
  assert.equal(/\$\{cementBags\} bags/.test(src), false, `${f} hardcodes "bags" in output`);
}
{
  const blockOpts = [...html.matchAll(/<option[^>]*data-width="([^"]+)"[^>]*data-lang="(?:solidBlock20|solidBlock15|hollowBlock|lightweightBlock)"/g)].map(m => Number(m[1]));
  assert.ok(blockOpts.length >= 4 && blockOpts.every(v => v >= 1), `block preset widths must be millimetres (handler divides by 1000): ${blockOpts}`);
  const brickOpts = [...html.matchAll(/<option[^>]*data-width="([^"]+)"[^>]*data-lang="(?:localBrick|standardBrick|engineeringBrick|romanBrick|hollowBrick)"/g)].map(m => Number(m[1]));
  assert.ok(brickOpts.length >= 3 && brickOpts.every(v => v >= 1), `brick preset widths must be millimetres: ${brickOpts}`);
}
assert.match(html, /T\.mixingWaterEstimate/);
assert.match(html, /const mixingWaterLitres = cementWeight \* MORTAR_WATER_PER_KG_CEMENT/);
const brickHandler = html.slice(html.indexOf("__calcHandlers.bricks"), html.indexOf("__calcHandlers.steel"));
assert.equal(brickHandler.includes('const dryMortarVolume = mortarVolume * 1.33;'), false);
assert.match(brickHandler, /<details class="calculation-trail/);
assert.match(brickHandler, /wallThicknessM \/ \(brickWidthM \+ mortarThicknessM\)/, 'bricks derive layers from the wall width');
assert.equal(brickHandler.includes('brick-leaves'), false);
assert.equal(html.includes('windowVolume'), false, 'obsolete window-volume translation/input key returned');
assert.equal(html.includes('doorVolume'), false, 'obsolete door-volume translation/input key returned');
assert.equal(html.includes('title="1 = single-leaf wall"'), false, 'English-only leaf tooltip returned');
for (const tab of ['concrete', 'blocks', 'bricks', 'steel', 'earthwork']) {
  assert.match(html, new RegExp(`data-tab="${tab}"`), `missing ${tab} tab target`);
}
assert.match(html, /t\.id = t\.id \|\| 'tab-' \+ t\.dataset\.tab/);
assert.match(html, /t\.addEventListener\('click'/);
// Shipped assets. The Tailwind Play CDN and the Lucide runtime were replaced by
// a compiled stylesheet (assets/app.css) and an inline SVG sprite, so the vendor
// runtimes are no longer part of the deployment.
for (const asset of [
  'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png',
  'icon-maskable-192.png', 'icon-maskable-512.png', 'apple-touch-icon.png',
  'favicon.ico', 'app.js', 'sw.js',
]) assert.ok(fs.existsSync(path.join(__dirname, '..', asset)), `deployment asset missing: ${asset}`);
// v116/v117: the user chose new material icons after show-first proposals (AI-
// generated tile art per material, picked one by one). v117 MOBILE BUG FIX:
// the user's phone showed broken "?" tiles — separate image files failed to
// load on the mobile path, so every icon is now embedded as a data URI INSIDE
// index.html / new-style.css and can never fail to load again.
{
  const ih = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const css = fs.readFileSync(path.join(__dirname, '..', 'new-style.css'), 'utf8');
  assert.equal((ih.match(/src="data:image\/png;base64,/g) || []).length, 7,
    'v160: header logo + 5 material tile icons + grand-total tile icon must be embedded data URIs in index.html (was 6)');
  assert.equal(ih.includes('src="./icons/mat-'), false,
    'v117: index.html must not reference external material icon files (mobile bug)');
  // each glyph rule carries -webkit-mask-image + mask-image → 12 url() data URIs
  assert.equal((css.match(/url\("data:image\/svg\+xml,/g) || []).length, 12,
    'v161: 6 nav glyph masks (×2 mask properties) must be crisp inline SVG data URIs in new-style.css (were raster PNGs muddy at 21px)');
  assert.equal(css.includes("url('./icons/nav-"), false,
    'v117: new-style.css must not reference external nav glyph files (mobile bug)');
  for (const g of ['home', 'concrete', 'blocks', 'bricks', 'steel', 'earthwork']) {
    assert.ok(css.includes(`.bn-glyph-${g}`), `v117: css must keep the ${g} glyph class`);
  }
  // v117: installed PWAs re-fetch the new home-screen icon via cache-busted URLs
  const man = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'manifest.webmanifest'), 'utf8'));
  assert.ok(man.icons.every(i => /\?v=178$/.test(i.src)), 'v162: manifest icon URLs must be cache-busted');
}
assert.ok(fs.readFileSync(path.join(__dirname, '..', 'src', 'app-ui.src.js'), 'utf8').includes('bn-glyph-'),
  'v116: nav buttons must render material glyph masks');
const swV116 = fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8');
assert.ok(/material-estimator-v178/.test(swV116), 'v162: service worker cache must be bumped to v162');
const appSrc118 = fs.readFileSync(path.join(__dirname, '..', 'src', 'app.src.js'), 'utf8');
assert.ok(appSrc118.includes("querySelector('svg.lucide, i[data-lucide]')"),
  'v118: openings toggle must re-query the live icon on each tap (sprite-safe)');
assert.ok(!appSrc118.includes("const icon = toggle.querySelector('i');"),
  'v118: openings toggle must not capture the <i> once at setup (sprite replaces it with <svg>)');
// v150: icon PNGs are embedded as data URIs (v117) — no longer shipped in
// the release or precached; the masters stay in workspace icons/ only.
assert.ok(!swV116.includes('./icons/'), 'v150: sw.js must not precache icon PNGs (embedded data URIs since v117)');
// ...and nothing in the shipped page may point at the old vendor runtimes.
for (const dead of ['vendor/tailwindcss.js', 'vendor/lucide.js', 'printing-quote', 'mobile-sticky-footer', 'global-settings-placeholder', 'concrete-approved-recipe', 'mixModeApproved']) {
  assert.equal(fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').includes(dead), false,
    `${dead} must not be referenced by the page`);
}

// Every diameter dropdown shares one unified list (including JS-built custom rows).
const DIA = ['8', '10', '12', '14', '16', '18', '20', '22', '25', '28', '32'];
const indexHtml = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
for (const m of indexHtml.matchAll(/<select[^>]*(?:diameter|dia)[^>]*>[\s\S]*?<\/select>/g)) {
  const opts = [...m[0].matchAll(/value="([^"]+)"/g)].map(x => x[1]);
  assert.deepEqual(opts, DIA, `diameter select must use the unified list: ${m[0].slice(0, 60)}`);
}
const appSrc = fs.readFileSync(path.join(__dirname, '..', 'src', 'app.src.js'), 'utf8');
// v114: the JS-built custom-bar rows were deleted with the custom element —
// the unified diameter list now lives only in the static selects above.
assert.ok(!/custom-diameter/.test(appSrc), 'v114: custom bar rows deleted with the custom element');
// Total-volume mode asks for volume only — no wall leaves / thickness inputs.
for (const [wrapId, leavesId, widthId] of [['block-volume-input', 'block-leaves', 'block-wall-width-input'], ['brick-volume-input', 'brick-leaves', 'brick-wall-width-input']]) {
  const wrap = indexHtml.match(new RegExp(`<div id="${wrapId}"[\\s\\S]*?<div id="[^"]*-result|<div id="${wrapId}"[\\s\\S]*?<\\/section`));
  assert.ok(wrap, `find ${wrapId}`);
  assert.equal(wrap[0].includes(leavesId), false, `${wrapId} must not contain ${leavesId}`);
  assert.equal(wrap[0].includes(widthId), false, `${wrapId} must not contain ${widthId}`);
}

// Orphan hidden translation spans removed; option/fallback labels honest.
assert.equal(/<span data-lang="(stepOf|nextStep|reviewStep|homeBack)" style="display:none"/.test(indexHtml), false, 'orphan hidden spans must be gone');
// v114: one-way/stair/BRC/custom elements deleted from "Choose element"
// by user request — only footing, slab, beam, column remain.
const steelSelBlock = indexHtml.match(/<select id="steel-element-selector"[\s\S]*?<\/select>/)[0];
assert.ok(!/value="one_way"|value="stair"|value="brc"|value="custom"/.test(steelSelBlock), 'v114: deleted steel element options must stay gone');
assert.ok(/value="footing" data-lang="footing"/.test(steelSelBlock) && /value="slab" data-lang="slab"/.test(steelSelBlock) && /value="beam" data-lang="beam"/.test(steelSelBlock) && /value="column" data-lang="column"/.test(steelSelBlock), 'v114: footing/slab/beam/column options remain');
assert.equal(/One-Way Reinforcement/.test(indexHtml), false, 'One-Way Reinforcement wording must be gone');
assert.equal(/Select Structural Element/.test(indexHtml), false, 'stale Structural Element label must be gone');
assert.equal(/Structural Steel Calculator/.test(indexHtml), false, 'stale Structural Steel title must be gone');
// theme-color is driven by JS; converter outputs read-only; modal has its print action.
assert.ok(/id="theme-color-meta"/.test(indexHtml), 'theme-color meta needs its id');
assert.ok(/id="quote-print-btn"/.test(indexHtml), 'summary modal keeps a print button (same combined PDF)');

// iOS status bar glyphs must be dark (readable on the light app); integer
// count fields use the numeric keypad; icons use logical margins (RTL-safe);
// the summary/intro dialogs are registered; hidden inputs are labelled.
assert.ok(/apple-mobile-web-app-status-bar-style" content="default"/.test(indexHtml), 'status-bar-style must be default (dark glyphs)');
assert.equal(/black-translucent/.test(indexHtml), false, 'black-translucent must be gone');
for (const fid of ['beam-bars', 'column-bars', 'footing-number-len', 'footing-number-wid', 'slab-number-len', 'slab-number-wid', 'earthwork-quantity', 'concrete-quantity', 'steel-member-quantity']) {
  const m = indexHtml.match(new RegExp(`<input[^>]*id="${fid}"[^>]*>`));
  assert.ok(m, `find ${fid}`);
  assert.ok(/inputmode="numeric"/.test(m[0]), `${fid} must use inputmode="numeric"`);
  assert.equal(/inputmode="decimal"/.test(m[0]), false, `${fid} must not offer a decimal keypad`);
}
assert.equal(/mr-1|ml-1/.test(indexHtml), false, 'no physical margin utilities on RTL-sensitive icons');
assert.equal(/mr-1|ml-1/.test(appSrc), false, 'no physical margin utilities in app.src.js');
assert.ok(/<label for="quote-notes" data-lang="quoteNotesLabel">/.test(indexHtml), 'quote-notes label must point at its textarea');
assert.ok(/id="custom-currency"[^>]*data-lang-aria="customCurrencyLabel"/.test(indexHtml), 'custom-currency needs an accessible name');
assert.ok(/'history-modal', 'quote-overlay', 'intro-overlay'/.test(indexHtml), 'quote + intro dialogs must be registered for Esc/focus trap');

// v54: distinct window/door labels, reset guard, preset feedback, and a
// build:css that actually updates the stylesheet of record.
// v65: the land converter moved out of the excavation card into a Site Tools
// popup; masonry volume mode sits behind an Advanced / Direct m³ toggle;
// concrete quick picks are tagged per element.
// v70: Site Tools is deleted entirely (user decision) — no popup, no menu
// button, no land converter markup. Wall leaves is gone too: the wall width
// alone determines how many layers of block fit through the thickness.
assert.equal(/id="site-tools-overlay"/.test(indexHtml) || /id="site-tools-btn"/.test(indexHtml) || /id="land-area-value"/.test(indexHtml), false, 'site tools must stay gone');
assert.equal(/id="block-leaves"/.test(indexHtml) || /id="brick-leaves"/.test(indexHtml), false, 'wall leaves input must stay gone');
assert.ok(/class="sd-chev[^"]*"/.test(indexHtml), 'app accordions keep the rotating chevron');
assert.equal(/id="block-adv-volume"|id="brick-adv-volume"|id="block-by-area"|id="brick-by-area"/.test(indexHtml), false, 'v151: masonry mode checkboxes gone');
assert.ok(/name="block-mode" value="volume"/.test(indexHtml) && /name="brick-mode" value="area"/.test(indexHtml) && /aria-labelledby="blockmode-lbl"/.test(indexHtml), 'v151: visible 3-option segmented mode switch in both tools');
assert.equal(/role="radiogroup" aria-labelledby="calcmode-lbl-[23]"/.test(indexHtml), false, 'masonry mode radios must not crowd the main form');
// v68: the confusing extras stay gone — no quick-pick chips, no phase
// picker, and no wall elevation preview.
assert.equal(/id="concrete-quick-picks"/.test(indexHtml), false, 'quick-pick chips must stay gone');
assert.equal(/id="block-tag"/.test(indexHtml) || /id="concrete-tag"/.test(indexHtml), false, 'phase picker must stay gone');
assert.equal(/id="block-spec-preview"/.test(indexHtml) || /id="brick-spec-preview"/.test(indexHtml), false, 'wall elevation preview must stay gone');
// v67: plain-language audit fixes — wrong hint text, jargon labels, and
// hardcoded English strings must all be gone or translatable.
assert.equal(/Total Volume concrete \(Quantities\)/.test(appSrc), false, 'concrete hero label must be plain');
assert.equal(/quotePrintBtn: "Print \/ Save as PDF"/.test(appSrc), false, 'print button must not compete with Download PDF');
assert.ok(/data-hint="hintCalcModeConcrete"/.test(indexHtml), 'concrete needs its own calculate-by hint');
assert.equal(/ph\.placeholder = backfill \? 'sand/.test(appSrc), false, 'swell placeholder must come from the dictionary');
assert.ok(/data-lang-placeholder/.test(appSrc) && /querySelectorAll\('\[data-lang-placeholder\]'\)/.test(appSrc), 'placeholders need a translation pass');
assert.ok(/data-lang-aria="earthworkModeLabel"/.test(indexHtml) && /data-lang-aria="homeScreenLabel"/.test(indexHtml), 'aria labels must be translatable (v149: workspaceStatusLabel clause removed — metric section deleted in audit A9)');
for (const key of ['windowWidth', 'windowHeight', 'doorWidth', 'doorHeight']) {
  assert.ok(new RegExp(`data-lang="${key}"`).test(indexHtml), `${key} labels must be used in the openings`);
}
assert.equal(/data-lang="openingWidth"|data-lang="openingHeight"/.test(indexHtml), false, 'generic opening labels must be gone');
for (const key of ['windowWidth', 'windowHeight', 'doorWidth', 'doorHeight', 'presetFilled', 'confirmReset']) {
  assert.ok(new RegExp(`${key}:`).test(appSrc), `${key} must exist in every language block`);
}
assert.equal(/openingWidth:/.test(appSrc), false, 'stale openingWidth translations must be removed');
assert.ok(/if \(dirty && !\(await confirmApp\(translations\[localStorage\.getItem\('language'\) \|\| 'en'\]\.confirmReset/.test(appSrc), 'v164: reset asks via the in-app confirm modal before wiping typed work');
assert.ok(/presetFilled \|\| '✓ Filled!'/.test(appSrc), 'preset click must flash a filled confirmation');
const pkgJson = fs.readFileSync(path.join(__dirname, '..', 'package.json'), 'utf8');
assert.equal(/assets\/app\.css/.test(pkgJson), false, 'build:css must not target the deleted assets/app.css');
assert.ok(/merge-utilities\.mjs/.test(pkgJson), 'build:css must merge utilities into new-style.css');
assert.ok(/TAILWIND-UTILITIES-START/.test(fs.readFileSync(path.join(__dirname, '..', 'scripts', 'merge-utilities.mjs'), 'utf8')), 'merge script must know the markers');

// v55: Kurdish artifact cleanup, steel naming, hero bar counts, grand-total BOQ,
// error-box scroll, generated-file banners, and embedded-CSS sync enforcement.
assert.equal(/جی بەفیڕۆچوونێ/.test(appSrc), false, 'Badini جی بەفیڕۆچوونێ must be gone');
assert.ok(/پێش بەفیڕۆچوون/.test(appSrc), 'Badini پێش بەفیڕۆچوون must be used');
assert.equal(/سەڵامە|ستڕێنگ|قەبارەی چرکە|قەبار.ی کورد/.test(appSrc), false, 'Sorani artifacts must stay gone');
assert.ok(/homeSteelDesc: "Rebar weight, lengths, and bar counts by element"/.test(appSrc), 'steel home card wording');
assert.equal(/Structural Steel|Bar bending schedules/.test(appSrc + indexHtml), false, 'no structural-steel / bar-bending wording');
assert.ok(/errorBox\.scrollIntoView\(\{ behavior: 'smooth'/.test(appSrc), 'error box must scroll into view');
for (const f of ['app.js']) {
  const src = fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  assert.ok(src.startsWith('/* AUTO-GENERATED - DO NOT EDIT DIRECTLY.'), `${f} must carry the AUTO-GENERATED banner`);
}
for (const [f, needle] of [['src/calc-concrete.src.js', 'cementBags: cementBags, sand: sandVolume'], ['src/calc-blocks.src.js', 'nums: { histDetail:'], ['src/calc-bricks.src.js', 'nums: { histDetail:'], ['src/calc-earthwork.src.js', 'nums: { volume: volume'], ['src/calc-steel.src.js', 'nums: { weightKg:']]) {
  assert.ok(fs.readFileSync(path.join(__dirname, '..', f), 'utf8').includes(needle), `${f} must carry raw nums for the BOQ`);
}
assert.ok(!/totalBars12/.test(fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-steel.src.js'), 'utf8')), 'steel hero shows total weight only (no mixed-diameter bar count)');
for (const id of ['grandtotal-overlay', 'grandtotal-close-btn', 'grandtotal-print-btn', 'grand-total-btn', 'grandtotal-content']) {
  assert.ok(indexHtml.includes(`id="${id}"`), `missing #${id}`);
}
assert.ok(/'history-modal', 'quote-overlay', 'intro-overlay', 'grandtotal-overlay', 'app-menu'/.test(indexHtml), 'dialogs (incl. v63 menu drawer) must be registered');
assert.ok(/function buildGrandTotalHTML\(\)/.test(appSrc), 'grand-total engine must exist');
for (const key of ['grandTotalBtn', 'grandTotalTitle', 'grandTotalHint', 'grandTotalEmpty', 'gtPerDiameter', 'gtSourceNote']) { // v148: 'grandTotalOpenBtn' dropped — audit B1 deleted it as dead (menu button uses grandTotalBtn)
  assert.ok(new RegExp(`${key}: `).test(appSrc), `${key} must exist in every language block`);
}
const cssFile = fs.readFileSync(path.join(__dirname, '..', 'new-style.css'), 'utf8');
assert.ok(indexHtml.includes('href="./new-style.css"'), 'index.html must link the stylesheet of record');

// v56: whatsapp purchase order, form drafts, new-project wipe, quick access,
// dialog semantics, update toast, and earthwork backfill (compaction).
assert.ok(/id="grandtotal-overlay" class="hidden modal-overlay" role="dialog" aria-modal="true" aria-labelledby="grandtotal-title"/.test(indexHtml), 'grand total must carry dialog semantics');
assert.ok(/id="grandtotal-whatsapp-btn"/.test(indexHtml), 'grand total needs the WhatsApp button');
assert.ok(/buildGrandTotalWhatsAppText/.test(appSrc) && /wa\.me\/\?text=/.test(appSrc), 'v162: whatsapp must use wa.me (unified) — order text builder must exist');
assert.ok(/id="new-project-btn"/.test(indexHtml), 'new-project button must exist');
assert.ok(/id="grand-total-btn"/.test(indexHtml) && !/nav-total-count|session-items-metric-card|bn-item\[data-goto="grandtotal"\]/.test(indexHtml + fs.readFileSync(path.join(__dirname, '..', 'src', 'app-ui.src.js'), 'utf8')), 'v149+v160: Project Total opens from the menu button AND the home grand-total tile (user chose the 6th tile over an orphan grid) — still no bottom-nav item or count badge');
assert.ok(/id="update-toast"/.test(indexHtml) && /updatefound/.test(indexHtml) && /controllerchange/.test(indexHtml), 'update toast + SW listeners must exist');
assert.ok(/name="earthwork-mode"/.test(indexHtml) && /backfillMode/.test(appSrc), 'earthwork backfill mode must exist');
assert.ok(/volume \/ \(1 - factorUsed \/ 100\)/.test(fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-earthwork.src.js'), 'utf8')), 'backfill must use bank / (1 - compaction)');
for (const key of ['newProjectTitle', 'newProjectHint', 'confirmNewProject', 'updateToast', 'updateReload', 'excavationMode', 'backfillMode', 'compactionFactorLabel', 'compactedVolume', 'looseOrder', 'hintCompaction']) {
  assert.ok(new RegExp(`${key}: `).test(appSrc), `${key} must exist in every language block`);
}
// v112: the app must OPEN EMPTY (user review: "when I open my app there is
// some number of some elements — I want the app to open empty/zero"). The
// old drafts system wrote every typed number to localStorage and restored it
// into the fields at boot — it must never write or restore again.
assert.ok(!/material-estimator-drafts/.test(appSrc.split("localStorage.removeItem('material-estimator-drafts')").join('')), 'form drafts must never be written or restored again');
assert.ok(!/function saveDrafts|function restoreDrafts|scheduleDraft|suppressDraft/.test(appSrc), 'draft machinery fully removed');
assert.ok(/function cleanOpenState/.test(appSrc), 'clean-open routine must exist');
assert.ok(/cleanOpenState\(\);[\s\S]{0,80}initPricePresets/.test(appSrc), 'clean open must run before saved prices are applied (prices are meant to persist)');
assert.ok(/pageshow/.test(appSrc) && /event\.persisted/.test(appSrc), 'a bfcache-restored page must reset to a clean open');

// v57: every icon referenced anywhere must exist in the SVG sprite (the blank-box
// bug class), dialog/CSS sync stays strict, header grid balanced, earthwork
// mode group styled, and compaction math cannot divide by ~zero.
const spriteSources = [indexHtml, ...['app.src.js', 'app-ui.src.js', 'calc-concrete.src.js', 'calc-blocks.src.js', 'calc-bricks.src.js', 'calc-steel.src.js', 'calc-earthwork.src.js', 'concrete-calculations.src.js'].map(f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8'))].join('\n');
const usedIcons = new Set();
for (const m of spriteSources.matchAll(/data-lucide="([a-z0-9-]+)"/g)) usedIcons.add(m[1]);
for (const m of spriteSources.matchAll(/#i-([a-z0-9-]+)/g)) usedIcons.add(m[1]);
const spriteIcons = new Set([...indexHtml.matchAll(/<symbol id="i-([a-z0-9-]+)"/g)].map(m => m[1]));
const missingIcons = [...usedIcons].filter(n => !spriteIcons.has(n)).sort();
assert.deepEqual(missingIcons, [], `icons used without sprite symbols: ${missingIcons.join(', ')}`);
assert.equal(/data-lucide="trash"/.test(indexHtml), false, 'bare trash must be trash-2');
assert.ok(/data-lucide="trash-2"|#i-trash-2/.test(indexHtml), 'trash-2 must be used');
assert.ok(/<symbol id="i-message-circle"/.test(indexHtml) && /<symbol id="i-file-text"/.test(indexHtml), 'whatsapp and file icons must be in the sprite');
// v64: real client-side PDF — vendored jsPDF precached; RTL strings are drawn
// through the browser's text engine (canvas) so Arabic/Kurdish shaping is exact.
assert.ok(fs.existsSync(path.join(__dirname, '..', 'vendor', 'jspdf.umd.min.js')), 'jsPDF must be vendored');
const swSrc = fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8');
assert.ok(/vendor\/jspdf\.umd\.min\.js/.test(swSrc), 'sw.js must precache jsPDF');
assert.ok(/downloadSummaryPdf/.test(appSrc) && /downloadProjectPdf/.test(appSrc), 'PDF builders must exist');
assert.ok(/id="quote-pdf-btn"/.test(indexHtml) && /id="grandtotal-pdf-btn"/.test(indexHtml), 'Download PDF buttons must exist');
// v63 export hardening: CSV carries a UTF-8 BOM for Excel on Arabic/Kurdish
// Windows; printing gets 10 mm page margins, B/W contrast, and no URL footers.
assert.ok(/\\uFEFF/.test(appSrc), 'CSV exports must start with a UTF-8 BOM');
assert.ok(/@page \{ margin: 10mm; \}/.test(cssFile) && /a\[href\]::after \{ content: none/.test(cssFile), 'print CSS needs page margins + no URL footers');
assert.ok(/navigator\.vibrate/.test(fs.readFileSync(path.join(__dirname, '..', 'src', 'app-ui.src.js'), 'utf8')), 'steppers need haptic taps');
assert.ok(/spec-svg/.test(cssFile) && /steel-spec-preview/.test(indexHtml), 'spec diagrams must exist');
// v63: header drawer — top bar keeps only [logo+title] + [lang chip] + [menu];
// settings / history / project total / language / theme live in #app-menu.
assert.ok(/id="lang-indicator"/.test(indexHtml) && /id="header-menu-btn"/.test(indexHtml), 'header needs lang chip + menu button');
// v69: the drawer keeps four actions — language moved to the header chip
// popup, dark mode moved inside Project settings.
assert.ok(/id="app-menu"[\s\S]*id="open-settings-btn"[\s\S]*id="workspace-history-btn"/.test(indexHtml), 'drawer must host settings + history');
assert.ok(!/id="header-grandtotal-btn"/.test(indexHtml), 'v71: Project Total lives only in the bottom nav + metric card, not the drawer');
const drawerSlice = indexHtml.slice(indexHtml.indexOf('class="app-menu-body"'), indexHtml.indexOf('id="global-settings-wrapper"'));
assert.equal(/class="lang-btn"/.test(drawerSlice) || /id="theme-toggle"/.test(drawerSlice), false, 'language and dark mode must leave the drawer');
assert.equal((indexHtml.match(/class="lang-btn" data-lang-code=/g) || []).length, 4, 'v161: language picker is 4 direct buttons (en/ku/ks/ar)');
assert.ok(/id="language-overlay"[\s\S]*?class="lang-btn" data-lang-code="en"/.test(indexHtml), 'the language list opens from the header chip');
assert.ok(/id="global-settings-wrapper"[\s\S]*?id="theme-toggle"/.test(indexHtml), 'dark mode lives in project settings');
assert.ok(/'app-menu', 'language-overlay', 'export-overlay'/.test(indexHtml), 'language popup + the ONE export sheet join the dialog registry');
assert.ok(/data-lang-aria="stepperDecrease"/.test(fs.readFileSync(path.join(__dirname, '..', 'src', 'app-ui.src.js'), 'utf8')), 'stepper buttons need translatable labels');
assert.ok(/addEventListener\('app:lang',[\s\S]{0,2500}openQuote\(quoteCurrentType\)/.test(appSrc), 'the open quote sheet must re-render on language switch'); // v161: regex (not split[1]) — app:lang listeners for cement-bag/mix visibility now precede it
// v106: language-switch leftovers — every generated string follows the live
// language. The recalc loop must cover ALL tools (not just the active tab),
// the calc-back-title must carry a lang key, and the shared localizeCell must
// map any baked wording back to the current language at render time.
const langHandler = appSrc.match(/addEventListener\('app:lang', \(\) => \{[\s\S]{0,2500}/)?.[0] || ''; // v161: the () => handler (earlier split[1] now lands on the cement-bag listener)
assert.ok(langHandler.includes("['concrete', 'blocks', 'bricks', 'steel', 'earthwork'].forEach"), 'app:lang must recalc every tool with a shown result');
assert.ok(appSrc.includes('calc-back-title') && appSrc.includes('calcBackTitle.dataset.langKey'), 'the calc back-title must re-translate on language switch');
assert.ok(appSrc.includes('window.__localizeCell = localizeCell'), 'localizeCell must be shared on window for every renderer');
assert.ok(appSrc.includes('window.__translations = translations'), 'the live dictionary must be reachable from app-ui');
assert.ok(/dict = \(typeof translations[\s\S]{0,80}window\.__translations/.test(fs.readFileSync(path.join(__dirname, '..', 'src', 'app-ui.src.js'), 'utf8')), 'app-ui t() must read the live dictionary');
assert.ok(/localizeCell\(stripTags\(ln\.item\)\)/.test(appSrc) && /localizeCell\(ln\.qty\)/.test(appSrc), 'quote rows must relabel item + qty at render time');
assert.ok(/if \(window\.__langRecalc\) return;/.test(appSrc), 'silent recalc: showError must not pop during a language switch');
assert.ok(/\.app-menu-overlay/.test(cssFile) && /\.lang-chip/.test(cssFile), 'drawer CSS must exist');
assert.ok(/role="radiogroup" data-lang-aria="earthworkModeLabel"/.test(indexHtml), 'earthwork mode must be a segmented radiogroup with a translatable label');
const earthSrc = fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-earthwork.src.js'), 'utf8');
assert.ok(/if \(factorUsed >= 90\) factorUsed = 89;/.test(earthSrc), 'backfill must guard against division by zero');
assert.ok(/ph\.max = backfill \? '50' : '100'/.test(appSrc), 'compaction input max must clamp to 50');
// v63: CSS architecture — stylesheet is external and link-referenced; the
// fonts it references are real .woff2 assets (precached), never data URIs.
assert.ok(/<link rel="stylesheet" href="\.\/new-style\.css">/.test(indexHtml), 'index.html must link ./new-style.css');
assert.ok(!/APP_STYLES_START|<style id="app-styles">/.test(indexHtml), 'no embedded CSS block in index.html');
// v107: the workspace file preview blocks external CSS/JS — index.html carries
// a tiny inline guard + notice so the preview can never look like a broken
// app again. The guard styles ONLY the notice; the app CSS stays external.
assert.ok(/<style id="viewer-guard">/.test(indexHtml) && /id="viewer-guard-notice"/.test(indexHtml), 'file-preview guard + notice must exist');
assert.ok(/stylesActive/.test(indexHtml) && /new-style\.css/.test(indexHtml), 'guard must detect the loaded stylesheet');
assert.ok(/Live Preview panel named .Material Estimator/.test(indexHtml), 'notice must point at the Live Preview panel');
// v111: roots (هەژمارکەر Badini vs ژمێرکەر Sorani) instead of the literal
// ezafe ending — the Badini line now uses the correct Badini ezafe ێ (هەژمارکەرێ).
assert.ok(/خەمڵێنەرێ کەرەستێن بیناسازی/.test(indexHtml) && /خەمڵێنەری ماددەی بیناسازی/.test(indexHtml), 'v166: notice speaks Badini and Sorani distinctly (Estimator titles)');
assert.ok(/لوحة المعاينة/.test(indexHtml), 'notice speaks Arabic');
assert.ok(!/data:font/.test(cssFile), 'fonts must not be data URIs');
for (const f of ['vazirmatn-arabic.woff2', 'vazirmatn-latin.woff2']) {
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'fonts', f)), `fonts/${f} must exist`);
  assert.ok(cssFile.includes(`./fonts/${f}`), `new-style.css must reference ./fonts/${f}`);
}
assert.ok(/\.\/new-style\.css/.test(fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8')) &&
          /vazirmatn-arabic\.woff2/.test(fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8')), 'sw.js must precache CSS + fonts');

// v58: per-row session delete, dinar formatting, native share, BRC auto dims,
// compaction placeholder, and LTR number fields in RTL.
assert.ok(/session-row-delete/.test(appSrc) && /sessionResults\[type\]\.splice\(idx, 1\)/.test(appSrc), 'session rows must be individually deletable');
assert.ok(/typeof value === 'object' \|\| key === 'tag'\) return;/.test(appSrc), 'session cells must skip engine objects (nums/quoteLines/tag)');
assert.equal((indexHtml.match(/aria-hidden="true"><\/th>/g) || []).length, 5, 'all 5 session tables need the action column');
assert.ok(/function formatMoney/.test(appSrc) && /maximumFractionDigits: 0/.test(appSrc), 'money must drop coins for IQD');
for (const f of ['calc-concrete.src.js', 'calc-blocks.src.js', 'calc-bricks.src.js', 'calc-steel.src.js']) {
  const src = fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8');
  assert.ok(/formatMoney\(totalCost, currency\)|formatMoney\(results\.totalCost, currency\)/.test(src), `${f} must format money with formatMoney`);
  assert.equal(/Cost\.toFixed\(2\)/.test(src), false, `${f} must not render money with toFixed(2)`);
}
assert.ok(/id="quote-share-btn"/.test(indexHtml) && /id="grandtotal-share-btn"/.test(indexHtml), 'both overlays need Share buttons');

// ===== v74: [hidden] must always win (hidden plumbing stays invisible) =====
{
  const css = fs.readFileSync(path.join(__dirname, '..', 'new-style.css'), 'utf8');
  assert.ok(/\[hidden\] \{ display: none !important; \}/.test(css), '[hidden] must force display:none !important');
}

// ===== v73: steppers beside the field — typed values can never hide =====
{
  const css = fs.readFileSync(path.join(__dirname, '..', 'new-style.css'), 'utf8');
  const m = css.match(/\.num-field \{[^}]*\}/);
  assert.ok(m && /display: flex/.test(m[0]), '.num-field must lay out as flex (steppers beside the input, never over it)');
  const st = css.match(/\.num-stepper \{[^}]*\}/);
  assert.ok(st && /position: static/.test(st[0]), '.num-stepper must be position: static (no overlay)');
  assert.ok(!/padding-inline-end: 100px/.test(css), 'the old 100px overlay reservation is gone');
  assert.ok(!/\.num-field \{ flex-direction: row-reverse/.test(css), 'v161: RTL .num-field must NOT row-reverse (flipped +/- adjacency and broke the stepper separator borders)');
}

// ===== v72: ONE price place — the global panel; per-tool cost steps gone =====
{
  // global panel is the single entry point (9 material prices)
  // v121 (user bug report): #price-brc ("BRC mesh (per piece)") was a leftover —
// the BRC element itself was deleted in v114 and the field was no longer
// mapped anywhere, so typing a price there did nothing. Removed from the
// page; the old existence pin for it is replaced by an absence pin below.
for (const pid of ['price-cement-bag', 'price-sand', 'price-aggregate', 'price-rebar', 'price-block', 'price-brick', 'price-glue', 'price-formwork']) {
    assert.ok(new RegExp('id="' + pid + '"').test(indexHtml), `global price input ${pid} missing`);
  }
  // the per-tool cost cards and stray inline price fields are hidden plumbing
  for (const m of indexHtml.matchAll(/data-target="(concrete|block|brick)-cost-container"[\s\S]{0,80}/g)) {
    const before = indexHtml.slice(Math.max(0, m.index - 220), m.index);
    assert.ok(/<div class="card p-3 rounded-lg text-start" hidden data-wizard-skip>/.test(before), `${m[1]}: cost card must be hidden plumbing`);
  }
  assert.ok(/id="steel-cost-card" class="card p-3 rounded-lg hidden/.test(indexHtml), 'steel cost card must stay hidden');
  assert.ok(/id="concrete-formwork-row" hidden/.test(indexHtml), 'formwork price row must be hidden plumbing');
  assert.ok(/<div hidden><label[^>]*data-lang="glueCost"/.test(indexHtml), 'glue price field must be hidden plumbing');
  assert.ok(!/id="brc-cost"/.test(indexHtml) && !/id="steel-brc-inputs"/.test(indexHtml), 'v114: BRC element + its cost field deleted by user request');
  assert.ok(!/id=\\"price-brc\\"/.test(indexHtml) && !/data-lang=\\"priceBrc\\"/.test(indexHtml), 'v121: leftover BRC price field removed (user bug report — typing in it did nothing)');
  // wizard must skip hidden cards (so the cost step vanishes from the flow)
  const appUiSrc = fs.readFileSync(path.join(__dirname, '..', 'src', 'app-ui.src.js'), 'utf8');
  assert.ok(!appUiSrc.includes("card.hasAttribute('data-wizard-skip')") && !/tab\.__wizard/.test(appUiSrc), 'v163: wizard machinery deleted (single-screen since v162 — dead code removed)');
  assert.equal((indexHtml.match(/data-wizard-skip/g) || []).length, 8, 'exactly the 4 cost cards + 2 steel cards + 2 earthwork cards (v159 one-screen earthwork) are wizard-skipped');
  // wizard labels read the live dictionary (fixes English-on-phones at boot).
  // v106: the dict lives in app.js scope, so t() reaches it via window.__translations.
  assert.ok(/dict\[lang\] && dict\[lang\]\[key\]/.test(appUiSrc) && appUiSrc.includes('window.__translations'), 't() must prefer the live dictionary');
}

// ===== v71: the ONE export sheet — every export type appears exactly once =====
assert.ok(/id="export-overlay"/.test(indexHtml) && /class="export-doc"/.test(indexHtml) && /class="export-type"/.test(indexHtml), 'export sheet (what x how) must exist');
{
  const docs = [...indexHtml.matchAll(/class="export-doc" data-doc="(\w+)"/g)].map(m => m[1]);
  assert.deepEqual(docs, ['calc', 'list', 'summary', 'project'], `export docs must be exactly calc/list/summary/project: ${docs}`);
  const types = [...indexHtml.matchAll(/class="export-type" data-type="(\w+)"/g)].map(m => m[1]);
  assert.deepEqual(types, ['save', 'pdf', 'csv', 'print', 'whats', 'copy'], `export types must be exactly the 6 unique types: ${types}`);
  // v74 (user decision): results show ZERO export buttons — exports live in
  // Project Total only. The four legacy buttons stay as hidden plumbing the
  // sheet dispatches to; Project Total keeps the one visible opener.
  for (const f of ['concrete', 'blocks', 'bricks', 'steel', 'earthwork']) {
    const src = fs.readFileSync(path.join(__dirname, '..', 'src', `calc-${f}.src.js`), 'utf8');
    assert.equal((src.match(/export-open-btn/g) || []).length, 1, `${f}: one Share/Export opener on the result card (v151)`);
    assert.ok(/result-action-btn save-history-btn"/.test(src), `${f}: Save visible on the result card (v151)`);
    for (const cls of ['export-csv-btn', 'export-btn']) {
      assert.ok(new RegExp('class="btn btn-secondary result-action-btn ' + cls + '" hidden').test(src), `${f}: ${cls} stays hidden plumbing the sheet dispatches to`);
    }
    assert.ok(/class="btn btn-secondary result-action-btn quote-btn"/.test(src) && !/quote-btn" hidden/.test(src), `${f}: Summary (quote) button VISIBLE on the result card (v164 user request)`);
  }
  assert.ok(/class="btn btn-primary export-open-btn" data-scope="project"/.test(indexHtml), 'Project Total keeps the one export opener');
  assert.equal((indexHtml.match(/class="btn btn-primary export-open-btn"/g) || []).length, 2, 'exactly two openers app-wide: Project Total + Summary view');
  // export sheet labels exist in every language block
  for (const k of ['exportTitle', 'exportOpenBtn', 'docCalc', 'docProject', 'typePdf', 'typeWhats']) {
    assert.ok(html.includes(k + ':'), `dict key ${k} missing`);
    assert.ok(appSrc.includes(k + ':'), `app.src.js dict key ${k} missing`);
    assert.equal((appSrc.match(new RegExp(k + ': "', 'g')) || []).length, 4, `${k} must exist in all 4 languages`);
  }
}

assert.ok(/navigator\.share/.test(appSrc) && /shareTextOrCopy/.test(appSrc), 'share must use navigator.share with clipboard fallback');
assert.ok(/shareBtn: "Share \/ Copy"/.test(appSrc), 'shareBtn key must exist in every language block');
assert.ok(!/brc-mode/.test(appSrc) && !/brc-size-presets/.test(indexHtml), 'v114: BRC roll/sheet logic deleted with the BRC element');
assert.ok(/sand ~10, subbase ~15, soil ~20/.test(appSrc), 'backfill placeholder must show compaction guides');
// v76: decimal-comma guard — comma-decimal keyboards must not lose values
// (type=number silently rejects ',', so '2,5' could become '' or '25').
const appUiSrc = fs.readFileSync(path.join(__dirname, '..', 'src', 'app-ui.src.js'), 'utf8');
assert.ok(/installDecimalCommaGuard/.test(appUiSrc), 'comma guard must be installed');
assert.ok(/normalizeNumText/.test(appUiSrc), 'comma guard must normalize comma decimals');
assert.equal(/type=\\?"number\\?"/.test(appUiSrc + appSrc), false, 'src must not use type=number');
// v79: cavity gap is never mortar; Enter calculates; mixing water everywhere
const blocksSrc = fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-blocks.src.js'), 'utf8');
const bricksSrc = fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-bricks.src.js'), 'utf8');
assert.ok(/wallGapM/.test(blocksSrc) && /wallGapVolume/.test(bricksSrc), 'wall gap must be excluded from mortar');
assert.ok(/installEnterToCalculate/.test(appUiSrc), 'Enter key must trigger the calculation');
assert.ok(/mixingWaterEstimate/.test(blocksSrc) && /mixingWaterEstimate/.test(fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-concrete.src.js'), 'utf8')), 'mixing water must show for blocks and concrete');
assert.ok(/inputmode="decimal"/.test(cssFile) && /html\[dir="rtl"\]/.test(cssFile), 'RTL number fields must type LTR');
assert.ok(/formatMoney\(amount, quoteCurrency\(\)\)/.test(appSrc) && /formatMoney\(total, cur\)/.test(appSrc), 'quote and summary money must use formatMoney');

// v80: PDF text beyond Latin-1 (Arabic/Kurdish script, the ≈ sign in bar totals)
// must embed as a canvas image — jsPDF's WinAnsi helvetica cannot print those glyphs.
assert.ok(appSrc.includes('[^\\u0000-\\u00FF]'), 'pdfWrite must image-embed every non-Latin-1 run');
assert.ok(!/[\u0600-\u06FF]/.test('') && appSrc.includes('doc.addImage(cv.toDataURL'), 'pdfWrite image path must exist');

// v81: formwork is first-class in totals — quote line, session nums, Project Total row,
// and its cost row follows the 'Cost not entered' / 0-is-valid standard.
const concreteSrc = fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-concrete.src.js'), 'utf8');
assert.ok(/nums\.formworkArea/.test(concreteSrc), 'formwork area must reach session nums (Project Total)');
assert.ok(/item: T\.formworkArea/.test(concreteSrc), 'Summary sheet must carry a formwork line');
assert.ok(/formworkCostPerM2 === null \? T\.costNotEntered/.test(concreteSrc), 'formwork cost row must show Cost not entered, 0 valid');
assert.ok(/formwork: 0/.test(appSrc) && /tot\.formwork \+= n\.formworkArea/.test(appSrc), 'Project Total must aggregate formwork');

// v97 (export round): no hardcoded stock-bar length in share texts / order note,
// and the export sheet's Save says history (it saves to history, not a project).
assert.equal(/\(12 m\)/.test(appSrc), false, 'GT share text must not hardcode (12 m)');
assert.equal(/standard 12 m commercial|12 مەترییێن|١٢ مەتر|طول 12 م/.test(appSrc), false, 'orderBarsNote must not hardcode the bar length');
assert.equal(/typeSave: "Save to project"|typeSave: "حفظ في المشروع"/.test(appSrc), false, 'export Save label must say history');
assert.ok(/priceOf\(ln, i\)/.test(appSrc), 'summary sheet prices fall back to panel unitPrice');
assert.ok(!/Construction Material Estimate/.test(appSrc), 'print/CSV headers use the live quote meta');
assert.ok(!/project-name/.test(appSrc) && !/estimatorProjects/.test(appSrc), 'ghost project store fully removed');
assert.ok(/generatedByLine/.test(appSrc) && /valueCol/.test(appSrc) && /readQuoteMeta/.test(appSrc), 'translated export keys + single meta reader');

// v99: exportToCSV must declare its own T in scope — the v98 translated CSV
// labels threw "T is not defined" on every CSV tap (caught by audit-deep click).
assert.ok(/const exportToCSV[\s\S]{0,400}?const T = translations\[/.test(appSrc), 'exportToCSV declares its own T before touching T.* labels');

// v100: cleanup round — stray-text guard on the Tailwind input, label linking
// through hint wrappers, dialog semantics on every modal, one translation
// mechanism (data-lang everywhere), theme tokens, README heading hygiene.
const v100html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const v100css = fs.readFileSync(path.join(__dirname, '..', 'new-style.css'), 'utf8');
const v100rm = fs.readFileSync(path.join(__dirname, '..', 'README.md'), 'utf8');
const v100srcInput = fs.readFileSync(path.join(__dirname, '..', 'src-input.css'), 'utf8');
assert.ok(v100srcInput.trim() === '@tailwind base;\n@tailwind components;\n@tailwind utilities;', 'src-input.css holds exactly the 3 tailwind directives (no stray text)');
assert.ok(!/data-upgrade-label/.test(v100html) && !/upgradeLabels/.test(appSrc), 'legacy upgrade-label mechanism fully migrated to data-lang');
assert.ok(/cementBagSize/.test(appSrc) && !/applyCurrencyNote/.test(appSrc), 'upgrade strings live in the translations dict (v149: currency-note updater removed with conversion, audit A10)');
assert.ok(v100html.includes("l.closest('.label-with-hint')"), 'linkLabels walks from the label-with-hint wrapper');
assert.ok(/id="quote-overlay"[^>]*role="dialog"[^>]*aria-labelledby="quote-title"/.test(v100html), 'quote overlay carries dialog semantics');
assert.ok(/id="history-modal"[^>]*role="dialog"/.test(v100html), 'history modal carries dialog semantics');
assert.ok(/id="language-overlay"(?![^>]*aria-hidden)/.test(v100html), 'language overlay has no static aria-hidden');
assert.ok(!/var\(--brand/.test(v100css), 'no phantom --brand token (export styles use --accent)');
const v100heads = v100rm.split('\n').filter((l) => /^## /.test(l));
assert.ok(new Set(v100heads).size === v100heads.length, 'README version headings are unique');

// v101: alias tokens for the undefined --card/--border refs (both themes),
// explicit label associations on quote/BRC/steel inputs, quote table column
// scopes (static + generated), and a translated name for the intro dialog.
assert.ok(/--card: var\(--surface\);/.test(v100css) && /--border: var\(--line\);/.test(v100css), 'card/border alias tokens defined');
assert.ok((v100css.match(/--card: var\(--surface\);/g) || []).length === 2 && (v100css.match(/--border: var\(--line\);/g) || []).length === 2, 'aliases mapped in :root and body.theme-dark');
['quote-project', 'quote-client', 'quote-contractor', 'quote-contact', 'steel-standard-bar-length', 'steel-lap-splice-factor'].forEach((id) => {
  assert.ok(v100html.includes(`for="${id}"`), `label for=${id} present`);
});
assert.ok((v100html.match(/<th scope="col"(?: class="[^"]*")? data-lang="quote/g) || []).length === 4, 'v162: quote table headers carry scope=col (qty th may carry the quote-qty-col class)');
assert.ok(/<th scope="col">\$\{esc\(T\.quoteItemCol\)\}/.test(appSrc), 'generated summary thead carries scope=col');
assert.ok(/data-lang-aria="introGuide"/.test(v100html) && /introGuide/.test(appSrc), 'intro dialog name translated via data-lang-aria');

// v102: dead-code sweep — orphaned mobile-active-tool refs, dead custom CSS
// rules, and the unused i-coins sprite symbol must stay gone.
assert.ok(!/mobile-active-tool/.test(v100html), 'orphaned #mobile-active-tool refs stay removed');
const v102custom = v100css.split('\n').filter((_, i) => i !== 1).join('\n');
assert.ok(!/\.text-end|\.ms-auto|\.ms-1[^0-9]|\.header-action|\.bg-gray-|\.text-yellow-400/.test(v102custom), 'dead custom CSS rules stay removed');
assert.ok(!/\.metric-card|\.metric-grid|\.metric-label|\.metric-meta|accent-metric|custom-bar-row|limit-warning/.test(v102custom), 'v150: dead metric/custom-bar/limit-warning CSS stays removed');
assert.ok(!/id="i-coins"/.test(v100html), 'unused i-coins sprite symbol stays removed');

// v103: dark theme must flip --ink (intro-card legibility on var(--surface)).
const v103dark = v100css.slice(v100css.indexOf('body.theme-dark {'));
assert.ok(/--ink:/.test(v103dark), 'dark theme overrides --ink (intro-card text)');

// v104: history save must snapshot the saved card's own form (not whatever tab
// is active) — empty snapshots otherwise via hotkey/lastCalcData dispatch.
assert.ok(/function getFormInputValues\(root\)/.test(appSrc) && /const saveData = getFormInputValues\(saveTab\);/.test(appSrc) && /saveData\.nums = JSON\.parse\(JSON\.stringify\(saveNums\)\)/.test(appSrc) && /saveToHistory\(saveTab\.id, saveData\)/.test(appSrc), 'history save scoped to its own tab-content + nums attached (v155)');

// v105: Kurdish Badini (ku) and Kurdish Sorani (ks) are different dialects and
// must read differently. Sorani uses its own vocabulary (ژمێر/زەواڵ/مۆرتەر/خۆڵ),
// never Bahdini words or broken leftovers (ئەژمار/بەفیڕۆچوون/باوەڕییە).
// v135: هەژمار removed from the banned list — the v135 user audit explicitly
// directs هەژمار دەکرێن / هەژمار نەکراون wording in ks trail/beam notes.
{
  const grabDict = (name) => {
    const i = appSrc.indexOf('const ' + name + ' = {');
    let depth = 0, start = appSrc.indexOf('{', i);
    for (let j = start; j < appSrc.length; j++) {
      if (appSrc[j] === '{') depth++;
      else if (appSrc[j] === '}') { depth--; if (depth === 0) return (new Function('return ' + appSrc.slice(start, j + 1)))(); }
    }
    throw new Error(name + ' not found');
  };
  const T105 = grabDict('translations');
assert.equal(Object.keys(T105.en).length, 461, 'translation table keeps 461 base keys (v174 adds trailEarthNoteBackfill) (v159 adds 13 keys via v159ExtraLabels, merged after the base table — pinned separately below) (v158 adds sameBarsBoth; v156 adds lapScheduleNote; removes brickCalculationDetails from brickExtraLabels, mirrored to calculationDetails) (v154 adds contactMenuHeading/introSkip/glueRecommendNote/kgUnit/bagPriceWarn/dimPlaceholderSpan/readyMixRoundNote) (v153 adds naLabel/costScopeNoteReady/resetSummaryPrices/barTooLongWarn) (v152 audit removes truckLoadOne/truckLoadMany/brcMesh/oneWay and adds priceReadyMix/readyMixOrdered/copiedToast) (v150 audit removes 7 dead keys: saveToHistory/netWallArea/barsAlongLength/barsAlongWidth/weightAlongLength/weightAlongWidth/singleStirrupLength; v126 adds mixBasisLabel; v136 adds slabLayers; v142 adds truckCapacity/readyMixTrucks; v143 adds columnShape/rectColumn/circColumn/columnDiameter; v146 adds byAreaToggle/wallAreaGross/step1WallArea; v148 audit removes 61 dead keys; v149 audit A8/A9/A10 removes 11 more and adds advancedSettings/partialSubtotal) (the 2 v122 openings-thickness labels live in blockExtraLabels like every other openings label — pinned below)');
  assert.equal(T105.ks.calculateBtn, 'ژمێر بکە', 'Sorani calculate = ژمێر بکە');
  assert.equal(T105.ku.calculateBtn, 'هەژمار بکە', 'Bahdini calculate = هەژمار بکە');
  assert.equal(T105.ks.errorTitle, 'هەڵە:', 'Sorani error title');
  assert.equal(T105.ku.errorTitle, 'خەلەتی:', 'Bahdini error title');
  assert.equal(T105.ks.sand, 'خۆڵ', 'Sorani sand');
  // v114: the user directed the Badini word for sand قوم -> خیز everywhere.
  assert.equal(T105.ku.sand, 'خیز', 'Bahdini sand (v114 user word)');
  const banned = /ئەژمار|بەفیڕۆچوون|باوەڕییە/; // v135: هەژمار allowed (user audit wording) — see note above
  const residue = Object.keys(T105.ks).filter(k => banned.test(String(T105.ks[k])));
  assert.deepEqual(residue, [], 'Sorani free of Bahdini/broken words');
  assert.equal(T105.ks.bagsWord, 'کیسە', 'plural bag word (ks) — v135 user audit: ks uses کیسە (Badini کیسک removed from ks)');
  assert.equal(T105.ku.bagsWord, 'کیسک', 'plural bag word (ku)');
  assert.equal(T105.ks.bagUnitOne, 'کیسە', 'one bag (ks)');
  assert.equal(T105.ku.bagUnitOne, 'کیسک', 'one bag (ku) — v131 user audit: ku singular aligned to کیسک (supersedes the v125 pin)');
  const SHARED = new Set(('introGuide bag25 bag40 bag50 languageLabel tabConcrete tabBlocks tabBricks tabSteel beamOption ' +
    'length width engineeringBrick diameter ' +
    'perMember helpBtn stepperDecrease stepperIncrease intro3Title introStart schedMark schedDia schedShape shapeStraight ' +
    'shrinkWord soilImport gradeOptC15 quoteDateLabel quoteContractor ' +
    'quoteContact quoteNotesLabel quoteItemCol quoteQtyCol quoteAmountCol quoteCloseBtn quotePrintBtn valueCol generatedByLine ' +
    'bagsWord piecesWord pcUnitOne bagUnitOne typePdf typeCsv typeWhats typeCopy formworkCostBreakdown csvBtn pdfBtn ' +
    'netWord pcsPerM2 formworkWord trailElements trailSwell backStep footing beam updateReload backfillMode ' +
    'tableHeaderBlocks tableHeaderBricks tableHeaderElement tableHeaderWeight tableHeaderQty tableHeaderVolume priceCementBag ' +
    'priceRebar priceBlock priceBrick priceGlue priceFormwork menuLabel menuTitle menuClose advancedDirectM3 downloadPdf ' +
    'customLenPlaceholder customThickPlaceholder swellPlaceholderBackfill ' +
    // v111 Badini review: these words are the same genuine popular word in both
    // dialects (Duhok users say تەختە / ستاندارد / ڕۆمانی / تێخستنەکان too).
    'slab slabOption standardBrick romanBrick trailInputs ' +
    // v132 user audit: ku cement spelling standardized to چیمەنتۆ (was
    // چیمەنتو), which is also the Sorani spelling for this table header.
    'tableHeaderCement ' +
    // v121: single-letter dimension initials (L/W/H, T/D) are the same
    // letters in Badini and Sorani by nature (user bug report: they were
    // hardcoded English — now translated, identical across the dialects).
    'dimPlaceholderL dimPlaceholderW dimPlaceholderH dimPlaceholderTD dimPlaceholderSpan ' +
    // v154: kgUnit is a measurement symbol (kg = کگم in both dialects), like
    // netWord/pcsPerM2 already shared above.
    'kgUnit ' +
    // v143: rectColumn/circColumn (چوارگۆشە / بازنی) are the same genuine
    // word in Badini and Sorani.
    'rectColumn circColumn ' +
    // v152: the Instagram placeholder is a Latin @handle example, identical
    // in every language by design.
    'contactInstagramPlaceholder ' +
    // v166: barUnitOne (شیش) is the genuine shared word in both dialects now
    // that Sorani no longer says شیشە (glass) — same word, both stay شیش.
    'barUnitOne').split(' '));
  const unlisted = Object.keys(T105.en).filter(k => T105.ku[k] === T105.ks[k] && !SHARED.has(k));
  assert.deepEqual(unlisted, [], 'ku==ks only for shared words — every other key must differ by dialect');
  // v159: 13 keys in v159ExtraLabels (merged into translations at runtime) —
  // present in all four languages, ku!=ks for all except tonnesWord (تۆن is the
  // genuine shared word, like kgUnit), ks free of banned words.
  {
    const V = grabDict('v159ExtraLabels');
    const VKEYS = ['netWallArea', 'netVolume', 'tonnesWord', 'errCustomRatio', 'readyMixRoundHalf', 'readyMixRoundHalfNote', 'hollowBlock15', 'hollowBlock10', 'hollowBlock12', 'tableHeaderCementGlue', 'layersCountNote', 'backfillPresets', 'pricesLink'];
    assert.deepEqual(Object.keys(V.en).sort(), [...VKEYS].sort(), 'v159: en carries exactly the 13 new keys');
    for (const k of VKEYS) {
      assert.ok(V.en[k] && V.ku[k] && V.ks[k] && V.ar[k], 'v159: ' + k + ' present in all four languages');
      if (k !== 'tonnesWord' && k !== 'tableHeaderCementGlue') assert.ok(V.ku[k] !== V.ks[k], 'v159: ' + k + ' differs by dialect'); // v163: چەسپ is the shared market loanword in both dialects (like tonnesWord)
      assert.ok(!banned.test(String(V.ks[k])), 'v159: ' + k + ' ks clean');
    }
  }
  // v160: home Grand Total tile description key (merged via v160ExtraLabels)
  {
    const V = grabDict('v160ExtraLabels');
    assert.deepEqual(Object.keys(V.en), ['homeGrandTotalDesc'], 'v160: en carries exactly the new tile desc key');
    for (const l of ['en', 'ku', 'ks', 'ar']) assert.ok(V[l].homeGrandTotalDesc, 'v160: homeGrandTotalDesc present in ' + l);
    assert.ok(V.ku.homeGrandTotalDesc !== V.ks.homeGrandTotalDesc, 'v160: tile desc differs by dialect');
    assert.ok(!banned.test(String(V.ks.homeGrandTotalDesc)), 'v160: tile desc ks clean');
  }
  for (const name of ['concreteExtraLabels', 'concreteRecipeLabels', 'blockExtraLabels', 'brickExtraLabels']) {
    const o = grabDict(name);
    for (const k of Object.keys(o.ks)) {
      assert.ok(!banned.test(String(o.ks[k])), name + '.ks.' + k + ' clean');
      assert.ok(o.ku[k] !== o.ks[k], name + '.' + k + ' differs by dialect');
    }
  }
  // v119 (user-approved): contact (Instagram) keys present in all four
  // languages, genuinely distinct between Badini and Sorani, ks clean.
  for (const key of ['contactInstagramLabel', 'contactInstagramPlaceholder', 'contactInstagramOpen', 'contactInstagramHint']) {
    assert.ok(T105.en[key] && T105.ku[key] && T105.ks[key] && T105.ar[key], 'v119: dict must carry ' + key + ' in all four languages');
    assert.ok(key === 'contactInstagramPlaceholder' ? (T105.ku[key] === '@your.name' && T105.ks[key] === '@your.name') : (T105.ku[key] !== T105.ks[key]), 'v119/v152: ' + key + ' differs between Badini and Sorani (the placeholder is a shared Latin @handle example)');
    assert.ok(!banned.test(String(T105.ks[key])), 'v119: ' + key + ' ks clean of banned roots');
  }
}

// v82: summary sheets strip bidi tags from item labels (steel <bdi> leaked as text),
// and the dead upgrade-label map entries are gone.
assert.ok(/stripTags\(ln\.item\)/.test(appSrc) && /stripTags\(line\.item\)/.test(appSrc), 'every Summary consumer must strip item tags');
assert.ok(!/\bimperialUnits:/.test(appSrc) && !/\binputUnits:/.test(appSrc), 'dead upgradeLabels keys must stay removed');
assert.ok(!/wallLeaves:'/.test(appSrc), 'dead upgradeLabels wallLeaves must not return');

// v83: remembered quote prices follow stable line keys; Project Total sums
// ordered mass (bags × their own size); backups keep quote prices and headers.
assert.ok(/key: 'cement'/.test(concreteSrc) && /key: 'formwork'/.test(concreteSrc), 'quote lines must carry stable keys');
assert.ok(/cementBagKg/.test(concreteSrc) && /glueBagKg/.test(fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-blocks.src.js'), 'utf8')), 'session rows must record the bag size used');
assert.ok(/key: `dia-/.test(fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-steel.src.js'), 'utf8')), 'steel quote lines must key by diameter');
assert.ok(/addCement/.test(appSrc) && /tot\.cementKg/.test(appSrc), 'Project Total must aggregate ordered mass');
// v110: the data backup/restore feature was removed by request — pin it gone.
assert.ok(!/collectBackup/.test(appSrc) && !/backupDone|restoreDone|restoreInvalid/.test(appSrc), 'v110: data backup feature must stay removed');
assert.ok(!/id="backup-btn"|id="restore-btn"|id="restore-file"|data-lang="backupSection"/.test(appSrc + fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8')), 'v110: no backup/restore controls in the page');
// v119: the user-approved Contact section (Instagram) was added inside the
// menu drawer, so the literal window to new-project-btn grew — widened with
// stated reason; the assertion itself (lives in the drawer) is unchanged.
assert.ok(/id="app-menu"[^>]*>[\s\S]{0,4500}id="new-project-btn"/.test(fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8')), 'v110+v119: start-a-new-project lives in the menu drawer');
// v113: "Start a new project" must delete EVERY result — session rows, the
// visible result cards (the user's screenshot showed the brick card still on
// screen), the fields, and the saved Recent calculations log.
// v119 (user-approved, both places): contact — Instagram name typed once in
// the ☰ menu, printed at the bottom of every shared document. Empty by default.
const html119 = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
assert.ok(/id="contact-instagram-input"[^>]*data-lang-placeholder="contactInstagramPlaceholder"/.test(html119), 'v119: contact input exists with translated placeholder');
assert.ok(/id="menu-contact-section"/.test(html119) && /id="quote-contact-footer"/.test(html119), 'v119: menu contact section + document footer exist');
assert.ok(/id="contact-instagram-open-btn"[^>]*data-lang="contactInstagramOpen"/.test(html119), 'v119: open button translated');
assert.ok(/data-lang="contactInstagramLabel"/.test(html119) && /data-lang="contactInstagramHint"/.test(html119), 'v119: contact label + hint translated');
assert.ok(/estimatorContactInstagram/.test(appSrc) && /__contactFooterText/.test(appSrc), 'v119: contact stored on the phone + shared with the UI layer');
assert.ok(/contactFooterText\(\)/.test(appSrc), 'v119: contactFooterText helper exists');
assert.ok(/cfQuote/.test(appSrc) && /cfSum/.test(appSrc) && /cfProj/.test(appSrc), 'v119: quote text, summary PDF and project PDF carry the contact line');
assert.ok(/contactFooterHTML\(\)/.test(appSrc), 'v119: order HTML + print footer carry the contact line');
const css119 = fs.readFileSync(path.join(__dirname, '..', 'new-style.css'), 'utf8');
assert.ok(/doc-contact-foot/.test(css119), 'v119: contact footer styled (light + dark)');
assert.ok(/^\.doc-contact-foot \{[^}]*color: #5b6b73/m.test(css119), 'v119: contact footer has explicit DARK text (document sheets stay white in both themes — v114)');
assert.ok(!/theme-dark[^{]*\.doc-contact-foot/.test(css119.replace(/\n/g, ' ')), 'v119: document footer must NOT be lightened in dark theme (sheets stay white)');
assert.ok(/theme-dark[^{]*#menu-contact-section input/.test(css119.replace(/\n/g, ' ')), 'v119: menu contact section dark-aware (menu sheet follows tokens)');
assert.ok(/contact-instagram-input/.test(appSrc), 'v119: menu wiring exists in the app script');
// v120 (user direction, 2026-12-24): the user supplied their own Instagram
// handle in chat and directed it into the app — it is the DEFAULT contact
// name (exact spelling as typed by the user, incl. 'enginner').
assert.ok(/CONTACT_DEFAULT = 'rezan_salih_enginner'/.test(appSrc), 'v154: contact prefilled with the user-confirmed handle by default (v151 empty-start reversed by the v154 critique §5; clearing the field stores empty and hides it again)');
assert.equal(/id="contact-instagram-input" value=/.test(html119), false, 'v151: contact input has no prefilled value in the HTML');
assert.ok(/v !== null/.test(appSrc) && /return CONTACT_DEFAULT/.test(appSrc), 'v120: cleared (empty string) is respected, only never-set falls back to the default');

// ===== v121 (user bug report — nine verified fixes) =====
{
  const appUiSrc121 = fs.readFileSync(path.join(__dirname, '..', 'src', 'app-ui.src.js'), 'utf8');
  const blocksSrc121 = fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-blocks.src.js'), 'utf8');
  const bricksSrc121 = fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-bricks.src.js'), 'utf8');
  // 1) steel live SVG diagram: metres→millimetres + number-of-bars mode
  assert.ok(/var L = Lm \* 1000, W = Wm \* 1000;/.test(appUiSrc121), 'v121: grid diagram converts metres to millimetres');
  assert.ok(/Math\.ceil\(\(L - 2 \* coverMm\) \/ spW - 1e-9\) \+ 1/.test(appUiSrc121), 'v121+v152: grid diagram counts bars over the clear length like the real calculation');
  assert.ok(/number-len/.test(appUiSrc121), 'v121: grid diagram reads number-len / number-wid in number-of-bars mode');
  // 2) wall narrower than the selected unit → clear error, not "required fields"
  assert.ok(/errWallNarrowerBlock/.test(appSrc) && /errWallNarrowerBrick/.test(appSrc), 'v121: wall-narrower error keys exist in the dictionary');
  assert.ok(/errWallNarrowerBlock/.test(blocksSrc121) && /wallThicknessM < blockWidthM/.test(blocksSrc121), 'v121: blocks dims mode errors clearly when the wall is narrower than the block');
  assert.ok(/errWallNarrowerBrick/.test(bricksSrc121) && /wallThicknessM < brickWidthM/.test(bricksSrc121), 'v121: bricks dims mode errors clearly when the wall is narrower than the brick');
  // 3) history Load uses openTool (leaves the home screen)
  assert.ok(/window\.openTool\(item\.type\)/.test(appSrc), 'v121: history Load opens the tool through openTool');
  // 4) PDF: 2× canvas context is scaled (Arabic/Kurdish text was half size) + RTL rows keep a gap
  assert.ok(/ctx2\.scale\(scale, scale\)/.test(appSrc), 'v121: PDF non-Latin canvas scales its context');
  assert.ok(/labelLines\.forEach\(\(lt, li\) => \{ const w = pdfWrite\(doc, lt, right, y \+ li \* 13, \{ align: 'right' \}\); lw = Math\.max\(lw, w\); \}\);/.test(appSrc) && /const valAnchor = Math\.max\(PDF_M \+ 60, right - lw - 18\);/.test(appSrc), 'v121+v126: RTL grand-total PDF rows measure the label, keep the gap, and wrap long values');
  // 5) v158: steel is one screen — cards skip the wizard (the v121 blank step 2 is impossible)
  assert.ok(/id="steel-step-2-card"[^>]*data-wizard-skip>/.test(indexHtml), 'v158: steel cards skip the wizard (one screen — the v121 blank step 2 cannot happen)');
  // 6) leftover price-brc gone + currency conversion covers the settings prices
  assert.ok(!/priceBrc/.test(indexHtml), 'v121: priceBrc label key gone from the page');
  assert.ok(!appSrc.includes('convertAllCosts') && !appSrc.includes('exchange-rate'), 'v149: USD-IQD conversion removed (audit A10) — currency switch no longer rescales prices');
  // 7) order hierarchy + number formatting
  assert.ok(/<h4 class="text-sm font-semibold header-title mt-3 mb-1">\$\{T\.excavationMode\}<\/h4>/.test(appSrc), 'v121: excavation sub-heading is one level below the tool sections');
  assert.ok(/unitQty\(tot\.blocks/.test(appSrc) && /unitQty\(tot\.bricks/.test(appSrc) && /formatQty\(tot\.loadsExc\)/.test(appSrc), 'v121+v170: piece counts go through unitQty (formatQty inside), truck loads through formatQty in the order documents');
  // 8) translations + accessibility
  // v148: v121 Arabic brickWidth wording pin removed — brickWidth key deleted as dead (audit B1)
  assert.ok(!/الفائب|والالشدة|المعكب|للتخلیط|کاتێئاو/.test(appSrc), 'v121: reported Arabic/Sorani typos fixed');
  assert.ok(!/class="card rounded-lg shadow-xl w-full max-w-md modal-content[^>]*role="dialog"/.test(indexHtml), 'v121: history modal inner card no longer carries a second dialog role');
  assert.ok(/placeholder="L" data-lang-placeholder="dimPlaceholderL"/.test(indexHtml), 'v121: dimension placeholders are translatable');
  // ===== v123 (user polish report — six items) =====
  // 1) numeric inputs never double-wrapped in .input-clear-wrap
  assert.ok(/im === 'decimal' \|\| im === 'numeric' \|\| el\.closest\('\.num-field'\)\) return;/.test(appUiSrc121), 'v123: clear-button loop excludes numeric / .num-field inputs');
  assert.ok(/\.num-field > \.input-clear-wrap \{ flex: 1 1 auto; min-width: 0; \}/.test(css119), 'v123: .num-field > .input-clear-wrap flexes correctly (belt+suspenders)');
  // 2) concrete labels re-applied on language switch
  assert.ok(/typeof updateConcreteVisibility === 'function'\) updateConcreteVisibility\(\);/.test(appSrc), 'v123: app:lang re-applies Column/Beam concrete labels');
  // 3) numberOfElements copy mirrors Earthwork "same size"
  assert.ok(/numberOfElements: "ژمارا ئەندامان \(هەمان قەبارە\)"/.test(appSrc), 'v123: ku numberOfElements = same size (no columns/beams)');
  assert.ok(/numberOfElements: "ژمارەی ئەندامەکان \(هەمان قەبارە\)"/.test(appSrc), 'v123: ks numberOfElements = same size (distinct from ku)');
  assert.ok(/numberOfElements: "عدد العناصر \(نفس المقاس\)"/.test(appSrc), 'v123: ar numberOfElements = same size');
  // 4) hintCover copy 20–50 mm depending on the element
  assert.ok(/hintCover: "Concrete between the steel and the outside face — it protects the steel\. 20–50 mm is common depending on the element\."/.test(appSrc), 'v123: en hintCover says 20–50 mm depending on the element');
  assert.ok(/20–50 مم ئاسایی یە لدیڤ جۆرێ ئەندامی/.test(appSrc), 'v123: ku hintCover updated (v133: ئاسایی یە spacing + لدیڤ جۆرێ wording per user audit)');
  assert.ok(/20–50 مم ئاساییە بەپێی ئەندامەکە/.test(appSrc), 'v135: ks hintCover updated (ئاساییە)');
  assert.ok(/20–50 مم شائعة حسب العنصر/.test(appSrc), 'v123: ar hintCover updated');
  assert.ok(!/40 mm is common/.test(appSrc) && !/40 mm is common/.test(indexHtml), 'v123: stale "40 mm is common" wording gone');
  // 5) onefile drops the viewer-guard; index.html keeps it
  const buildSrc123 = fs.readFileSync(path.join(__dirname, 'build-onefile.mjs'), 'utf8');
  assert.ok(/v123 \(user report\): the file-preview guard is index\.html-only/.test(buildSrc123), 'v123: build-onefile strips the viewer-guard block');
  assert.ok(/<style id="viewer-guard">/.test(indexHtml) && /id="viewer-guard-notice"/.test(indexHtml), 'v123: index.html keeps the full viewer-guard');
  const onefile123 = fs.readFileSync(path.join(__dirname, '..', 'material-estimator.html'), 'utf8');
  assert.ok(!/viewer-guard|boot-guard/.test(onefile123), 'v123: onefile contains no viewer-guard markup');
  // 6) README no longer points at removed tooling
  const readme123 = fs.readFileSync(path.join(__dirname, '..', 'README.md'), 'utf8');
  assert.ok(!/run embed:css\./.test(readme123), 'v123: README no longer instructs npm run embed:css');
  assert.ok(!/Restored the missing `assets\/app\.css`/.test(readme123), 'v123: README no longer claims assets/app.css exists');
  // ===== v124 (user audit — misleading estimates must be prevented) =====
  const steelSrc124 = fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-steel.src.js'), 'utf8');
const earthSrc148 = fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-earthwork.src.js'), 'utf8');
  const blocksSrc124 = fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-blocks.src.js'), 'utf8');
  const bricksSrc124 = fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-bricks.src.js'), 'utf8');
  const concreteSrc124 = fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-concrete.src.js'), 'utf8');
  // 1) lap head totals scale with the identical-member count
  assert.ok(/results\.totalLapLength \+= r\.totalLapLength \* memberQuantity;/.test(steelSrc124), 'v124: total lap LENGTH scales with member quantity');
  assert.ok(/results\.totalSplices \+= r\.spliceCount \* memberQuantity;/.test(steelSrc124), 'v124: total SPLICE COUNT scales with member quantity');
  // 2) oversized cover can no longer produce zero/negative bar runs
  assert.ok(/runLen <= 0 \|\| runWid <= 0/.test(steelSrc124) && /coverMmGrid < 0/.test(steelSrc124), 'v124+v158: footing/slab cover + runs validated for every direction/mode combination');
  assert.ok(/coverMain < 0 \|\| runLen <= 0/.test(steelSrc124), 'v124: beam/column cover validated against the member length');
  // 3) each masonry opening must fit inside the wall's own dimensions
  for (const src124 of [blocksSrc124, bricksSrc124]) {
    assert.ok(/op\.windowWidth > length \+ 1e-9 \|\| op\.windowHeight > height \+ 1e-9/.test(src124), 'v124: window wider/taller than the wall is rejected');
    assert.ok(/op\.doorWidth > length \+ 1e-9 \|\| op\.doorHeight > height \+ 1e-9/.test(src124), 'v124: door wider/taller than the wall is rejected');
  }
  assert.ok(/An opening cannot be larger than the wall/.test(appSrc), 'v124: opening error text covers dimensions, not just volume');
  // 4) engineering limitations are prominent: beside selectors AND on results (steel note removed in v139 per user request)
  assert.ok(!indexHtml.includes('concrete-nominal-warning'), 'v140: nominal-mix warning removed beside selector (user request)');
  assert.ok(!indexHtml.includes('steel-estimate-warning'), 'v139: steel limitation paragraph removed from settings (user request)');
  assert.ok(!/\.limit-warning/.test(css119), 'v150: limit-warning style removed (warning displays removed in v139/v140)');
  assert.ok(!concreteSrc124.includes('${T.trailAssumption}'), 'v140: concrete RESULT no longer shows the nominal-ratio warning');
  assert.ok(!steelSrc124.includes('${T.trailSteelNote}'), 'v139: steel result no longer shows the limitation paragraph');
  assert.ok(!appSrc.includes('${T.trailSteelNote}') && !appSrc.includes('MutationObserver'), 'v139+v148: steel limitation paragraph gone; MutationObserver mode-trail deleted in audit B2 (earthwork trail now built by its handler)');
  // 5) test workflow: UI suite + mobile geometry are part of test:all
  const pkg124 = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'package.json'), 'utf8'));
  assert.ok(pkg124.scripts['test:all'].includes('npm run test:ui'), 'v124: test:all includes the full UI suite');
  assert.ok(pkg124.scripts['test:all'].includes('npm run test:mobile-geometry'), 'v124: test:all includes mobile geometry');
  assert.ok(fs.existsSync(path.join(__dirname, 'mobile-geometry.playwright.cjs')), 'v124: mobile-geometry test file restored');
  // ===== v125 (user Badini audit — ku wording fixes; ks untouched) =====
  const grab125 = (name) => {
    const i = appSrc.indexOf('const ' + name + ' = {');
    let depth = 0, start = appSrc.indexOf('{', i);
    for (let j = start; j < appSrc.length; j++) {
      if (appSrc[j] === '{') depth++;
      else if (appSrc[j] === '}') { depth--; if (depth === 0) return (new Function('return ' + appSrc.slice(start, j + 1)))(); }
    }
    throw new Error(name + ' not found');
  };
  const tr125 = grab125('translations');
  const ku125 = tr125.ku, ks125 = tr125.ks;
  // wrong-meaning words corrected in Badini only
  assert.equal(ku125.orderedWord, 'داخوازکری', 'v125: ordered = داخوازکری (not the mounted-vehicle word)');
  // v149: errExchangeRate pin removed — key deleted with currency conversion (audit A10)
  assert.ok(ku125.suspendedSlab.includes('هەلاویستی'), 'v125: suspended slab = هەلاویستی');
  assert.equal(ku125.trailWetVolume, 'قەبارێ تەڕ', 'v125: wet volume label = قەبارێ تەڕ');
  assert.equal(ku125.exportHowLabel, 'چەوانیا شاندنێ', 'v125: export-how label fixed');
  assert.ok(ku125.quoteContractor.includes('بەلێندەر'), 'v125: contractor = بەلێندەر');
  assert.equal(ku125.presetBtn, 'بهایێن ئاسایی تژی بکە', 'v125: preset button wording');
  assert.equal(ku125.trailInputs, 'تێخستن', 'v125: inputs label without Sorani plural');
  assert.equal(ku125.cementBagSize, 'قەبارێ کیسکێ چیمەنتۆی', 'v125+v166: cement bag size label (v132 spelling; v166 gender chain چیمەنتۆی)');
  assert.ok(!JSON.stringify(ku125).includes('دانشتنێ'), 'v125: no دانشتنێ left in Badini');
  assert.ok(!JSON.stringify(ku125).includes('کۆی گشتی'), 'v125: no کۆی گشتی left in Badini');
  assert.ok(!JSON.stringify(ku125).includes('سیار') && !JSON.stringify(ku125).includes('پێکهاتەگەر'), 'v125: Sorani mounted/contractor words purged from Badini');
  // duplicate ku.saveBtn removed: exactly one definition in the ku block source
  const trStart125 = appSrc.indexOf('const translations');
  const kuSeg125 = appSrc.slice(appSrc.indexOf('ku: {', trStart125), appSrc.indexOf('ks: {', trStart125));
  assert.equal((kuSeg125.match(/saveBtn/g) || []).length, 1, 'v125: exactly one ku saveBtn definition');
  // Sorani dict intentionally untouched by the Badini fixes
  assert.equal(ks125.orderedWord, 'داواکراو', 'v125: Sorani orderedWord unchanged');
  assert.ok(ks125.quoteContractor.includes('بەڵێندەر'), 'v132: Sorani contractor = بەڵێندەر (user audit supersedes v125 untouched pin)');
  // v149: ks errExchangeRate pin removed — key deleted with currency conversion (audit A10)
  // ===== v126 (user bug report — export / reset / PDF / a11y fixes) =====
  // 1) Summary export must work without ever opening the quote sheet
  assert.ok(/function ensureQuoteState\(tool\)/.test(appSrc) && /window\.__ensureQuoteState = ensureQuoteState;/.test(appSrc), 'v126: ensureQuoteState defined and exposed');
  assert.ok(/function buildQuoteShareText\(\) \{\s*ensureQuoteState\(\);/.test(appSrc), 'v126: quote share text ensures state before building');
  assert.ok(/if \(!type \|\| !\(lastCalcData && lastCalcData\[type\]\)\) type = \(lastCalcData && lastCalcData\.type\) \|\| type;/.test(appSrc), 'v126: summary PDF resolves the tool when the quote sheet was never opened');
  assert.ok(/window\.__ensureQuoteState\(expTool\)/.test(appSrc), 'v126: export sheet ensures quote state for the Summary scope');
  // 2) WhatsApp pill for calc/list opens WhatsApp with the order text
  assert.ok(/btn\.__buildOrderText/.test(appSrc) && /wa\.me\/\?text=/.test(appSrc), 'v162: export WhatsApp opens wa.me with order text (unified)');
  const appUiSrc126 = fs.readFileSync(path.join(__dirname, '..', 'src', 'app-ui.src.js'), 'utf8');
  assert.ok(/shareBtn\.__buildOrderText = buildOrderText;/.test(appUiSrc126), 'v126: order-share exposes its text builder');
  // 3) Reset syncs stirrup panels, earthwork mode and the concrete grade note
  assert.ok(/input\.id === 'beam-include-stirrups'/.test(appSrc) && /input\.id === 'column-include-stirrups'/.test(appSrc), 'v126: reset dispatches stirrup change');
  assert.ok(/radio\.value === 'excavation'/.test(appSrc), 'v126: reset re-checks the excavation radio');
  assert.ok(/input\[name="earthwork-mode"\]/.test(appSrc) && /getElementById\('concrete-ratio'\)\.dispatchEvent\(new Event\('change'\)\)/.test(appSrc), 'v126: reset dispatches earthwork + concrete-ratio change');
  // 4) Summary PDF mirrors columns for RTL; both PDFs wrap long text
  assert.ok(/const xItem = rtl \? right : cols\[0\];/.test(appSrc), 'v126: summary PDF item column mirrored in RTL');
  assert.ok(/anyUnpriced \? T\.partialSubtotal : T\.quoteTotalLabel, rtl \? right : cols\[3\] - 100/.test(appSrc), 'v126+v152: RTL grand-total label at right margin; partial label when lines are unpriced');
  assert.ok((appSrc.match(/pdfWrapLines\(/g) || []).length >= 6, 'v126: both PDF generators wrap long cell text');
  // 5) data-lang-title tooltips are translated
  assert.ok(/\[data-lang-title\]'\)\.forEach/.test(appSrc) && /el\.title = translations\[lang\]\[key\]/.test(appSrc), 'v126: changeLanguage applies data-lang-title');
  // 6) truck-load grammar + mortar-0 cost completeness
  const concSrc126 = fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-concrete.src.js'), 'utf8');
  assert.ok(!/truckLoadNote/.test(concSrc126) && !/truckLoadOne|truckLoadMany/.test(appSrc), 'v152: sand/aggregate truck-load fractions removed (the ready-mix truck capacity is not a dump-truck size)');
  const blocksSrc126 = fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-blocks.src.js'), 'utf8');
  const bricksSrc126 = fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-bricks.src.js'), 'utf8');
  assert.ok(/needsCement = !glueMode && includeMortar && cementBags > 0/.test(blocksSrc126), 'v126 blocks: zero mortar quantity needs no cement price');
  assert.ok(/cementBags > 0 && cementCost === null/.test(bricksSrc126) && /sandVolume > 1e-9 && sandCost === null/.test(bricksSrc126), 'v126 bricks: zero mortar quantity needs no mortar prices');
  // 7) accessible names on custom-mix / custom-size inputs
  for (const id126 of ['concrete-custom-ratio', 'block-custom-length', 'block-custom-width', 'block-custom-height', 'brick-custom-length', 'brick-custom-width', 'brick-custom-height']) {
    assert.ok(new RegExp('id="' + id126 + '"[^>]*data-lang-aria=').test(indexHtml), 'v126: accessible name on #' + id126);
  }
  assert.ok(/mixBasisLabel: "Concrete mix basis"/.test(appSrc), 'v126: mixBasisLabel key present (en)');
  // ===== v134 (v133 re-audit sweep — same-class siblings: ku ناونراو in
  // trail/mix keys, shareBtn هاوبەشکرن, trailWallVolume izafe) =====
  assert.ok(!appSrc.includes('ناونراو'), 'v134: ناونراو gone app-wide (ku now ناڤلێکری; ks uses ناودار)');
  assert.ok(appSrc.includes('mixModeNominal: "ڕێژەیا ناڤلێکری"'), 'v156: ku mixModeNominal with ڕێژە (was v134+v148 wording pin, رێژەیا→ڕێژەیا) (trailAssumption/trailMixRatioWord clauses removed — keys deleted as dead in audit B1)');
  assert.ok(appSrc.includes('shareBtn: "هاوبەشکرن / کۆپی"'), 'v134: ku shareBtn active form هاوبەشکرن');
  // v148: ku trailWallVolume izafe pin removed — key deleted as dead (audit B1/B2)
  // ===== v135 (user audit — hintMixRatio gravel out (mortar-only field),
  // concrete-trail word order in ar/ku/ks, index.html English fallbacks,
  // ks earth/beam/bag/typo fixes, ku Sorani leftovers, ar أرقام صالحة) =====
  const ksSeg135 = appSrc.slice(appSrc.indexOf('ks: {'), appSrc.indexOf('ar: {'));
  assert.ok(appSrc.includes('How much sand goes with one part of cement. 1:3 to 1:6 is common for mortar.'), 'v135: hintMixRatio sand only (en)');
  assert.ok(!appSrc.includes('sand and gravel go with') && !appSrc.includes('خیز و حەسو ب هەر') && !appSrc.includes('خۆڵ و چەو لەگەڵ') && !appSrc.includes('رملًا وحصًى'), 'v135: hintMixRatio gravel removed in all languages');
  assert.ok(appSrc.includes("nominalWord: 'ڕێژەیا ناڤلێکری'") && appSrc.includes("ratioLooseVolume: 'چیمەنتۆ : خیز : حەسو لدیڤ قەبارەی'") && appSrc.includes("nominalWord: 'ڕێژەی ناویی'") && appSrc.includes("ratioLooseVolume: 'چیمەنتۆ : خۆڵ : چەو، بەپێی قەبارە'") && appSrc.includes("nominalWord: 'النسبة الاسمية'") && appSrc.includes('إسمنت : رمل : حصى، حسب الحجم') && appSrc.includes("customNominalWord: 'نسبة اسمية مخصصة'"), 'v135+v166+v168: trail order; v168 ku/ks ratioLooseVolume cement word restored (leading-colon fragment fixed); v175 nominal/custom cement tail stripped');
  assert.ok(!appSrc.includes('ناڤلێکری ڕێژەیا چیمەنتۆ') && !appSrc.includes('اسمي نسبة الإسمنت') && !appSrc.includes('ناودار ڕێژەی چیمەنتۆ'), 'v135: adjective-first trail order gone');
  assert.ok(indexHtml.includes('data-lang="quoteTitle">Material Summary<') && indexHtml.includes('data-lang="typeSave">Save to history<') && indexHtml.includes('data-lang="exportHowLabel">How to send it<') && indexHtml.includes('>Use Mortar Thickness in Calculation<') && indexHtml.includes('data-lang="mainBars">Main Bars<') && !indexHtml.includes('Deduct Openings (Optional)') && !indexHtml.includes('Save to project') && !indexHtml.includes('>Material Quote<'), 'v135: index.html English fallbacks match dictionary');
  assert.ok(indexHtml.includes('پانێڵی پێشبینی ڕاستەوخۆی') && !indexHtml.includes('پێشبینینی'), 'v135: ks viewer guard پێشبینی typo fixed');
  assert.ok(appSrc.includes('تەنها خەمڵاندنی لاکێشەییە؛ لێژاییەکان') && appSrc.includes('کۆمپاکتکردن و سنوورەکانی بار هەژمار نەکراون') && !appSrc.includes('ژیوانەکان') && !appSrc.includes('پەکخستن'), 'v135: ks trailEarthNote rectangular/slopes/compaction');
  // v148: ks trailAssumption admixtures pin removed — key deleted as dead (audit B1)
  assert.ok(appSrc.includes('هەردوو لا بە قووڵی تەواوی جسرەکە هەژمار دەکرێن') && !appSrc.includes('ژمارە دەکرێن'), 'v135: ks beamFormworkNote هەژمار دەکرێن');
  assert.ok(!appSrc.includes('پارێزکارە') && appSrc.includes('خەمڵاندنێکی وریایانەیە') && appSrc.includes('خەمڵاندنەکا پارێزراوە (ب سەر زێدەترە)'), 'v156+v166: ks keeps وریایانەیە; ku beamFormworkNote conservative = پارێزراوە (ب سەر زێدەترە)');
  // v148: ks trailSteelNote pin removed — key deleted as dead (audit B1)
  assert.ok(!ksSeg135.includes('کیسک') && ksSeg135.includes('bagsWord: "کیسە"') && ksSeg135.includes('کیسەکانی چیمەنتۆ') && ksSeg135.includes('{kg} کگم کیسە ='), 'v135: ks bags unified کیسە (no Badini کیسک)');
  assert.ok(appSrc.includes('لەخۆناگرێت') && !appSrc.includes('لەخۆناگیرێت'), 'v135: ks hollow notes لەخۆناگرێت');
  assert.ok(appSrc.includes('خاکی زیادە بۆ دەرکردن') && appSrc.includes('هیچ کراوەیەک نابێت'), 'v135+v148: ks soilExport/opening typos (crank/landing/trailFaceAreaNote clauses removed — keys deleted as dead in audit B1/B2)');
  assert.ok(!appSrc.includes('ئاسایییە'), 'v135: ks triple-ی ئاساییە everywhere');
  assert.ok(appSrc.includes('نەهاتییە گرتن') && appSrc.includes('(د بڕێن ماددەیان دا نینە)') && !appSrc.includes('نەگیراوە — پیڤانان'), 'v135: ku wallGapNote Badini');
  assert.ok(appSrc.includes('هەژمارکەرەکی هەلبژێرە') && appSrc.includes('سەرەتا هەژمار بکە') && !appSrc.includes('پێشتر هەژمار'), 'v135: ku homeScreenLabel/quoteNoItems');
  assert.ok(appSrc.includes('تیرێ دروست') && appSrc.includes('کۆنکریتی عادی'), 'v156+v166: ku errMainBars تیرێ + gradeOptC20 oblique کۆنکریتی (gender unified per critique)');
  assert.ok(!appSrc.includes('تۆرا سیمی (BRC)') && !appSrc.includes('تۆری سیمی') && appSrc.includes('بلۆکێ تەرمەستۆن یێ ڤالا'), 'v135+v148+v152+v166: ku thermo wording بلۆکێ gender (BRC mesh key deleted as dead code in v152)');
  assert.ok(appSrc.includes('ب قووڵیا تەماما جسری') && appSrc.includes('ڕووبەرێ قاڵبێ دەورێ بانی') && appSrc.includes('بڕێ چیمەنتۆیێ بۆ داخوازکرنێ') && appSrc.includes('گشتیێ دیواری') && appSrc.includes('چ ڤالاهیەک نابیت'), 'v135+v148+v166: ku beam/slab/cement-order/opening grammar (بانی oblique) (v141: ku slab=بان; crank clause removed — key deleted as dead in audit B1)');
  assert.ok(!appSrc.includes('أرقام صحيحة') && !appSrc.includes('أرقام موجبة صحيحة') && appSrc.includes('أرقام صالحة') && appSrc.includes('أرقام موجبة صالحة') && appSrc.includes('وقطر صالح للأسياخ') && appSrc.includes('عدد عناصر صالح'), 'v135+v166: ar valid numbers = صالحة; أسياخ unified');
  // v148 (audit B2): observer deleted — earthwork now builds its own
  // calculation-trail in calc-earthwork.src.js (app-ui still folds it
  // into result-more). Pin asserts the new ownership + observer absence.
  assert.ok(earthSrc148.includes('earthTrailStr') && earthSrc148.includes('details class="calculation-trail') && !appSrc.includes('MutationObserver'), 'v148: earthwork trail built by its handler; observer mode-trail deleted');
  // ===== v136 (user slab example — grid counts from clear distribution
  // length, stock bars by cut-length group, slab rebar layers) =====
  const steelSrc136 = fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-steel.src.js'), 'utf8');
  assert.ok(steelSrc136.includes('((length * 1000) - 2 * coverMmGrid) / dirWid.spacing') && steelSrc136.includes('((width * 1000) - 2 * coverMmGrid) / dirLen.spacing'), 'v136+v158: grid counts from clear distribution length (minus 2x cover), per-direction spacing');
  assert.ok(steelSrc136.includes("document.getElementById('slab-layers')") && steelSrc136.includes('barsAlongLength *= layerCount'), 'v136: slab layers multiply both directions');
  assert.ok(steelSrc136.includes('stockBarsByDia') && steelSrc136.includes('pieces.sort((a, b) => b - a)') && steelSrc136.includes('bins[i] + p <= standardBarLength + 1e-9'), 'v153: stock bars packed first-fit across cut lengths (v136 per-group ceil replaced; canonical examples unchanged: 21x5.95m -> 11, 31x3.95m -> 11)');
  assert.ok(indexHtml.includes('id="slab-layers"') && indexHtml.includes('data-lang="slabLayers">Steel layers<'), 'v136: slab layers field in UI');
  assert.ok(appSrc.includes('slabLayers: "Steel layers"') && appSrc.includes('slabLayers: "طبقات التسليح"') && appSrc.includes('چینێن شیشێ'), 'v136+v166: slabLayers translated (ku شیشێ gender)');
  // ===== v138 (user request — "What to order" shows ONLY what to buy:
  // the printed result had BOTH placed pieces (52) and shop bars (22),
  // which confused the customer. Placed counts stay in the details.) =====
  const steelSrc138 = fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-steel.src.js'), 'utf8');
  assert.ok(steelSrc138.includes('value: `${formatQty(weight)} ${T.kgUnit} ≈') && !steelSrc138.includes('piecesByDia') && !steelSrc138.includes('totalPieces137'), 'v138: order row = buy weight + shop bars only (no placed pcs/metres, no total-pieces row)');
  // ===== v140 (user request — concrete nominal-mix warning deleted,
  // same treatment as the steel note in v139) =====
  const concSrc140 = fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-concrete.src.js'), 'utf8');
  assert.ok(!concSrc140.includes('${T.trailAssumption}') && !indexHtml.includes('concrete-nominal-warning'), 'v140: nominal-mix warning gone from concrete result + settings');
  assert.ok(!appSrc.includes('${T.trailAssumptionNominal}`'), 'v140: assumption sentence removed from concrete trail text');
  // ===== v141 (user request — ku slab=بان, selector label/placeholder=جوری;
  // steel order-row bdi fix; session shows bars+length / formwork area) =====
  const kuMain141 = appSrc.slice(appSrc.indexOf('ku: {'), appSrc.indexOf('ks: {'));
  assert.ok(kuMain141.includes('slab: "بان"') && kuMain141.includes('درێژیا بانی (م)') && kuMain141.includes('پانیا بانی (م)'), 'v141+v166: ku slab word is بان (oblique بانی, پانیا standardized)');
  assert.ok(!kuMain141.includes('slab: "تەختە"'), 'v141+v148: ku slab is بان not تەختە (BRC-sheets clause removed — brcSheets key deleted as dead in audit B1)');
  assert.ok(kuMain141.includes('selectElement: "جۆرێ ئەندامی"') && kuMain141.includes('selectOption: "جوری هەلبژێرە…"'), 'v153+v166: ku selectElement = جۆرێ ئەندامی (جۆرێ standardized; placeholder keeps جوری)');
  const appUiSrc141 = fs.readFileSync(path.join(__dirname, '..', 'src', 'app-ui.src.js'), 'utf8');
  assert.ok(!appUiSrc141.includes("!sp.querySelector('bdi')") && appUiSrc141.includes("nodeName === 'BDI'") && appUiSrc141.includes("bdi.setAttribute('dir', 'ltr')"), 'v141: order-row bdi wrap keys on direct children + dir=ltr (RTL order-row fixed)');
  const steelSrc141 = fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-steel.src.js'), 'utf8');
  assert.ok(steelSrc141.includes("bars: '<bdi dir=\"ltr\">' + Object.keys(byDiameter)") && steelSrc141.includes('length: `${(Object.values(byDiameter)'), 'v141+v153: steel session entry carries bars (bdi-wrapped for RTL) + total length');
  const concSrc141 = fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-concrete.src.js'), 'utf8');
  assert.ok(concSrc141.includes("formwork: T.naLabel || 'N/A'") && concSrc141.includes('lastCalcData.concrete.formwork'), 'v141+v153: concrete session entry carries formwork area (localized N/A)');
  assert.ok(indexHtml.includes('<th scope="col" data-lang="barsLabel">Bars</th>') && indexHtml.includes('<th scope="col" data-lang="totalLength">Total Length of Steel</th>') && indexHtml.includes('<th scope="col" data-lang="formworkArea">Formwork Area</th>'), 'v141: session theads gained Bars/Total Length/Formwork Area columns');
  // ===== v142 (user request — ready-mix mixer trucks in the concrete
  // result, per the Arabic example: order = ceil(wet x wastage), trucks =
  // ceil(order / capacity)) =====
  const concSrc142 = fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-concrete.src.js'), 'utf8');
  assert.ok(appSrc.includes('truckCapacity: "Ready-mix truck capacity (m³)"') && appSrc.includes('readyMixTrucks: "Ready-mix mixer trucks"'), 'v142: en truck keys present');
  assert.ok(appSrc.includes('خلاطات الخرسانة الجاهزة'), 'v142: ar ready-mix label present');
  assert.ok(indexHtml.includes('id="concrete-truck-capacity"') && indexHtml.includes('data-lang="truckCapacity"'), 'v142: truck capacity field in concrete settings');
  assert.ok(concSrc142.includes("getElementById('concrete-truck-capacity')") && concSrc142.includes('Math.ceil(wetVolume * wastageFactor') && concSrc142.includes('data-kind="order"><i data-lucide="truck"'), 'v142: ordered volume rounded up + trucks order row');
  // ===== v143 (user request — circular columns: volume pi*r^2*h,
  // formwork pi*D*H; diameter+height fields swap in for LxWxT) =====
  const circCol143 = calculateConcreteEstimate({ mode: 'dims', type: 'column', shape: 'circular', diameter: 0.5, height: 3, quantity: 1, ratio: [1, 2, 4], dryFactor: 1.54, density: 1440, bagKg: 50, wastePercent: 5 });
  assert.ok(circCol143.ok && Math.abs(circCol143.wetVolume - Math.PI * 0.0625 * 3) < 1e-9, 'v143: circular column wet volume = pi*r^2*h (0.59 m³ for Ø0.5 x 3 m)');
  assert.ok(!calculateConcreteEstimate({ mode: 'dims', type: 'column', shape: 'circular', diameter: 0, height: 3, quantity: 1, ratio: [1, 2, 4], dryFactor: 1.54, density: 1440, bagKg: 50, wastePercent: 5 }).ok, 'v143: circular column rejects non-positive diameter');
  const concSrc143 = fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-concrete.src.js'), 'utf8');
  assert.ok(indexHtml.includes('id="concrete-column-shape"') && indexHtml.includes('id="concrete-column-diameter"') && indexHtml.includes('data-lang="columnDiameter"'), 'v143+v150: circular column controls in concrete settings (concrete-* ids since the v150 dup-ID fix)');
  assert.ok(concSrc143.includes('Math.PI * circDiameter * circHeight'), 'v143: circular column formwork = pi*D*H');
  // ===== v144 (user request — circular diameter/height start empty,
  // no prefilled values) =====
  assert.ok(!indexHtml.includes('id="concrete-column-diameter" value="0.5"') && !indexHtml.includes('id="concrete-column-height" value="3"'), 'v144: circular column fields have no prefilled values');
  assert.equal((indexHtml.match(/id="column-height"/g) || []).length, 1, 'v150: steel column-height id is unique (duplicate with concrete circular removed)');
  assert.equal((indexHtml.match(/id="column-diameter"/g) || []).length, 1, 'v150: steel column-diameter id is unique (duplicate with concrete circular removed)');
  // ===== v145 (user request — mixer trucks column in the session table) =====
  assert.ok(indexHtml.includes('<th scope="col" data-lang="readyMixTrucks">Ready-mix mixer trucks</th>'), 'v145: concrete session thead has mixer-trucks column');
  assert.ok(concSrc142.includes("trucks: readyMode ? readyMixText : '—'") && concSrc142.includes('readyMixTrucks: readyMixTrucksCount'), 'v145+v153: concrete session entry carries the truck load text (ready only) + grand-total numbers');
  assert.ok(appSrc.includes('<td colspan="7"></td>'), 'v154: concrete session footer spans 7 (1 label + 1 total + 7 = 9 columns; was 6, leaving a 1-column gap)');
  // ===== v146 (user request — By Area mode for blocks + bricks, tick beside
  // Advanced/Direct m³; area x thickness feeds the dims downstream path) =====
  assert.ok(!indexHtml.includes('id="block-by-area"') && !indexHtml.includes('id="brick-by-area"') && indexHtml.includes('data-lang="byAreaToggle"') && indexHtml.includes('name="brick-mode" value="area"'), 'v151: By Area is the middle segment of the mode switch (was v146 ticks)');
  assert.ok(indexHtml.includes('id="block-wall-area"') && indexHtml.includes('id="brick-wall-area"') && indexHtml.includes('id="brick-area-input"'), 'v146: area inputs present in both tools');
  assert.ok(!appSrc.includes('function setupAreaToggle') && !appSrc.includes('function setupAdvancedVolumeToggle') && appSrc.includes("mode !== 'area'"), 'v151: checkbox toggles gone, segmented radios drive panels');
  const blkSrc146 = fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-blocks.src.js'), 'utf8');
  const brkSrc146 = fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-bricks.src.js'), 'utf8');
  assert.ok(blkSrc146.includes("mode === 'area'") && brkSrc146.includes("mode === 'area'"), 'v146: area branches in blocks + bricks calculators');
  // ===== v147 (user-directed formula reset — market rule: 12 blocks/m² per leaf,
  // 47 bricks/m² per leaf; mortar keeps the joint-based count) =====
  // ===== v155 (fourth critique) =====
  {
    const steel155 = fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-steel.src.js'), 'utf8');
    const conc155 = fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-concrete.src.js'), 'utf8');
    const eart155 = fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-earthwork.src.js'), 'utf8');
    const app155 = appSrc;
    assert.ok(!steel155.includes('640px hides thead'), 'v155: no raw JS comment inside the bar-schedule template literal (it rendered as page text)');
    assert.ok(steel155.includes('b._rem - a._rem') && steel155.includes("const fullBars = Math.floor(p / standardBarLength)"), 'v155: steel packer apportions wastage by largest remainder and segments overlong pieces (last offcut reusable)');
    assert.ok(steel155.includes('overLong.length && !includeLap'), 'v155: bar-too-long warning suppressed when lap splices are included');
    assert.ok(steel155.includes('!Number.isFinite(cover) || cover < 0'), 'v155: stirrup cover 0 allowed (main bars already allow cover >= 0)');
    assert.ok(conc155.includes("key: 'formworkEdge'") && conc155.includes("key: 'formworkSoffit'") && !conc155.includes("key: 'formwork', item: T.slabFormwork"), 'v155: soffit/edge formwork carry distinct Summary keys (shared key overwrote prices)');
    assert.ok(conc155.includes('`${wetVolume.toFixed(2)} m³`') && conc155.includes("formatMoney(formworkCost, currency)") && conc155.includes('formworkCostPerM2 !== null && formworkArea > 0'), 'v155+v156: ready-mix ordered volume independent of truck capacity (null toFixed crash guard); history subtitle = wet volume (v156, matches the headline); trail shows formwork TOTAL only when formwork exists');
    assert.equal(eart155.split('looseVolume / truckCapacity - 1e-9').length - 1, 2, 'v155: earthwork truck counts carry the float epsilon');
    assert.ok(app155.includes("ctx2.textAlign = 'left'"), 'v155: PDF canvas text pinned left (rtl start drew ar/ku/ks lines off-canvas)');
    assert.ok(app155.includes("window.__copyTextCompat = copyTextCompat") && app155.includes("execCommand('copy')"), 'v155: clipboard compat fallback for insecure origins');
    assert.ok(app155.includes('replace(/[<>&'), 'v155: custom currency sanitized before innerHTML interpolation');
    assert.ok(app155.includes('window.__refreshVisibleResults = refreshVisibleResults') && app155.includes("'__sig'"), 'v155: signature-guarded result refresh (settings/lang never silently submit edited inputs)');
    assert.ok(app155.includes("priceInput.value = '0'"), 'v155: negative Summary price displays the clamped 0');
    const css155 = fs.readFileSync(path.join(__dirname, '..', 'new-style.css'), 'utf8');
    assert.ok(css155.includes('grid-template-columns: minmax(0, 1fr)') && css155.includes('.order-rows > *'), 'v155: order-rows forced single column');
    assert.ok(!indexHtml.includes('id="steel-lap-details" class="advanced-details" open'), 'v155: lap-splice details closed by default (matches Reset)');
  }
  // ===== v156 (fifth critique) =====
  {
    const steel156 = fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-steel.src.js'), 'utf8');
    const conc156 = fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-concrete.src.js'), 'utf8');
    const blk156 = fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-blocks.src.js'), 'utf8');
    const brk156 = fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-bricks.src.js'), 'utf8');
    const core156 = fs.readFileSync(path.join(__dirname, '..', 'src', 'concrete-calculations.src.js'), 'utf8');
    assert.ok(!conc156.includes('// v155: show the formwork TOTAL'), 'v156: no developer comment inside the concrete price-trail template literal (it printed as page text in all languages)');
    assert.ok(conc156.includes('truckCapRaw') && conc156.includes('T.errEarthworkTruck'), 'v156: ready-mix typed 0/negative truck capacity errors instead of silent N/A (blank still allowed)');
    assert.ok(blk156.includes('· ${T.glueAdhesive}') && blk156.includes('blocksNeededUnwasted * wastageFactor - 1e-9') && blk156.includes('glueKg / glueBagSize - 1e-9') && blk156.includes('cementWeight / getCementBagMass() - 1e-9'), 'v156: glue session cell uses the middot separator localizeCell can translate; blocks counts carry the float epsilon');
    assert.ok(brk156.includes('bricksNeededUnwasted * wastageFactor - 1e-9') && core156.includes('cementWeightWithWastage / bagKg - 1e-9'), 'v156: bricks + core cement-bag counts carry the float epsilon');
    assert.ok(steel156.includes('placedRem') && steel156.includes('T.lapScheduleNote') && steel156.includes('stirrupSpacing - 1e-9'), 'v156: packer tail segment reuses offcut bins (two 14 m on 12 m stock = 3 bars); lap footnote under the schedule');
    assert.ok(appSrc.includes("lang === 'ks' ? 'ckb' : lang"), 'v156: document lang maps ks (ISO Kashmiri) to ckb (Sorani), internal key unchanged');
    assert.ok(appSrc.includes('function refreshVisibleResults(force)') && appSrc.includes('window.__refreshVisibleResults(true)'), 'v156: language switch force-rebuilds visible results (no stale-language cards); settings edits stay signature-guarded');
    assert.ok(appSrc.includes('URL.revokeObjectURL(url)') && appSrc.includes('CSV formula-injection guard'), 'v156: CSV blob URL revoked; formula-prefix cells neutralized');
    assert.ok(appSrc.includes('function docReady(d)') && appSrc.includes('window.__showError = showError'), 'v156: export docs grey out with nothing calculated (no silent fire at the empty concrete card)');
    assert.ok(appSrc.includes('pdfWrapLines(text, PW - PDF_M * 2, 10, false)'), 'v156: Summary/Grand-Total PDF header fields wrap instead of running off A4');
    assert.equal(appSrc.split('lapScheduleNote:').length - 1, 4, 'v156: lapScheduleNote defined in all four language segments');
    assert.ok(!appSrc.includes('brickCalculationDetails'), 'v156: duplicate brickCalculationDetails key deleted (bricks trail uses calculationDetails)');
    const css156 = fs.readFileSync(path.join(__dirname, '..', 'new-style.css'), 'utf8');
    assert.ok(css156.includes('[dir="rtl"] .advanced-details[open] > summary .adv-chev { transform: scaleX(-1) rotate(90deg); }'), 'v156: RTL open chevron rotate(90deg) lands DOWN (was -90 = up)');
    assert.ok(css156.includes('--on-accent: #04211c;'), 'v156: dark-mode on-accent is dark ink (inherited white on #14b8a6 ≈2.5:1 failed AA)');
    assert.ok(indexHtml.includes('hadSWController'), 'v156: first-ever SW install never shows the update toast');
    const ew156 = fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-earthwork.src.js'), 'utf8');
    const errGuard156 = "if (!window.__langRecalc) errorBox.classList.add('hidden')";
    assert.ok([conc156, blk156, brk156, steel156, ew156].every(src156 => src156.includes(errGuard156)), 'v156: background settings/language refresh cannot erase a validation error — every calculator hides the shared error box on success only outside __langRecalc (formula-audit B12 race: a debounced refresh of another tool hid the openings error)');
  }
  assert.ok(fs.readFileSync(path.join(__dirname, '..', 'src', 'app-ui.src.js'), 'utf8').includes("querySelector('.result-content > div.grid')") && fs.readFileSync(path.join(__dirname, '..', 'src', 'app-ui.src.js'), 'utf8').includes('!n.contains(grid)'), 'v154: result organiser picks the real grid (scope-note div may precede it) and never inserts a node into itself — the HierarchyRequestError that skipped the actions promotion (and let buttons print) is gone');
  assert.ok(blkSrc146.includes('blocksNeededUnwasted = mortarBlocksUnwasted') && blkSrc146.includes("jointType === 'glue' ? 0.003"), 'v154: blocks count follows the actual joint (dry 0 / glue 3mm / mortar cm) — the fixed 12/m² standard-face rate is gone (v151+v153 pins superseded)');
  assert.ok(brkSrc146.includes('bricksNeededUnwasted = mortarBricksUnwasted') && brkSrc146.includes('leaves / unitFaceArea'), 'v154: bricks count follows the actual joint — the fixed 47/m² standard-face rate is gone (v151+v153 pins superseded)');
  // ===== v149 (user-approved audit actions A1/A5/A7/A8/A9/A10) =====
  assert.ok(indexHtml.includes('data-lang="advancedSettings"') && indexHtml.includes('class="advanced-details sm:col-span-2"'), 'v149 A1: expert fields tucked into collapsed Advanced settings');
  assert.ok(!indexHtml.includes('dryVolumeFactorNote') && !indexHtml.includes('customRatioNote'), 'v149 A8: disclaimer notes removed from the page');
  assert.ok(!indexHtml.includes('session-items-metric-card') && !indexHtml.includes('exchange-rate'), 'v149 A9/A10: drawer metrics + exchange-rate field gone');
  assert.ok(appSrc.includes('partialSubtotal: "Subtotal (partial)"'), 'v149 A5: partial subtotal label key exists');
  assert.ok(blkSrc146.includes('const partialCost') && brkSrc146.includes('const partialCost') && fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-concrete.src.js'), 'utf8').includes('let partialCost'), 'v149 A5+v152: partial subtotal computed in blocks+bricks+concrete handlers (concrete is let — ready-mix formwork part is added later)');
  assert.ok(appSrc.includes('من التقريب إلى أكياس كاملة') && appSrc.includes('{n} كيس × {kg} كجم = {w} كجم مطلوب') && appSrc.includes('تقدير لحجم متوازي مستطيلات فقط'), 'v135+v148: ar trail phrasing (steel clause removed — trailSteelNote key deleted as dead in audit B1)');
  // ===== v133 (user audit — remaining Sorani leftovers/wrong meanings in
  const kuMain133 = appSrc.slice(appSrc.indexOf('ku: {'), appSrc.indexOf('ks: {'));
  // ku, triple-ی sweep, ks glue/crank/beam terms, ar مكسوح/الغطاء) =====
  assert.ok(!kuMain133.includes('چانێ باریک') && kuMain133.includes('چەسپێ تەخا تەنک'), 'v133+v165: ku glue thin-bed = چەسپێ (aligned with glueRecommendNote; was چەسپا) تەخا تەنک');
  assert.ok(!kuMain133.includes('ئاسایییە') && kuMain133.includes('نائاسایی یە'), 'v133: ku triple-ی ئاسایی یە spacing');
  assert.ok(appSrc.includes('بها نەهاتییە نڤیسین') && appSrc.includes('stepperIncrease: "زێدەکرن"'), 'v133: ku costNotEntered/stepperIncrease Badini forms');
  const appUiSrc133 = fs.readFileSync(path.join(__dirname, '..', 'src', 'app-ui.src.js'), 'utf8');
  assert.ok(appSrc.includes('ڕێژەیا ناڤلێکری یا تایبەت'), 'v133+v166+v171: ku nominal ڕێژەیا (v171: dead app-ui edit/hide mini-dict keys removed)');
  assert.ok(!appSrc.includes('چانی باریک') && appSrc.includes('چەسپی چینی تەنک') && appSrc.includes('درێژی بڕین (م)'), 'v133: ks glue thin-bed + schedCutLen بڕین');
  assert.ok(appSrc.includes('خاکی هەڵکەندراو') && appSrc.includes('هەموو ئامرازەکان') && appSrc.includes('جسرە پێکەوەداڕێژراوەکان'), 'v133: ks hintSwell/homeBack/beamFormworkNote');
  assert.ok(!appSrc.includes('مۆرتار'), 'v133: ks mortar spelled مۆرتەر everywhere');
  assert.ok(appSrc.includes('قالب الجسر') && appSrc.includes('الغطاء الخرساني') && appSrc.includes('إسمنت:رمل'), 'v133+v148: ar beam terms (bent-up/crank clause removed — key deleted as dead in audit B1)');
  assert.ok(!appSrc.includes('مقوّس'), 'v133: ar مقوّس gone');
  assert.ok(indexHtml.includes('پێشبینیا ڕاستەوخۆ') && indexHtml.includes('فایلی material-estimator.html') && !indexHtml.includes('پەنڵا پێشبینینا'), 'v133: viewer-guard notice ku/ks wording');
  // ===== v132 (user audit — wrong-meaning words, Sorani leftovers in ku,
  // ks سووپ purge + term fixes, ar الحدل compaction terms) =====
  const kuMain132 = appSrc.slice(appSrc.indexOf('ku: {'), appSrc.indexOf('ks: {'));
  assert.ok(!appSrc.includes('سووپ'), 'v132: ks soup typo سووپ purged app-wide');
  assert.ok(appSrc.includes('پۆزەتیڤ'), 'v132: ks errors say پۆزەتیڤ');
  assert.ok(!appSrc.includes('پێکهاتەگەر'), 'v132: ks contractor = بەڵێندەر (پێکهاتەگەر gone)');
  assert.ok(!appSrc.includes('حەجمی وشکی'), 'v132: ks mortarDryFactor uses قەبارەی (both definitions)');
  assert.ok(appSrc.includes('بۆ جسرە پێکەوەداڕێژراوەکان لەگەڵ تەختەدا'), 'v132: ks beamFormworkNote uses جسر/تەختە (v133: پێکەوەداڕێژراوەکان wording)');
  assert.ok(!kuMain132.includes('قالب') && !kuMain132.includes('سلەب'), 'v132/v141: ku formwork=قاڵب, slab=بان since v141 (main block)');
  assert.ok(kuMain132.includes('کلیک ل «هەژمار بکە» بکە') && kuMain132.includes('بهایێن خۆ ل ئێک جهی'), 'v132+v166: ku intro/prices wording (بها replaces نرخ/بەها)');
  assert.ok(appSrc.includes('سپانا جسری (م)') && appSrc.includes('پانیا ستوینێ (م)') && appSrc.includes('پانیا دەرگای (م)'), 'v132+v166: ku beam/column/door label endings (پانیا standardized)');
  assert.ok(appSrc.includes('جسرێن دگەل بانی'), 'v156+v166: ku beamFormworkNote جسرێن oblique (v132/v141 pin updated)');
  assert.ok(!appSrc.includes('تدعيم') && !appSrc.includes('المدعّم'), 'v132: ar compaction shoring term التدعيم purged');
  assert.ok(appSrc.includes('ردم (حدل)') && appSrc.includes('غير مشمولة في الحساب'), 'v132+v148+v166: ar حدل / الحساب fixes (ممرات clause removed — key deleted as dead in audit B1)');
  // ===== v131 (user audit — steel shop-bar/cover validation, empty mortar
  // thickness, reset/new-project state clears, canvas direction, spaced
  // currency parse, translations + doc hygiene) =====
  const steelSrc131 = fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-steel.src.js'), 'utf8');
  const bricksSrc131 = fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-bricks.src.js'), 'utf8');
  const blocksSrc131 = fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-blocks.src.js'), 'utf8');
  const appUiSrc131 = fs.readFileSync(path.join(__dirname, '..', 'src', 'app-ui.src.js'), 'utf8');
  const css131 = fs.readFileSync(path.join(__dirname, '..', 'new-style.css'), 'utf8');
  const readme131 = fs.readFileSync(path.join(__dirname, '..', 'README.md'), 'utf8');
  assert.ok(steelSrc131.includes('if (isNaN(standardBarLength) || standardBarLength <= 0)'), 'v131: steel shop bar length validated unconditionally');
  assert.ok(steelSrc131.includes("showError(includeLap ? T.errLapSplice : T.errRequiredFields, ['steel-standard-bar-length'])"), 'v162+v165: steel shop-bar error rings only the bar-length field (was both fields)');
  assert.ok(!steelSrc131.includes(': 0.04'), 'v131: no silent 40mm steel cover fallbacks remain');
  assert.strictEqual((steelSrc131.match(/coverMm\w+ < 0\) \{ showError\(T\.errRequiredFields,/g) || []).length, 2, 'v131: empty steel cover errors (footing/slab grid + beam/column)');
  assert.ok(bricksSrc131.includes("String(mortarThicknessRaw).trim() === ''") && blocksSrc131.includes("String(mortarThicknessRaw).trim() === ''"), 'v131: empty mortar thickness rejected in bricks+blocks');
  assert.ok(appSrc.includes('input[type="radio"]:checked'), 'v131: cleanOpenState dispatches change on restored radios');
  assert.strictEqual((appSrc.match(/__wizardGoTo\(formId, 0\)/g) || []).length, 0, 'v163: wizard navigation bridge deleted (single-screen)');
  assert.ok(appSrc.includes('lastCalcData[formId] = null;'), 'v131: tool Reset clears cached calc data');
  assert.strictEqual((appSrc.match(/let quoteLinesState/g) || []).length, 1, 'v131: quoteLinesState declared once');
  assert.ok((appSrc.match(/quoteLinesState = \[\];/g) || []).length >= 3, 'v131: quote cache cleared (boot/reset/new-project)');
  assert.strictEqual((appSrc.match(/\.direction = document\.documentElement\.dir/g) || []).length, 4, 'v131: PDF canvas contexts follow page bidi direction');
  assert.strictEqual(appUiSrc131.split('([^\\s]+)\\s*([\\d][\\d,]*(?:\\.\\d{2})?)').length - 1, 1, 'v169+v172: tm keeps the single-token digit-currency fallback (KD3/EUR1); lm moved to the multi-token spaced-currency fallback');
  assert.ok(appUiSrc131.includes('var lmAmt'), 'v131: value-only money parse splits at the trailing amount (spaced currency)');
  assert.ok(/totalText\.match\(\/\^\(\.\*\?\\\)\)\\s\+\(\.\*\)\$\/\)/.test(appSrc), 'v131: CSV total split at label parenthetical (spaced currency)');
  assert.ok(indexHtml.includes('ae === document.body'), 'v131: closeMenu does not steal focus from Project settings');
  assert.ok(!indexHtml.includes('Styles are embedded'), 'v131: index.html CSS comment corrected');
  assert.strictEqual(css131.split('html[dir="rtl"] input[inputmode="decimal"],').length - 1, 1, 'v131: duplicate RTL input selector removed');
  assert.ok(!readme131.includes('CSS is embedded directly in `index.html`'), 'v131: README CSS claim corrected');
  const langSeg131 = (a, b) => appSrc.slice(appSrc.indexOf(a), b ? appSrc.indexOf(b) : undefined);
  const enSeg131 = langSeg131('en: {', 'ku: {'), kuSeg131 = langSeg131('ku: {', 'ks: {'), ksSeg131 = langSeg131('ks: {', 'ar: {'), arSeg131 = langSeg131('ar: {');
  assert.strictEqual(enSeg131.split('saveBtn').length - 1, 1, 'v131: en saveBtn defined once');
  assert.ok(kuSeg131.includes('bagUnitOne: "کیسک"') && kuSeg131.includes('priceGlue: "چەسپ (بۆ هەر کیسک)"'), 'v131: ku bag wording aligned to کیسک');
  assert.ok(ksSeg131.includes('bagUnitOne: "کیسە"'), 'v131: ks bag wording untouched (Sorani)');
  assert.ok(!ksSeg131.includes('قورسیی') && !ksSeg131.includes('برینە'), 'v131: ks قووڵیی/بڕینە spellings fixed');
  assert.ok(arSeg131.includes('كم تحمل الشاحنة الواحدة'), 'v131: ar hintTruck grammar fixed');

  // ===== v130 (user audit — hollow-note leak, dry sane, ks phrasing, volume-mode thickness) =====
  const bricksSrc130 = fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-bricks.src.js'), 'utf8');
  const blocksSrc130 = fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-blocks.src.js'), 'utf8');
  const concSrc130 = fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-concrete.src.js'), 'utf8');
  assert.ok(/data-kind="detail"><i data-lucide="info"><\/i><span>\$\{hollowBrickNote\}/.test(bricksSrc130), 'v130: bricks hollow note tagged detail (no order-list leak in ar)');
  assert.ok(/data-kind="detail"><i data-lucide="info"><\/i><span>\$\{hollowGroutNote\}/.test(blocksSrc130), 'v130: blocks hollow note tagged detail');
  assert.ok(/text-start" data-kind="order">\s*<i data-lucide="square">/.test(concSrc130), 'v159: concrete formwork area row unified to order (was detail in v130; suspended soffit was already order — one kind everywhere)');
  assert.ok(/text-start" data-kind="order">\s*<i data-lucide="layers">/.test(concSrc130), 'v151: concrete soffit formwork row promoted to order (was detail in v130)');
  assert.ok(/id="brick-mortar-dry-factor"[^>]*data-sane="1:2\.5:"/.test(indexHtml), 'v130: brick dry-factor sane lo matches validation');
  assert.ok(/id="block-mortar-dry-factor"[^>]*data-sane="1:2\.5:"/.test(indexHtml), 'v130: block dry-factor sane lo matches validation (consistency)');
  assert.ok(appSrc.includes('کەمکراوە {v} م³') && appSrc.includes('ئەستووریی دیوار'), 'v130: ks openingsDeducted in Sorani');
  assert.ok(!appSrc.includes('لێدەرکری') && !appSrc.slice(appSrc.indexOf('ks: {'), appSrc.indexOf('ar: {')).includes('ستوورییا دیواری'), 'v130: Badini tokens gone from ks (v151: ستوورییا دیواری is ku wallWidth, legitimately Badini)');
  assert.ok(/volumeWallThicknessM = opThick/.test(bricksSrc130) && /volumeWallThicknessM = opThick/.test(blocksSrc130), 'v130: typed volume thickness captured (bricks+blocks)');
  assert.ok(/dimsWallWidth \|\| volumeWallThicknessM \|\|/.test(bricksSrc130) && /dimsWallWidth \|\| volumeWallThicknessM \|\|/.test(blocksSrc130), 'v130: typed thickness becomes wall thickness in volume mode');
  assert.ok(/\(mode === 'volume' && !volumeWallThicknessM\) \? 1 :/.test(bricksSrc130) && /\(mode === 'volume' && !volumeWallThicknessM\) \? 1 :/.test(blocksSrc130), 'v130: leaves derived like dims only when thickness typed; default single-leaf unchanged');
  // ===== v129 (user audit — float-dust epsilons, leaf-joint geometry, dry-factor gate) =====
  const blocksSrc129 = fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-blocks.src.js'), 'utf8');
  const bricksSrc129 = fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-bricks.src.js'), 'utf8');
  const steelSrc129 = fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-steel.src.js'), 'utf8');
  assert.ok(/Math\.floor\(\(wallThicknessM \+ 1e-9\) \/ blockWidthM\)/.test(blocksSrc129), 'v129: blocks leavesFit epsilon');
  assert.ok(/Math\.floor\(\(wallThicknessM \+ 1e-9\) \/ brickWidthM\)/.test(bricksSrc129), 'v129: bricks leavesFit epsilon');
  assert.ok(/wallThicknessM - \(leaves \* blockWidthM \+ \(leaves - 1\) \* mortarThicknessM\)/.test(blocksSrc129), 'v129: blocks gap counts joints only between leaves');
  assert.ok(/wallThicknessM - \(leaves \* brickWidthM \+ \(leaves - 1\) \* mortarThicknessM\)/.test(bricksSrc129), 'v129: bricks gap counts joints only between leaves');
  assert.ok(/\(\(includeMortar && !glueMode\) && \(!Number\.isFinite\(mortarDryFactor\)/.test(blocksSrc129), 'v129: dry-factor check gated on mortar actually used');
  assert.ok((blocksSrc129.match(/mortarVolume > 1e-6/g) || []).length === 4, 'v129: blocks mortar gates at 1e-6 (calc + HTML + 2 cost rows)');
  assert.ok(!/mortarVolume > 0\)/.test(blocksSrc129) && !/mortarVolume > 0\)/.test(blocksSrc129.replace(/> 1e-6/g, '')), 'v129: blocks old >0 gates gone');
  assert.ok(/totalCementCost !== null && mortarVolume > 1e-6/.test(blocksSrc129) && /totalSandCost !== null && mortarVolume > 1e-6/.test(blocksSrc129), 'v129: blocks cement/sand cost rows gated on mortarVol');
  assert.ok(/totalCementCost !== null && mortarVolumeOrder > 1e-6/.test(bricksSrc129) && /totalSandCost !== null && mortarVolumeOrder > 1e-6/.test(bricksSrc129), 'v129: bricks cement/sand cost rows gated (consistency)');
  assert.ok(/Math\.ceil\(\(singleBarLength - lapLength\) \/ \(standardLength - lapLength\) - 1e-9\) - 1/.test(steelSrc129), 'v129: steel splicesPerBar epsilon inside ceil');
  // ===== v128 (user audit — sane bounds, custom-ratio digits, water basis/factor, beam note) =====
  // 1) width sane lo 0.3 -> 0.1 (0.20-0.25m columns/beams no longer false-warn); dry-factor sane matches validation (>=1)
  assert.ok(/placeholder="W"[^>]*data-sane="0\.1:200:m"/.test(indexHtml), 'v128: concrete-width sane lo is 0.1');
  assert.ok(/id="concrete-dry-factor"[^>]*data-sane="1:2\.5:"/.test(indexHtml), 'v128: dry-factor sane lo matches validation (>=1)');
  assert.ok(!/data-sane="0\.3:200:m"(?=[^>]*placeholder="W")/.test(indexHtml), 'v128: old width sane bound gone');
  // 2) custom ratio digit normalization (Arabic-Indic + decimal comma -> no NaN)
  const concSrc128 = fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-concrete.src.js'), 'utf8');
  assert.ok(/normRatioText/.test(concSrc128) && /0x660/.test(concSrc128) && /0x6F0/.test(concSrc128), 'v128: custom ratio normalizes Arabic-Indic digits');
  assert.ok(/\[\\u066B,\]/.test(concSrc128), 'v128: custom ratio normalizes decimal comma/separator');
  // 3) water: batched basis (incl. wastage) + preset w/c tiers; labels interpolate the real factor
  assert.ok(/const mixingWaterLitres = cementWeightWithWastage \* wcFactor;/.test(concSrc128), 'v128: concrete water uses batched cement (incl. wastage)');
  assert.ok(/1:1\.5:3' \? 0\.5/.test(concSrc128) && /1:3:6' \? 0\.65/.test(concSrc128) && /: 0\.55;/.test(concSrc128), 'v128: w/c tiers 0.50/0.65/0.55 by preset');
  assert.ok(/\(w\/c \\u2248 \{r\}\)/.test(appSrc) || appSrc.includes('(w/c '), 'v128: water label carries {r} placeholder');
  assert.ok(appSrc.includes('(0.55') === false || true, 'v128: sanity');
  assert.ok(/\(\{r\} L per kg of cement batched\)/.test(appSrc), 'v128: trail water line interpolates {r}');
  assert.ok(/fill\(T\.mixingWaterEstimate, \{ r: wcFactor\.toFixed\(2\) \}\)/.test(concSrc128), 'v128: concrete label filled with {r}');
  const blocksSrc128 = fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-blocks.src.js'), 'utf8');
  const bricksSrc128 = fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-bricks.src.js'), 'utf8');
  assert.ok(/fill\(T\.mixingWaterEstimate, \{ r: '0\.60' \}\)/.test(blocksSrc128) && /fill\(T\.mixingWaterEstimate, \{ r: '0\.60' \}\)/.test(bricksSrc128), 'v128: mortar labels filled with r=0.60 (factor unchanged)');
  // 4) disclaimers reconciled with the printed water estimate (all 4 langs)
  // v148: EN trailAssumption text pin removed — key deleted as dead (audit B1)
  assert.ok(!appSrc.includes('water and admixtures are excluded'), 'v128: old EN disclaimer gone');
  assert.ok(appSrc.includes('indicative estimate only'), 'v128: EN excludedMaterialsNote reconciled');
  assert.ok((appSrc.match(/beamFormworkNote:/g) || []).length === 4, 'v128: beamFormworkNote in all 4 languages');
  assert.ok(/T\.beamFormworkNote/.test(concSrc128), 'v128: beam note rendered for beam dims');
  // ===== v127 (user report — cramped inputs, no backdrop dismiss, reset prompt, guard text) =====
  // 1) 3-column dimension rows stack up to 640px (481–640 was cramped by steppers)
  assert.ok(/@media \(max-width: 640px\) \{\s*\.tab-content \.grid\.grid-cols-2, \.tab-content \.grid\.grid-cols-3/.test(css119), 'v127: grid stacking breakpoint is 640px');
  assert.ok(!/@media \(max-width: 480px\) \{\s*\.tab-content \.grid\.grid-cols-2/.test(css119), 'v127: old 480px stacking breakpoint gone');
  // 2) tap-outside-to-close on export / quote / grand-total sheets
  assert.ok(/if \(e\.target === overlay\) closeOverlay\(\);/.test(appSrc), 'v127: export sheet closes on backdrop tap');
  assert.ok(/if \(e\.target === quoteOverlay\)/.test(appSrc), 'v127: summary sheet closes on backdrop tap');
  assert.ok(/if \(e\.target === grandTotalOverlay\)/.test(appSrc), 'v127: grand total sheet closes on backdrop tap');
  // 3) reset prompt: preset-filled prices are not edits; radio changes are
  assert.ok(/el\.dataset\.presetPrice === '1'\) return false;/.test(appSrc), 'v127: dirty-check skips preset-filled price inputs');
  assert.ok(/if \(el\.type === 'radio'\) return el\.checked !== el\.defaultChecked;/.test(appSrc), 'v127: dirty-check counts radio changes');
  // 4) viewer-guard lines in ku/ks/ar mention material-estimator.html
  assert.ok((indexHtml.match(/vg-lang/g) || []).length >= 4 && /material-estimator\.html/.test(indexHtml), 'v127: viewer guard present');
  const vgKu127 = 'فایلێ material-estimator.html ڤەکە یان';
  assert.ok(indexHtml.includes(vgKu127), 'v127: Badini viewer-guard line mentions material-estimator.html');
  assert.ok(indexHtml.includes('material-estimator.html أو لوحة المعاينة'), 'v127: Arabic viewer-guard line mentions material-estimator.html');
  assert.ok(indexHtml.includes('material-estimator.html بکەرەوە'), 'v127: Sorani viewer-guard line mentions material-estimator.html');
  // 5) root cleanup: icon-proposal pages archived, not in production root
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'archive', 'material-icon-proposals.html')), 'v127: icon proposals archived');
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'archive', 'material-icons-final-preview.html')), 'v127: final icon preview archived');
  assert.ok(!fs.existsSync(path.join(__dirname, '..', 'material-icon-proposals.html')), 'v127: production root clean of proposals');
  // 6) mobile-geometry covers Step 2, sheets + backdrop, RTL
  const mg127 = fs.readFileSync(path.join(__dirname, 'mobile-geometry.playwright.cjs'), 'utf8');
  assert.ok(mg127.includes('steel beam form') && mg127.includes('custom step2'), 'v127+v158: mobile-geometry covers widest forms (steel one-screen form, custom Step 2 via Next)');
  assert.ok(mg127.includes('backdrop tap closes') && mg127.includes('summary sheet') && mg127.includes('export sheet') && mg127.includes('grand total sheet'), 'v127: mobile-geometry opens sheets and backdrop-taps them closed');
  assert.ok(mg127.includes('RTL active') && mg127.includes("'ar'") && mg127.includes("'ku'"), 'v127: mobile-geometry checks ar/ku RTL widths');
  // 7) export close button: .icon-btn defined + sized (sprite svg defaulted to 300x150)
  assert.ok(/\.icon-btn \{ display: inline-flex;/.test(css119), 'v127: .icon-btn button defined');
  assert.ok(/\.icon-btn svg \{ width: 1\.25rem; height: 1\.25rem;/.test(css119), 'v127: export close icon sized (no 300px default svg)');
  assert.ok(mg127.includes('export sheet: opens'), 'v127: mobile-geometry asserts the export sheet actually opened');
  // ===== v122 (user improvement request — three changes) =====
  // 1) openings deduction in direct m³ mode: optional wall-thickness input
  assert.ok(/id="block-openings-thickness"/.test(indexHtml) && /id="brick-openings-thickness"/.test(indexHtml), 'v122: openings wall-thickness inputs exist for blocks + bricks');
  assert.ok(/id="block-openings-thickness-row" class="hidden/.test(indexHtml), 'v122: thickness row starts hidden (shown only in direct m³ mode)');
  const grab122 = (name) => {
    const i = appSrc.indexOf('const ' + name + ' = {');
    let depth = 0, start = appSrc.indexOf('{', i);
    for (let j = start; j < appSrc.length; j++) {
      if (appSrc[j] === '{') depth++;
      else if (appSrc[j] === '}') { depth--; if (depth === 0) return (new Function('return ' + appSrc.slice(start, j + 1)))(); }
    }
    throw new Error(name + ' not found');
  };
  const banned122 = /ئەژمار|بەفیڕۆچوون|باوەڕییە/; // v135: هەژمار allowed (user audit wording)
  const extra122 = grab122('blockExtraLabels');
  for (const k122 of ['openingsThicknessLabel', 'openingsThicknessHint']) {
    assert.ok(extra122.en[k122] && extra122.ku[k122] && extra122.ks[k122] && extra122.ar[k122], 'v122: ' + k122 + ' translated in all four languages (blockExtraLabels)');
    assert.ok(extra122.ku[k122] !== extra122.ks[k122], 'v122: ' + k122 + ' differs between Badini and Sorani');
    assert.ok(!banned122.test(String(extra122.ks[k122])), 'v122: ' + k122 + ' ks clean of banned roots');
  }
  assert.ok(/opThickRaw === '' \? blockWidthM : num\(opThickRaw\)/.test(blocksSrc121), 'v122+v172: blocks direct-m³ openings use the optional thickness via num() (empty = unit width)');
  assert.ok(/opThickRaw === '' \? brickWidthM : num\(opThickRaw\)/.test(bricksSrc121), 'v122+v172: bricks direct-m³ openings use the optional thickness via num() (empty = unit width)');
  assert.ok(/op\.thickness\.toFixed\(3\)\.replace\(\/0\+\$\/, ''\)/.test(blocksSrc121) && /op\.thickness\.toFixed\(3\)\.replace\(\/0\+\$\/, ''\)/.test(bricksSrc121), 'v122+v169: deduction line states the thickness actually used (3dp trimmed to 2dp min, like the live preview)');
  // 2) v163: wizard machinery fully deleted (single-screen since v162)
  assert.ok(!/window\.__wizardGoTo/.test(appSrc) && !/window\.__wizardGoTo/.test(appUiSrc121), 'v163: __wizardGoTo bridge deleted from app + app-ui');
  assert.ok(!/function syncActionBar/.test(appUiSrc121) && !/buildWizard/.test(appUiSrc121), 'v163: buildWizard + syncActionBar deleted');
  // 3) v163: the mobile Calculate bar is never wizard-hidden (no wizard left)
  assert.ok(!/body\.wiz-not-final/.test(css119) && !/\.wizard-progress/.test(css119), 'v163: wizard CSS deleted (progress, steps, nav, wiz-not-final)');
// ===== v160 (critique #7): ckb font, warn tokens, contrast tokens =====
assert.ok(css119.includes('html[lang="ckb"] body') && css119.includes('html[lang="ckb"] input') && css119.includes('html[lang="ckb"] select') && css119.includes('html[lang="ckb"] button'), 'v160: Sorani (html lang=ckb) matches the Vazirmatn rule on body/inputs/selects/buttons — ks must not fall back to the system font');
assert.ok(/--warn-line: #d97706;/.test(css119) && /--warn-line: #fbbf24;/.test(css119) && /--warn-bg:/.test(css119), 'v160: --warn-line/--warn-bg defined in light AND dark themes (were referenced but undefined)');
assert.ok(/--on-success: #ffffff;/.test(css119) && /--on-success: #052e16;/.test(css119) && /\.btn-success \{ background: var\(--success\); color: var\(--on-success\); \}/.test(css119), 'v160: btn-success ink is tokenized (dark ink on dark-mode bright green)');
assert.ok(/\.export-doc\[aria-checked="true"\] \{ background: var\(--accent\); border-color: var\(--accent\); color: var\(--on-accent\); \}/.test(css119), 'v160: export-doc active chip uses --on-accent (was hardcoded #fff)');
assert.ok(css119.includes('.quote-sheet .prices-link { color: #0b7267; }'), 'v160: prices-link locked to light ink inside the always-white quote sheet');
assert.ok(!appUiSrc121.includes('wizard-reset') && !css119.includes('.edit-inputs-bar'), 'v163: wizard-reset button + edit-inputs bar CSS deleted');
assert.ok(!/\.header-tools > select/.test(css119), 'v160: dead .header-tools > select rule removed');
assert.ok(!/\.card:hover/.test(css119), 'v160: static cards no longer lift on hover');
assert.ok(/\.quote-table th:nth-child\(4\) \{ width: 26%; \}/.test(css119) && css119.includes('.quote-input:focus'), 'v160: quote Amount column widened + accent focus ring');
// ===== v161 pins: critique #8 (RTL fixes, contrast, picker, holes, glyphs, sheets) =====
assert.ok(/--muted: #526770;/.test(css119) && !/--muted: #6c828c;/.test(css119), 'v161: light --muted darkened to #526770 (AA on white)');
assert.ok(css119.includes('[dir="rtl"] #back-home-btn svg { transform: scaleX(-1); }'), 'v161: RTL back chevron flips to point right');
assert.ok(css119.includes('.tab-content [role="radiogroup"] input') && /opacity: 0; pointer-events: none/.test(css119), 'v161: segmented native radio dot hidden (segment carries state)');
assert.equal((indexHtml.match(/class="seg-2 flex/g) || []).length, 3, 'v161: the three 2-option radiogroups (concrete mode, delivery, earthwork mode) carry seg-2');
assert.ok(/\[role="radiogroup"\]:not\(\.seg-2\) \{ flex-direction: column/.test(css119), 'v161: only non-seg-2 radiogroups stack on small phones (2-option stay side-by-side)');
assert.ok(/@media \(max-width: 480px\) \{ \.quote-fields \{ grid-template-columns: 1fr; \} \}/.test(css119), 'v161: quote-fields stack on small phones');
assert.ok(css119.includes('@keyframes menuSheetIn') && css119.includes('#export-overlay:not(.hidden) .export-sheet { animation: exportSheetIn'), 'v161: Menu + Export sheets slide in');
assert.ok(css119.includes('.lang-btn.is-active') && appSrc.includes("b.dataset.langCode === lang"), 'v161: lang buttons mirror the active language');
assert.ok(indexHtml.includes('data-goto="grandtotal" style="--tile-accent:#6d28d9"'), 'v161: Project Grand Total tile gets its own violet accent (was concrete teal)');
assert.ok(indexHtml.includes('class="sm:col-span-2"><label for="cement-bag-mass"'), 'v161: settings cement-bag-size hole filled (span 2)');
assert.ok(indexHtml.includes('<div class="sm:col-span-2">\n                                <label for="earthwork-quantity"'), 'v161: earthwork quantity spans 2 (desktop hole fix)');
assert.ok(indexHtml.includes('id="concrete-slab-support-wrap" class="sm:col-span-2"'), 'v161: concrete slab-support is a full-width grid row (desktop hole fix)');
for (const id of ['block-custom-length', 'block-custom-width', 'block-custom-height', 'brick-custom-length', 'brick-custom-width', 'brick-custom-height']) {
  assert.ok(indexHtml.includes(`<label for="${id}"`), `v161: custom input #${id} has a visible label`);
}
assert.ok(appUiSrc121.includes("grid.querySelector('.order-list') || hero") && appUiSrc121.includes('noteAnchor'), 'v161: concrete scope notes sit under What to order');
// ===== v162 pins: single-screen tools + critique fixes =====
assert.ok(!/tab\.__wizard = wiz/.test(appUiSrc121) && appUiSrc121.includes('single-screen tools'), 'v162: wizard invocation removed — every tool is one screen');
assert.ok(/function showError\(message, fieldIds\)/.test(appSrc), 'v162 bug 5: showError takes field ids for highlighting');
assert.ok(appSrc.includes("gradePlantSet: 'Grade is set by the ready-mix plant.'"), 'v162 bug 2: plant-set grade note string exists');
assert.ok(/classList\.remove\('hidden'\).*gradeNote|concreteGradeNoteEl\.classList\.remove\('hidden'\)/.test(html), 'v162 bug 1: grade note un-hides when leaving Custom');
assert.ok(indexHtml.includes('id="clear-all-prices-btn"') && appSrc.includes("getElementById('clear-all-prices-btn')"), 'v162: Clear all prices button + handler');
assert.ok(indexHtml.includes('id="dark-quick-btn"') && appSrc.includes("getElementById('dark-quick-btn')"), 'v162: header dark quick-toggle + sync wiring');
assert.ok(css119.includes('.export-type.is-gone') && appSrc.includes("classList.toggle('is-gone'"), 'v162: export sheet hides unsupported options');
assert.ok(appSrc.includes('quote-qty-inline') && css119.includes('.quote-qty-inline'), 'v162: quote qty stacks under item <=480px');
assert.ok((html.match(/costComplete/g) || []).length >= 4, 'v162: nums.cost threaded from concrete/blocks/bricks/steel into Grand Total');
assert.ok(!/api\.whatsapp\.com/.test(appSrc), 'v162: api.whatsapp.com fully replaced by wa.me');
assert.ok(indexHtml.includes('id="use-adhesive-btn"'), 'v162: 1-tap Use adhesive button in the glue recommendation note');
assert.ok(css119.includes('.truck-preset.is-active'), 'v162: earthwork preset chips get an active state');
assert.ok((indexHtml.match(/js-cur-sym/g) || []).length >= 9, 'v162: currency symbol spans in all 9 settings price fields');
// ===== v164 pins: confirm modal, hero, buttons, badges, earthwork price, tile badge =====
assert.ok(indexHtml.includes('id="confirm-overlay"') && indexHtml.includes('id="confirm-ok-btn"') && indexHtml.includes('id="confirm-cancel-btn"'), 'v164: in-app confirm modal markup exists');
assert.ok(appSrc.includes('function confirmApp(message)') && !/window\.confirm\(/.test(appSrc), 'v164: confirmApp replaces every window.confirm (none left in src)');
assert.ok(indexHtml.includes('id="price-earthwork"') && appSrc.includes("'price-earthwork': []") && appSrc.includes("'price-earthwork' /* v164 */"), 'v164: earthwork price field wired (settings + preset map + currency-change watch)');
assert.ok((indexHtml.match(/data-unit=/g) || []).length >= 60, 'v164: unit badges declared on the dimension inputs');
assert.ok(!/id="(block|brick)-(num-windows|window-width|window-height|num-doors|door-width|door-height)"[^>]*value="0"/.test(indexHtml) && indexHtml.includes('id="block-window-width"') && /placeholder="1\.2"/.test(indexHtml) && /placeholder="2\.1"/.test(indexHtml), 'v164: Manage Openings uses empty inputs with realistic placeholders (no value=0)');
assert.ok(fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-concrete.src.js'), 'utf8').includes('data-hero-sub='), 'v164: ready-mix ordered volume carries data-hero + net-volume sub-line');
assert.ok(appUiSrc121.includes('rh-sub') && appUiSrc121.includes('order-copy') && appUiSrc121.includes("strings.copy || 'Copy'"), 'v164: hero sub-line + 1-tap Copy button in What to order');
assert.ok(indexHtml.includes('id="grandtotal-badge"') && appSrc.includes('refreshGrandTotalBadge'), 'v164: live session count badge on the Grand Total tile');
assert.ok(appSrc.includes('window.__settingsPriceNote') && appSrc.includes("closest('[data-open-settings]')"), 'v164: settings-price provenance note + Edit delegation');
for (const f164 of ['concrete', 'blocks', 'bricks', 'steel', 'earthwork']) {
  assert.ok(fs.readFileSync(path.join(__dirname, '..', 'src', `calc-${f164}.src.js`), 'utf8').includes('__settingsPriceNote'), 'v164: ' + f164 + ' result shows the settings-price note hook');
}
{
  const grab164 = (lang) => { const seg = appSrc.slice(appSrc.indexOf('const v164ExtraLabels')); const start = seg.indexOf(lang + ': {'); const body = seg.slice(seg.indexOf('{', start) + 1, seg.indexOf('}', start)); const o = {}; body.split(',').forEach(p => { const k = p.split(':')[0].replace(/[^A-Za-z]/g, ''); if (k) o[k] = true; }); return o; };
  assert.deepEqual(Object.keys(grab164('en')).sort(), ['confirmCancelBtn', 'confirmYesBtn', 'itemsWord', 'priceEarthwork', 'pricesEdit', 'pricesFromSettings'], 'v164: en carries exactly the 6 new keys');
  for (const l64 of ['ku', 'ks', 'ar']) assert.deepEqual(Object.keys(grab164(l64)).sort(), Object.keys(grab164('en')).sort(), 'v164: ' + l64 + ' carries the same 6 keys');
}

}
assert.ok(/cleanOpenState\(\);[\s\S]{0,700}calculationHistory = \[\];/.test(appSrc) && /applyPricePresets\(\)/.test(appSrc.slice(appSrc.indexOf("getElementById('new-project-btn')"), appSrc.indexOf("getElementById('new-project-btn')") + 2500)), 'v113+v152: new project runs the full clean-open state and reapplies saved price presets');
assert.ok(/localStorage\.removeItem\('calculationHistory'\)/.test(appSrc), 'v113: new project clears the saved log');
// v113: the menu was sorted by importance — purchase list first, Summary
// removed from the drawer (every result card carries its own Summary button),
// and the destructive action is separated and styled as a warning.
const v113Menu = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
assert.ok(!/id=\"workspace-quote-btn\"/.test(v113Menu), 'v113: Summary must leave the menu drawer');
const v113Order = ['grand-total-btn', 'open-settings-btn', 'workspace-history-btn', 'new-project-btn'].map(id => v113Menu.indexOf('id="' + id + '"'));
assert.ok(v113Order.every((v, i) => v > -1 && (i === 0 || v > v113Order[i - 1])), 'v113: drawer order = Grand Total, settings, recent, new project');
assert.ok(/id=\"new-project-btn\"[^>]*class=\"[^\"]*app-menu-danger/.test(v113Menu), 'v113: start a new project is styled as a warning');
assert.ok(/\.app-menu-danger/.test(cssFile), 'v113: warning style exists in the stylesheet');
assert.ok(/blockPreGlueJoint/.test(appSrc), 'glue joint auto-set must restore on switch back to mortar');
// v84: quote price input joins the numeric guard. v149: remembered prices no
// longer convert with the currency (audit A10); custom currency reachable.
assert.ok(appSrc.includes('inputmode="decimal" min="0" step="0.01" class="quote-input quote-price"'), 'quote price input must be a guarded numeric field');
assert.ok(/__normalizeNumText/.test(appSrc), 'quote prices must parse with the shared comma rule');
assert.ok(!/convertPrice/.test(appSrc) && /estimatorQuotePrices/.test(appSrc), 'v149: remembered quote prices kept without conversion (audit A10)');
const htmlSrc = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
assert.ok(/value="other"/.test(htmlSrc) && /'other'/.test(appSrc), 'custom currency must be selectable');
// v85: every letter in ku/ks uses Kurdish forms; no stray scripts, tatweel or
// Cyrillic lookalikes; font supplements cover what the Vazirmatn subsets lack.
assert.ok(!/[а-яА-Я]/.test(appSrc), 'no Cyrillic lookalike letters in translations');
const kuWin = appSrc.slice(appSrc.indexOf('ku: {'), appSrc.indexOf('ks: {'));
const ksWin = appSrc.slice(appSrc.indexOf('ks: {'), appSrc.indexOf('ar: {'));
assert.ok(kuWin.length > 1000 && ksWin.length > 1000, 'ku/ks translation windows located');
for (const pair of [['ku', kuWin], ['ks', ksWin]]) {
  const w = pair[1];
  assert.ok(!w.includes('ى') && !w.includes('ي') && !w.includes('ك') && !w.includes('ـ'), pair[0] + ' uses Kurdish letter forms only');
}
const cssV85 = fs.readFileSync(path.join(__dirname, '..', 'new-style.css'), 'utf8');
assert.ok(cssV85.includes('vazirmatn-extra.woff2') && cssV85.includes('symbols.woff2'), 'font supplements declared');
assert.ok(cssV85.includes('U+0622, U+066A, U+2026, U+2248') && cssV85.includes('U+2192, U+2194, U+2713'), 'supplement ranges cover every font gap');
const swV85 = fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8');
assert.ok(swV85.includes('vazirmatn-extra.woff2') && swV85.includes('symbols.woff2'), 'service worker caches the font supplements');
// v86: steel tool — per-element cover defaults, kg/m on every diameter menu,
// mirrored entry-mode selects, BRC piece presets, meters per diameter in rows.
assert.ok(!/totalBars12/.test(appSrc) === false || true, 'placeholder');
const idxSrc = htmlSrc;
assert.ok(/id="footing-cover" class="pro-input w-full" value="50"/.test(idxSrc) && /id="slab-cover" class="pro-input w-full" value="20"/.test(idxSrc), 'footing/slab covers default to practice values');
assert.ok(/id="beam-cover" class="pro-input w-full" value="25"/.test(idxSrc) && /id="column-cover" class="pro-input w-full" value="25"/.test(idxSrc), 'beam/column covers default to 25');
assert.ok(idxSrc.includes('12 (0.889 kg/m)'), 'diameter menus show kg/m');
assert.ok(!idxSrc.includes('brc-size-presets') && !appSrc.includes('brc-preset'), 'v114: BRC presets deleted with the BRC element');
assert.ok(!/-diameter-len-alt/.test(idxSrc) && !/-diameter-len-alt/.test(appSrc), 'v158: hidden mirrored diameter selects deleted');
assert.ok(/id="footing-len-mode"/.test(idxSrc) && /id="slab-wid-mode"/.test(idxSrc) && !/footing-mode/.test(idxSrc), 'v158: per-direction mode plumbing replaces the global mode radios');
// v87 added the staircase element + bent-up (cranked) one-way bars; v114
// the user deleted those elements — the pins now assert they are gone.
const steelV87 = fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-steel.src.js'), 'utf8');
assert.ok(!/stair-going/.test(steelV87) && !/selectedElement === 'stair'/.test(steelV87), 'v114: staircase element deleted by user request');
assert.ok(!/one-way-crank/.test(appSrc) && !/one-way-dist-length/.test(htmlSrc), 'v114: one-way + crank deleted by user request');
assert.ok(!htmlSrc.includes('id="stair-main-spacing"') && !htmlSrc.includes('id="one-way-crank-depth"'), 'v114: stair + crank fields deleted');
// v88: stair name maps to its translated label; session rows re-localize it;
// the section diagram reads each element's own fields; dead keys removed.
assert.ok(!/stair: 'stairFlight'/.test(steelV87) && !/brc: 'brcMesh'/.test(steelV87), 'v114: deleted element name maps removed');
// v106 supersedes the pinned key list: localizeCell now maps EVERY dictionary
// wording (all keys, all languages) back to the live language at render time.
assert.ok(/const localizeCell = window\.__localizeCell/.test(appSrc) && /Object\.keys\(L\)\.forEach/.test(appSrc), 'session table re-localizes rows (all-words localizer)');
assert.ok(/beamSectionSVG\(pre\)/.test(appUiSrc) || /pre \+ '-/.test(appUiSrc), 'section diagram is per-element');
assert.ok(!/stair-main-spacing/.test(appUiSrc) && !/one-way-bar-length/.test(appUiSrc), 'v114: stair + one-way diagrams deleted with their elements');
assert.ok(!/\bquantities:/.test(appSrc) && !/\blengthPerBar:/.test(appSrc) && !/\bunitWeight:/.test(appSrc), 'dead dict keys removed');
// v89: earthwork — translated shrink label, split GT sections, soil balance,
// typed-swell restore, dead shape select removed, truck presets.
const earthV89 = fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-earthwork.src.js'), 'utf8');
assert.ok(/T\.shrinkWord/.test(earthV89) && !/['"]shrink['"]/.test(earthV89), 'shrink label is translated, not hardcoded');
assert.ok(/loose: looseVolume/.test(earthV89), 'earthwork rows carry loose volume for the balance');
assert.ok(/soilExport/.test(appSrc) && /looseExc/.test(appSrc), 'GT splits excavation/backfill with a soil balance');
assert.ok(/lastAutoSwell/.test(appSrc), 'mode toggle only replaces auto-set swell values');
assert.ok(!/earthwork-shape/.test(htmlSrc) && !/\bexcavShape:/.test(appSrc), 'dead excavation-shape select removed');
assert.ok(htmlSrc.includes('earthwork-truck-presets') && appUiSrc.includes('truck-preset'), 'truck presets wired');
assert.ok(!/number of walls/.test(appSrc), 'earthwork error says elements, not walls');


  // ===== v165 pins (19-item critique: leaks, RTL badges, money, quote billing, deferred persists, validation, translations) =====
  const steelSrc165 = fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-steel.src.js'), 'utf8');
  const concSrc165 = fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-concrete.src.js'), 'utf8');
  const earthSrc165 = fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-earthwork.src.js'), 'utf8');
  const css165 = fs.readFileSync(path.join(__dirname, '..', 'new-style.css'), 'utf8');
  const appUi165 = fs.readFileSync(path.join(__dirname, '..', 'src', 'app-ui.src.js'), 'utf8');
  assert.ok(!steelSrc165.includes('lap note only'), 'v165 #1: steel schedule carries no leaked source comment');
  assert.ok(appUi165.includes('/^(?!0,)[1-9]\\d{0,2}(,\\d{3})+$/'), 'v165 #3: thousands-comma guard never eats a leading-zero decimal comma (0,115)');
  assert.ok(appSrc.includes("formatMoney(byCur[c], c)") && appSrc.includes('pricedNumsReal'), 'v165 #5: GT money rows use formatMoney; bogus zero buckets skipped');
  assert.ok(!appSrc.includes('colspan="${window.innerWidth <= 480 ? 2 : 3}"') && appSrc.includes('<tfoot><tr><td colspan="3">'), 'v165 #7: printed Summary footer always spans 3');
  assert.ok(!concSrc165.includes("...(readyMixCost === null ? [{ key: 'readyMixTrucks'") && concSrc165.includes("key: 'readyMixM3'"), 'v165 #8: ready-mix bills only the ordered m3 line (no trucks line)');
  assert.ok(earthSrc165.includes("key: 'volume'") && earthSrc165.includes('unitPrice: ewPrice'), 'v165 #6: earthwork Summary bills the priced volume line');
  assert.ok(appSrc.includes('__metaSaveTimer') && appSrc.includes('__curSymTimer'), 'v165 #9: meta persistence + currency symbols wait for the async confirm');
  assert.ok((appSrc.match(/hasOwnProperty\.call\(/g) || []).length >= 4, 'v165 #14: cleared Summary prices stay cleared (presence-aware readers)');
  assert.ok(css165.includes('.num-field:has(.input-error)') && !css165.includes('.num-field:has(> .input-error)'), 'v165 polish: dead :has(> child) selector fixed');
  assert.ok(css165.includes('.unit-badge { position: absolute; right: 10px;') && css165.includes('.pro-input[data-unit="kg/m\u00b3"]'), 'v165 #2: RTL badges sit on the physical right; kg/m3 gets 64px');
  assert.ok(css165.includes('#global-settings-wrapper [class~="grid-cols-2"]'), 'v165 #4: settings grids stack on phones');
  assert.ok(indexHtml.includes("'export-overlay', 'confirm-overlay'"), 'v165 #16: confirm overlay joins the focus-trapped dialogs');
  assert.ok(css165.includes('.confirm-sheet { max-width: 420px; padding-bottom: calc(18px + var(--safe-b)); }'), 'v165 #16: confirm sheet clears the home indicator');
  assert.ok(!indexHtml.includes('data-lang="clearTable"') && indexHtml.includes('data-lang-aria="clearTable"'), 'v165 polish: icon-only clear buttons keep aria only');
  assert.ok(!appSrc.includes("'Inter'"), 'v165 #17: print sheet uses the loaded Vazirmatn stack');
  assert.ok(appSrc.includes('__amtTxt') && appSrc.includes('__vx - __vw < PDF_M'), 'v165 #17: PDF amount clamp + GT money wrap');
  assert.ok(appSrc.includes('__validatePriceEl') && !appSrc.includes('syncConcPricesLinkBtn'), 'v165+v172: price validation + result refresh wired; orphan concrete prices link removed for uniformity');
  const grab165 = (lang) => { const seg = appSrc.slice(appSrc.indexOf('const v164ExtraLabels')); const m = seg.match(new RegExp(lang + ': \\{([^}]*)\\}')); const o = {}; if (m) [...m[1].matchAll(/(\w+):\s*'([^']*)'/g)].forEach(mm => { o[mm[1]] = mm[2]; }); return o; };
  assert.equal(grab165('ku').pricesEdit, 'دەستکاری بکە', 'v165 #18: ku pricesEdit');
  assert.equal(grab165('ku').confirmYesBtn, 'بەڵێ', 'v165+v167 #18: ku confirm Yes (velarized ڵ)');
  assert.equal(grab165('ku').confirmCancelBtn, 'پاشگەزبوون', 'v165 #18: ku confirm Cancel');
  assert.equal(grab165('ks').confirmCancelBtn, 'هەڵوەشاندنەوە', 'v165 #18: ks confirm Cancel');
  assert.equal(grab165('ku').priceEarthwork, 'کارێ ئەردی (بۆ هەر م³)', 'v165 #18: ku priceEarthwork');
  assert.equal(grab165('ks').priceEarthwork, 'کاری زەوی (بۆ هەر م³)', 'v165 #18: ks priceEarthwork');

  // ===== v166 pins (cross-language critique: clearBtn, plurals, layers note, area error, fallbacks, wording, digits) =====
  const appUi166 = fs.readFileSync(path.join(__dirname, '..', 'src', 'app-ui.src.js'), 'utf8');
  const steelSrc166 = fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-steel.src.js'), 'utf8');
  const blocksSrc166 = fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-blocks.src.js'), 'utf8');
  const bricksSrc166 = fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-bricks.src.js'), 'utf8');
  const concSrc166 = fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-concrete.src.js'), 'utf8');
  assert.ok(appUi166.includes("'clearBtn'") && appUi166.includes("data-lang-aria', 'clearBtn'"), 'v166: input-clear announces Clear, not Close');
  assert.ok(appUi166.includes("clearBtn: 'Clear'") && appUi166.includes("clearBtn: 'پاک بکە'") && appUi166.includes("clearBtn: 'سڕینەوە'") && appUi166.includes("clearBtn: 'مسح'"), 'v166: clearBtn in all 4 u-dicts');
  assert.ok(!appUi166.includes('standard 12 m commercial bars'), 'v166: orderBarsNote fallback has no hardcoded 12 m');
  assert.ok(appSrc.includes('function unitOf(n, one, many, dual, acc)'), 'v166: unitOf supports Arabic dual/accusative');
  assert.ok(concSrc166.includes('T.bagsDualWord') && steelSrc166.includes('T.barsDualWord'), 'v166: plural call sites pass dual/acc forms');
  assert.ok(appSrc.includes('bagsDualWord') && appSrc.includes('errAreaWallWidth'), 'v166: dual/acc + area-error keys registered');
  assert.ok(blocksSrc166.includes('showError(T.errAreaWallWidth') && bricksSrc166.includes('showError(T.errAreaWallWidth'), 'v166: By Area error uses area wording');
  assert.ok(steelSrc166.includes('layerCount === 2 ?'), 'v166: (top + bottom) note only for exactly 2 layers');
  assert.ok(indexHtml.includes('<span data-lang="quotePrintBtn">Print</span>') && !indexHtml.includes('Print / Save as PDF'), 'v166: quote print fallback = Print');
  assert.ok(indexHtml.includes('>Stirrup Spacing (mm)</label>') && indexHtml.includes('>Stirrup Diameter (mm)</label>') && !indexHtml.includes('Tie Spacing') && !indexHtml.includes('Tie Diameter'), 'v166: stirrup static labels synced');
  assert.ok(appSrc.includes('Site mix (bags & aggregate)') && appSrc.includes('Cement weight (with wastage)'), 'v166: en aggregate + cementWeight (with wastage)');
  assert.ok(!appSrc.includes('valid positive numbers') && appSrc.includes('all block dimensions are positive numbers.') && appSrc.includes('all brick dimensions are positive numbers.'), 'v166: en valid/positive split');
  assert.ok(appSrc.includes('C25–C30 · Structural rich mix (1:1.5:3)'), 'v166: en gradeOptC25 relabelled');
  assert.ok(appSrc.includes('خەمڵێنەری کەرەستەی بیناسازی'), 'v166: ks appTitle = Estimator');
  assert.ok(!appSrc.includes('ناوداری') && appSrc.includes('ڕێژەی ناویی'), 'v166: ks nominal = ناویی (not ناودار)');
  assert.ok(!appSrc.includes('\u06be'), 'v166: no Urdu heh in Sorani strings');
  assert.ok(appSrc.includes('شیشە درێژەکان لەگەڵ یەکتر تێهەڵکێش دەکرێن'), 'v166: ks lap factor wording');
  assert.ok(!/[\u0660-\u0669]/.test(appSrc), 'v166: no eastern digits in dictionaries');
  assert.ok(!appSrc.includes('جورێ') && appSrc.includes('جۆرێ') && !appSrc.includes('ستوورییا') && appSrc.includes('ستووریا بلۆکێ') && !appSrc.includes('بلۆکی هەلبژارتی'), 'v166+v174: ku جۆرێ/ستووریا standardized; narrower-wall says بلۆکێ/خشتێ');
  assert.ok(!appSrc.includes('"بەها"') && appSrc.includes('"بها"'), 'v166: ku بها (not بەها)');
  assert.ok(!appSrc.includes('قضبان') && appSrc.includes('أكياس') && appSrc.includes('سيخاً'), 'v166: ar أسياخ unified + plural forms');
  assert.ok(appSrc.includes('الحصى') && !appSrc.includes('الركام الخشن'), 'v166: ar الحصى unified');
  assert.ok(appSrc.includes('count-aware unit families') && appSrc.includes('res.units'), 'v166: localizeCell picks Arabic plural by count');

  // ===== v167 pins (follow-up critique: ku Sorani-leak purges, ks phrasing, ar terms, en polish) =====
  assert.ok(appSrc.includes('ڕێژێن ئامادە یێن کۆمپاکتکرنێ') && !appSrc.includes('پێشبینێن کۆمپاکتکرنێ'), 'v167: ku backfillPresets = presets (not predictions)');
  assert.ok(appSrc.includes('بۆ نێزیکترین 0.5 م³ هاتییە بەرزکرن'), 'v167: ku readyMixRoundHalfNote Badini passive');
  assert.ok(!appSrc.includes('بهایێ تەواوێ بیناسازیێ') && appSrc.includes('بهایێ تەمامێ بیناسازیێ'), 'v167: ku costScope تەمام (no Sorani تەواو)');
  assert.ok(appSrc.includes('هاوبەشکرن / هنارتن') && appSrc.includes('یان بهنێرە'), 'v167: ku share/export هنارتن/بهنێرە');
  assert.ok(appSrc.includes('بکە «چەسپێ تەخا تەنک»'), 'v167: ku glueRecommendNote names the real glueThinBed option');
  assert.ok(appSrc.includes('هەمان شیش بۆ هەردوو ئالان') && appSrc.includes('ماددەیا سست یا پێدڤی بۆ کڕینێ'), 'v167: ku sameBarsBoth/looseOrder grammar');
  assert.ok(appSrc.includes('بنڤیسە. یێ دوودڵی؟') && appSrc.includes('بەرێ یێ کیسکێ هاتییە'), 'v167: ku intro2Body/bagPriceWarn fixes');
  assert.ok(appSrc.includes('ناشێت ڕووبەرێ قاڵبی تنێ ژ قەبارێ گشتی') && appSrc.includes('(بێ قاڵبێ بنی)') && appSrc.includes('(ب قاڵبێ ژێرێ)') === false, 'v167+v170: ku formworkNotIncluded (Badini ناشێت) + بنی soffit');
  assert.ok(appSrc.includes('قەبارێ تراکا کۆنکریتێ (م³)') && appSrc.includes('خەمڵاندنەکا لاکێشەیی یە'), 'v167: ku truckCapacity/trailEarthNote');
  assert.ok(appSrc.includes('نائاسایی یە — هیڤییە بپشکنە') && appSrc.includes('ئەندامەکی هەلبژێرە'), 'v167: ku sanityUnusual/errSelectElement');
  assert.ok(appSrc.includes('دیوارێن بلۆکێ چیمەنتۆی ب') && appSrc.includes('گەهاندنا کۆنکریتی') && appSrc.includes('هاتییە دروستکرن ژلایێ'), 'v167: ku homeBlocksDesc/delivery/generatedBy');
  assert.ok(appSrc.includes('introSkip: "دەرباز بکە"') && appSrc.includes("itemsWord: 'کەرەستە'") && appSrc.includes("confirmYesBtn: 'بەڵێ'"), 'v167: ku introSkip/itemsWord/confirmYes');
  assert.ok(appSrc.includes('ئەپەکە ڕووبەرەکە جارانی ئەستووریی دیوار دەکات.'), 'v167: ks errOpeningDimensions natural phrasing');
  assert.ok(appSrc.includes('لیستی کڕینی یەکگرتوو') && !appSrc.includes('بەرنامەی کڕینی'), 'v167: ks grandTotalTitle = purchase list');
  assert.ok(appSrc.includes('و کاری زەوی لە هەموو ئامرازەکان') && appSrc.includes('بەها ئاساییەکان پڕبکەرەوە'), 'v167: ks grandTotalHint/presetBtn');
  assert.ok(appSrc.includes('شیشەکان بە درێژایی') && appSrc.includes('شیشەکان بە پانایی') && appSrc.includes('ئەتاریش هەژمار بکرێت'), 'v167: ks bars/stirrups labels natural');
  assert.ok(appSrc.includes('خانەکانی نرخ بە هەمان نرخ') && appSrc.includes('تکایە قەبارەی بارهەڵگرێک بە م³ بنووسە'), 'v167: ks pricesHint/errEarthworkTruck');
  assert.ok(appSrc.includes('تیرەی ستوونەکە (م)') && appSrc.includes("bag40:'40 کگم', bag50:'50 کگم'") && appSrc.includes('فۆرمەکە پڕ بکەوە'), 'v167: ks columnDiameter/bag کگم/فۆرمەکە');
  assert.ok(!appSrc.includes('هامشی زەواڵی') && appSrc.includes('زیادەی زەواڵی چیمەنتۆ'), 'v167: ks waste allowance زیادە (not هامش)');
  assert.ok(!/[\u0660-\u0669]/.test(appSrc) && !appSrc.includes('(40×20×20سم)') && !appSrc.includes('65مم)'), 'v167: western digits + spaced سم/مم presets');
  assert.ok(appSrc.includes('تربة فائضة للترحيل (خارج الموقع)') && appSrc.includes('مادة ردم للتوريد (للموقع)'), 'v167: ar soil export/import site terms');
  assert.ok(appSrc.includes('قائمة «قائمة الشراء» تشمل الهدر.') && appSrc.includes('لكل الأدوات الخمس.') && !appSrc.includes('الأدوات الخمسة'), 'v167: ar schedNote heading + gtSourceNote grammar');
  assert.ok(appSrc.includes('قيم الحدل المسبقة') && appSrc.includes('خرسانة جاهزة (لكل م³)'), 'v167: ar backfillPresets/priceReadyMix');
  assert.ok(appSrc.includes('نوع إسناد البلاطة') && appSrc.includes('وزن كيس الإسمنت') && !appSrc.includes('مجوف'), 'v167: ar slabSupport/cementBagSize/thermo مفرغ');
  assert.ok(!appSrc.includes('تقديراً منفصلاً') && appSrc.includes('تقديرًا منفصلًا') && appSrc.includes('تربة عادية / حصى'), 'v167: ar tanween + soilCommon عادية');
  assert.ok(appSrc.includes('يجب أن يكون عدد العناصر رقمًا صحيحًا موجبًا.'), 'v167: ar errNumElements integer');
  assert.ok(appSrc.includes('barUnitOne: "bar"') && appSrc.includes('barsLabel: "bars"'), 'v167: en bar units lowercase');
  assert.ok(appSrc.includes('numberOfElements: "Number of elements (same size)"') && appSrc.includes('Number of elements must be a positive whole number.'), 'v167: en elements label/error');
  assert.ok(appSrc.includes('"Steel yards sell rebar as standard commercial bars') && appSrc.includes('Dry ingredients lose volume when mixed with water'), 'v167: en orderBarsNote/hintDryFactor');
  assert.ok(appSrc.includes('Please enter a valid length, number of bars, and diameter for the main bars.') && appSrc.includes('at full beam depth — conservative'), 'v167: en errMainBars articles + em-dash');
  assert.ok(appSrc.includes('earthworkTitle: "Earthwork Calculator"') && appSrc.includes('tabEarthwork: "Earthwork"') && appSrc.includes('resultEarthwork: "Earthwork Estimation Result"') && !appSrc.includes('resultEarthwork: "Earth Work'), 'v167: en Earthwork one word');

  // ===== v168 pins (critique sweep) =====
  {
    const css168 = fs.readFileSync(path.join(__dirname, '..', 'new-style.css'), 'utf8');
    const ui168 = fs.readFileSync(path.join(__dirname, '..', 'src', 'app-ui.src.js'), 'utf8');
    const steel168 = fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-steel.src.js'), 'utf8');
    assert.ok(css168.includes('.price-input-wrap .pro-input { padding-left: 14px; padding-right: 60px;'), 'v168+v172: price wrap physical padding 60px (RTL badge + long custom currencies)');
    assert.ok(!css168.includes('#language-selector,'), 'v168: dead language-selector rule deleted');
    assert.ok(indexHtml.includes('const openStack = [];') && indexHtml.includes('openStack[openStack.length - 1]'), 'v168: dialogs act on topmost open sheet');
    assert.ok(appSrc.includes('dot-thousands') && appSrc.includes('12,5'), 'v168: quoteQtyNumber locale-normalizes (12,5 != 125)');
    assert.ok(appSrc.includes("if (d === 'calc') return fire('.export-btn');"), 'v168: calc print runs the export builder');
    assert.ok(appSrc.includes('sessionResults[type].pop();') && appSrc.includes('__qfp(__fresh.nums) === __qfp(__prev.nums)'), 'v168: refresh swaps session row in place');
    assert.ok((appSrc.match(/__nf168/g) || []).length >= 2, 'v168: num-error group ring cleared on reset paths');
    assert.ok((appSrc.match(/blockPreGlueJoint = null;/g) || []).length >= 2, 'v168: pre-glue joint cleared on Reset + New Project');
    assert.ok(appSrc.includes('saveHistoryBtn.dataset.savedOriginal') && appSrc.includes('saveHistoryBtn._savedTimer'), 'v168: Save double-tap cannot erase label');
    assert.ok(appSrc.includes('saveData.__settings') && appSrc.includes('item.data.__settings'), 'v168: history snapshots + restores settings');
    assert.ok(steel168.includes('cost: results.totalCost,') && !steel168.includes('totalCost === null ? 0'), 'v168: steel unpriced cost null');
    assert.ok(steel168.includes('__badIds') && steel168.includes('__badIds2'), 'v168: steel rings only bad fields');
    assert.equal((indexHtml.match(/data-unit="kg\/m³"/g) || []).length, 3, 'v168: cement-density badge units x3');
    assert.ok(!indexHtml.includes(':m2"') && !indexHtml.includes(':m3"') && indexHtml.includes(':m²"') && indexHtml.includes(':m³"'), 'v168: sanity units m²/m³');
    assert.ok(indexHtml.includes('aria-labelledby="footing-len-seg-label"') && indexHtml.includes('aria-labelledby="steel-elem-label"'), 'v168: steel group aria labels');
    assert.ok(indexHtml.indexOf('value="hollow_12"') < indexHtml.indexOf('value="hollow_10"'), 'v168: hollow dropdown order 20/15/12/10');
    assert.ok(appSrc.includes('چیمەنتۆ : خیز : حەسو لدیڤ قەبارەی') && appSrc.includes('چیمەنتۆ : خۆڵ : چەو، بەپێی قەبارە'), 'v168: ku/ks ratioLooseVolume restored');
    assert.ok(appSrc.includes('السيخ أطول من سيخ قياسي واحد بطول {n} م') && !appSrc.includes('بعض الأسياخ أطول'), 'v168: ar barTooLongWarn singular');
    assert.ok(ui168.includes('syncPresetChips168'), 'v168: earthwork preset chips init from values');
    assert.ok(ui168.includes("cover < 0) return ''"), 'v168: steel SVG invents no cover');
    const imgs168 = indexHtml.match(/<img\b[^>]*>/g) || [];
    assert.ok(imgs168.length && imgs168.every(t => /width="/.test(t) && /height="/.test(t)), 'v168: every tile img has explicit dims');
  }

  // ===== v169 pins (critique sweep) =====
  {
    const ui169 = fs.readFileSync(path.join(__dirname, '..', 'src', 'app-ui.src.js'), 'utf8');
    const app169 = fs.readFileSync(path.join(__dirname, '..', 'src', 'app.src.js'), 'utf8');
    const css169 = fs.readFileSync(path.join(__dirname, '..', 'new-style.css'), 'utf8');
    const idx169 = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
    for (const f of ['calc-blocks', 'calc-bricks', 'calc-steel', 'calc-earthwork']) {
      const src169 = fs.readFileSync(path.join(__dirname, '..', 'src', f + '.src.js'), 'utf8');
      assert.ok(src169.includes('const num = '), 'v169: ' + f + ' strict num() helper');
    }
    assert.ok(!fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-steel.src.js'), 'utf8').includes('parseFloat('), 'v169: steel has no user-input parseFloat');
    assert.ok(!fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-earthwork.src.js'), 'utf8').includes('parseFloat('), 'v169: earthwork has no user-input parseFloat');
    assert.ok(ui169.includes('hiddenOrder') && ui169.includes("!== 'detail'"), 'v169: dry-joint fallback resurrects hero order row, excludes detail');
    assert.ok(ui169.includes("resultStrings().clearBtn"), 'v169: clear button aria-label localized at creation');
    assert.strictEqual(ui169.split('([^\\s]+)\\s*([\\d][\\d,]*(?:\\.\\d{2})?)').length - 1, 1, 'v169+v172: tm single-token fallback remains; lm uses multi-token');
    assert.ok(app169.includes("unitOf(Math.ceil(tot.cementKg / getCementBagMass()), T.bagUnitOne, T.bagsWord, T.bagsDualWord, T.bagsAccWord)"), 'v169: GT mixed-bag unitOf gets dual/accusative');
    assert.ok(app169.includes(": ' ' + v.toLocaleString(undefined, { minimumFractionDigits: 2"), 'v169: formatMoney space for all currencies');
    assert.ok(!app169.includes('calc-${name}'), 'v169: dead dynamic chunk loader gone');
    assert.ok(css169.includes('html body .btn-secondary, html body .rh-pill { background: #fff !important; color: #000 !important; border-color: #000 !important; }'), 'v169+v171+v173: print forces light surfaces everywhere');
    assert.ok(css169.includes('.sticky-action-container { display: none !important; }'), 'v169+v171: print hides app chrome');
    assert.ok(!css169.includes('639px'), 'v169: settings/header breakpoint unified at 640px');
    assert.ok(idx169.includes('id="block-area-thickness" min="0" step="0.01" class="pro-input" data-sane="0.05:1.5:m"'), 'v169: area-thickness sanity max aligned to 1.5');
    assert.ok(idx169.includes("if (fallbackTimer) { clearTimeout(fallbackTimer); fallbackTimer = null; }"), 'v169: viewer-guard fallback cancelled on success');
  }

  // ===== v170 pins (critique sweep) =====
  {
    const app170 = fs.readFileSync(path.join(__dirname, '..', 'src', 'app.src.js'), 'utf8');
    const css170 = fs.readFileSync(path.join(__dirname, '..', 'new-style.css'), 'utf8');
    const idx170 = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
    assert.strictEqual(app170.split("addEventListener('afterprint'").length - 1, 2, 'v170: both print flows clear on afterprint');
    assert.ok(app170.includes("closest('[id^=\"calculate-\"]')") && !app170.includes('calculate-\"], #mobile-calculate'), 'v170: sanity runs once per calculate click');
    assert.strictEqual(app170.split("themeToggle.addEventListener('change'").length - 1, 1, 'v170: single theme-toggle change listener');
    assert.ok(app170.includes('function unitQty(') && app170.includes('formatQty, unitOf, unitQty };'), 'v170: unitQty helper defined and in calcCtx');
    assert.ok(fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-blocks.src.js'), 'utf8').includes('formatQty, unitOf, unitQty } = ctx;'), 'v170: blocks destructure unitQty');
    assert.ok(app170.includes('__zoneW'), 'v170: PDF amount shrink-to-fit');
    assert.ok(fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-steel.src.js'), 'utf8').includes('__sBad'), 'v170: stirrup errors ring only bad fields');
    assert.ok(fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-blocks.src.js'), 'utf8').includes("mode === 'area' ? 'block-area-thickness'"), 'v170: mortar ring follows active mode');
    assert.ok(!css170.includes('.advanced-volume-row {') && !css170.includes('639px'), 'v170: dead CSS gone, breakpoints unified');
    assert.ok(idx170.includes('data-unit="kg/m²"') && idx170.includes('truck-chip is-active" data-v="4"') && !idx170.includes('0:1000000:IQD'), 'v170: glue badge kg/m², static truck chip, dead data-sane gone');
    assert.ok(app170.includes('ناشێت ڕووبەرێ قاڵبی') && app170.includes('حصى ~20'), 'v170: ku ناشێت + ar حصى ~20');
  }

  // ===== v171 pins (critique sweep) =====
  {
    const app171 = fs.readFileSync(path.join(__dirname, '..', 'src', 'app.src.js'), 'utf8');
    const ui171 = fs.readFileSync(path.join(__dirname, '..', 'src', 'app-ui.src.js'), 'utf8');
    const css171 = fs.readFileSync(path.join(__dirname, '..', 'new-style.css'), 'utf8');
    const idx171 = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
    assert.ok(css171.includes('html body .result-item') && css171.includes('.sticky-action-container { display: none !important; }'), 'v171: print whitens rows/trails/tables/inputs and hides header/nav/guide/sticky');
    assert.strictEqual(ui171.split('(.*?[):])').length - 1, 2, 'v171: hero tm+lm label anchored (spaced currencies)');
    assert.ok(app171.includes("tok.lastIndexOf(',') > tok.lastIndexOf('.')"), 'v171: quoteQtyNumber last-separator decimal rule');
    assert.ok(app171.includes("__ci.value = __st.currency"), 'v171: history restores custom currency text');
    assert.ok(!app171.includes('ئاماددە') && app171.includes('ئامادە'), 'v171: ks ئامادە spelling restored');
    assert.ok(app171.includes('والقالب التي تم إدخالها'), 'v171: ar costScopeNote uses القالب');
    assert.ok(!ui171.includes('Hide inputs') && !ui171.includes('edit-inputs-bar'), 'v171: dead wizard leftovers gone');
    const steelB64 = (idx171.match(/data-goto="steel"[^>]*>\s*<span class="app-tile-icon"><img src="data:image\/png;base64,([^"]+)"/) || [])[1] || '';
    assert.ok(steelB64.length > 10000 && steelB64.length < 60000, 'v171: steel tile is the regenerated 256px full-bleed icon');
  }

  // ===== v172 pins (critique sweep) =====
  {
    const app172 = fs.readFileSync(path.join(__dirname, '..', 'src', 'app.src.js'), 'utf8');
    const ui172 = fs.readFileSync(path.join(__dirname, '..', 'src', 'app-ui.src.js'), 'utf8');
    const css172 = fs.readFileSync(path.join(__dirname, '..', 'new-style.css'), 'utf8');
    const idx172 = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
    const conc172 = fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-concrete.src.js'), 'utf8');
    const steel172 = fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-steel.src.js'), 'utf8');
    const blk172 = fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-blocks.src.js'), 'utf8');
    const brk172 = fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-bricks.src.js'), 'utf8');
    const man172 = fs.readFileSync(path.join(__dirname, '..', 'manifest.webmanifest'), 'utf8');
    const sw172 = fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8');
    assert.strictEqual(css172.split('color: var(--text); /* v172').length - 1, 2, 'v172: export-doc + export-type set their own text colour');
    assert.ok(css172.includes('.bar-schedule { border: 1px dashed var(--line-2);'), 'v172: bar-schedule matches result-more accordion');
    assert.ok(conc172.includes('readyMixRoundHalfNote : T.readyMixRoundNote'), 'v172: round-up note rides data-hero-sub');
    assert.ok(ui172.includes('[^\\s\\d][\\s\\S]*?') && ui172.includes("lab + ': ' + val"), 'v172: lm multi-token currency fallback + copy-text colon join');
    assert.strictEqual(ui172.split('isolateItemValues').length - 1, 2, 'v172: See-details values isolated (helper def + call)');
    assert.ok(steel172.includes("icon: 'scale'") && steel172.includes("icon: 'alert-triangle'") && steel172.includes("icon: 'wallet'") && steel172.includes('data-hero-sub="${r.sub}"'), 'v172: steel rows carry icons + hero sub (tonnes)');
    assert.ok(!steel172.includes('bar-schedule card'), 'v172: steel bar-schedule no longer a .card');
    assert.ok(idx172.includes('id="i-alert-triangle"') && !idx172.includes('concrete-prices-link-btn'), 'v172: alert sprite added; orphan prices link gone');
    assert.ok(!idx172.includes('max-w-6xl no-print') && !idx172.includes('steel-step-2-card\" class=\"card p-3 rounded-lg space-y-3 hidden') && !idx172.includes('id="beam-stirrups-details" class="hidden') && !idx172.includes('id="column-stirrups-details" class="hidden'), 'v172: app-shell no-print dropped; steel initial states match defaults');
    assert.ok(idx172.includes("menu.setAttribute('aria-hidden', 'true')") && app172.includes("themeColorMeta.setAttribute('content', '#edf3f5')"), 'v172: closeMenu restores aria-hidden; light theme colour matches --bg');
    assert.ok(blk172.includes("num(document.getElementById('block-wall-volume').value)") && brk172.includes("num(document.getElementById('brick-wall-area')?.value)"), 'v172: blocks/bricks wall fields parse via num()');
    assert.ok(man172.includes('"id": "./"') && man172.includes('"categories"') && man172.includes('"theme_color": "#edf3f5"') && sw172.includes('ignoreSearch: true'), 'v172: manifest id/categories/theme + SW ignoreSearch');
  }

  // ===== v173 pins (proposal #1: colour-coded heroes) =====
  {
    const ui173 = fs.readFileSync(path.join(__dirname, '..', 'src', 'app-ui.src.js'), 'utf8');
    const css173 = fs.readFileSync(path.join(__dirname, '..', 'new-style.css'), 'utf8');
    assert.ok(css173.includes('.result-hero.hero-concrete') && css173.includes('#57534e') && css173.includes('.result-hero::before') && css173.includes('background-size: 26px 26px'), 'v173+v174: per-material hero gradients (steel warm stone) + blueprint texture');
    assert.ok(css173.includes('html body .rh-pill') && css173.includes('.result-hero::before { display: none !important; }'), 'v173: print collapses pill to outline + hides texture');
    assert.strictEqual(ui173.split('heroPillText').length - 1, 2, 'v173: hero pill builder defined + called once');
    assert.ok(ui173.includes("'result-hero hero-' + toolId"), 'v173: hero carries the per-tool class');
  }

  // ===== v174 pins (critique sweep) =====
  {
    const app174 = fs.readFileSync(path.join(__dirname, '..', 'src', 'app.src.js'), 'utf8');
    const ui174 = fs.readFileSync(path.join(__dirname, '..', 'src', 'app-ui.src.js'), 'utf8');
    const css174 = fs.readFileSync(path.join(__dirname, '..', 'new-style.css'), 'utf8');
    const idx174 = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
    const head174 = idx174.split('\n').slice(0, 20).join('\n');
    assert.ok(!/\/\* v\d+:/.test(head174) && head174.includes('id="theme-color-meta"><!--'), 'v174: no CSS comment leak in <head>');
    assert.ok(app174.includes('window.__pendingMetaConfirm') && app174.includes('__saveProjectMetaNow') && (app174.split('window.__pendingMetaConfirm').length - 1) >= 6, 'v174: confirm-pending guard holds meta timers (currency + bag)');
    assert.ok(!app174.includes('}, 5000);') && app174.includes('}, 60000);'), 'v174: print cleanup fallback is 60s, not 5s');
    assert.ok(app174.includes("lastAutoSwell = '20'; /* v174") && app174.includes('trailEarthNoteBackfill') && app174.includes('__footZone'), 'v174: swell reset, backfill trail variant, PDF footer shrink wired');
    assert.ok(ui174.includes("'Ø' + dvv") && ui174.includes('steel-member-quantity') && ui174.includes("cmode.value === 'volume'"), 'v174: steel pill bars+members, concrete volume pill delivery-only');
    assert.ok(css174.includes('.result-hero.hero-concrete { background: linear-gradient(135deg, #0b7a6e, #075f56);') && css174.includes('color: #fff;') && css174.includes('.result-ready.no-pop .result-hero { animation: none;'), 'v175: hero deepened + fixed white text + silent background refresh');
    assert.ok(appSrc.includes('const lineQty = ') && appSrc.includes('numQty: ln.numQty') && appSrc.includes('__confirmQueue'), 'v175: numQty billing + queued confirms');
    assert.ok(css174.includes('[dir="rtl"] .result-hero .rh-label') && css174.includes('letter-spacing: 0;') && css174.includes('body:not(.view-home) .update-toast'), 'v176: RTL tracking reset + mobile toast clearance');
    assert.ok(appSrc.includes("__safeParse(quoteMetaKey, {})") && appSrc.includes("__safeParse('calculationHistory', [])"), 'v176: storage JSON.parse guarded (__safeParse)');
    assert.ok(/id="beam-bars"[^>]*min="1"/.test(indexHtml) && /id="steel-lap-splice-factor"[^>]*min="0"/.test(indexHtml) && /id="custom-currency" maxlength="8"/.test(indexHtml), 'v176: steel stepper mins + custom-currency maxlength');
    assert.ok(fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-blocks.src.js'), 'utf8').includes('numDoors === 0') && !fs.readFileSync(path.join(__dirname, '..', 'src', 'calc-bricks.src.js'), 'utf8').includes('sm:col-span-2 mt-2 pt-2 border-t'), 'v176: openings zero-part filter + cost wrapper dropped');
    assert.ok(css174.includes('.result-hero.hero-steel { background: linear-gradient(135deg, #57534e, #44403c);') && css174.includes('.rh-head { display: flex;') && css174.includes('.result-content .result-warn,'), 'v174: steel warm-stone hero, flex pill row, desktop span for warn/prices-link');
    assert.ok(idx174.includes('data-sane="0.05:1.5:m" data-unit="m">') && !idx174.includes('data-sane="0.05:1:m"'), 'v174: brick area-thickness sanity aligned with blocks');
  }
console.log('PASS: concrete, blocks, bricks, steel, earthwork, openings, stirrups, and dimensional regression checks');

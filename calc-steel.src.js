/* calc-steel.js — lazy-loaded calculator chunk. Loaded by app.js on first use
   (tab open or Calculate tap); registers its handler instead of running at startup. */
window.__calcHandlers = window.__calcHandlers || {};
window.__calcHandlers.steel = function (ctx) {
  var localStorage = window.__meStorage;
  const { translations, fill, getCurrency, getWastageFactor, renderSessionTable, showError, sessionResults, lastCalcData, errorBox , formatMoney, formatQty, unitOf, unitQty } = ctx;

  const num = (v) => { const t = String(v == null ? '' : v).trim(); return t === '' ? NaN : Number((window.__normalizeNumText || ((x) => x))(t)); }; // v169: strict parse — parseFloat silently truncated "4.2.5" to 4.2 (concrete already used Number)
  const calculateLengthWithLap = (singleBarLength, numberOfBars, diameter, includeLap, standardLength, lapFactor) => {
    if (!includeLap || singleBarLength <= standardLength) {
      return { totalLength: singleBarLength * numberOfBars, totalLapLength: 0, spliceCount: 0 };
    }
    const lapLength = lapFactor * (diameter / 1000);
    if (standardLength <= lapLength) return { totalLength: NaN, totalLapLength: NaN, spliceCount: 0 };
    const splicesPerBar = Math.max(0, Math.ceil((singleBarLength - lapLength) / (standardLength - lapLength) - 1e-9) - 1); // v129: -1e-9 so float dust just above an exact fit does not invent a splice

    if (splicesPerBar <= 0) {
      return { totalLength: singleBarLength * numberOfBars, totalLapLength: 0, spliceCount: 0 };
    }

    const totalSplices = splicesPerBar * numberOfBars;
    const totalLapLength = totalSplices * lapLength;
    const totalFinalLength = (singleBarLength * numberOfBars) + totalLapLength;

    return { totalLength: totalFinalLength, totalLapLength: totalLapLength, spliceCount: totalSplices };
  };

  const lang = localStorage.getItem('language') || 'en';
  const T = translations[lang] || translations.en;

  const currency = getCurrency();
  const wastageFactor = getWastageFactor();
  if (wastageFactor === null) return;
  const costPerKgRaw = document.getElementById('steel-cost').value.trim();
  // An empty price field means "not entered" — it must never show as 0 cost.
  const costPerKg = costPerKgRaw === '' ? null : Number(costPerKgRaw);
  const selectedElement = document.getElementById('steel-element-selector').value;
  if (!selectedElement) {
    showError(T.errSelectElement, ['steel-element-selector']);
    return;
  }
  // v114: one-way slab, staircase, BRC mesh and custom bars were deleted from
  // "Choose element" by user request — only footing/beam/column/slab remain.
  const memberQuantity = Number(document.getElementById('steel-member-quantity')?.value);
  if (!Number.isInteger(memberQuantity) || memberQuantity < 1) { showError(T.errNumElements, ['steel-member-quantity']); return; } /* v177: empty member count errors like concrete/earthwork quantity instead of silently defaulting to 1 */
  if (costPerKg !== null && (!Number.isFinite(costPerKg) || costPerKg < 0)) { showError(T.errRequiredFields, ['steel-cost']); return; }

  // v151: lap splices are added ONLY when the explicit checkbox is ticked —
  // merely opening the advanced section must never change the steel weight.
  const includeLap = !!document.getElementById('steel-include-lap')?.checked;
  const standardBarLength = num(document.getElementById('steel-standard-bar-length').value);
  const lapSpliceFactor = num(document.getElementById('steel-lap-splice-factor').value);

  // v131 (user audit): the shop bar length also feeds the bars-to-buy count
  // with lap splices CLOSED — validate it unconditionally, or an empty/0/-5
  // field silently produced NaN/Infinity/negative bar counts everywhere.
  if (isNaN(standardBarLength) || standardBarLength <= 0) {
    showError(includeLap ? T.errLapSplice : T.errRequiredFields, ['steel-standard-bar-length']); // v162 bug 5; v165: ring only the field that is actually bad
    return;
  }
  if (includeLap && (isNaN(lapSpliceFactor) || lapSpliceFactor <= 0)) {
    showError(T.errLapSplice, ['steel-standard-bar-length', 'steel-lap-splice-factor']);
    return;
  }

  const weightPerMeter = (diameter) => (diameter * diameter) / 162;
  const perMemberNote = memberQuantity > 1 ? `, ${T.perMember}` : '';
  const wasteNote = ` (${T.withWastage}${perMemberNote})`;

  let results = { totalLapLength: 0, totalSplices: 0 };
  let inputsValid = false;
  let description = '';
  let breakdownRows = [];          // { label, value } — details
  const scheduleRows = [];         // bar-bending schedule: { dia, shape, count, cut, total }
  const byDiameter = {};           // dia -> total cut length (m), all members, incl. laps
  const addDiameter = (dia, lenMeters) => {
    const d = Number(dia);
    if (!byDiameter[d]) byDiameter[d] = 0;
    byDiameter[d] += lenMeters;
  };
  const lapGuard = (r) => {
    if (!Number.isFinite(r.totalLength)) { showError(T.errLapSplice, ['steel-standard-bar-length', 'steel-lap-splice-factor']); return false; }
    // v124 (user audit): the headline lap totals must scale with the number
    // of identical members, exactly like the weights and order lengths do.
    results.totalLapLength += r.totalLapLength * memberQuantity;
    results.totalSplices += r.spliceCount * memberQuantity;
    return true;
  };

  if (selectedElement === 'footing' || selectedElement === 'slab') {
    const length = num(document.getElementById(`${selectedElement}-length`).value);
    const width = num(document.getElementById(`${selectedElement}-width`).value);
    description = `${length} × ${width} m`;
    const coverMmGrid = num(document.getElementById(`${selectedElement}-cover`)?.value);
    // v131 (user audit): an empty cover field is an error, not a silent 40 mm.
    if (!Number.isFinite(coverMmGrid) || coverMmGrid < 0) { showError(T.errRequiredFields, [`${selectedElement}-cover`]); return; }
    const coverGrid = coverMmGrid / 1000;
    // v136 (user slab example): identical top/bottom rebar layers for a slab
    // (1 = one layer, 2 = the same grid again on top).
    let layerCount = 1;
    if (selectedElement === 'slab') {
      layerCount = Number(document.getElementById('slab-layers')?.value || 1);
      if (!Number.isInteger(layerCount) || layerCount < 1) { showError(T.errRequiredFields, ['slab-layers']); return; }
    }
    const runLen = length - 2 * coverGrid;
    const runWid = width - 2 * coverGrid;

    let barsAlongLength, diameterLen, barsAlongWidth, diameterWid;

    // v158: each direction carries its own Spacing|Count choice; with
    // "same bars both directions" ticked, the length row drives both.
    const diffDir = !!document.getElementById(`${selectedElement}-same-dir`) && !document.getElementById(`${selectedElement}-same-dir`).checked;
    const readDir = (dirKey) => {
      const useKey = dirKey === 'wid' && !diffDir ? 'len' : dirKey;
      const modeEl = document.getElementById(`${selectedElement}-${useKey}-mode`);
      const dirMode = modeEl && modeEl.value === 'number' ? 'number' : 'spacing';
      const dia = num(document.getElementById(`${selectedElement}-diameter-${useKey}`)?.value);
      if (dirMode === 'number') {
        return { mode: dirMode, diameter: dia, count: Number(document.getElementById(`${selectedElement}-number-${useKey}`)?.value) };
      }
      return { mode: dirMode, diameter: dia, spacing: num(document.getElementById(`${selectedElement}-spacing-${useKey}`)?.value) };
    };
    const dirLen = readDir('len');
    const dirWid = readDir('wid');
    diameterLen = dirLen.diameter;
    diameterWid = dirWid.diameter;
    const anyNumberMode = dirLen.mode === 'number' || dirWid.mode === 'number';
    const badNumber = [dirLen, dirWid].some(d => d.mode === 'number' && (!Number.isFinite(d.count) || d.count <= 0 || !Number.isInteger(d.count)));
    const badSpacing = [dirLen, dirWid].some(d => d.mode === 'spacing' && (!Number.isFinite(d.spacing) || d.spacing <= 0));
    const badDia = ![diameterLen, diameterWid].every(d => Number.isFinite(d) && d > 0);
    const dimsBad = !Number.isFinite(length) || !Number.isFinite(width) || length <= 0 || width <= 0 || runLen <= 0 || runWid <= 0; // v124: oversized cover must never yield zero/negative runs
    if (badNumber || ((badDia || dimsBad) && anyNumberMode)) {
      const __badIds = []; // v168: ring only the fields that are actually bad (was: every field incl. hidden/inactive modes)
      if (dimsBad) __badIds.push(`${selectedElement}-length`, `${selectedElement}-width`);
      if (runLen <= 0 || runWid <= 0) __badIds.push(`${selectedElement}-cover`);
      if (badDia) { __badIds.push(`${selectedElement}-diameter-len`); if (diffDir) __badIds.push(`${selectedElement}-diameter-wid`); }
      if (badNumber) { if (dirLen.mode === 'number') __badIds.push(`${selectedElement}-number-len`); if (diffDir && dirWid.mode === 'number') __badIds.push(`${selectedElement}-number-wid`); }
      showError(T.errNumberInputs, __badIds);
      return;
    }
    if (badSpacing || badDia || dimsBad) {
      const __badIds2 = []; // v168: same precise ringing for the spacing branch
      if (dimsBad) __badIds2.push(`${selectedElement}-length`, `${selectedElement}-width`);
      if (runLen <= 0 || runWid <= 0) __badIds2.push(`${selectedElement}-cover`);
      if (badDia) { __badIds2.push(`${selectedElement}-diameter-len`); if (diffDir) __badIds2.push(`${selectedElement}-diameter-wid`); }
      if (badSpacing) { if (dirLen.mode === 'spacing') __badIds2.push(`${selectedElement}-spacing-len`); if (diffDir && dirWid.mode === 'spacing') __badIds2.push(`${selectedElement}-spacing-wid`); }
      showError(T.errSpacingInputs, __badIds2);
      return;
    }
    // v136: spacing counts run over the CLEAR distribution length, +1 last bar.
    barsAlongLength = dirLen.mode === 'spacing'
      ? Math.ceil(((width * 1000) - 2 * coverMmGrid) / dirLen.spacing - 1e-9) + 1
      : dirLen.count;
    barsAlongWidth = dirWid.mode === 'spacing'
      ? Math.ceil(((length * 1000) - 2 * coverMmGrid) / dirWid.spacing - 1e-9) + 1
      : dirWid.count;
    barsAlongLength *= layerCount;
    barsAlongWidth *= layerCount;
    const lenLapResult = calculateLengthWithLap(runLen, barsAlongLength, diameterLen, includeLap, standardBarLength, lapSpliceFactor);
    const widLapResult = calculateLengthWithLap(runWid, barsAlongWidth, diameterWid, includeLap, standardBarLength, lapSpliceFactor);
    if (!lapGuard(lenLapResult) || !lapGuard(widLapResult)) return;

    const weightAlongLength = lenLapResult.totalLength * weightPerMeter(diameterLen) * wastageFactor;
    const weightAlongWidth = widLapResult.totalLength * weightPerMeter(diameterWid) * wastageFactor;

    breakdownRows.push({
      label: `${T.lengthwiseBars} (<bdi dir="ltr">Ø${diameterLen}mm</bdi>)`,
      value: `${unitQty(barsAlongLength, T.barUnitOne, T.barsLabel, T.barsDualWord, T.barsAccWord)} · ${formatQty(weightAlongLength)} ${T.kgUnit}${wasteNote}`
    });
    breakdownRows.push({
      label: `${T.widthwiseBars} (<bdi dir="ltr">Ø${diameterWid}mm</bdi>)`,
      value: `${unitQty(barsAlongWidth, T.barUnitOne, T.barsLabel, T.barsDualWord, T.barsAccWord)} · ${formatQty(weightAlongWidth)} ${T.kgUnit}${wasteNote}`
    });
    scheduleRows.push({ dia: diameterLen, shape: T.shapeStraight, count: barsAlongLength, cut: runLen, total: lenLapResult.totalLength });
    scheduleRows.push({ dia: diameterWid, shape: T.shapeStraight, count: barsAlongWidth, cut: runWid, total: widLapResult.totalLength });
    if (layerCount > 1) breakdownRows.push({ label: T.slabLayers, value: layerCount === 2 ? fill(T.layersCountNote, { n: layerCount }) : String(layerCount) }); // v159+v166: "(top + bottom)" only makes sense for exactly 2 layers

    addDiameter(diameterLen, lenLapResult.totalLength * memberQuantity);
    addDiameter(diameterWid, widLapResult.totalLength * memberQuantity);

    results.totalWeight = (weightAlongLength + weightAlongWidth) * memberQuantity;
    results.totalCost = costPerKg === null ? null : results.totalWeight * costPerKg;
    inputsValid = true;
  }
  else if (selectedElement === 'beam' || selectedElement === 'column') {
    const isBeam = selectedElement === 'beam';
    const length = num(document.getElementById(isBeam ? 'beam-length' : 'column-height').value);
    description = `${length} m`;
    const coverMmMain = num(document.getElementById(`${selectedElement}-cover`)?.value);
    // v131 (user audit): an empty cover field is an error, not a silent 40 mm.
    if (!Number.isFinite(coverMmMain) || coverMmMain < 0) { showError(T.errRequiredFields, [`${selectedElement}-cover`]); return; }
    const coverMain = coverMmMain / 1000;
    const runLen = length - 2 * coverMain;

    const numBars = Number(document.getElementById(`${selectedElement}-bars`).value);
    const diameter = num(document.getElementById(`${selectedElement}-diameter`).value);

    if (!Number.isFinite(length) || !Number.isFinite(numBars) || !Number.isFinite(diameter) || length <= 0 || coverMain < 0 || runLen <= 0 || numBars <= 0 || diameter <= 0 || !Number.isInteger(numBars)) {
      showError(T.errMainBars, [selectedElement === 'column' ? 'column-height' : `${selectedElement}-length`, `${selectedElement}-diameter`, `${selectedElement}-bars`, `${selectedElement}-cover`]); // v163: Column's length field is column-height
      return;
    }

    const lapResult = calculateLengthWithLap(runLen, numBars, diameter, includeLap, standardBarLength, lapSpliceFactor);
    if (!lapGuard(lapResult)) return;

    const mainWeight = lapResult.totalLength * weightPerMeter(diameter) * wastageFactor;
    addDiameter(diameter, lapResult.totalLength * memberQuantity);
    breakdownRows.push({
      label: `${T.mainBarDetails} (<bdi dir="ltr">Ø${diameter}mm</bdi>)`,
      value: `${unitQty(numBars, T.barUnitOne, T.barsLabel, T.barsDualWord, T.barsAccWord)} · ${formatQty(mainWeight)} ${T.kgUnit}${wasteNote}`
    });
    scheduleRows.push({ dia: diameter, shape: T.shapeStraight, count: numBars, cut: runLen, total: lapResult.totalLength });

    let stirrupWeight = 0;
    const includeStirrups = document.getElementById(`${selectedElement}-include-stirrups`).checked;
    if (includeStirrups) {
      const elWidth = num(document.getElementById(`${selectedElement}-width-dim`).value);
      const elDepth = num(document.getElementById(`${selectedElement}-depth-dim`).value);
      const cover = num(document.getElementById(`${selectedElement}-cover`).value);
      const stirrupSpacing = num(document.getElementById(`${selectedElement}-stirrup-spacing`).value);
      const stirrupDiameter = num(document.getElementById(`${selectedElement}-stirrup-diameter`).value);

      if ([elWidth, elDepth, stirrupSpacing, stirrupDiameter].some(v => !Number.isFinite(v) || v <= 0) || !Number.isFinite(cover) || cover < 0 || elWidth <= 2 * cover + stirrupDiameter || elDepth <= 2 * cover + stirrupDiameter) { // v155: stirrup cover may be 0, like main-bar cover (>= 0)
        const __sBad = []; // v170: ring only the actually-bad stirrup fields
        if (!Number.isFinite(elWidth) || elWidth <= 0 || elWidth <= 2 * cover + stirrupDiameter) __sBad.push(`${selectedElement}-width-dim`);
        if (!Number.isFinite(elDepth) || elDepth <= 0 || elDepth <= 2 * cover + stirrupDiameter) __sBad.push(`${selectedElement}-depth-dim`);
        if (!Number.isFinite(stirrupSpacing) || stirrupSpacing <= 0) __sBad.push(`${selectedElement}-stirrup-spacing`);
        if (!Number.isFinite(stirrupDiameter) || stirrupDiameter <= 0) __sBad.push(`${selectedElement}-stirrup-diameter`);
        if (!Number.isFinite(cover) || cover < 0) __sBad.push(`${selectedElement}-cover`);
        showError(T.errStirrups, __sBad);
        return;
      }
      const singleStirrupLength = (2 * (elWidth - 2 * cover) + 2 * (elDepth - 2 * cover) + 2 * (10 * stirrupDiameter)) / 1000;
      const numStirrups = Math.ceil((length * 1000) / stirrupSpacing - 1e-9) + 1; // v156 float epsilon
      const stirrupTotalLength = numStirrups * singleStirrupLength;
      stirrupWeight = stirrupTotalLength * weightPerMeter(stirrupDiameter) * wastageFactor;
      addDiameter(stirrupDiameter, stirrupTotalLength * memberQuantity);
      breakdownRows.push({
        label: `${T.stirrupDetails} (<bdi dir="ltr">Ø${stirrupDiameter}mm</bdi>)`,
        value: `${unitQty(numStirrups, T.barUnitOne, T.barsLabel, T.barsDualWord, T.barsAccWord)} · ${formatQty(stirrupWeight)} ${T.kgUnit}${wasteNote} · ${T.schedCutLen.split('(')[0].trim()} ${singleStirrupLength.toFixed(2)} m (2×10d)`
      });
      scheduleRows.push({
        dia: stirrupDiameter,
        shape: `${T.shapeRing} ${elWidth - 2 * cover} × ${elDepth - 2 * cover} mm`,
        count: numStirrups, cut: singleStirrupLength, total: stirrupTotalLength
      });
    }

    results.totalWeight = (mainWeight + stirrupWeight) * memberQuantity;
    results.totalCost = costPerKg === null ? null : results.totalWeight * costPerKg;
    inputsValid = true;
  }

  if (!inputsValid) {
    showError(T.errRequiredFields);
    return;
  }

  const elementName = T[selectedElement] || selectedElement;
  /* purchase-order numbers: per-diameter weights and stock-bar counts */
  /* v136 (user slab example): stock bars to buy counted by CUT-LENGTH GROUP,
     not pooled metres — pieces of one cut length are grouped per stock bar:
     21 x 5.95 m -> 11 stocks (2/stock), 31 x 3.95 m -> 11 stocks (3/stock),
     total 22. (Lap-spliced runs keep the pooled-metres estimate.) */
  const stockBarsByDia = {};
  {
    const pooledBars = d => Math.ceil((byDiameter[d] * wastageFactor) / standardBarLength - 1e-9); // v156 float epsilon // v152: stock counts include the wastage allowance (weights already did)
    if (includeLap && results.totalSplices > 0) {
      Object.keys(byDiameter).forEach(d => { stockBarsByDia[d] = pooledBars(d); });
    } else {
      const cutGroups = {}; // dia -> cutKey -> { cut, count, total }
      scheduleRows.forEach(r => {
        const dia = Number(r.dia);
        const key = r.cut.toFixed(3);
        if (!cutGroups[dia]) cutGroups[dia] = {};
        const g = cutGroups[dia][key] || (cutGroups[dia][key] = { cut: r.cut, count: 0, total: 0 });
        g.count += r.count * memberQuantity;
        g.total += r.total * memberQuantity;
      });
      Object.keys(byDiameter).forEach(d => {
        const diaGroups = cutGroups[d];
        if (!diaGroups) { stockBarsByDia[d] = pooledBars(d); return; }
        /* v153: pack ALL pieces of this diameter together (first-fit
           decreasing) instead of ceiling each cut-length group separately —
           remainders of different cut lengths now share a stock bar, so the
           count stops jumping. Canonical single-group examples unchanged:
           21 x 5.95 m -> 11 stocks, 31 x 3.95 m -> 11 stocks. */
        const pieces = [];
        { // v155: wastage apportioned across cut-length groups by largest remainder (was: ceil per group — 4+4 pieces at 5% ordered 5+5=10 instead of 9)
          const groups = Object.keys(diaGroups).map(k => diaGroups[k]);
          const target = Math.ceil(groups.reduce((sum, g) => sum + g.count, 0) * wastageFactor - 1e-9); // v156 float epsilon
          groups.forEach(g => { const exact = g.count * wastageFactor; g._n = Math.floor(exact); g._rem = exact - g._n; });
          let deficit = target - groups.reduce((sum, g) => sum + g._n, 0);
          groups.sort((a, b) => b._rem - a._rem).forEach(g => { if (deficit > 0) { g._n += 1; deficit -= 1; } });
          groups.forEach(g => { for (let i = 0; i < g._n; i++) pieces.push(g.cut); });
        }
        if (pieces.length > 20000) { stockBarsByDia[d] = pooledBars(d); return; } // pathological counts: pooled estimate
        pieces.sort((a, b) => b - a);
        const bins = [];
        pieces.forEach(p => {
          if (p > standardBarLength) { const fullBars = Math.floor(p / standardBarLength); const rem = p - fullBars * standardBarLength; for (let k = 0; k < fullBars; k++) bins.push(standardBarLength); if (rem > 1e-9) { let placedRem = false; for (let i = 0; i < bins.length; i++) { if (bins[i] + rem <= standardBarLength + 1e-9) { bins[i] += rem; placedRem = true; break; } } if (!placedRem) bins.push(rem); } return; } // v154+v155: an overlong piece must ORDER enough shop bars to make it (was 1: a 15 m piece ordered a single 12 m bar); full bars are spent, the last segment's offcut stays reusable by shorter pieces // v156: the tail segment FIRST tries an existing offcut bin (two 14 m pieces on 12 m stock order 3 bars, not 4)
          let placed = false;
          for (let i = 0; i < bins.length; i++) {
            if (bins[i] + p <= standardBarLength + 1e-9) { bins[i] += p; placed = true; break; }
          }
          if (!placed) bins.push(p);
        });
        stockBarsByDia[d] = bins.length;
      });
    }
  }
  const steelNumsByDia = {};
  Object.keys(byDiameter).forEach(d => {
    steelNumsByDia[d] = {
      weight: byDiameter[d] * weightPerMeter(Number(d)) * wastageFactor,
      bars: stockBarsByDia[d]
    };
  });
  lastCalcData.steel = {
    nums: { weightKg: results.totalWeight, byDiameter: steelNumsByDia, cost: results.totalCost, costComplete: results.totalCost !== null, costCur: currency, histDetail: /* v162: threaded into Project Grand Total */ `${elementName} · ${formatQty(results.totalWeight)} ${T.kgUnit}` }, // v154: history subtitle
    element: elementName,
    description: description,
    // v141 (user request): session table also shows bars to buy + total length.
    bars: '<bdi dir="ltr">' + Object.keys(byDiameter).map(Number).sort((a, b) => b - a).map(d => `Ø${d}×${stockBarsByDia[d]}`).join(', ') + ` (${standardBarLength} m)` + '</bdi>', // v153: keep LTR inside RTL session tables
    length: `${(Object.values(byDiameter).reduce((s, v) => s + v, 0) * wastageFactor).toFixed(2)} m`,
    weight: `${formatQty(results.totalWeight)} ${T.kgUnit}`,
    cost: results.totalCost === null ? T.costNotEntered : `${currency}${formatMoney(results.totalCost, currency)}`,
    quoteLines: Object.keys(byDiameter).map(Number).sort((a, b) => b - a).map(d => {
      const meters = byDiameter[d];
      const weight = meters * weightPerMeter(d) * wastageFactor;
      const barsToBuy = stockBarsByDia[d];
      return {
        key: `dia-${d}`,
        item: `Ø${d} mm`, numQty: weight,
        qty: `${formatQty(weight)} ${T.kgUnit} ≈ ${unitQty(barsToBuy, T.barUnitOne, T.barsLabel, T.barsDualWord, T.barsAccWord)} (${standardBarLength} m)`,
        unitPrice: costPerKg
      };
    })
  };

  if (!window.__langRecalc) (window.__pushSessionResult || function (t, e) { sessionResults[t].push(e); })('steel', lastCalcData.steel); // v152: identical re-calculate replaces the last row instead of duplicating it
  renderSessionTable('steel');

  /* ---- flat result rows: breakdown (details) -> order by diameter ->
           total weight (headline) -> grand total (cost). ---- */
  const rows = [];
  breakdownRows.forEach(r => rows.push({ kind: 'detail', icon: 'ruler', label: r.label, value: r.value })); /* v172: icons like the other tools */

  if (includeLap && results.totalSplices > 0) {
    rows.push({ kind: 'detail', icon: 'layers', label: T.totalNumberOfSplices, value: String(results.totalSplices) });
    rows.push({ kind: 'detail', icon: 'ruler', label: T.totalLapLengthAdded, value: `${results.totalLapLength.toFixed(2)} m` });
  }

  /* v153: a single cut/run longer than one shop bar cannot come from one
     stock bar — warn instead of silently counting it as one bar. */
  const overLong = scheduleRows.filter(r => r.cut > standardBarLength + 1e-9);
  if (overLong.length && !includeLap) { // v155: with lap splices ticked the splices already split the bar — warning would be noise
    rows.push({ kind: 'warn', icon: 'alert-triangle', label: fill(T.barTooLongWarn || 'A bar is longer than one standard shop bar', { n: standardBarLength }),
                value: overLong.map(r => `<bdi dir="ltr">Ø${r.dia}×${r.cut.toFixed(2)} m</bdi>`).join(', ') });
  }
  Object.keys(byDiameter).map(Number).sort((a, b) => b - a).forEach(d => {
    const meters = byDiameter[d];
    const weight = meters * weightPerMeter(d) * wastageFactor;
    const barsToBuy = stockBarsByDia[d];
    rows.push({
      kind: 'order', icon: 'layers',
      label: `<bdi dir="ltr">Ø${d} mm</bdi>`,
      // v138 (user request): "What to order" shows ONLY what to buy — weight
      // and shop bars. Placed-piece counts stay in the details schedule.
      value: `${formatQty(weight)} ${T.kgUnit} ≈ ${unitQty(barsToBuy, T.barUnitOne, T.barsLabel, T.barsDualWord, T.barsAccWord)} (${standardBarLength} m)`
    });
  });

  rows.push({ kind: 'order', hero: true, icon: 'scale', sub: results.totalWeight >= 1000 ? `${formatQty(results.totalWeight / 1000)} ${T.tonnesWord}` : '', label: T.totalWeight,
              value: `${formatQty(results.totalWeight)} ${T.kgUnit}${results.totalWeight >= 1000 ? ` · ${formatQty(results.totalWeight / 1000)} ${T.tonnesWord}` : ''}` }); /* v172: tonnes move to the hero sub-line (value keeps them for exports; hero unit stays a clean kg) */
  rows.push({ kind: 'cost', icon: 'wallet', label: T.totalCost, value: results.totalCost === null ? T.costNotEntered : `${currency}${formatMoney(results.totalCost, currency)}` });

  let resultsHTML = `
    <div class="result-card">
      <div class="flex justify-between items-center mb-2">
        <h3 class="text-base font-bold header-title">${T.resultSteel} (${elementName})</h3>
        <div class="flex gap-2">
          <button type="button" class="btn btn-secondary result-action-btn save-history-btn" title="${T.saveToHistoryTitle}">
            <i data-lucide="save" class="w-4 h-4 pointer-events-none"></i>
            <span data-lang="saveBtn">${T.saveBtn}</span>
          </button>
          <button type="button" class="btn btn-secondary result-action-btn export-csv-btn" hidden aria-hidden="true" tabindex="-1" title="${T.exportCsvTitle}">
            <i data-lucide="file-spreadsheet" class="w-4 h-4 pointer-events-none"></i>
            <span data-lang="csvBtn">${T.csvBtn}</span>
          </button>
          <button type="button" class="btn btn-secondary result-action-btn export-btn" hidden aria-hidden="true" tabindex="-1" title="${T.exportPdfTitle}">
            <i data-lucide="printer" class="w-4 h-4 pointer-events-none"></i>
            <span data-lang="pdfBtn">${T.pdfBtn}</span>
          </button>
<button type="button" class="btn btn-secondary result-action-btn quote-btn" title="${T.quoteBtn}">
                                    <i data-lucide="file-text" class="w-4 h-4 pointer-events-none"></i>
                                    <span data-lang="quoteBtn">${T.quoteBtn}</span>
                                </button>
<button type="button" class="btn btn-secondary result-action-btn export-open-btn" data-scope="calc" title="${T.shareExportTitle}"><i data-lucide="share-2" class="w-4 h-4 pointer-events-none"></i><span data-lang="shareExportBtn">${T.shareExportBtn}</span></button>
        </div>
      </div>
      <div class="result-content">${window.__settingsPriceNote ? window.__settingsPriceNote(T, ['price-rebar']) : '' /* v164: settings-price provenance note */}
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-start">
          ${rows.map(r => `<div class="result-item" data-kind="${r.kind}"${r.hero ? ' data-hero="1"' : ''}${r.sub ? ` data-hero-sub="${r.sub}"` : ''}>${r.icon ? `<i data-lucide="${r.icon}"></i>` : ''}<span><strong class="font-semibold block">${r.label}</strong> ${r.value}</span></div>`).join('\n          ')}
        </div>
        ${scheduleRows.length ? `
        <details class="bar-schedule mt-2 sm:col-span-2 text-sm text-start">
          <summary class="font-semibold">${T.barSchedule}</summary>
          <div class="table-wrapper mt-2">
            <table class="w-full text-start">
              <thead>
                <tr>
                  <th class="text-start">${T.schedMark}</th>
                  <th class="text-start">${T.schedDia}</th>
                  <th class="text-start">${T.schedShape}</th>
                  <th class="text-start">${T.schedBars}</th>
                  <th class="text-start">${T.schedCutLen}</th>
                  <th class="text-start">${T.schedTotalLen}</th>
                  <th class="text-start">${T.schedWeight}</th>
                </tr>
              </thead>
              <tbody>
                ${scheduleRows.map((r, i) => `<tr>
                  <td data-label="${T.schedMark}">${i + 1}</td>
                  <td data-label="${T.schedDia}"><bdi dir="ltr">Ø${r.dia} mm</bdi></td>
                  <td data-label="${T.schedShape}">${r.shape}</td>
                  <td data-label="${T.schedBars}">${formatQty(r.count)}</td>
                  <td data-label="${T.schedCutLen}">${r.cut.toFixed(2)}</td>
                  <td data-label="${T.schedTotalLen}">${r.total.toFixed(2)}</td>
                  <td data-label="${T.schedWeight}">${formatQty(r.total * weightPerMeter(r.dia))}</td>
                </tr>`).join('')}
              </tbody>
            </table>
          </div>
          <p class="text-xs mt-2" style="color: var(--muted);">${fill(T.schedNote, { n: memberQuantity })}</p>
          ${includeLap && results.totalSplices > 0 ? `<p class="text-xs mt-1" style="color: var(--muted);">${T.lapScheduleNote}</p>` : ''}
        </details>` : ''}
      </div>
    </div>`;

  const resultDiv = document.getElementById('steel-result');
  resultDiv.innerHTML = resultsHTML;
  resultDiv.classList.remove('hidden');
  window.lucide?.createIcons?.();
  if (!window.__langRecalc) errorBox.classList.add('hidden'); // v156: background settings/language refresh must not erase another tool's validation error (shared error box; mirrors the showError guard)

  // Smooth scroll to the result
  const __isBg177 = !!window.__langRecalc; /* v177: capture now — the refresh walker clears the flag long before the 100 ms timer fires */
  setTimeout(() => {
    if (!__isBg177) resultDiv.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 100);
};

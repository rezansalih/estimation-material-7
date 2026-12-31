/* calc-blocks.js — lazy-loaded calculator chunk. Loaded by app.js on first use
   (tab open or Calculate tap); registers its handler instead of running at startup. */
window.__calcHandlers = window.__calcHandlers || {};
window.__calcHandlers.blocks = function (ctx) {
  var localStorage = window.__meStorage;
  const { translations, fill, getCementBagMass, getCurrency, getWastageFactor, renderSessionTable, showError, sessionResults, lastCalcData, errorBox , formatMoney, formatQty, unitOf, unitQty } = ctx;
  const num = (v) => { const t = String(v == null ? '' : v).trim(); return t === '' ? NaN : Number((window.__normalizeNumText || ((x) => x))(t)); }; // v169: strict parse — parseFloat silently truncated "4.2.5" to 4.2 (concrete already used Number)
                const lang = localStorage.getItem('language') || 'en';
                const T = translations[lang];

                const blockOpt = document.getElementById('block-type').options[document.getElementById('block-type').selectedIndex];
                const blockCustom = blockOpt.value === 'custom';
                const blockLengthM = blockCustom ? Number(document.getElementById('block-custom-length').value) / 100 : num(blockOpt.getAttribute('data-length')) / 1000;
                const blockWidthM = blockCustom ? Number(document.getElementById('block-custom-width').value) / 100 : num(blockOpt.getAttribute('data-width')) / 1000;
                const blockHeightM = blockCustom ? Number(document.getElementById('block-custom-height').value) / 100 : num(blockOpt.getAttribute('data-height')) / 1000;
                
                if ([blockLengthM, blockWidthM, blockHeightM].some(v => isNaN(v) || v <= 0)) {
                    showError(T.errBlockDims, blockCustom ? ['block-custom-length', 'block-custom-width', 'block-custom-height'] : ['block-wall-length', 'block-wall-height', 'block-wall-width-input']); // v163: highlight the fields the active mode actually uses
                    return;
                }

                const blockCostRaw = document.getElementById('block-cost').value.trim();
                const cementCostRaw = document.getElementById('block-cement-cost').value.trim();
                const sandCostRaw = document.getElementById('block-sand-cost').value.trim();
                // An empty price field means "not entered" — it must never show as 0 cost.
                const blockCost = blockCostRaw === '' ? null : Number(blockCostRaw);
                const cementCost = cementCostRaw === '' ? null : Number(cementCostRaw);
                const sandCost = sandCostRaw === '' ? null : Number(sandCostRaw);
                const jointType = document.getElementById('block-joint-type')?.value || 'mortar'; // v151: single joint dropdown decides
                const includeMortar = jointType !== 'none';
                const mortarRatioParts = document.getElementById('block-mortar-ratio').value.split(':').map(Number);
                const cementDensity = Number(document.getElementById('block-cement-density').value);
                if ([blockCost, cementCost, sandCost].filter(v => v !== null).some(v => !Number.isFinite(v) || v < 0)) { showError(T.errRequiredFields, [['block-cost', blockCost], ['block-cement-cost', cementCost], ['block-sand-cost', sandCost]].filter(function (p) { return p[1] !== null && (!Number.isFinite(p[1]) || p[1] < 0); }).map(function (p) { return p[0]; })); return; }
                const mortarMixActive = includeMortar && document.getElementById('block-joint-type')?.value !== 'glue';
                if (mortarMixActive && (!Number.isFinite(cementDensity) || cementDensity <= 0 || mortarRatioParts.some(v => !Number.isFinite(v) || v <= 0))) { showError(T.errRequiredFields, ['block-cement-density']); return; }

                const mode = document.querySelector('input[name="block-mode"]:checked').value;
                let totalWallVolume, length, height, dimsWallWidth = null;
                let totalOpeningVolumeForDisplay = T.naLabel || 'N/A'; // v153: localized
                let hasOpenings = false;

                // v118 (user request): openings can now be deducted in direct-volume
                // mode too — the Manage Openings card no longer disappears when
                // Advanced / Direct m³ is ticked. The typed volume already includes
                // the wall thickness, and this mode counts one layer (v70), so an
                // opening deducts its area × block width — the same thickness the
                // block count below is based on.
                const readOpenings = (thicknessM) => {
                    const numWindows = Number(document.getElementById('block-num-windows').value);
                    const windowWidth = Number(document.getElementById('block-window-width').value);
                    const windowHeight = Number(document.getElementById('block-window-height').value);
                    const numDoors = Number(document.getElementById('block-num-doors').value);
                    const doorWidth = Number(document.getElementById('block-door-width').value);
                    const doorHeight = Number(document.getElementById('block-door-height').value);
                    if ([numWindows, windowWidth, windowHeight, numDoors, doorWidth, doorHeight].some(v => !Number.isFinite(v) || v < 0) || !Number.isInteger(numWindows) || !Number.isInteger(numDoors)) { showError(T.errOpeningDimensions, ['block-num-windows', 'block-window-width', 'block-window-height', 'block-num-doors', 'block-door-width', 'block-door-height']); return null; }
                    if ((numWindows > 0 && (windowWidth <= 0 || windowHeight <= 0)) || (numDoors > 0 && (doorWidth <= 0 || doorHeight <= 0))) { showError(T.errOpeningDimensions, ['block-num-windows', 'block-window-width', 'block-window-height', 'block-num-doors', 'block-door-width', 'block-door-height']); return null; }
                    return {
                        volume: (numWindows * windowWidth * windowHeight + numDoors * doorWidth * doorHeight) * thicknessM,
                        numWindows, windowWidth, windowHeight, numDoors, doorWidth, doorHeight,
                        thickness: thicknessM   // v122: shown in the deduction line
                    };
                };
                const describeOpenings = (op) => {
                    let openingsTemplate = T.openingsDeducted || 'Deducted {v} m³: {nw} window(s) {ww} × {wh} m + {nd} door(s) {dw} × {dh} m, × wall thickness';
                    if (op.numDoors === 0) openingsTemplate = openingsTemplate.replace(/\s*\+\s*\{nd\}[\s\S]*?\{dh\}\s*\S+/, ''); /* v176: no doors entered — drop the zeroed door segment */
                    if (op.numWindows === 0) openingsTemplate = openingsTemplate.replace(/(\{v\}\s*\S+:\s*)\{nw\}[\s\S]*?\+\s*(?=\{nd\})/, '$1'); /* v176: no windows entered — drop the zeroed window segment */
                    const __mu = /م/.test(openingsTemplate) ? 'م' : 'm'; /* v177: thickness unit follows the template language */
                    return openingsTemplate
                        .replace('{v}', op.volume.toFixed(3))
                        .replace('{nw}', op.numWindows).replace('{ww}', op.windowWidth).replace('{wh}', op.windowHeight)
                        .replace('{nd}', op.numDoors).replace('{dw}', op.doorWidth).replace('{dh}', op.doorHeight)
                        // v122 (user improvement): transparency — state the wall
                        // thickness the deduction actually used.
                        + (op.thickness > 0 ? ` (${op.thickness.toFixed(3).replace(/0+$/, '').replace(/\.$/, '.00').replace(/(\.\d)$/, '$10')} ${__mu})` : '');
                };

                let volumeWallThicknessM = null; // v130: a typed openings-thickness in volume mode IS the wall thickness for the leaf split
                if (mode === 'volume') {
                    // Total volume already includes the wall thickness, so the number of
                    // blocks follows from the block module alone (length × height × block
                    // width). No wall-thickness or leaves input is needed in this mode.
                    totalWallVolume = num(document.getElementById('block-wall-volume').value);
                    if (!Number.isFinite(totalWallVolume) || totalWallVolume <= 0) {
                        showError(T.errTotalVolume, ['block-wall-volume', 'block-wall-area']);
                        return;
                    }
                    length = null; height = null;
                    // v122 (user improvement): a double-leaf wall needs the FULL
                    // thickness — optional input, empty = one unit width (the
                    // old behaviour, unchanged by default).
                    const opThickRaw = document.getElementById('block-openings-thickness')?.value.trim() ?? '';
                    const opThick = opThickRaw === '' ? blockWidthM : num(opThickRaw);
                    if (!Number.isFinite(opThick) || opThick <= 0) { showError(T.errOpeningDimensions, ['block-openings-thickness']); return; }
                    if (opThickRaw !== '') volumeWallThicknessM = opThick;
                    const op = readOpenings(opThick);
                    if (!op) return;
                    if (op.volume > 0) {
                        totalWallVolume -= op.volume;
                        if (!Number.isFinite(totalWallVolume) || totalWallVolume <= 0) {
                            showError(T.errOpeningExceeds, opThickRaw !== '' ? ['block-wall-volume', 'block-openings-thickness'] : ['block-wall-volume']); // v170: typed thickness is part of the exceedance
                            return;
                        }
                        hasOpenings = true;
                        totalOpeningVolumeForDisplay = describeOpenings(op);
                    }
                } else if (mode === 'area') {
                    // v146 (user request): by-area mode — gross area x thickness,
                    // openings deducted by area via the shared openings editor,
                    // then the same downstream path as dimensions mode.
                    const grossArea = num(document.getElementById('block-wall-area')?.value);
                    const areaThick = num(document.getElementById('block-area-thickness')?.value);
                    if (!Number.isFinite(grossArea) || grossArea <= 0 || !Number.isFinite(areaThick) || areaThick <= 0) {
                        showError(T.errAreaWallWidth, ['block-wall-area', 'block-area-thickness']); // v166: area-mode message
                        return;
                    }
                    length = null; height = null;
                    dimsWallWidth = areaThick;
                    const op = readOpenings(areaThick);
                    if (!op) return;
                    totalWallVolume = grossArea * areaThick - op.volume;
                    if (!Number.isFinite(totalWallVolume) || totalWallVolume <= 0) {
                        showError(T.errOpeningExceeds, ['block-wall-area', 'block-area-thickness']);
                        return;
                    }
                    hasOpenings = op.volume > 0;
                    if (hasOpenings) totalOpeningVolumeForDisplay = describeOpenings(op);
                } else if (mode === 'dims') {
                    const wallWidth = num(document.getElementById('block-wall-width-input').value);
                    length = num(document.getElementById('block-wall-length').value);
                    height = num(document.getElementById('block-wall-height').value);
                    
                    if ([length, height, wallWidth].some(v => isNaN(v) || v <= 0)) {
                        showError(T.errDimsWallWidth, ['block-wall-length', 'block-wall-height', 'block-wall-width-input']);
                        return;
                    }
                    
                    const grossWallVolume = length * height * wallWidth;
                    dimsWallWidth = wallWidth;
                    const op = readOpenings(wallWidth);
                    if (!op) return;
                    // v124 (user audit): an opening wider than the wall (or
                    // taller than it) used to pass whenever its AREA was
                    // smaller than the wall area. Each opening must fit
                    // inside the wall's own length × height.
                    if ((op.numWindows > 0 && (op.windowWidth > length + 1e-9 || op.windowHeight > height + 1e-9)) ||
                        (op.numDoors > 0 && (op.doorWidth > length + 1e-9 || op.doorHeight > height + 1e-9))) {
                        showError(T.errOpeningExceeds, ['block-wall-length', 'block-wall-height']);
                        return;
                    }
                    totalWallVolume = grossWallVolume - op.volume;
                    
                    if (!Number.isFinite(totalWallVolume) || totalWallVolume <= 0) {
                        showError(T.errOpeningExceeds, ['block-wall-length', 'block-wall-height', 'block-wall-width-input']);
                        return;
                    }
                    hasOpenings = op.volume > 0;
                    if (hasOpenings) totalOpeningVolumeForDisplay = describeOpenings(op);
                }

                const wastageFactor = getWastageFactor();
                if (wastageFactor === null) return;
                const singleBlockVolume = blockLengthM * blockWidthM * blockHeightM;
                let blocksNeededUnwasted, mortarVolume = 0, mortarVolumeOrder = 0, cementBags = 0, sandVolume = 0, cementWeight = 0; let mixingWaterLitres = 0;
                
                // v70: total-volume mode counts one layer; dimensions mode derives layers from the wall width.
                const mortarThicknessRaw = document.getElementById('block-mortar-thickness').value; const mortarThicknessM = !includeMortar ? 0 : (jointType === 'glue' ? 0.003 : Number(mortarThicknessRaw) / 100); // v154: thin-bed glue joints are 3 mm — count/leaves/gap use the real joint in every mode (was: the hidden mortar field's cm) // v131: keep the raw text — Number('')===0 must error below, not silently zero the mortar
                const mortarDryFactor = includeMortar ? Number(document.getElementById('block-mortar-dry-factor').value) : 1;
                const wallThicknessM = dimsWallWidth || volumeWallThicknessM || blockWidthM;
                const glueMode = includeMortar && document.getElementById('block-joint-type')?.value === 'glue';
                const glueRate = glueMode ? Number(document.getElementById('block-glue-rate').value) : null;
                const glueBagSize = glueMode ? Number(document.getElementById('block-glue-bag').value) : null;
                const glueCostRaw = glueMode ? document.getElementById('block-glue-cost').value.trim() : '';
                const gluePrice = glueCostRaw === '' ? null : Number(glueCostRaw);
                if (glueMode && (!Number.isFinite(glueRate) || glueRate <= 0 || !Number.isFinite(glueBagSize) || glueBagSize <= 0 ||
                    (gluePrice !== null && (!Number.isFinite(gluePrice) || gluePrice < 0)))) { showError(T.errRequiredFields, ['block-glue-rate', 'block-glue-bag', 'block-glue-cost']); return; }
                // v129: the mortar dry-factor is only validated when mortar is actually used (not glue, not excluded)
                if (!Number.isFinite(mortarThicknessM) || mortarThicknessM < 0 || ((includeMortar && !glueMode) && (!Number.isFinite(mortarDryFactor) || mortarDryFactor < 1)) || (includeMortar && jointType !== 'glue' && String(mortarThicknessRaw).trim() === '') || !Number.isFinite(wallThicknessM) || wallThicknessM <= 0) { showError(T.errRequiredFields, ['block-mortar-thickness', 'block-mortar-dry-factor', 'block-wall-width-input']); return; }
                /* v70: the wall width the user types already says how thick
                   the wall is — layers through the thickness are derived from
                   it automatically (no separate "leaves" question). */
                // v121 bug fix (user report): a wall THINNER than the selected
                // block width cannot be built — the leaf count used to clamp to
                // 1, the blocks' volume exceeded the wall volume and the mortar
                // went negative, showing the misleading "fill in all required
                // fields" error for perfectly valid numbers. Say what is wrong.
                if ((mode === 'dims' || mode === 'area' || volumeWallThicknessM) && wallThicknessM < blockWidthM - 1e-9) {
                    showError(T.errWallNarrowerBlock, [mode === 'area' ? 'block-area-thickness' : mode === 'volume' ? 'block-openings-thickness' : 'block-wall-width-input']);
                    return;
                }
                const leavesFit = Math.floor((wallThicknessM + 1e-9) / blockWidthM); // never more leaves than physically fit (v129: +1e-9 vs float dust just below an exact fit)
                const leaves = (mode === 'volume' && !volumeWallThicknessM) ? 1 : Math.max(1, Math.min(Math.round(wallThicknessM / (blockWidthM + mortarThicknessM)), leavesFit)); // v130: typed volume thickness derives leaves like dims (collar joint stays mortar, not blocks)
                const netWallArea = totalWallVolume / wallThicknessM;
                const unitFaceArea = (blockLengthM + mortarThicknessM) * (blockHeightM + mortarThicknessM);
                const mortarBlocksUnwasted = (netWallArea / unitFaceArea) * leaves;
                blocksNeededUnwasted = mortarBlocksUnwasted; // v154: the count always follows the actual joint (dry 0 / glue 3 mm / mortar cm) — the fixed 12/m² market rate ignored later thickness & glue changes (40x20 face: 12.5/m² dry, ~11.6 @1 cm mortar, ~12.2 glue)
                let glueKg = 0, glueBags = 0;
                if (glueMode) {
                    glueKg = netWallArea * leaves * glueRate * wastageFactor;
                    glueBags = Math.ceil(glueKg / glueBagSize - 1e-9); // v156 float epsilon
                }
                // v79: width not covered by the leaves (cavity/insulation) is not mortar
                const wallGapM = Math.max(0, wallThicknessM - (leaves * blockWidthM + (leaves - 1) * mortarThicknessM)); // v129: joints only BETWEEN leaves
                const wallGapVolume = netWallArea * wallGapM;
                if (includeMortar && !glueMode) {
                    mortarVolume = totalWallVolume - (mortarBlocksUnwasted * singleBlockVolume) - wallGapVolume;
                    if (mortarVolume < -1e-9) { showError(T.errRequiredFields, ['block-mortar-thickness', mode === 'area' ? 'block-area-thickness' : mode === 'volume' ? 'block-openings-thickness' : 'block-wall-width-input']); return; }
                    mortarVolume = Math.max(0, mortarVolume);
                    if (mortarVolume > 1e-6) {
                        // Wastage is applied once, to the wet mortar, so cement and sand
                        // inherit it and the shown quantities reconcile with the shown
                        // mortar volume (same convention as the bricks tool).
                        mortarVolumeOrder = mortarVolume * wastageFactor;
                        const dryMortarVolume = mortarVolumeOrder * mortarDryFactor;
                        const sumOfRatio = mortarRatioParts.reduce((a, b) => a + b, 0);
                        const cementVolume = (dryMortarVolume * mortarRatioParts[0]) / sumOfRatio;
                        sandVolume = (dryMortarVolume * mortarRatioParts[1]) / sumOfRatio;
                        cementWeight = cementVolume * cementDensity;
                        cementBags = Math.ceil(cementWeight / getCementBagMass() - 1e-9); // v156 float epsilon
                    }
                    mixingWaterLitres = cementWeight * 0.6;
                }
                
                const blocksNeeded = Math.ceil(blocksNeededUnwasted * wastageFactor - 1e-9); // v156 float epsilon (100*1.1 must stay 110)
                const totalBlockCost = blockCost === null ? null : blocksNeeded * blockCost;
                // Mortar/glue-off means no joint materials in the bill: their prices are not
                // required for a complete total, and no zero cost rows are shown.
                const totalCementCost = (!glueMode && includeMortar && cementCost !== null) ? cementBags * cementCost : null;
                const totalSandCost = (!glueMode && includeMortar && sandCost !== null) ? sandVolume * sandCost : null;
                const totalGlueCost = glueMode ? (gluePrice === null ? null : glueBags * gluePrice) : null;
                // v126: a zero mortar quantity (0 cm thickness) needs no prices.
                const needsCement = !glueMode && includeMortar && cementBags > 0;
                const needsSand = !glueMode && includeMortar && sandVolume > 1e-9;
                const materialCostsComplete = (glueMode
                    ? [blockCost, gluePrice]
                    : [blockCost, ...(needsCement ? [cementCost] : []), ...(needsSand ? [sandCost] : [])]
                ).every(v => v !== null && Number.isFinite(v) && v >= 0);
                const totalCost = materialCostsComplete
                    ? totalBlockCost + (glueMode ? totalGlueCost : (includeMortar ? (totalCementCost || 0) + (totalSandCost || 0) : 0))
                    : null;
                const partialCost = (totalBlockCost || 0) + (glueMode ? (totalGlueCost || 0) : (includeMortar ? (totalCementCost || 0) + (totalSandCost || 0) : 0)); // v149 (audit A5): entered prices only, shown when the grand total is incomplete
                const currency = getCurrency();
                const hollowGroutNote = ['hollow', 'hollow_15', 'hollow_10', 'hollow_12', 'thermo_20', 'thermo_15'].includes(blockOpt.value) ? T.hollowBlockNote : '';

                lastCalcData.blocks = {
                    nums: { histDetail: (length && height ? `${formatQty(length)}×${formatQty(height)} m · ` : '') + `${unitQty(blocksNeeded, T.pcUnitOne, T.piecesWord, T.piecesDualWord, T.piecesAccWord)}`, blocks: blocksNeeded, /* v154: histDetail */ cementBags: glueMode ? 0 : (includeMortar ? cementBags : 0), sand: (!glueMode && includeMortar) ? sandVolume : 0, glueBags: glueMode ? glueBags : 0 , cementBagKg: getCementBagMass(), glueBagKg: glueBagSize || 25, cost: materialCostsComplete ? totalCost : ((glueMode ? [blockCost, gluePrice] : (includeMortar ? [blockCost, cementCost, sandCost] : [blockCost])).some(v => v !== null) ? partialCost : null) /* v175 */, /* v169 */ costComplete: materialCostsComplete, costCur: currency }, /* v162: threaded into Project Grand Total */
                    volume: `${totalWallVolume.toFixed(2)} m³`,
                    blocks: `${unitQty(blocksNeeded, T.pcUnitOne, T.piecesWord, T.piecesDualWord, T.piecesAccWord)}`,
                    cement: glueMode ? `${unitQty(glueBags, T.bagUnitOne, T.bagsWord, T.bagsDualWord, T.bagsAccWord)} · ${T.glueAdhesive}` : (includeMortar ? `${unitQty(cementBags, T.bagUnitOne, T.bagsWord, T.bagsDualWord, T.bagsAccWord)}` : (T.naLabel || 'N/A')), // v153: glue bags are adhesive, not cement; N/A localized
                    sand: (!glueMode && includeMortar) ? `${sandVolume.toFixed(2)} m³` : (T.naLabel || 'N/A'), // v153: localized
                    cost: materialCostsComplete ? `${currency}${formatMoney(totalCost, currency)}` : T.costNotEntered,
                    quoteLines: [
                        { key: 'blocks', item: T.totalBlocks, numQty: blocksNeeded, qty: `${unitQty(blocksNeeded, T.pcUnitOne, T.piecesWord, T.piecesDualWord, T.piecesAccWord)}`, unitPrice: blockCost },
                        ...(glueMode
                            ? [{ key: 'glue', item: T.glueAdhesive, numQty: glueBags, qty: `${unitQty(glueBags, T.bagUnitOne, T.bagsWord, T.bagsDualWord, T.bagsAccWord)} (${formatQty(glueKg, 1)} ${T.kgUnit})`, unitPrice: gluePrice }]
                            : (includeMortar ? [
                                { key: 'cement', item: T.cementBags, numQty: cementBags, qty: `${unitQty(cementBags, T.bagUnitOne, T.bagsWord, T.bagsDualWord, T.bagsAccWord)} × ${getCementBagMass()} ${T.kgUnit}`, unitPrice: cementCost }, // v159: bag size on the order line
                                { key: 'sand', item: T.sand, numQty: sandVolume, qty: `${sandVolume.toFixed(2)} m³`, unitPrice: sandCost }
                            ] : []))
                    ]
                };
                
                if (!window.__langRecalc) (window.__pushSessionResult || function (t, e) { sessionResults[t].push(e); })('blocks', lastCalcData.blocks); // v152: identical re-calculate replaces the last row instead of duplicating it
                renderSessionTable('blocks');
                
                const resultDiv = document.getElementById('blocks-result');
                let mortarResultsHTML = '', costResultsHTML = '';
                
                const costRow = (label, value) => `<div class="result-item flex items-center gap-2" data-kind="cost"><i data-lucide="wallet"></i><span><strong class="font-semibold block">${label}</strong> ${value}</span></div>`;
                const rowsCost = [];
                if (totalBlockCost !== null) rowsCost.push(costRow(T.blockCost, `${currency}${formatMoney(totalBlockCost, currency)}`));
                if (totalCementCost !== null && mortarVolume > 1e-6) rowsCost.push(costRow(T.cementCost, `${currency}${formatMoney(totalCementCost, currency)}`)); // v129: no $0 rows for dust mortar
                if (totalSandCost !== null && mortarVolume > 1e-6) rowsCost.push(costRow(T.sandCost, `${currency}${formatMoney(totalSandCost, currency)}`));
                if (totalGlueCost !== null) rowsCost.push(costRow(T.glueAdhesive, `${currency}${formatMoney(totalGlueCost, currency)}`));
                if (glueMode) {
                    mortarResultsHTML = `
                        <div class="result-item flex items-center gap-2" data-kind="order"><i data-lucide="shopping-bag"></i><span><strong class="font-semibold block">${T.glueAdhesive}</strong> ${formatQty(glueKg, 1)} ${T.kgUnit} · ${unitQty(glueBags, T.bagUnitOne, T.bagsWord, T.bagsDualWord, T.bagsAccWord)} × ${glueBagSize} ${T.kgUnit}</span></div>
                    `;
                    costResultsHTML = rowsCost.join('');
                } else if (includeMortar && mortarVolume > 1e-6) {
                    mortarResultsHTML = `
                        <div class="result-item flex items-center gap-2" data-kind="detail"><i data-lucide="blending"></i><span><strong class="font-semibold block">${T.mortarVolume}</strong> ${mortarVolumeOrder.toFixed(3)} m³ <span class="text-xs opacity-75">(${mortarVolume.toFixed(3)} ${T.netWord} + ${(mortarVolumeOrder - mortarVolume).toFixed(3)} ${T.wasteWord})</span></span></div>
                        <div class="result-item flex items-center gap-2" data-kind="order"><i data-lucide="shopping-bag"></i><span><strong class="font-semibold block">${T.cementBags}</strong> ${unitQty(cementBags, T.bagUnitOne, T.bagsWord, T.bagsDualWord, T.bagsAccWord)} × ${getCementBagMass()} ${T.kgUnit}</span></div>
                        <div class="result-item flex items-center gap-2" data-kind="detail"><i data-lucide="scale"></i><span><strong class="font-semibold block">${T.cementWeight}</strong> ${cementWeight.toFixed(2)} ${T.kgUnit}</span></div>
                        <div class="result-item flex items-center gap-2" data-kind="order"><i data-lucide="waves"></i><span><strong class="font-semibold block">${T.sand}</strong> ${sandVolume.toFixed(2)} m³</span></div>
                        <div class="result-item flex items-center gap-2" data-kind="detail"><i data-lucide="droplets"></i><span><strong class="font-semibold block">${fill(T.mixingWaterEstimate, { r: '0.60' })}</strong> ${fill(T.trailWaterPerKg, { v: mixingWaterLitres.toFixed(1), r: '0.60' })}</span></div>
                    `;
                    costResultsHTML = rowsCost.join('');
                } else {
                    costResultsHTML = rowsCost.join('');
                }

                resultDiv.innerHTML = `
                    <div class="result-card">
                        <div class="flex justify-between items-center mb-2">
                            <h3 class="text-base font-bold header-title">${T.resultBlocks}</h3>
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
                        <div class="result-content">${window.__settingsPriceNote ? window.__settingsPriceNote(T, ['price-block', 'price-cement-bag', 'price-sand', 'price-glue']) : '' /* v164: settings-price provenance note */}
                             <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-start">
                                <div class="result-item flex items-center gap-2" data-kind="detail"><i data-lucide="box-select"></i><span><strong class="font-semibold block">${T.totalWallVolume}</strong> ${totalWallVolume.toFixed(2)} m³</span></div>
                                <div class="result-item flex items-center gap-2" data-kind="order"><i data-lucide="table-2"></i><span><strong class="font-semibold block">${T.totalBlocks}</strong> ${unitQty(blocksNeeded, T.pcUnitOne, T.piecesWord, T.piecesDualWord, T.piecesAccWord)}</span></div>
                                <div class="result-item flex items-center gap-2" data-kind="detail"><i data-lucide="scan"></i><span><strong class="font-semibold block">${T.netWallArea}</strong> ${netWallArea.toFixed(2)} m²</span></div>
                                 
                                 ${mortarResultsHTML}
                                 ${wallGapM > 0.02 ? `<div class="result-item flex items-center gap-2 sm:col-span-2 text-start" data-kind="detail"><i data-lucide="info"></i><span>${fill(T.wallGapNote, { v: (wallGapM * 100).toFixed(0) })}</span></div>` : ''}

                                 ${hasOpenings ? `<div class="result-item flex items-center gap-2 sm:col-span-2 text-start" data-kind="detail"><i data-lucide="scan"></i><span><strong class="font-semibold block">${T.totalOpeningVolume}</strong> ${totalOpeningVolumeForDisplay}</span></div>` : ''}
                                ${hollowGroutNote ? `<div class="result-item flex items-center gap-2 sm:col-span-2 text-start" data-kind="detail"><i data-lucide="info"></i><span>${hollowGroutNote}</span></div>` : ''}
                                <details class="calculation-trail card p-3 mt-2 sm:col-span-2 text-sm text-start"><summary class="font-semibold">${T.calculationDetails || 'Calculation details'}</summary><div class="mt-2 space-y-1"><div>${mode === 'volume' ? `${T.totalWallVolume}: ${totalWallVolume.toFixed(3)} m³` : `${T.totalWallVolume}: ${totalWallVolume.toFixed(3)} m³; ${T.wallWidth}: ${wallThicknessM.toFixed(3)} m`}</div><div>${T.totalBlocks}: ${blocksNeededUnwasted.toFixed(2)} ${T.trailBeforeWaste} + ${(blocksNeeded - blocksNeededUnwasted).toFixed(2)} ${T.wasteWord} = ${formatQty(blocksNeeded)} ${T.orderedWord}</div>${(includeMortar && !glueMode) ? `<div>${T.mortarVolume}: ${fill(T.trailNetToBatch, { a: mortarVolume.toFixed(3), b: mortarVolumeOrder.toFixed(3), c: (mortarVolumeOrder - mortarVolume).toFixed(3) })}; ${T.mortarDryFactor}: ${mortarDryFactor.toFixed(2)}; ${T.mortarMixRatio}: <bdi dir="ltr">${mortarRatioParts.join(':')}</bdi></div>` : ''}<div>${T.trailWallLeaves}: ${leaves}</div>${hasOpenings ? `<div>${T.totalOpeningVolume}: ${totalOpeningVolumeForDisplay}</div>` : ''}${hollowGroutNote ? `<div>${hollowGroutNote}</div>` : ''}${glueMode ? `<div>${T.glueAdhesive}: ${glueKg.toFixed(1)} ${T.kgUnit} → ${glueBags} × ${glueBagSize} ${T.kgUnit}</div><div>${T.glueJointNote}</div>` : ''}</div></details>
                               
                                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-start sm:col-span-2">
                                        ${costResultsHTML}
                                     </div>

                                <div class="col-span-2 text-center mt-2 pt-2 border-t border-gray-700 total-cost-print">
                                     <strong class="font-bold text-lg header-title">${materialCostsComplete ? `${T.totalCost} ${currency}${formatMoney(totalCost, currency)}` : ((glueMode ? [blockCost, gluePrice] : (includeMortar ? [blockCost, cementCost, sandCost] : [blockCost])).some(v => v !== null) ? `${T.partialSubtotal}: ${currency}${formatMoney(partialCost, currency)}` : `${T.totalCost} ${T.costNotEntered}`)}</strong>
                                 </div>
                            </div>
                         </div>
                    </div>`;
                resultDiv.classList.remove('hidden');
                window.lucide?.createIcons?.();
                if (!window.__langRecalc) errorBox.classList.add('hidden'); // v156: background settings/language refresh must not erase another tool's validation error (shared error box; mirrors the showError guard)
                
                // Smooth scroll to the result
                const __isBg177 = !!window.__langRecalc; /* v177: capture now — the refresh walker clears the flag long before the 100 ms timer fires */
                setTimeout(() => {
                    if (!__isBg177) resultDiv.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }, 100);
};

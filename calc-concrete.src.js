/* calc-concrete.js — lazy-loaded calculator chunk. Loaded by app.js on first use
   (tab open or Calculate tap); registers its handler instead of running at startup. */
window.__calcHandlers = window.__calcHandlers || {};
window.__calcHandlers.concrete = function (ctx) {
  var localStorage = window.__meStorage;
  const { translations, fill, getCementBagMass, getCurrency, getWastageFactor, renderSessionTable, showError, sessionResults, lastCalcData, errorBox, formatMoney, formatQty, unitOf, unitQty } = ctx;
                const lang = localStorage.getItem('language') || 'en';
                const T = translations[lang];
                
                let wetVolume, length, width, thickness;
                const mode = document.querySelector('input[name="concrete-mode"]:checked').value;
                const type = document.getElementById('concrete-type').value;
                const columnShape = document.getElementById('concrete-column-shape')?.value || 'rect';
                const quantity = Number(document.getElementById('concrete-quantity').value);
                const deliveryMode = (document.querySelector('input[name="concrete-delivery"]:checked') || {}).value || 'site'; // v151: site mix vs ready-mix
                const readyMode = deliveryMode === 'ready';
                const mixMode = document.getElementById('concrete-ratio')?.value === 'custom' ? 'custom' : 'nominal'; // v151: Custom is a grade option now
                const ratioText = readyMode ? '1:2:4' : (mixMode === 'custom' ? document.getElementById('concrete-custom-ratio').value : document.getElementById('concrete-ratio').value); // v153: ready-mix hides the site-mix inputs — blank hidden fields must not fail validation
                // v128 (user report): a custom ratio typed with Arabic-Indic digits
                // or a decimal comma (١:٢:٤ / 1:1,5:3) must not NaN - normalize the
                // digits like the numeric-field guard does, keeping the colons.
                const normRatioText = String(ratioText)
                    .replace(/[\u0660-\u0669]/g, c => String(c.charCodeAt(0) - 0x660))
                    .replace(/[\u06F0-\u06F9]/g, c => String(c.charCodeAt(0) - 0x6F0))
                    .replace(/[\u066B,]/g, '.');
                const ratio = normRatioText.split(':').map(Number);
                const dryFactor = readyMode ? 1.54 : Number(document.getElementById('concrete-dry-factor').value); // v153: hidden in ready-mix
                const cementDensity = readyMode ? 1440 : Number(document.getElementById('concrete-cement-density').value); // v153: hidden in ready-mix
                const cementCostRaw = document.getElementById('concrete-cement-cost').value.trim();
                const sandCostRaw = document.getElementById('concrete-sand-cost').value.trim();
                const aggregateCostRaw = document.getElementById('concrete-aggregate-cost').value.trim();
                const formworkCostRaw = document.getElementById('concrete-formwork-cost')?.value.trim() || '';
                const cementCost = cementCostRaw === '' ? null : Number(cementCostRaw);
                const sandCost = sandCostRaw === '' ? null : Number(sandCostRaw);
                const aggregateCost = aggregateCostRaw === '' ? null : Number(aggregateCostRaw);
                const formworkCostPerM2 = formworkCostRaw === '' ? null : Number(formworkCostRaw);
                const readyMixCostRaw = document.getElementById('concrete-ready-mix-cost')?.value.trim() || ''; // v152: ready-mix price per m³ (Project settings preset)
                const readyMixCost = readyMixCostRaw === '' ? null : Number(readyMixCostRaw);
                const wastageFactor = getWastageFactor();
                if (wastageFactor === null) return;
                const core = window.calculateConcreteEstimate({ mode, type, length: Number(document.getElementById('concrete-length').value), width: Number(document.getElementById('concrete-width').value), thickness: Number(document.getElementById('concrete-thickness').value), totalVolume: Number(document.getElementById('concrete-total-volume').value), quantity, shape: columnShape, diameter: Number(document.getElementById('concrete-column-diameter')?.value), height: Number(document.getElementById('concrete-column-height')?.value), ratio, mixMode, dryFactor, density: cementDensity, bagKg: getCementBagMass(), wastePercent: (wastageFactor - 1) * 100 });
                if (!core.ok) {
                    const errorMap = { invalidQuantity: 'errNumElements', invalidTotalVolume: 'errTotalVolumeSingle', invalidDimensions: 'errDimensions', invalidWetVolume: 'errDimensions', invalidDryVolume: 'errRequiredFields', invalidDryFactor: 'errRequiredFields', invalidRatio: 'errCustomRatio', invalidMaterialSettings: 'errRequiredFields', invalidCalculatedQuantity: 'errRequiredFields' };
                    const fieldMap = { invalidQuantity: ['concrete-quantity'], invalidTotalVolume: ['concrete-total-volume'], invalidDimensions: ['concrete-column-diameter', 'concrete-column-height', 'concrete-length', 'concrete-width', 'concrete-thickness'], invalidWetVolume: ['concrete-column-diameter', 'concrete-column-height', 'concrete-total-volume', 'concrete-length', 'concrete-width', 'concrete-thickness'], /* v163: dimension fields first (visible-first focus does the rest) */ invalidDryVolume: ['concrete-dry-factor'], invalidDryFactor: ['concrete-dry-factor'], invalidRatio: ['concrete-custom-ratio', 'concrete-ratio'], invalidMaterialSettings: ['concrete-cement-density'], invalidCalculatedQuantity: ['concrete-quantity'] }; // v162 bug 5
                    const __fields = fieldMap[core.error] || []; const __badFields = (core.error === 'invalidDimensions' || core.error === 'invalidWetVolume' || core.error === 'invalidDryVolume') ? __fields.filter(function (fid) { const el = document.getElementById(fid); if (!el) return false; const v = Number(el.value); return !(Number.isFinite(v) && v > 0); }) : __fields; showError(T[errorMap[core.error] || 'errRequiredFields'], __badFields.length ? __badFields : __fields); // v165: ring only the dimension fields that are actually invalid
                    return;
                }
                wetVolume = core.wetVolume; length = Number(document.getElementById('concrete-length').value); width = Number(document.getElementById('concrete-width').value); thickness = Number(document.getElementById('concrete-thickness').value);
                const isCircularColumn = type === 'column' && columnShape === 'circular';
                const circDiameter = Number(document.getElementById('concrete-column-diameter')?.value);
                const circHeight = Number(document.getElementById('concrete-column-height')?.value);
                const dimsText = isCircularColumn ? `Ø${circDiameter} × ${circHeight} m${quantity > 1 ? ` × ${quantity}` : ''}` : `${length} × ${width} × ${thickness} m${quantity > 1 ? ` × ${quantity}` : ''}`;
                const dryVolume = core.dryVolume;
                const materialUnit = 'm³';
                const sandVolumeBeforeWaste = core.sandVolumeBeforeWaste;
                const aggregateVolumeBeforeWaste = core.aggregateVolumeBeforeWaste;
                const sandVolume = core.sandVolumeOrder;
                const aggregateVolume = core.aggregateVolumeOrder;
                const cementWeight = core.cementWeightRequired;
                const cementWeightWithWastage = core.cementWeightWithWastage;
                // v128 (user report): mixing water is based on the cement actually
                // batched (incl. wastage allowance - same basis as blocks/bricks
                // mortar), and the w/c factor follows the preset richness so the
                // printed label always matches the calculation.
                const wcFactor = ratio.join(':') === '1:1.5:3' ? 0.5 : ratio.join(':') === '1:3:6' ? 0.65 : 0.55;
                const mixingWaterLitres = cementWeightWithWastage * wcFactor;
                const cementWastageAllowance = core.cementWastageAllowance;
                const cementOrderWeight = core.cementOrderWeight;
                const cementBags = core.cementBags;
                const dryVolumeText = `${dryVolume.toFixed(3)} m³ (${dryFactor} ${T.trailDryFactorNote})`;
                const mixDetailsText = `${mixMode === 'custom' ? T.customNominalWord : T.nominalWord}${T.ratioLooseVolume ? ` ${T.ratioLooseVolume}` : ''}: <bdi dir="ltr">${ratio.join(':')}</bdi>; ${T.looseDensity}: ${cementDensity} ${T.kgUnit}/m³`; // v135: in ar/ku/ks the adjective follows the noun, so nominalWord/customNominalWord carry the ordered head phrase (e.g. النسبة الاسمية للإسمنت) and ratioLooseVolume carries the ': sand : aggregate…' tail (English keeps prefix + ratio).
                // v142 (user request — ready-mix ordering per the Arabic
                // example): order volume = wet volume + wastage rounded UP
                // to whole m³, then whole mixer trucks of the chosen capacity.
                const truckCapRaw = (document.getElementById('concrete-truck-capacity')?.value || '').trim(); const truckCapacity = Number(truckCapRaw); // v156: raw kept so blank (allowed) differs from typed 0/negative (an error, not silent N/A)
                let readyMixRowHTML = '';
                let readyMixTrailHTML = '';
                let readyMixText = T.naLabel || 'N/A'; // v145: also stored on the session row; v153: localized
                let orderedReadyVolume = null; // v152: hoisted — ready-mix pricing + trail need the ordered m³
                let readyMixTrucksCount = null; // v153: hoisted for the Project Grand Total
                if (readyMode) { // v155: the ordered m³ never needed a truck capacity — only the truck count does (empty/0 capacity used to leave orderedReadyVolume null and crash on .toFixed)
                    const roundHalf = !!document.getElementById('concrete-ready-round-half')?.checked; // v159: optional 0.5 m³ rounding
                    const orderedVolume = roundHalf ? Math.ceil(wetVolume * wastageFactor * 2 - 1e-9) / 2 : Math.ceil(wetVolume * wastageFactor - 1e-9);
                    orderedReadyVolume = orderedVolume; // v152
                    readyMixRowHTML = `<div class="result-item flex items-center gap-2" data-kind="order" data-hero="1" data-hero-sub="${T.netVolume} ${wetVolume.toFixed(2)} m³${orderedVolume > wetVolume * wastageFactor + 1e-9 ? ' · ' + (roundHalf ? T.readyMixRoundHalfNote : T.readyMixRoundNote) : ''}"><i data-lucide="cuboid"></i><span><strong class="font-semibold block">${T.readyMixOrdered}</strong> ${formatQty(orderedVolume)} m³${orderedVolume > wetVolume * wastageFactor + 1e-9 ? ` · ${roundHalf ? T.readyMixRoundHalfNote : T.readyMixRoundNote}` : ''}</span></div>`; // v151+v154: what to order shows the ordered m³ (with the round-up explained) AND the trucks
                    if (Number.isFinite(truckCapacity) && truckCapacity > 0) {
                        const mixerTrucks = Math.ceil(orderedVolume / truckCapacity - 1e-9);
                        readyMixTrucksCount = mixerTrucks; // v153
                        readyMixText = `${formatQty(mixerTrucks)} × ${formatQty(truckCapacity)} m³ (${formatQty(orderedVolume)} m³)`;
                        readyMixRowHTML += `<div class="result-item flex items-center gap-2" data-kind="order"><i data-lucide="truck"></i><span><strong class="font-semibold block">${T.readyMixTrucks}</strong> ${readyMixText}</span></div>`;
                        readyMixTrailHTML = `<div>${T.readyMixTrucks}: ${readyMixText}</div>`;
                    }
                }
                if (readyMode && truckCapRaw !== '' && !(Number.isFinite(truckCapacity) && truckCapacity > 0)) { showError(T.errEarthworkTruck, ['concrete-truck-capacity']); return; } // v162 bug 5 // v156: explicitly entered 0/negative capacity must not silently render trucks = N/A
                const costsValid = [cementCost, sandCost, aggregateCost, formworkCostPerM2, readyMixCost].filter(v => v !== null).every(v => Number.isFinite(v) && v >= 0); // v152: ready-mix price validated too
                if (!costsValid) { showError(T.errRequiredFields, [['concrete-cement-cost', cementCost], ['concrete-sand-cost', sandCost], ['concrete-aggregate-cost', aggregateCost], ['concrete-formwork-cost', formworkCostPerM2], ['concrete-ready-mix-cost', readyMixCost]].filter(function (p) { return p[1] !== null && (!Number.isFinite(p[1]) || p[1] < 0); }).map(function (p) { return p[0]; })); return; } // v162 bug 5: only the actually-invalid price fields turn red
                const materialCostsComplete = readyMode ? (readyMixCost !== null && orderedReadyVolume !== null) : (cementCost !== null && sandCost !== null && aggregateCost !== null); // v151: no site materials to price in ready-mix; v152: ready-mix needs its own per-m³ price
                // Show each entered material subtotal independently. The grand
                // total remains unavailable until all required material prices exist.
                const totalCementCost = cementCost === null ? null : cementBags * cementCost;
                const totalSandCost = sandCost === null ? null : sandVolume * sandCost;
                const totalAggregateCost = aggregateCost === null ? null : aggregateVolume * aggregateCost;
                const readyConcreteCost = readyMode ? (readyMixCost === null || orderedReadyVolume === null ? null : orderedReadyVolume * readyMixCost) : null; // v152: priced per ORDERED m³, never per truck
                let totalCost = readyMode ? (readyConcreteCost || 0) : (materialCostsComplete ? totalCementCost + totalSandCost + totalAggregateCost : null);
                let partialCost = readyMode ? (readyConcreteCost || 0) : (totalCementCost || 0) + (totalSandCost || 0) + (totalAggregateCost || 0); // v149 (audit A5): entered prices only, shown when the grand total is incomplete; v152: ready-mix basis
                
                const currency = getCurrency();

                lastCalcData.concrete = {
                    nums: readyMode ? { cementBags: 0, sand: 0, aggregate: 0, cementBagKg: getCementBagMass(), readyMixM3: orderedReadyVolume, readyMixTrucks: readyMixTrucksCount } : { cementBags: cementBags, sand: sandVolume, aggregate: aggregateVolume, cementBagKg: getCementBagMass() }, // v151+153: ready-mix orders no site materials, but its m³/trucks join the Project Grand Total
                    description: mode === 'volume' ? `${wetVolume.toFixed(2)} m³` : dimsText,
                    totalVolume: `${wetVolume.toFixed(2)} m³`,
                    cement: readyMode ? '—' : `${unitQty(cementBags, T.bagUnitOne, T.bagsWord, T.bagsDualWord, T.bagsAccWord)}`, // v152: ready-mix orders no site materials
                    sand: readyMode ? '—' : `${sandVolume.toFixed(2)} ${materialUnit}`,
                    aggregate: readyMode ? '—' : `${aggregateVolume.toFixed(2)} ${materialUnit}`,
                    formwork: T.naLabel || 'N/A', // v153: localized
                    trucks: readyMode ? readyMixText : '—', // v153: site-mix jobs do not fill the ready-mix trucks column
                    cost: materialCostsComplete ? `${currency}${formatMoney(totalCost, currency)}` : T.costNotEntered,
                    quoteLines: readyMode ? [ { key: 'readyMixM3', item: T.readyMixOrdered, numQty: orderedReadyVolume, qty: orderedReadyVolume !== null ? `${formatQty(orderedReadyVolume)} m³` : readyMixText, unitPrice: readyMixCost } ] : [ // v165: only the ordered m³ line is billable — the trucks line forced "(partial)" when unpriced and double-billed when priced; the count stays on the result card
                        { key: 'cement', item: T.cementBags, numQty: cementBags, qty: `${unitQty(cementBags, T.bagUnitOne, T.bagsWord, T.bagsDualWord, T.bagsAccWord)}`, unitPrice: cementCost },
                        { key: 'sand', item: T.sand, numQty: sandVolume, qty: `${sandVolume.toFixed(2)} ${materialUnit}`, unitPrice: sandCost },
                        { key: 'aggregate', item: T.aggregate, numQty: aggregateVolume, qty: `${aggregateVolume.toFixed(2)} ${materialUnit}`, unitPrice: aggregateCost }
                    ]
                };
                
                lastCalcData.concrete.nums.histDetail = (mode === 'volume' ? '' : `${document.querySelector('#concrete-type option:checked')?.textContent || type} · `) + `${wetVolume.toFixed(2)} m³`; // v156: subtitle shows the WET volume like the headline (ready-mix ordered m³ has its own row; was ordered-minus-wet mismatch) // v154+v155: recognisable history subtitle (volume mode has no element — the hidden dropdown used to stamp every entry 'Slab / Foundation'; ?? guard: orderedReadyVolume may be null)
                let additionalResultsHTML = '';
                let formworkArea = 0;
                let suspendedSoffitArea = 0, suspendedEdgeArea = 0; // v154: split so What-to-order and the Summary match the combined total
                if (mode === 'dims') {
                    let formworkLabel = '';
                    // Slab quantity is a real multiplier too; formwork must
                    // cover every slab represented by the concrete volume.
                    const currentQuantity = quantity;
                    
                    if (type === 'slab') {
                        formworkArea = (2 * length + 2 * width) * thickness * currentQuantity;
                        formworkLabel = T.slabFormwork;
                    } 
                    else if (type === 'column') {
                        formworkArea = isCircularColumn ? (Math.PI * circDiameter * circHeight * currentQuantity) : ((2 * width + 2 * thickness) * length) * currentQuantity;
                        formworkLabel = T.columnFormwork;
                    } 
                    else if (type === 'beam') {
                        formworkArea = ((width * length) + (2 * thickness * length)) * currentQuantity;
                        formworkLabel = T.beamFormwork;
                    }
                    
                    const suspendedSlab = type === 'slab' && document.getElementById('concrete-slab-support')?.value === 'suspended'; // v155: on suspended slabs the edge row below (order) is the one rendering — the generic detail row duplicated it in exports
                    if(formworkArea > 0 && !suspendedSlab){
                        additionalResultsHTML += `
                            <div class="result-item flex items-center gap-2 sm:col-span-2 text-start" data-kind="order">
                                <i data-lucide="square"></i>
                                <span><strong class="font-semibold block">${formworkLabel}</strong> ${formworkArea.toFixed(2)} m²</span>
                            </div>`;
                    }
                    // FIX: suspended slabs also need soffit (underside) formwork = L x W
                    if (suspendedSlab) {
                        const soffitArea = length * width * currentQuantity;
                        suspendedEdgeArea = formworkArea; // v154: edge formwork measured before the soffit joins the total
                        suspendedSoffitArea = soffitArea;
                        formworkArea += soffitArea;
                        additionalResultsHTML += `
                            <div class="result-item flex items-center gap-2 sm:col-span-2 text-start" data-kind="order">
                                <i data-lucide="layers"></i>
                                <span><strong class="font-semibold block">${T.soffitFormwork}</strong> ${soffitArea.toFixed(2)} m²</span>
                            </div>`;
                        if (suspendedEdgeArea > 0) {
                            additionalResultsHTML += `
                                <div class="result-item flex items-center gap-2 sm:col-span-2 text-start" data-kind="order">
                                    <i data-lucide="square"></i>
                                    <span><strong class="font-semibold block">${formworkLabel}</strong> ${suspendedEdgeArea.toFixed(2)} m²</span>
                                </div>`;
                        }
                    }
                    if(formworkArea > 0){
                        additionalResultsHTML += `<div class="result-item flex items-center gap-2 sm:col-span-2 text-start" data-kind="cost"><i data-lucide="wallet"></i><span><strong class="font-semibold block">${T.formworkCostBreakdown}</strong> ${formworkCostPerM2 === null ? T.costNotEntered : `${currency}${formatMoney(formworkArea * formworkCostPerM2, currency)}`}</span></div>`;
                    }
                }
                const formworkCost = formworkCostPerM2 !== null ? formworkArea * formworkCostPerM2 : 0;
                if ((readyMode && readyMixCost === null) || !materialCostsComplete) partialCost += formworkCost; // v152+v154: entered formwork joins the partial subtotal in BOTH modes (site-mode partials silently dropped it)
                if (materialCostsComplete) totalCost += formworkCost;
                lastCalcData.concrete.cost = (materialCostsComplete && !(formworkArea > 0 && formworkCostPerM2 === null)) ? `${currency}${formatMoney(totalCost, currency)}` : T.costNotEntered; // v153: formwork still owed a price -> not a complete total, either delivery mode
                lastCalcData.concrete.nums.cost = (materialCostsComplete && !(formworkArea > 0 && formworkCostPerM2 === null)) ? totalCost : ((readyMode ? readyMixCost !== null : ([cementCost, sandCost, aggregateCost].some(v => v !== null) || (formworkArea > 0 && formworkCostPerM2 !== null))) ? partialCost : null) /* v175 */; // v169: unpriced is null everywhere (steel/earthwork already were) // v162: threaded into Project Grand Total (partial = entered prices only)
                lastCalcData.concrete.nums.costComplete = !!(materialCostsComplete && !(formworkArea > 0 && formworkCostPerM2 === null));
                lastCalcData.concrete.nums.costCur = currency;
                if (readyMode && readyMixCost === null && formworkCostPerM2 === null) lastCalcData.concrete.cost = T.costNotEntered; // v152: only when NO price basis exists at all // v151: no price basis in ready-mix without a formwork price — never a fake $0 total
                // Formwork is first-class in totals: it reaches the session row
                // (Project Total aggregation) and the Summary sheet like any material.
                if (formworkArea > 0) {
                    lastCalcData.concrete.nums.formworkArea = formworkArea;
                    lastCalcData.concrete.formwork = `${formworkArea.toFixed(2)} m²`;
                    if (suspendedSoffitArea > 0 && suspendedEdgeArea > 0) { // v154+v155: same lines the customer saw in What-to-order — DISTINCT price keys now (both were 'formwork', so one Summary price overwrote the other)
                        lastCalcData.concrete.quoteLines.push({ key: 'formworkEdge', item: T.slabFormwork, numQty: suspendedEdgeArea, qty: `${suspendedEdgeArea.toFixed(2)} m²`, unitPrice: formworkCostPerM2 });
                        lastCalcData.concrete.quoteLines.push({ key: 'formworkSoffit', item: T.soffitFormwork, numQty: suspendedSoffitArea, qty: `${suspendedSoffitArea.toFixed(2)} m²`, unitPrice: formworkCostPerM2 });
                    } else {
                        lastCalcData.concrete.quoteLines.push({ key: 'formwork', item: T.formworkArea, numQty: formworkArea, qty: `${formworkArea.toFixed(2)} m²`, unitPrice: formworkCostPerM2 });
                    }
                }
                if (!window.__langRecalc) (window.__pushSessionResult || function (t, e) { sessionResults[t].push(e); })('concrete', lastCalcData.concrete); // v152: identical re-calculate replaces the last row
                renderSessionTable('concrete');

                /* v152: ready-mix trail shows the order maths only — no site-mix
                   cement/sand/aggregate lines and no site price line. */
                const trailWetDryHTML = readyMode
                    ? `<div>${T.trailWetVolume}: ${wetVolume.toFixed(3)} m³ × ${String(parseFloat(wastageFactor.toFixed(3)))} = ${(wetVolume * wastageFactor).toFixed(3)} m³${orderedReadyVolume !== null ? ` → ${T.readyMixOrdered}: ${formatQty(orderedReadyVolume)} m³` : ''}</div>` // v153: show the round-up so 4.20 m³ → 5 m³ is explained
                    : `<div>${T.trailWetVolume}: ${wetVolume.toFixed(3)} m³; ${T.trailDryVolume}: ${dryVolumeText}</div>`;
                                const bagsOrderedText = (() => { let t = fill(T.trailBagsOrdered, { n: cementBags, kg: getCementBagMass(), w: cementOrderWeight.toFixed(1) }); if (Number(cementBags) === 1) t = t.replace(' kg bags ', ' kg bag '); try { if ((localStorage.getItem('language') || 'en') === 'ar') { const __bw = unitOf(cementBags, T.bagUnitOne, T.bagsWord, T.bagsDualWord, T.bagsAccWord); t = Number(cementBags) === 2 ? t.replace(/^\S+\s+كيس/, __bw) : t.replace('كيس', __bw); } /* v170: dual drops the numeral */ } catch (e) {} return t; })(); // v166: "1 bag" singular + Arabic plural categories in the order trail
                const trailSiteHTML = readyMode ? '' : `<div>${mixDetailsText}</div><div>${T.trailCementBeforeWaste}: ${cementWeight.toFixed(1)} ${T.kgUnit}</div><div>${T.trailCementWasteAllowance}: ${cementWastageAllowance.toFixed(1)} ${T.kgUnit}; ${T.trailOrderQuantity}: ${bagsOrderedText}</div><div>${fill(T.trailMaterialLine, { name: T.sand, a: sandVolumeBeforeWaste.toFixed(3), u: materialUnit, b: (sandVolume - sandVolumeBeforeWaste).toFixed(3), c: sandVolume.toFixed(3) })}</div><div>${fill(T.trailMaterialLine, { name: T.aggregate, a: aggregateVolumeBeforeWaste.toFixed(3), u: materialUnit, b: (aggregateVolume - aggregateVolumeBeforeWaste).toFixed(3), c: aggregateVolume.toFixed(3) })}</div>`;
                const trailPriceHTML = readyMode
                    ? (readyConcreteCost !== null ? `<div>${T.trailPrice}: ${formatQty(orderedReadyVolume)} m³ × ${currency}${formatMoney(readyMixCost, currency)} = ${currency}${formatMoney(readyConcreteCost, currency)}${formworkCostPerM2 !== null && formworkArea > 0 ? ` + ${T.formworkWord} ${currency}${formatMoney(formworkCost, currency)} = ${currency}${formatMoney(readyConcreteCost + formworkCost, currency)}` : ''}${formworkCostPerM2 === null && formworkArea > 0 ? ` + ${T.formworkArea} (${T.costNotEntered})` : ''}</div>` /* v163: same honesty in ready-mix mode */ : T.costNotEntered) // v153: priced formwork joins the ready-mix trail price
                    : (materialCostsComplete ? `<div>${T.trailPrice}: ${unitQty(cementBags, T.bagUnitOne, T.bagsWord, T.bagsDualWord, T.bagsAccWord)} × ${currency}${formatMoney(cementCost, currency)} + ${sandVolume.toFixed(3)} ${materialUnit} × ${currency}${formatMoney(sandCost, currency)} + ${aggregateVolume.toFixed(3)} ${materialUnit} × ${currency}${formatMoney(aggregateCost, currency)}${formworkCostPerM2 !== null && formworkArea > 0 ? ` + ${T.formworkWord} ${currency}${formatMoney(formworkCost, currency)}` : (formworkArea > 0 ? ` + ${T.formworkArea} (${T.costNotEntered})` : '')} = ${currency}${formatMoney(totalCost, currency)}</div>` /* v163: never present a materials-only sum as the full price when formwork is unpriced */ : T.costNotEntered);
                const calculationTrailHTML = `<details class="calculation-trail card p-3 mt-3 text-sm text-start"><summary class="font-semibold">${T.calculationDetails}</summary><div class="mt-2 space-y-1"><div>${T.trailInputs}: ${mode === 'volume' ? `${T.trailTotalVolumeWord} ${wetVolume.toFixed(3)} m³` : `${isCircularColumn ? `Ø${circDiameter} × ${circHeight} m × ${quantity}` : `${length} × ${width} × ${thickness} m × ${quantity}`} ${T.trailElements}`}</div>${trailWetDryHTML}${trailSiteHTML}${readyMixTrailHTML}${readyMode ? '' : `<div>${T.excludedMaterialsNote}</div>`}<div>${trailPriceHTML}</div></div></details>`;
                // v140 (user request): nominal-ratio limitation paragraph removed
                // from the result (v124 had made it visible; user asked to delete).
                const visibleScopeNoteHTML = `<div class="text-xs opacity-75 mb-3 text-start result-scope-note">${readyMode ? (T.costScopeNoteReady || T.costScopeNote) : T.costScopeNote}${mode === 'volume' ? ` ${T.formworkNotIncludedVolume}` : ''}</div>${(mode === 'dims' && type === 'beam') ? `<div class="text-xs opacity-75 mb-3 text-start result-scope-note">${T.beamFormworkNote}</div>` : ''}`; // v153: classed so the organiser tucks the note under the hero; ready-mix gets its own scope text
                // v151: site-mix order/cost rows vanish in ready-mix delivery
                const cementOrderRowHTML = readyMode ? '' : `<div class="result-item flex items-center gap-2" data-kind="order"><i data-lucide="shopping-bag"></i><span><strong class="font-semibold block">${T.cementOrderQuantity}</strong> ${formatQty(cementBags)} × ${getCementBagMass()} ${T.kgUnit} = ${formatQty(cementOrderWeight)} ${T.kgUnit}</span></div>`;
                const sandAggOrderHTML = readyMode ? '' : `
                                <div class="result-item flex items-center gap-2" data-kind="order"><i data-lucide="waves"></i><span><strong class="font-semibold block">${T.sand}</strong> ${sandVolumeBeforeWaste.toFixed(2)} ${materialUnit} + ${(sandVolume - sandVolumeBeforeWaste).toFixed(2)} ${materialUnit} ${T.wasteWord} = ${sandVolume.toFixed(2)} ${materialUnit} ${T.orderedWord}</span></div>
                                <div class="result-item flex items-center gap-2" data-kind="order"><i data-lucide="mountain-snow"></i><span><strong class="font-semibold block">${T.aggregate}</strong> ${aggregateVolumeBeforeWaste.toFixed(2)} ${materialUnit} + ${(aggregateVolume - aggregateVolumeBeforeWaste).toFixed(2)} ${materialUnit} ${T.wasteWord} = ${aggregateVolume.toFixed(2)} ${materialUnit} ${T.orderedWord}</span></div>`;
                const siteCostRowsHTML = readyMode ? '' : `
                                <div class="result-item flex items-center gap-2" data-kind="cost"><i data-lucide="circle-dollar-sign"></i><span><strong class="font-semibold block">${T.cementCost}</strong> ${cementCost === null ? T.costNotEntered : currency + formatMoney(totalCementCost, currency)}</span></div>
                                <div class="result-item flex items-center gap-2" data-kind="cost"><i data-lucide="circle-dollar-sign"></i><span><strong class="font-semibold block">${T.sandCost}</strong> ${sandCost === null ? T.costNotEntered : currency + formatMoney(totalSandCost, currency)}</span></div>
                                <div class="result-item flex items-center gap-2 sm:col-span-2" data-kind="cost"><i data-lucide="circle-dollar-sign"></i><span><strong class="font-semibold block">${T.aggregateCost}</strong> ${aggregateCost === null ? T.costNotEntered : currency + formatMoney(totalAggregateCost, currency)}</span></div>`;
                const resultDiv = document.getElementById('concrete-result');
                resultDiv.innerHTML = `
                    <div class="result-card">
                        <div class="flex justify-between items-center mb-2">
                            <h3 class="text-base font-bold header-title">${T.resultConcrete}</h3>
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
                         <div class="result-content">${window.__settingsPriceNote ? window.__settingsPriceNote(T, ['price-cement-bag', 'price-sand', 'price-aggregate', 'price-formwork', 'price-ready-mix']) : '' /* v164: settings-price provenance note */}
                            ${visibleScopeNoteHTML}
                            ${calculationTrailHTML}
                            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-start">
                                <div class="result-item flex items-center gap-2" data-kind="detail"><i data-lucide="cuboid"></i><span><strong class="font-semibold block">${readyMode ? T.netVolume : T.totalVolume}</strong> ${wetVolume.toFixed(2)} m³</span></div>
                                ${readyMode ? '' : `<div class="result-item flex items-center gap-2" data-kind="detail"><i data-lucide="scale"></i><span><strong class="font-semibold block">${T.cementRequiredWeight}</strong> ${cementWeight.toFixed(1)} ${T.kgUnit}</span></div>`}${cementOrderRowHTML}${readyMode ? '' : `<div class="result-item flex items-center gap-2" data-kind="detail"><i data-lucide="droplets"></i><span><strong class="font-semibold block">${fill(T.mixingWaterEstimate, { r: wcFactor.toFixed(2) })}</strong> ${fill(T.trailWaterPerKg, { v: mixingWaterLitres.toFixed(1), r: wcFactor.toFixed(2) })}</span></div>`}
                                ${sandAggOrderHTML}
                                
                                ${readyMixRowHTML}
                                ${additionalResultsHTML}
                                ${siteCostRowsHTML}
                                <div class="col-span-2 text-center mt-2 pt-2 border-t border-gray-700 total-cost-print">
                                    <strong class="font-bold text-lg header-title">${(materialCostsComplete && !(formworkArea > 0 && formworkCostPerM2 === null)) /* v152: formwork still owed a price -> partial, not Grand Total */ ? `${T.totalCost} ${currency + formatMoney(totalCost, currency)}` : ((readyMode ? readyMixCost !== null : ([cementCost, sandCost, aggregateCost].some(v => v !== null) || (formworkArea > 0 && formworkCostPerM2 !== null))) ? `${T.partialSubtotal}: ${currency + formatMoney(partialCost, currency)}` : `${T.totalCost} ${T.costNotEntered}`)}</strong>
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

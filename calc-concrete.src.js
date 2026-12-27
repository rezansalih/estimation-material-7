/* calc-concrete.js — lazy-loaded calculator chunk. Loaded by app.js on first use
   (tab open or Calculate tap); registers its handler instead of running at startup. */
window.__calcHandlers = window.__calcHandlers || {};
window.__calcHandlers.concrete = function (ctx) {
  var localStorage = window.__meStorage;
  const { translations, fill, getCementBagMass, getCurrency, getWastageFactor, renderSessionTable, showError, sessionResults, lastCalcData, errorBox, formatMoney, formatQty, unitOf } = ctx;
                /* ~4 m³ pickup/dump truck is how sand and gravel are sold —
                   show what fraction of a standard load the order is. */
                const truckLoadNote = (m3) => {
                    const loads = Number(m3) / 4;
                    if (!Number.isFinite(loads) || loads <= 0) return '';
                    const disp = Math.round(loads * 10) / 10;
                    if (disp > 1) return fill(T.truckLoadMany, { f: String(disp) });
                    if (disp === 1) return fill(T.truckLoadOne, { f: '1' });
                    const fr = [[0.125, '\u215b'], [0.25, '\u00bc'], [1 / 3, '\u2153'], [0.375, '\u215c'], [0.5, '\u00bd'], [0.625, '\u215d'], [2 / 3, '\u2154'], [0.75, '\u00be'], [0.875, '\u215e']];
                    let best = fr[0];
                    fr.forEach(f => { if (Math.abs(f[0] - loads) < Math.abs(best[0] - loads)) best = f; });
                    return fill(T.truckLoadOne, { f: best[1] });
                };
                const lang = localStorage.getItem('language') || 'en';
                const T = translations[lang];
                
                let wetVolume, length, width, thickness;
                const mode = document.querySelector('input[name="concrete-mode"]:checked').value;
                const type = document.getElementById('concrete-type').value;
                const columnShape = document.getElementById('concrete-column-shape')?.value || 'rect';
                const quantity = Number(document.getElementById('concrete-quantity').value);
                const mixMode = document.getElementById('concrete-mix-basis')?.value || 'nominal';
                const ratioText = mixMode === 'custom' ? document.getElementById('concrete-custom-ratio').value : document.getElementById('concrete-ratio').value;
                // v128 (user report): a custom ratio typed with Arabic-Indic digits
                // or a decimal comma (١:٢:٤ / 1:1,5:3) must not NaN - normalize the
                // digits like the numeric-field guard does, keeping the colons.
                const normRatioText = String(ratioText)
                    .replace(/[\u0660-\u0669]/g, c => String(c.charCodeAt(0) - 0x660))
                    .replace(/[\u06F0-\u06F9]/g, c => String(c.charCodeAt(0) - 0x6F0))
                    .replace(/[\u066B,]/g, '.');
                const ratio = normRatioText.split(':').map(Number);
                const dryFactor = Number(document.getElementById('concrete-dry-factor').value);
                const cementDensity = Number(document.getElementById('concrete-cement-density').value);
                const cementCostRaw = document.getElementById('concrete-cement-cost').value.trim();
                const sandCostRaw = document.getElementById('concrete-sand-cost').value.trim();
                const aggregateCostRaw = document.getElementById('concrete-aggregate-cost').value.trim();
                const formworkCostRaw = document.getElementById('concrete-formwork-cost')?.value.trim() || '';
                const cementCost = cementCostRaw === '' ? null : Number(cementCostRaw);
                const sandCost = sandCostRaw === '' ? null : Number(sandCostRaw);
                const aggregateCost = aggregateCostRaw === '' ? null : Number(aggregateCostRaw);
                const formworkCostPerM2 = formworkCostRaw === '' ? null : Number(formworkCostRaw);
                const wastageFactor = getWastageFactor();
                if (wastageFactor === null) return;
                const core = window.calculateConcreteEstimate({ mode, type, length: Number(document.getElementById('concrete-length').value), width: Number(document.getElementById('concrete-width').value), thickness: Number(document.getElementById('concrete-thickness').value), totalVolume: Number(document.getElementById('concrete-total-volume').value), quantity, shape: columnShape, diameter: Number(document.getElementById('column-diameter')?.value), height: Number(document.getElementById('column-height')?.value), ratio, mixMode, dryFactor, density: cementDensity, bagKg: getCementBagMass(), wastePercent: (wastageFactor - 1) * 100 });
                if (!core.ok) {
                    const errorMap = { invalidQuantity: 'errNumElements', invalidTotalVolume: 'errTotalVolumeSingle', invalidDimensions: 'errDimensions', invalidWetVolume: 'errDimensions', invalidDryVolume: 'errRequiredFields', invalidDryFactor: 'errRequiredFields', invalidRatio: 'errRequiredFields', invalidMaterialSettings: 'errRequiredFields', invalidCalculatedQuantity: 'errRequiredFields' };
                    showError(T[errorMap[core.error] || 'errRequiredFields']);
                    return;
                }
                wetVolume = core.wetVolume; length = Number(document.getElementById('concrete-length').value); width = Number(document.getElementById('concrete-width').value); thickness = Number(document.getElementById('concrete-thickness').value);
                const isCircularColumn = type === 'column' && columnShape === 'circular';
                const circDiameter = Number(document.getElementById('column-diameter')?.value);
                const circHeight = Number(document.getElementById('column-height')?.value);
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
                const mixDetailsText = `${mixMode === 'custom' ? T.customNominalWord : T.nominalWord}${T.ratioLooseVolume ? ` ${T.ratioLooseVolume}` : ''}: <bdi dir="ltr">${ratio.join(':')}</bdi>; ${T.looseDensity}: ${cementDensity} kg/m³`; // v135: in ar/ku/ks the adjective follows the noun, so nominalWord/customNominalWord carry the ordered head phrase (e.g. النسبة الاسمية للإسمنت) and ratioLooseVolume carries the ': sand : aggregate…' tail (English keeps prefix + ratio).
                // v142 (user request — ready-mix ordering per the Arabic
                // example): order volume = wet volume + wastage rounded UP
                // to whole m³, then whole mixer trucks of the chosen capacity.
                const truckCapacity = Number(document.getElementById('concrete-truck-capacity')?.value);
                let readyMixRowHTML = '';
                let readyMixTrailHTML = '';
                let readyMixText = 'N/A'; // v145: also stored on the session row
                if (Number.isFinite(truckCapacity) && truckCapacity > 0) {
                    const orderedVolume = Math.ceil(wetVolume * wastageFactor - 1e-9);
                    const mixerTrucks = Math.ceil(orderedVolume / truckCapacity - 1e-9);
                    readyMixText = `${formatQty(mixerTrucks)} × ${formatQty(truckCapacity)} m³ (${formatQty(orderedVolume)} m³)`;
                    readyMixRowHTML = `<div class="result-item flex items-center gap-2" data-kind="order"><i data-lucide="truck"></i><span><strong class="font-semibold block">${T.readyMixTrucks}</strong> ${readyMixText}</span></div>`;
                    readyMixTrailHTML = `<div>${T.readyMixTrucks}: ${readyMixText}</div>`;
                }
                const costsValid = [cementCost, sandCost, aggregateCost, formworkCostPerM2].filter(v => v !== null).every(v => Number.isFinite(v) && v >= 0);
                if (!costsValid) { showError(T.errRequiredFields); return; }
                const materialCostsComplete = cementCost !== null && sandCost !== null && aggregateCost !== null;
                // Show each entered material subtotal independently. The grand
                // total remains unavailable until all required material prices exist.
                const totalCementCost = cementCost === null ? null : cementBags * cementCost;
                const totalSandCost = sandCost === null ? null : sandVolume * sandCost;
                const totalAggregateCost = aggregateCost === null ? null : aggregateVolume * aggregateCost;
                let totalCost = materialCostsComplete ? totalCementCost + totalSandCost + totalAggregateCost : null;
                
                const currency = getCurrency();

                lastCalcData.concrete = {
                    nums: { cementBags: cementBags, sand: sandVolume, aggregate: aggregateVolume, cementBagKg: getCementBagMass() },
                    description: mode === 'volume' ? `${wetVolume.toFixed(2)} m³` : dimsText,
                    totalVolume: `${wetVolume.toFixed(2)} m³`,
                    cement: `${formatQty(cementBags)} ${unitOf(cementBags, T.bagUnitOne, T.bagsWord)}`,
                    sand: `${sandVolume.toFixed(2)} ${materialUnit}`,
                    aggregate: `${aggregateVolume.toFixed(2)} ${materialUnit}`,
                    formwork: 'N/A',
                    trucks: readyMixText,
                    cost: materialCostsComplete ? `${currency}${formatMoney(totalCost, currency)}` : T.costNotEntered,
                    quoteLines: [
                        { key: 'cement', item: T.cementBags, qty: `${formatQty(cementBags)} ${unitOf(cementBags, T.bagUnitOne, T.bagsWord)}`, unitPrice: cementCost },
                        { key: 'sand', item: T.sand, qty: `${sandVolume.toFixed(2)} ${materialUnit}`, unitPrice: sandCost },
                        { key: 'aggregate', item: T.aggregate, qty: `${aggregateVolume.toFixed(2)} ${materialUnit}`, unitPrice: aggregateCost }
                    ]
                };
                
                let additionalResultsHTML = '';
                let formworkArea = 0;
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
                    
                    if(formworkArea > 0){
                        additionalResultsHTML += `
                            <div class="result-item flex items-center gap-2 sm:col-span-2 text-start" data-kind="detail">
                                <i data-lucide="square"></i>
                                <span><strong class="font-semibold block">${formworkLabel}</strong> ${formworkArea.toFixed(2)} m²</span>
                            </div>`;
                    }
                    // FIX: suspended slabs also need soffit (underside) formwork = L x W
                    if (type === 'slab' && document.getElementById('concrete-slab-support')?.value === 'suspended') {
                        const soffitArea = length * width * currentQuantity;
                        formworkArea += soffitArea;
                        additionalResultsHTML += `
                            <div class="result-item flex items-center gap-2 sm:col-span-2 text-start" data-kind="detail">
                                <i data-lucide="layers"></i>
                                <span><strong class="font-semibold block">${T.soffitFormwork}</strong> ${soffitArea.toFixed(2)} m²</span>
                            </div>`;
                    }
                    if(formworkArea > 0){
                        additionalResultsHTML += `<div class="result-item flex items-center gap-2 sm:col-span-2 text-start" data-kind="cost"><i data-lucide="wallet"></i><span><strong class="font-semibold block">${T.formworkCostBreakdown}</strong> ${formworkCostPerM2 === null ? T.costNotEntered : `${currency}${formatMoney(formworkArea * formworkCostPerM2, currency)}`}</span></div>`;
                    }
                }
                const formworkCost = formworkCostPerM2 !== null ? formworkArea * formworkCostPerM2 : 0;
                if (materialCostsComplete) totalCost += formworkCost;
                lastCalcData.concrete.cost = materialCostsComplete ? `${currency}${formatMoney(totalCost, currency)}` : T.costNotEntered;
                // Formwork is first-class in totals: it reaches the session row
                // (Project Total aggregation) and the Summary sheet like any material.
                if (formworkArea > 0) {
                    lastCalcData.concrete.nums.formworkArea = formworkArea;
                    lastCalcData.concrete.formwork = `${formworkArea.toFixed(2)} m²`;
                    lastCalcData.concrete.quoteLines.push({ key: 'formwork', item: T.formworkArea, qty: `${formworkArea.toFixed(2)} m²`, unitPrice: formworkCostPerM2 });
                }
                if (!window.__langRecalc) sessionResults.concrete.push(lastCalcData.concrete);
                renderSessionTable('concrete');

                const calculationTrailHTML = `<details class="calculation-trail card p-3 mt-3 text-sm text-start"><summary class="font-semibold">${T.calculationDetails}</summary><div class="mt-2 space-y-1"><div>${T.trailInputs}: ${mode === 'volume' ? `${T.trailTotalVolumeWord} ${wetVolume.toFixed(3)} m³` : `${isCircularColumn ? `Ø${circDiameter} × ${circHeight} m × ${quantity}` : `${length} × ${width} × ${thickness} m × ${quantity}`} ${T.trailElements}`}</div><div>${T.trailWetVolume}: ${wetVolume.toFixed(3)} m³; ${T.trailDryVolume}: ${dryVolumeText}</div><div>${mixDetailsText}</div><div>${T.trailCementBeforeWaste}: ${cementWeight.toFixed(1)} kg</div><div>${T.trailCementWasteAllowance}: ${cementWastageAllowance.toFixed(1)} kg; ${T.trailOrderQuantity}: ${fill(T.trailBagsOrdered, { n: cementBags, kg: getCementBagMass(), w: cementOrderWeight.toFixed(1) })}</div><div>${fill(T.trailMaterialLine, { name: T.sand, a: sandVolumeBeforeWaste.toFixed(3), u: materialUnit, b: (sandVolume - sandVolumeBeforeWaste).toFixed(3), c: sandVolume.toFixed(3) })}</div><div>${fill(T.trailMaterialLine, { name: T.aggregate, a: aggregateVolumeBeforeWaste.toFixed(3), u: materialUnit, b: (aggregateVolume - aggregateVolumeBeforeWaste).toFixed(3), c: aggregateVolume.toFixed(3) })}</div>${readyMixTrailHTML}<div>${T.excludedMaterialsNote}</div><div>${materialCostsComplete ? `<div>${T.trailPrice}: ${cementBags} ${unitOf(cementBags, T.bagUnitOne, T.bagsWord)} × ${currency}${formatMoney(cementCost, currency)} + ${sandVolume.toFixed(3)} ${materialUnit} × ${currency}${formatMoney(sandCost, currency)} + ${aggregateVolume.toFixed(3)} ${materialUnit} × ${currency}${formatMoney(aggregateCost, currency)}${formworkCostPerM2 ? ` + ${T.formworkWord} ${currency}${formatMoney(formworkCostPerM2, currency)}` : ''} = ${currency}${formatMoney(totalCost, currency)}</div>` : T.costNotEntered}</div></div></details>`;
                // v140 (user request): nominal-ratio limitation paragraph removed
                // from the result (v124 had made it visible; user asked to delete).
                const visibleScopeNoteHTML = `<div class="text-xs opacity-75 mb-3 text-start">${T.costScopeNote}${mode === 'volume' ? ` ${T.formworkNotIncludedVolume}` : ''}</div>${(mode === 'dims' && type === 'beam') ? `<div class="text-xs opacity-75 mb-3 text-start">${T.beamFormworkNote}</div>` : ''}`;
                const resultDiv = document.getElementById('concrete-result');
                resultDiv.innerHTML = `
                    <div class="result-card">
                        <div class="flex justify-between items-center mb-2">
                            <h3 class="text-base font-bold header-title">${T.resultConcrete}</h3>
                            <div class="flex gap-2">
                                <button type="button" class="btn btn-secondary result-action-btn save-history-btn" hidden aria-hidden="true" tabindex="-1" title="${T.saveToHistoryTitle}">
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
<button type="button" class="btn btn-secondary result-action-btn quote-btn" hidden aria-hidden="true" tabindex="-1" title="${T.quoteBtn}">
                                    <i data-lucide="file-text" class="w-4 h-4 pointer-events-none"></i>
                                    <span data-lang="quoteBtn">${T.quoteBtn}</span>
                                </button>
                            </div>
                        </div>
                         <div class="result-content">
                            ${visibleScopeNoteHTML}
                            ${calculationTrailHTML}
                            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-start">
                                <div class="result-item flex items-center gap-2" data-kind="detail"><i data-lucide="cuboid"></i><span><strong class="font-semibold block">${T.totalVolume}</strong> ${wetVolume.toFixed(2)} m³</span></div>
                                <div class="result-item flex items-center gap-2" data-kind="detail"><i data-lucide="scale"></i><span><strong class="font-semibold block">${T.cementRequiredWeight}</strong> ${cementWeight.toFixed(1)} kg</span></div><div class="result-item flex items-center gap-2" data-kind="order"><i data-lucide="shopping-bag"></i><span><strong class="font-semibold block">${T.cementOrderQuantity}</strong> ${formatQty(cementBags)} × ${getCementBagMass()} kg = ${formatQty(cementOrderWeight)} kg</span></div><div class="result-item flex items-center gap-2" data-kind="detail"><i data-lucide="droplets"></i><span><strong class="font-semibold block">${fill(T.mixingWaterEstimate, { r: wcFactor.toFixed(2) })}</strong> ${fill(T.trailWaterPerKg, { v: mixingWaterLitres.toFixed(1), r: wcFactor })}</span></div>
                                <div class="result-item flex items-center gap-2" data-kind="order"><i data-lucide="waves"></i><span><strong class="font-semibold block">${T.sand}</strong> ${sandVolumeBeforeWaste.toFixed(2)} ${materialUnit} + ${(sandVolume - sandVolumeBeforeWaste).toFixed(2)} ${materialUnit} ${T.wasteWord} = ${sandVolume.toFixed(2)} ${materialUnit} ${T.orderedWord} ${truckLoadNote(sandVolume)}</span></div>
                                <div class="result-item flex items-center gap-2" data-kind="order"><i data-lucide="mountain-snow"></i><span><strong class="font-semibold block">${T.aggregate}</strong> ${aggregateVolumeBeforeWaste.toFixed(2)} ${materialUnit} + ${(aggregateVolume - aggregateVolumeBeforeWaste).toFixed(2)} ${materialUnit} ${T.wasteWord} = ${aggregateVolume.toFixed(2)} ${materialUnit} ${T.orderedWord} ${truckLoadNote(aggregateVolume)}</span></div>
                                
                                ${readyMixRowHTML}
                                ${additionalResultsHTML}
                                <div class="result-item flex items-center gap-2" data-kind="cost"><i data-lucide="circle-dollar-sign"></i><span><strong class="font-semibold block">${T.cementCost}</strong> ${cementCost === null ? T.costNotEntered : currency + formatMoney(totalCementCost, currency)}</span></div>
                                <div class="result-item flex items-center gap-2" data-kind="cost"><i data-lucide="circle-dollar-sign"></i><span><strong class="font-semibold block">${T.sandCost}</strong> ${sandCost === null ? T.costNotEntered : currency + formatMoney(totalSandCost, currency)}</span></div>
                                <div class="result-item flex items-center gap-2 sm:col-span-2" data-kind="cost"><i data-lucide="circle-dollar-sign"></i><span><strong class="font-semibold block">${T.aggregateCost}</strong> ${aggregateCost === null ? T.costNotEntered : currency + formatMoney(totalAggregateCost, currency)}</span></div>
                                <div class="col-span-2 text-center mt-2 pt-2 border-t border-gray-700 total-cost-print">
                                    <strong class="font-bold text-lg header-title">${T.totalCost} ${materialCostsComplete ? currency + formatMoney(totalCost, currency) : T.costNotEntered}</strong>
                                </div>
                             </div>
                         </div>
                     </div>`;
                resultDiv.classList.remove('hidden');
                window.lucide?.createIcons?.();
                errorBox.classList.add('hidden');
                
                // Smooth scroll to the result
                setTimeout(() => {
                    if (!window.__langRecalc) resultDiv.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }, 100);
};

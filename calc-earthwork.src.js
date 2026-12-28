/* calc-earthwork.js — lazy-loaded calculator chunk. Loaded by app.js on first use
   (tab open or Calculate tap); registers its handler instead of running at startup. */
window.__calcHandlers = window.__calcHandlers || {};
window.__calcHandlers.earthwork = function (ctx) {
  var localStorage = window.__meStorage;
  const { translations, renderSessionTable, showError, sessionResults, lastCalcData, errorBox, formatQty } = ctx;
                const lang = localStorage.getItem('language') || 'en';
                const T = translations[lang];

                const length = parseFloat(document.getElementById('earthwork-length').value);
                const width = parseFloat(document.getElementById('earthwork-width').value);
                const height = parseFloat(document.getElementById('earthwork-height').value);
                const quantity = Number(document.getElementById('earthwork-quantity').value);
                const truckCapacityRaw = String(document.getElementById('earthwork-truck-capacity').value).trim();
                const mode = (document.querySelector('input[name="earthwork-mode"]:checked') || {}).value || 'excavation';
                // Empty capacity falls back to the standard 4 m³ truck and is written back
                // into the field; garbage or non-positive values are a real error.
                let truckCapacity = truckCapacityRaw === '' ? 4 : Number(truckCapacityRaw);
                if (truckCapacityRaw === '') {
                    const capEl = document.getElementById('earthwork-truck-capacity');
                    if (capEl) capEl.value = '4';
                }
                const swellRaw = document.getElementById('earthwork-swell').value.trim();
                const swellPct = swellRaw === '' ? NaN : Number(swellRaw);
                if (![length, width, height].every(v => Number.isFinite(v) && v > 0) || !Number.isInteger(quantity) || quantity < 1) {
                    showError(T.errEarthworkDims);
                    return;
                }
                if (!Number.isFinite(truckCapacity) || truckCapacity <= 0) {
                    showError(T.errEarthworkTruck);
                    return;
                }
                if (!Number.isFinite(swellPct) || swellPct < 0 || (mode === 'backfill' ? swellPct > 50 : swellPct > 100)) {
                    showError(mode === 'backfill' ? T.errShrinkRange : T.errSwellRange);
                    return;
                }
                const volume = length * width * height * quantity;
                let looseVolume, totalLoads, factorUsed = swellPct;
                if (mode === 'backfill') {
                    // compacted fill required = bank volume; loose material to order
                    // shrinks when compacted: order = bank / (1 - compaction%).
                    // Backstop: never divide by ~zero even if a wild value slips through.
                    if (factorUsed >= 90) factorUsed = 89;
                    looseVolume = volume / (1 - factorUsed / 100);
                    totalLoads = Math.ceil(looseVolume / truckCapacity - 1e-9); // v155: float-epsilon like concrete/steel (7.700000000000001/1.1 must be 7 trucks, not 8)
                } else {
                    // FIX: excavated soil bulks up, trucks carry the loose volume, not the bank volume
                    looseVolume = volume * (1 + swellPct / 100);
                    totalLoads = Math.ceil(looseVolume / truckCapacity - 1e-9); // v155: float-epsilon like concrete/steel (7.700000000000001/1.1 must be 7 trucks, not 8)
                }

                lastCalcData.earthwork = {
                    nums: { volume: volume, loads: totalLoads, mode: mode, loose: looseVolume, histDetail: `${mode === 'backfill' ? T.backfillMode : T.excavationMode} · ${volume.toFixed(2)} m³` }, // v154: history subtitle
                    description: `${length} × ${width} × ${height} m${quantity > 1 ? ` × ${quantity}` : ''}`,
                    quantity: quantity,
                    volume: `${volume.toFixed(2)} m³`,
                    truckLoads: mode === 'backfill' ? `${formatQty(totalLoads)} (${truckCapacity} m³, ${T.shrinkWord} ${factorUsed}%)` : `${formatQty(totalLoads)} (${truckCapacity} m³, +${swellPct}%)`,
                    quoteLines: [
                        { key: 'loads', item: T.truckLoads, qty: `${formatQty(totalLoads)} × ${truckCapacity} m³`, unitPrice: null }
                    ]
                };

                if (!window.__langRecalc) (window.__pushSessionResult || function (t, e) { sessionResults[t].push(e); })('earthwork', lastCalcData.earthwork); // v152: identical re-calculate replaces the last row instead of duplicating it
                renderSessionTable('earthwork');

                // v148 (audit B2): earthwork trail built here (was the app.src.js
                // MutationObserver mode-trail, removed — it only ever rendered
                // for earthwork). Text kept identical to the old trailText.
                const trailFactorWord = mode === 'backfill' ? T.compactionFactorLabel : T.trailSwell;
                const earthTrailStr = `${T.trailModeWord}: ${mode === 'backfill' ? T.backfillMode : T.excavationMode}. ${T.trailGrossVolume}: ${document.getElementById('earthwork-length')?.value || '—'} × ${document.getElementById('earthwork-width')?.value || '—'} × ${document.getElementById('earthwork-height')?.value || '—'} × ${document.getElementById('earthwork-quantity')?.value || '—'} m³. ${trailFactorWord}: ${document.getElementById('earthwork-swell')?.value || '0'}%. ${T.trailTruckCapacity}: ${document.getElementById('earthwork-truck-capacity')?.value || '—'} m³. ${T.trailEarthNote}`;
                const resultDiv = document.getElementById('earthwork-result');
                resultDiv.innerHTML = `
                    <div class="result-card">
                        <div class="flex justify-between items-center mb-2">
                            <h3 class="text-base font-bold header-title">${T.resultEarthwork}</h3>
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
<button type="button" class="btn btn-secondary result-action-btn quote-btn" hidden aria-hidden="true" tabindex="-1" title="${T.quoteBtn}">
                                    <i data-lucide="file-text" class="w-4 h-4 pointer-events-none"></i>
                                    <span data-lang="quoteBtn">${T.quoteBtn}</span>
                                </button>
<button type="button" class="btn btn-secondary result-action-btn export-open-btn" data-scope="calc" title="${T.shareExportTitle}"><i data-lucide="share-2" class="w-4 h-4 pointer-events-none"></i><span data-lang="shareExportBtn">${T.shareExportBtn}</span></button>
                            </div>
                        </div>
                        <div class="result-content">
                            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-start">
                                <div class="result-item flex items-center gap-2" data-kind="detail">
                                    <i data-lucide="land-plot"></i>
                                    <span>
                                        <strong class="font-semibold block">${mode === 'backfill' ? T.compactedVolume : T.excavationVolume}</strong> 
                                        ${volume.toFixed(2)} m³
                                    </span>
                                </div>
                                <div class="result-item flex items-center gap-2" data-kind="order">
                                    <i data-lucide="layers"></i>
                                    <span>
                                        <strong class="font-semibold block">${mode === 'backfill' ? T.looseOrder : T.looseVolume}</strong> 
                                        ${looseVolume.toFixed(2)} m³ (${mode === 'backfill' ? T.shrinkWord + ' ' : '+'}${mode === 'backfill' ? factorUsed : swellPct}%)
                                    </span>
                                </div>
                                <div class="result-item flex items-center gap-2" data-kind="order">
                                    <i data-lucide="truck"></i>
                                    <span>
                                        <strong class="font-semibold block">${T.truckLoads}</strong> 
                                        ${formatQty(totalLoads)}
                                    </span>
                                </div>
                                <details class="calculation-trail card p-3 mt-2 sm:col-span-2 text-sm text-start"><summary class="font-semibold">${T.calculationDetails || 'Calculation details'}</summary><p class="mt-2">${earthTrailStr}</p></details>
                            </div>
                        </div>
                    </div>`;
                resultDiv.classList.remove('hidden');
                window.lucide?.createIcons?.();
                if (!window.__langRecalc) errorBox.classList.add('hidden'); // v156: background settings/language refresh must not erase another tool's validation error (shared error box; mirrors the showError guard)
                
                // Smooth scroll to the result
                setTimeout(() => {
                    if (!window.__langRecalc) resultDiv.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }, 100);
};


/* ===== SAFE STORAGE (v109) ===== localStorage throws a SecurityError in
   opaque origins (privacy modes, embedded file viewers, some file:// setups).
   All storage access goes through window.__meStorage so a storage failure can
   never abort app boot; when storage is unavailable it falls back to a simple
   in-memory store. */
window.__meStorage = (function () {
    try {
        var k = '__me_ls_probe';
        window.localStorage.setItem(k, k);
        window.localStorage.removeItem(k);
        return window.localStorage;
    } catch (e) {
        var mem = Object.create(null);
        return {
            getItem: function (key) { return Object.prototype.hasOwnProperty.call(mem, key) ? mem[key] : null; },
            setItem: function (key, v) { mem[key] = String(v); },
            removeItem: function (key) { delete mem[key]; },
            clear: function () { mem = Object.create(null); }
        };
    }
})();

        document.addEventListener('DOMContentLoaded', function() {
            var localStorage = window.__meStorage;
            const __safeParse = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v === null || v === undefined ? d : v; } catch (e) { return d; } }; /* v176: corrupted storage entries must never crash boot or the sheets */
            window.lucide?.createIcons?.();

            const triggerActiveCalculation = () => {
                const activeTab = document.querySelector('.tab-btn.tab-active')?.dataset.tab;
                const calculateBtn = document.getElementById(`calculate-${activeTab}`);
                if (calculateBtn) {
                    if (navigator.vibrate) navigator.vibrate(50);
                    calculateBtn.click();
                }
            };

            const triggerActiveReset = () => {
                const activeTab = document.querySelector('.tab-btn.tab-active')?.dataset.tab;
                const resetBtn = document.querySelector(`.reset-btn[data-form="${activeTab}"]`);
                if (resetBtn) {
                    if (navigator.vibrate) navigator.vibrate(50);
                    resetBtn.click();
                }
            };

            document.addEventListener('click', (e) => {
                if (e.target.closest && e.target.closest('#mobile-calculate')) triggerActiveCalculation();
                if (e.target.closest && e.target.closest('#mobile-reset')) triggerActiveReset();
            });

            const translations = {
                en: {
                    introGuide: "Welcome guide",
                    cementBagSize:'Cement bag size', bag25:'25 kg', bag40:'40 kg', bag50:'50 kg', slabSupport:'Slab support', groundSupported:'Ground-supported (no soffit formwork)', suspendedSlab:'Suspended slab (include soffit formwork)',
                    resetFormLabel: "Reset form", themeToggleLabel: "Dark mode", closeLabel: "Close", languageLabel: "Language", swellFactorLabel: "Soil Swell Factor (%)", looseVolume: "Loose Volume (for hauling)", soffitFormwork: "Soffit Formwork (suspended slabs only)", appTitle: "Construction Material Estimator",workspaceSettings: "Project settings", workspaceHistory: "Recent calculations", mobileGuide: "Fill in the form, then tap Calculate below.", globalSettings: "Global Settings", calcHistory: "Calculation History", noHistory: "No calculation history yet",
                    wastageLabel: "General Material Wastage (%)", currencySymbol: "Currency", customCurrencyLabel: "Custom currency",appDesigner: "Designed By Engineer Rezan Salih Noori",
                    stepOf: "Step", nextStep: "Next", reviewStep: "Review & calculate",homeBack: "All tools", homeTip: "Results are estimates. Set your material wastage and local prices in Project settings before you start.", homeConcreteDesc: "Slabs, footings, beams and columns", homeBlocksDesc: "Cement block walls by area or volume", homeBricksDesc: "Brickwork with mortar and openings", homeSteelDesc: "Rebar weight, lengths, and bar counts by element", homeEarthworkDesc: "Excavation, backfill and truck loads",tabConcrete: "Concrete", tabBlocks: "Blocks", tabBricks: "Bricks", tabSteel: "Steel", tabEarthwork: "Earthwork",
                    errorTitle: "Error:", calculateBtn: "Calculate", resetBtn: "Reset", deductOpenings: "Manage Openings",concreteTitle: "Concrete Calculator", appType: "Concrete Element", mixRatio: "Cement : sand : coarse aggregate, by volume", slabOption: "Slab / Foundation", columnOption: "Column", beamOption: "Beam",
                    dryVolumeFactor: "Dry factor", advancedSettings: "Advanced settings", partialSubtotal: "Subtotal (partial)", byAreaToggle: "By Area (m²)", wallAreaGross: "Gross wall area (m²)", step1WallArea: "Wall Area", columnShape: "Column shape", rectColumn: "Rectangular", circColumn: "Circular", columnDiameter: "Diameter (m)", truckCapacity: "Ready-mix truck capacity (m³)", readyMixTrucks: "Ready-mix mixer trucks", priceReadyMix: "Ready-mix concrete (per m³)", readyMixOrdered: "Ready-mix concrete (ordered)", copiedToast: "Copied to clipboard", naLabel: "N/A", costScopeNoteReady: "Cost scope: the displayed total includes only entered ready-mix and formwork prices. It is not the full construction cost.", resetSummaryPrices: "Reset saved summary prices", contactMenuHeading: "Instagram / Social", introSkip: "Skip", glueRecommendNote: "AAC and thermo blocks are laid with thin-bed adhesive — switch Joint type to Thin-bed adhesive instead of cement mortar.", kgUnit: "kg", bagPriceWarn: "The cement price was entered for the previous bag size and is kept as-is — prices are not converted. Switch anyway?", dimPlaceholderSpan: "S", readyMixRoundNote: "rounded up to whole m³", barTooLongWarn: "A bar is longer than one standard {n} m shop bar", cementDensity: "Loose cement bulk density (kg/m³)", mortarMixRatio: "Mortar Mix Ratio (Cement:Sand)",
                    length: "Length (m)", width: "Width (m)", thickness: "Thickness / Depth (m)", height: "Height / Depth (m)",numberOfElements: "Number of elements (same size)",
                    blocksTitle: "Cement Block Calculator", calcMode: "Calculate By", byDimensions: "Using Element Dimensions", blockType: "Block Type", wallWidth: "Wall Thickness (m)", modeDimensions: "Dimensions", dimPlaceholderT: "T", jointNone: "No mortar (dry joint)", openingsThicknessHintBrick: "Direct m³ mode: openings are deducted × this thickness. Empty = one brick width.", currencySwitchWarn: "Prices you already entered keep their numbers in the new currency — they are not converted. Switch anyway?", concreteCustomRatio: "Custom ratio", concreteDeliveryLabel: "Concrete delivery", concreteSiteMix: "Site mix (bags & aggregate)", concreteReadyMix: "Ready-mix (truck)", includeLapSplice: "Include lap splices in the calculation", shareExportBtn: "Share / Export", shareExportTitle: "Share or export this result", wallLength: "Wall Length (m)", wallHeight: "Wall Height (m)",
                    solidBlock20: "Solid (400×200×200mm)", solidBlock15: "Solid (400×200×150mm)", hollowBlock: "Hollow (400×200×200mm)", lightweightBlock: "Lightweight (600×200×100mm)",bricksTitle: "Brick Calculator", brickType: "Brick Type", standardBrick: "Standard (215×102.5×65mm)", engineeringBrick: "Engineering (215×102.5×73mm)", romanBrick: "Roman (290×90×40mm)",
                    hollowBrick: "Hollow Brick (300×120×120mm)", localBrick: "Local Iraqi IQS 25 (240×115×75mm)", mortarThickness: "Mortar Thickness (cm)",steelTitle: "Rebar Calculator", diameter: "Diameter (mm)", numberOfBars: "Number of Bars",barsLabel: "bars", memberQuantity: "Number of members (same size)", lapSplicesAdvanced: "Lap splices (for long bars)", perMember: "per member", helpBtn: "Help", presetBtn: "Fill typical values", presetFilled: "✓ Filled!", stepperDecrease: "Decrease", stepperIncrease: "Increase", calculatorsNav: "Calculators", sanityIntro: "Check these values:", sanityUnusual: "looks unusual — please check", hintSpacing: "Distance between two bars, measured center to center.", hintDiameter: "How thick one bar is, across its round face.", hintCalcMode: "Spacing finds the number of bars from the distance between them. Number of Bars uses the count you type.", hintCover: "Concrete between the steel and the outside face — it protects the steel. 20–50 mm is common depending on the element.", hintStirrupSpacing: "Distance from one stirrup ring to the next.", hintStirrupDiameter: "Thickness of the stirrup ring bar. Ø8 is the usual size.", hintBarLength: "Length of one bar from the steel shop — usually 12 m. Used to count the bars to buy.", hintLapFactor: "For bars longer than shop bars, the bars overlap. 50d means the overlap is 50 × the bar diameter.", hintMemberQty: "How many identical pieces you will pour — like 5 identical footings.",hintTruck: "How much one truck can carry, in m³.", hintSwell: "Dug soil becomes looser and takes more space. 20% is the default here; 25–30% is also common.", hintMortar: "How thick the mortar joint is between blocks or bricks.", hintDryFactor: "Dry ingredients lose volume when mixed with water, so multiply wet mortar volume by 1.33.", hintMixRatio: "How much sand goes with one part of cement. 1:3 to 1:6 is common for mortar.", hintCementDensity: "Weight of one cubic meter of loose cement. 1440 kg/m³ is common.", hintNumberOfBars: "How many cut bars you will place in this direction.", intro1Title: "Measure", intro1Body: "Measure what you want to build — length, width and height, in meters.", intro2Title: "Enter", intro2Body: "Choose the material and type your numbers. Not sure about a field? Tap ? for help on any field.", intro3Title: "Order", intro3Body: "Press Calculate. The big number is what you need; \"What to order\" is your shopping list. Save, print or share it.", introNext: "Next", introStart: "Start estimating", barSchedule: "Bar schedule & cutting list", schedMark: "Mark", schedDia: "Dia.", schedShape: "Shape", schedBars: "No. of bars", schedCutLen: "Cut length (m)", schedTotalLen: "Total length (m)", schedWeight: "Net weight (kg)", shapeStraight: "Straight", shapeRing: "Closed ring", shrinkWord: "shrink", soilExport: "Surplus soil to export", soilImport: "Fill material to import", schedNote: "Cutting list for one member ({n} in total) — net lengths before wastage. The What-to-order list includes wastage.", lapScheduleNote: "Cut lengths exclude lap overlap; totals include the added lap length.",        orderBarsNote: "Steel yards sell rebar as standard commercial bars — the counts above are bars to order.", hintGlue: "Thin-bed adhesive for thermo-stone and AAC blocks, applied 2–3 mm thick. About 4 kg per m² of wall is typical.",glueJointLabel: "Joint type", glueMortar: "Cement mortar (conventional)", glueThinBed: "Thin-bed adhesive", glueRate: "Glue per m² of wall (kg)", glueBag: "Glue bag size (kg)", glueCost: "Price per glue bag", glueAdhesive: "Adhesive (glue)", thermoBlock20: "Thermo-stone hollow (600×200×200mm)", thermoBlock15: "Thermo-stone hollow (600×200×150mm)", aacBlock20: "AAC block (600×200×200mm)", aacBlock15: "AAC block (600×200×150mm)", gradeOptC15: "C15 · Blinding (1:3:6)", gradeOptC20: "C20 · Ordinary (1:2:4)", gradeOptC25: "C25–C30 · Structural rich mix (1:1.5:3)", gradeNoteC15: "Lean mix for blinding (clean layer) and fill — not for structural work.", gradeNoteC20: "Ordinary concrete for footings, walls and slabs. About 300–350 kg cement per m³.", gradeNoteC25: "High strength for columns, beams and slabs. About 375–400 kg cement per m³.",quoteBtn: "Summary", quoteTitle: "Material Summary", quoteDateLabel: "Date", quoteProject: "Project name", quoteClient: "Client name", quoteContractor: "Contractor / Engineer name", quoteContact: "Contact", contactInstagramLabel: "Instagram name", contactInstagramPlaceholder: "@your.name", contactInstagramOpen: "Open Instagram", contactInstagramHint: "This name is printed at the bottom of the documents you share (Summary, PDF, WhatsApp).", quoteNotesLabel: "Notes", quoteItemCol: "Item", quoteQtyCol: "Quantity", quotePriceCol: "Unit price", quoteAmountCol: "Amount", quoteTotalLabel: "Grand total", quoteSignContractor: "Contractor signature", quoteSignClient: "Client signature", quoteCloseBtn: "Close", quotePriceHint: "Type the agreed unit price for each line — the amounts and grand total fill in automatically.", quoteNoItems: "Calculate first, then open the summary.", quoteWhatsappBtn: "Send to WhatsApp", quoteWhatsappDone: "Message copied ✓", quotePrintBtn: "Print", valueCol: "Value", generatedByLine: "Generated by {app} on {date}", bagsWord: "bags", piecesWord: "pcs", pcUnitOne: "pc", bagUnitOne: "bag", barUnitOne: "bar", glueJointNote: "Glue joint: 3 mm (thin-bed)", trailWallLeaves: "Wall layers", wallGapNote: "{v} cm of the wall thickness is not covered by the chosen unit size — check the sizes (excluded from the material quantities).", exportTitle: "Export", exportOpenBtn: "Share / Export", exportWhatLabel: "What to export", exportHowLabel: "How to send it", docCalc: "This calculation", docList: "Shopping list", docSummary: "Summary (priced)", docProject: "Project (all saved)", typeSave: "Save to history", typePdf: "PDF", typeCsv: "CSV", typePrint: "Print", typeWhats: "WhatsApp", typeCopy: "Copy",
                    earthworkTitle: "Earthwork Calculator", resultEarthwork: "Earthwork Estimation Result", excavationVolume: "Total Excavation Volume", numberOfWalls: "Number of elements (same size)",
                    resultConcrete: "Concrete Estimation Result", totalVolume: "Total Volume", cementBags: "Cement Bags", sand: "Sand", aggregate: "Aggregate", cementCost: "Cement Cost", sandCost: "Sand Cost", aggregateCost: "Aggregate Cost", totalCost: "Grand Total (Estimated)",
                    formworkArea: "Formwork Area", formworkCostBreakdown: "Formwork Cost", slabFormwork: "Slab Edge Formwork", columnFormwork: "Column Side Formwork", beamFormwork: "Beam Sides & Bottom Formwork",
                    resultBlocks: "Block Estimation Result", totalBlocks: "Blocks Required", blockCost: "Block Cost",resultBricks: "Brick Estimation Result", totalBricks: "Bricks Required", brickCost: "Brick Cost",
                    resultSteel: "Steel Estimation Result", totalWeight: "Total Weight", clearHistory: "Clear History", saveBtn: "Save", csvBtn: "CSV", pdfBtn: "PDF", withWastage: "w/ wastage",netWord: "net", wasteWord: "waste", orderedWord: "ordered", pcsPerM2: "pcs/m²", formworkWord: "formwork", trailInputs: "Inputs", trailElements: "element(s)", trailTotalVolumeWord: "total volume", trailWetVolume: "Wet volume", trailDryVolume: "dry volume", trailDryFactorNote: "dry factor", trailCementBeforeWaste: "Cement required before wastage", trailCementWasteAllowance: "Cement wastage allowance", trailOrderQuantity: "order quantity", trailBagsOrdered: "{n} × {kg} kg bags = {w} kg ordered", trailMaterialLine: "{name}: {a} {u} before waste + {b} {u} allowance = {c} {u} ordered", trailPrice: "Price", trailBeforeWaste: "before waste", trailNetToBatch: "{a} m³ net → {b} m³ to batch (waste {c} m³)", trailCementOrdered: "{a} kg required → {b} × {kg} kg = {c} kg ordered (surplus {d} kg from rounding up to whole bags)", trailWaterPerKg: "≈{v} L ({r} L per kg of cement batched)", trailModeWord: "Mode", trailGrossVolume: "Gross volume", trailSwell: "Swell", trailTruckCapacity: "Truck capacity", trailEarthNote: "Rectangular estimate only; slopes, working room, backfill, compaction, and payload limits are not modeled.", trailEarthNoteBackfill: "Rectangular estimate only; slopes, working room, and payload limits are not modeled.", mixModeNominal: "Nominal ratio", mixBasisLabel: "Concrete mix basis", mixModeCustom: "Custom nominal ratio", customProduct: "Custom site product", installApp: "Install app", calculationDetails: "Calculation details", backStep: "Back",
                    numWindows: "Number of Windows", numDoors: "Number of Doors", totalOpeningVolume: "Total Opening Volume", totalWallVolume: "Total Wall Volume", byTotalVolume: "Using Total Volume", totalWallVolumeInput: "Total Wall Volume (m³)", totalVolumeInput: "Total Concrete Volume (m³)",includeMortar: "Use Mortar Thickness in Calculation", includeMortarBricks: "Use Mortar Thickness in Calculation", mortarVolume: "Volume of Mortar",cementWeight: "Cement weight (with wastage)",selectElement: "Element type", selectOption: "Choose element…", footing: "Footing", slab: "Slab", beam: "Beam", column: "Column", footingLength: "Footing Length (m)", footingWidth: "Footing Width (m)", slabLength: "Slab Length (m)", slabWidth: "Slab Width (m)", slabLayers: "Steel layers", spacing: "Spacing (mm)", beamLength: "Beam Length (m)", columnHeight: "Column Height (m)", totalLength: "Total Length of Steel",lengthwiseBars: "Bars along the length", widthwiseBars: "Bars along the width", sameBarsBoth: "Same bars both directions", bySpacing: "By Spacing", byNumberOfBars: "By Number of Bars", includeStirrups: "Include Stirrups Calculation", mainBars: "Main Bars", beamWidthDim: "Beam Width (mm)", beamDepthDim: "Beam Depth (mm)", concreteCover: "Concrete Cover (mm)", stirrupSpacing: "Stirrup Spacing (mm)", stirrupDiameter: "Stirrup Diameter (mm)", columnWidthDim: "Column Width (mm)", columnDepthDim: "Column Depth (mm)", mainBarDetails: "Main Bar Details", stirrupDetails: "Stirrup Details", summary: "Summary",standardBarLength: "Bar length in shops (m)", lapSpliceFactor: "Lap Splice Factor (e.g., 50d)", totalLapLengthAdded: "Total Lap Length Added", totalNumberOfSplices: "Total Number of Lap Splices",
sessionResults: "Session Results", clearTable: "Clear Table", confirmClearTable: "Delete all rows in this table?", confirmReset: "Reset all fields in this tool?", grandTotalBtn: "Project Grand Total", grandTotalTitle: "Combined purchase order", grandTotalHint: "Adds up cement, sand, aggregate, steel, blocks, bricks, adhesive, formwork and earthwork from every tool in the current session.", grandTotalEmpty: "No calculations in this session yet — calculate in any tool first.", gtPerDiameter: "Steel by diameter", gtSourceNote: "Aggregated from the current session tables of all five tools.", shareBtn: "Share / Copy", newProjectTitle: "Start a new project", newProjectHint: "Deletes session rows, result cards, form fields, saved calculation history, and Summary details, then starts clean.",  confirmNewProject: "Delete everything in this project — session rows, result cards, form fields, saved calculation history, and Summary details — and start a new project?", updateToast: "Update available", updateReload: "Reload", excavationMode: "Excavation (swell)", backfillMode: "Backfill (compaction)", compactionFactorLabel: "Compaction shrinkage (%)", compactedVolume: "Required compacted volume", looseOrder: "Loose material to order", hintCompaction: "How much the loose soil shrinks when compacted. 10–20% is common.",tableHeaderDims: "Dimensions", tableHeaderCement: "Cement", tableHeaderSand: "Sand", tableHeaderAggregate: "Aggregate", tableHeaderCost: "Cost", tableHeaderBlocks: "Blocks", tableHeaderBricks: "Bricks", tableHeaderElement: "Element", tableHeaderWeight: "Weight", tableHeaderQty: "Quantity", tableHeaderVolume: "Volume", tableHeaderVolumeDim: "Volume / Dimensions", tableHeaderTotalVolume: "Total Volume", cumulativeTotal: "Cumulative Total",
                    saveToHistoryTitle: "Save to History", exportCsvTitle: "Export to CSV", exportPdfTitle: "Export to PDF",loadTitle: "Load", deleteTitle: "Delete", swipeHint: "Swipe table to view more", step1Dimensions: "Dimensions & Quantity", step1WallDims: "Wall Dimensions", step1WallVolume: "Wall Volume", pricesTitle: "Local Material Prices", pricesHint: "Set your local rates once here \u2014 every calculator fills its price fields from these values automatically.", priceCementBag: "Cement (per bag)", priceSand: "Sand (per m\u00b3)", priceAggregate: "Aggregate (per m\u00b3)", priceRebar: "Rebar (per kg)", priceBlock: "Block (per piece)", priceBrick: "Brick (per piece)", priceGlue: "Glue (per bag)", priceFormwork: "Formwork (per m\u00b2)", step2Mix: "Mix Specifications", step2Material: "Material Specifications",step1General: "General Settings", step2Details: "Element Details", step1Excavation: "Excavation Details", step2Haulage: "Haulage & Soil", selectDiameter: "Select Diameter", truckLoads: "Truck Loads", truckCapacityLabel: "Truck Capacity (m³)", menuLabel: "Menu", menuTitle: "Menu", menuClose: "Close", offlineReady: "Offline Ready", advancedDirectM3: "Direct (m³)", hintAdvancedVolume: "Skip the wall dimensions and type the total wall volume directly — only if you already know it.", soilTypeLabel: "Soil type", soilCustom: "Custom swell %", soilSandy: "Sandy soil · +12% swell", soilCommon: "Common earth / gravel · +20%", soilClay: "Dense clay · +30%", soilRock: "Blasted rock · +50%", downloadPdf: "Download PDF", hintCalcModeConcrete: "Use the element's dimensions, or switch to total volume if you already know it.", customRatioPlaceholder: "Custom cement:sand:coarse aggregate ratio", customLenPlaceholder: "Length (cm)", customThickPlaceholder: "Thickness (cm)", customHeightPlaceholder: "Height (cm)", swellPlaceholder: "sand ~12, gravel ~20, clay ~30, rock ~50", swellPlaceholderBackfill: "sand ~10, subbase ~15, soil ~20", earthworkModeLabel: "Earthwork mode", homeScreenLabel: "Choose a calculator", errWastage: "Wastage percentage must be between 0 and 50.",errTotalVolumeSingle: "Please enter a positive total volume for a single element.", errNumElements: "Number of elements must be a positive whole number.", errDimensions: "Please enter valid dimensions.", errBlockDims: "Please ensure all block dimensions are positive numbers.", errTotalVolume: "Please enter a positive total volume.", errDimsWallWidth: "Please enter valid dimensions and wall thickness.", errOpeningExceeds: "An opening cannot be larger than the wall, and the total opening volume cannot exceed the gross wall volume.", errBrickDims: "Please ensure all brick dimensions are positive numbers.", errSelectElement: "Please select an element first.", errLapSplice: "Please enter valid, positive values for lap splice settings.", errSpacingInputs: "Please fill all spacing inputs with valid numbers.", errNumberInputs: "Please fill all number inputs with valid numbers.", errMainBars: "Please enter a valid length, number of bars, and diameter for the main bars.", errStirrups: "Please fill all stirrup fields with valid numbers.", errRequiredFields: "Please fill in all required fields with valid numbers.", errEarthworkDims: "Please enter valid dimensions and a valid number of elements.", errEarthworkTruck: "Please enter the truck capacity in m³ (a positive number).", errSwellRange: "Soil swell percentage must be between 0 and 100.", errShrinkRange: "Compaction shrinkage percentage must be between 0 and 50.", errWallNarrowerBlock: "Wall thickness is less than the selected block — choose a thinner block or a thicker wall.", errWallNarrowerBrick: "Wall thickness is less than the selected brick — choose a thinner brick or a thicker wall.", dimPlaceholderL: "L", dimPlaceholderW: "W", dimPlaceholderH: "H", dimPlaceholderTD: "T/D"
                },
                ku: {
                    introGuide: "ڕێنمایا بخێرهاتنێ",
                    cementBagSize:'قەبارێ کیسکێ چیمەنتۆی', bag25:'25 کگم', bag40:'40 کگم', bag50:'50 کگم', slabSupport: 'پشتگیریا بانی', groundSupported: 'بانی ل سەر ئاخێ (بێ قاڵبێ بنی)', suspendedSlab: 'بانی هەلاویستی (ب قاڵبێ بنی)',
                    resetFormLabel: "ڕیسێتکرنا فۆڕمێ", themeToggleLabel: "مۆدا تاری", closeLabel: "گرتن", languageLabel: "زمان", swellFactorLabel: "ڕێژەیا ئاوسانا ئاخێ (%)", looseVolume: "قەبارێ ئاخا سست (بۆ ڤەگوهاستنێ)", soffitFormwork: "قاڵبێ بنێ بانی (تنێ بۆ بانێن هەلاویستی)", appTitle: "خەمڵێنەرێ کەرەستێن بیناسازی",workspaceSettings: "ڕێکخستنێن پرۆژەی", workspaceHistory: "هەژمارێن دوماهیێ", mobileGuide: "فۆڕمێ تژی بکە، پاشی کلیک ل «هەژمار بکە» بکە ل ژێرێ.", globalSettings: "ڕێکخستنێن گشتی", calcHistory: "مێژوویا هەژمارکرنێ", noHistory: "هێشتا چ هەژمارکرن نینن",
                    wastageLabel: "ڕێژەیا گشتی یا بەفیڕۆچوونێ (%)", currencySymbol: "دراڤ", customCurrencyLabel: "دراڤێ تایبەت",appDesigner: "دیزاین ژلایێ ئەندازیار ڕێزان صالح نوری",
                    stepOf: "گاڤ", nextStep: "پاشتر", reviewStep: "پێداچوون و هەژمارکرن",homeBack: "هەمی ئامێر", homeTip: "ئەنجام تنێ خەمڵاندنن. بەری دەستپێکێ ڕێژەیا بەفیڕۆچوونێ و بهایێن ناڤخۆیی د ڕێکخستنێن پرۆژەی دا دەستنیشان بکە.", homeConcreteDesc: "بان، بناغە، جسر و ستوین", homeBlocksDesc: "دیوارێن بلۆکێ چیمەنتۆی ب ڕووبەر یان قەبارە", homeBricksDesc: "دیوارێن خشتی دگەل خەلتە و ڤالاهیان", homeSteelDesc: "کێشا شیشێ، درێژی و ژمارا شیشان لدیڤ ئەندامی", homeEarthworkDesc: "کۆلین، پڕکرن و بارێن بارەهەلگران",tabConcrete: "کۆنکریت", tabBlocks: "بلۆک", tabBricks: "خشت", tabSteel: "شیش", tabEarthwork: "کارێ ئەردی", errorTitle: "خەلەتی:", calculateBtn: "هەژمار بکە", resetBtn: "ڕیسێت بکە", deductOpenings: "ڕێکخستنا ڤالاهیان",concreteTitle: "هەژمارکەرێ کۆنکریتی", appType: "جۆرێ ئەندامێ کۆنکریتی", mixRatio: "چیمەنتۆ : خیز : حەسو لدیڤ قەبارەی", slabOption: "بان / بناغە", columnOption: "ستوین", beamOption: "جسر", dryVolumeFactor: "فاکتەرێ قەبارێ هشک", advancedSettings: "ڕێکخستنێن پێشکەفتی", partialSubtotal: "کۆیەکا بەشەکی (نەتەمام)", byAreaToggle: "ب ڕێکا ڕووبەری (م²)", wallAreaGross: "ڕووبەرێ گشتیێ دیواری (م²)", step1WallArea: "ڕووبەرێ دیواری", columnShape: "شێوێ ستوینێ", rectColumn: "چوارگۆشە", circColumn: "بازنەیی", columnDiameter: "تیرێ بازنێ (م)", truckCapacity: "قەبارێ تراکا کۆنکریتێ (م³)", readyMixTrucks: "تراکێن کۆنکریتی", priceReadyMix: "کۆنکریتێ ئامادە (بۆ هەر م³)", readyMixOrdered: "کۆنکریتێ ئامادە (داخوازکری)", copiedToast: "هاتە کۆپیکرن", naLabel: "نینە", costScopeNoteReady: "سنوورێ بهایان: کۆیا دیارکری تنێ بهایێ نڤیسی یێ کۆنکریتێ ئامادە و قاڵبە. بهایێ تەمامێ بیناسازیێ نینە.", resetSummaryPrices: "پاککرنا بهایێن هەلگرتی یێن خولاسەیێ", contactMenuHeading: "ئینستاگرام / سۆشیال", introSkip: "دەرباز بکە", glueRecommendNote: "بلۆکێن AAC و تەرمەستۆن ب چەسپێ تەنک دهێنە دانان — جۆرێ خەلتەی بکە «چەسپێ تەخا تەنک» نەک خەلتەیا چیمەنتۆی.", kgUnit: "کگم", bagPriceWarn: "بهایێ چیمەنتۆی ب قەبارێ بەرێ یێ کیسکێ هاتییە دانان و وەکی خۆ دمینیت — بها ناهێنە گوهۆڕین. هەر بگوهۆڕین؟", dimPlaceholderSpan: "سپان", readyMixRoundNote: "هاتییە نێزیککرن بۆ م³ یێ تەمام", barTooLongWarn: "شیشەک درێژترە ژ شیشەکا ئاسایی یا {n} مەتری", cementDensity: "چڕیا چیمەنتۆیێ سست (کگم/م³)", mortarMixRatio: "ڕێژەیا تێکەلا خەلتێ (چیمەنتۆ:خیز)", length: "درێژی (م)", width: "پانی (م)", thickness: "ستووری / قووڵی (م)", height: "بلندی / قووڵی (م)",numberOfElements: "ژمارا ئەندامان (هەمان قەبارە)",
                    blocksTitle: "هەژمارکەرێ بلۆکێن چیمەنتۆی", calcMode: "هەژمارکرن ب ڕێکا", byDimensions: "ب ڕێکا پیڤانێن ئەندامی", blockType: "جۆرێ بلۆکی", wallWidth: "ستووریا دیواری (م)", modeDimensions: "پیڤان", dimPlaceholderT: "س", jointNone: "بێ خەلتە (هشک)", openingsThicknessHintBrick: "د مۆدێ ڕاستەوخۆ م³ دا: ڤالاهی ب ڤێ ستووریێ دهێنە ژێبرن. ڤالا = پانیا ئێک خشتی.", currencySwitchWarn: "بهایێن تە تێخستی ژمارێن وان د دراڤێ نوودا دمینن — ناهێنە گوهۆڕین. هەر بگوهۆڕین؟", concreteCustomRatio: "ڕێژەیا تایبەت", concreteDeliveryLabel: "گەهاندنا کۆنکریتی", concreteSiteMix: "تێکەلا ل جهی (چیمەنتۆ، خیز، حەسو)", concreteReadyMix: "کۆنکریتێ ئامادە (تراک)", includeLapSplice: "تێخستنا لێکدانا شیشان د هەژمارێ دا", shareExportBtn: "هاوبەشکرن / هنارتن", shareExportTitle: "ڤێ ئەنجامێ هاوبەش بکە یان بهنێرە", wallLength: "درێژیا دیواری (م)", wallHeight: "بلندیا دیواری (م)", solidBlock20: "تژی (40×20×20 سم)", solidBlock15: "تژی (40×20×15 سم)", hollowBlock: "ڤالا (40×20×20 سم)", lightweightBlock: "سڤک (60×20×10 سم)",bricksTitle: "هەژمارکەرێ خشتان", brickType: "جۆرێ خشتی", standardBrick: "ستاندارد (215×102.5×65 مم)", engineeringBrick: "ئەندازیاری (215×102.5×73 مم)", romanBrick: "ڕۆمانی (290×90×40 مم)", hollowBrick: "خشتێ ڤالا (30×12×12 سم)", localBrick: "خشتێ عێراقی IQS 25 (24×11.5×7.5 سم)", mortarThickness: "ستووریا خەلتێ (سم)",steelTitle: "هەژمارکەرێ شیشێ", diameter: "تیرە (مم)", numberOfBars: "ژمارا شیشان",barsLabel: "شیش", memberQuantity: "ژمارا ئەندامان (هەمان قەبارە)", lapSplicesAdvanced: "لێکدانا شیشان (بۆ شیشێن درێژ)", perMember: "بۆ هەر ئەندامەکێ", helpBtn: "یارمەتی", presetBtn: "بهایێن ئاسایی تژی بکە", presetFilled: "✓ تژی بوو!", stepperDecrease: "کێمکرن", stepperIncrease: "زێدەکرن", calculatorsNav: "هەژمارکەر", sanityIntro: "ڤان بهایان بپشکنە:", sanityUnusual: "نائاسایی یە — هیڤییە بپشکنە", hintSpacing: "دووریا ناڤبەرا دوو شیشانە — ژ ناڤەندا ئێکێ بۆ ناڤەندا یا تر.", hintDiameter: "ستووریا تاکە شیشەکێ.", hintCalcMode: "ب ناڤبەر ژمارا شیشان ژ دووریێ دەردکەڤیت. ب ژمارا شیشان: ئەو ژمارا تو دنڤیسی بکاردئینیت.", hintCover: "کۆنکریتێ نێڤ شیشێ و ڕوویا دەرڤەی — شیشێ دپارێزیت. 20–50 مم ئاسایی یە لدیڤ جۆرێ ئەندامی.", hintStirrupSpacing: "دووریا ناڤبەرا دوو ئێترییانە.", hintStirrupDiameter: "ستووریا ئێترییێ. Ø8 ئاسایی یە.", hintBarLength: "درێژیا تاکە شیشەکێ وەک دوکان دفرۆشیت — ب شێوەیەکێ گشتی 12 م. بۆ هەژمارتنا شیشان.", hintLapFactor: "شیشێن ژ شیشێن دوکانان درێژتر ل سەر ئێک دهێنە دانان (لێکدان). 50d واتە لێکدان = 50 × تیرێ شیشێ.", hintMemberQty: "ژمارا ئەندامێن هەمان جور — وەک 5 بناغەیێن وەکی ئێک.",hintTruck: "ئەوا ئێک بارەهەلگر دگریت ب م³.", hintSwell: "ئاخا کۆلای زێدەتر دبیت. 20% یا بنەڕەتی یە ل ڤێرە؛ 25–30% ژی ئاسایی یە.", hintMortar: "ستووریا خەلتێ نێڤ بلۆکان/خشتان.", hintDryFactor: "خەلتەیا هشک کێمتر دبیت دەمێ ئاڤ تێ دهێتە کرن. 1.33 ئاسایی یە.", hintMixRatio: "چەند خیز بۆ هەر بەشەکێ چیمەنتۆی. 1:3 تا 1:6 بۆ خەلتێ ئاسایی یە.", hintCementDensity: "کێشا م³ چیمەنتۆیێ سست. 1440 کگم/م³ ئاسایی یە.", hintNumberOfBars: "ژمارا شیشێن بڕی یێن د ڤێ ئاراستەیێ دا دهێنە دانان.", intro1Title: "پیڤانە بگرە", intro1Body: "ئەوا دڤێت ساز بکەی پیڤانە بگرە — درێژی، پانی و بلندی، ب مەتر.", intro2Title: "بنڤیسە", intro2Body: "ماددە هەلبژێرە و ژمارێن خۆ بنڤیسە. یێ دوودڵی؟ کلیک ل ؟ بکە.", intro3Title: "کڕین", intro3Body: "کلیک ل «هەژمار بکە» بکە. ژمارا مەزن ئەوا پێدڤی یە؛ «لیستا کڕینێ» لیستا کڕینا تەیە. پاشکەفت بکە، چاپ بکە یان هاوبەش بکە.", introNext: "پاشتر", introStart: "دەستپێبکە", barSchedule: "لیستا شیشان و بڕینێن وان", schedMark: "نیشانە", schedDia: "تیرە", schedShape: "شێوە", schedBars: "ژمارا شیشان", schedCutLen: "درێژیا بڕینێ (م)", schedTotalLen: "درێژیا گشتی (م)", schedWeight: "کێشا ساف (کگم)", shapeStraight: "ڕاست", shapeRing: "ئێترییا داخراو", shrinkWord: "کەمبوون", soilExport: "ئاخا زێدە بۆ دەرئینانێ", soilImport: "ماددەیا پڕکرنێ بۆ ئینانێ", schedNote: "لیستا بڕینێ بۆ ئێک ئەندام (ب گشتی {n} ئەندام) — درێژیێن ساف پێش بەفیڕۆچوونێ. لیستا داخوازکرنێ بەفیڕۆچوون تێدایە.", lapScheduleNote: "درێژیا بڕینێ درێژیا لێکدانێ ناگریت؛ کۆیا گشتی درێژیا لێکدانێن زێدەکری تێدایە.",        orderBarsNote: "دوکاندار شیشێ ب شیشێن بازرگانی دفرۆشن — ژمارا سەری ژمارا شیشێن کڕینێ نە.", hintGlue: "چەسپێ تەخا تەنک بۆ بلۆکا تەرمەستۆنی و AAC، ب ستووریا 2–3 مم. نزیکەی 4 کگم بۆ هەر م² ژ دیواری.",glueJointLabel: "جۆرێ خەلتەی", glueMortar: "خەلتەیا چیمەنتۆی (ئاسایی)", glueThinBed: "چەسپێ تەخا تەنک", glueRate: "چەسپ بۆ هەر م² ژ دیواری (کگم)", glueBag: "قەبارێ کیسکێ چەسپێ (کگم)", glueCost: "بهایێ هەر کیسکێ چەسپێ", glueAdhesive: "چەسپ (کەرەستێ چەسپاندنێ)", thermoBlock20: "بلۆکێ تەرمەستۆن یێ ڤالا (60×20×20 سم)", thermoBlock15: "بلۆکێ تەرمەستۆن یێ ڤالا (60×20×15 سم)", aacBlock20: "بلۆکێ سڤک AAC (60×20×20 سم)", aacBlock15: "بلۆکێ سڤک AAC (60×20×15 سم)", gradeOptC15: "C15 · صبة نظافة (1:3:6)", gradeOptC20: "C20 · کۆنکریتی عادی (1:2:4)", gradeOptC25: "C25–C30 · تێکەلا پێکهاتی (1:1.5:3)", gradeNoteC15: "تێکەلا لاواز بۆ صبة نظافة و پڕکرن — بۆ کارێ ئینشایی (هەلگر) نینە.", gradeNoteC20: "کۆنکریتی عادی بۆ بناغە و دیوار و بان. نزیکەی 300–350 کگم چیمەنتۆ بۆ هەر م³.", gradeNoteC25: "بەهێزیا بەرز بۆ ستوین و جسر و بان. نزیکەی 375–400 کگم چیمەنتۆ بۆ هەر م³.",quoteBtn: "خولاسە", quoteTitle: "خولاسا ماددەیان", quoteDateLabel: "بەروار", quoteProject: "ناڤێ پرۆژەی", quoteClient: "ناڤێ کڕیاری", quoteContractor: "ناڤێ بەلێندەری / ئەندازیاری", quoteContact: "پەیوەندی", contactInstagramLabel: "ناڤێ ئینستاگرامێ", contactInstagramPlaceholder: "@your.name", contactInstagramOpen: "ڤەکرنا ئینستاگرامێ", contactInstagramHint: "ئەڤ ناڤە د بنێ بەڵگەیێن تو هاوبەش دکەی دا دهێتە نڤیسین (خولاسە، PDF، واتساب).", quoteNotesLabel: "تێبینی", quoteItemCol: "دانە", quoteQtyCol: "بڕ", quotePriceCol: "بهایێ یەکێ", quoteAmountCol: "بڕا پارەی", quoteTotalLabel: "کۆیا گشتی", quoteSignContractor: "ئیمزایا بەلێندەری", quoteSignClient: "ئیمزایا کڕیاری", quoteCloseBtn: "گرتن", quotePriceHint: "بهایێ یەکێ یێ ڕێککەفتی ل سەر بۆ هەر دانەیەکێ بنڤیسە — بڕ و کۆیا گشتی ب شێوەیەکێ خۆکار تژی دبن.", quoteNoItems: "سەرەتا هەژمار بکە، پاشی خولاسێ ڤەکە.", quoteWhatsappBtn: "شاندن بۆ واتساب", quoteWhatsappDone: "پەیام هاتە کۆپیکرن ✓", quotePrintBtn: "چاپ", valueCol: "بها", generatedByLine: "هاتییە دروستکرن ژلایێ {app} · {date}", bagsWord: "کیسک", piecesWord: "دانە", pcUnitOne: "دانە", bagUnitOne: "کیسک", barUnitOne: "شیش", glueJointNote: "درزا چەسپێ: 3 مم (تەنک)", trailWallLeaves: "چین د دیواری دا", wallGapNote: "{v} سم ژ ستووریا دیواری ب قەبارێ هەلبژارتی نەهاتییە گرتن — پیڤانان بپشکنە (د بڕێن ماددەیان دا نینە).", exportTitle: "هنارتن", exportOpenBtn: "هاوبەشکرن / هنارتن", exportWhatLabel: "چ بهێتە هنارتن", exportHowLabel: "چەوانیا شاندنێ", docCalc: "ئەڤ هەژمارکرنە", docList: "لیستا کڕینێ", docSummary: "خولاسە (ب بها)", docProject: "پرۆژە ب تەمامی", typeSave: "پاشکەفتکرن د مێژوویێ دا", typePdf: "PDF", typeCsv: "CSV", typePrint: "چاپکرن", typeWhats: "واتساب", typeCopy: "کۆپی",
                    earthworkTitle: "هەژمارکەرێ کارێ ئەردی", resultEarthwork: "ئەنجامێ هەژمارا کارێ ئەردی", excavationVolume: "قەبارێ گشتیێ کۆلینێ", numberOfWalls: "ژمارا ئەندامان (هەمان قەبارە)",
                    resultConcrete: "ئەنجامێ هەژمارا کۆنکریتی", totalVolume: "قەبارێ گشتی", cementBags: "کیسکێن چیمەنتۆی", sand: "خیز", aggregate: "حەسو", cementCost: "بهایێ چیمەنتۆی", sandCost: "بهایێ خیزێ", aggregateCost: "بهایێ حەسو", totalCost: "کۆیا گشتی (خەمڵاندی)", formworkArea: "ڕووبەرێ قاڵبی", formworkCostBreakdown: "بهایێ قاڵبی", slabFormwork: "ڕووبەرێ قاڵبێ دەورێ بانی", columnFormwork: "ڕووبەرێ قاڵبی یێ لایێن ستوینێ", beamFormwork: "ڕووبەرێ قاڵبی یێ لای و بنێ جسری",
                    resultBlocks: "ئەنجامێ هەژمارا بلۆکان", totalBlocks: "بلۆکێن پێدڤی", blockCost: "بهایێ بلۆکان",resultBricks: "ئەنجامێ هەژمارا خشتان", totalBricks: "خشتێن پێدڤی", brickCost: "بهایێ خشتان", resultSteel: "ئەنجامێ هەژمارا شیشێ", totalWeight: "کێشا گشتی", clearHistory: "پاککرنا مێژوویێ", saveBtn: "پاشکەفت", csvBtn: "CSV", pdfBtn: "PDF", withWastage: "دگەل بەفیڕۆچوونێ",netWord: "ساف", wasteWord: "بەفیڕۆچوون", orderedWord: "داخوازکری", pcsPerM2: "دانە/م²", formworkWord: "قاڵب", trailInputs: "تێخستن", trailElements: "ئەندام", trailTotalVolumeWord: "قەبارێ گشتی", trailWetVolume: "قەبارێ تەڕ", trailDryVolume: "قەبارێ هشک", trailDryFactorNote: "فاکتەرێ قەبارێ هشک", trailCementBeforeWaste: "چیمەنتۆیێ پێدڤی پێش بەفیڕۆچوون", trailCementWasteAllowance: "زێدەیا بەفیڕۆچوونا چیمەنتۆی", trailOrderQuantity: "بڕێ داخوازکرنێ", trailBagsOrdered: "{n} × {kg} کگم کیسک = {w} کگم داخوازکری", trailMaterialLine: "{name}: {a} {u} پێش بەفیڕۆچوون + {b} {u} زێدە = {c} {u} داخوازکری", trailPrice: "بها", trailBeforeWaste: "پێش بەفیڕۆچوون", trailNetToBatch: "{a} م³ ساف → {b} م³ بۆ تێکەلکرنێ (بەفیڕۆچوون {c} م³)", trailCementOrdered: "{a} کگم پێدڤی → {b} × {kg} کگم = {c} کگم داخوازکری (زێدە {d} کگم ژ تەمامکرنا کیسکان)", trailWaterPerKg: "≈{v} لتر ({r} لتر بۆ هەر کگم چیمەنتۆی)", trailModeWord: "مۆد", trailGrossVolume: "قەبارێ گشتی", trailSwell: "ئاوسان", trailTruckCapacity: "قەبارێ بارەهەلگری", trailEarthNote: "تنێ خەمڵاندنەکا لاکێشەیی یە؛ لێژی، جهێ کاری، پڕکرن، کۆمپاکتکرن و سنوورێن باری تێدا نەهاتینە هەژمارێ.", trailEarthNoteBackfill: "تنێ خەمڵاندنەکا لاکێشەیی یە؛ لێژی، جهێ کاری و سنوورێن باری تێدا نەهاتینە هەژمارێ.", mixModeNominal: "ڕێژەیا ناڤلێکری", mixBasisLabel: "بنەمایا تێکەلا کۆنکریتی", mixModeCustom: "ڕێژەیا ناڤلێکری یا تایبەت", customProduct: "کەرەستێ تایبەت یێ جهێ کاری", installApp: "ئەپێ دابەزینە", calculationDetails: "هویرکارییێن هەژمارکرنێ", backStep: "زڤڕین", numWindows: "ژمارا پەنجەرەیان", numDoors: "ژمارا دەرگایان", totalOpeningVolume: "کۆیا قەبارێ ڤالاهیان", totalWallVolume: "قەبارێ گشتیێ دیواری", byTotalVolume: "ب ڕێکا قەبارێ گشتی", totalWallVolumeInput: "قەبارێ گشتیێ دیواری (م³)", totalVolumeInput: "قەبارێ گشتیێ کۆنکریتی (م³)",includeMortar: "ستووریا خەلتەی بکاربهێنە د هەژمارکرنێ دا", includeMortarBricks: "ستووریا خەلتەی بکاربهێنە د هەژمارکرنێ دا", mortarVolume: "قەبارێ خەلتێ",cementWeight: "کێشا چیمەنتۆی (دگەل بەفیڕۆچوون)",selectElement: "جۆرێ ئەندامی", selectOption: "جوری هەلبژێرە…", footing: "بناغە", slab: "بان", beam: "جسر", column: "ستوین", footingLength: "درێژیا بناغەی (م)", footingWidth: "پانیا بناغەی (م)", slabLength: "درێژیا بانی (م)", slabWidth: "پانیا بانی (م)", slabLayers: "چینێن شیشێ", spacing: "ناڤبەر (مم)", beamLength: "درێژیا جسری (م)", columnHeight: "بلندیا ستوینێ (م)", totalLength: "کۆیا درێژیا شیشێ",lengthwiseBars: "شیشێن تەریب دگەل درێژیێ", widthwiseBars: "شیشێن تەریب دگەل پانیێ", sameBarsBoth: "هەمان شیش بۆ هەردوو ئالان", bySpacing: "لدیڤ ناڤبەرێ", byNumberOfBars: "لدیڤ ژمارا شیشان", includeStirrups: "هەژمارکرنا ئێترییان تێدا بیت", mainBars: "شیشێن سەرەکی", beamWidthDim: "پانیا جسری (مم)", beamDepthDim: "قووڵیا جسری (مم)", concreteCover: "بەرگێ کۆنکریتی (مم)", stirrupSpacing: "ناڤبەرا ئێترییان (مم)", stirrupDiameter: "تیرێ ئێتری (مم)", columnWidthDim: "پانیا ستوینێ (مم)", columnDepthDim: "قووڵیا ستوینێ (مم)", mainBarDetails: "هویرکاریێن شیشێن سەرەکی", stirrupDetails: "هویرکاریێن ئێترییان", summary: "کورتە",standardBarLength: "درێژیا شیشێ د دوکانێ (م)", lapSpliceFactor: "فاکتەرێ لێکدانێ (وەک 50d)", totalLapLengthAdded: "کۆیا درێژیا لێکدانێ", totalNumberOfSplices: "کۆیا ژمارا لێکدانان",
sessionResults: "ئەنجامێن ڤێ ڕوونشتنێ", clearTable: "پاککرنا خشتەی", confirmClearTable: "هەمی ڕیزێن ڤی خشتەی ژێببەین؟", confirmReset: "هەمی خانێن ڤی ئامرازی ڕیسێت بکەین؟", grandTotalBtn: "کۆیا گشتی یا پرۆژەی", grandTotalTitle: "لیستا کڕینا تێکەلی", grandTotalHint: "چیمەنتۆ، خیز، حەسو، شیش، بلۆک، خشت، چەسپ، قاڵب و کارێ ئەردی یێن هەر ئامرازەکی د ڤێ ڕوونشتنێ دا دهێنە کۆکرن.", grandTotalEmpty: "هێشتا هەژمارکرنەک د ڤێ ڕوونشتنێ دا نینە — سەرەتا د هەر ئامرازەکی دا هەژمار بکە.", gtPerDiameter: "شیش لدیڤ تیرەی", gtSourceNote: "ژ خشتێن ڕوونشتنا نوکە یێن هەر پێنج ئامرازان دهێنە کۆکرن.", shareBtn: "هاوبەشکرن / کۆپی", newProjectTitle: "پرۆژەیەکێ نوو", newProjectHint: "هەمی ڕیزێن پێنج خشتێن ڕوونشتنێ، کارتێن ئەنجامێ، خانێن فۆرمێ، دەروازا هەژمارکرنێن هەلگرتی و جزئییێن خولاسەیێ ژێدبەت تا کارێ بهێت پاک دەستپێبکەت.",  confirmNewProject: "هەمی ڕیزێن ڕوونشتنێ، کارتێن ئەنجامێ، خانێن فۆرمێ، دەروازا هەژمارکرنێن هەلگرتی و جزئییێن خولاسەیێ ژێببەین و پرۆژەیەکێ نوو دەستپێبکەین؟", updateToast: "وەشانەکا نوو ئامادەیە", updateReload: "نوێکرن", excavationMode: "کۆلین (ئاوسان)", backfillMode: "پڕکرن (کۆمپاکتکرن)", compactionFactorLabel: "ڕێژەیا کەمبوونا کۆمپاکتکرنێ (%)", compactedVolume: "قەبارێ کۆمپاکتکری یا پێدڤی", looseOrder: "ماددەیا سست یا پێدڤی بۆ کڕینێ", hintCompaction: "ئاخا سست چەند کێمتر دبیت دەمێ کۆمپاکت دهێتە کرن. 10–20% ئاسایی یە.",tableHeaderDims: "پیڤان", tableHeaderCement: "چیمەنتۆ", tableHeaderSand: "خیز", tableHeaderAggregate: "حەسو", tableHeaderCost: "بها", tableHeaderBlocks: "بلۆک", tableHeaderBricks: "خشت", tableHeaderElement: "ئەندام", tableHeaderWeight: "کێش", tableHeaderQty: "بڕ", tableHeaderVolume: "قەبارە", tableHeaderVolumeDim: "قەبارە / پیڤان", tableHeaderTotalVolume: "قەبارێ گشتی", cumulativeTotal: "کۆیا گشتی", saveToHistoryTitle: "پاشکەفتکرن د مێژوویێ دا", exportCsvTitle: "هنارتن بۆ CSV", exportPdfTitle: "هنارتن بۆ PDF",loadTitle: "بارکرن", deleteTitle: "ژێبرن", swipeHint: "خشتێ ڕابکێشە بۆ دیتنا پتر", step1Dimensions: "پیڤان و بڕ", step1WallDims: "پیڤانێن دیواری", step1WallVolume: "قەبارێ دیواری", pricesTitle: "بهایێ ماددەیێن ناڤخۆیی", pricesHint: "ل ڤێرە بهایێن خۆ ل ئێک جهی دابنە — هەمی هەژمارکەر خانەیێن بهای ب هەمان بها ب شێوەیێ خۆکار تژی دکەن.", priceCementBag: "چیمەنتۆ (بۆ هەر کیسک)", priceSand: "خیز (بۆ هەر م³)", priceAggregate: "حەسو (بۆ هەر م³)", priceRebar: "شیش (بۆ هەر کگم)", priceBlock: "بلۆک (بۆ هەر پارچە)", priceBrick: "خشت (بۆ هەر پارچە)", priceGlue: "چەسپ (بۆ هەر کیسک)", priceFormwork: "قاڵب (بۆ هەر م²)", step2Mix: "تایبەتمەندیێن تێکەلیێ", step2Material: "تایبەتمەندیێن ماددەیێ",step1General: "ڕێکخستنێن گشتی", step2Details: "هویرکاریێن ئەندامی", step1Excavation: "هویرکاریێن کۆلینێ", step2Haulage: "بارەهەلگر و ئاخ", selectDiameter: "تیرێ هەلبژێرە", truckLoads: "بارێن بارەهەلگری", truckCapacityLabel: "قەبارێ بارەهەلگری (م³)", menuLabel: "مێنو", menuTitle: "مێنو", menuClose: "گرتن", offlineReady: "ئامادەیە بێ ئینتەرنێت", advancedDirectM3: "ڕاستەوخۆ م³", hintAdvancedVolume: "پیڤانێن دیواری دەرباز بکە و قەبارێ گشتی یا دیواری ڕاستەوخۆ بنڤیسە — تنێ ئەگەر تو دزانی.", soilTypeLabel: "جۆرێ ئاخێ", soilCustom: "ڕێژەیا تایبەت %", soilSandy: "ئاخا خیزاوی · +12%", soilCommon: "ئاخا ئاسایی / حەسو · +20%", soilClay: "ئاخا تەقن (گڵا چڕ) · +30%", soilRock: "بەردێ تەقاندی · +50%", downloadPdf: "داگرتنا PDF", hintCalcModeConcrete: "پیڤانێن ئەندامی بکاربهێنە، یان ب قەبارێ گشتی بگوهۆڕە ئەگەر تو دزانی.", customRatioPlaceholder: "ڕێژەیا تایبەت: چیمەنتۆ:خیز:حەسو", customLenPlaceholder: "درێژی (سم)", customThickPlaceholder: "ستووری (سم)", customHeightPlaceholder: "بلندی (سم)", swellPlaceholder: "خیز ~12، حەسو ~20، گڵ ~30، بەرد ~50", swellPlaceholderBackfill: "خیز ~10، ژێربنە ~15، ئاخ ~20", earthworkModeLabel: "مۆدێ کارێ ئەردی", homeScreenLabel: "هەژمارکەرەکی هەلبژێرە", errWastage: "ڕێژەیا بەفیڕۆچوونێ پێدڤیە دناڤبەرا 0 و 50 دا بیت.",errTotalVolumeSingle: "هیڤییە قەبارەکێ گشتیێ دروست و پۆزەتیڤ بۆ تاکە ئەندامەکێ بنڤیسە.", errNumElements: "ژمارا ئەندامان پێدڤیە ژمارەیەکا دروست و پۆزەتیڤ (زێدەتر ژ سفرێ) بیت.", errDimensions: "هیڤییە پیڤانێن دروست بنڤیسە.", errBlockDims: "پشتڕاستبە کو هەمی پیڤانێن بلۆکی ژمارەیێن دروست و پۆزەتیڤن.", errTotalVolume: "هیڤییە قەبارەکێ گشتیێ دروست و پۆزەتیڤ بنڤیسە.", errDimsWallWidth: "هیڤییە پیڤانێن دروست و ستووریا دیواری بنڤیسە.", errOpeningExceeds: "چ ڤالاهیەک نابیت ژ دیواری مەزنتر بیت و قەبارێ گشتیێ ڤالاهیان نابیت ژ قەبارێ دیواری پتر بیت.", errBrickDims: "پشتڕاستبە کو هەمی پیڤانێن خشتی ژمارەیێن دروست و پۆزەتیڤن.", errSelectElement: "هیڤییە دەستپێکێ ئەندامەکی هەلبژێرە.", errLapSplice: "هیڤییە بهایێن دروست و پۆزەتیڤ (زێدەتر ژ سفرێ) بۆ ڕێکخستنێن لێکدانێ بنڤیسە.", errSpacingInputs: "هیڤییە هەمی خانەیێن ناڤبەران ب ژمارەیێن دروست تژی بکە.", errNumberInputs: "هیڤییە هەمی خانەیێن ژماران ب ژمارەیێن دروست تژی بکە.", errMainBars: "هیڤییە درێژی و ژمارا شیشان و تیرێ دروست بۆ شیشێن سەرەکی بنڤیسە.", errStirrups: "هیڤییە هەمی خانەیێن ئێترییان ب ژمارەیێن دروست تژی بکە.", errRequiredFields: "هیڤییە هەمی خانەیێن پێدڤی ب ژمارەیێن دروست تژی بکە.", errEarthworkDims: "هیڤییە پیڤانێن دروست و ژمارەیەکا دروست یا ئەندامان بنڤیسە.", errEarthworkTruck: "هیڤییە ئەوا ئێک بارەهەلگر دگریت ب م³ بنڤیسە (ژمارەیەکا پۆزەتیڤ).", errSwellRange: "ڕێژەیا ئاوسانا ئاخێ پێدڤیە دناڤبەرا 0 و 100 دا بیت.", errShrinkRange: "ڕێژەیا کەمبوونا کۆمپاکتکرنێ پێدڤیە دناڤبەرا 0 و 50 دا بیت.", errWallNarrowerBlock: "ستووریا دیواری ژ ستووریا بلۆکێ تەنگترە — بلۆکەکێ تەنگتر یان دیوارەکێ پانتر هەلبژێرە.", errWallNarrowerBrick: "ستووریا دیواری ژ ستووریا خشتێ تەنگترە — خشتەکێ تەنگتر یان دیوارەکێ پانتر هەلبژێرە.", dimPlaceholderL: "د", dimPlaceholderW: "پ", dimPlaceholderH: "ب", dimPlaceholderTD: "س/ق"
                },
                ks: {
                    introGuide: "ڕێنمایی بەخێربێیت",
                    cementBagSize:'قەبارەی کیسەی چیمەنتۆ', bag25:'25 کگم', bag40:'40 کگم', bag50:'50 کگم', slabSupport:'پشتگیری تەختە', groundSupported:'تەختەی پشتبەستوو بە زەوی (بێ قاڵبی ژێرەوە)', suspendedSlab:'تەختەی هەڵواسراو (لەگەڵ قاڵبی ژێرەوە)',
                    resetFormLabel: "ڕیسێتکردنی فۆرم", themeToggleLabel: "دۆخی تاریک", closeLabel: "داخستن", languageLabel: "زمان", swellFactorLabel: "ڕێژەی ئاوسانی خاک (%)", looseVolume: "قەبارەی خاکی شل (بۆ گواستنەوە)", soffitFormwork: "قاڵبی ژێرەوەی سەقف (تەنها بۆ سەقفی هەڵواسراو)", appTitle: "خەمڵێنەری کەرەستەی بیناسازی",workspaceSettings: "ڕێکخستنەکانی پڕۆژە", workspaceHistory: "ژمێرکردنەکانی دوایی", mobileGuide: "فۆرمەکە پڕ بکەوە، پاشان لەسەر «ژمێر بکە» لە خوارەوە کلیک بکە.", globalSettings: "ڕێکخستنە گشتییەکان", calcHistory: "مێژووی ژمێرکردنەکان", noHistory: "هیچ مێژوویەکی ژمێرکردن نییە",
                    wastageLabel: "ڕێژەی گشتیی زەواڵ (%)", currencySymbol: "دراو", customCurrencyLabel: "دراوی تایبەت",saveBtn: "پاشەکەوت",appDesigner: "دیزاین لەلایەن ئەندازیار ڕێزان ساڵح نووری",
                    stepOf: "هەنگاو", nextStep: "دواتر", reviewStep: "پێداچوونەوە و ژمێرکردن",homeBack: "هەموو ئامرازەکان", homeTip: "ئەنجامەکان تەنها خەمڵاندنن. پێش دەستپێکردن ڕێژەی زەواڵ و نرخە ناوخۆییەکان لە ڕێکخستنەکانی پڕۆژە دیاری بکە.", homeConcreteDesc: "تەختە، بناغە، جسر و ستوون", homeBlocksDesc: "دیواری بلۆکی چیمەنتۆ بە ڕووبەر یان قەبارە", homeBricksDesc: "دیواری خشت لەگەڵ مۆرتەر و کراوەکان", homeSteelDesc: "کێشی شیش، درێژی و ژمارەی شیشەکان بەپێی ئەندام", homeEarthworkDesc: "هەڵکەندن، پڕکردنەوە و بارەکانی بارهەڵگر",tabConcrete: "کۆنکریت", tabBlocks: "بلۆک", tabBricks: "خشت", tabSteel: "شیش", tabEarthwork: "کاری زەوی", errorTitle: "هەڵە:", calculateBtn: "ژمێر بکە", resetBtn: "ڕیسێت", deductOpenings: "بەڕێوەبردنی کراوەکان",concreteTitle: "ژمێرکەری کۆنکریت", appType: "جۆری ئەندامی کۆنکریتی", mixRatio: "چیمەنتۆ : خۆڵ : چەو، بەپێی قەبارە", slabOption: "تەختە / بناغە", columnOption: "ستوون", beamOption: "جسر", dryVolumeFactor: "فاکتەری قەبارەی وشک", advancedSettings: "ڕێکخستنە پێشکەوتووەکان", partialSubtotal: "کۆی بەشەکی (ناتەواو)", byAreaToggle: "بەپێی ڕووبەر (م²)", wallAreaGross: "ڕووبەری گشتی دیوار (م²)", step1WallArea: "ڕووبەری دیوار", columnShape: "شێوەی ستوون", rectColumn: "چوارگۆشە", circColumn: "بازنەیی", columnDiameter: "تیرەی ستوونەکە (م)", truckCapacity: "قەبارەی تراکی کۆنکریت (م³)", readyMixTrucks: "تراکەکانی کۆنکریت", priceReadyMix: "کۆنکریتی ئامادە (بۆ هەر م³)", readyMixOrdered: "کۆنکریتی ئامادە (داواکراو)", copiedToast: "کۆپی کرا", naLabel: "نییە", costScopeNoteReady: "سنووری تێچوون: کۆی پیشاندراو تەنها نرخی نووسراوی کۆنکریتی ئامادە و قاڵبە. نرخی تەواوی بیناسازی نییە.", resetSummaryPrices: "ڕێکخستنەوەی نرخە هەڵگیراوەکانی پوختە", contactMenuHeading: "ئینستاگرام / سۆشیاڵ", introSkip: "تێپەڕاندن", glueRecommendNote: "بلۆکی AAC و تەرمەستۆن بە چەسپی تەنک دادەنرێن — جۆری هێل بکە «چەسپی تەنک» نەک مۆرتەری چیمەنتۆ.", kgUnit: "کگم", bagPriceWarn: "نرخی چیمەنتۆ بۆ قەبارەی پێشووی کیسەکە داخڵکراوە و وەک خۆی دەمێنێتەوە — نرخەکان ناگۆڕدرێن. هەر بیگۆڕین؟", dimPlaceholderSpan: "سپان", readyMixRoundNote: "بۆ م³ی تەواو خڕکراوەتەوە", barTooLongWarn: "شیشێک لە یەک شیشی ستانداردی {n} م درێژترە", cementDensity: "چڕی سستی چیمەنتۆ (کگم/م³)", mortarMixRatio: "ڕێژەی تێکەڵەی مۆرتەر (چیمەنتۆ:خۆڵ)", length: "درێژی (م)", width: "پانی (م)", thickness: "ئەستووری / قووڵی (م)", height: "بەرزی / قووڵی (م)",numberOfElements: "ژمارەی ئەندامەکان (هەمان قەبارە)",
                    blocksTitle: "ژمێرکەری بلۆکی چیمەنتۆ", calcMode: "ژمێرکردن بەپێی", byDimensions: "بەپێی پێوانەکانی ئەندام", blockType: "جۆری بلۆک", wallWidth: "ئەستووری دیوار (م)", modeDimensions: "پێوانە", dimPlaceholderT: "ئ", jointNone: "بێ مۆرتەر (وشک)", openingsThicknessHintBrick: "لە دۆخی ڕاستەوخۆ م³: کراوەکان بەم ئەستوورییە کەم دەکرێنەوە. بۆش = پانی یەک خشت.", currencySwitchWarn: "نرخە داخڵکراوەکان ژمارەکانیان لە دراوە نوێکەدا دەمێنێتەوە — ناگۆڕدرێن. هەر بیگۆڕین؟", concreteCustomRatio: "ڕێژەی تایبەت", concreteDeliveryLabel: "گەیاندنی کۆنکریت", concreteSiteMix: "تێکەڵکردن لە شوێنی کار (چیمەنتۆ، خۆڵ، چەو)", concreteReadyMix: "کۆنکریتی ئامادە (تراک)", includeLapSplice: "دانانی تێهەڵکێشی شیشەکان لە ژماردندا", shareExportBtn: "هاوبەشکردن / هەناردەکردن", shareExportTitle: "ئەم ئەنجامە هاوبەش بکە یان هەناردە بکە", wallLength: "درێژی دیوار (م)", wallHeight: "بەرزی دیوار (م)", solidBlock20: "تۆکمە (40×20×20 سم)", solidBlock15: "تۆکمە (40×20×15 سم)", hollowBlock: "بۆش (40×20×20 سم)", lightweightBlock: "کێش سووک (60×20×10 سم)",bricksTitle: "ژمێرکەری خشت", brickType: "جۆری خشت", standardBrick: "ستاندارد (215×102.5×65 مم)", engineeringBrick: "ئەندازیاری (215×102.5×73 مم)", romanBrick: "ڕۆمانی (290×90×40 مم)", hollowBrick: "خشتی بۆش (30×12×12 سم)", localBrick: "خشتی عێراقی IQS 25 (24×11.5×7.5 سم)", mortarThickness: "ئەستووری مۆرتەر (سم)",steelTitle: "ژمێرکەری شیش", diameter: "تیرە (مم)", numberOfBars: "ژمارەی شیشەکان",barsLabel: "شیشەکان", memberQuantity: "ژمارەی ئەندامەکان (هەمان قەبارە)", lapSplicesAdvanced: "تێهەڵکێشی شیشەکان (بۆ شیشە درێژەکان)", perMember: "بۆ هەر ئەندامێک", helpBtn: "یارمەتی", presetBtn: "بەها ئاساییەکان پڕبکەرەوە", presetFilled: "✓ پڕکرایەوە!", stepperDecrease: "کەمکردنەوە", stepperIncrease: "زیادکردن", calculatorsNav: "ژمێرکەرەکان", sanityIntro: "ئەم بەهایانە بپشکنە:", sanityUnusual: "ئاسایی نییە — تکایە بپشکنە", hintSpacing: "دووری نێوان دوو شیش — لە ناوەندی یەکێکەوە بۆ ناوەندی ئەوی تر.", hintDiameter: "ئەستووری یەک شیشە.", hintCalcMode: "بەپێی مەودا ژمارەی شیشەکان لە دوورییەوە دێت. بەپێی ژمارە: ژمارەی تۆ دەنووسیت.", hintCover: "کۆنکریت نێوان شیش و ڕووی دەرەوەوە — شیشەکە دەپارێزێت. 20–50 مم ئاساییە بەپێی ئەندامەکە.", hintStirrupSpacing: "دووری نێوان دوو ئەتاری.", hintStirrupDiameter: "ئەستووری ئەتارییەکە. Ø8 ئاساییە.", hintBarLength: "درێژی یەک شیش وەک لە دووکان دەفرۆشرێت — زۆرجار 12 م. بۆ ژمارەی شیشەکانی کڕین.", hintLapFactor: "شیشە درێژەکان لەگەڵ یەکتر تێهەڵکێش دەکرێن. 50d واتە تێهەڵکێش = 50 × تیرەی شیش.", hintMemberQty: "ژمارەی ئەندامەکانی هەمان جۆر — وەک 5 بناغەی وەک یەک.",hintTruck: "ئەوەی یەک بارهەڵگر دەگرێت بە م³.", hintSwell: "خاکی هەڵکەندراو گەورەتر دەبێت. 20% بنەڕەتییە لێرە؛ 25–30%یش ئاساییە.", hintMortar: "ئەستووری هێلی مۆرتەر نێوان بلۆک/خشتەکان.", hintDryFactor: "مۆرتەری وشک کەم دەبێت کاتێک ئاو زیاد دەکرێت. 1.33 ئاساییە.", hintMixRatio: "چەند خۆڵ لەگەڵ هەر بەشێکی چیمەنتۆ دەچێت. 1:3 تا 1:6 بۆ مۆرتەر ئاساییە.", hintCementDensity: "کێشی م³ چیمەنتۆی سست. 1440 کگم/م³ ئاساییە.", hintNumberOfBars: "ژمارەی شیشە بڕدراوەکان لەم ئاڕاستەیەدا.", intro1Title: "پێوانە بکە", intro1Body: "ئەوەی دەتەوێت بیناسازی بکەیت پێوانە بکە — درێژی، پانی و بەرزی، بە مەتر.", intro2Title: "بنووسە", intro2Body: "ماددەکە هەڵبژێرە و ژمارەکانت بنووسە. دوودڵیت؟ ؟ دابگرە.", intro3Title: "کڕین", intro3Body: "«ژمێر بکە» دابگرە. ژمارە گەورەکە ئەوەی پێویستە؛ «لیستی کڕین» لیستی کڕینەکەتە. پاشەکەوتی بکە، چاپی بکە یان هاوبەشی بکە.", introNext: "دواتر", introStart: "دەستپێبکە", barSchedule: "لیستی شیشەکان و بڕینەکان", schedMark: "نیشانە", schedDia: "تیرە", schedShape: "شێوە", schedBars: "ژمارەی شیشەکان", schedCutLen: "درێژی بڕین (م)", schedTotalLen: "درێژی گشتی (م)", schedWeight: "کێشی ساف (کگم)", shapeStraight: "ڕاست", shapeRing: "ئەتاری داخراو", shrinkWord: "کەمبوون", soilExport: "خاکی زیادە بۆ دەرکردن", soilImport: "ماددەی پڕکردنەوە بۆ هێنان", schedNote: "لیستی بڕینە بۆ یەک ئەندام ({n} ئەندام لە کۆدا) — درێژی ساف پێش زەواڵ. لیستی داواکردن زەواڵی تێدایە.", lapScheduleNote: "درێژیی بڕین تێهەڵکێش لەخۆناگرێت؛ کۆی گشتی درێژیی تێهەڵکێشە زیادکراوەکان لەخۆدەگرێت.",        orderBarsNote: "دووکانەکان شیشەکان بە شیشە بازرگانییەکان دەفرۆشن — ژمارەکانی سەرەوە ئەو شیشانەن کە دەبێت بیانکڕیت.", hintGlue: "چەسپی چینی تەنک بۆ بلۆکی تەرمەستۆن و AAC، بە ئەستووری 2–3 مم. نزیکەی 4 کگم بۆ هەر م² لە دیوار.",glueJointLabel: "جۆری هێل", glueMortar: "مۆرتەری چیمەنتۆ (ئاسایی)", glueThinBed: "چەسپی چینی تەنک", glueRate: "چەسپ بۆ هەر م² لە دیوار (کگم)", glueBag: "قەبارەی کیسەی چەسپ (کگم)", glueCost: "نرخی هەر کیسەی چەسپ", glueAdhesive: "چەسپ (ماددەی چەسپاندن)", thermoBlock20: "بلۆکی تەرمەستۆنی بۆش (60×20×20 سم)", thermoBlock15: "بلۆکی تەرمەستۆنی بۆش (60×20×15 سم)", aacBlock20: "بلۆکی ئۆتۆکلاڤ AAC (60×20×20 سم)", aacBlock15: "بلۆکی ئۆتۆکلاڤ AAC (60×20×15 سم)", gradeOptC15: "C15 · صبة نظافة (1:3:6)", gradeOptC20: "C20 · کۆنکریتی ئاسایی (1:2:4)", gradeOptC25: "C25–C30 · تێکەڵەی پێکهاتەیی (1:1.5:3)", gradeNoteC15: "تێکەڵەی لاواز بۆ صبة نظافة و پڕکردنەوە — بۆ کاری هەڵگر نییە.", gradeNoteC20: "کۆنکریتی ئاسایی بۆ بناغە و دیوار و تەختە. نزیکەی 300–350 کگم چیمەنتۆ بۆ هەر م³.", gradeNoteC25: "بەهێزی بەرز بۆ ستوون و جسر و تەختە. نزیکەی 375–400 کگم چیمەنتۆ بۆ هەر م³.",quoteBtn: "پوختە", quoteTitle: "پوختەی ماددە", quoteDateLabel: "بەروار", quoteProject: "ناوی پڕۆژە", quoteClient: "ناوی کڕیار", quoteContractor: "ناوی بەڵێندەر / ئەندازیار", quoteContact: "پەیوەندی", contactInstagramLabel: "ناوی ئینستاگرام", contactInstagramPlaceholder: "@your.name", contactInstagramOpen: "کردنەوەی ئینستاگرام", contactInstagramHint: "ئەم ناوە لە خوارەوەی ئەو بەڵگانەی هاوبەشی دەکەیت دەنووسرێت (پوختە، PDF، واتساب).", quoteNotesLabel: "تێبینی", quoteItemCol: "دانە", quoteQtyCol: "بڕ", quotePriceCol: "نرخی یەکە", quoteAmountCol: "بڕی پارە", quoteTotalLabel: "کۆی گشتی", quoteSignContractor: "واژووی بەڵێندەر", quoteSignClient: "واژووی کڕیار", quoteCloseBtn: "داخستن", quotePriceHint: "نرخی یەکەی ڕێککەوتوو بنووسە بۆ هەر دانەیەک — بڕەکان و کۆی گشتی بە شێوەی خۆکار پڕ دەبنەوە.", quoteNoItems: "سەرەتا ژمێر بکە، پاشان پوختەکە بکەرەوە.", quoteWhatsappBtn: "ناردن بە واتساب", quoteWhatsappDone: "پەیامەکە کۆپی کرا ✓", quotePrintBtn: "چاپ", valueCol: "بها", generatedByLine: "دروستکراوە لەلایەن {app} · {date}", bagsWord: "کیسە", piecesWord: "دانە", pcUnitOne: "دانە", bagUnitOne: "کیسە", barUnitOne: "شیش", glueJointNote: "هێلی چەسپ: 3 مم (تەنک)", trailWallLeaves: "چینەکان لە دیواردا", wallGapNote: "{v} سم لە ئەستووریی دیوارەکە بە قەبارەی هەڵبژێردراو نەگیراوەتەوە — پێوانەکان بپشکنە (لە بڕەکانی ماددەدا نییە).", exportTitle: "هەناردەکردن", exportOpenBtn: "هاوبەشکردن / هەناردەکردن", exportWhatLabel: "چی هەناردە بکەم", exportHowLabel: "چۆنیەتی ناردن", docCalc: "ئەم ژمێرکردنە", docList: "لیستی کڕین", docSummary: "پوختە (بە نرخ)", docProject: "پڕۆژە بە تەواوی", typeSave: "پاشەکەوتکردن لە مێژوو", typePdf: "PDF", typeCsv: "CSV", typePrint: "چاپکردن", typeWhats: "واتساب", typeCopy: "کۆپی",
                    earthworkTitle: "ژمێرکەری کاری زەوی", resultEarthwork: "ئەنجامی خەمڵاندنی کاری زەوی", excavationVolume: "کۆی گشتی قەبارەی هەڵکەندن", numberOfWalls: "ژمارەی ئەندامەکان (هەمان قەبارە)",
                    resultConcrete: "ئەنجامی خەمڵاندنی کۆنکریت", totalVolume: "کۆی گشتی قەبارە", cementBags: "کیسەکانی چیمەنتۆ", sand: "خۆڵ", aggregate: "چەو", cementCost: "تێچووی چیمەنتۆ", sandCost: "تێچووی خۆڵ", aggregateCost: "تێچووی چەو", totalCost: "کۆی گشتی (خەمڵێنراو)", formworkArea: "ڕووبەری قاڵب", formworkCostBreakdown: "تێچووی قاڵب", slabFormwork: "قاڵبی لێواری تەختە", columnFormwork: "قاڵبی لایەکانی ستوون", beamFormwork: "قاڵبی لایەکان و بنی جسر",
                    resultBlocks: "ئەنجامی خەمڵاندنی بلۆک", totalBlocks: "بلۆکی پێویست", blockCost: "تێچووی بلۆک",resultBricks: "ئەنجامی خەمڵاندنی خشت", totalBricks: "خشتی پێویست", brickCost: "تێچووی خشت", resultSteel: "ئەنجامی خەمڵاندنی شیش", totalWeight: "کێشی گشتی", clearHistory: "سڕینەوەی مێژوو", csvBtn: "CSV", pdfBtn: "PDF", withWastage: "بە زەواڵ",netWord: "ساف", wasteWord: "زەواڵ", orderedWord: "داواکراو", pcsPerM2: "دانە/م²", formworkWord: "قاڵب", trailInputs: "تێخستنەکان", trailElements: "ئەندام", trailTotalVolumeWord: "قەبارەی گشتی", trailWetVolume: "قەبارەی تەڕ", trailDryVolume: "قەبارەی وشک", trailDryFactorNote: "فاکتەری قەبارەی وشک", trailCementBeforeWaste: "چیمەنتۆی پێویست پێش زەواڵ", trailCementWasteAllowance: "زیادەی زەواڵی چیمەنتۆ", trailOrderQuantity: "بڕی داواکراو", trailBagsOrdered: "{n} × {kg} کگم کیسە = {w} کگم داواکراو", trailMaterialLine: "{name}: {a} {u} پێش زەواڵ + {b} {u} زیادە = {c} {u} داواکراو", trailPrice: "نرخ", trailBeforeWaste: "پێش زەواڵ", trailNetToBatch: "{a} م³ ساف → {b} م³ بۆ تێکەڵکردن (زەواڵ {c} م³)", trailCementOrdered: "{a} کگم پێویست → {b} × {kg} کگم = {c} کگم داواکراو (زیادە {d} کگم لە خڕکردنەوەی کیسە تەواوەکان)", trailWaterPerKg: "≈{v} لتر ({r} لتر بۆ هەر کگم چیمەنتۆ)", trailModeWord: "دۆخ", trailGrossVolume: "قەبارەی سەرجەم", trailSwell: "ئاوسان", trailTruckCapacity: "قەبارەی بارهەڵگر", trailEarthNote: "تەنها خەمڵاندنی لاکێشەییە؛ لێژاییەکان، شوێنی کار، پڕکردنەوە، کۆمپاکتکردن و سنوورەکانی بار هەژمار نەکراون.", trailEarthNoteBackfill: "تەنها خەمڵاندنی لاکێشەییە؛ لێژاییەکان، شوێنی کار و سنوورەکانی بار هەژمار نەکراون.", mixModeNominal: "ڕێژەی ناویی", mixBasisLabel: "بنەمای تێکەڵەی کۆنکریت", mixModeCustom: "ڕێژەی ناویی تایبەت", customProduct: "کەرەستەی تایبەتی شوێنی کار", installApp: "ئەپ دامەزرێنە", calculationDetails: "وردەکارییەکانی ژمێرکردن", backStep: "گەڕانەوە", numWindows: "ژمارەی پەنجەرەکان", numDoors: "ژمارەی دەرگاکان", totalOpeningVolume: "کۆی گشتی قەبارەی کراوەکان", totalWallVolume: "کۆی گشتی قەبارەی دیوار", byTotalVolume: "بەپێی کۆی گشتی قەبارە", totalWallVolumeInput: "کۆی گشتی قەبارەی دیوار (م³)", totalVolumeInput: "کۆی گشتی قەبارەی کۆنکریت (م³)",includeMortar: "بەکارهێنانی ئەستووری مۆرتەر لە ژمێرکردندا", includeMortarBricks: "بەکارهێنانی ئەستووری مۆرتەر لە ژمێرکردندا", mortarVolume: "قەبارەی مۆرتەر",cementWeight: "کێشی چیمەنتۆ (لەگەڵ زەواڵ)",selectElement: "جۆری ئەندام", selectOption: "ئەندامێک هەڵبژێرە…", footing: "بناغە", slab: "تەختە", beam: "جسر", column: "ستوون", footingLength: "درێژی بناغە (م)", footingWidth: "پانی بناغە (م)", slabLength: "درێژی تەختە (م)", slabWidth: "پانی تەختە (م)", slabLayers: "چینەکانی شیش", spacing: "مەودا (مم)", beamLength: "درێژی جسر (م)", columnHeight: "بەرزی ستوون (م)", totalLength: "کۆی گشتی درێژی شیش",lengthwiseBars: "شیشەکان بە درێژایی", widthwiseBars: "شیشەکان بە پانایی", sameBarsBoth: "هەمان شیشەکان بۆ هەردوو ئاراستە", bySpacing: "بەپێی مەودا", byNumberOfBars: "بەپێی ژمارەی شیشەکان", includeStirrups: "ئەتاریش هەژمار بکرێت", mainBars: "شیشە سەرەکییەکان", beamWidthDim: "پانی جسر (مم)", beamDepthDim: "قووڵی جسر (مم)", concreteCover: "بەرگی کۆنکریتی (مم)", stirrupSpacing: "مەودای ئەتاری (مم)", stirrupDiameter: "تیرەی ئەتاری (مم)", columnWidthDim: "پانی ستوون (مم)", columnDepthDim: "قووڵی ستوون (مم)", mainBarDetails: "وردەکاری شیشە سەرەکییەکان", stirrupDetails: "وردەکاری ئەتارییەکان", summary: "پوختە",standardBarLength: "درێژی شیشی دووکان (م)", lapSpliceFactor: "فاکتەری تێهەڵکێش (بۆ نموونە، 50d)", totalLapLengthAdded: "کۆی گشتی درێژی زیادکراوی تێهەڵکێش", totalNumberOfSplices: "کۆی گشتی ژمارەی تێهەڵکێشەکان",
sessionResults: "ئەنجامەکانی ئەم دانیشتنە", clearTable: "سڕینەوەی خشتە", confirmClearTable: "هەموو ڕیزەکانی ئەم خشتەیە بسڕدرێنەوە؟", confirmReset: "هەموو خانەکانی ئەم ئامرازە ڕیسێت بکرێنەوە؟", grandTotalBtn: "کۆی گشتیی پڕۆژە", grandTotalTitle: "لیستی کڕینی یەکگرتوو", grandTotalHint: "چیمەنتۆ، خۆڵ، چەو، شیش، بلۆک، خشت، چەسپ، قاڵب و کاری زەوی لە هەموو ئامرازەکان لەم دانیشتنەدا کۆدەکاتەوە.", grandTotalEmpty: "هیچ ژمێرکردنێک لەم دانیشتنەدا نییە — سەرەتا لە هەر ئامرازێکدا ژمێر بکە.", gtPerDiameter: "شیش بەپێی تیرە", gtSourceNote: "لە خشتەکانی دانیشتنی ئێستای هەر پێنج ئامرازەکەوە کۆکراوەتەوە.", shareBtn: "هاوبەشکردن / کۆپی", newProjectTitle: "پڕۆژەیەکی نوێ", newProjectHint: "هەموو ڕیزەکانی پێنج خشتەی دانیشتنەکە، کارتی ئەنجامەکان، خانەکانی فۆرم، مێژووی هەژمارکردنە هەڵگیراوەکان و وردەکاری پوختەکە دەسڕێتەوە تاکوو کاری داهاتوو پاک دەستپێبکات.",  confirmNewProject: "هەموو ڕیزەکانی دانیشتنەکە، کارتی ئەنجامەکان، خانەکانی فۆرم، مێژووی هەژمارکردنە هەڵگیراوەکان و وردەکاری پوختە بسڕدرێنەوە و پرۆژەیەکی نوێ دەستپێبکات؟", updateToast: "وەشانێکی نوێ ئامادەیە", updateReload: "نوێکردنەوە", excavationMode: "هەڵکەندن (ئاوسان)", backfillMode: "پڕکردنەوە (کۆمپاکتکردن)", compactionFactorLabel: "ڕێژەی کەمبوونی کۆمپاکتکردن (%)", compactedVolume: "قەبارەی کۆمپاکتکراوی پێویست", looseOrder: "ماددەی شلی پێویست بۆ کڕین", hintCompaction: "چەند خاکی شل کەمدەبێت لە کاتی کۆمپاکتکردندا. 10–20% ئاساییە.",tableHeaderDims: "پێوانەکان", tableHeaderCement: "چیمەنتۆ", tableHeaderSand: "خۆڵ", tableHeaderAggregate: "چەو", tableHeaderCost: "تێچوو", tableHeaderBlocks: "بلۆک", tableHeaderBricks: "خشت", tableHeaderElement: "ئەندام", tableHeaderWeight: "کێش", tableHeaderQty: "بڕ", tableHeaderVolume: "قەبارە", tableHeaderVolumeDim: "قەبارە / پێوانەکان", tableHeaderTotalVolume: "کۆی گشتی قەبارە", cumulativeTotal: "کۆی گشتی کۆکراوە", saveToHistoryTitle: "پاشەکەوتکردن لە مێژوودا", exportCsvTitle: "هەناردەکردن بۆ CSV", exportPdfTitle: "هەناردەکردن بۆ PDF",loadTitle: "بارکردن", deleteTitle: "سڕینەوە", swipeHint: "خشتەکە ڕابکێشە بۆ بینینی زیاتر", step1Dimensions: "پێوانەکان و بڕ", step1WallDims: "پێوانەکانی دیوار", step1WallVolume: "قەبارەی دیوار", pricesTitle: "نرخی ماددە ناوخۆییەکان", pricesHint: "لێرە نرخەکانت بنووسە — هەموو ژمێرکەرەکان خانەکانی نرخ بە هەمان نرخ بە شێوەی خۆکار پڕ دەکەنەوە.", priceCementBag: "چیمەنتۆ (بۆ هەر کیسە)", priceSand: "خۆڵ (بۆ هەر م³)", priceAggregate: "چەو (بۆ هەر م³)", priceRebar: "شیش (بۆ هەر کگم)", priceBlock: "بلۆک (بۆ هەر پارچە)", priceBrick: "خشت (بۆ هەر پارچە)", priceGlue: "چەسپ (بۆ هەر کیسە)", priceFormwork: "قاڵب (بۆ هەر م²)", step2Mix: "تایبەتمەندییەکانی تێکەڵە", step2Material: "تایبەتمەندییەکانی ماددە",step1General: "ڕێکخستنە گشتییەکان", step2Details: "وردەکارییەکانی ئەندام", step1Excavation: "وردەکارییەکانی هەڵکەندن", step2Haulage: "بارهەڵگر و خاک", selectDiameter: "تیرە هەڵبژێرە", truckLoads: "بارەکانی بارهەڵگر", truckCapacityLabel: "قەبارەی بارهەڵگر (م³)", menuLabel: "مێنو", menuTitle: "مێنو", menuClose: "داخستن", offlineReady: "ئامادەیە بۆ کارکردن لە دەرەوەی ئینتەرنێت", advancedDirectM3: "ڕاستەوخۆ م³", hintAdvancedVolume: "پێوانەکانی دیوار تێپەڕێنە و کۆی گشتی بڕی دیوار ڕاستەوخۆ بنووسە — تەنها ئەگەر پێشتر دەیزانیت.", soilTypeLabel: "جۆری خاک", soilCustom: "ڕێژەی دڵخواز %", soilSandy: "خاکی لمی · +12%", soilCommon: "خاکی ئاسایی / چەو · +20%", soilClay: "گڵی چڕ · +30%", soilRock: "بەردی تەقێنراو · +50%", downloadPdf: "داگرتنی PDF", hintCalcModeConcrete: "پێوانەکانی ئەندامەکە بەکاربهێنە، یان بگۆڕە بۆ کۆی گشتی قەبارە ئەگەر پێشتر دەیزانیت.", customRatioPlaceholder: "ڕێژەی دڵخواز: چیمەنتۆ:خۆڵ:چەو", customLenPlaceholder: "درێژی (سم)", customThickPlaceholder: "ئەستووری (سم)", customHeightPlaceholder: "بەرزی (سم)", swellPlaceholder: "لم ~12، چەو ~20، گڵ ~30، بەرد ~50", swellPlaceholderBackfill: "لم ~10، ژێربنە ~15، خاک ~20", earthworkModeLabel: "دۆخی کاری زەوی", homeScreenLabel: "ژمێرکەرێک هەڵبژێرە", errWastage: "ڕێژەی زەواڵ دەبێت لە نێوان 0 و 50 بێت.",errTotalVolumeSingle: "تکایە قەبارەیەکی گشتیی دروست و پۆزەتیڤ بۆ تاکە ئەندامێک بنووسە.", errNumElements: "ژمارەی ئەندامەکان دەبێت ژمارەیەکی پۆزەتیڤ بێت.", errDimensions: "تکایە پێوانەی دروست بنووسە.", errBlockDims: "دڵنیابە لەوەی هەموو پێوانەکانی بلۆک ژمارەی دروست و پۆزەتیڤن.", errTotalVolume: "تکایە قەبارەیەکی گشتیی دروست و پۆزەتیڤ بنووسە.", errDimsWallWidth: "تکایە پێوانەی دروست و ئەستووری دیوار بنووسە.", errOpeningExceeds: "هیچ کراوەیەک نابێت لە دیوار گەورەتر بێت و قەبارەی گشتیی کراوەکان نابێت لە قەبارەی گشتیی دیوار زیاتر بێت.", errBrickDims: "دڵنیابە لەوەی هەموو پێوانەکانی خشت ژمارەی دروست و پۆزەتیڤن.", errSelectElement: "تکایە سەرەتا ئەندامێکی پێکهاتەیی هەڵبژێرە.", errLapSplice: "تکایە نرخی دروست و پۆزەتیڤ بۆ ڕێکخستنەکانی تێهەڵکێش بنووسە.", errSpacingInputs: "تکایە هەموو خانەکانی مەودا بە ژمارەی دروست پڕبکەرەوە.", errNumberInputs: "تکایە هەموو خانەکانی ژمارە بە ژمارەی دروست پڕبکەرەوە.", errMainBars: "تکایە درێژی و ژمارەی شیش و تیرەی دروست بۆ شیشە سەرەکییەکان بنووسە.", errStirrups: "تکایە هەموو خانەکانی ئەتاری بە ژمارەی دروست پڕبکەرەوە.", errRequiredFields: "تکایە هەموو خانە پێویستەکان بە ژمارەی دروست پڕبکەرەوە.", errEarthworkDims: "تکایە پێوانەی دروست و ژمارەیەکی دروستی ئەندامەکان بنووسە.", errEarthworkTruck: "تکایە قەبارەی بارهەڵگرێک بە م³ بنووسە (ژمارەیەکی پۆزەتیڤ).", errSwellRange: "ڕێژەی ئاوسانی خاک دەبێت لە نێوان 0 و 100 بێت.", errShrinkRange: "ڕێژەی کەمبوونی کۆمپاکتکردن دەبێت لە نێوان 0 و 50 بێت.", errWallNarrowerBlock: "ئەستووریی دیوار لە ئەستووریی بلۆکی هەڵبژێردراو تەنگترە — بلۆکێکی تەنگتر یان دیوارێکی پانتر هەڵبژێرە.", errWallNarrowerBrick: "ئەستووریی دیوار لە ئەستووریی خشتی هەڵبژێردراو تەنگترە — خشتێکی تەنگتر یان دیوارێکی پانتر هەڵبژێرە.", dimPlaceholderL: "د", dimPlaceholderW: "پ", dimPlaceholderH: "ب", dimPlaceholderTD: "ئ/ق"
                },
                ar: {
                    introGuide: "دليل الترحيب",
                    cementBagSize:'وزن كيس الإسمنت', bag25:'25 كجم', bag40:'40 كجم', bag50:'50 كجم', slabSupport:'نوع إسناد البلاطة', groundSupported:'بلاطة على الأرض (بدون قالب سفلي)', suspendedSlab:'بلاطة معلقة (مع قالب سفلي)',
                    resetFormLabel: "إعادة تعيين النموذج", themeToggleLabel: "الوضع الداكن", closeLabel: "إغلاق", languageLabel: "اللغة", swellFactorLabel: "معامل انتفاخ التربة (%)", looseVolume: "الحجم المنفوش (للنقل)", soffitFormwork: "قالب السطح السفلي (للبلاطات المعلقة فقط)", appTitle: "مُقدّر المواد الإنشائية",workspaceSettings: "إعدادات المشروع", workspaceHistory: "الحسابات الأخيرة", mobileGuide: "املأ النموذج، ثم اضغط حساب في الأسفل.", globalSettings: "الإعدادات العامة", calcHistory: "سجل الحسابات", noHistory: "لا توجد حسابات سابقة بعد",
                    wastageLabel: "نسبة الهدر العامة للمواد (%)", currencySymbol: "العملة", customCurrencyLabel: "عملة مخصصة",saveBtn: "حفظ",appDesigner: "تصميم المهندس ريزان صالح نوري",
                    stepOf: "خطوة", nextStep: "التالي", reviewStep: "مراجعة وحساب",homeBack: "كل الأدوات", homeTip: "النتائج تقديرية. حدد نسبة الهدر والأسعار المحلية في إعدادات المشروع قبل البدء.", homeConcreteDesc: "البلاطات والأساسات والجسور والأعمدة", homeBlocksDesc: "جدران البلوك الإسمنتي بالمساحة أو الحجم", homeBricksDesc: "جدران الطابوق مع المونة والفتحات", homeSteelDesc: "أوزان حديد التسليح والأطوال وعدد الأسياخ حسب العنصر", homeEarthworkDesc: "الحفر والردم وحمولات الشاحنات",tabConcrete: "الخرسانة", tabBlocks: "البلوك", tabBricks: "الطابوق", tabSteel: "الحديد", tabEarthwork: "الحفر والردم", errorTitle: "خطأ:", calculateBtn: "احسب", resetBtn: "إعادة ضبط", deductOpenings: "إدارة الفتحات",concreteTitle: "حاسبة الخرسانة", appType: "نوع العنصر الخرساني", mixRatio: "إسمنت : رمل : حصى، حسب الحجم", slabOption: "بلاطة / أساس", columnOption: "عمود", beamOption: "جسر", dryVolumeFactor: "معامل الحجم الجاف", advancedSettings: "إعدادات متقدمة", partialSubtotal: "المجموع الفرعي (جزئي)", byAreaToggle: "حسب المساحة (م²)", wallAreaGross: "مساحة الجدار الإجمالية (م²)", step1WallArea: "مساحة الجدار", columnShape: "شكل العمود", rectColumn: "مستطيل", circColumn: "دائري", columnDiameter: "قطر العمود (م)", truckCapacity: "سعة خلاطة الخرسانة الجاهزة (م³)", readyMixTrucks: "خلاطات الخرسانة الجاهزة", priceReadyMix: "خرسانة جاهزة (لكل م³)", readyMixOrdered: "الخرسانة الجاهزة (المطلوبة)", copiedToast: "نُسخ إلى الحافظة", naLabel: "غير متاح", costScopeNoteReady: "نطاق التكلفة: يشمل الإجمالي المعروض فقط أسعار الخرسانة الجاهزة والقالب المدخلة. ليس تكلفة البناء الكاملة.", resetSummaryPrices: "إعادة تعيين أسعار الملخص المحفوظة", contactMenuHeading: "إنستغرام / تواصل اجتماعي", introSkip: "تخطي", glueRecommendNote: "تُلصق بلوكات AAC والثرمستون بغراء الطبقة الرقيقة — غيّر نوع الفاصل إلى «غراء الطبقة الرقيقة» بدل المونة الإسمنتية.", kgUnit: "كجم", bagPriceWarn: "أُدخل سعر الإسمنت لحجم الكيس السابق وسيبقى كما هو — لا يتم تحويل الأسعار. التبديل على أي حال؟", dimPlaceholderSpan: "ط", readyMixRoundNote: "مقرّبة لأعلى إلى م³ كامل", barTooLongWarn: "السيخ أطول من سيخ قياسي واحد بطول {n} م", cementDensity: "الكثافة الحجمية السائبة للإسمنت (كجم/م³)", mortarMixRatio: "نسبة خلط المونة (إسمنت:رمل)", length: "الطول (م)", width: "العرض (م)", thickness: "السماكة / العمق (م)", height: "الارتفاع / العمق (م)",numberOfElements: "عدد العناصر (نفس المقاس)",
                    blocksTitle: "حاسبة البلوك الإسمنتي", calcMode: "الحساب بواسطة", byDimensions: "باستخدام أبعاد العنصر", blockType: "نوع البلوك", wallWidth: "سماكة الجدار (م)", modeDimensions: "الأبعاد", dimPlaceholderT: "س", jointNone: "بدون مونة (وصلة جافة)", openingsThicknessHintBrick: "في وضع م³ المباشر: تُخصم الفتحات × هذه السماكة. فارغ = عرض طابوقة واحدة.", currencySwitchWarn: "الأسعار المدخلة تبقى أرقامها كما هي بالعملة الجديدة — لا يتم تحويلها. التبديل على أي حال؟", concreteCustomRatio: "نسبة مخصصة", concreteDeliveryLabel: "توريد الخرسانة", concreteSiteMix: "خلط في الموقع (أكياس وحصى)", concreteReadyMix: "خرسانة جاهزة (شاحنة)", includeLapSplice: "تضمين وصلات التراكب في الحساب", shareExportBtn: "مشاركة / تصدير", shareExportTitle: "شارك أو صدّر هذه النتيجة", wallLength: "طول الجدار (م)", wallHeight: "ارتفاع الجدار (م)", solidBlock20: "مصمت (40×20×20 سم)", solidBlock15: "مصمت (40×20×15 سم)", hollowBlock: "مفرغ (40×20×20 سم)", lightweightBlock: "خفيف الوزن (60×20×10 سم)",bricksTitle: "حاسبة الطابوق", brickType: "نوع الطابوق", standardBrick: "قياسي (215×102.5×65 مم)", engineeringBrick: "هندسي (215×102.5×73 مم)", romanBrick: "روماني (290×90×40 مم)", hollowBrick: "طابوق مفرغ (30×12×12 سم)", localBrick: "طابوق عراقي IQS 25 (24×11.5×7.5 سم)", mortarThickness: "سماكة المونة (سم)",steelTitle: "حاسبة حديد التسليح", diameter: "القطر (مم)", numberOfBars: "عدد الأسياخ",barsLabel: "أسياخ", memberQuantity: "عدد العناصر (نفس المقاس)", lapSplicesAdvanced: "وصلات التراكب (للأسياخ الطويلة)", perMember: "لكل عنصر", helpBtn: "مساعدة", presetBtn: "ملء القيم المعتادة", presetFilled: "✓ تم الملء!", stepperDecrease: "تقليل", stepperIncrease: "زيادة", calculatorsNav: "الحاسبات", sanityIntro: "يرجى فحص هذه القيم:", sanityUnusual: "تبدو غير معتادة — يرجى المراجعة", hintSpacing: "المسافة بين سيخين، من المركز إلى المركز.", hintDiameter: "سماكة السيخ الواحد عبر وجهه الدائري.", hintCalcMode: "حسب المسافة: عدد الأسياخ يُحسب من المسافة بينها. حسب العدد: تكتب العدد بنفسك.", hintCover: "الخرسانة بين الحديد والوجه الخارجي — تحمي الحديد. 20–50 مم شائعة حسب العنصر.", hintStirrupSpacing: "المسافة بين كانة وأخرى.", hintStirrupDiameter: "سماكة سيخ الكانة. Ø8 هو الشائع.", hintBarLength: "طول السيخ الواحد كما يباع في الأسواق — عادة 12 م. يُستخدم لحساب عدد الأسياخ للشراء.", hintLapFactor: "الأسياخ الأطول من أسياخ السوق تتراكب. 50d يعني التراكب = 50 × قطر السيخ.", hintMemberQty: "عدد العناصر المتطابقة التي ستصبها — مثل 5 أساسات متطابقة.",hintTruck: "كم تحمل الشاحنة الواحدة بالمتر المكعب.", hintSwell: "يزداد حجم التربة المحفورة. 20% هي الافتراضية هنا؛ و25–30% شائعة أيضًا.", hintMortar: "سماكة فاصل المونة بين البلوك أو الطابوق.", hintDryFactor: "المونة الجافة تنكمش عند إضافة الماء. 1.33 هو المعامل الشائع.", hintMixRatio: "كم جزءاً من الرمل يُضاف لكل جزء من الإسمنت. 1:3 إلى 1:6 شائع للمونة.", hintCementDensity: "وزن متر مكعب من الإسمنت السائب. 1440 كجم/م³ شائع.", hintNumberOfBars: "عدد الأسياخ المقطوعة التي ستضعها في هذا الاتجاه.", intro1Title: "قِس", intro1Body: "قِس ما تريد بناءه — الطول والعرض والارتفاع، بالمتر.", intro2Title: "أدخل", intro2Body: "اختر المادة واكتب أرقامك. غير متأكد من حقل؟ اضغط ؟.", intro3Title: "اطلب", intro3Body: "اضغط احسب. الرقم الكبير هو ما تحتاجه؛ «قائمة الشراء» هي قائمة تسوقك. احفظها أو اطبعها أو شاركها.", introNext: "التالي", introStart: "ابدأ التقدير", barSchedule: "جدول التسليح وقائمة القص", schedMark: "العلامة", schedDia: "القطر", schedShape: "الشكل", schedBars: "عدد الأسياخ", schedCutLen: "طول القص (م)", schedTotalLen: "الطول الكلي (م)", schedWeight: "الوزن الصافي (كجم)", shapeStraight: "مستقيم", shapeRing: "حلقة مغلقة", shrinkWord: "انكماش", soilExport: "تربة فائضة للترحيل (خارج الموقع)", soilImport: "مادة ردم للتوريد (للموقع)", schedNote: "قائمة القص لعنصر واحد ({n} عنصر إجمالًا) — أطوال صافية قبل الهدر. قائمة «قائمة الشراء» تشمل الهدر.", lapScheduleNote: "لا يشمل طول القطع مقدار التراكب؛ ويتضمن المجموع الكلي طول التراكب المضاف.",        orderBarsNote: "تُباع الأسياخ كأسياخ تجارية قياسية — الأعداد أعلاه هي عدد الأسياخ المطلوب شراؤها.", hintGlue: "غراء الطبقة الرقيقة لبلوكات الثرمستون والأوتوكلاف AAC، بسماكة 2–3 مم. حوالي 4 كجم لكل م² من الجدار.",glueJointLabel: "نوع الفاصل", glueMortar: "مونة إسمنتية (تقليدية)", glueThinBed: "غراء الطبقة الرقيقة", glueRate: "الغراء لكل م² من الجدار (كجم)", glueBag: "حجم كيس الغراء (كجم)", glueCost: "سعر كيس الغراء", glueAdhesive: "الغراء (مادة اللصق)", thermoBlock20: "بلوك ثرمستون مفرغ (60×20×20 سم)", thermoBlock15: "بلوك ثرمستون مفرغ (60×20×15 سم)", aacBlock20: "بلوك أوتوكلاف AAC (60×20×20 سم)", aacBlock15: "بلوك أوتوكلاف AAC (60×20×15 سم)", gradeOptC15: "C15 · صبة نظافة (1:3:6)", gradeOptC20: "C20 · خرسانة عادية (1:2:4)", gradeOptC25: "C25–C30 · خلطة هيكلية غنية (1:1.5:3)", gradeNoteC15: "خلطة فقيرة لصبة النظافة والحشو — ليست للأعمال الإنشائية.", gradeNoteC20: "خرسانة عادية للأساسات والجدران والأسقف. حوالي 300–350 كجم إسمنت لكل م³.", gradeNoteC25: "عالية المقاومة للأعمدة والجسور والأسقف. حوالي 375–400 كجم إسمنت لكل م³.",quoteBtn: "ملخص", quoteTitle: "ملخص المواد", quoteDateLabel: "التاريخ", quoteProject: "اسم المشروع", quoteClient: "اسم العميل", quoteContractor: "اسم المقاول / المهندس", quoteContact: "معلومات الاتصال", contactInstagramLabel: "اسم إنستغرام", contactInstagramPlaceholder: "@your.name", contactInstagramOpen: "فتح إنستغرام", contactInstagramHint: "يُطبع هذا الاسم في أسفل المستندات التي تشاركها (الملخص، PDF، واتساب).", quoteNotesLabel: "ملاحظات", quoteItemCol: "البند", quoteQtyCol: "الكمية", quotePriceCol: "سعر الوحدة", quoteAmountCol: "المبلغ", quoteTotalLabel: "المجموع الكلي", quoteSignContractor: "توقيع المقاول", quoteSignClient: "توقيع العميل", quoteCloseBtn: "إغلاق", quotePriceHint: "اكتب سعر الوحدة المتفق عليه لكل بند — تُحسب المبالغ والمجموع الكلي تلقائيًا.", quoteNoItems: "احسب أولًا ثم افتح الملخص.", quoteWhatsappBtn: "إرسال عبر واتساب", quoteWhatsappDone: "تم نسخ الرسالة ✓", quotePrintBtn: "طباعة", valueCol: "القيمة", generatedByLine: "تم الإنشاء بواسطة {app} · {date}", bagsWord: "أكياس", piecesWord: "قطع", pcUnitOne: "قطعة", bagUnitOne: "كيس", barUnitOne: "سيخ", glueJointNote: "وصلة الغراء: 3 مم (طبقة رقيقة)", trailWallLeaves: "طبقات الجدار", wallGapNote: "{v} سم من سماكة الجدار غير مغطاة بحجم الوحدة المختارة — تحقق من المقاسات (مستثناة من الكميات).", exportTitle: "تصدير", exportOpenBtn: "مشاركة / تصدير", exportWhatLabel: "ماذا تريد تصديره", exportHowLabel: "طريقة الإرسال", docCalc: "هذا الحساب", docList: "قائمة الشراء", docSummary: "الملخص (بالأسعار)", docProject: "المشروع كاملًا", typeSave: "حفظ في السجل", typePdf: "PDF", typeCsv: "CSV", typePrint: "طباعة", typeWhats: "واتساب", typeCopy: "نسخ",
                    earthworkTitle: "حاسبة الحفر والردم", resultEarthwork: "نتيجة تقدير الحفر والردم", excavationVolume: "حجم الحفر الكلي", numberOfWalls: "عدد العناصر (نفس المقاس)",
                    resultConcrete: "نتيجة تقدير الخرسانة", totalVolume: "الحجم الإجمالي", cementBags: "أكياس الإسمنت", sand: "الرمل", aggregate: "الحصى", cementCost: "تكلفة الإسمنت", sandCost: "تكلفة الرمل", aggregateCost: "تكلفة الحصى", totalCost: "المجموع الكلي (التقديري)", formworkArea: "مساحة القالب", formworkCostBreakdown: "تكلفة القالب", slabFormwork: "مساحة قالب حافة البلاطة", columnFormwork: "مساحة قالب جوانب العمود", beamFormwork: "مساحة قالب جوانب وأسفل الجسر",
                    resultBlocks: "نتيجة تقدير البلوك", totalBlocks: "البلوك المطلوب", blockCost: "تكلفة البلوك",resultBricks: "نتيجة تقدير الطابوق", totalBricks: "الطابوق المطلوب", brickCost: "تكلفة الطابوق", resultSteel: "نتيجة تقدير الحديد", totalWeight: "الوزن الإجمالي", clearHistory: "مسح السجل", csvBtn: "CSV", pdfBtn: "PDF", withWastage: "مع الهدر",netWord: "صافي", wasteWord: "هدر", orderedWord: "يُطلب", pcsPerM2: "قطعة/م²", formworkWord: "قالب", trailInputs: "المدخلات", trailElements: "عنصر", trailTotalVolumeWord: "الحجم الكلي", trailWetVolume: "الحجم الرطب", trailDryVolume: "الحجم الجاف", trailDryFactorNote: "معامل الحجم الجاف", trailCementBeforeWaste: "الإسمنت المطلوب قبل الهدر", trailCementWasteAllowance: "هامش هدر الإسمنت", trailOrderQuantity: "كمية الطلب", trailBagsOrdered: "{n} كيس × {kg} كجم = {w} كجم مطلوب", trailMaterialLine: "{name}: {a} {u} قبل الهدر + {b} {u} هامش = {c} {u} مطلوب", trailPrice: "السعر", trailBeforeWaste: "قبل الهدر", trailNetToBatch: "{a} م³ صافي → {b} م³ للخلط (هدر {c} م³)", trailCementOrdered: "{a} كجم لازمة → {b} × {kg} كجم = {c} كجم مطلوبة (فائض {d} كجم من التقريب إلى أكياس كاملة)", trailWaterPerKg: "≈{v} لتر ({r} لتر لكل كجم إسمنت)", trailModeWord: "الوضع", trailGrossVolume: "الحجم الإجمالي", trailSwell: "الانتفاخ", trailTruckCapacity: "سعة الشاحنة", trailEarthNote: "تقدير لحجم متوازي مستطيلات فقط؛ المنحدرات ومساحة العمل والردم والحدل وسعة الحمولة غير مشمولة في الحساب.", trailEarthNoteBackfill: "تقدير لحجم متوازي مستطيلات فقط؛ المنحدرات ومساحة العمل وسعة الحمولة غير مشمولة في الحساب.", mixModeNominal: "النسبة الاسمية", mixBasisLabel: "أساس خلطة الخرسانة", mixModeCustom: "نسبة اسمية مخصصة", customProduct: "منتج موقع مخصص", installApp: "تثبيت التطبيق", calculationDetails: "تفاصيل الحساب", backStep: "رجوع", numWindows: "عدد النوافذ", numDoors: "عدد الأبواب", totalOpeningVolume: "إجمالي حجم الفتحات", totalWallVolume: "حجم الجدار الإجمالي", byTotalVolume: "باستخدام الحجم الكلي", totalWallVolumeInput: "حجم الجدار الإجمالي (م³)", totalVolumeInput: "الحجم الكلي للخرسانة (م³)",includeMortar: "استخدام سماكة المونة في الحساب", includeMortarBricks: "استخدام سماكة المونة في الحساب", mortarVolume: "حجم المونة",cementWeight: "وزن الإسمنت (مع الهدر)",selectElement: "نوع العنصر", selectOption: "اختر العنصر…", footing: "أساس", slab: "بلاطة", beam: "جسر", column: "عمود", footingLength: "طول الأساس (م)", footingWidth: "عرض الأساس (م)", slabLength: "طول البلاطة (م)", slabWidth: "عرض البلاطة (م)", slabLayers: "طبقات التسليح", spacing: "المسافة (مم)", beamLength: "طول الجسر (م)", columnHeight: "ارتفاع العمود (م)", totalLength: "الطول الإجمالي للحديد",lengthwiseBars: "أسياخ موازية للطول", widthwiseBars: "أسياخ موازية للعرض", sameBarsBoth: "نفس الأسياخ في الاتجاهين", bySpacing: "حسب المسافة", byNumberOfBars: "حسب عدد الأسياخ", includeStirrups: "تضمين حساب الكانات", mainBars: "الأسياخ الرئيسية", beamWidthDim: "عرض الجسر (مم)", beamDepthDim: "عمق الجسر (مم)", concreteCover: "الغطاء الخرساني (مم)", stirrupSpacing: "المسافة بين الكانات (مم)", stirrupDiameter: "قطر الكانة (مم)", columnWidthDim: "عرض العمود (مم)", columnDepthDim: "عمق العمود (مم)", mainBarDetails: "تفاصيل الأسياخ الرئيسية", stirrupDetails: "تفاصيل الكانات", summary: "الملخص",standardBarLength: "طول السيخ في الأسواق (م)", lapSpliceFactor: "معامل وصلة التراكب (مثال: 50d)", totalLapLengthAdded: "إجمالي طول التراكب المضاف", totalNumberOfSplices: "العدد الإجمالي لوصلات التراكب",
sessionResults: "نتائج الجلسة الحالية", clearTable: "مسح الجدول", confirmClearTable: "هل تريد حذف كل صفوف هذا الجدول؟", confirmReset: "هل تريد إعادة تعيين جميع الحقول في هذه الأداة؟", grandTotalBtn: "الإجمالي العام للمشروع", grandTotalTitle: "أمر الشراء الموحد", grandTotalHint: "يجمع الإسمنت والرمل والحصى والحديد والبلوك والطابوق والغراء والقالب والحفر والردم من كل أداة في الجلسة الحالية.", grandTotalEmpty: "لا توجد حسابات في هذه الجلسة بعد — قم بالحساب في أي أداة أولاً.", gtPerDiameter: "الحديد حسب القطر", gtSourceNote: "مجمّعة من جداول الجلسة الحالية لكل الأدوات الخمس.", shareBtn: "مشاركة / نسخ", newProjectTitle: "مشروع جديد", newProjectHint: "يحذف صفوف الجلسات وبطاقات النتائج وحقول النماذج وسجل الحسابات المحفوظ وتفاصيل الملخص، ثم يبدأ نظيفاً.",  confirmNewProject: "هل تريد حذف كل شيء في هذا المشروع — صفوف الجلسات وبطاقات النتائج وحقول النماذج وسجل الحسابات المحفوظ وتفاصيل الملخص — وبدء مشروع جديد؟", updateToast: "يتوفر تحديث جديد", updateReload: "إعادة التحميل", excavationMode: "حفر (انتفاخ)", backfillMode: "ردم (حدل)", compactionFactorLabel: "نسبة انكماش التربة عند الحدل (%)", compactedVolume: "الحجم المحدول المطلوب", looseOrder: "المادة السائبة للطلب", hintCompaction: "كم تقلّ التربة السائبة عند الحدل. 10–20% شائعة.",tableHeaderDims: "الأبعاد", tableHeaderCement: "الإسمنت", tableHeaderSand: "الرمل", tableHeaderAggregate: "الحصى", tableHeaderCost: "التكلفة", tableHeaderBlocks: "البلوك", tableHeaderBricks: "الطابوق", tableHeaderElement: "العنصر", tableHeaderWeight: "الوزن", tableHeaderQty: "الكمية", tableHeaderVolume: "الحجم", tableHeaderVolumeDim: "الحجم / الأبعاد", tableHeaderTotalVolume: "الحجم الكلي", cumulativeTotal: "المجموع التراكمي", saveToHistoryTitle: "حفظ في السجل", exportCsvTitle: "تصدير إلى CSV", exportPdfTitle: "تصدير إلى PDF",loadTitle: "تحميل", deleteTitle: "حذف", swipeHint: "اسحب الجدول لرؤية المزيد", step1Dimensions: "الأبعاد والكمية", step1WallDims: "أبعاد الجدار", step1WallVolume: "حجم الجدار", pricesTitle: "أسعار المواد المحلية", pricesHint: "اضبط أسعارك المحلية هنا مرة واحدة — تملأ جميع الحاسبات حقول الأسعار بها تلقائيًا.", priceCementBag: "الإسمنت (لكل كيس)", priceSand: "الرمل (لكل م³)", priceAggregate: "الحصى (لكل م³)", priceRebar: "الحديد (لكل كجم)", priceBlock: "البلوك (لكل قطعة)", priceBrick: "الطابوق (لكل قطعة)", priceGlue: "الغراء (لكل كيس)", priceFormwork: "القالب (لكل م²)", step2Mix: "مواصفات الخلطة", step2Material: "مواصفات المواد",step1General: "الإعدادات العامة", step2Details: "تفاصيل العنصر", step1Excavation: "تفاصيل الحفر", step2Haulage: "النقل والتربة", selectDiameter: "اختر القطر", truckLoads: "عدد النقلات (الشاحنات)", truckCapacityLabel: "سعة الشاحنة (م³)", menuLabel: "القائمة", menuTitle: "القائمة", menuClose: "إغلاق", offlineReady: "جاهز للعمل دون اتصال", advancedDirectM3: "إدخال مباشر م³", hintAdvancedVolume: "تجاوز أبعاد الجدار واكتب الحجم الكلي مباشرة — فقط إذا كنت تعرفه مسبقًا.", soilTypeLabel: "نوع التربة", soilCustom: "انتفاخ مخصص %", soilSandy: "تربة رملية · +12% انتفاخ", soilCommon: "تربة عادية / حصى · +20%", soilClay: "طين كثيف · +30%", soilRock: "صخر مُفجَّر · +50%", downloadPdf: "تنزيل PDF", hintCalcModeConcrete: "استخدم أبعاد العنصر، أو انتقل إلى الحجم الكلي إذا كنت تعرفه.", customRatioPlaceholder: "نسبة مخصصة إسمنت:رمل:حصى", customLenPlaceholder: "الطول (سم)", customThickPlaceholder: "السماكة (سم)", customHeightPlaceholder: "الارتفاع (سم)", swellPlaceholder: "رمل ~12، حصى ~20، طين ~30، صخر ~50", swellPlaceholderBackfill: "رمل ~10، طبقة سفلية ~15، تربة ~20", earthworkModeLabel: "وضع الحفر والردم", homeScreenLabel: "اختر حاسبة", errWastage: "يجب أن تكون نسبة الهدر بين 0 و 50.",errTotalVolumeSingle: "يرجى إدخال حجم كلي موجب صالح للعنصر الواحد.", errNumElements: "يجب أن يكون عدد العناصر رقمًا صحيحًا موجبًا.", errDimensions: "يرجى إدخال أبعاد صالحة.", errBlockDims: "يرجى التأكد من أن جميع أبعاد البلوك أرقام موجبة صالحة.", errTotalVolume: "يرجى إدخال حجم كلي موجب صالح.", errDimsWallWidth: "يرجى إدخال أبعاد وسماكة جدار صالحة.", errOpeningExceeds: "لا يمكن أن تكون أي فتحة أكبر من الجدار، ولا يمكن أن يتجاوز الحجم الكلي للفتحات الحجم الإجمالي للجدار.", errBrickDims: "يرجى التأكد من أن جميع أبعاد الطابوق أرقام موجبة صالحة.", errSelectElement: "يرجى اختيار العنصر الإنشائي أولاً.", errLapSplice: "يرجى إدخال قيم صالحة وموجبة لإعدادات وصلات التراكب.", errSpacingInputs: "يرجى ملء جميع حقول المسافات بأرقام صالحة.", errNumberInputs: "يرجى ملء جميع حقول الأعداد بأرقام صالحة.", errMainBars: "يرجى إدخال طول وعدد وقطر صالح للأسياخ الرئيسية.", errStirrups: "يرجى ملء جميع حقول الكانات بأرقام صالحة.", errRequiredFields: "يرجى ملء جميع الحقول المطلوبة بأرقام صالحة.", errEarthworkDims: "يرجى إدخال أبعاد صالحة وعدد عناصر صالح.", errEarthworkTruck: "يرجى إدخال ما تحمله الشاحنة الواحدة بالمتر المكعب (رقم موجب).", errSwellRange: "يجب أن تكون نسبة انتفاخ التربة بين 0 و 100.", errShrinkRange: "يجب أن تكون نسبة انكماش التربة عند الحدل بين 0 و 50.", errWallNarrowerBlock: "سماكة الجدار أقل من سماكة البلوك المختار — اختر بلوكًا أقل سماكةً أو جدارًا أكثر سماكةً.", errWallNarrowerBrick: "سماكة الجدار أقل من سماكة الطابوق المختار — اختر طابوقًا أقل سماكةً أو جدارًا أكثر سماكةً.", dimPlaceholderL: "ط", dimPlaceholderW: "ع", dimPlaceholderH: "ا", dimPlaceholderTD: "س/ق"
                }
            };

            const concreteExtraLabels = {
                en: { cementRequiredWeight: 'Cement required before wastage', cementOrderQuantity: 'Cement order quantity', costNotEntered: 'Cost not entered', excludedMaterialsNote: 'Included: cement, sand, and coarse aggregate. Excluded: admixtures, which require an approved recipe and moisture corrections; the mixing water shown is an indicative estimate only.', beamFormworkNote: 'Beam formwork: both sides are taken at full beam depth — conservative for beams cast monolithically with a slab, where only the depth below the slab needs side shuttering.',formworkNotIncludedVolume: 'Formwork area cannot be derived from total volume alone.', costScopeNote: 'Cost scope: the displayed total includes only entered cement, sand, coarse aggregate, and formwork prices. It is not the full construction cost.', columnHeightLabel: 'Column height (m)', columnWidthLabel: 'Column width (m)', columnDepthLabel: 'Column depth (m)', beamSpanLabel: 'Beam span (m)', beamWidthLabel: 'Beam width (m)', beamDepthLabel: 'Beam depth (m)' },
                ku: { cementRequiredWeight: 'کێشا چیمەنتۆی پێش بەفیڕۆچوون', cementOrderQuantity: 'بڕێ چیمەنتۆیێ بۆ داخوازکرنێ', costNotEntered: 'بها نەهاتییە نڤیسین', excludedMaterialsNote: 'تێدایە: چیمەنتۆ، خیز و حەسو. تێدا نینن: زێدەکرییێن کیمیاوی (ئەدمیکچەر)، پێدڤی ب دیزاینێ تێکەلا پەسەندکری و ڕاستکرنا شێداریێ هەیە؛ ئاڤا دیارکری تنێ خەمڵاندنەکا ئاماژەیە.', beamFormworkNote: 'قاڵبێ جسری: هەردوو ئالی ب قووڵیا تەماما جسری دهێنە هەژمارتن - ئەڤە بۆ جسرێن دگەل بانی دهێنە ڕێژتن خەمڵاندنەکا پارێزراوە (ب سەر زێدەترە)، چونکی تنێ بەشێ ل ژێر بانی پێدڤی ب قاڵبێ ئالی هەیە.', formworkNotIncludedVolume: 'ناشێت ڕووبەرێ قاڵبی تنێ ژ قەبارێ گشتی بهێتە دیاریکرن.', costScopeNote: 'سنوورێ بهایان: کۆیا دیارکری تنێ بهایێ نڤیسی یێ چیمەنتۆ، خیز، حەسو و قاڵبە. بهایێ تەمامێ بیناسازیێ نینە.', columnHeightLabel: 'بلندیا ستوینێ (م)', columnWidthLabel: 'پانیا ستوینێ (م)', columnDepthLabel: 'قووڵیا ستوینێ (م)', beamSpanLabel: 'سپانا جسری (م)', beamWidthLabel: 'پانیا جسری (م)', beamDepthLabel: 'قووڵیا جسری (م)' },
                ks: { cementRequiredWeight: 'کێشی چیمەنتۆ پێش زەواڵ', cementOrderQuantity: 'بڕی داواکراوی چیمەنتۆ', costNotEntered: 'نرخ نەنووسراوە', excludedMaterialsNote: 'لەخۆدەگرێت: چیمەنتۆ، خۆڵ و چەو. لەخۆناگرێت: زیادکراوەکان، پێویستی بە ڕەچەتەی پەسەندکراو و ڕاستکردنەوەی شێدارییە؛ ئاوی پیشاندراو تەنیا مەزەندەیەکی ئاماژەیە.', beamFormworkNote: 'قاڵبی جسرەکە: هەردوو لا بە قووڵی تەواوی جسرەکە هەژمار دەکرێن - ئەمە بۆ جسرە پێکەوەداڕێژراوەکان لەگەڵ تەختەدا خەمڵاندنێکی وریایانەیە، چونکە تەنیا بەشی ژێر تەختە پێویستی بە قاڵبی لاکان هەیە.', formworkNotIncludedVolume: 'ناتوانرێت ڕووبەری قاڵب تەنها لە کۆی قەبارەوە دیاری بکرێت.', costScopeNote: 'سنووری تێچوون: کۆی پیشاندراو تەنها نرخی نووسراوی چیمەنتۆ، خۆڵ، چەو و قاڵبە. نرخی تەواوی بیناسازی نییە.', columnHeightLabel: 'بەرزی ستوون (م)', columnWidthLabel: 'پانی ستوون (م)', columnDepthLabel: 'قووڵی ستوون (م)', beamSpanLabel: 'سپانی جسر (م)', beamWidthLabel: 'پانی جسر (م)', beamDepthLabel: 'قووڵی جسر (م)' },
                ar: { cementRequiredWeight: 'كمية الإسمنت المطلوبة قبل الهدر', cementOrderQuantity: 'كمية الإسمنت للطلب', costNotEntered: 'لم تُدخل التكلفة', excludedMaterialsNote: 'يشمل: الإسمنت والرمل والحصى الخشن. لا يشمل: الإضافات، التي تتطلب وصفة معتمدة ومراعاة رطوبة المواد؛ الماء المعروض تقدير إرشادي فقط.', beamFormworkNote: 'قالب الجسر: يُحسب الجانبان بكامل عمق الجسر - تقدير متحفظ للجسور المصبوبة مع البلاطة، حيث يحتاج القالب الجانبي فقط إلى العمق الواقع تحت البلاطة.', formworkNotIncludedVolume: 'لا يمكن اشتقاق مساحة القالب من الحجم الكلي وحده.', costScopeNote: 'نطاق التكلفة: الإجمالي المعروض يشمل فقط أسعار الإسمنت والرمل والحصى الخشن والقالب التي تم إدخالها. ليس تكلفة البناء الكاملة.', columnHeightLabel: 'ارتفاع العمود (م)', columnWidthLabel: 'عرض العمود (م)', columnDepthLabel: 'عمق العمود (م)', beamSpanLabel: 'بحر الجسر (م)', beamWidthLabel: 'عرض الجسر (م)', beamDepthLabel: 'عمق الجسر (م)' }
            };
            const concreteRecipeLabels = {
                en: { customNominalWord: 'Custom nominal', nominalWord: 'Nominal', ratioLooseVolume: 'cement : sand : coarse aggregate ratio by volume', looseDensity: 'loose cement bulk density' },
                ku: { customNominalWord: 'ڕێژەیا ناڤلێکری یا تایبەت', nominalWord: 'ڕێژەیا ناڤلێکری', ratioLooseVolume: 'چیمەنتۆ : خیز : حەسو لدیڤ قەبارەی', looseDensity: 'چڕیا چیمەنتۆیێ سست' },
                ks: { customNominalWord: 'ڕێژەی ناویی تایبەتی', nominalWord: 'ڕێژەی ناویی', ratioLooseVolume: 'چیمەنتۆ : خۆڵ : چەو، بەپێی قەبارە', looseDensity: 'چڕی سستی چیمەنتۆ' },
                ar: { customNominalWord: 'نسبة اسمية مخصصة', nominalWord: 'النسبة الاسمية', ratioLooseVolume: 'إسمنت : رمل : حصى، حسب الحجم', looseDensity: 'الكثافة الحجمية السائبة للإسمنت' }
            };
            Object.keys(concreteExtraLabels).forEach(lang => Object.assign(translations[lang], concreteExtraLabels[lang], concreteRecipeLabels[lang]));
            const blockExtraLabels = {
                en: { windowWidth: 'Window width (m)', windowHeight: 'Window height (m)', doorWidth: 'Door width (m)', doorHeight: 'Door height (m)', mortarDryFactor: 'Mortar dry factor', mortarDryFactorNote: 'Estimate only; actual mortar yield varies by materials and batching.', hollowBlockNote: 'Hollow blocks are counted by external dimensions and joint mortar only. Grouted cells are not included; add a separate grout estimate if required.',errOpeningDimensions: 'Enter each opening as width × height; the app multiplies by wall thickness. Window and door counts must be whole numbers.', openingsDeducted: 'Deducted {v} m³: {nw} window(s) {ww} × {wh} m + {nd} door(s) {dw} × {dh} m, × wall thickness', openingsThicknessLabel: 'Wall thickness for openings (m, optional)', openingsThicknessHint: 'Direct m³ mode: openings are deducted × this thickness. Empty = one block width.' },
                ku: { windowWidth: 'پانیا پەنجەرێ (م)', windowHeight: 'بلندیا پەنجەرێ (م)', doorWidth: 'پانیا دەرگای (م)', doorHeight: 'بلندیا دەرگا (م)', mortarDryFactor: 'فاکتەرێ قەبارێ هشک یا خەلتەی', mortarDryFactorNote: 'تنێ خەمڵاندنە؛ بەرهەمێ ڕاستەقینە یێ خەلتەی لدیڤ ماددەی و تێکەلکرنێ دهێتە گوهۆڕین.', hollowBlockNote: 'بلۆکێ ڤالا ب پیڤانێن دەرڤە و خەلتەیا درزان دهێتە هەژمارتن. پڕکرنا خانەیێن ناڤدا نەهاتییە هەژمارتن؛ ئەگەر پێدڤیە خەمڵاندنەکا جودا یا گراوتێ زێدە بکە.',openingsDeducted: 'هاتە ژێبرن {v} م³: {nw} پەنجەرە {ww}×{wh} م + {nd} دەرگا {dw}×{dh} م × ستووریا دیواری', openingsThicknessLabel: 'ستووریا دیواری بۆ ڤالاهیان (م، ئارەزوومەند)', openingsThicknessHint: 'د مۆدێ ڕاستەوخۆ م³ دا: ڤالاهی ب ڤێ ستووریێ دهێنە ژێبرن. ڤالا = پانیا ئێک بلۆکی.', errOpeningDimensions: 'هەر ڤالاهیەکێ ب پانی × بلندی بنڤیسە؛ ئەپ ب ستووریا دیواری لێک ددەت. ژمارەیێن ڤالاهیان دڤێت ژمارەیێن تەمام بن.' },
                ks: { windowWidth: 'پانیی پەنجەرە (م)', windowHeight: 'بەرزیی پەنجەرە (م)', doorWidth: 'پانیی دەرگا (م)', doorHeight: 'بەرزیی دەرگا (م)', mortarDryFactor: 'فاکتەری قەبارەی وشکی مۆرتەر', mortarDryFactorNote: 'تەنها خەمڵاندنە؛ بەرهەمی ڕاستەقینەی مۆرتەر بە ماددە و تێکەڵکردن دەگۆڕێت.', hollowBlockNote: 'بلۆکی بۆش بە پێوانەکانی دەرەوە و مۆرتەری درزەکان دەژمێردرێت. پڕکردنەوەی خانەکان لەخۆناگرێت؛ ئەگەر پێویستە خەمڵاندنی جیاوازی گراوت زیاد بکە.',openingsDeducted: 'کەمکراوە {v} م³: {nw} پەنجەرە {ww}×{wh} م + {nd} دەرگا {dw}×{dh} م × ئەستووریی دیوار', openingsThicknessLabel: 'ئەستووری دیوار بۆ کراوەکان (م، هەڵبژاردە)', openingsThicknessHint: 'لە دۆخی ڕاستەوخۆ م³: کراوەکان بەم ئەستوورییە کەم دەکرێنەوە. بۆش = پانی یەک بلۆک.', errOpeningDimensions: 'هەر کراوەیەک بە پانی × بەرزی بنووسە؛ ئەپەکە ڕووبەرەکە جارانی ئەستووریی دیوار دەکات. ژمارەی کراوەکان دەبێت ژمارەی تەواو بن.' },
                ar: { windowWidth: 'عرض النافذة (م)', windowHeight: 'ارتفاع النافذة (م)', doorWidth: 'عرض الباب (م)', doorHeight: 'ارتفاع الباب (م)', mortarDryFactor: 'معامل الحجم الجاف للمونة', mortarDryFactorNote: 'للتقدير فقط؛ يختلف مردود المونة حسب المواد والخلط.', hollowBlockNote: 'يتم حساب البلوك المفرغ بأبعاده الخارجية ومونة الفواصل فقط. لا يشمل ملء الخلايا بالجراوت؛ أضف تقديرًا منفصلًا للجراوت عند الحاجة.',openingsDeducted: 'المخصوم {v} م³: {nw} نافذة {ww}×{wh} م + {nd} باب {dw}×{dh} م × سماكة الجدار', openingsThicknessLabel: 'سماكة الجدار للفتحات (م، اختياري)', openingsThicknessHint: 'في وضع م³ المباشر: تُخصم الفتحات × هذه السماكة. فارغ = عرض بلوك واحد.', errOpeningDimensions: 'أدخل أبعاد كل فتحة (العرض × الارتفاع)؛ ويضرب التطبيق المساحة في سماكة الجدار. يجب أن تكون أعداد الفتحات أعدادًا صحيحة.' }
            };
            Object.keys(blockExtraLabels).forEach(lang => Object.assign(translations[lang], blockExtraLabels[lang]));
            const brickExtraLabels = {
                en: { hollowBrickNote: 'Hollow bricks are counted by external dimensions and joint mortar only. Cavity filling or grout is not included; add a separate grout estimate if required.', bricksPerM2: 'Bricks per m² of wall face', mixingWaterEstimate: 'Estimated batch mixing water (w/c \u2248 {r})', mortarDryFactor: 'Mortar dry factor', mortarDryFactorNote: 'Estimate only; actual mortar yield varies by materials and batching.' },
                ku: { hollowBrickNote: 'خشتێن ڤالا تنێ ب پیڤانێن دەرڤە و خەلتەیا درزان دهێنە هەژمارتن. پڕکرنا ناڤدا یان گراوت نەهاتییە هەژمارتن؛ ئەگەر پێدڤیە خەمڵاندنەکا جودا زێدە بکە.', bricksPerM2: 'ژمارا خشتان بۆ هەر م² ڕوویا دیواری', mixingWaterEstimate: 'ئاڤا تێکەلکرنێ یا خەمڵاندی (ڕێژەیا ئاڤێ بۆ چیمەنتۆی ≈ {r})', mortarDryFactor: 'فاکتەرێ قەبارێ هشک یا خەلتەی', mortarDryFactorNote: 'تنێ خەمڵاندنە؛ بەرهەمێ ڕاستەقینە یێ خەلتەی لدیڤ ماددەیێ و تێکەڵکرنێ دهێتە گوهۆڕین.' },
                ks: { hollowBrickNote: 'خشتە بۆشەکان تەنها بە پێوانەکانی دەرەوە و مۆرتەری درزەکان ژمێر دەکرێن. پڕکردنەوەی ناوەوە یان گراوت لەخۆناگرێت؛ ئەگەر پێویستە خەمڵاندنی جیاواز زیاد بکە.', bricksPerM2: 'ژمارەی خشت بۆ هەر م² ڕووی دیوار', mixingWaterEstimate: 'ئاوی تێکەڵکردنی خەمڵێنراو (ڕێژەی ئاو بۆ چیمەنتۆ ≈ {r})', mortarDryFactor: 'فاکتەری قەبارەی وشکی مۆرتەر', mortarDryFactorNote: 'تەنها خەمڵاندنە؛ بەرهەمی ڕاستەقینەی مۆرتەر بە ماددە و تێکەڵکردن دەگۆڕێت.' },
                ar: { hollowBrickNote: 'يتم حساب الطابوق المفرغ بأبعاده الخارجية ومونة الفواصل فقط. لا يشمل ملء التجاويف أو الجراوت؛ أضف تقديرًا منفصلًا عند الحاجة.', bricksPerM2: 'عدد الطابوق لكل م² من وجه الجدار', mixingWaterEstimate: 'ماء الخلط المقدر للخلطة (نسبة الماء للإسمنت \u2248 {r})', mortarDryFactor: 'معامل الحجم الجاف للمونة', mortarDryFactorNote: 'للتقدير فقط؛ يختلف مردود المونة حسب المواد والخلط.' }
            };
            Object.keys(brickExtraLabels).forEach(lang => Object.assign(translations[lang], brickExtraLabels[lang]));
            const v159ExtraLabels = {
                en: { netWallArea: 'Net wall area', netVolume: 'Net volume', tonnesWord: 't', errCustomRatio: 'Enter the custom ratio as three positive numbers, e.g. 1:2:4.', readyMixRoundHalf: 'Round order up to nearest 0.5 m³', readyMixRoundHalfNote: 'rounded up to nearest 0.5 m³', hollowBlock15: 'Hollow (400×200×150mm)', hollowBlock10: 'Hollow (400×200×100mm)', hollowBlock12: 'Hollow (400×200×120mm)', tableHeaderCementGlue: 'Cement / Glue', layersCountNote: '{n} identical steel layers counted (top + bottom).', backfillPresets: 'Compaction presets', pricesLink: 'Add prices in Project settings' },
                ku: { netWallArea: 'ڕووبەرێ نێت یێ دیواری', netVolume: 'قەبارێ نێت', tonnesWord: 'تۆن', errCustomRatio: 'ڕێژەیا تایبەت بنڤیسە وەک سێ ژمارێن پۆزەتیڤ، نموونە 1:2:4.', readyMixRoundHalf: 'داخوازێ بۆ نێزیکترین 0.5 م³ بەرز بکە', readyMixRoundHalfNote: 'بۆ نێزیکترین 0.5 م³ هاتییە بەرزکرن', hollowBlock15: 'ڤالا (40×20×15 سم)', hollowBlock10: 'ڤالا (40×20×10 سم)', hollowBlock12: 'ڤالا (40×20×12 سم)', tableHeaderCementGlue: 'چیمەنتۆ / چەسپ', layersCountNote: '{n} چینێن شیشێ یێن وەک هەڤ هاتینە هەژمارتن (سەر + بن).', backfillPresets: 'ڕێژێن ئامادە یێن کۆمپاکتکرنێ', pricesLink: 'بهایان د ڕێکخستنێن پرۆژەی دا دابنێ' },
                ks: { netWallArea: 'ڕووبەری نێتی دیوار', netVolume: 'قەبارەی نێت', tonnesWord: 'تۆن', errCustomRatio: 'ڕێژەی تایبەت بە سێ ژمارەی پۆزەتیڤ بنووسە، بۆ نموونە 1:2:4.', readyMixRoundHalf: 'داواکراو بۆ نزیکترین 0.5 م³ خڕ بکەوە', readyMixRoundHalfNote: 'بۆ نزیکترین 0.5 م³ خڕکراوەتەوە', hollowBlock15: 'بۆش (40×20×15 سم)', hollowBlock10: 'بۆش (40×20×10 سم)', hollowBlock12: 'بۆش (40×20×12 سم)', tableHeaderCementGlue: 'چیمەنتۆ / چەسپ', layersCountNote: '{n} چینی شیشی وەک یەک ژمێر دەکرێن (سەرەوە + ژێرەوە).', backfillPresets: 'ڕێژەکانی کۆمپاکتکردن', pricesLink: 'نرخەکان لە ڕێکخستنەکانی پڕۆژە دابنێ' },
                ar: { netWallArea: 'صافي مساحة الجدار', netVolume: 'الحجم الصافي', tonnesWord: 'طن', errCustomRatio: 'أدخل النسبة المخصصة كثلاثة أعداد موجبة، مثال 1:2:4.', readyMixRoundHalf: 'قرّب الطلب لأعلى إلى أقرب 0.5 م³', readyMixRoundHalfNote: 'مقرّبة لأعلى إلى أقرب 0.5 م³', hollowBlock15: 'مفرغ (40×20×15 سم)', hollowBlock10: 'مفرغ (40×20×10 سم)', hollowBlock12: 'مفرغ (40×20×12 سم)', tableHeaderCementGlue: 'الإسمنت / الغراء', layersCountNote: 'يتم حساب {n} طبقة حديد متماثلة (علوية + سفلية).', backfillPresets: 'قيم الحدل المسبقة', pricesLink: 'أضف الأسعار في إعدادات المشروع' }
            };
            Object.keys(v159ExtraLabels).forEach(lang => Object.assign(translations[lang], v159ExtraLabels[lang]));
            const v160ExtraLabels = {
                en: { homeGrandTotalDesc: 'All calculated materials in one combined list' },
                ku: { homeGrandTotalDesc: 'هەمی کەرەستێن هاتینە هەژمارتن د لیستەکا هەڤبەش دا' },
                ks: { homeGrandTotalDesc: 'هەموو ماددە ژمێردراوەکان لە لیستێکی یەکگرتوودا' },
                ar: { homeGrandTotalDesc: 'جميع المواد المحسوبة في قائمة واحدة مجمعة' }
            };
            Object.keys(v160ExtraLabels).forEach(lang => Object.assign(translations[lang], v160ExtraLabels[lang]));
            const v162ExtraLabels = {
                en: { gradePlantSet: 'Grade is set by the ready-mix plant.', clearAllPrices: 'Clear all prices', useAdhesiveBtn: 'Use adhesive', grandTotalCostLabel: 'Total cost' },
                ku: { gradePlantSet: 'پلە ژلایێ کارگەها کۆنکریتێ ئامادە دهێتە دیارکرن.', clearAllPrices: 'هەمی بها پاک بکە', useAdhesiveBtn: 'چەسپ بکاربهێنە', grandTotalCostLabel: 'بهایێ گشتی' },
                ks: { gradePlantSet: 'پلە لەلایەن کارگەی کۆنکریتی ئامادەڤە دیاری دەکرێت.', clearAllPrices: 'سڕینەوەی هەموو نرخەکان', useAdhesiveBtn: 'چەسپ بەکاربهێنە', grandTotalCostLabel: 'نرخی گشتی' },
                ar: { gradePlantSet: 'يتم تحديد الدرجة من قبل مصنع الخرسانة الجاهزة.', clearAllPrices: 'مسح جميع الأسعار', useAdhesiveBtn: 'استخدم الغراء', grandTotalCostLabel: 'التكلفة الإجمالية' }
            };
            Object.keys(v162ExtraLabels).forEach(lang => Object.assign(translations[lang], v162ExtraLabels[lang]));
            const v164ExtraLabels = {
                en: { pricesFromSettings: 'Prices set in Project settings', pricesEdit: 'Edit', priceEarthwork: 'Earthwork (per m³)', confirmYesBtn: 'Yes', confirmCancelBtn: 'Cancel', itemsWord: 'items' },
                ku: { pricesFromSettings: 'بها ژ ڕێکخستنێن پرۆژەی هاتینە', pricesEdit: 'دەستکاری بکە', priceEarthwork: 'کارێ ئەردی (بۆ هەر م³)', confirmYesBtn: 'بەڵێ', confirmCancelBtn: 'پاشگەزبوون', itemsWord: 'کەرەستە' },
                ks: { pricesFromSettings: 'نرخەکان لە ڕێکخستنەکانی پڕۆژەوە هاتوون', pricesEdit: 'دەستکاری بکە', priceEarthwork: 'کاری زەوی (بۆ هەر م³)', confirmYesBtn: 'بەڵێ', confirmCancelBtn: 'هەڵوەشاندنەوە', itemsWord: 'بابەت' },
                ar: { pricesFromSettings: 'الأسعار مضبوطة من إعدادات المشروع', pricesEdit: 'تعديل', priceEarthwork: 'أعمال الحفر والردم (لكل م³)', confirmYesBtn: 'نعم', confirmCancelBtn: 'إلغاء', itemsWord: 'عنصر' },
            };
            Object.keys(v164ExtraLabels).forEach(lang => Object.assign(translations[lang], v164ExtraLabels[lang]));
            const v166ExtraLabels = {
                en: { clearBtn: 'Clear', errAreaWallWidth: 'Please enter a valid wall area and thickness.', bagsDualWord: 'bags', bagsAccWord: 'bags', piecesDualWord: 'pieces', piecesAccWord: 'pieces', barsDualWord: 'bars', barsAccWord: 'bars' },
                ku: { clearBtn: 'پاک بکە', errAreaWallWidth: 'هیڤییە ڕووبەرێ دیواری و ستووریا دیواری ب دروست بنڤیسە.', bagsDualWord: 'کیسک', bagsAccWord: 'کیسک', piecesDualWord: 'دانە', piecesAccWord: 'دانە', barsDualWord: 'شیش', barsAccWord: 'شیش' },
                ks: { clearBtn: 'سڕینەوە', errAreaWallWidth: 'تکایە ڕووبەری دیوار و ئەستوورییەکەی بە دروست بنووسە.', bagsDualWord: 'کیسە', bagsAccWord: 'کیسە', piecesDualWord: 'دانە', piecesAccWord: 'دانە', barsDualWord: 'شیشەکان', barsAccWord: 'شیشەکان' },
                ar: { clearBtn: 'مسح', errAreaWallWidth: 'يرجى إدخال مساحة الجدار وسماكته بشكل صحيح.', bagsDualWord: 'كيسان', bagsAccWord: 'كيساً', piecesDualWord: 'قطعتان', piecesAccWord: 'قطعةً', barsDualWord: 'سيخان', barsAccWord: 'سيخاً' }
            };
            Object.keys(v166ExtraLabels).forEach(lang => Object.assign(translations[lang], v166ExtraLabels[lang])); // v166



            const fill = (str, map) => String(str).replace(/\{(\w+)\}/g, (m, k) => (k in map ? map[k] : m));
            const themeToggle = document.getElementById('theme-toggle');
            const themeColorMeta = document.getElementById('theme-color-meta');
            const body = document.body;
            const htmlEl = document.documentElement;
            const currencySelect = document.getElementById('currency');
            const customCurrencyInput = document.getElementById('custom-currency');
            
            const costInputIds = [
                'concrete-cement-cost', 'concrete-sand-cost', 'concrete-aggregate-cost',
                'block-cost', 'block-cement-cost', 'block-sand-cost', 'block-glue-cost',
                'brick-cost', 'brick-cement-cost', 'brick-sand-cost',
                'steel-cost', 'concrete-formwork-cost', 'concrete-ready-mix-cost', 'price-earthwork' /* v164 */
            ];
            
            let previousCurrency = currencySelect.value;
            let lastCalcData = {};
            window.lastCalcData = lastCalcData;
            let quoteLinesState = []; // v131: declared beside lastCalcData (was at the quote sheet) so cleanOpenState can clear it even during the boot call
            let blockPreGlueJoint = null; // v168: pre-glue mortar thickness memory (declared here so cleanOpenState can forget it)
            let sessionResults = { concrete: [], blocks: [], bricks: [], steel: [], earthwork: [] };
            /* v152: tapping Calculate twice with unchanged inputs must not add a
               duplicate session row (and double-count the Grand Total) — an
               entry identical to the last row replaces it instead. */
            function pushSessionResult(type, entry) {
                const arr = sessionResults[type];
                if (!arr) return;
                try {
                    const sig = JSON.stringify(entry);
                    if (arr.length && JSON.stringify(arr[arr.length - 1]) === sig) { arr[arr.length - 1] = entry; return; }
                } catch (e) { /* non-serializable entry: fall through to a plain push */ }
                arr.push(entry);
            }
            window.__pushSessionResult = pushSessionResult;

            currencySelect.addEventListener('change', async function() { /* v164: awaits the in-app confirm modal */
                // v149 (audit A10): switching currency no longer converts prices
                if (!['$','د.ع','other'].includes(this.value)) { this.value = previousCurrency; return; }
                // v151: entered prices keep their numbers in the new currency —
                // warn first so 8,000 IQD does not silently become $8,000.
                const pricesEntered = costInputIds.some(id => { const el = document.getElementById(id); const v = el ? el.value.trim() : ''; return v !== '' && Number.isFinite(Number(v)); }) ||
                    (() => { try { const qp = __safeParse('estimatorQuotePrices', {}); return Object.keys(qp).some(k => qp[k] !== null && qp[k] !== undefined && qp[k] !== ''); } catch (e) { return false; } })(); // v154: saved Summary-sheet prices warn too — they keep their numbers in the new currency
                if (pricesEntered) {
                    window.__pendingMetaConfirm = (window.__pendingMetaConfirm || 0) + 1; /* v174: hold the blind 350/900ms timers until the confirm settles */
                    let __okCur = false;
                    try { __okCur = await confirmApp(translations[localStorage.getItem('language') || 'en'].currencySwitchWarn || 'Prices already entered keep their numbers in the new currency — they are not converted. Switch anyway?'); } finally { window.__pendingMetaConfirm--; }
                    if (!__okCur) {
                        this.value = previousCurrency;
                        customCurrencyInput.classList.toggle('hidden', previousCurrency !== 'other');
                        return;
                    }
                }
                if (this.value === 'other') { customCurrencyInput.classList.remove('hidden'); }
                else { customCurrencyInput.classList.add('hidden'); }
                previousCurrency = this.value;
                __saveProjectMetaNow(); /* v174: persist + badges only now that the switch is confirmed (cancel leaves no trace) */
                syncCurSymbols();
                if (window.__refreshVisibleResults) window.__refreshVisibleResults(); // v155: open result cards re-render in the new currency (untouched inputs only)
            });


            const escapeHtmlText = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
            /* v155: navigator.clipboard is undefined on insecure origins (the README's
               http://LAN-IP phone workflow) — textarea + execCommand fallback. */
            function copyTextCompatFallback(text) {
                try {
                    const ta = document.createElement('textarea');
                    ta.value = text; ta.setAttribute('readonly', '');
                    ta.style.position = 'fixed'; ta.style.left = '-9999px'; ta.style.top = '0';
                    document.body.appendChild(ta);
                    ta.focus(); ta.select(); ta.setSelectionRange(0, text.length);
                    const okFlag = document.execCommand('copy');
                    ta.remove();
                    return !!okFlag;
                } catch (e) { return false; }
            }
            function copyTextCompat(text) {
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    return navigator.clipboard.writeText(text).then(() => true, () => copyTextCompatFallback(text));
                }
                return Promise.resolve(copyTextCompatFallback(text));
            }
            window.__copyTextCompat = copyTextCompat;
            window.copyTextCompat = copyTextCompat; // v155: bare-name alias — the export-sheet IIFE (separate scope) calls copyTextCompat(...)
            // Summary sheets are text/WinAnsi contexts — item labels may carry
            // bidi helpers like <bdi> from the result rows; strip tags for display.
            const stripTags = (t) => String(t == null ? '' : t).replace(/<[^>]*>/g, '');

            /* Live-language cells: strings baked at calculate time ("12 bags",
               "Cement Bags", "Cost not entered", "BRC rolls · 5.55") are mapped
               back into the language active NOW, at render time. Every
               dictionary wording from every language counts as a known form,
               so switching languages relabels everything already generated. */
            const localizeMaps = { lang: '', exact: null, res: null };
            const localizeCell = (val) => {
                if (typeof val !== 'string' || !val) return val;
                const lang = localStorage.getItem('language') || 'en';
                const T = translations[lang];
                /* Maps are rebuilt once per language, never per cell: session
                   tables can hold hundreds of rows and must stay cheap. */
                if (localizeMaps.lang !== lang || !localizeMaps.exact) {
                    const exact = Object.create(null), word = Object.create(null);
                    Object.values(translations).forEach(L => {
                        if (!L || typeof L !== 'object') return;
                        Object.keys(L).forEach(k => {
                            const v = L[k];
                            if (typeof v !== 'string' || !v) return;
                            const cur = (typeof T[k] === 'string' && T[k]) ? T[k] : v;
                            if (!(v in exact)) exact[v] = cur;
                            /* Word-level swaps are only for unit words that ride
                               along with numbers ("12 bags", "5.55 rolls"). */
                            if (!/\s/.test(v) && /(word|unit|one|label|roll|sheet|bar|bag|piece|truck|load)/i.test(k) && !(v in word)) word[v] = cur;
                        });
                    });
                    /* ONE combined regex (longest words first so alternation
                       prefers the longest match) keeps per-cell cost tiny. */
                    const words = Object.keys(word).sort((a, b) => b.length - a.length)
                        .map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
                    const re = words.length
                        ? new RegExp(`(^|[^\\p{L}\\p{N}])(${words.join('|')})(?=$|[^\\p{L}\\p{N}])`, 'gu')
                        : null;
                    /* v166: count-aware unit families — every language's bags/pieces/bars forms map to the
                       ACTIVE language's set, so a baked "2 bags" re-renders with the right
                       plural category (Arabic dual included) instead of a flat word swap. */
                    const units = Object.create(null);
                    [['bagUnitOne', 'bagsWord', 'bagsDualWord', 'bagsAccWord'],
                     ['pcUnitOne', 'piecesWord', 'piecesDualWord', 'piecesAccWord'],
                     ['barUnitOne', 'barsLabel', 'barsDualWord', 'barsAccWord']].forEach(group => {
                        const forms = { one: T[group[0]], many: T[group[1]], dual: T[group[2]], acc: T[group[3]] };
                        if (forms.one && forms.many) Object.values(translations).forEach(L => {
                            if (L) group.forEach(k => {
                                const v = L[k];
                                if (typeof v !== 'string' || !v || /\s/.test(v) || v in units) return;
                                units[v] = forms;
                            });
                        });
                    });
                    const dualWords = new Set(); const manyWords = new Set(); /* v177: every language's dual forms (Arabic كيسان…) — minus many-forms: en duals equal the plural ("bags"), and matching those would mint "20 2 bags" */
                    Object.values(translations).forEach(L => { if (L) ['bagsWord', 'piecesWord', 'barsLabel'].forEach(k => { const v = L[k]; if (typeof v === 'string' && v && !/\s/.test(v)) manyWords.add(v); }); });
                    Object.values(translations).forEach(L => { if (L) ['bagsDualWord', 'piecesDualWord', 'barsDualWord'].forEach(k => { const v = L[k]; if (typeof v === 'string' && v && !/\s/.test(v) && !manyWords.has(v)) dualWords.add(v); }); });
                    localizeMaps.dualWords = dualWords;
                    localizeMaps.dualRe = dualWords.size ? new RegExp(`(^|[^\p{L}\p{N}])(${[...dualWords].sort((a, b) => b.length - a.length).map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})(?=$|[^\p{L}\p{N}])`, 'gu') : null;
                    localizeMaps.lang = lang; localizeMaps.exact = exact;
                    localizeMaps.res = { re, map: word, units };
                }
                if (localizeMaps.exact[val]) {
                    const __ex = localizeMaps.exact[val];
                    if (lang !== 'ar' && localizeMaps.dualWords && localizeMaps.dualWords.has(val)) return '2 ' + __ex; /* v177: Arabic duals carry no numeral — restore the 2 in other languages */
                    return __ex;
                }
                /* Composite rows ("BRC mesh · 5.55") re-translate per segment. */
                if (val.includes(' · ')) {
                    return val.split(' · ').map(part => localizeCell(part)).join(' · ');
                }
                let out = val;
                const res = localizeMaps.res;
                if (res.re && /\d/.test(out)) {
                    out = out.replace(res.re, (m, p1, w, offset, whole) => {
                        const forms = res.units && res.units[w];
                        if (forms) {
                            const numMatch = whole.slice(0, offset + p1.length).match(/(\d[\d.,]*)\s*$/);
                            const num = numMatch ? Number(numMatch[1].replace(/,/g, '')) : NaN;
                            if (Number.isFinite(num)) {
                                if (num === 1) return p1 + forms.one;
                                if (lang === 'ar') {
                                    if (num === 2) return p1 + (forms.dual || forms.many);
                                    if (num >= 3 && num <= 10) return p1 + forms.many;
                                    if (num > 10) return p1 + (forms.acc || forms.many);
                                }
                                return p1 + forms.many;
                            }
                            if (lang !== 'ar' && localizeMaps.dualWords && localizeMaps.dualWords.has(w)) return p1 + '2 ' + (forms.dual || forms.many); /* v177: dual word with no numeral before it */
                        }
                        return p1 + (res.map[w] || w);
                    });
                }
                if (lang !== 'ar' && localizeMaps.dualRe) { /* v177: bare dual words (no numeral survives in Arabic) regain their 2 in other languages */
                    out = out.replace(localizeMaps.dualRe, (m, p1, w, offset, whole) => /2\s*$/.test(whole.slice(0, offset + p1.length)) ? m : p1 + '2 ' + (((res.units || {})[w] || {}).dual || (res.map[w] || w)));
                }
                if (lang === 'ar') { /* v174: Arabic dual drops the numeral here too, mirroring unitQty at calc time ("2 bags" -> dual alone) */
                    var duals = ['bagsDualWord', 'piecesDualWord', 'barsDualWord'].map(function (k) { return T[k]; }).filter(function (w) { return typeof w === 'string' && w && !/\s/.test(w); }).map(function (w) { return w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); });
                    if (duals.length) out = out.replace(new RegExp('(^|[^\\p{L}\\p{N}])2\\s+(' + duals.join('|') + ')(?=$|[^\\p{L}\\p{N}])', 'gu'), '$1$2');
                }
                return out;
            };
            window.__localizeCell = localizeCell;
            /* app-ui's t() reads the live dictionary for wizard-only strings
               (Step / Back / Next / Review) that carry no [data-lang] carrier. */
            window.__translations = translations;
            // Isolate LTR runs (mix ratios like 1:2:4, diameters like Ø12, lap
            // factors like 50d) so they never scramble inside RTL text.
            const bidiWrap = (escaped) => escaped.replace(/(Ø\d+(?:\.\d+)?|\d+(?:\.\d+)?:\d+(?:\.\d+)?(?::\d+(?:\.\d+)?)?|\d+d)/g, '<bdi dir="ltr">$1</bdi>');
            const setLangText = (el, text) => {
                if (el.tagName === 'OPTION' || el.tagName === 'TEXTAREA' || el.tagName === 'INPUT') { el.textContent = text; return; }
                const icons = Array.prototype.slice.call(el.querySelectorAll('i[data-lucide], svg.lucide'));
                if (icons.length) {
                    // Keep icon children (e.g. reset buttons), replace only the label.
                    Array.prototype.slice.call(el.childNodes).forEach(n => {
                        const isIcon = n.nodeType === 1 && n.matches && n.matches('i[data-lucide], svg.lucide');
                        if (!isIcon) el.removeChild(n);
                    });
                    const span = document.createElement('span');
                    span.innerHTML = bidiWrap(escapeHtmlText(text));
                    el.appendChild(span);
                    return;
                }
                el.innerHTML = bidiWrap(escapeHtmlText(text));
            };

            const changeLanguage = (lang) => {
                const dir = lang === 'ar' || lang === 'ku' || lang === 'ks' ? 'rtl' : 'ltr';
                htmlEl.setAttribute('dir', dir);
                htmlEl.setAttribute('lang', lang === 'ks' ? 'ckb' : lang); // v156: ks is ISO Kashmiri — Sorani Kurdish is ckb (internal storage key stays ks)
                document.querySelectorAll('[data-lang]').forEach(el => {
                    const key = el.dataset.lang;
                    if (translations[lang] && translations[lang][key]) { 
                        if (el.tagName === "OPTION") el.text = translations[lang][key];
                        else setLangText(el, translations[lang][key]);
                    }
                });
                document.querySelectorAll('[data-lang-placeholder]').forEach(el => {
                    const key = el.dataset.langPlaceholder;
                    if (translations[lang] && translations[lang][key]) el.placeholder = translations[lang][key];
                });
                // A11Y: translated accessible names
                document.querySelectorAll('[data-lang-aria]').forEach(el => {
                    const key = el.dataset.langAria;
                    if (translations[lang] && translations[lang][key]) {
                        el.setAttribute('aria-label', translations[lang][key]);
                        if (el.hasAttribute('title')) el.title = translations[lang][key];
                    }
                });
                // tooltips via data-lang-title (e.g. #new-project-btn)
                document.querySelectorAll('[data-lang-title]').forEach(el => {
                    const key = el.dataset.langTitle;
                    if (translations[lang] && translations[lang][key]) el.title = translations[lang][key];
                });
                // Dynamic back-bar title (set by openTool) must follow the language too.
                const cbtEl = document.getElementById('calc-back-title');
                if (cbtEl && cbtEl.dataset.langKey && translations[lang] && translations[lang][cbtEl.dataset.langKey]) {
                    cbtEl.textContent = translations[lang][cbtEl.dataset.langKey];
                }
                document.querySelectorAll('.lang-btn').forEach(b => { const on = b.dataset.langCode === lang; b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }); // v161: direct language buttons mirror the active language
                localStorage.setItem('language', lang);
                document.dispatchEvent(new CustomEvent('app:lang', { detail: { lang } }));
            };

            // Light is the default palette; body.theme-dark swaps every token at once.
            const setTheme = (theme) => {
                if (theme === 'dark') {
                    body.classList.add('theme-dark');
                    themeToggle.checked = true;
                    if (themeColorMeta) themeColorMeta.setAttribute('content', '#0b1417');
                } else {
                    body.classList.remove('theme-dark');
                    themeToggle.checked = false;
                    if (themeColorMeta) themeColorMeta.setAttribute('content', '#edf3f5'); /* v172: match --bg */
                }
                localStorage.setItem('theme', theme);
            };

            themeToggle.addEventListener('change', () => { setTheme(themeToggle.checked ? 'dark' : 'light'); syncDarkQuick(); }); // v170: merged with the syncDarkQuick listener
            const darkQuickBtn = document.getElementById('dark-quick-btn'); // v162: header quick toggle, synced with the Menu switch
            const syncDarkQuick = () => { if (darkQuickBtn) { darkQuickBtn.classList.toggle('is-dark', !!themeToggle.checked); darkQuickBtn.setAttribute('aria-pressed', String(!!themeToggle.checked)); } }; /* v175: screen-reader state */
            if (darkQuickBtn) darkQuickBtn.addEventListener('click', () => { themeToggle.checked = !themeToggle.checked; themeToggle.dispatchEvent(new Event('change')); syncDarkQuick(); });
            syncDarkQuick();
            document.querySelectorAll('.lang-btn').forEach(b => b.addEventListener('click', () => changeLanguage(b.dataset.langCode))); // v161: direct buttons (the select is gone)
            
            const savedLang = localStorage.getItem('language') || 'en';
            const savedTheme = localStorage.getItem('theme') || 'light';
            changeLanguage(savedLang);
            setTheme(savedTheme);

            const tabs = document.querySelectorAll('.tab-btn');
            const tabContents = document.querySelectorAll('.tab-content');
            const errorBox = document.getElementById('error-box');
            const errorMessage = document.getElementById('error-message');
            const closeErrorBtn = document.getElementById('close-error');
            const globalSettingsWrapper = document.getElementById('global-settings-wrapper');

            /* v164: themed in-app confirm (replaces window.confirm — OS-styled
               English OK/Cancel even in Arabic/Kurdish). Promise-based. */
            let __confirmResolve = null;
            const __confirmQueue = []; /* v175: overlapping confirms queue instead of overwriting the resolver (the first promise hung forever) */
            function __openConfirm(message, resolve) {
                const ov = document.getElementById('confirm-overlay');
                const msg = document.getElementById('confirm-message');
                if (!ov || !msg) { resolve(true); return; }
                msg.textContent = message;
                __confirmResolve = resolve;
                ov.classList.remove('hidden');
                const cancelBtn = document.getElementById('confirm-cancel-btn');
                if (cancelBtn) { try { cancelBtn.focus(); } catch (e) {} }
            }
            function confirmApp(message) {
                return new Promise((resolve) => {
                    if (__confirmResolve) { __confirmQueue.push([message, resolve]); return; } /* v175: one dialog at a time */
                    __openConfirm(message, resolve);
                });
            }
            function __closeConfirm(val) {
                const ov = document.getElementById('confirm-overlay');
                if (ov) ov.classList.add('hidden');
                const r = __confirmResolve; __confirmResolve = null;
                if (r) r(val);
                if (__confirmQueue.length) { const __nxt = __confirmQueue.shift(); __openConfirm(__nxt[0], __nxt[1]); } /* v175: next queued confirm takes the stage */
            }
            document.getElementById('confirm-ok-btn')?.addEventListener('click', () => __closeConfirm(true));
            document.getElementById('confirm-cancel-btn')?.addEventListener('click', () => __closeConfirm(false));
            document.getElementById('confirm-overlay')?.addEventListener('click', (e) => { if (e.target && e.target.id === 'confirm-overlay') __closeConfirm(false); });
            document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && __confirmResolve) __closeConfirm(false); });
            window.__confirmApp = confirmApp;

            /* v164: quiet "Prices set in Project settings · Edit" note for
               result cards whose prices auto-fill from Project settings. */
            window.__settingsPriceNote = (T, ids) => {
                const anySet = (ids || []).some(id => { const el = document.getElementById(id); return !!el && el.value.trim() !== ''; });
                if (!anySet) return '';
                return `<p class="result-scope-note settings-price-note">${T.pricesFromSettings || 'Prices set in Project settings'} · <a href="#" data-open-settings>${T.pricesEdit || 'Edit'}</a></p>`;
            };
            document.addEventListener('click', (e) => {
                const a = e.target.closest && e.target.closest('[data-open-settings]');
                if (!a) return;
                e.preventDefault();
                if (window.openTool) window.openTool('settings');
            });

            function showError(message, fieldIds) {
                /* Language-switch recalculation of already-valid results must
                   never raise a validation popup — a tool whose inputs were
                   emptied keeps its old card instead. */
                if (window.__langRecalc) return;
                errorMessage.textContent = message;
                errorBox.classList.remove('hidden');
                errorBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
                /* v162 bug 5: mark the offending fields (red ring via .input-error)
                   and focus the first one, instead of only showing the banner. */
                document.querySelectorAll('.input-error').forEach(el => { el.classList.remove('input-error'); el.removeAttribute('aria-invalid'); const nf0 = el.closest && el.closest('.num-field'); if (nf0) nf0.classList.remove('num-error'); }); // v163: also un-ring the stepper group
                const ids = !fieldIds ? [] : (Array.isArray(fieldIds) ? fieldIds : [fieldIds]);
                let firstBad = null, firstAny = null; { const __isVis = (el) => { let n = el; while (n) { if (n.classList && n.classList.contains('hidden')) return false; if (n.tagName === 'DETAILS' && !n.open) return false; n = n.parentElement; } return true; }; const __vis = ids.filter(id => { const el = document.getElementById(id); return el && __isVis(el); }); if (__vis.length) { ids.length = 0; ids.push(...__vis); } } /* v165: ring only visible active-mode fields; all-hidden falls back to every id */
                ids.forEach(id => { const el = document.getElementById(id); if (el) { const __det = el.closest && el.closest('details'); if (__det) __det.open = true; /* v165: surface fields buried in collapsed sections (dry factor) */ el.classList.add('input-error'); el.setAttribute('aria-invalid', 'true'); const nf = el.closest && el.closest('.num-field'); if (nf) nf.classList.add('num-error'); /* v163: the ring must show on the grouped stepper box (the inner input's own ring is clipped) */ if (!firstAny) firstAny = el; if (!firstBad && (el.offsetParent !== null || (el.getClientRects && el.getClientRects().length))) firstBad = el; } }); // v163: focus the first VISIBLE bad field (mode-hidden inputs are skipped)
                const focusEl = firstBad || firstAny;
                if (focusEl) { try { focusEl.focus({ preventScroll: true }); } catch (e) {} }
            }
            document.addEventListener('input', (e) => { const t = e.target; if (t && t.classList && t.classList.contains('input-error')) { t.classList.remove('input-error'); t.removeAttribute('aria-invalid'); const nf = t.closest && t.closest('.num-field'); if (nf) nf.classList.remove('num-error'); } }); // v162+v163: fixing a field clears its mark + group ring

            closeErrorBtn.addEventListener('click', () => { errorBox.classList.add('hidden'); document.querySelectorAll('.input-error').forEach(el => { el.classList.remove('input-error'); el.removeAttribute('aria-invalid'); }); document.querySelectorAll('.num-error').forEach(el => el.classList.remove('num-error')); }); // v162+v163: closing the banner clears field marks + rings

            tabs.forEach(tab => {
                tab.addEventListener('click', () => {
                    if (navigator.vibrate) navigator.vibrate(30);
                    if (typeof loadCalc === 'function') loadCalc(tab.dataset.tab).catch(() => {});
                    tabs.forEach(item => item.classList.remove('tab-active'));
                    tabContents.forEach(content => content.classList.add('hidden'));
                    
                    tab.classList.add('tab-active');
                    const activeTabContent = document.getElementById(tab.dataset.tab);
                    activeTabContent.classList.remove('hidden');
                    
                    // Global settings remain outside every calculator form so Reset cannot change them.
                    if (globalSettingsWrapper) globalSettingsWrapper.classList.add('hidden');
                    // v112: leaving Project settings via a tab must restore the
                    // normal calculator view (metric grid was stuck hidden).
                    body.classList.remove('view-settings');
                    // v112: the back-bar title must follow the tab the user
                    // actually picked. It used to be set only by openTool()
                    // (home tiles / bottom nav), so switching with the tab bar
                    // kept the previous tool's name — e.g. said شیش while
                    // کارێ ئەردی was the open calculator.
                    if (calcBackTitle) {
                        const tElTab = tab.querySelector('[data-lang]');
                        calcBackTitle.dataset.langKey = tElTab ? tElTab.getAttribute('data-lang') : '';
                        calcBackTitle.textContent = (tElTab?.textContent || '').trim() || tab.dataset.tab;
                    }
                    errorBox.classList.add('hidden');
                });
            });


            // ------------------------------------------------------------------
            // Home screen: big tiles open a calculator; the back bar returns home.
            // ------------------------------------------------------------------
            const homeScreen = document.getElementById('home-screen');
            const calcBackTitle = document.getElementById('calc-back-title');
            const tabList = Array.from(tabs);

            let toolBeforeSettings = null;
            const goHome = () => {
                body.classList.add('view-home');
                body.classList.remove('view-settings');
                toolBeforeSettings = null;
                homeScreen?.classList.remove('hidden');
                tabList.forEach(t => t.classList.remove('tab-active'));
                tabContents.forEach(c => c.classList.add('hidden'));
                if (globalSettingsWrapper) globalSettingsWrapper.classList.add('hidden');
                errorBox.classList.add('hidden');
                window.scrollTo({ top: 0, behavior: 'smooth' });
            };

            const openTool = (toolId) => {
                body.classList.remove('view-home');
                homeScreen?.classList.add('hidden');
                const T9 = translations[localStorage.getItem('language') || 'en'] || {};
                if (toolId === 'settings') {
                    // Project settings is its own screen (back bar + bottom nav).
                    // Remember where the user came from so closing can return there.
                    const activeTab = tabList.find(t => t.classList.contains('tab-active'));
                    if (activeTab) toolBeforeSettings = activeTab.dataset.tab;
                    else if (!body.classList.contains('view-settings')) toolBeforeSettings = null;
                    body.classList.add('view-settings');
                    tabList.forEach(t => t.classList.remove('tab-active'));
                    tabContents.forEach(c => c.classList.add('hidden'));
                    if (globalSettingsWrapper) globalSettingsWrapper.classList.remove('hidden');
                    if (calcBackTitle) { calcBackTitle.dataset.langKey = 'workspaceSettings'; calcBackTitle.textContent = T9.workspaceSettings || 'Project settings'; }
                } else {
                    body.classList.remove('view-settings');
                    if (globalSettingsWrapper) globalSettingsWrapper.classList.add('hidden');
                    const target = tabList.find(t => t.dataset.tab === toolId);
                    if (!target) return;
                    target.click();                       // reuse the existing tab logic
                    if (calcBackTitle) {
                        const tEl9 = target.querySelector('[data-lang]');
                        calcBackTitle.dataset.langKey = tEl9 ? tEl9.getAttribute('data-lang') : '';
                        calcBackTitle.textContent = (tEl9?.textContent || '').trim() || toolId;
                    }
                }
                errorBox.classList.add('hidden');
                window.scrollTo({ top: 0, behavior: 'smooth' });
            };
            window.openTool = openTool;

            document.querySelectorAll('.app-tile').forEach(tile => {
                tile.addEventListener('click', () => {
                    if (navigator.vibrate) navigator.vibrate(20);
                    if (tile.dataset.goto === 'grandtotal') { if (window.openGrandTotal) window.openGrandTotal(); } // v160: 6th home tile opens the combined order (not a tab)
                    else openTool(tile.dataset.goto);
                });
            });
            document.getElementById('back-home-btn')?.addEventListener('click', () => {
                if (navigator.vibrate) navigator.vibrate(20);
                goHome();
            });

            // Closing the settings screen returns to the tool the user was using;
            // when settings were opened from the home screen it returns home.
            const closeSettings = () => {
                if (globalSettingsWrapper) globalSettingsWrapper.classList.add('hidden');
                body.classList.remove('view-settings');
                const back = toolBeforeSettings;
                toolBeforeSettings = null;
                if (back) openTool(back);
                else goHome();
            };
            /* ===== Project Grand Total: one combined purchase order across all tools ===== */
            function collectGrandTotals(match, onlyTool) {
                // v118 (user request): onlyTool limits the aggregation to ONE tool's
                // session rows, so the purchase order can show what to buy for
                // every material separately.
                const pick = (arr, id) => (onlyTool && onlyTool !== id) ? [] : (match ? (arr || []).filter(match) : (arr || []));
                const tot = { cementBags: 0, cementKg: 0, cementMixed: false, sand: 0, aggregate: 0, glueBags: 0, glueKg: 0, glueMixed: false, blocks: 0, bricks: 0, steelKg: 0, formwork: 0, excavation: 0, backfill: 0, loads: 0, loadsExc: 0, loadsFill: 0, looseExc: 0, looseFill: 0, readyMixM3: 0, readyMixTrucks: 0 }; // v153: ready-mix totals
                const sizes = { cement: {}, glue: {} };
                // Bags of different sizes cannot be summed as a bare count — keep
                // each row's ordered mass (bags × the size used in that calculation).
                const addCement = (n) => { const b = n.cementBags || 0; if (b > 0) { const k = n.cementBagKg || getCementBagMass(); tot.cementBags += b; tot.cementKg += b * k; sizes.cement[k] = 1; } };
                const addGlue = (n) => { const b = n.glueBags || 0; if (b > 0) { const k = n.glueBagKg || 25; tot.glueBags += b; tot.glueKg += b * k; sizes.glue[k] = 1; } };
                const byDia = {};
                pick(sessionResults.concrete, 'concrete').forEach(r => { const n = r.nums || {}; addCement(n); tot.sand += n.sand || 0; tot.aggregate += n.aggregate || 0; tot.formwork += n.formworkArea || 0; tot.readyMixM3 += n.readyMixM3 || 0; tot.readyMixTrucks += n.readyMixTrucks || 0; }); // v153
                pick(sessionResults.blocks, 'blocks').forEach(r => { const n = r.nums || {}; tot.blocks += n.blocks || 0; addCement(n); tot.sand += n.sand || 0; addGlue(n); });
                pick(sessionResults.bricks, 'bricks').forEach(r => { const n = r.nums || {}; tot.bricks += n.bricks || 0; addCement(n); tot.sand += n.sand || 0; });
                pick(sessionResults.steel, 'steel').forEach(r => {
                    const n = r.nums || {};
                    tot.steelKg += n.weightKg || 0;
                    Object.keys(n.byDiameter || {}).forEach(d => {
                        const e = byDia[d] || (byDia[d] = { weight: 0, bars: 0 });
                        e.weight += n.byDiameter[d].weight; e.bars += n.byDiameter[d].bars;
                    });
                });
                pick(sessionResults.earthwork, 'earthwork').forEach(r => {
                    const n = r.nums || {};
                    if (n.mode === 'backfill') { tot.backfill += n.volume || 0; tot.loadsFill += n.loads || 0; tot.looseFill += n.loose || 0; }
                    else { tot.excavation += n.volume || 0; tot.loadsExc += n.loads || 0; tot.looseExc += n.loose || 0; }
                    tot.loads += n.loads || 0;
                });
                tot.cementMixed = Object.keys(sizes.cement).length > 1;
                tot.glueMixed = Object.keys(sizes.glue).length > 1;
                return { tot, byDia };
            }
            /* v163: one cost summary shared by the on-screen Grand Total, its
               WhatsApp text and its PDF (v162 only the modal showed money).
               Completeness is judged over ALL session rows (v175): an unpriced
               tool stores cost=null + costComplete=false and must turn the
               label partial, never a bare "Total cost". */
            function buildGrandTotalCost(T) {
                const all = [].concat(sessionResults.concrete, sessionResults.blocks, sessionResults.bricks, sessionResults.steel, sessionResults.earthwork); // v165: money rows use formatMoney below (toFixed(2) printed "14850000.00")
                const pricedNums = all.filter(a => a && a.nums && typeof a.nums.cost === 'number').map(a => a.nums);
                const pricedNumsReal = pricedNums; /* v177: bogus zeros are null at the calc level now (mode-gated partials) — a numeric cost here is real, incl. an explicit partial 0 */
                if (!pricedNums.length) return null;
                const sumAll = pricedNums.reduce((s, n) => s + (n.cost || 0), 0);
                if (!pricedNums.some(n => n.costComplete) && sumAll <= 0 && !pricedNums.some(n => n.cost === 0)) return null; /* v177: an explicit partial 0 still renders the money block */
                const allNums175 = all.filter(a => a && a.nums).map(a => a.nums); /* v175 */
                const label = allNums175.some(n => n.costComplete === false) ? (T.partialSubtotal || T.grandTotalCostLabel) : T.grandTotalCostLabel; // v175: null-cost unpriced rows count as incomplete (was: judged only over numeric-cost entries)
                const byCur = {};
                pricedNumsReal.forEach(n => { const c = n.costCur || ''; byCur[c] = (byCur[c] || 0) + (n.cost || 0); });
                const rows = Object.keys(byCur).map(c => ['', /* v177: rows carry no label — the total label heads the block once (no duplication); formatMoney already includes the currency */ `${c}${formatMoney(byCur[c], c)}`.trim()]); // v165+v169: formatMoney carries the number (IQD integers, space after sign); currency rides the value ONCE as a prefix like cards/Summary (was: label "(EUR)" + suffix = double print)ped, no ".00"
                return { label, rows };
            }
            function buildGrandTotalHTML() {
                const lang = localStorage.getItem('language') || 'en';
                const T = translations[lang];
                const all = [].concat(sessionResults.concrete, sessionResults.blocks, sessionResults.bricks, sessionResults.steel, sessionResults.earthwork);
                const heading = `<h2 id="grandtotal-title" class="text-lg font-bold header-title mb-2">${T.grandTotalTitle}</h2><p class="text-xs mb-3" style="color:#52656b;">${T.grandTotalHint}</p>`;
                if (!all.length) return `${heading}<p class="text-sm" style="color:#52656b;">${T.grandTotalEmpty}</p>${contactFooterHTML()}`;
                const fmt = (v) => (Math.round(100 * v) / 100).toFixed(2);
                const row = (a, b) => `<tr><td style="padding:6px 8px;border:1px solid #c9d7dc;">${a}</td><td style="padding:6px 8px;border:1px solid #c9d7dc;font-weight:600;">${b}</td></tr>`;
                const groupBlock = (match, onlyTool) => {
                    const { tot, byDia } = collectGrandTotals(match, onlyTool);
                    const diaRows = Object.keys(byDia).map(Number).sort((a, b) => b - a).map((d) => row(`<bdi dir="ltr">Ø${d} mm</bdi>`, `${fmt(byDia[d].weight)} ${T.kgUnit} ≈ ${formatQty(byDia[d].bars)} ${T.barsLabel}`)).join('');
                    return `
    <table style="width:100%;border-collapse:collapse;"><tbody>
        ${tot.cementBags > 0 ? row(T.cementBags, tot.cementMixed ? `${fmt(tot.cementKg / 1000)} ${T.tonnesWord} ≈ ${Math.ceil(tot.cementKg / getCementBagMass())} ${unitOf(Math.ceil(tot.cementKg / getCementBagMass()), T.bagUnitOne, T.bagsWord, T.bagsDualWord, T.bagsAccWord) /* v169 */}` : `${Math.round(tot.cementBags)} ${unitOf(Math.round(tot.cementBags), T.bagUnitOne, T.bagsWord, T.bagsDualWord, T.bagsAccWord)}`) : ''}
        ${tot.sand > 0 ? row(T.sand, `${fmt(tot.sand)} m³`) : ''}
        ${tot.aggregate > 0 ? row(T.aggregate, `${fmt(tot.aggregate)} m³`) : ''}
        ${tot.readyMixM3 > 0 ? row(T.readyMixOrdered, `${fmt(tot.readyMixM3)} m³`) : ''}
        ${tot.readyMixTrucks > 0 ? row(T.readyMixTrucks, formatQty(tot.readyMixTrucks)) : ''}
        ${tot.formwork > 0 ? row(T.formworkArea, `${fmt(tot.formwork)} m²`) : ''}
        ${tot.glueBags > 0 ? row(T.glueAdhesive, tot.glueMixed ? `${fmt(tot.glueKg)} ${T.kgUnit}` : `${Math.round(tot.glueBags)} ${unitOf(Math.round(tot.glueBags), T.bagUnitOne, T.bagsWord, T.bagsDualWord, T.bagsAccWord)}`) : ''}
        ${tot.blocks > 0 ? row(T.totalBlocks, `${unitQty(tot.blocks, T.pcUnitOne, T.piecesWord, T.piecesDualWord, T.piecesAccWord)}`) : ''}
        ${tot.bricks > 0 ? row(T.totalBricks, `${unitQty(tot.bricks, T.pcUnitOne, T.piecesWord, T.piecesDualWord, T.piecesAccWord)}`) : ''}
        ${tot.steelKg > 0 ? row(T.totalWeight, `${fmt(tot.steelKg)} ${T.kgUnit} (${fmt(tot.steelKg / 1000)} ${T.tonnesWord})`) : ''}
    </tbody></table>
    ${diaRows ? `<h4 class="text-sm font-semibold header-title mt-3 mb-1">${T.gtPerDiameter}</h4>
    <table style="width:100%;border-collapse:collapse;"><tbody>${diaRows}</tbody></table>` : ''}
    ${tot.excavation > 0 ? `<h4 class="text-sm font-semibold header-title mt-3 mb-1">${T.excavationMode}</h4>
    <table style="width:100%;border-collapse:collapse;"><tbody>
        ${row(T.excavationVolume, `${fmt(tot.excavation)} m³`)}
        ${tot.loadsExc > 0 ? row(T.truckLoads, formatQty(tot.loadsExc)) : ''}
    </tbody></table>` : ''}
    ${tot.backfill > 0 ? `<h4 class="text-sm font-semibold header-title mt-3 mb-1">${T.backfillMode}</h4>
    <table style="width:100%;border-collapse:collapse;"><tbody>
        ${row(T.compactedVolume, `${fmt(tot.backfill)} m³`)}
        ${tot.loadsFill > 0 ? row(T.truckLoads, formatQty(tot.loadsFill)) : ''}
    </tbody></table>` : ''}
    ${(tot.looseExc > 0 && tot.looseFill > 0) ? `<table style="width:100%;border-collapse:collapse;"><tbody>
        ${row(tot.looseExc >= tot.looseFill ? T.soilExport : T.soilImport, `${fmt(Math.abs(tot.looseExc - tot.looseFill))} m³`)}
    </tbody></table>` : ''}`;
                };
                const note = `<p class="text-xs mt-3" style="color:#52656b;">${T.gtSourceNote}</p>`;
                // v118 (user request): the order now shows what to buy FOR EVERY
                // MATERIAL — a section per tool that has session rows — followed by
                // the combined Grand total when more than one material has orders.
                const toolOrder = [['concrete', T.tabConcrete], ['blocks', T.tabBlocks], ['bricks', T.tabBricks], ['steel', T.tabSteel], ['earthwork', T.tabEarthwork]];
                const withRows = toolOrder.filter(([id]) => (sessionResults[id] || []).length);
                // v121 (user report): tool sections stay h3; the sub-headings
                // INSIDE a section (Excavation (swell), Backfill (compaction),
                // Steel by diameter) are h4 at text-sm — before, "Earth Work" and
                // "Excavation (swell)" (and "Grand total" vs "Excavation (swell)")
                // were identical <h3> headings of the same size.
                const section = (label, body) => `<h3 class="text-base font-semibold header-title mt-3 mb-1">${label}</h3>${body}`;
                let bodyHtml = '';
                if (withRows.length > 1) {
                    bodyHtml = withRows.map(([id, label]) => section(label, groupBlock(null, id))).join('')
                        + section(T.quoteTotalLabel, groupBlock(null, null));
                } else if (withRows.length === 1) {
                    bodyHtml = section(withRows[0][1], groupBlock(null, withRows[0][0]));
                } else {
                    bodyHtml = groupBlock(null);
                }
                /* v162+v163: combined money total (shared helper — same rows
                   feed the modal, WhatsApp and PDF). */
                let costHtml = '';
                const gtCostH = buildGrandTotalCost(T);
                if (gtCostH) {
                    const costRows = gtCostH.rows.map(r => row(r[0], r[1])).join('');
                    costHtml = section(gtCostH.label, `<table style="width:100%;border-collapse:collapse;"><tbody>${costRows}</tbody></table>`);
                }
                return `${heading}${bodyHtml}${costHtml}${note}${contactFooterHTML()}`;
            }
            /* ===== v119 (user-approved): contact — Instagram name =====
               Typed ONCE in the ☰ menu (Contact section) and saved on the
               phone; printed at the bottom of every shared document — Summary,
               PDF, WhatsApp, print. Empty by default (v112 opens empty): until
               the user types a name, NOTHING is shown anywhere. */
            const CONTACT_KEY = 'estimatorContactInstagram';
            // v151: starts EMPTY — the v120 prefilled handle is no longer
            // stamped on shared documents. Type your name once in Project
            // settings and it is stored on this phone like before; clearing
            // the field stores '' which hides the footer again.
            const CONTACT_DEFAULT = 'rezan_salih_enginner'; // v154: prefilled default (user-confirmed handle, v120 record) — clearing the menu field stores '' and hides it again
            function contactInstagram() {
                try {
                    const v = localStorage.getItem(CONTACT_KEY);
                    if (v !== null) return v.trim();
                } catch (e) {}
                return CONTACT_DEFAULT;
            }
            function contactHandle() {
                // accept '@name', 'name' or a pasted instagram.com URL
                let v = contactInstagram();
                v = v.replace(/^(?:https?:\/\/)?(?:(?:www|m)\.)?instagram\.com\//i, '') /* v178: also strip m.instagram.com pasted links */.replace(/[?#].*$/, '').replace(/\/+$/, '');
                v = v.replace(/^@+/, '').trim();
                return v;
            }
            function contactEsc(t) {
                return String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
            }
            function contactFooterText() {
                const h = contactHandle();
                return h ? `Instagram: @${h}` : '';
            }
            function contactFooterHTML() {
                const h = contactHandle();
                return h ? `<div class="doc-contact-foot">Instagram: <strong>@${contactEsc(h)}</strong></div>` : '';
            }
            // presentation layer (app-ui) reuses the same normalisation
            window.__contactFooterText = contactFooterText;
            function refreshContactFooters() {
                const h = contactHandle();
                const qf = document.getElementById('quote-contact-footer');
                if (qf) {
                    if (h) { qf.innerHTML = `Instagram: <strong>@${contactEsc(h)}</strong>`; qf.classList.remove('hidden'); }
                    else { qf.innerHTML = ''; qf.classList.add('hidden'); }
                }
                /* v154: keep the ☰ Open button + Home contact card in sync — Open is
                   disabled while empty, the Home link hides until a handle exists. */
                const openBtn = document.getElementById('contact-instagram-open-btn');
                if (openBtn) openBtn.disabled = !h;
                const homeLink = document.getElementById('home-contact-link');
                const homeHandle = document.getElementById('home-instagram-handle');
                if (homeHandle) homeHandle.textContent = h ? '@' + h : '';
                if (homeLink) { homeLink.href = h ? `https://www.instagram.com/${encodeURIComponent(h)}/` : '#'; homeLink.classList.toggle('hidden', !h); }
            }
            function buildGrandTotalWhatsAppText() {
                const lang = localStorage.getItem('language') || 'en';
                const T = translations[lang];
                const fmt = (v) => (Math.round(100 * v) / 100).toFixed(2);
                const bagKg = getCementBagMass();
                const lines = [`*${T.grandTotalTitle}*`];
                lines.push(`${T.quoteDateLabel}: ${new Date().toLocaleDateString()}`);
                lines.push(`${T.currencySymbol}: ${getCurrency()}`);
                lines.push('');
                const body = (match, onlyTool) => {
                    const { tot, byDia } = collectGrandTotals(match, onlyTool);
                    const out = [];
                    if (tot.cementBags > 0) out.push(tot.cementMixed ? `${T.cementBags}: ${fmt(tot.cementKg / 1000)} ${T.tonnesWord} ≈ ${Math.ceil(tot.cementKg / bagKg)} ${unitOf(Math.ceil(tot.cementKg / bagKg), T.bagUnitOne, T.bagsWord, T.bagsDualWord, T.bagsAccWord)}` : `${T.cementBags}: ${Math.round(tot.cementBags)} ${unitOf(Math.round(tot.cementBags), T.bagUnitOne, T.bagsWord, T.bagsDualWord, T.bagsAccWord)} (${fmt(tot.cementKg / 1000)} ${T.tonnesWord})`);
                    if (tot.sand > 0) out.push(`${T.sand}: ${fmt(tot.sand)} m³`);
                    if (tot.aggregate > 0) out.push(`${T.aggregate}: ${fmt(tot.aggregate)} m³`);
                    if (tot.readyMixM3 > 0) out.push(`${T.readyMixOrdered}: ${fmt(tot.readyMixM3)} m³`); // v153
                    if (tot.readyMixTrucks > 0) out.push(`${T.readyMixTrucks}: ${formatQty(tot.readyMixTrucks)}`);
                    if (tot.formwork > 0) out.push(`${T.formworkArea}: ${fmt(tot.formwork)} m²`);
                    if (tot.glueBags > 0 || tot.blocks > 0 || tot.bricks > 0) {
                        out.push('');
                        if (tot.blocks > 0) out.push(`${T.totalBlocks}: ${unitQty(tot.blocks, T.pcUnitOne, T.piecesWord, T.piecesDualWord, T.piecesAccWord)}`);
                        if (tot.bricks > 0) out.push(`${T.totalBricks}: ${unitQty(tot.bricks, T.pcUnitOne, T.piecesWord, T.piecesDualWord, T.piecesAccWord)}`);
                        if (tot.glueBags > 0) out.push(`${T.glueAdhesive}: ${tot.glueMixed ? `${fmt(tot.glueKg)} ${T.kgUnit}` : `${Math.round(tot.glueBags)} ${unitOf(Math.round(tot.glueBags), T.bagUnitOne, T.bagsWord, T.bagsDualWord, T.bagsAccWord)}`}`);
                    }
                    if (tot.steelKg > 0) {
                        out.push('');
                        out.push(`${T.totalWeight}: ${fmt(tot.steelKg)} ${T.kgUnit} (${fmt(tot.steelKg / 1000)} ${T.tonnesWord})`);
                        Object.keys(byDia).map(Number).sort((a, b) => b - a).forEach((d) => {
                            out.push(`- Ø${d} mm: ${fmt(byDia[d].weight)} ${T.kgUnit} ≈ ${formatQty(byDia[d].bars)} ${T.barsLabel}`);
                        });
                    }
                    if (tot.excavation > 0) {
                        out.push('');
                        out.push(`${T.excavationMode}: ${T.excavationVolume} ${fmt(tot.excavation)} m³`);
                        if (tot.loadsExc > 0) out.push(`${T.truckLoads}: ${formatQty(tot.loadsExc)}`);
                    }
                    if (tot.backfill > 0) {
                        out.push('');
                        out.push(`${T.backfillMode}: ${T.compactedVolume} ${fmt(tot.backfill)} m³`);
                        if (tot.loadsFill > 0) out.push(`${T.truckLoads}: ${formatQty(tot.loadsFill)}`);
                    }
                    if (tot.looseExc > 0 && tot.looseFill > 0) out.push(`${tot.looseExc >= tot.looseFill ? T.soilExport : T.soilImport}: ${fmt(Math.abs(tot.looseExc - tot.looseFill))} m³`);
                    return out;
                };
                // v118 (user request): one section per material with orders,
                // then the combined Grand total when several materials have orders.
                const toolOrder = [['concrete', T.tabConcrete], ['blocks', T.tabBlocks], ['bricks', T.tabBricks], ['steel', T.tabSteel], ['earthwork', T.tabEarthwork]];
                const withRows = toolOrder.filter(([id]) => (sessionResults[id] || []).length);
                if (withRows.length > 1) {
                    withRows.forEach(([id, label]) => {
                        const b = body(null, id);
                        if (b.length) { lines.push(''); lines.push(`*${label}*`); lines.push(...b); }
                    });
                    lines.push('');
                    lines.push(`*${T.quoteTotalLabel}*`);
                    lines.push(...body(null, null));
                } else if (withRows.length === 1) {
                    lines.push('');
                    lines.push(`*${withRows[0][1]}*`);
                    lines.push(...body(null, withRows[0][0]));
                } else {
                    lines.push(...body(null));
                }
                const gtCostW = buildGrandTotalCost(T); // v163: the money total travels with the WhatsApp order too
                if (gtCostW) { lines.push(''); lines.push(`*${gtCostW.label}*`); gtCostW.rows.forEach(r => lines.push(r[0] ? `${r[0]}: ${r[1]}` : r[1])); /* v177: no empty currency label */ }
                const cfLine = contactFooterText();
                if (cfLine) { lines.push(''); lines.push(cfLine); }
                return lines.join('\n');
            }
            const safeName = (t) => String(t || '').replace(/[\\/:*?"<>|]/g, '').replace(/\s+/g, '_').replace(/^_+|_+$/g, '') || 'estimate';
            const PDF_M = 36;
            const pdfFont = (size, bold) => `${bold ? 700 : 400} ${Math.round(96 * size / 72)}px Vazirmatn, sans-serif`;
            const pdfWrite = (doc, text, x, y, opts) => {
                opts = opts || {};
                const size = opts.size || 10;
                const bold = !!opts.bold;
                const align = opts.align || 'left';
                text = String(text == null ? '' : text);
                const w = ((txt, sz, bd) => {
                    const t2 = String(txt == null ? '' : txt);
                    try {
                        const ctx = document.createElement('canvas').getContext('2d');
                        if (ctx) { const __latin = !/[^\u0000-\u00FF]/.test(t2); /* v177: jsPDF draws Latin-1 with helvetica — measure with helvetica metrics and no canvas pad, or right-aligned amounts shift left */ ctx.font = __latin ? `${bd ? 700 : 400} ${Math.round(96 * sz / 72)}px Helvetica, Arial, sans-serif` : pdfFont(sz, bd); ctx.direction = document.documentElement.dir || 'ltr'; return 72 * (ctx.measureText(t2).width + (__latin ? 0 : 8)) / 96; } /* v165: +8 matches the canvas pad (canvas-drawn runs only) */
                    } catch (e) {}
                    return t2.length * sz * 0.5;
                })(text, size, bold);
                const tx = align === 'right' ? x - w : align === 'center' ? x - w / 2 : x;
                // Latin-1 fits jsPDF's WinAnsi helvetica; anything beyond it (Arabic/Kurdish script,
                // the ≈ sign in bar totals, ✓ marks, — dashes) has no WinAnsi code and would print
                // as a broken glyph — draw those runs on a canvas and embed them as an image instead.
                if (/[^\u0000-\u00FF]/.test(String(text || ''))) {
                    try {
                        const cv = document.createElement('canvas');
                        const scale = 2;
                        const ctx = cv.getContext('2d');
                        if (ctx) {
                            ctx.font = pdfFont(size, bold); ctx.direction = document.documentElement.dir || 'ltr';
                            const cw = Math.ceil(ctx.measureText(text).width) + 8; // v163: +8 (was +4) so mixed RTL/LTR strings never clip their last glyph
                            const chh = Math.ceil(96 * size / 72 * 1.7);
                            cv.width = cw * scale;
                            cv.height = chh * scale;
                            const ctx2 = cv.getContext('2d');
                            ctx2.font = pdfFont(size, bold); ctx2.direction = document.documentElement.dir || 'ltr'; // v131: bidi order/punctuation for ar/ku/ks runs on the PDF canvas image
                            ctx2.fillStyle = '#000';
                            ctx2.textBaseline = 'middle';
                            // v121 bug fix (user report): the canvas is 2× for crispness
                            // but the text was drawn at the 1× font size without scaling
                            // the context — Arabic/Kurdish lines printed at roughly HALF
                            // size in the PDF. Scale the context, then draw in 1× units.
                            ctx2.scale(scale, scale);
                            ctx2.textAlign = 'left'; // v155: explicit — the default 'start' under rtl direction right-aligns at x=2 and grows left off-canvas (blank ar/ku/ks PDF lines)
                            ctx2.fillText(text, 2, chh / 2);
                            doc.addImage(cv.toDataURL('image/png'), 'PNG', tx, y - 0.9 * size, w, 72 * chh / 96);
                            return w;
                        }
                    } catch (e) {}
                }
                doc.setFont('helvetica', bold ? 'bold' : 'normal');
                doc.setFontSize(size);
                doc.text(text, tx, y);
                return w;
            };
            /* v126: word-wrap measured with the same canvas metrics pdfWrite
               renders with, so long item names/notes never bleed into the
               next column in either PDF. */
            const pdfTextWidth = (text, size, bold) => {
                const t2 = String(text == null ? '' : text);
                try {
                    const ctx = document.createElement('canvas').getContext('2d');
                    if (ctx) { ctx.font = pdfFont(size || 10, !!bold); ctx.direction = document.documentElement.dir || 'ltr'; return 72 * ctx.measureText(t2).width / 96; } // v131: match page direction
                } catch (e) {}
                return t2.length * (size || 10) * 0.5;
            };
            const pdfWrapLines = (text, maxW, size, bold) => {
                const words = String(text == null ? '' : text).split(/\s+/).filter(Boolean);
                if (!words.length) return [''];
                const lines = [];
                let cur = '';
                const pushWord = (w) => {
                    if (cur && pdfTextWidth(cur + ' ' + w, size, bold) > maxW) { lines.push(cur); cur = w; }
                    else cur = cur ? cur + ' ' + w : w;
                };
                words.forEach(w => {
                    if (pdfTextWidth(w, size, bold) <= maxW) { pushWord(w); return; }
                    /* single word wider than the column: hard-split it */
                    let chunk = '';
                    for (const ch of w) {
                        if (chunk && pdfTextWidth(chunk + ch, size, bold) > maxW) { pushWord(chunk); chunk = ch; }
                        else chunk += ch;
                    }
                    if (chunk) pushWord(chunk);
                });
                if (cur) lines.push(cur);
                return lines.length ? lines : [''];
            };
            const pdfNewDoc = (title) => {
                const J = window.jspdf && window.jspdf.jsPDF || window.jsPDF || null;
                if (!J) return null;
                const doc = new J({ unit: 'pt', format: 'a4', compress: true });
                doc.setProperties({ title: title || 'Material Estimator' });
                return doc;
            };
            const pdfSave = (doc, name) => { doc.save(name); };
            function downloadSummaryPdf(type) {
                const doc = pdfNewDoc('Summary');
                if (!doc) { window.print(); return; }
                try {
                    const T = translations[localStorage.getItem('language') || 'en'];
                    const rtl = (localStorage.getItem('language') || 'en') !== 'en';
                    if (!type || !(lastCalcData && lastCalcData[type])) type = (lastCalcData && lastCalcData.type) || type;
                    const res = lastCalcData && lastCalcData[type] || null;
                    const lines = (res && Array.isArray(res.quoteLines) ? res.quoteLines : []).filter((ln) => lineQty(ln) !== 0);
                    const savedPrices = __safeParse(quotePriceKey, {});
                    const meta = __safeParse(quoteMetaKey, {});
                    const cur = quoteCurrency();
                    const money = (v) => cur + formatMoney(v, cur);
                    const PW = 595.28, PH = 841.89, right = PW - PDF_M;
                    let y = 58;
                    pdfWrite(doc, T.quoteTitle, PW / 2, y, { size: 17, bold: true, align: 'center' });
                    y += 22;
                    pdfWrite(doc, `${T.quoteDateLabel}: ${new Date().toLocaleDateString()}`, rtl ? right : PDF_M, y, { align: rtl ? 'right' : 'left' });
                    y += 15;
                    const metaField = (text) => { pdfWrapLines(text, PW - PDF_M * 2, 10, false).forEach((ln) => { pdfWrite(doc, ln, rtl ? right : PDF_M, y, { align: rtl ? 'right' : 'left' }); y += 15; }); }; // v156: long project/client/contractor/contact/notes wrap inside the page instead of running off A4
                    if (meta.project) metaField(`${T.quoteProject}: ${meta.project}`);
                    if (meta.client) metaField(`${T.quoteClient}: ${meta.client}`);
                    if (meta.contractor) metaField(`${T.quoteContractor || 'Contractor'}: ${meta.contractor}`);
                    if (meta.contact) metaField(`${T.quoteContact}: ${meta.contact}`); // v152: contact + notes printed like the WhatsApp summary
                    if (meta.notes) metaField(`${T.quoteNotesLabel}: ${meta.notes}`);
                    y += 8;
                    const cols = [PDF_M, 268, 366, 471, right];
                    /* v126: RTL mirrors the column zones (Item far right …
                       Amount far left) instead of keeping LTR order. Zone
                       widths: Item 232, Qty 98, Price 105, Amount 88. */
                    const xItem = rtl ? right : cols[0];
                    const xQty = rtl ? right - (cols[1] - cols[0]) + 8 : cols[1]; // v168: the v163 8pt breathing gap is taken from the wide Item zone so Amount keeps its full LTR width (it was ending 8pt into the left margin)
                    const xPrice = rtl ? xQty - (cols[2] - cols[1]) : cols[3];
                    const xAmount = rtl ? xPrice - (cols[3] - cols[2]) : cols[4];
                    const itemAlign = rtl ? 'right' : 'left';
                    const drawHeader = () => {
                        doc.setDrawColor(90);
                        const ty = y;
                        pdfWrite(doc, T.quoteItemCol, xItem, ty, { bold: true, align: itemAlign });
                        pdfWrite(doc, T.quoteQtyCol, xQty, ty, { bold: true, align: itemAlign });
                        pdfWrite(doc, T.quotePriceCol, xPrice, ty, { bold: true, align: 'right' });
                        pdfWrite(doc, T.quoteAmountCol, xAmount, ty, { bold: true, align: 'right' });
                        y += 8;
                        doc.line(cols[0], y, cols[4], y);
                        y += 16;
                    };
                    drawHeader();
                    let total = 0, anyPrice = false, anyUnpriced = false; // v152: unpriced lines make the total partial
                    lines.forEach((line) => {
                        if (y > PH - 120) { doc.addPage(); y = 58; drawHeader(); }
                        const savedRaw = savedPrices[`${type}:${line.key !== undefined ? line.key : lines.indexOf(line)}`]; const remembered = Object.prototype.hasOwnProperty.call(savedPrices, `${type}:${line.key !== undefined ? line.key : lines.indexOf(line)}`) ? (savedRaw === null || savedRaw === '' || !Number.isFinite(Number(savedRaw)) ? null : Number(savedRaw)) : undefined; /* v165: a consciously cleared price (saved null) stays cleared -- no resurrection from settings */
                        const priceRaw = remembered !== undefined ? remembered : (line.unitPrice === undefined ? null : line.unitPrice);
                        const hasPrice = priceRaw !== null && priceRaw !== undefined && priceRaw !== '';
                        const qty = lineQty(line);
                        const amount = hasPrice && qty !== null ? Number(priceRaw) * qty : null;
                        if (amount !== null) { total += amount; anyPrice = true; } else anyUnpriced = true;
                        const itemLines = pdfWrapLines(localizeCell(stripTags(line.item)), Math.max(40, (rtl ? right - xQty : cols[1] - cols[0]) - 6), 10, false); // v168: wrap to the actual (mirrored) Item zone
                        const qtyLines = pdfWrapLines(localizeCell(line.qty), Math.max(30, cols[2] - cols[1] - 6), 10, false);
                        const rowLines = Math.max(itemLines.length, qtyLines.length);
                        itemLines.forEach((lt, li) => pdfWrite(doc, lt, xItem, y + li * 13, { align: itemAlign }));
                        qtyLines.forEach((lt, li) => pdfWrite(doc, lt, xQty, y + li * 13, { align: itemAlign }));
                        const __priceTxt = hasPrice ? money(Number(priceRaw)) : ''; const __priceZone = Math.abs(cols[3] - cols[2]) - 4; let __psz = 10; while (__psz > 7 && pdfTextWidth(__priceTxt, __psz, false) > __priceZone) __psz -= 0.5; /* v175: unit price shrinks to fit its column like amounts */
                        pdfWrite(doc, __priceTxt, xPrice, y, { align: 'right', size: __psz });
                        const __amtTxt = amount === null ? '' : money(amount); if (__amtTxt) { const __zoneW = cols[4] - cols[3] - 4; let __sz = 10; while (__sz > 7 && pdfTextWidth(__amtTxt, __sz, false) > __zoneW) __sz -= 0.5; if (pdfTextWidth(__amtTxt, __sz, false) <= __zoneW) pdfWrite(doc, __amtTxt, xAmount, y, { align: 'right', size: __sz }); else pdfWrite(doc, __amtTxt, rtl ? PDF_M : xAmount, y, { align: rtl ? 'left' : 'right', size: 7 }); } // v170: shrink-to-fit inside the Amount zone (was: left-aligned at the margin, running under neighbouring columns)
                        doc.setDrawColor(210);
                        doc.line(cols[0], y + (rowLines - 1) * 13 + 6, cols[4], y + (rowLines - 1) * 13 + 6);
                        y += (rowLines - 1) * 13 + 20;
                    });
                    y += 6;
                    pdfWrite(doc, anyUnpriced ? T.partialSubtotal : T.quoteTotalLabel, rtl ? right : cols[3] - 100, y, { bold: true, align: 'right' }); // v152: partial label when lines are unpriced
                    /* v153: in RTL the amount zone ends at xAmount (124pt) — a long
                       "Cost not entered" right-aligned there would start left of
                       the margin and clip; draw it left-aligned at the margin. */
                    const __footTxt = anyPrice ? money(total) : T.costNotEntered; const __footZone = cols[4] - cols[3] - 4; let __fsz = 10; while (__fsz > 7 && pdfTextWidth(__footTxt, __fsz, true) > __footZone) __fsz -= 0.5; /* v174: footer total shrinks like row amounts */
                    pdfWrite(doc, __footTxt, (!anyPrice && rtl) ? PDF_M : (rtl ? xAmount : cols[4]), y, { bold: true, size: __fsz, align: (!anyPrice && rtl) ? 'left' : 'right' });
                    y = PH - 92;
                    doc.setDrawColor(23);
                    doc.line(cols[0], y, cols[0] + 180, y);
                    doc.line(cols[4] - 180, y, cols[4], y);
                    pdfWrite(doc, T.quoteSignContractor, cols[0] + 90, y + 16, { align: 'center' });
                    pdfWrite(doc, T.quoteSignClient, cols[4] - 90, y + 16, { align: 'center' });
                    const cfSum = contactFooterText();
                    if (cfSum) pdfWrite(doc, cfSum, PW / 2, PH - 30, { align: 'center', size: 9.5 });
                    pdfSave(doc, `${safeName(meta.project || T.summary || 'Summary')}_summary.pdf`);
                } catch (e) { window.print(); }
            }
            const downloadProjectPdf = () => {
                const doc = pdfNewDoc('Project Total');
                if (!doc) { window.print(); return; }
                try {
                    const T = translations[localStorage.getItem('language') || 'en'];
                    const rtl = (localStorage.getItem('language') || 'en') !== 'en';
                    const PW = 595.28, PH = 841.89, right = PW - PDF_M;
                    const meta = __safeParse(quoteMetaKey, {});
                    const fmt = (v) => (Math.round(100 * v) / 100).toFixed(2);
                    const bagKg = getCementBagMass();
                    let y = 58;
                    pdfWrite(doc, T.grandTotalTitle, PW / 2, y, { size: 17, bold: true, align: 'center' });
                    y += 22;
                    pdfWrite(doc, `${T.quoteDateLabel}: ${new Date().toLocaleDateString()}`, rtl ? right : PDF_M, y, { align: rtl ? 'right' : 'left' });
                    y += 24;
                    const metaFieldGt = (text) => { pdfWrapLines(text, PW - PDF_M * 2, 10, false).forEach((ln) => { pdfWrite(doc, ln, rtl ? right : PDF_M, y, { align: rtl ? 'right' : 'left' }); y += 15; }); }; // v156: wrapped like the quote PDF
                    if (meta.project) metaFieldGt(`${T.quoteProject}: ${meta.project}`);
                    if (meta.client) metaFieldGt(`${T.quoteClient}: ${meta.client}`);
                    if (meta.project || meta.client) y += 6;
                    const emit = (match, label, onlyTool) => {
                        const { tot, byDia } = collectGrandTotals(match, onlyTool);
                        const rows = [];
                        if (tot.cementBags > 0) rows.push([T.cementBags, tot.cementMixed ? `${fmt(tot.cementKg / 1000)} ${T.tonnesWord} ≈ ${Math.ceil(tot.cementKg / bagKg)} ${unitOf(Math.ceil(tot.cementKg / bagKg), T.bagUnitOne, T.bagsWord, T.bagsDualWord, T.bagsAccWord)}` : `${Math.round(tot.cementBags)} ${unitOf(Math.round(tot.cementBags), T.bagUnitOne, T.bagsWord, T.bagsDualWord, T.bagsAccWord)} (${fmt(tot.cementKg / 1000)} ${T.tonnesWord})`]);
                        if (tot.sand > 0) rows.push([T.sand, `${fmt(tot.sand)} m³`]);
                        if (tot.aggregate > 0) rows.push([T.aggregate, `${fmt(tot.aggregate)} m³`]);
                        if (tot.readyMixM3 > 0) rows.push([T.readyMixOrdered, `${fmt(tot.readyMixM3)} m³`]); // v153
                        if (tot.readyMixTrucks > 0) rows.push([T.readyMixTrucks, formatQty(tot.readyMixTrucks)]);
                        if (tot.formwork > 0) rows.push([T.formworkArea, `${fmt(tot.formwork)} m²`]);
                        if (tot.glueBags > 0) rows.push([T.glueAdhesive, tot.glueMixed ? `${fmt(tot.glueKg)} ${T.kgUnit}` : `${Math.round(tot.glueBags)} ${unitOf(Math.round(tot.glueBags), T.bagUnitOne, T.bagsWord, T.bagsDualWord, T.bagsAccWord)}`]);
                        if (tot.blocks > 0) rows.push([T.totalBlocks, `${unitQty(tot.blocks, T.pcUnitOne, T.piecesWord, T.piecesDualWord, T.piecesAccWord)}`]);
                        if (tot.bricks > 0) rows.push([T.totalBricks, `${unitQty(tot.bricks, T.pcUnitOne, T.piecesWord, T.piecesDualWord, T.piecesAccWord)}`]);
                        if (tot.steelKg > 0) rows.push([T.totalWeight, `${fmt(tot.steelKg)} ${T.kgUnit} (${fmt(tot.steelKg / 1000)} ${T.tonnesWord})`]);
                        Object.keys(byDia).map(Number).sort((a, b) => b - a).forEach((d) => {
                            rows.push([`Ø${d} mm`, `${fmt(byDia[d].weight)} ${T.kgUnit} ≈ ${formatQty(byDia[d].bars)} ${T.barsLabel}`]);
                        });
                        if (tot.excavation > 0) {
                            rows.push([`${T.excavationMode} — ${T.excavationVolume}`, `${fmt(tot.excavation)} m³`]);
                            if (tot.loadsExc > 0) rows.push([T.truckLoads, formatQty(tot.loadsExc)]);
                        }
                        if (tot.backfill > 0) {
                            rows.push([`${T.backfillMode} — ${T.compactedVolume}`, `${fmt(tot.backfill)} m³`]);
                            if (tot.loadsFill > 0) rows.push([T.truckLoads, formatQty(tot.loadsFill)]);
                        }
                        if (tot.looseExc > 0 && tot.looseFill > 0) rows.push([tot.looseExc >= tot.looseFill ? T.soilExport : T.soilImport, `${fmt(Math.abs(tot.looseExc - tot.looseFill))} m³`]);
                        if (!rows.length) return;
                        if (label) {
                            if (y > PH - 120) { doc.addPage(); y = 58; }
                            pdfWrite(doc, label, rtl ? right : PDF_M, y, { size: 12.5, bold: true, align: rtl ? 'right' : 'left' });
                            y += 18;
                        }
                        rows.forEach((r) => {
                            if (y > PH - 80) { doc.addPage(); y = 58; }
                            let maxLines = 1;
                            if (rtl) {
                                // v121 bug fix (user report): labels right-aligned at
                                // x=357 with values left-aligned at x=287 let longer
                                // values run into the label. RTL rows now keep the
                                // label right-aligned at the margin and put the value
                                // right-aligned a measured gap to its LEFT — the two
                                // can never overlap, whatever their lengths.
                                // v126: both cells wrap so long values (e.g. BRC
                                // lines) stay inside the page instead of bleeding.
                                const labelLines = pdfWrapLines(r[0], Math.max(60, right - PDF_M - 120), 10, false);
                                let lw = 0;
                                labelLines.forEach((lt, li) => { const w = pdfWrite(doc, lt, right, y + li * 13, { align: 'right' }); lw = Math.max(lw, w); }); /* v175: widest label line anchors the value column */
                                const valAnchor = Math.max(PDF_M + 60, right - lw - 18);
                                const valLines = pdfWrapLines(r[1], Math.max(50, valAnchor - PDF_M), 10, false);
                                valLines.forEach((lt, li) => pdfWrite(doc, lt, valAnchor, y + li * 13, { align: 'right' }));
                                maxLines = Math.max(labelLines.length, valLines.length);
                            } else {
                                const valX = PW / 2 + 80;
                                const labelLines = pdfWrapLines(r[0], Math.max(50, valX - PDF_M - 12), 10, false);
                                labelLines.forEach((lt, li) => pdfWrite(doc, lt, PDF_M, y + li * 13, { align: 'left' }));
                                const valLines = pdfWrapLines(r[1], Math.max(50, right - valX), 10, false);
                                valLines.forEach((lt, li) => pdfWrite(doc, lt, valX, y + li * 13, { align: 'left' }));
                                maxLines = Math.max(labelLines.length, valLines.length);
                            }
                            doc.setDrawColor(210);
                            doc.line(PDF_M, y + (maxLines - 1) * 13 + 6, right, y + (maxLines - 1) * 13 + 6);
                            y += (maxLines - 1) * 13 + 20;
                        });
                        y += 10;
                    };
                    // v118 (user request): one labelled block per material with
                    // orders, then the combined Grand total when several materials
                    // have orders.
                    const toolOrder = [['concrete', T.tabConcrete], ['blocks', T.tabBlocks], ['bricks', T.tabBricks], ['steel', T.tabSteel], ['earthwork', T.tabEarthwork]];
                    const withRows = toolOrder.filter(([id]) => (sessionResults[id] || []).length);
                    if (withRows.length > 1) {
                        withRows.forEach(([id, label]) => emit(null, label, id));
                        emit(null, T.quoteTotalLabel, null);
                    } else if (withRows.length === 1) {
                        emit(null, withRows[0][1], withRows[0][0]);
                    } else {
                        emit(null, '');
                    }
                    const gtCostP = buildGrandTotalCost(T); // v163: and with the Project PDF
                    if (gtCostP) {
                        if (y > PH - 120) { doc.addPage(); y = 58; }
                        pdfWrite(doc, gtCostP.label, rtl ? right : PDF_M, y, { size: 12.5, bold: true, align: rtl ? 'right' : 'left' }); y += 18;
                        gtCostP.rows.forEach((r) => {
                            if (y > PH - 80) { doc.addPage(); y = 58; }
                            if (rtl) { const lw = pdfWrite(doc, r[0], right, y, { align: 'right' }); const __vx = right - (lw || 0) - 18; const __vw = pdfTextWidth(r[1], 10, false); if (__vx - __vw < PDF_M) { y += 15; pdfWrite(doc, r[1], right, y, { align: 'right' }); } else pdfWrite(doc, r[1], Math.max(PDF_M + 60, __vx), y, { align: 'right' }); /* v165: long money wraps to its own line */ } else { const __lw2 = pdfTextWidth(r[0], 10, false); pdfWrite(doc, r[0], PDF_M, y, { align: 'left' }); if (PDF_M + __lw2 + 18 + pdfTextWidth(r[1], 10, false) > PW / 2 + 80) { y += 15; pdfWrite(doc, r[1], PDF_M + 18, y, { align: 'left' }); } else pdfWrite(doc, r[1], PW / 2 + 80, y, { align: 'left' }); }
                            y += 20;
                        });
                        y += 10;
                    }
                    const cfProj = contactFooterText();
                    if (cfProj) pdfWrite(doc, cfProj, PW / 2, PH - 30, { align: 'center', size: 9.5 });
                    pdfSave(doc, 'project_total.pdf');
                } catch (e) {
                    window.print();
                }
            };
            document.getElementById('quote-pdf-btn')?.addEventListener('click', () => downloadSummaryPdf(quoteCurrentType));
            document.getElementById('grandtotal-pdf-btn')?.addEventListener('click', () => downloadProjectPdf());

            const grandTotalBtn = document.getElementById('grand-total-btn');
            const grandTotalOverlay = document.getElementById('grandtotal-overlay');
            const grandTotalContent = document.getElementById('grandtotal-content');
            if (grandTotalBtn && grandTotalOverlay && grandTotalContent) {
                window.openGrandTotal = () => {
                    grandTotalContent.innerHTML = buildGrandTotalHTML();
                    grandTotalOverlay.classList.remove('hidden');
                    grandTotalOverlay.setAttribute('aria-hidden', 'false');
                };
                grandTotalBtn.addEventListener('click', window.openGrandTotal);
                /* v152: Summary reachable from the menu — opens the summary sheet
                   for the last calculated tool (same target as a result card's
                   Summary). With nothing calculated it says so instead. */
                const menuSummaryBtn = document.getElementById('menu-summary-btn');
                if (menuSummaryBtn) menuSummaryBtn.addEventListener('click', () => {
                    const t = (window.lastCalcData && lastCalcData.type) || '';
                    if (!t) { /* v178: nothing calculated yet — keep the menu open and say so inside it, instead of flashing the error banner behind the sheet */
                        const noteEl = document.getElementById('menu-summary-note');
                        if (noteEl) { noteEl.textContent = translations[localStorage.getItem('language') || 'en'].quoteNoItems; noteEl.hidden = false; }
                        if (navigator.vibrate) navigator.vibrate(10);
                        return;
                    }
                    const menuEl = document.getElementById('app-menu');
                    if (menuEl) { menuEl.classList.add('hidden'); menuEl.setAttribute('aria-hidden', 'true'); }
                    document.body.classList.remove('modal-open'); /* v178: unlock scroll (the menu locked it on open) */
                    document.getElementById('header-menu-btn')?.focus({ preventScroll: true }); /* v178: deterministic focus return, like closeMenu */
                    openQuote(t);
                });
                /* v119: contact (Instagram) — typed once here, saved on the
                   phone, printed at the bottom of every shared document. */
                const contactInput = document.getElementById('contact-instagram-input');
                if (contactInput) {
                    contactInput.value = contactInstagram();
                    const saveContact = () => {
                        try { localStorage.setItem(CONTACT_KEY, contactInput.value.trim()); } catch (e) {}
                        refreshContactFooters();
                    };
                    contactInput.addEventListener('input', saveContact);
                    contactInput.addEventListener('change', saveContact);
                }
                const contactOpenBtn = document.getElementById('contact-instagram-open-btn');
                if (contactOpenBtn) contactOpenBtn.addEventListener('click', () => {
                    const h = contactHandle();
                    if (h) window.open(`https://www.instagram.com/${encodeURIComponent(h)}/`, '_blank', 'noopener,noreferrer'); /* v178 */
                });
                refreshContactFooters();
                const grandTotalClose = document.getElementById('grandtotal-close-btn');
                if (grandTotalClose) grandTotalClose.addEventListener('click', () => {
                    grandTotalOverlay.classList.add('hidden');
                    grandTotalOverlay.setAttribute('aria-hidden', 'true');
                });
                /* v127: tap-outside-to-close */
                grandTotalOverlay.addEventListener('click', (e) => {
                    if (e.target === grandTotalOverlay) {
                        grandTotalOverlay.classList.add('hidden');
                        grandTotalOverlay.setAttribute('aria-hidden', 'true');
                    }
                });
                const grandTotalPrint = document.getElementById('grandtotal-print-btn');
                if (grandTotalPrint) grandTotalPrint.addEventListener('click', () => {
                    const pa = document.getElementById('print-area');
                    const Tg176 = translations[localStorage.getItem('language') || 'en'];
                    const meta176 = __safeParse(quoteMetaKey, {}); /* v176: same date/project/client header as the Project PDF */
                    const head176 = `<div class="gt-print-head"><div><strong>${Tg176.quoteDateLabel}:</strong> ${new Date().toLocaleDateString()}</div>${meta176.project ? `<div><strong>${Tg176.quoteProject}:</strong> ${escapeHtmlText(String(meta176.project))}</div>` : ''}${meta176.client ? `<div><strong>${Tg176.quoteClient}:</strong> ${escapeHtmlText(String(meta176.client))}</div>` : ''}</div>`;
                    pa.innerHTML = `<div class="print-summary-sheet">${head176}${grandTotalContent.innerHTML}</div>`;
                    window.addEventListener('afterprint', () => { pa.innerHTML = ''; }, { once: true }); // v170: clear on afterprint — the 500 ms timer blanked slow mobile print previews
                    setTimeout(() => { pa.innerHTML = ''; }, 60000); /* v174: long fallback — a >5s mobile preview pause must not blank the page */
                    window.print();
                });
                const grandTotalWhatsapp = document.getElementById('grandtotal-whatsapp-btn');
                if (grandTotalWhatsapp) grandTotalWhatsapp.addEventListener('click', async () => {
                    const Tg = translations[localStorage.getItem('language') || 'en'];
                    const text = buildGrandTotalWhatsAppText();
                    await copyTextCompat(text); // v155: clipboard compat (HTTP LAN fallback) — WhatsApp still opens
                    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
                    const span = grandTotalWhatsapp.querySelector('span');
                    if (span) { const orig = span.textContent; span.textContent = Tg.quoteWhatsappDone || 'Copied'; setTimeout(() => { span.textContent = orig; }, 2000); }
                });
            }
            /* ===== v112: the app must OPEN EMPTY =====
               User review: "when I open my app there is some number of some
               elements — I want the app to open empty/zero." Earlier builds
               saved every typed number (the drafts key, wiped below) and put
               it back into the fields at boot, so reopening the app showed
               old numbers in the inputs. The drafts feature is removed: every
               open starts from the built-in defaults, and the session starts
               at zero. */
            const CALC_FORMS = ['concrete', 'blocks', 'bricks', 'steel', 'earthwork'];
            function cleanOpenState() {
                try { localStorage.removeItem('material-estimator-drafts'); } catch (e) {}
                lastAutoSwell = '20'; /* v174: back to the boot preset so Backfill auto-switches 20->15 on a fresh project too */
                CALC_FORMS.forEach(type => {
                    sessionResults[type].length = 0;
                    lastCalcData[type] = null;
                    const res = document.getElementById(`${type}-result`);
                    if (res) res.classList.add('hidden');
                    renderSessionTable(type);
                });
                CALC_FORMS.forEach(formId => {
                    const form = document.getElementById(formId);
                    if (!form) return;
                    form.querySelectorAll('input, select').forEach(input => {
                        if (input.tagName.toLowerCase() === 'select') {
                            // v112 fix: restore the HTML defaultSelected option —
                            // NOT the first option (concrete-ratio lists C25
                            // first but defaults to C20, so selectedIndex = 0
                            // silently changed the mix and broke hand-math pins).
                            const defOpt = [...input.options].find(o => o.defaultSelected);
                            input.value = defOpt ? defOpt.value : (input.options[0] ? input.options[0].value : '');
                            input.dispatchEvent(new Event('change'));
                        } else if (input.type === 'checkbox') {
                            input.checked = input.defaultChecked;
                            input.dispatchEvent(new Event('change'));
                        } else if (input.type === 'radio') {
                            input.checked = input.defaultChecked;
                        } else if (input.type !== 'file') {
                            input.value = input.defaultValue;
                            input.classList.remove('input-error', 'input-valid');
                            const __nf168 = input.closest && input.closest('.num-field'); if (__nf168) __nf168.classList.remove('num-error'); // v168: also un-ring the stepper group (was stuck red after Reset)
                        }
                    });
                    // v131 (user audit): radios reset above never fired change, so mode
                    // panels, labels and .seg-on pills stayed stuck on the old mode.
                    // Dispatch change on the checked radio (like .reset-btn does) and
                    // send the wizard back to Step 1 (also missing here).
                    form.querySelectorAll('input[type="radio"]:checked').forEach(radio => radio.dispatchEvent(new Event('change')));
                    if (formId === 'steel') form.querySelectorAll('input[type="hidden"][id$="-mode"]').forEach(i => i.dispatchEvent(new Event('change'))); // v158: hidden per-direction mode fields were restored by value above — resync their seg buttons
                });
                lastCalcData.type = null;
                quoteLinesState = [];
                blockPreGlueJoint = null; // v168: New Project forgets the pre-glue joint too
                document.querySelectorAll('.sanity-banner').forEach(b => b.remove()); // v163: New Project must not leave stale amber warnings on the wiped screen
            }
            // v112: a page restored from the back/forward cache (Chrome
            // restoring a tab, reopening the live preview, …) brings the old
            // numbers and session rows back with it — every open must start
            // empty, so reset everything when that happens.
            window.addEventListener('pageshow', (event) => {
                if (event.persisted) {
                    cleanOpenState();
                    setTimeout(() => { try { applyPricePresets(); } catch (e) {} }, 0); // v152: saved prices survive a bfcache restore wipe
                }
            });
            /* ===== Earthwork: excavation (swell) vs backfill (compaction) labels ===== */
            const earthworkModeRadios = document.querySelectorAll('input[name="earthwork-mode"]');
            let lastAutoSwell = '20';
            function syncEarthworkModeUI(fromBoot) { // v153: boot call must not touch the soil select
                const mode = (document.querySelector('input[name="earthwork-mode"]:checked') || {}).value || 'excavation';
                const backfill = mode === 'backfill';
                const l1 = document.getElementById('earthwork-swell-label-excav');
                const l2 = document.getElementById('earthwork-swell-label-backfill');
                if (l1) l1.classList.toggle('hidden', backfill);
                if (l2) l2.classList.toggle('hidden', !backfill);
                const h1 = document.getElementById('earthwork-hint-swell');
                const h2 = document.getElementById('earthwork-hint-compaction');
                // v151: hints open only via the ? button (which picks by mode)
                if (h1) h1.classList.add('hidden');
                if (h2) h2.classList.add('hidden');
                const soilPicks = document.getElementById('earthwork-soil-picks');
                if (soilPicks) soilPicks.classList.toggle('hidden', backfill);
                const compactionPicks = document.getElementById('earthwork-compaction-picks'); // v159: backfill presets mirror the soil picks
                if (compactionPicks) compactionPicks.classList.toggle('hidden', !backfill);
                const swellEl = document.getElementById('earthwork-swell');
                if (swellEl) swellEl.setAttribute('data-sane', backfill ? '0:50:%' : '0:100:%'); // v163: sanity bound follows the mode (backfill caps at 50%)
                if (swellEl && (swellEl.value === '' || swellEl.value === lastAutoSwell)) {
                    swellEl.value = backfill ? '15' : '20';
                    lastAutoSwell = swellEl.value;
                }
                const soilSelEl = document.getElementById('earthwork-soil-type');
                if (soilSelEl && swellEl && !fromBoot) soilSelEl.value = Array.prototype.some.call(soilSelEl.options, o => o.value !== '' && o.value === swellEl.value) ? swellEl.value : '';
                const ph = document.getElementById('earthwork-swell');
                if (ph) {
                    const swKey = backfill ? 'swellPlaceholderBackfill' : 'swellPlaceholder';
                    ph.dataset.langPlaceholder = swKey;
                    ph.placeholder = (translations[localStorage.getItem('language') || 'en'] || {})[swKey] || ph.placeholder;
                    /* compaction shrinkage never exceeds ~40%; swell may reach 100 */
                    ph.max = backfill ? '50' : '100';
                }
            }
            earthworkModeRadios.forEach(r => r.addEventListener('change', () => syncEarthworkModeUI(false))); // v155: never pass the Event as fromBoot (Reset's dispatched change made !fromBoot false → soil select stuck on Custom after reset)
            syncEarthworkModeUI(true);

            /* ===== native Share (Telegram / Viber / mail / anything) ===== */
            document.getElementById('quote-share-btn')?.addEventListener('click', async (e) => {
                await shareTextOrCopy(translations[localStorage.getItem('language') || 'en'].quoteTitle, buildQuoteShareText());
                flashShareLabel(e.currentTarget);
            });
            const grandTotalShare = document.getElementById('grandtotal-share-btn');
            if (grandTotalShare) grandTotalShare.addEventListener('click', async (e) => {
                await shareTextOrCopy(translations[localStorage.getItem('language') || 'en'].grandTotalTitle, buildGrandTotalWhatsAppText());
                flashShareLabel(e.currentTarget);
            });
            /* ===== delete one session row (typo fix without wiping the table) ===== */
            document.addEventListener('click', (e) => {
                const btn = e.target.closest && e.target.closest('.session-row-delete');
                if (!btn) return;
                const type = btn.getAttribute('data-type');
                const idx = Number(btn.getAttribute('data-idx'));
                if (!sessionResults[type] || !Number.isInteger(idx) || idx < 0 || idx >= sessionResults[type].length) return;
                sessionResults[type].splice(idx, 1);
                renderSessionTable(type);
            });
            /* ===== New project: wipe every session table in one tap ===== */
            const newProjectBtn = document.getElementById('new-project-btn');
            if (newProjectBtn) newProjectBtn.addEventListener('click', async () => { /* v164: in-app confirm */
                const Tn = translations[localStorage.getItem('language') || 'en'];
                if (!(await confirmApp(Tn.confirmNewProject || 'Delete all session rows and start a new project?'))) return;
                /* v113: "Start a new project" must delete EVERY result the user
                   made — not just the session rows. The screenshot showed the
                   Brick Estimation Result card still on screen after tapping it.
                   cleanOpenState() clears the session tables, hides every
                   result card, empties the fields back to their defaults — and
                   the saved Recent calculations log is cleared below. */
                cleanOpenState();
                /* v152: cleanOpenState wipes the calculator price fields — reapply
                   the saved Project-settings prices like the boot sequence does,
                   so the new project starts with the same local rates. */
                try {
                    const savedPricesNow = loadPricePresets();
                    Object.keys(pricePresetMap).forEach(pid => { const el = document.getElementById(pid); if (el && savedPricesNow[pid] !== undefined) el.value = savedPricesNow[pid]; });
                    applyPricePresets();
                } catch (e) {}
                calculationHistory = [];
                try { localStorage.removeItem('calculationHistory'); } catch (e) {}
                /* v154: a new project must not carry the previous client's name, notes
                   or per-line summary prices into the next job's documents. */
                try { localStorage.removeItem('estimatorQuoteMeta'); localStorage.removeItem('estimatorQuotePrices'); } catch (e) {}
                quoteLinesState = [];
                ['quote-project', 'quote-client', 'quote-contractor', 'quote-contact', 'quote-notes'].forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
                if (historyContainer) renderHistory();
            });
            const closeGlobalSettingsBtn = document.getElementById('close-global-settings-btn');
            if (closeGlobalSettingsBtn && globalSettingsWrapper) closeGlobalSettingsBtn.addEventListener('click', closeSettings);
            if (globalSettingsWrapper) globalSettingsWrapper.addEventListener('click', (event) => {
                if (event.target === globalSettingsWrapper) closeSettings();
            });

            document.querySelectorAll('.reset-btn').forEach(button => {
                button.addEventListener('click', async () => { /* v164: in-app confirm */
                    const formId = button.dataset.form;
                    const form = document.getElementById(formId);
                    /* Phones put Reset beside Calculate: ask before wiping typed work */
                    const dirty = [...form.querySelectorAll('input, select')].some(el => {
                        /* v127: prices auto-filled from Project settings (dataset.presetPrice)
                           and hidden plumbing fields are not user edits — without this,
                           saved local prices made Reset prompt on every blank form.
                           Radio changes (e.g. earthwork backfill) DO count as edits. */
                        if (el.type === 'hidden' || el.hidden || el.dataset.presetPrice === '1') return false;
                        if (el.type === 'radio') return el.checked !== el.defaultChecked;
                        if (el.tagName.toLowerCase() === 'select') {
                            const def = [...el.options].find(o => o.defaultSelected);
                            return el.value !== (def ? def.value : (el.options[0] ? el.options[0].value : ''));
                        }
                        if (el.type === 'checkbox') return el.checked !== el.defaultChecked;
                        return el.value !== el.defaultValue;
                    });
                    if (dirty && !(await confirmApp(translations[localStorage.getItem('language') || 'en'].confirmReset || 'Reset all fields in this tool?'))) return;
                    form.querySelectorAll('input, select').forEach(input => {
                        if (input.tagName.toLowerCase() === 'select') { 
                            const defOpt = [...input.options].find(o => o.defaultSelected); input.selectedIndex = defOpt ? defOpt.index : 0; input.dispatchEvent(new Event('change')); // v155: restore the default-selected option like cleanOpenState (selectedIndex=0 forced earthwork-soil-type back to Custom)
                        } else if (input.type === 'checkbox') {
                            input.checked = input.id === 'brick-include-mortar' ? true : input.defaultChecked; // v158: same-bars checkboxes default checked
                            if (input.id === 'brick-include-mortar' || input.id === 'steel-include-lap' || input.id === 'beam-include-stirrups' || input.id === 'column-include-stirrups' || input.id === 'footing-same-dir' || input.id === 'slab-same-dir') input.dispatchEvent(new Event('change'));
                        } else if (input.type !== 'radio') { 
                             input.value = input.defaultValue; 
                             input.classList.remove('input-error', 'input-valid');
                             const __nf168 = input.closest && input.closest('.num-field'); if (__nf168) __nf168.classList.remove('num-error'); // v168: also un-ring the stepper group (was stuck red after Reset)
                        }
                    });

                    form.querySelectorAll('input[type="radio"]').forEach(radio => {
                        if (radio.value === 'dims' || radio.value === 'spacing' || radio.value === 'excavation' || radio.value === 'site') radio.checked = true;
                    });
                    // v151: re-sync panels/visibility for the restored defaults
                    form.querySelectorAll('input[name$="-mode"]:checked, input[name="concrete-delivery"]:checked').forEach(radio => radio.dispatchEvent(new Event('change', { bubbles: true })));

                    form.querySelectorAll('#block-num-windows, #block-window-width, #block-window-height, #block-num-doors, #block-door-width, #block-door-height, #brick-num-windows, #brick-window-width, #brick-window-height, #brick-num-doors, #brick-door-width, #brick-door-height').forEach(input => {
                        input.value = '';
                    });

                    if (formId === 'steel') {
                        const lapDetails = document.getElementById('steel-lap-details');
                        if (lapDetails) lapDetails.open = false;
                        form.querySelectorAll('input[type="hidden"][id$="-mode"]').forEach(i => i.dispatchEvent(new Event('change'))); // v158: resync per-direction seg buttons after restore
                    }
                    if (formId === 'earthwork') lastAutoSwell = '20'; // v155: auto-swell tracker back to the boot preset (a stale '15' stopped backfill auto-switching 20→15 after Reset)
                    if (formId === 'bricks') { document.getElementById('brick-mortar-thickness').value = '1.0'; document.getElementById('brick-mortar-dry-factor').value = '1.33'; }
                    if (formId === 'blocks') { document.getElementById('block-mortar-thickness').value = '1.0'; document.getElementById('block-mortar-dry-factor').value = '1.33'; blockPreGlueJoint = null; } // v168: Reset also forgets the pre-glue joint memory (it resurrected the old thickness on the next glue toggle)
                    if (formId === 'concrete') {
                        document.getElementById('concrete-ratio').value = '1:2:4';
                        document.getElementById('concrete-ratio').dispatchEvent(new Event('change'));
                        // v151: ratio select reset above also restores nominal (Custom is its 4th option)
                        document.getElementById('concrete-custom-wrap')?.classList.add('hidden');
                        document.getElementById('concrete-quantity').value = '1';
                        document.querySelector('input[name="concrete-mode"][value="dims"]').checked = true;
                        document.getElementById('concrete-type').value = 'slab';
                        document.querySelector('input[name="concrete-mode"][value="dims"]').dispatchEvent(new Event('change'));
                        document.getElementById('concrete-type').dispatchEvent(new Event('change'));
                    }

                    document.querySelectorAll('input[name="block-mode"], input[name="brick-mode"], input[name="concrete-mode"], input[name="earthwork-mode"]').forEach(radio => {
                        if (radio.checked) radio.dispatchEvent(new Event('change'));
                    });

                    document.getElementById(`${formId}-result`).classList.add('hidden');
                    document.querySelectorAll('.sanity-banner').forEach(b => b.remove());
                    errorBox.classList.add('hidden');

                    if (sessionResults[formId]) {
                        sessionResults[formId] = [];
                        renderSessionTable(formId);
                    }
                    // v131 (user audit): Reset must also drop the cached calc and
                    // quote lines, or Export -> Summary re-shows the deleted result.
                    lastCalcData[formId] = null;
                    if (lastCalcData.type === formId) { lastCalcData.type = null; ['concrete', 'blocks', 'bricks', 'steel', 'earthwork'].forEach(t => { if (!lastCalcData.type && t !== formId && lastCalcData[t]) lastCalcData.type = t; }); } // v155: fall back to another tool that still has a result (was: Summary said 'Calculate first' with other cards open)
                    quoteLinesState = [];
                    applyPricePresets();
                    // v122 (user improvement): Reset restored every field but left
                    // the user sitting on Step 2 — return the wizard to Step 1.
                });
            });
            
            function setupCalcModeToggle(modeName) {
                const modeRadios = document.querySelectorAll(`input[name="${modeName}-mode"]`);
                const dimsInputs = document.getElementById(`${modeName}-dims-inputs`);
                const volumeInput = document.getElementById(`${modeName}-volume-input`);
                const areaInput = document.getElementById(`${modeName}-area-input`);
                
                modeRadios.forEach(radio => {
                    radio.addEventListener('change', (e) => {
                        const mode = e.target.value;
                        if (dimsInputs) dimsInputs.classList.toggle('hidden', mode !== 'dims');
                        if (volumeInput) volumeInput.classList.toggle('hidden', mode !== 'volume');
                        if (areaInput) areaInput.classList.toggle('hidden', mode !== 'area');
                    });
                });
            }
            setupCalcModeToggle('block');
            setupCalcModeToggle('brick');
            setupCalcModeToggle('concrete');

            /* v151: Blocks/Bricks mode is a visible 3-option segmented radio
               group (Dimensions | By Area | Direct) — setupCalcModeToggle above
               drives the panels directly; the old checkbox pair is gone. */

            

            function setupOpeningsToggle(type) {
                const toggle = document.getElementById(`${type}-openings-toggle`);
                const container = document.getElementById(`${type}-openings-container`);
                toggle.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') { e.preventDefault(); toggle.click(); } }); /* v177: keyboard access (Enter/Space) */
                toggle.addEventListener('click', () => {
                    container.classList.toggle('hidden');
                    const hidden = container.classList.contains('hidden');
                    toggle.setAttribute('aria-expanded', String(!hidden)); /* v177 */
                    // v118 (bug fix): the inline icon sprite swaps every
                    // <i data-lucide> for an <svg> on DOMContentLoaded —
                    // BEFORE this handler captured its icon reference — so the
                    // old code's setup-time querySelector('i') returned null
                    // and every tap on "Deduct Openings" threw "Cannot read
                    // properties of null (reading 'setAttribute')". The panel
                    // still opened (the class toggle ran first) but the
                    // chevron never flipped and the console logged an error.
                    // Re-query the live icon on each tap and flip the glyph
                    // through the sprite <use href> (legacy <i> fallback).
                    const icon = toggle.querySelector('svg.lucide, i[data-lucide]');
                    if (icon) {
                        const name = hidden ? 'chevron-down' : 'chevron-up';
                        if ((icon.tagName || '').toLowerCase() === 'svg') {
                            const use = icon.querySelector('use');
                            if (use) use.setAttribute('href', '#i-' + name);
                        } else {
                            icon.setAttribute('data-lucide', name);
                            window.lucide?.createIcons?.();
                        }
                    }
                });
                const numWindows = document.getElementById(`${type}-num-windows`);
                const windowWidth = document.getElementById(`${type}-window-width`);
                const windowHeight = document.getElementById(`${type}-window-height`);
                const numDoors = document.getElementById(`${type}-num-doors`);
                const doorWidth = document.getElementById(`${type}-door-width`);
                const doorHeight = document.getElementById(`${type}-door-height`);
                const wallWidthInput = document.getElementById(`${type}-wall-width-input`);
                const summary = document.getElementById(`${type}-openings-summary`);
                const updateSummary = () => {
                    // v118: in direct-volume mode the Wall Width field is hidden —
                    // the wall is one block/brick thick, so the opening volume
                    // uses the unit width instead (same as the calculation).
                    // v122 (user improvement): a double-leaf wall (e.g. 40 cm of
                    // 20 cm blocks) needs the FULL wall thickness, so direct-م³
                    // mode now offers an OPTIONAL wall-thickness-for-openings
                    // input; empty = one unit width, exactly as before. The
                    // summary line always shows the thickness actually used.
                    const mode = document.querySelector(`input[name="${type}-mode"]:checked`)?.value;
                    let wallThickness = parseFloat(wallWidthInput?.value) || 0;
                    const thRow = document.getElementById(`${type}-openings-thickness-row`);
                    const thInput = document.getElementById(`${type}-openings-thickness`);
                    if (thRow) thRow.classList.toggle('hidden', mode !== 'volume');
                    if (mode === 'area') wallThickness = parseFloat(document.getElementById(`${type}-area-thickness`)?.value) || 0;
                    if (mode === 'volume') {
                        const unitSel = document.getElementById(`${type}-type`);
                        const unitOpt = unitSel ? unitSel.options[unitSel.selectedIndex] : null;
                        let unitW = 0;
                        if (unitOpt && unitOpt.value === 'custom') {
                            unitW = (Number(document.getElementById(`${type}-custom-width`)?.value) || 0) / 100; // v153: custom sizes are typed in cm
                        } else if (unitOpt) {
                            unitW = (parseFloat(unitOpt.getAttribute('data-width')) || 0) / 1000;
                        }
                        if (thInput) thInput.placeholder = unitW > 0 ? String(parseFloat(unitW.toFixed(3))) : '0.20'; // v156: 0.115 must not display as 0.12
                        const typedTh = thInput ? parseFloat(thInput.value) : NaN;
                        wallThickness = (Number.isFinite(typedTh) && typedTh > 0) ? typedTh : unitW;
                    }
                    const totalOpeningVolume = (((parseFloat(numWindows.value) || 0) * (parseFloat(windowWidth?.value) || 0) * (parseFloat(windowHeight?.value) || 0)) + ((parseFloat(numDoors.value) || 0) * (parseFloat(doorWidth?.value) || 0) * (parseFloat(doorHeight?.value) || 0))) * wallThickness; // v152: dims only — the old window-area/door-area fields never existed
                    const T = translations[localStorage.getItem('language') || 'en'];
                    const nW = parseFloat(numWindows.value) || 0;
                    const nD = parseFloat(numDoors.value) || 0;
                    if ((nW <= 0 && nD <= 0) || totalOpeningVolume <= 0) { summary.innerHTML = ''; return; }
                    // v122: transparency — show the thickness the deduction used.
                    const thNote = wallThickness > 0 ? ` <span class="opacity-75">(× <bdi dir="ltr">${wallThickness.toFixed(3).replace(/0+$/, '').replace(/\.$/, '.00').replace(/(\.\d)$/, '$10')} m</bdi>)</span>` : ''; // v156: same 0.115 precision as the placeholder
                    summary.innerHTML = `<div class="opening-item">${T.totalOpeningVolume}: ${totalOpeningVolume.toFixed(3)} m³${thNote}</div>`;
                };
                [numWindows, windowWidth, windowHeight, numDoors, doorWidth, doorHeight, wallWidthInput, document.getElementById(`${type}-openings-thickness`), document.getElementById(`${type}-area-thickness`)].filter(Boolean).forEach(input => input.addEventListener('input', updateSummary)); // v152: By-Area thickness now feeds the live summary too
                // v118: the summary also refreshes when the mode or the unit size
                // changes, because both change the wall thickness it uses.
                document.querySelectorAll(`input[name="${type}-mode"]`).forEach(radio => radio.addEventListener('change', updateSummary));
                const unitSelForSummary = document.getElementById(`${type}-type`);
                if (unitSelForSummary) unitSelForSummary.addEventListener('change', updateSummary);
                const customWidthForSummary = document.getElementById(`${type}-custom-width`);
                if (customWidthForSummary) customWidthForSummary.addEventListener('input', updateSummary);
                updateSummary();
            }
            setupOpeningsToggle('block');
            setupOpeningsToggle('brick');

            const steelElementSelector = document.getElementById('steel-element-selector');
            // v114: one-way, stair, custom and BRC elements were deleted by
            // user request — only footing/slab/beam/column remain.
            const steelInputContainers = {
                footing: document.getElementById('steel-footing-inputs'), slab: document.getElementById('steel-slab-inputs'),
                beam: document.getElementById('steel-beam-inputs'), column: document.getElementById('steel-column-inputs')
            };

            // v158: the visible control is 4 big buttons; the hidden select
            // stays the single source of truth (calc, history, previews read it).
            function syncSteelElemButtons(value) {
                document.querySelectorAll('.steel-elem-btn').forEach(btn => {
                    const on = btn.dataset.element === value;
                    btn.classList.toggle('is-on', on);
                    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
                });
            }
            document.querySelectorAll('.steel-elem-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    steelElementSelector.value = btn.dataset.element;
                    steelElementSelector.dispatchEvent(new Event('change', { bubbles: true }));
                });
            });
            steelElementSelector.addEventListener('change', () => {
                const selectedValue = steelElementSelector.value;
                syncSteelElemButtons(selectedValue);
                Object.values(steelInputContainers).forEach(container => container.classList.add('hidden'));
                const memberQtyRow = document.getElementById('steel-member-qty-row');
                if (memberQtyRow) memberQtyRow.classList.toggle('hidden', false);
                const presetBtnEl = document.getElementById('steel-preset-btn');
                if (presetBtnEl) presetBtnEl.classList.toggle('hidden', !selectedValue);
                const layersRow = document.getElementById('steel-layers-row'); // v159: slab layers sit beside Cover, slab only
                if (layersRow) layersRow.classList.toggle('hidden', selectedValue !== 'slab');
                if (selectedValue && steelInputContainers[selectedValue]) {
                    steelInputContainers[selectedValue].classList.remove('hidden');
                    document.getElementById('steel-step-2-card').classList.remove('hidden');
                    document.getElementById('steel-cost-card').classList.add('hidden'); // v72: prices live in Project settings only
                } else {
                    document.getElementById('steel-step-2-card').classList.add('hidden');
                    document.getElementById('steel-cost-card').classList.add('hidden');
                }
            });
            steelElementSelector.dispatchEvent(new Event('change', { bubbles: true })); // v158: show the default element (Slab) on the one screen at open

            /* v158: per-direction Spacing|Count segments (footing/slab). The
               hidden *-len-mode / *-wid-mode inputs carry the choice (history
               save/restore sets them by id + change, which resyncs here);
               "same bars" (the default) applies the length row to both
               directions; unticking reveals the width row. */
            function syncSteelDirUI(elementType, dirKey) {
                const modeEl = document.getElementById(`${elementType}-${dirKey}-mode`);
                const mode = modeEl && modeEl.value === 'number' ? 'number' : 'spacing';
                document.getElementById(`${elementType}-${dirKey}-spacing-wrap`)?.classList.toggle('hidden', mode !== 'spacing');
                document.getElementById(`${elementType}-${dirKey}-number-wrap`)?.classList.toggle('hidden', mode !== 'number');
                document.querySelectorAll(`[data-dir-btn="${elementType}-${dirKey}"]`).forEach(btn => {
                    const on = btn.dataset.mode === mode;
                    btn.classList.toggle('is-on', on);
                    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
                });
            }
            function setSteelDirMode(elementType, dirKey, mode) {
                const modeEl = document.getElementById(`${elementType}-${dirKey}-mode`);
                if (modeEl) modeEl.value = mode;
                syncSteelDirUI(elementType, dirKey);
            }
            ['footing', 'slab'].forEach(elementType => {
                ['len', 'wid'].forEach(dirKey => {
                    document.querySelectorAll(`[data-dir-btn="${elementType}-${dirKey}"]`).forEach(btn => {
                        btn.addEventListener('click', () => setSteelDirMode(elementType, dirKey, btn.dataset.mode));
                    });
                    document.getElementById(`${elementType}-${dirKey}-mode`)?.addEventListener('change', () => syncSteelDirUI(elementType, dirKey));
                    syncSteelDirUI(elementType, dirKey);
                });
                const sameBox = document.getElementById(`${elementType}-same-dir`);
                const syncSameDir = () => {
                    const same = !sameBox || sameBox.checked;
                    document.getElementById(`${elementType}-dir-wid-wrap`)?.classList.toggle('hidden', same);
                    if (sameBox && !same) { // seed the width row from the length row where still empty
                        const seed = (fromId, toId) => {
                            const from = document.getElementById(fromId), to = document.getElementById(toId);
                            if (from && to && to.value === '' && from.value !== '') to.value = from.value;
                        };
                        const lenModeEl = document.getElementById(`${elementType}-len-mode`); const widModeEl = document.getElementById(`${elementType}-wid-mode`); if (lenModeEl && widModeEl) { widModeEl.value = lenModeEl.value; syncSteelDirUI(elementType, 'wid'); } // v159: unticking "same" copies the length direction's mode too
                        seed(`${elementType}-spacing-len`, `${elementType}-spacing-wid`);
                        seed(`${elementType}-number-len`, `${elementType}-number-wid`);
                        seed(`${elementType}-diameter-len`, `${elementType}-diameter-wid`);
                    }
                };
                sameBox?.addEventListener('change', syncSameDir);
                syncSameDir();
            });

            document.getElementById('beam-include-stirrups').addEventListener('change', function() { document.getElementById('beam-stirrups-details').classList.toggle('hidden', !this.checked); });
            document.getElementById('column-include-stirrups').addEventListener('change', function() { document.getElementById('column-stirrups-details').classList.toggle('hidden', !this.checked); });
            document.getElementById('beam-include-stirrups').dispatchEvent(new Event('change')); // v159: stirrups default on — show their panels at open
            document.getElementById('column-include-stirrups').dispatchEvent(new Event('change'));
            // Lap splices: a collapsed <details>; opening it enables the lap math
            // (calc-steel reads #steel-lap-details.open). Custom bars: dynamic rows.
            // v114: the custom-bars row builder was deleted with its element.

            function getWastageFactor() {
                const raw = document.getElementById('wastage').value.trim();
                const wastage = raw === '' ? 0 : Number(raw);
                if (!Number.isFinite(wastage) || wastage < 0 || wastage > 50) {
                    showError(translations[localStorage.getItem('language') || 'en'].errWastage);
                    return null;
                }
                return 1 + (wastage / 100);
            }
            
            function getCurrency() { return currencySelect.value === 'other' ? (customCurrencyInput.value.trim().replace(/[<>&"']/g, '') || 'د.ع') : currencySelect.value; } // v155: strip markup chars from the free-text currency (it is interpolated into innerHTML templates)

            // Project/report settings shared by every calculator.
            function getCementBagMass() { return Number(document.getElementById('cement-bag-mass')?.value) || 50; }
            const updateCementBagNote = () => { const n = document.getElementById('cement-bag-size-note'); if (n) n.textContent = ' (' + getCementBagMass() + ' ' + (translations[localStorage.getItem('language') || 'en'].kgUnit || 'kg') + ')'; }; // v154: localized kg
            let prevCementBagMass = getCementBagMass();
            const bagMassSel = document.getElementById('cement-bag-mass');
            if (bagMassSel) bagMassSel.addEventListener('focus', () => { prevCementBagMass = getCementBagMass(); });
            bagMassSel?.addEventListener('change', async function () { /* v164: in-app confirm */
                /* v154: the entered bag price belongs to the previous bag size — warn (like the currency switch) before keeping its number */
                const priceEl = document.getElementById('price-cement-bag');
                const hasPrice = !!priceEl && priceEl.value.trim() !== '' && Number.isFinite(Number(priceEl.value));
                const now = getCementBagMass();
                if (hasPrice && prevCementBagMass !== null && now !== prevCementBagMass) {
                    window.__pendingMetaConfirm = (window.__pendingMetaConfirm || 0) + 1; /* v174: hold meta timers until the confirm settles */
                    let __okBag = false;
                    try { __okBag = await confirmApp(translations[localStorage.getItem('language') || 'en'].bagPriceWarn || 'The cement price was entered for the previous bag size and is kept as-is — prices are not converted. Switch anyway?'); } finally { window.__pendingMetaConfirm--; }
                    if (!__okBag) {
                        this.value = String(prevCementBagMass);
                        updateCementBagNote();
                        return;
                    }
                }
                prevCementBagMass = now;
                updateCementBagNote();
                __saveProjectMetaNow(); /* v174: persist only after a confirmed switch */
                if (window.__refreshVisibleResults) window.__refreshVisibleResults(); /* v174: open cards re-render in the confirmed bag size */
            });
            document.addEventListener('app:lang', updateCementBagNote); // v154+v161: suffix follows UI language (was select change)
            updateCementBagNote();
            // One meta store: the Client Quote sheet fields (the old Project
            // settings fields were removed from the panel; these used to read them).
            function readQuoteMeta() {
                let meta = {};
                try { meta = __safeParse('estimatorQuoteMeta', {}) || {}; } catch (e) { meta = {}; }
                return {
                    project: String(meta.project || '').trim(),
                    client: String(meta.client || '').trim(),
                    contractor: String(meta.contractor || '').trim(),
                    contact: String(meta.contact || '').trim(),
                    notes: String(meta.notes || '').trim(),
                    date: new Date().toLocaleDateString()
                };
            }
            function __saveProjectMetaNow() { const data = {}; projectFieldIds.forEach(key => { const node = document.getElementById(key); if (node) data[key] = node.value; }); localStorage.setItem('estimatorProjectMeta', JSON.stringify(data)); } /* v174: persist immediately once a currency/bag confirm settles true */
            const projectFieldIds = ['cement-bag-mass', 'wastage', 'currency', 'custom-currency'];   // v153: bag size + wastage + currency persist (prices already did)
            const savedProjectMeta = __safeParse('estimatorProjectMeta', {});
            projectFieldIds.forEach(id => {
                const el = document.getElementById(id);
                if (!el) return;
                if (savedProjectMeta[id] !== undefined) el.value = savedProjectMeta[id];
               
                el.addEventListener('input', () => { clearTimeout(window.__metaSaveTimer); window.__metaSaveTimer = setTimeout(() => { if (window.__pendingMetaConfirm) return; /* v174: a currency/bag confirm is deciding — the handler persists after it settles */ const data = {}; projectFieldIds.forEach(key => { const node = document.getElementById(key); if (node) data[key] = node.value; }); localStorage.setItem('estimatorProjectMeta', JSON.stringify(data)); }, 900); /* v165: deferred so a cancelled currency/bag confirm reverts the select before anything persists */
                    clearTimeout(window.__settingsRefreshTimer); window.__settingsRefreshTimer = setTimeout(() => { if (window.__pendingMetaConfirm) return; /* v174: never re-render with an unconfirmed value */ if (window.__refreshVisibleResults) window.__refreshVisibleResults(); }, 350); // v155: settings edits refresh untouched result cards (debounced)
                });
            });
            /* v153: restoring the select must also move previousCurrency (the
               change guard compares against it) and show the custom box. */
            try {
                const __cur = document.getElementById('currency');
                if (__cur) {
                    previousCurrency = __cur.value;
                    document.getElementById('custom-currency')?.classList.toggle('hidden', __cur.value !== 'other');
                    __cur.addEventListener('change', () => { clearTimeout(window.__metaSaveTimer); window.__metaSaveTimer = setTimeout(() => { if (window.__pendingMetaConfirm) return; /* v174: a currency/bag confirm is deciding — the handler persists after it settles */ const data = {}; projectFieldIds.forEach(key => { const node = document.getElementById(key); if (node) data[key] = node.value; }); localStorage.setItem('estimatorProjectMeta', JSON.stringify(data)); }, 900); /* v165: persist only after the async confirm settles (cancel reverts first) */
                    });
                }
            } catch (e) {}
            document.querySelectorAll('input, textarea').forEach(input => {
                input.setAttribute('autocomplete', 'off');
                input.setAttribute('enterkeyhint', input.id === 'contact-instagram-input' ? 'done' : 'next'); /* v178: only field in the menu */
                if (input.type === 'number') input.setAttribute('spellcheck', 'false');
            });

            const updateConcreteVisibility = () => {
                const type = document.getElementById('concrete-type').value;
                const mode = document.querySelector('input[name="concrete-mode"]:checked')?.value || 'dims';
                const T = translations[localStorage.getItem('language') || 'en'];
                const quantityWrap = document.getElementById('concrete-quantity-wrapper');
                const quantityInput = document.getElementById('concrete-quantity');
                quantityWrap.classList.toggle('hidden', mode === 'volume');
                quantityInput.disabled = mode === 'volume';
                document.getElementById('concrete-slab-support-wrap').classList.toggle('hidden', type !== 'slab' || mode === 'volume'); // v152: no slab-support prompt in Total-Volume mode
                document.getElementById('concrete-type-wrap')?.classList.toggle('hidden', mode === 'volume'); // v154: the element type does nothing in Total-Volume mode
                // v143: circular columns swap the dims grid for diameter+height.
                const isCircColumn = type === 'column' && document.getElementById('concrete-column-shape')?.value === 'circular' && mode === 'dims';
                document.getElementById('concrete-column-shape-wrap')?.classList.toggle('hidden', type !== 'column' || mode === 'volume'); // v152: no column-shape prompt in Total-Volume mode
                document.getElementById('concrete-circular-inputs')?.classList.toggle('hidden', !isCircColumn);
                document.getElementById('concrete-dims-inputs')?.classList.toggle('hidden', mode !== 'dims' || isCircColumn);
                const formworkRow = document.getElementById('concrete-formwork-row');
                if (formworkRow) formworkRow.classList.toggle('hidden', mode === 'volume');
                const labels = type === 'column' ? [T.columnHeightLabel, T.columnWidthLabel, T.columnDepthLabel] : type === 'beam' ? [T.beamSpanLabel, T.beamWidthLabel, T.beamDepthLabel] : [T.length, T.width, T.thickness];
                ['concrete-length-label','concrete-width-label','concrete-thickness-label'].forEach((id,i) => { const el=document.getElementById(id); if (el && labels[i]) el.textContent=labels[i]; });
                const phKeys = type === 'column' ? ['dimPlaceholderH', 'dimPlaceholderW', 'dimPlaceholderTD'] : type === 'beam' ? ['dimPlaceholderSpan', 'dimPlaceholderW', 'dimPlaceholderTD'] : ['dimPlaceholderL', 'dimPlaceholderW', 'dimPlaceholderTD']; // v154: placeholders follow the element labels (Height/Span...)
                ['concrete-length','concrete-width','concrete-thickness'].forEach((id, i) => { const el = document.getElementById(id); if (el && phKeys[i] && T[phKeys[i]]) { el.dataset.langPlaceholder = phKeys[i]; el.placeholder = T[phKeys[i]]; } });
            };
            document.getElementById('concrete-type').addEventListener('change', updateConcreteVisibility);
            document.getElementById('concrete-column-shape')?.addEventListener('change', updateConcreteVisibility);
            document.querySelectorAll('input[name="concrete-mode"]').forEach(radio => radio.addEventListener('change', updateConcreteVisibility));
            updateConcreteVisibility();
            const updateConcreteMixVisibility = () => {
                /* v151: "Custom ratio" is the 4th grade option; in ready-mix
                   delivery the plant designs the mix, so the ratio block hides. */
                const ratioEl = document.getElementById('concrete-ratio');
                const custom = !!ratioEl && ratioEl.value === 'custom';
                const ready = (document.querySelector('input[name="concrete-delivery"]:checked') || {}).value === 'ready';
                /* v159: the grade stays visible in ready-mix (it tells the plant what to pour); only the custom ratio box hides. */
                document.getElementById('concrete-custom-wrap')?.classList.toggle('hidden', !custom || ready);
                document.getElementById('concrete-ratio-wrap')?.classList.toggle('sm:col-span-2', !ready); // v159: no blank columns beside the grade select
                if (ratioEl) ratioEl.disabled = ready; // v162 bug 2: the grade select is plant-locked in ready-mix — never enabled showing "Custom ratio" with no custom box
                if (ratioEl && ready && ratioEl.value === 'custom') { ratioEl.value = '1:2:4'; ratioEl.dispatchEvent(new Event('change', { bubbles: true })); } // v162 bug 2: reset custom -> standard grade (note re-renders via updateGradeNote)
                document.getElementById('concrete-truck-capacity-wrap')?.classList.toggle('hidden', !ready); // v153: truck capacity only matters for ready-mix
                document.getElementById('concrete-advanced-details')?.classList.toggle('hidden', ready); // v153: dry factor / cement density are site-mix inputs
            };
            document.getElementById('concrete-ratio')?.addEventListener('change', updateConcreteMixVisibility);
            document.querySelectorAll('input[name="concrete-delivery"]').forEach(r => r.addEventListener('change', updateConcreteMixVisibility));
            document.addEventListener('app:lang', updateConcreteMixVisibility); // v161 (was select change)
            updateConcreteMixVisibility();
            /* v151: the lap-splice factor field only matters when the explicit
               "Include lap splices" checkbox is ticked. */
            const updateLapFactorVisibility = () => {
                const inc = document.getElementById('steel-include-lap')?.checked;
                document.getElementById('steel-lap-factor-wrap')?.classList.toggle('hidden', !inc);
            };
            document.getElementById('steel-include-lap')?.addEventListener('change', updateLapFactorVisibility);
            updateLapFactorVisibility();
            const updateBlockTypeVisibility = () => {
                const value = document.getElementById('block-type')?.value;
                document.getElementById('block-custom-profile')?.classList.toggle('hidden', value !== 'custom');
                document.getElementById('block-hollow-note')?.classList.toggle('hidden', !['hollow', 'hollow_15', 'hollow_10', 'hollow_12', 'thermo_20', 'thermo_15'].includes(value)); // v163: all hollow sizes warn on the form (matches the result grout note)
                document.getElementById('block-glue-recommend')?.classList.toggle('hidden', !(value && /^(aac|thermo)_/.test(value) && document.getElementById('block-joint-type')?.value !== 'glue')); // v154+v155: AAC/thermo are laid with thin-bed glue — remind until glue is actually chosen
            };
            document.getElementById('block-type')?.addEventListener('change', updateBlockTypeVisibility);
            document.getElementById('block-joint-type')?.addEventListener('change', updateBlockTypeVisibility); // v155: choosing thin-bed glue hides the reminder
            document.getElementById('use-adhesive-btn')?.addEventListener('click', () => { const jt = document.getElementById('block-joint-type'); if (jt) { jt.value = 'glue'; jt.dispatchEvent(new Event('change', { bubbles: true })); } if (navigator.vibrate) navigator.vibrate(10); }); // v162: 1-tap adhesive inside the recommendation note
            updateBlockTypeVisibility();
            const updateBrickTypeVisibility = () => { const value = document.getElementById('brick-type')?.value; document.getElementById('brick-custom-profile')?.classList.toggle('hidden', value !== 'custom'); document.getElementById('brick-hollow-note')?.classList.toggle('hidden', value !== 'hollow_brick'); }; document.getElementById('brick-type')?.addEventListener('change', updateBrickTypeVisibility); updateBrickTypeVisibility();


            function getFormInputValues(root) {
                const values = {};
                const scope = root || document.querySelector('.tab-content:not(.hidden)');
                if (scope) {
                    scope.querySelectorAll('input, select').forEach(input => {
                        if (input.type === 'radio') { if(input.checked) values[input.name] = input.value; }
                        else if (input.id) { values[input.id] = input.type === 'checkbox' ? input.checked : input.value; }
                    });
                }
                return values;
            }

            function setFormInputValues(formId, values) {
                const form = document.getElementById(formId);
                if (!form) return;
                Object.keys(values).forEach(key => {
                    const inputById = form.querySelector(`#${key}`);
                    const inputByName = form.querySelector(`input[name="${key}"][value="${values[key]}"]`);
                    if (inputById && inputById.type !== 'radio') {
                        if (inputById.type === 'checkbox') inputById.checked = values[key];
                        else inputById.value = values[key];
                        inputById.dispatchEvent(new Event('change', { bubbles: true }));
                        inputById.dispatchEvent(new Event('input', { bubbles: true }));
                    } else if(inputByName && inputByName.type === 'radio'){
                        inputByName.checked = true;
                        inputByName.dispatchEvent(new Event('change', { bubbles: true }));
                    }
                });
            }
            
            const historyModal = document.getElementById('history-modal');
            const openModal = (modalEl) => {
                if (!modalEl) return;
                modalEl.classList.remove('hidden', 'opacity-0');
                modalEl.setAttribute('aria-hidden', 'false');
                modalEl.querySelector('.modal-content')?.classList.remove('scale-95');
                document.body.classList.add('modal-open');
            };
            const closeModal = (modalEl) => {
                modalEl.classList.add('opacity-0'); modalEl.querySelector('.modal-content').classList.add('scale-95');
                setTimeout(() => { modalEl.classList.add('hidden'); modalEl.setAttribute('aria-hidden', 'true'); document.body.classList.remove('modal-open'); }, 300);
            };

            const openHistoryBtn = document.getElementById('workspace-history-btn');
            if (openHistoryBtn) {
                const openHistory = (event) => { event?.preventDefault(); openModal(historyModal); };
                openHistoryBtn.addEventListener('click', openHistory); // v153: pointerup+click both fired — the modal opened twice and focus raced
            }
            document.getElementById('close-history-modal-btn').addEventListener('click', () => closeModal(historyModal));
            historyModal.addEventListener('click', (e) => { if(e.target === historyModal) closeModal(historyModal); });

            /* v69: the header chip opens the language list directly (the drawer
               no longer carries a Language row). */
            const languageModal = document.getElementById('language-overlay');
            const openLanguagePicker = () => {
                openModal(languageModal);
                setTimeout(() => document.querySelector('.lang-btn.is-active')?.focus(), 60); // v161
            };
            document.getElementById('lang-indicator')?.addEventListener('click', openLanguagePicker);
            document.getElementById('language-overlay-close-btn')?.addEventListener('click', () => closeModal(languageModal));
            languageModal?.addEventListener('click', (e) => { if (e.target === languageModal) closeModal(languageModal); });
            document.querySelectorAll('.lang-btn').forEach(b => b.addEventListener('click', () => setTimeout(() => closeModal(languageModal), 180))); // v161: button tap closes the picker

            let calculationHistory = __safeParse('calculationHistory', []);
            const historyContainer = document.getElementById('calculation-history');

            const saveToHistory = (type, data) => {
                calculationHistory.unshift({ type, data, timestamp: new Date().toISOString() });
                if (calculationHistory.length > 50) calculationHistory = calculationHistory.slice(0, 50); // v159: keep the last 50 calculations (was 10)
                localStorage.setItem('calculationHistory', JSON.stringify(calculationHistory));
                renderHistory();
            };

            const renderHistory = () => {
                historyContainer.innerHTML = '';
                if (calculationHistory.length === 0) {
                    historyContainer.innerHTML = `<p class="text-center text-gray-500 py-4" data-lang="noHistory">No calculation history yet</p>`;
                    changeLanguage(localStorage.getItem('language') || 'en');
                    return;
                }
                
                calculationHistory.forEach((item, index) => {
                    const hLang = localStorage.getItem('language') || 'en';
                    const HT = translations[hLang];
                    const hTypeKey = { concrete: 'tabConcrete', blocks: 'tabBlocks', bricks: 'tabBricks', steel: 'tabSteel', earthwork: 'tabEarthwork' }[item.type];
                    const displayType = hTypeKey ? HT[hTypeKey] : item.type.charAt(0).toUpperCase() + item.type.slice(1); // v152: one_way fallback deleted (element gone since v114)
                    const historyItem = document.createElement('div');
                    historyItem.className = 'history-item';
                    historyItem.setAttribute('data-index', index);
                    historyItem.innerHTML = `
                        <div class="flex justify-between items-center pointer-events-none">
                            <div><strong>${displayType}</strong>${item.data && item.data.nums && item.data.nums.histDetail ? `<div class="text-sm" style="color: var(--muted);">${escapeHtmlText(item.data.nums.histDetail)}</div>` : ''}<p class="text-sm">${new Date(item.timestamp).toLocaleString()}</p></div>
                            <button type="button" class="load-history-btn text-blue-400 hover:text-blue-300 pointer-events-auto" title="${HT.loadTitle}"><i data-lucide="rotate-ccw" class="w-4 h-4 pointer-events-none"></i><span>${HT.loadTitle}</span></button>
                        </div>`;
                     historyContainer.appendChild(historyItem);
                });
                
                const clearBtn = document.createElement('button');
                clearBtn.className = 'btn btn-secondary w-full mt-4';
                clearBtn.setAttribute('data-lang', 'clearHistory');
                clearBtn.textContent = translations[localStorage.getItem('language') || 'en'].clearHistory;
                clearBtn.addEventListener('click', clearHistory);
                historyContainer.appendChild(clearBtn);
                window.lucide?.createIcons?.();
            };
            
            const clearHistory = () => { calculationHistory = []; localStorage.removeItem('calculationHistory'); renderHistory(); };

            historyContainer.addEventListener('click', (e) => {
                const historyItem = e.target.closest('.history-item');
                if (historyItem && !e.target.closest('[data-lang="clearHistory"]')) {
                    const item = calculationHistory[historyItem.getAttribute('data-index')];
                    if (item) {
                        closeModal(historyModal);
                        // v121 bug fix (user report): this used to click the bare
                        // [data-tab] button — which does NOT clear body.view-home
                        // or hide #home-screen — so loading a history item while
                        // on the Home screen trapped the user with the calculator
                        // rendered UNDER the home tiles (no back bar, no bottom
                        // nav, no mobile Calculate button). openTool() does the
                        // full job: leave home, then open the right calculator.
                        if (typeof window.openTool === 'function') window.openTool(item.type);
                        else document.querySelector(`[data-tab="${item.type}"]`)?.click();
                        setTimeout(() => {
                            if (item.data && item.data.currency) previousCurrency = item.data.currency;
                            { const __st = item.data && item.data.__settings; if (__st) { try { const __cc = document.getElementById('currency'); if (__cc && __st.currency) { if (Array.prototype.some.call(__cc.options, o => o.value === __st.currency)) { __cc.value = __st.currency; } else { const __ci = document.getElementById('custom-currency'); if (__ci) __ci.value = __st.currency; __cc.value = 'other'; } previousCurrency = __cc.value; const __ciu = document.getElementById('custom-currency'); if (__ciu) __ciu.classList.toggle('hidden', __cc.value !== 'other'); __saveProjectMetaNow(); syncCurSymbols(); } /* v175: silent restore (was: synthetic change stacked two confirms) — entry was calculated with these settings already */ const __bm = document.getElementById('cement-bag-mass'); if (__bm && __st.bag) { __bm.value = String(__st.bag); prevCementBagMass = getCementBagMass(); updateCementBagNote(); /* v175: silent restore, mirrors confirm-success tail */ } const __w = document.getElementById('wastage'); if (__w && __st.wastage !== undefined && __st.wastage !== null) { __w.value = __st.wastage; __w.dispatchEvent(new Event('input', { bubbles: true })); } } catch (e) {} } } // v168: restore the calculation's own currency/bag/wastage before re-running it (settings live outside the tab form, so setFormInputValues never saw them)
                            setFormInputValues(item.type, item.data);
                            const calcBtn = document.getElementById(`calculate-${item.type}`);
                            if (calcBtn) calcBtn.click();
                        }, 100);
                    }
                }
             });

            renderHistory();
            
            /* v164: live session count on the Home Grand Total tile. */
            const refreshGrandTotalBadge = () => {
                const badge = document.getElementById('grandtotal-badge');
                if (!badge) return;
                const total = ['concrete', 'blocks', 'bricks', 'steel', 'earthwork'].reduce((s, t) => s + (sessionResults[t] ? sessionResults[t].length : 0), 0);
                const T = translations[localStorage.getItem('language') || 'en'] || {};
                badge.hidden = total === 0;
                badge.textContent = total ? `${total} ${T.itemsWord || 'items'}` : '';
            };
            document.addEventListener('app:lang', () => setTimeout(refreshGrandTotalBadge, 0)); // v164: badge word follows the UI language

            function renderSessionTable(type) {
                refreshGrandTotalBadge(); // v164: keep the home tile badge current on every session change
                const tableBody = document.getElementById(`${type}-table-body`);
                const tableSection = document.getElementById(`${type}-table-section`);
                // Cells may hold words baked in the language active when they were
                // calculated ("12 bags", "Beam", cost-not-entered). Map any
                // language's wording back to the current one at render time.
                const localizeCell = window.__localizeCell;
                tableBody.innerHTML = ''; 
                const countEl = tableSection.querySelector('.session-count');
                if (countEl) countEl.textContent = String(sessionResults[type].length);

                if (sessionResults[type].length === 0) {
                    tableSection.classList.add('hidden');
                    if (type === 'concrete') document.getElementById('concrete-table-footer').innerHTML = '';
                    return;
                }

                tableSection.classList.remove('hidden');
                const table = tableSection.querySelector('table');
                const headers = [...table.querySelectorAll('thead th')].map(th => th.textContent.trim());
                let rowsHTML = '';
                const delLabel = (translations[localStorage.getItem('language') || 'en'].deleteTitle || 'Delete').replace(/"/g, '&quot;');
                sessionResults[type].forEach((result, idx) => {
                    let row = '<tr>';
                    let cellIndex = 0;
                    Object.keys(result).forEach(key => {
                        const value = result[key];
                        /* nums / quoteLines / tag are engine data, never table cells */
                        if (value === null || typeof value === 'object' || key === 'tag') return;
                        row += `<td data-label="${(headers[cellIndex] || '').replace(/"/g, '&quot;')}">${localizeCell(value)}</td>`;
                        cellIndex++;
                    });
                    row += `<td class="session-row-actions"><button type="button" class="session-row-delete" data-type="${type}" data-idx="${idx}" aria-label="${delLabel}" title="${delLabel}"><svg class="lucide w-4 h-4" aria-hidden="true"><use href="#i-x"></use></svg></button></td>`;
                    row += '</tr>';
                    rowsHTML += row;
                });
                tableBody.innerHTML = rowsHTML;

                if (type === 'concrete') {
                    const T = translations[localStorage.getItem('language') || 'en'];
                    let cumulativeVolume = 0;
                    sessionResults.concrete.forEach(r => cumulativeVolume += parseFloat(r.totalVolume));
                    document.getElementById('concrete-table-footer').innerHTML = `
                        <tr style="background-color: rgba(79, 70, 229, 0.15);">
                            <td style="text-align: end; font-weight: bold; color: inherit;" data-lang="cumulativeTotal">${T.cumulativeTotal}:</td>
                            <td style="font-weight: bold; text-align: start;">${cumulativeVolume.toFixed(2)} m³</td>
                            <td colspan="7"></td>
                        </tr>`;
                }
            }

            /* Static printable summary sheet (used by the combined PDF) */
            const buildSummarySheetHTML = (type) => {
                try {
                    const T = translations[localStorage.getItem('language') || 'en'];
                    const data = (typeof lastCalcData !== 'undefined' && lastCalcData && lastCalcData[type]) || null;
                    const lines = (data && Array.isArray(data.quoteLines) ? data.quoteLines : []).filter((ln) => lineQty(ln) !== 0);
                    if (!lines.length) return '';
                    const savedPrices = __safeParse('estimatorQuotePrices', {});
                    const meta = __safeParse('estimatorQuoteMeta', {});
                    const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
                    const priceOf = (ln, i) => {
                        const raw = savedPrices[`${type}:${ln.key !== undefined ? ln.key : i}`]; const remembered = Object.prototype.hasOwnProperty.call(savedPrices, `${type}:${ln.key !== undefined ? ln.key : i}`) ? (raw === null || raw === '' || !Number.isFinite(Number(raw)) ? null : Number(raw)) : undefined; /* v165: a consciously cleared price (saved null) stays cleared -- no resurrection from settings */
                        return remembered !== undefined ? remembered : (ln.unitPrice === undefined ? null : ln.unitPrice);
                    };
                    let cur = '';
                    try { cur = getCurrency(); } catch (e) { cur = ''; }
                    const rows = lines.map((ln, i) => {
                        const p = priceOf(ln, i);
                        const hasP = p !== null && p !== undefined && p !== '';
                        const n = lineQty(ln);
                        const amount = hasP && n !== null ? Number(p) * n : null;
                        return `<tr><td>${esc(localizeCell(stripTags(ln.item)))}<span class="quote-qty-inline">${esc(localizeCell(ln.qty))}</span></td><td class="quote-qty-col">${esc(localizeCell(ln.qty))}</td><td>${hasP ? esc(cur) + formatMoney(Number(p), cur) : ''}</td><td>${amount === null ? '' : esc(cur) + formatMoney(amount, cur)}</td></tr>`; // v162: qty stacks under item on <=480px (CSS hides the qty column there)
                    }).join('');
                    const total = lines.reduce((sum, ln, i) => {
                        const p = priceOf(ln, i);
                        const n = lineQty(ln);
                        return (p !== null && p !== undefined && p !== '' && n !== null) ? sum + Number(p) * n : sum;
                    }, 0);
                    const anyUnpricedLines = lines.some((l, i) => { const p = priceOf(l, i); return p === null || p === undefined || p === ''; }); // v153: printed sheet labels partials honestly
                    const metaLine = (id, label) => (meta[id] ? `<div><strong>${esc(label)}:</strong> ${esc(meta[id])}</div>` : '');
                    return `
                        <section class="quote-sheet print-summary-sheet" style="margin-top:2rem;padding-top:1.5rem;border-top:2px solid #e5e7eb;">
                            <h2 class="quote-title">${esc(T.quoteTitle)}</h2>
                            <div class="quote-date-line"><span>${esc(T.quoteDateLabel)}</span>: ${new Date().toLocaleDateString()}</div>
                            <div class="quote-fields-static" style="margin:10px 0;font-size:.92rem;line-height:1.7;">
                                ${metaLine('project', T.quoteProject)}${metaLine('client', T.quoteClient)}${metaLine('contractor', T.quoteContractor)}${metaLine('contact', T.quoteContact)}
                            </div>
                            <table class="quote-table">
                                <thead><tr><th scope="col">${esc(T.quoteItemCol)}</th><th scope="col" class="quote-qty-col">${esc(T.quoteQtyCol)}</th><th scope="col">${esc(T.quotePriceCol)}</th><th scope="col">${esc(T.quoteAmountCol)}</th></tr></thead>
                                <tbody>${rows}</tbody>
                                <tfoot><tr><td colspan="3">${esc(anyUnpricedLines ? (T.partialSubtotal || T.quoteTotalLabel) : T.quoteTotalLabel)}</td><td>${lines.some((l, i) => priceOf(l, i) !== null && priceOf(l, i) !== undefined) ? esc(cur) + formatMoney(total, cur) : esc(T.costNotEntered)}</td></tr></tfoot>
                            </table>
                            ${meta.notes ? `<div class="quote-notes" style="margin-top:10px;"><strong>${esc(T.quoteNotesLabel)}:</strong> ${esc(meta.notes)}</div>` : ''}
                            <div class="quote-signs">
                                <div><div class="quote-sign-line"></div><div>${esc(T.quoteSignContractor)}</div></div>
                                <div><div class="quote-sign-line"></div><div>${esc(T.quoteSignClient)}</div></div>
                            </div>
                        </section>`;
                } catch (e) { return ''; }
            };
            const exportToPDF = (resultHTML, title, type) => {
                const printArea = document.getElementById('print-area');
                const lang = localStorage.getItem('language') || 'en';
                const dir = lang === 'ar' || lang === 'ku' || lang === 'ks' ? 'rtl' : 'ltr';
                const T = translations[lang];
                
                const project = readQuoteMeta();
                printArea.innerHTML = `
                    <style>
                        /* EXPLICIT DARK MODE OVERRIDE FOR PRINTING */
                        #print-area { background-color: #ffffff !important; color: #000000 !important; }
                        #print-area * { color: #000000 !important; border-color: #d1d5db !important; text-shadow: none !important; box-shadow: none !important; }
                        #print-area .card, #print-area .table-wrapper, #print-area .table-scroll-container, #print-area .result-content {
                            background-color: transparent !important; backdrop-filter: none !important; border: none !important; box-shadow: none !important;
                        }
                        #print-area .table-scroll-container::after { display: none !important; }
                        #print-area .result-actions, #print-area .save-history-btn, #print-area .export-btn, #print-area .export-open-btn, #print-area .quote-btn { display: none !important; } /* v154: Save/Share/Summary buttons never print (class rules also catch the header tray if promotion was skipped) */
                        #print-area table { width: 100%; border-collapse: collapse; margin-top: 1.5rem; font-size: 0.9rem; }
                        #print-area th, #print-area td { border: 1px solid #d1d5db !important; padding: 0.75rem 0.5rem; text-align: start; }
                        #print-area th { background-color: #f3f4f6 !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; font-weight: bold; }
                        #print-area tr:nth-child(even) td { background-color: #f9fafb !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
                        #print-area tfoot td { background-color: #e0e7ff !important; font-weight: bold !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
                        #print-area .result-item { background-color: #f9fafb !important; border: 1px solid #e5e7eb !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; margin-bottom: 0.5rem; padding: 0.5rem; border-radius: 0.375rem; }
                        #print-area h1 { color: #111827 !important; border-bottom: 2px solid #e5e7eb; padding-bottom: 1rem; margin-bottom: 2rem; font-size: 2rem; font-weight: bold; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
                        #print-area h3 { margin-top: 0; }
                        #print-area .header-title { font-weight: bold; margin-bottom: 0.5rem; }
                        #print-area svg, #print-area i { color: #4b5563 !important; stroke: #4b5563 !important; }
                        /* ===== A11Y + MOBILE PATCH ===== */
        :focus-visible { outline: 3px solid #a5b4fc; outline-offset: 2px; border-radius: 0.375rem; }
        .light-mode :focus-visible { outline-color: #4338ca; }
        #theme-toggle:focus-visible + .theme-track { outline: 3px solid #a5b4fc; outline-offset: 2px; }
        .light-mode #theme-toggle:focus-visible + .theme-track { outline-color: #4338ca; }
        /* 44px minimum tap targets */
        #workspace-history-btn, #mobile-reset, #close-error, #close-history-modal-btn,
        .load-history-btn, .btn[class*="!p-2"] {
            min-width: 44px; min-height: 44px; display: inline-flex; align-items: center; justify-content: center;
        }
        /* contrast fixes */
        .light-mode .designer-credit { color: #4b5563; }
        .btn-success { background-color: #047857; }
        .btn-success:hover { background-color: #065f46; }
        /* no sticky hover lift on touch screens */
        @media (hover: none) {
            .card:hover, .btn:hover, .history-item:hover { transform: none; }
        }
        /* save battery on phones: static background */
        @media (max-width: 640px) { body, body.light-mode { animation: none; } }
        /* respect reduced motion */
        @media (prefers-reduced-motion: reduce) {
            *, *::before, *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; }
            .card:hover, .btn:hover, .history-item:hover { transform: none !important; }
        }
    </style>
                    <div style="font-family: Vazirmatn, 'Noto Sans Arabic', sans-serif; padding: 2rem; direction: ${dir}; background: #ffffff;">
                        <h1>${project.project ? `${String(project.project).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))} — ` : ''}${title}</h1>
                        <div style="margin:-1rem 0 1.5rem; color:#4b5563 !important; font-size:.9rem;">
                            ${project.client ? `<strong>${T.quoteClient}:</strong> ${String(project.client).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))} · ` : ''}<strong>${T.quoteDateLabel}:</strong> ${project.date}
                            ${project.notes ? `<br><strong>${T.quoteNotesLabel}:</strong> ${String(project.notes).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))}` : ''}
                        </div>
                        <div>${resultHTML}${type ? buildSummarySheetHTML(type) : ''}</div>
                        <footer style="margin-top: 3rem; text-align: center; font-size: 0.8rem; color: #6b7280 !important; border-top: 1px solid #e5e7eb; padding-top: 1rem;">
                            ${T.generatedByLine.replace('{app}', T.appTitle).replace('{date}', new Date().toLocaleDateString())}
                            ${contactFooterHTML() ? `<div style="margin-top: 0.35rem;">${contactFooterHTML()}</div>` : ''}
                        </footer>
                    </div>`;
                printArea.querySelectorAll('details').forEach(det => { det.open = true; }); /* v153: collapsed trails/schedules/notes must print too */
                window.addEventListener('afterprint', () => { printArea.innerHTML = ''; }, { once: true }); // v170: afterprint clears (the 500 ms timer raced slow previews)
                setTimeout(() => { printArea.innerHTML = ''; }, 60000); /* v174: see grandtotal print */
                window.print();
            };

            const exportToCSV = async (resultCard) => {
                const T = translations[localStorage.getItem('language') || 'en'];
                const title = resultCard.querySelector('h3').textContent.trim();
                const project = readQuoteMeta();
                const q = (v) => { const str = String(v == null ? '' : v); const safe = /^[=+\-@\t\r]/.test(str) ? "'" + str : str; return `"${safe.replace(/"/g, '""')}"`; }; // v156: CSV formula-injection guard (cells starting =, +, -, @ get a leading apostrophe)
                const rows = [[q(T.quoteProject), q(project.project)], [q(T.quoteClient), q(project.client)], [q(T.quoteDateLabel), q(project.date)], [q(T.quoteItemCol), q(T.valueCol)]];
                
                resultCard.querySelectorAll('.result-item').forEach(item => {
                    if (item.getAttribute('aria-hidden') === 'true' && !/\d/.test(item.textContent || '')) return; // v169: never export hidden "Cost not entered" rows (hero-hidden rows carry digits and stay)
                    const labelEl = item.querySelector('strong');
                    const valueEl = item.querySelector('span');
                    if (labelEl && valueEl) {
                        const label = labelEl.textContent.trim();
                        const textContent = valueEl.textContent || "";
                        const value = textContent.replace(labelEl.textContent, '').trim();
                        rows.push([q(label), q(value)]); // v156: through q() so the formula guard covers these cells too
                    } else {
                        // v153: note rows without a <strong> label (hollow-block /
                        // wall-gap notes) were silently dropped from the CSV.
                        const tx = (item.textContent || '').replace(/\s+/g, ' ').trim();
                        if (tx) {
                            const ci = tx.indexOf(':');
                            if (ci > -1) rows.push([q(tx.slice(0, ci).trim()), q(tx.slice(ci + 1).trim())]);
                            else rows.push([q(tx), q('')]);
                        }
                    }
                });
                
                const totalCostEl = resultCard.querySelector('.total-cost-print strong');
                if (totalCostEl) {
                    const totalText = totalCostEl.textContent.trim();
                    const match = totalText.match(/^(.*?\))\s+(.*)$/) || totalText.match(/^(.+?)\s+([^\s\d]*\d.*)$/); // v131: label ends at its parenthetical, so a spaced currency stays in the value
                    if (match) {
                        rows.push([q(match[1].trim().replace(/:$/, '')), q(match[2].trim().replace(/^:\s*/, ''))]); // v156+v169: no stray colon on either side ("Subtotal (partial):" / ": $100.00")
                    } else {
                        rows.push([q('Total'), q(totalText)]);
                    }
                }
                
                let csvContent = rows.map(e => e.join(",")).join("\n");
                const fileName = `${safeName(title)}_estimation.csv`;
                const blob = new Blob(["\uFEFF" + csvContent], { type: 'text/csv;charset=utf-8;' });
                
                if (navigator.canShare) {
                    const file = new File([blob], fileName, { type: 'text/csv' });
                    if (navigator.canShare({ files: [file] })) {
                        try {
                            await navigator.share({
                                files: [file],
                                title: `${title} Export`
                            });
                            return;
                        } catch (error) {
                            console.log('Sharing failed or cancelled', error);
                        }
                    }
                }

                // Fallback
                const link = document.createElement("a");
                const url = URL.createObjectURL(blob);
                link.setAttribute("href", url);
                link.setAttribute("download", fileName);
                link.style.visibility = 'hidden';
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                setTimeout(() => URL.revokeObjectURL(url), 1000); // v156: release the blob URL (was leaked on every CSV export)
            };

            document.querySelector('main').addEventListener('click', (e) => {
                const exportBtn = e.target.closest('.export-btn');
                const exportCsvBtn = e.target.closest('.export-csv-btn');
                const saveHistoryBtn = e.target.closest('.save-history-btn');
                
                if (exportBtn) {
                    const activeTab = exportBtn.closest('.tab-content');
                    const tabId = activeTab.id;
                    const resultCard = exportBtn.closest('.result-card');
                    const title = resultCard.querySelector('h3').textContent;
                    const content = resultCard.querySelector('.result-content').cloneNode(true);
                    const totalCostEl = content.querySelector('.total-cost-print');
                    if (totalCostEl) totalCostEl.remove();
                    
                    let printHTML = content.innerHTML;
                    
                    // Append table to the print out if it exists and is visible
                    const tableSection = document.getElementById(`${tabId}-table-section`);
                    if (tableSection && !tableSection.classList.contains('hidden')) {
                        const clonedTable = tableSection.cloneNode(true);
                        
                        // Clean up the table for printing (remove buttons, swipe indicators)
                        clonedTable.querySelectorAll('button').forEach(btn => btn.remove());
                        clonedTable.querySelectorAll('.swipe-indicator').forEach(el => el.remove());
                        
                        // Remove overflow properties so full table prints
                        clonedTable.querySelectorAll('.overflow-x-auto').forEach(el => {
                            el.classList.remove('overflow-x-auto', 'custom-scrollbar');
                        });
                        
                        printHTML += `
                            <div style="margin-top: 2rem; padding-top: 1.5rem; border-top: 2px solid #e5e7eb;">
                                ${clonedTable.innerHTML}
                            </div>
                        `;
                    }
                    
                    exportToPDF(printHTML, title, tabId);
                }
                
                if (exportCsvBtn) {
                    exportToCSV(exportCsvBtn.closest('.result-card'));
                }
                
                if (saveHistoryBtn) {
                    const saveTab = saveHistoryBtn.closest('.tab-content');
                    const saveData = getFormInputValues(saveTab);
                    const saveNums = lastCalcData[saveTab.id] && lastCalcData[saveTab.id].nums;
                    if (saveNums) saveData.nums = JSON.parse(JSON.stringify(saveNums)); // v155: persist calc nums so the history subtitle (histDetail) actually renders — every calc sets it, the saver dropped it
                    saveData.__settings = { currency: getCurrency(), bag: getCementBagMass(), wastage: (document.getElementById('wastage') || {}).value }; // v168: history remembers the settings its numbers were calculated under
                    saveToHistory(saveTab.id, saveData);
                    if (!saveHistoryBtn.dataset.savedOriginal) saveHistoryBtn.dataset.savedOriginal = saveHistoryBtn.innerHTML; // v168: a fast second tap must never snapshot the check icon as the button label (was: label erased forever)
                    saveHistoryBtn.innerHTML = '<i data-lucide="check" class="w-4 h-4 me-1"></i>';
                    saveHistoryBtn.classList.add('btn-success');
                    clearTimeout(saveHistoryBtn._savedTimer); // v168
                    saveHistoryBtn._savedTimer = setTimeout(() => {
                        saveHistoryBtn.innerHTML = saveHistoryBtn.dataset.savedOriginal;
                        delete saveHistoryBtn.dataset.savedOriginal;
                        saveHistoryBtn.classList.remove('btn-success');
                        window.lucide?.createIcons?.();
                    }, 2000);
                }
            });

            ['concrete', 'blocks', 'bricks', 'steel', 'earthwork'].forEach(type => {
                const clearBtn = document.getElementById(`clear-${type}-table`);
                if(clearBtn) {
                    clearBtn.addEventListener('click', async () => { /* v164: in-app confirm */
                        const T = translations[localStorage.getItem('language') || 'en'];
                        if (sessionResults[type].length && !(await confirmApp(T.confirmClearTable || 'Delete all rows in this table?'))) return;
                        sessionResults[type] = [];
                        renderSessionTable(type);
                    });
                }
            });

            /* CALCULATORS */

            /* ---- Lazy calculator chunks: each calc-*.js registers
               window.__calcHandlers.<name>; loaded on tool open / first Calculate. ---- */
            /* Money display: IQD has no coins — whole dinars with grouping.
               Other currencies keep 2 decimals with grouping ($1,250.50). */
            function formatMoney(value, currency) {
                const v = Number(value);
                if (!Number.isFinite(v)) return '';
                const cur = currency == null ? '' : String(currency);
                return cur === 'د.ع'
                    ? ' ' + v.toLocaleString(undefined, { maximumFractionDigits: 0 }) // v152: dinars read with a space after the currency sign
                    : ' ' + v.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
            }
            /* Whole item counts and weights read with locale thousands
               separators: 45,000 kg / 12,500 bricks / 366 blocks. Decimals
               are kept (40.44 kg) and volumes keep their own formatting. */
            function unitOf(n, one, many, dual, acc) { const v = Number(n); if (v === 1) return one; try { if (((window.__meStorage || localStorage).getItem('language') || 'en') === 'ar') { if (v === 2) return dual || many; if (v >= 3 && v <= 10) return many; if (v > 10) return acc || many; } } catch (e) {} return many; } // v166: Arabic 1 / dual / 3-10 plural / 11+ accusative (was: singular/plural only — "120 أسياخ")
            function formatQty(value, decimals) {
                const n = Number(value);
                if (!Number.isFinite(n)) return String(value);
                const d = decimals === undefined ? (Number.isInteger(n) ? 0 : 2) : decimals;
                return n.toLocaleString(undefined, { minimumFractionDigits: d, maximumFractionDigits: d });
            }
            function unitQty(n, one, many, dual, acc) { const v = Number(n); try { if (v === 2 && dual && (((window.__meStorage || localStorage).getItem('language') || 'en') === 'ar')) return dual; } catch (e) {} return formatQty(n) + ' ' + unitOf(n, one, many, dual, acc); } // v170: Arabic dual carries its own twoness — "2 كيسان" was wrong
            const calcCtx = { translations, fill, getCementBagMass, getCurrency, getWastageFactor, renderSessionTable, showError, sessionResults, lastCalcData, errorBox, formatMoney, formatQty, unitOf, unitQty };
            const calcPending = {}; // v169: kept (refreshVisibleResults polls it) but always empty now
            const loadCalc = (name) => Promise.resolve(); // v169: dead dynamic <script src="./calc-*.js"> loader removed — all 5 calculators merge into app.js since v66 and ship registered
            ['concrete', 'blocks', 'bricks', 'steel', 'earthwork'].forEach((name) => {
                const button = document.getElementById(`calculate-${name}`);
                if (!button) return;
                button.addEventListener('click', () => {
                    const run = () => { window.__calcHandlers?.[name]?.(calcCtx); if (lastCalcData[name]) { lastCalcData.type = name; const fEl = button.closest('.tab-content') || button.closest('form'); if (fEl) { try { Object.defineProperty(lastCalcData[name], '__sig', { value: JSON.stringify(getFormInputValues(fEl)), configurable: true, writable: true }); } catch (e) {} } } }; // v155: remember the exact inputs behind this result (settings/language refresh compares against it)
                    if (window.__calcHandlers?.[name]) run();
                    else loadCalc(name).then(run).catch(() => showError(translations[localStorage.getItem('language') || 'en'].errRequiredFields));
                });
            });

            /* v155: re-render visible results after a settings change (currency, wastage,
               bag size) or a language switch WITHOUT submitting edited-but-uncalculated
               inputs: only results whose form still matches the signature taken at
               calculate time are refreshed; edited forms keep their card for a manual
               Calculate tap. __langRecalc reuses the no-duplicate-session-row guard. */
            /* v169: queued sequential refresh — recalc clicks are async (handlers may
               still be loading), so tools rebuild one at a time; a second request
               during a run collapses into __refreshQueuedForce and replays after. */
            function refreshVisibleResults(force) {
                const __prevQuoteType = quoteCurrentType, __prevLastType = lastCalcData.type;
                if (window.__refreshActive) return void (window.__refreshQueuedForce = force);
                window.__refreshActive = true;
                window.__bgRefresh = true; /* v175: rebuilds stay silent (no haptic / hero pop) */
                const tools = ['concrete', 'blocks', 'bricks', 'steel', 'earthwork'];
                let idx = 0;
                const __qfp = (nums) => {
                    if (!nums) return '';
                    const copy = Object.assign({}, nums);
                    return delete copy.cost, delete copy.costCur, delete copy.costComplete, delete copy.histDetail, JSON.stringify(copy);
                };
                const finishTool = (type, __prev, wasLastRow) => {
                    if (window.__langRecalc = false, wasLastRow) {
                        const __fresh = lastCalcData[type];
                        sessionResults[type].push(__fresh && __qfp(__fresh.nums) === __qfp(__prev.nums) ? __fresh : __prev);
                        renderSessionTable(type);
                    }
                    step();
                };
                const step = () => {
                    if (idx >= tools.length) {
                        setTimeout(() => { if (window.__refreshActive = false, window.__bgRefresh = false, window.__langRecalc = false, quoteCurrentType = __prevQuoteType, lastCalcData.type = __prevLastType, void 0 !== window.__refreshQueuedForce) {
                            const queuedForce = window.__refreshQueuedForce;
                            delete window.__refreshQueuedForce;
                            refreshVisibleResults(queuedForce);
                        } }, 60); /* v175: flags clear after the deferred result polish has read __bgRefresh */
                        return;
                    }
                    const type = tools[idx++], data = lastCalcData[type];
                    const res = document.getElementById(`${type}-result`);
                    const btn = document.getElementById(`calculate-${type}`);
                    if (!data || !res || res.classList.contains('hidden') || !btn) return void step();
                    const fEl = btn.closest('.tab-content') || btn.closest('form');
                    if (!force && data.__sig && fEl && JSON.stringify(getFormInputValues(fEl)) !== data.__sig) return void step();
                    const __prev = data;
                    const wasLastRow = sessionResults[type].length && sessionResults[type][sessionResults[type].length - 1] === __prev;
                    if (wasLastRow) sessionResults[type].pop();
                    window.__langRecalc = true;
                    btn.click();
                    if (lastCalcData[type] !== __prev) return void finishTool(type, __prev, wasLastRow);
                    const pending = calcPending[type];
                    pending && pending.then ? pending.then(() => setTimeout(() => finishTool(type, __prev, wasLastRow), 0)) : finishTool(type, __prev, wasLastRow); /* v177: calcPending is never assigned any more — when the click changed nothing (invalid inputs) restore the session row synchronously, or a Grand Total opened in the same tick misses the tool */
                };
                step();
            }
            window.__refreshVisibleResults = refreshVisibleResults;

            /* ===== Language switch: relabel everything that was generated at
               calculate time. Session tables and history re-render from stored
               data; an open result is re-calculated in the new language (its
               session row is not duplicated, and no auto-scroll). ===== */
            document.addEventListener('app:lang', () => {
                ['concrete', 'blocks', 'bricks', 'steel', 'earthwork'].forEach(type => {
                    if (sessionResults[type] && sessionResults[type].length) renderSessionTable(type);
                });
                if (calculationHistory.length) renderHistory();
                // v123 (user bug report): the static data-lang translator just
                // reset the Concrete dimension labels to generic Length/Width/
                // Thickness — re-apply the Column/Beam-specific labels (Se) so
                // they survive a language switch.
                if (typeof updateConcreteVisibility === 'function') updateConcreteVisibility();
                // Re-run every calculator whose result card is on screen (even
                // inside a tool tab the user has navigated away from): the
                // recalc rebuilds the card, lastCalcData and every export in
                // the new language. __langRecalc keeps rows from piling up.
                if (typeof window.__refreshVisibleResults === 'function') window.__refreshVisibleResults(true); // v156: language switch FORCES a rebuild so no card stays in the old language (settings edits below stay signature-guarded)
                // Open dialogs must follow the switch too: the quote sheet rows
                // were baked in the old language at calculate time, and the
                // Project Total modal builds its HTML when it opens.
                const qOverlay = document.getElementById('quote-overlay');
                if (qOverlay && !qOverlay.classList.contains('hidden') && quoteCurrentType) openQuote(quoteCurrentType);
                const gtOverlay = document.getElementById('grandtotal-overlay');
                if (gtOverlay && !gtOverlay.classList.contains('hidden') && window.openGrandTotal) window.openGrandTotal();
            });

            /* ===== Local material prices (quick presets / memory) =====
               Set once in Project settings; every calculator fills its empty
               price fields from these values. A value the user typed in a
               calculator is never overwritten — only empty or auto-filled
               fields follow the memory. ===== */
            const PRICES_KEY = 'estimatorPrices';
            const pricePresetMap = {
                'price-cement-bag': ['concrete-cement-cost', 'block-cement-cost', 'brick-cement-cost'],
                'price-sand': ['concrete-sand-cost', 'block-sand-cost', 'brick-sand-cost'],
                'price-aggregate': ['concrete-aggregate-cost'],
                'price-rebar': ['steel-cost'],
                'price-block': ['block-cost'],
                'price-brick': ['brick-cost'],
                'price-glue': ['block-glue-cost'],
                'price-formwork': ['concrete-formwork-cost'],
                'price-ready-mix': ['concrete-ready-mix-cost'], // v152: ready-mix price per م³
                'price-earthwork': [] /* v164: read directly by the earthwork calc (no mirror field) */
            };
            const loadPricePresets = () => {
                try { return JSON.parse(localStorage.getItem(PRICES_KEY) || '{}') || {}; } catch (e) { return {}; }
            };
            const savePricePresets = () => {
                const out = {};
                Object.keys(pricePresetMap).forEach(pid => {
                    const el = document.getElementById(pid);
                    const v = el ? String(el.value).trim() : '';
                    if (v !== '') out[pid] = v;
                });
                localStorage.setItem(PRICES_KEY, JSON.stringify(out));
            };
            const applyPricePresets = () => {
                const saved = loadPricePresets();
                Object.keys(pricePresetMap).forEach(pid => {
                    const val = saved[pid];
                    pricePresetMap[pid].forEach(tid => {
                        const el = document.getElementById(tid);
                        if (!el) return;
                        const flagged = el.dataset.presetPrice === '1';
                        if (val === undefined || val === null || val === '') {
                            if (flagged) { el.value = ''; delete el.dataset.presetPrice; }
                            return;
                        }
                        if (el.value === '' || flagged) {
                            el.value = val;
                            el.dataset.presetPrice = '1';
                        }
                    });
                });
            };
            const __validatePriceEl = (el) => { const v = String(el.value || '').trim(); const n = v === '' ? NaN : Number((window.__normalizeNumText || ((x) => x))(v)); const bad = v !== '' && (!Number.isFinite(n) || n < 0); setTimeout(() => { el.classList.toggle('input-error', bad); if (bad) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid'); }, 0); }; // v165: bad settings prices ring their own field on input (deferred a tick: the preset applier runs in the same input event)
            const __debouncedResultRefresh = () => { clearTimeout(window.__settingsRefreshTimer); window.__settingsRefreshTimer = setTimeout(() => { if (window.__pendingMetaConfirm) return; /* v174: never re-render with an unconfirmed value */ if (window.__refreshVisibleResults) window.__refreshVisibleResults(); }, 350); };
            Object.keys(pricePresetMap).forEach(pid => {
            const st = document.getElementById(pid);
                if (st) st.addEventListener('input', () => { savePricePresets(); applyPricePresets(); __validatePriceEl(st); __debouncedResultRefresh(); }); // v165: edits refresh open result cards instead of leaving them stale
                pricePresetMap[pid].forEach(tid => {
                    const el = document.getElementById(tid);
                    if (el) el.addEventListener('input', () => { delete el.dataset.presetPrice; __validatePriceEl(el); __debouncedResultRefresh(); });
                });
            });
            // v112: every open starts empty — fields back to defaults, session at
            // zero — BEFORE saved local prices are applied (those are meant to
            // persist: "Set your local rates once here").
            cleanOpenState();
            (function initPricePresets() {
                const saved = loadPricePresets();
                Object.keys(pricePresetMap).forEach(pid => {
                    const el = document.getElementById(pid);
                    if (el && saved[pid] !== undefined) el.value = saved[pid];
                });
            })();
            setTimeout(applyPricePresets, 0);
            /* v162: Clear all prices — wipe the saved presets, the settings
               fields and every flagged calculator mirror in one tap. */
            const clearAllPricesBtn = document.getElementById('clear-all-prices-btn');
            if (clearAllPricesBtn) clearAllPricesBtn.addEventListener('click', () => {
                try { localStorage.removeItem(PRICES_KEY); } catch (e) {}
                Object.keys(pricePresetMap).forEach(pid => {
                    const el = document.getElementById(pid);
                    if (el) el.value = '';
                    pricePresetMap[pid].forEach(tid => { const t = document.getElementById(tid); if (t) { t.value = ''; delete t.dataset.presetPrice; } });
                });
                savePricePresets(); if (window.__refreshVisibleResults) window.__refreshVisibleResults(); /* v165: cleared prices refresh open cards now */ if (navigator.vibrate) navigator.vibrate(10);
            });
            /* v162: currency symbol inside every settings price field. */
            const syncCurSymbols = () => { let cur = ''; try { cur = getCurrency(); } catch (e) {} document.querySelectorAll('.js-cur-sym').forEach(s => { s.textContent = cur; }); };
            ['currency', 'custom-currency'].forEach(id => { const el = document.getElementById(id); if (el) { el.addEventListener('change', () => { clearTimeout(window.__curSymTimer); window.__curSymTimer = setTimeout(() => { if (!window.__pendingMetaConfirm) syncCurSymbols(); }, 900) /* v174-guarded */; }); el.addEventListener('input', () => { clearTimeout(window.__curSymTimer); window.__curSymTimer = setTimeout(() => { if (!window.__pendingMetaConfirm) syncCurSymbols(); }, 900) /* v174-guarded */; }); /* v165: symbols follow the CONFIRMED currency */ } });
            syncCurSymbols();

            /* v114: BRC mesh presets/listeners deleted with the BRC element. */

            /* ===== Blocks: one joint-type dropdown (mortar / thin-bed glue / none) ===== */
            const blockJointTypeEl = document.getElementById('block-joint-type');
            const blockGlueFieldsEl = document.getElementById('block-glue-fields');
            const blockMortarFieldsEl = document.getElementById('block-mortar-fields');
            const updateBlockJointVisibility = () => {
                const jt = blockJointTypeEl?.value || 'mortar';
                if (blockGlueFieldsEl) blockGlueFieldsEl.classList.toggle('hidden', jt !== 'glue');
                if (blockMortarFieldsEl) blockMortarFieldsEl.classList.toggle('hidden', jt !== 'mortar');
            };
            if (blockJointTypeEl) blockJointTypeEl.addEventListener('change', () => {
                const th = document.getElementById('block-mortar-thickness');
                if (blockJointTypeEl.value === 'glue') {
                    // Thin-bed glue joints are ~3 mm; the field is in cm.
                    if (th && blockPreGlueJoint === null) blockPreGlueJoint = th.value;
                    if (th) th.value = '0.3';
                } else {
                    if (th && blockPreGlueJoint !== null && th.value === '0.3') {
                        // Switching back to mortar restores the joint thickness the
                        // user had before glue overwrote it (unless they edited it).
                        th.value = blockPreGlueJoint;
                    }
                    blockPreGlueJoint = null;
                }
                updateBlockJointVisibility();
            });
            updateBlockJointVisibility();

            /* Bricks: the mortar settings only matter when the checkbox is on (values
               are kept — they come back exactly as typed when re-checked). */
            const brickMortarSettingsEl = document.getElementById('brick-mortar-settings');
            const updateBrickMortarVisibility = () => {
                const include = document.getElementById('brick-include-mortar')?.checked;
                if (brickMortarSettingsEl) brickMortarSettingsEl.classList.toggle('hidden', !include);
            };
            document.getElementById('brick-include-mortar')?.addEventListener('change', updateBrickMortarVisibility);
            updateBrickMortarVisibility();

            /* ===== Concrete grade note under the mix-ratio select ===== */
            const concreteRatioEl = document.getElementById('concrete-ratio');
            const concreteGradeNoteEl = document.getElementById('concrete-grade-note');
            const gradeNoteKey = { '1:3:6': 'gradeNoteC15', '1:2:4': 'gradeNoteC20', '1:1.5:3': 'gradeNoteC25' };
            const updateGradeNote = () => {
                if (!concreteRatioEl || !concreteGradeNoteEl) return;
                const readyNow = (document.querySelector('input[name="concrete-delivery"]:checked') || {}).value === 'ready';
                if (readyNow) { // v162 bug 2: plant-set grade note (visible, honest) — replaces the stale preset note
                    concreteGradeNoteEl.classList.remove('hidden');
                    concreteGradeNoteEl.setAttribute('data-lang', 'gradePlantSet');
                    setLangText(concreteGradeNoteEl, translations[localStorage.getItem('language') || 'en'].gradePlantSet);
                    return;
                }
                if (concreteRatioEl.value === 'custom') { concreteGradeNoteEl.classList.add('hidden'); return; } // v151: no preset note for a custom ratio
                concreteGradeNoteEl.classList.remove('hidden'); // v162 bug 1: switching back from Custom must un-hide the note
                const key = gradeNoteKey[concreteRatioEl.value] || 'gradeNoteC20';
                concreteGradeNoteEl.setAttribute('data-lang', key);
                setLangText(concreteGradeNoteEl, translations[localStorage.getItem('language') || 'en'][key]);
            };
            if (concreteRatioEl) concreteRatioEl.addEventListener('change', updateGradeNote);
            document.querySelectorAll('input[name="concrete-delivery"]').forEach(r => r.addEventListener('change', updateGradeNote)); // v162: note follows delivery mode too
            updateGradeNote();

            /* ===== Client quote (printable A4) ===== */
            const quoteMetaKey = 'estimatorQuoteMeta';
            let quoteCurrentType = '';
            const quotePriceKey = 'estimatorQuotePrices';
            const quoteOverlay = document.getElementById('quote-overlay');
            const quoteCurrency = () => { try { return getCurrency(); } catch (e) { return ''; } };
            const quoteQtyNumber = (txt) => {
                /* v168: qty strings are display-formatted in the BROWSER locale
                   ("1,483" en-US grouping, "12,5" comma-decimal, "2.500"
                   dot-thousands) — normalize the first numeric token instead
                   of blindly dropping commas (which turned 12,5 م³ into 125). */
                const m = String(txt).match(/\d[\d.,]*/);
                if (!m) return null;
                let tok = m[0].replace(/[.,]+$/, '');
                if (tok.indexOf(',') !== -1 && tok.indexOf('.') !== -1) { if (tok.lastIndexOf(',') > tok.lastIndexOf('.')) tok = tok.replace(/\./g, '').replace(',', '.'); else tok = tok.replace(/,/g, ''); } // v171: last separator is the decimal (1.234,5 -> 1234.5; 1,234.56 -> 1234.56) — mirrors __normalizeNumText
                else if (/^\d{1,3}(\.\d{3})+$/.test(tok)) tok = tok.replace(/\./g, ''); // dot-thousands
                else if (tok.indexOf('.') !== -1) tok = tok.replace(/,/g, ''); // decimal point present: commas are grouping
                else if (tok.indexOf(',') !== -1) tok = tok.split(',').slice(1).every(p => p.length === 3) ? tok.replace(/,/g, '') : tok.replace(',', '.'); // comma: 1,483 = thousands, 12,5 = decimal
                const v = parseFloat(tok);
                return Number.isFinite(v) ? v : null;
            };
            const lineQty = (ln) => { const n = ln && ln.numQty !== undefined && ln.numQty !== null ? Number(ln.numQty) : NaN; return Number.isFinite(n) ? n : quoteQtyNumber(ln && ln.qty); }; /* v175: explicit numeric qty wins — localized text parsing breaks on Arabic duals ("كيسان" has no digit to find) */
            /* v131: quoteLinesState is declared beside lastCalcData (above) */
            const renderQuoteTotals = () => {
                let total = 0;
                quoteLinesState.forEach((ln, i) => {
                    const qn = lineQty(ln);
                    const p = (ln.price === null || ln.price === undefined || !Number.isFinite(Number(ln.price))) ? null : Number(ln.price);
                    const amount = (p !== null && qn !== null) ? p * qn : null;
                    const cell = document.getElementById(`quote-amount-${i}`);
                    if (cell) cell.textContent = amount === null ? '—' : `${quoteCurrency()}${formatMoney(amount, quoteCurrency())}`;
                    if (amount !== null) total += amount;
                });
                const tEl = document.getElementById('quote-total');
                if (tEl) {
                    const Tq = translations[localStorage.getItem('language') || 'en'];
                    const anyPrice = quoteLinesState.some((l) => l.price !== null && l.price !== undefined);
                    const anyUnpriced = quoteLinesState.some((l) => l.price === null || l.price === undefined); // v152: a partial sum must never read as the Grand Total
                    tEl.textContent = anyPrice ? (anyUnpriced ? `${Tq.partialSubtotal}: ${quoteCurrency()}${formatMoney(total, quoteCurrency())}` : `${quoteCurrency()}${formatMoney(total, quoteCurrency())}`) : Tq.costNotEntered;
                const plRow = document.getElementById('quote-prices-link-row'); if (plRow) plRow.hidden = anyPrice; // v159: cost-not-entered -> one tap to the price fields
                }
            };
            /* v153: Summary-edited prices override Project Settings via
               estimatorQuotePrices — surface a one-tap reset so the override
               is never a silent trap (the button shows only while overrides
               for the current tool exist). */
            const refreshQuoteResetBtn = () => {
                const btn = document.getElementById('quote-reset-prices-btn');
                if (!btn) return;
                let has = false;
                try {
                    const saved = __safeParse(quotePriceKey, {});
                    has = Object.keys(saved).some(k => k.indexOf(`${quoteCurrentType}:`) === 0 && saved[k] !== null && saved[k] !== undefined && saved[k] !== '');
                } catch (e) {}
                btn.classList.toggle('hidden', !has);
            };
            document.getElementById('quote-reset-prices-btn')?.addEventListener('click', () => {
                try {
                    const saved = __safeParse(quotePriceKey, {});
                    Object.keys(saved).forEach(k => { if (k.indexOf(`${quoteCurrentType}:`) === 0) delete saved[k]; });
                    localStorage.setItem(quotePriceKey, JSON.stringify(saved));
                } catch (e) {}
                /* repaint the sheet from the Project Settings prices */
                const data = lastCalcData && lastCalcData[quoteCurrentType];
                const linesNow = (data && Array.isArray(data.quoteLines) ? data.quoteLines : []).filter((ln) => lineQty(ln) !== 0);
                quoteLinesState.forEach((ln, i) => {
                    const src = linesNow[i];
                    ln.price = src && src.unitPrice !== undefined ? src.unitPrice : null;
                });
                const tbody = document.getElementById('quote-items');
                if (tbody) Array.prototype.forEach.call(tbody.querySelectorAll('input.quote-price'), (inp, i) => { inp.value = (quoteLinesState[i] && quoteLinesState[i].price !== null && quoteLinesState[i].price !== undefined) ? quoteLinesState[i].price : ''; });
                renderQuoteTotals();
                refreshQuoteResetBtn();
            });
            const openQuote = (type) => {
                quoteCurrentType = type || '';
                const T = translations[localStorage.getItem('language') || 'en'];
                const data = lastCalcData && lastCalcData[type];
                const lines = (data && Array.isArray(data.quoteLines) ? data.quoteLines : []).filter((ln) => lineQty(ln) !== 0);
                if (!lines.length) { showError(T.quoteNoItems); return; }
                __quotePriceFp177 = lines.map(ln => (ln.key !== undefined ? ln.key : '') + '=' + ln.unitPrice).join('|'); /* v177: sheet builds also fingerprint calc prices, so a later recalc is detected */
                const savedPrices = __safeParse(quotePriceKey, {});
                const meta = __safeParse(quoteMetaKey, {});
                ['project', 'client', 'contractor', 'contact', 'notes'].forEach(f => {
                    const el = document.getElementById(`quote-${f}`);
                    if (el) el.value = meta[f] || '';
                });
                const dateEl = document.getElementById('quote-date-val');
                if (dateEl) dateEl.textContent = new Date().toLocaleDateString();
                const tbody = document.getElementById('quote-items');
                tbody.innerHTML = '';
                quoteLinesState = lines.map((ln, i) => {
                    const remRaw = savedPrices[`${type}:${ln.key !== undefined ? ln.key : i}`]; const remembered = Object.prototype.hasOwnProperty.call(savedPrices, `${type}:${ln.key !== undefined ? ln.key : i}`) ? (remRaw === null || remRaw === '' || !Number.isFinite(Number(remRaw)) ? null : Number(remRaw)) : undefined; /* v165: a consciously cleared price (saved null) stays cleared -- no resurrection from settings */
                    return {
                        item: ln.item, qty: ln.qty, numQty: ln.numQty, key: ln.key, /* v175 passthrough */
                        price: remembered !== undefined ? remembered : (ln.unitPrice === undefined ? null : ln.unitPrice)
                    };
                });
                quoteLinesState.forEach((ln, i) => {
                    const tr = document.createElement('tr');
                    tr.innerHTML = `<td class="quote-item"></td><td class="quote-qty quote-qty-col"></td><td><input type="text" inputmode="decimal" min="0" step="0.01" class="quote-input quote-price"></td><td class="quote-amount" id="quote-amount-${i}"></td>`;
                    tr.querySelector('.quote-item').textContent = localizeCell(stripTags(ln.item));
                    tr.querySelector('.quote-qty').textContent = localizeCell(ln.qty);
                    const qtyInline = document.createElement('span'); qtyInline.className = 'quote-qty-inline'; qtyInline.textContent = localizeCell(ln.qty); tr.querySelector('.quote-item').appendChild(qtyInline); /* v162: narrow screens read qty inline with the item */
                    const priceInput = tr.querySelector('input');
                    priceInput.setAttribute('aria-label', (stripTags(ln.item) || 'Item') + ' — ' + ((typeof T !== 'undefined' && T && T.quotePriceCol) || 'Unit price')); // v165
                    priceInput.value = (ln.price === null || ln.price === undefined) ? '' : ln.price;
                    priceInput.addEventListener('input', () => {
                        const v = priceInput.value.trim();
                        const norm = (window.__normalizeNumText || ((x) => x))(v);
                        const numRaw = norm === '' ? null : Number(norm);
                        const num = (numRaw !== null && numRaw < 0) ? 0 : numRaw; // v153: unit prices are never negative
                        if (numRaw !== null && numRaw < 0) priceInput.value = '0'; // v155: the box shows the clamped 0 (was: computed 0, displayed -5)
                        quoteLinesState[i].price = (num === null || Number.isFinite(num)) ? num : null;
                        const saved = __safeParse(quotePriceKey, {});
                        saved[`${type}:${quoteLinesState[i].key !== undefined ? quoteLinesState[i].key : i}`] = quoteLinesState[i].price;
                        localStorage.setItem(quotePriceKey, JSON.stringify(saved));
                        renderQuoteTotals();
                        refreshQuoteResetBtn(); // v153
                    });
                    tbody.appendChild(tr);
                });
                renderQuoteTotals();
                quoteOverlay.classList.remove('hidden');
                quoteOverlay.setAttribute('aria-hidden', 'false');
                refreshQuoteResetBtn(); // v153
                if (window.lucide) window.lucide.createIcons();
            };
            /* v126: populate the quote state from the last calculation without
               opening the sheet — the export sheet's Summary scope must work
               even when the user never tapped Summary on a result card. */
            let __quotePriceFp177 = null; /* v177: fingerprint of calc-time unitPrices at last state build (null = never built) */
            function ensureQuoteState(tool) {
                const t = tool || quoteCurrentType || (window.lastCalcData && lastCalcData.type) || '';
                if (!t) return false;
                /* v177: always rebuild below from lastCalcData[t].quoteLines — the old early-return kept sending stale quantities/prices to WhatsApp/Copy after a recalc or price edit (the PDF read quoteLines directly, so they disagreed) */
                const data = lastCalcData && lastCalcData[t];
                const lines = (data && Array.isArray(data.quoteLines) ? data.quoteLines : []).filter((ln) => lineQty(ln) !== 0);
                if (!lines.length) return false;
                quoteCurrentType = t;
                const __fp177 = lines.map(ln => (ln.key !== undefined ? ln.key : '') + '=' + ln.unitPrice).join('|');
                const __pricesMoved177 = __quotePriceFp177 !== null && __fp177 !== __quotePriceFp177; /* v177: a recalc with new settings prices moves the fingerprint — remembered sheet prices are then stale and must yield */
                const savedPrices = __safeParse(quotePriceKey, {});
                const __live177 = (ln) => { /* v177: current field price for this line's material (settings edits skip recalc via the v155 signature guard, so calc-time unitPrice alone can be stale) */
                    const MAP177 = {
                        concrete: { cement: 'concrete-cement-cost', sand: 'concrete-sand-cost', aggregate: 'concrete-aggregate-cost', formwork: 'concrete-formwork-cost', formworkEdge: 'concrete-formwork-cost', formworkSoffit: 'concrete-formwork-cost', readyMixM3: 'concrete-ready-mix-cost' },
                        blocks: { blocks: 'block-cost', cement: 'block-cement-cost', sand: 'block-sand-cost', glue: 'block-glue-cost' },
                        bricks: { bricks: 'brick-cost', cement: 'brick-cement-cost', sand: 'brick-sand-cost' },
                        steel: {},
                        earthwork: { volume: 'price-earthwork' }
                    };
                    let fid = (MAP177[t] || {})[ln.key] || (t === 'steel' ? 'steel-cost' : null);
                    if (!fid) return undefined;
                    const el = document.getElementById(fid); if (!el) return undefined;
                    const raw = String(el.value || '').trim(); if (!raw) return null;
                    const n = Number((window.__normalizeNumText || ((x) => x))(raw));
                    return Number.isFinite(n) ? n : null;
                };
                quoteLinesState = lines.map((ln, i) => {
                    const remRaw = savedPrices[`${t}:${ln.key !== undefined ? ln.key : i}`]; const remembered = Object.prototype.hasOwnProperty.call(savedPrices, `${t}:${ln.key !== undefined ? ln.key : i}`) ? (remRaw === null || remRaw === '' || !Number.isFinite(Number(remRaw)) ? null : Number(remRaw)) : undefined; /* v165: a consciously cleared price (saved null) stays cleared -- no resurrection from settings */
                    return {
                        item: ln.item, qty: ln.qty, numQty: ln.numQty, key: ln.key, /* v175 passthrough */
                        price: (() => { const live177 = __live177(ln); const calcP177 = ln.unitPrice === undefined ? null : ln.unitPrice; const moved177 = live177 !== undefined && live177 !== calcP177; return (!__pricesMoved177 && !moved177 && remembered !== undefined) ? remembered : (live177 !== undefined ? live177 : calcP177); })() /* v177: live settings price wins when it moved since calc; remembered sheet edits otherwise */
                    };
                });
                __quotePriceFp177 = __fp177;
                const metaE = __safeParse(quoteMetaKey, {});
                ['project', 'client', 'contractor', 'contact', 'notes'].forEach(f => {
                    const el = document.getElementById(`quote-${f}`);
                    if (el && !String(el.value || '').trim()) el.value = metaE[f] || '';
                });
                const dateElE = document.getElementById('quote-date-val');
                if (dateElE) dateElE.textContent = new Date().toLocaleDateString();
                renderQuoteTotals();
                return true;
            }
            window.__ensureQuoteState = ensureQuoteState;
            const syncQuoteColspan = () => { const c = document.getElementById('quote-total-label-cell'); if (c) c.setAttribute('colspan', window.innerWidth <= 480 ? '2' : '3'); }; // v163: editor footer follows the hidden qty column (display:none + adjusted colspan)
            syncQuoteColspan();
            window.addEventListener('resize', syncQuoteColspan);
            document.addEventListener('click', (e) => {
                const btn = e.target.closest && e.target.closest('.quote-btn');
                if (!btn) return;
                const res = btn.closest('[id$="-result"]');
                openQuote(res ? res.id.replace('-result', '') : ((window.lastCalcData && window.lastCalcData.type) || ''));
            });
            ['project', 'client', 'contractor', 'contact', 'notes'].forEach(f => {
                const el = document.getElementById(`quote-${f}`);
                if (!el) return;
                el.addEventListener('input', () => {
                    const meta = __safeParse(quoteMetaKey, {});
                    meta[f] = el.value;
                    localStorage.setItem(quoteMetaKey, JSON.stringify(meta));
                });
            });
            document.getElementById('quote-print-btn')?.addEventListener('click', () => {
                // Same single combined-PDF path as the result card's PDF button.
                const btn = (quoteCurrentType && document.querySelector(`#${quoteCurrentType}-result .export-btn`)) || document.querySelector('.result-card .export-btn');
                if (btn) btn.click();
            });
            document.getElementById('quote-close-btn')?.addEventListener('click', () => {
                quoteOverlay.classList.add('hidden');
                quoteOverlay.setAttribute('aria-hidden', 'true');
            });
            document.getElementById('quote-open-prices-btn')?.addEventListener('click', () => { // v159: straight from "Cost not entered" to the price fields
                quoteOverlay.classList.add('hidden');
                quoteOverlay.setAttribute('aria-hidden', 'true');
                if (typeof window.openTool === 'function') window.openTool('settings');
            });
            /* v127: tap-outside-to-close */
            quoteOverlay.addEventListener('click', (e) => {
                if (e.target === quoteOverlay) {
                    quoteOverlay.classList.add('hidden');
                    quoteOverlay.setAttribute('aria-hidden', 'true');
                }
            });
            function buildQuoteShareText() {
                ensureQuoteState();
                const T = translations[localStorage.getItem('language') || 'en'];
                const fieldVal = (id) => (document.getElementById(id)?.value || '').trim();
                const lines = [`*${T.quoteTitle}*`];
                const dateV = (document.getElementById('quote-date-val')?.textContent || '').trim();
                if (dateV) lines.push(`${T.quoteDateLabel}: ${dateV}`);
                if (fieldVal('quote-project')) lines.push(`${T.quoteProject}: ${fieldVal('quote-project')}`);
                if (fieldVal('quote-client')) lines.push(`${T.quoteClient}: ${fieldVal('quote-client')}`);
                if (fieldVal('quote-contractor')) lines.push(`${T.quoteContractor}: ${fieldVal('quote-contractor')}`);
                if (fieldVal('quote-contact')) lines.push(`${T.quoteContact}: ${fieldVal('quote-contact')}`);
                lines.push('');
                quoteLinesState.forEach(ln => {
                    const qn = lineQty(ln);
                    const hasPrice = ln.price !== null && ln.price !== undefined;
                    const amount = hasPrice && qn !== null ? ln.price * qn : null;
                    const priceTxt = hasPrice ? ` \u00d7 ${quoteCurrency()}${formatMoney(ln.price, quoteCurrency())}` : '';
                    const amountTxt = amount === null ? '' : ` = ${quoteCurrency()}${formatMoney(amount, quoteCurrency())}`;
                    lines.push(`\u2022 ${localizeCell(stripTags(ln.item))}: ${localizeCell(ln.qty)}${priceTxt}${amountTxt}`);
                });
                lines.push('');
                const qtRaw = (document.getElementById('quote-total')?.textContent || '').trim();
                const partialPfx = `${T.partialSubtotal}:`;
                if (qtRaw.indexOf(partialPfx) === 0) lines.push(`${T.partialSubtotal} — ${qtRaw.slice(partialPfx.length).trim()}`); // v153: never "Grand total: Subtotal (partial):" // v156: em-dash separator (the old ': ' left a dangling colon after the parenthesis)
                else lines.push(`${T.quoteTotalLabel}: ${qtRaw}`);
                if (fieldVal('quote-notes')) lines.push(`${T.quoteNotesLabel}: ${fieldVal('quote-notes')}`);
                const cfQuote = contactFooterText();
                if (cfQuote) { lines.push(''); lines.push(cfQuote); }
                return lines.join('\n');
            }
            async function shareTextOrCopy(title, text) {
                /* v153+v155: the export sheet's Copy must COPY — clipboard API, then the
                   execCommand fallback (insecure LAN origins have no navigator.clipboard);
                   the native share sheet stays only as a last resort. */
                if (await copyTextCompat(text)) { showCopyToast(); return 'copied'; }
                try {
                    if (navigator.share) { await navigator.share({ title: title, text: text }); return 'shared'; }
                } catch (e) { if (e && e.name === 'AbortError') return 'aborted'; }
                return 'copied'; // v152 contract: the sheet is already closed; nothing more can be done
            }
            /* v152: visible "Copied" confirmation — the export sheet closes on
               Copy, so the old button-label flash (on hidden plumbing) was
               invisible and users could not tell whether anything copied. */
            let copyToastTimer = null;
            function showCopyToast() {
                const el = document.getElementById('copy-toast');
                const txt = document.getElementById('copy-toast-text');
                if (!el || !txt) return;
                txt.textContent = translations[localStorage.getItem('language') || 'en'].copiedToast || 'Copied to clipboard';
                el.classList.remove('hidden');
                clearTimeout(copyToastTimer);
                copyToastTimer = setTimeout(() => el.classList.add('hidden'), 2200);
            }
            window.__showCopyToast = showCopyToast; // v153: the export-sheet IIFE runs outside this closure
            window.__showError = showError; // v156: same closure bridge for the export guard message
            function flashShareLabel(btn) {
                const span = btn && btn.querySelector('span');
                if (!span) return;
                const orig = span.textContent;
                span.textContent = translations[localStorage.getItem('language') || 'en'].quoteWhatsappDone || 'Copied';
                setTimeout(() => { span.textContent = orig; }, 2000);
            }
            document.getElementById('quote-whatsapp-btn')?.addEventListener('click', async () => {
                const text = buildQuoteShareText();
                await copyTextCompat(text); // v155: clipboard compat (HTTP LAN fallback) — WhatsApp still opens with the text
                window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
                const span = document.querySelector('#quote-whatsapp-btn span');
                if (span) {
                    const orig = span.textContent;
                    span.textContent = translations[localStorage.getItem('language') || 'en'].quoteWhatsappDone;
                    setTimeout(() => { span.textContent = orig; }, 2000);
                }
            });

            /* ===== Guided first-run intro ===== */
            const introOverlay = document.getElementById('intro-overlay');
            if (introOverlay && !localStorage.getItem('introSeen')) {
                introOverlay.classList.remove('hidden');
                let introSlide = 0;
                const slides = introOverlay.querySelectorAll('.intro-slide');
                const dots = introOverlay.querySelectorAll('.intro-dot');
                const introNext = document.getElementById('intro-next');
                const introStart = document.getElementById('intro-start');
                const showSlide = (i) => {
                    slides.forEach((sl, k) => sl.classList.toggle('is-active', k === i));
                    dots.forEach((dt, k) => dt.classList.toggle('is-active', k === i));
                    if (i >= slides.length - 1) { introNext.classList.add('hidden'); introStart.classList.remove('hidden'); }
                };
                introNext.addEventListener('click', () => { introSlide = Math.min(introSlide + 1, slides.length - 1); showSlide(introSlide); });
                introStart.addEventListener('click', () => {
                    localStorage.setItem('introSeen', '1');
                    introOverlay.classList.add('hidden');
                });
                const introSkip = document.getElementById('intro-skip');
                if (introSkip) introSkip.addEventListener('click', () => { localStorage.setItem('introSeen', '1'); introOverlay.classList.add('hidden'); }); // v154: Skip exits the guide from any slide
            }

            /* ===== Field hints: tap ? to show a plain explanation ===== */
            document.addEventListener('click', (e) => {
                const btn = e.target.closest('.hint-btn');
                if (!btn) return;
                const wrap = btn.closest('.label-with-hint');
                // v151: the earthwork factor ? shows the hint for the ACTIVE
                // mode (swell vs compaction), not always the first sibling.
                if (wrap && wrap.querySelector('#earthwork-swell-label-excav')) {
                    const bf = document.querySelector('input[name="earthwork-mode"]:checked')?.value === 'backfill';
                    const h = document.getElementById(bf ? 'earthwork-hint-compaction' : 'earthwork-hint-swell');
                    if (h) h.classList.toggle('hidden');
                    return;
                }
                const hint = wrap && wrap.nextElementSibling;
                if (hint && hint.classList.contains('field-hint')) hint.classList.toggle('hidden');
            });

            /* ===== Sanity warnings: unusual values are flagged, not blocked ===== */
            const collectSanity = () => {
                const active = document.querySelector('.tab-content:not(.hidden)');
                const T = translations[localStorage.getItem('language') || 'en'];
                if (!active) return;
                document.querySelectorAll('.sanity-banner').forEach(b => b.remove());
                const warnings = [];
                /* v153: check EVERY wizard step (Step 1 was skipped because it is
                   never "current" on the final step — steps hide via CSS
                   display:none, not .hidden) plus #wastage, which lives outside
                   the tool tab. Genuinely hidden containers still skip, as do
                   conditionally-unused fields (zero-count opening dims, mortar
                   thickness in glue/dry mode, mode-hidden concrete fields). */
                const saneInputs = Array.prototype.slice.call(active.querySelectorAll('input[data-sane]'));
                const wastageEl = document.getElementById('wastage');
                if (wastageEl && wastageEl.dataset.sane && !active.contains(wastageEl)) saneInputs.push(wastageEl);
                const skipConditional = (inp) => {
                    if (/-(window|door)-(width|height)$/.test(inp.id)) {
                        const cnt = document.getElementById(inp.id.replace(/-(window|door)-(width|height)$/, '-num-$1s'));
                        if (cnt && !(parseFloat(cnt.value) > 0)) return true; // no windows/doors yet: dims are placeholders
                    }
                    if (inp.id === 'block-mortar-thickness') {
                        const jt = document.getElementById('block-joint-type')?.value;
                        if (jt && jt !== 'mortar') return true; // glue/dry joint: thickness unused
                    }
                    if (inp.id === 'brick-mortar-thickness') {
                        const inc = document.getElementById('brick-include-mortar');
                        if (inc && !inc.checked) return true;
                    }
                    const readyDelivery = (document.querySelector('input[name="concrete-delivery"]:checked') || {}).value === 'ready';
                    if ((inp.id === 'concrete-dry-factor' || inp.id === 'concrete-cement-density' || inp.id === 'concrete-custom-ratio') && readyDelivery) return true;
                    if (inp.id === 'concrete-truck-capacity' && !readyDelivery) return true;
                    return false;
                };
                saneInputs.forEach(inp => {
                    if ((inp.closest('.hidden') && inp.id !== 'wastage') || skipConditional(inp)) return; /* v177: #wastage lives in the always-hidden settings wrapper on calculator tabs — it must still warn */
                    if (inp.value === '' || !Number.isFinite(Number(inp.value))) return;
                    const [lo, hi] = inp.dataset.sane.split(':');
                    let unit = inp.dataset.sane.split(':')[2] || '';
                    const v = Number(inp.value), L = Number(lo), H = Number(hi);
                    if (v < L || v > H) {
                        const labelEl = (inp.id && active.querySelector(`label[for="${inp.id}"]`)) ||
                                        (inp.closest('div') && inp.closest('div').querySelector('label'));
                        const label = labelEl ? labelEl.textContent.trim() : inp.id;
                        warnings.push(`${label}: ${inp.value}${unit ? ' ' + unit : ''} — ${T.sanityUnusual} (${lo}–${hi}${unit ? ' ' + unit : ''})`);
                    }
                });
                if (!warnings.length) return;
                const banner = document.createElement('div');
                banner.className = 'sanity-banner';
                banner.setAttribute('role', 'status');
                banner.innerHTML = `<strong>${T.sanityIntro}</strong><ul>${warnings.map(w => `<li>${w}</li>`).join('')}</ul>`;
                const resultDiv = document.getElementById(`${active.id}-result`);
                if (resultDiv) resultDiv.parentNode.insertBefore(banner, resultDiv);
            };
            document.addEventListener('click', (e) => {
                if (e.target.closest('[id^="calculate-"]')) collectSanity(); // v170: #mobile-calculate omitted — it triggers the real button whose click lands here (sanity ran twice)
            }, true);

            /* ===== Steel: fill typical values (assumptions only — never your measurements) ===== */
            const steelPresets = {
                footing: () => {
                    setSteelDirMode('footing', 'len', 'spacing');
                    setSteelDirMode('footing', 'wid', 'spacing');
                    const same = document.getElementById('footing-same-dir');
                    if (same && !same.checked) { same.checked = true; same.dispatchEvent(new Event('change')); }
                    setVal('footing-spacing-len', 150); setVal('footing-spacing-wid', 150);
                    setSel('footing-diameter-len', 12); setSel('footing-diameter-wid', 12);
                },
                slab: () => {
                    setSteelDirMode('slab', 'len', 'spacing');
                    setSteelDirMode('slab', 'wid', 'spacing');
                    const same = document.getElementById('slab-same-dir');
                    if (same && !same.checked) { same.checked = true; same.dispatchEvent(new Event('change')); }
                    setVal('slab-spacing-len', 150); setVal('slab-spacing-wid', 150);
                    setSel('slab-diameter-len', 10); setSel('slab-diameter-wid', 10);
                },
                beam: () => {
                    setChk('beam-include-stirrups', true);
                    setVal('beam-stirrup-spacing', 200); setVal('beam-cover', 25); setSel('beam-stirrup-diameter', 8);
                    if (!getVal('beam-diameter')) setSel('beam-diameter', 16);
                },
                column: () => {
                    setChk('column-include-stirrups', true);
                    setVal('column-stirrup-spacing', 200); setVal('column-cover', 25); setSel('column-stirrup-diameter', 8);
                    if (!getVal('column-diameter')) setSel('column-diameter', 16);
                },
            };
            function setVal(id, v) { const el = document.getElementById(id); if (el) el.value = String(v); }
            function setSel(id, v) { const el = document.getElementById(id); if (el) { el.value = String(v); el.dispatchEvent(new Event('change')); } }
            function setChk(id, on) { const el = document.getElementById(id); if (el) { el.checked = on; el.dispatchEvent(new Event('change')); } }
            function getVal(id) { const el = document.getElementById(id); return el ? el.value : ''; }
            const steelPresetBtn = document.getElementById('steel-preset-btn');
            if (steelPresetBtn) steelPresetBtn.addEventListener('click', () => {
                const el = document.getElementById('steel-element-selector')?.value;
                if (el && steelPresets[el]) steelPresets[el]();
                /* immediate visual feedback so a tap (or double-tap) is always visible */
                const Tp = translations[localStorage.getItem('language') || 'en'];
                steelPresetBtn.textContent = Tp.presetFilled || '✓ Filled!';
                clearTimeout(steelPresetBtn._filledTimer);
                steelPresetBtn._filledTimer = setTimeout(() => {
                    steelPresetBtn.textContent = (translations[localStorage.getItem('language') || 'en'].presetBtn) || 'Fill typical values';
                }, 1200);
            });

        });
/* ===== v71: the ONE export sheet =========================================
   Every export type (save / PDF / CSV / print / WhatsApp / copy) lives in
   this single sheet — once, for the whole app. The old scattered buttons
   are hidden plumbing the sheet dispatches to. */
(function () {
    'use strict';
    const overlay = document.getElementById('export-overlay');
    if (!overlay) return;
    let expDoc = 'calc';
    let expTool = null;

    /* what x how — exactly what each document can do */
    const MATRIX = {
        calc:    { save: 1, pdf: 1, csv: 1, print: 1, whats: 1, copy: 1 }, // v159 interim: calc Print/Copy ride the existing print CSS + text builder until a real PDF engine lands
        list:    { save: 0, pdf: 0, csv: 0, print: 0, whats: 1, copy: 1 },
        summary: { save: 0, pdf: 1, csv: 0, print: 1, whats: 1, copy: 1 },
        project: { save: 0, pdf: 1, csv: 0, print: 1, whats: 1, copy: 1 }
    };

    const openOverlay = () => {
        overlay.classList.remove('hidden', 'opacity-0');
        overlay.setAttribute('aria-hidden', 'false');
        document.body.classList.add('modal-open');
    };
    const closeOverlay = () => {
        overlay.classList.add('hidden');
        overlay.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('modal-open');
    };

    function resultEl() {
        const tool = expTool || (window.lastCalcData && window.lastCalcData.type) || 'concrete';
        return document.getElementById(tool + '-result');
    }
    function fire(sel) {
        const root = resultEl();
        const el = (root && root.querySelector(sel)) || document.querySelector(sel);
        if (el) { el.click(); return true; }
        return false;
    }

    function docReady(d) { // v156: a doc pill is only live when its target actually holds a calculation (was: enabled from Grand Total before calculating anything, silently firing at the empty concrete card)
        if (d === 'project') return ['concrete', 'blocks', 'bricks', 'steel', 'earthwork'].some((t) => window.lastCalcData && window.lastCalcData[t]);
        const root = resultEl();
        return !!(root && root.querySelector('.result-item'));
    }
    function runType(type) {
        const d = expDoc;
        if (!docReady(d)) { const TT = (window.__translations || {})[(window.__meStorage || localStorage).getItem('language') || 'en'] || {}; if (window.__showError) window.__showError(TT.quoteNoItems || 'Calculate first, then open the summary.'); return false; } // v156 guard
        if (d === 'summary' && window.__ensureQuoteState) window.__ensureQuoteState(expTool);
        if (type === 'save') return d === 'calc' && fire('.save-history-btn');
        if (type === 'pdf') {
            if (d === 'calc') return fire('.export-btn');
            if (d === 'project') return fire('#grandtotal-pdf-btn');
            return fire('#quote-pdf-btn');
        }
        if (type === 'csv') return d === 'calc' && fire('.export-csv-btn');
        if (type === 'print') {
            if (d === 'calc') return fire('.export-btn'); // v168: print shares the PDF path — the builder fills #print-area first (raw window.print() printed the app chrome)
            if (d === 'project') return fire('#grandtotal-print-btn');
            return d === 'summary' && fire('#quote-print-btn');
        }
        if (type === 'whats') {
            if (d === 'calc') {
                // v151: "This calculation" WhatsApp sends every result row;
                // the Shopping-list pill sends only the order rows (below).
                const root = resultEl();
                if (!root) return false;
                const lines = [];
                const h3 = root.querySelector('h3');
                if (h3) lines.push(h3.textContent.trim());
                const hvWa = root.querySelector('.rh-value'); // v155: the headline item the organiser hid (display:none) must still reach WhatsApp
                if (hvWa) { const hlWa = root.querySelector('.rh-label'); const hsWa = root.querySelector('.rh-sub'); const hcWa = root.querySelector('.rh-cost strong'); lines.push(((hlWa ? hlWa.textContent.trim() + ': ' : '') + hvWa.textContent.trim() + (hsWa && hsWa.textContent.trim() ? ' (' + hsWa.textContent.trim() + ')' : '') + (hcWa ? ' — ' + hcWa.textContent.trim() : ''))); } /* v177: hero sub-line (round-up note / tonnes) travels too, like the Shopping list */
                else { const tpWa = root.querySelector('.total-cost-print'); if (tpWa) lines.push(tpWa.textContent.replace(/\s+/g, ' ').trim()); }
                root.querySelectorAll('.result-item').forEach(it => { if (it.style.display === 'none' || it.getAttribute('aria-hidden') === 'true') return; const t = it.textContent.replace(/\s+/g, ' ').trim(); if (t) { const st = it.querySelector('strong'); const lab = st ? st.textContent.replace(/\s+/g, ' ').trim() : ''; lines.push('- ' + (lab && t.indexOf(lab) === 0 ? lab + ': ' + t.slice(lab.length).trim() : t)); } /* v176: colon after the label, like the Shopping list */ }); // v153: skip rows the organiser hid
                const cfWa = (window.__contactFooterText && window.__contactFooterText()) || '';
                if (cfWa) lines.push('', cfWa); // v153: same IG footer as every other share
                const text = lines.join('\n');
                if (!text) return false;
                window.__copyTextCompat(text); // v155: side-copy that also works over HTTP LAN
                window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
                return true;
            }
            if (d === 'list') {
                /* v126: actually open WhatsApp with the order text (the hidden
                   .order-share button only fires the native share sheet / copies). */
                const root = resultEl();
                const btn = root && root.querySelector('.order-share'); // v155: THIS tool's list only — never borrow another tool's order-share
                if (btn && btn.__buildOrderText) {
                    const text = btn.__buildOrderText();
                    if (text) {
                        window.__copyTextCompat(text); // v155: side-copy that also works over HTTP LAN — WhatsApp still opens
                        window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
                        return true;
                    }
                }
                if (root) { // v155 fallback: no order list on THIS tool — send its visible rows (headline included) instead of another tool's list
                    const ls3 = [];
                    const hv3 = root.querySelector('.rh-value');
                    if (hv3) { const hl3 = root.querySelector('.rh-label'); const hc3 = root.querySelector('.rh-cost strong'); ls3.push(((hl3 ? hl3.textContent.trim() + ': ' : '') + hv3.textContent.trim() + (hc3 ? ' — ' + hc3.textContent.trim() : ''))); }
                    root.querySelectorAll('.result-item').forEach(it => { if (it.style.display === 'none' || it.getAttribute('aria-hidden') === 'true') return; const t = it.textContent.replace(/\s+/g, ' ').trim(); if (t) { const st = it.querySelector('strong'); const lab = st ? st.textContent.replace(/\s+/g, ' ').trim() : ''; ls3.push('- ' + (lab && t.indexOf(lab) === 0 ? lab + ': ' + t.slice(lab.length).trim() : t)); } /* v176: colon after the label, like the Shopping list */ });
                    const t3 = ls3.join('\n');
                    if (t3) { window.__copyTextCompat(t3); window.open(`https://wa.me/?text=${encodeURIComponent(t3)}`, '_blank'); return true; }
                }
                return fire('.order-share');
            }
            if (d === 'project') return fire('#grandtotal-whatsapp-btn');
            return fire('#quote-whatsapp-btn');
        }
        if (type === 'copy') {
            if (d === 'calc') { // v159 interim: same text the calc WhatsApp branch builds (headline + visible rows + IG footer)
                const root = resultEl();
                if (!root) return false;
                const lines = [];
                const h3 = root.querySelector('h3');
                if (h3) lines.push(h3.textContent.trim());
                const hvC = root.querySelector('.rh-value');
                if (hvC) { const hlC = root.querySelector('.rh-label'); const hsC = root.querySelector('.rh-sub'); const hcC = root.querySelector('.rh-cost strong'); lines.push(((hlC ? hlC.textContent.trim() + ': ' : '') + hvC.textContent.trim() + (hsC && hsC.textContent.trim() ? ' (' + hsC.textContent.trim() + ')' : '') + (hcC ? ' \u2014 ' + hcC.textContent.trim() : ''))); } /* v177: hero sub-line travels too */
                else { const tpC = root.querySelector('.total-cost-print'); if (tpC) lines.push(tpC.textContent.replace(/\s+/g, ' ').trim()); }
                root.querySelectorAll('.result-item').forEach(it => { if (it.style.display === 'none' || it.getAttribute('aria-hidden') === 'true') return; const t = it.textContent.replace(/\s+/g, ' ').trim(); if (t) { const st = it.querySelector('strong'); const lab = st ? st.textContent.replace(/\s+/g, ' ').trim() : ''; lines.push('- ' + (lab && t.indexOf(lab) === 0 ? lab + ': ' + t.slice(lab.length).trim() : t)); } /* v176: colon after the label, like the Shopping list */ });
                const cfC = (window.__contactFooterText && window.__contactFooterText()) || '';
                if (cfC) lines.push('', cfC);
                const textC = lines.join('\n');
                if (!textC) return false;
                window.__copyTextCompat(textC).then((okFlag) => { if (okFlag && window.__showCopyToast) window.__showCopyToast(); });
                return true;
            }
            if (d === 'list') {
                // v151: Shopping list -> Copy puts the order list on the clipboard.
                const root = resultEl();
                const btn = root && root.querySelector('.order-share'); // v155: THIS tool's list only — never borrow another tool's order-share
                if (btn && btn.__buildOrderText) {
                    const text = btn.__buildOrderText();
                    if (text) { window.__copyTextCompat(text).then((okFlag) => { if (okFlag && window.__showCopyToast) window.__showCopyToast(); }); return true; } // v155: compat copy (HTTP LAN fallback) with toast on real success // v153: this IIFE runs outside the toast's closure — call it via window (the bare showCopyToast() threw a ReferenceError, now only after copying)
                }
                /* v153 fallback: no organiser order list — copy the visible rows instead of silently doing nothing. */
                const ls = [];
                if (root) root.querySelectorAll('.result-item').forEach(it => { if (it.style.display === 'none' || it.getAttribute('aria-hidden') === 'true') return; const t = it.textContent.replace(/\s+/g, ' ').trim(); if (t) { const st = it.querySelector('strong'); const lab = st ? st.textContent.replace(/\s+/g, ' ').trim() : ''; ls.push('- ' + (lab && t.indexOf(lab) === 0 ? lab + ': ' + t.slice(lab.length).trim() : t)); } /* v176: colon after the label, like the Shopping list */ });
                if (root) { const hvx = root.querySelector('.rh-value'); if (hvx) { const hlx = root.querySelector('.rh-label'); const hcx = root.querySelector('.rh-cost strong'); ls.unshift(((hlx ? hlx.textContent.trim() + ': ' : '') + hvx.textContent.trim() + (hcx ? ' — ' + hcx.textContent.trim() : ''))); } } // v155: headline belongs in the copy too
                const cf2 = (window.__contactFooterText && window.__contactFooterText()) || '';
                if (cf2) ls.push('', cf2);
                const fb = ls.join('\n');
                if (fb) { window.__copyTextCompat(fb).then((okFlag) => { if (okFlag && window.__showCopyToast) window.__showCopyToast(); }); return true; } // v155: compat copy (HTTP LAN fallback)
                return fire('.order-share');
            }
            if (d === 'project') return fire('#grandtotal-share-btn');
            return d === 'summary' && fire('#quote-share-btn');
        }
        return false;
    }

    function setDoc(doc) {
        expDoc = doc;
        Array.prototype.forEach.call(overlay.querySelectorAll('.export-doc'), (b) => {
            b.setAttribute('aria-checked', String(b.getAttribute('data-doc') === doc));
            const okDoc = docReady(b.getAttribute('data-doc')); // v156: grey out docs with nothing behind them
            b.classList.toggle('is-disabled', !okDoc);
            b.classList.toggle('is-gone', !okDoc); // v162: hide unsupported docs instead of long grey rows
            b.setAttribute('aria-disabled', String(!okDoc));
        });
        const m = MATRIX[doc] || MATRIX.calc;
        Array.prototype.forEach.call(overlay.querySelectorAll('.export-type'), (b) => {
            const ok = !!m[b.getAttribute('data-type')];
            b.classList.toggle('is-disabled', !ok);
            b.classList.toggle('is-gone', !ok); // v162: hide unsupported types for this doc
            b.setAttribute('aria-disabled', String(!ok));
        });
    }

    window.openExport = function (opts) {
        opts = opts || {};
        expTool = opts.tool || (window.lastCalcData && window.lastCalcData.type) || null;
        setDoc(opts.doc || 'calc');
        openOverlay();
    };

    document.addEventListener('click', (e) => {
        const open = e.target && e.target.closest && e.target.closest('.export-open-btn');
        if (open) {
            const wrap = open.closest('[id$="-result"]');
            const tool = wrap ? wrap.id.replace('-result', '') : (window.lastCalcData && window.lastCalcData.type) || null;
            window.openExport({ doc: open.getAttribute('data-scope') || 'calc', tool: tool });
            return;
        }
        const docBtn = e.target && e.target.closest && e.target.closest('.export-doc');
        if (docBtn && overlay.contains(docBtn)) { if (docBtn.getAttribute('aria-disabled') === 'true') return; setDoc(docBtn.getAttribute('data-doc')); return; } // v156: disabled doc pills are inert
        const typeBtn = e.target && e.target.closest && e.target.closest('.export-type');
        if (typeBtn && overlay.contains(typeBtn)) {
            const name = typeBtn.getAttribute('data-type');
            const m = MATRIX[expDoc] || MATRIX.calc;
            if (!m[name]) return;
            if (navigator.vibrate) navigator.vibrate(10);
            closeOverlay();
            setTimeout(() => { runType(name); }, 180);
        }
    });

    const closeBtn = document.getElementById('export-close-btn');
    if (closeBtn) closeBtn.addEventListener('click', () => closeOverlay());
    /* v127: tap-outside-to-close, like app-menu / history / language sheets */
    overlay.addEventListener('click', (e) => { if (e.target === overlay) closeOverlay(); });
})();

# Construction Material Estimator — mobile-fixed app

This is the **complete app folder**, not a screenshot. Open `index.html` through a local web server or host the folder on an HTTPS site. **Keep `index.html` and the root JavaScript files together.** Styling lives in the external `new-style.css` — keep it next to `index.html` (the single-file `material-estimator.html` build embeds its own copy of the CSS). `assets/`, `src/`, `scripts/`, and `tests/` contain build sources and checks; keep them if you want to maintain the project.

## Quick start

```bash
cd material-estimator
python -m http.server 8000
```

Open `http://localhost:8000` on your computer. For a phone on the same Wi-Fi network, open `http://YOUR-COMPUTER-LAN-IP:8000`. For **Install app** / reliable offline use on a phone, deploy the entire folder to an HTTPS host (or use localhost on the device). A downloaded HTML file opened with `file://` cannot install a service worker.

## What changed in this revision

- **Menu & Instagram polish (v178)**: the Instagram field's clear × no longer overlaps the handle (the wrap flexes and reserves padding, and the row is LTR so the × lands on the right side in RTL too), its font is 16px so iOS Safari stops zooming on focus, `m.instagram.com` pasted links strip correctly, and the field allows 128 chars so tracking parameters survive long enough to be stripped; menu button labels wrap instead of clipping on narrow/zoomed screens, the contact section aligns with the buttons (with a matching top divider), the empty offline-pill row no longer leaves a blank gap in the onefile, and the menu now sits above the toasts with background scroll locked while open; WhatsApp spelling is unified across ku/ks; "Start a new project" tooltip and confirmation now honestly list everything deleted (session rows, result cards, form fields, saved history, Summary details) in all four languages; Summary tapped before any calculation now shows its hint inside the menu instead of flashing an error behind the sheet; the Instagram input uses the `done` enter key, the Open button's aria-label keeps the full "Open Instagram" in every language, and the danger button has a real hover state.

- **Critique fixes (v177)**: background refreshes no longer scroll (the lang-recalc flag is captured before the 100 ms timer, all five calculators); Summary WhatsApp/Copy rebuilds from the latest quote lines (no more stale quantities after a recalc or price edit); partial subtotals only count prices that apply to the active mode (ready-mix vs site mix, glue vs mortar, formwork only with formwork area), and Project Grand Total keeps an explicit partial 0; Arabic duals regain their "2" when the language switches away from Arabic; the wastage sanity warning is unblocked on calculator tabs; mixed cement bag sizes round UP in the Grand Total; openings toggles are keyboard-operable (Enter/Space, aria-expanded); the earthwork truck-preset chip re-syncs after Reset; Grand Total can no longer miss a tool row during a forced refresh; "This calculation" exports include the hero sub-line; earthwork gains the settings prices shortcut; the RTL tracking reset now covers result-item/export labels and headings; jsPDF measures Latin text with helvetica metrics (right-aligned amounts no longer shift); narrow-print table stacking is scoped to screen; an empty steel member count shows the number-of-elements error instead of silently defaulting to 1; Grand Total no longer duplicates its total label; the openings thickness unit follows the trail language; index fallbacks synced; README version and changelog order corrected.

- **Critique fixes (v176)**: empty cost-divider wrapper dropped from Blocks/Bricks results; steel stepper min attributes (counts min 1, dimensions min 0); RTL letter-spacing reset for Arabic/Kurdish joining; mobile toasts lifted clear of the Calculate bar; custom-currency maxlength 8; every storage JSON.parse guarded (corrupted entries can no longer crash boot or the sheets); WhatsApp/Copy "This calculation" rows gain the label colon like the Shopping list; Grand Total print gains the date/project/client header; openings deduction line omits zero-count window/door parts.

- **Critique fixes (v175)**: hero text is now fixed white (dark-mode `--on-accent` is near-black ink for bright buttons and was unreadable on the v173 gradients), with the bright gradient ends deepened (concrete/blocks/bricks/earthwork) for small-text contrast in both modes; Summary amounts now compute from an explicit numeric `numQty` on every quote line instead of regex-scraping localized quantity text — Arabic duals ("كيسان" = 2 bags, no digit) no longer bill 50× or drop the line, and non-ASCII browser locales (ar-EG/fa) parse correctly; the Project Grand Total labels itself "Subtotal (partial)" whenever any session row is unpriced (costComplete === false across all rows, not just numeric-cost ones); confirms queue instead of overwriting each other's resolver, and History restores currency/bag settings silently (no stacked dialogs, no hanging promise, recalc runs clean); the concrete trail no longer prints "cement cement" in ar/ku/ks; Summary PDF unit prices shrink-to-fit and the Grand Total PDF anchors values after the widest label line; background refreshes (settings edits, language switch) no longer buzz or replay the hero pop; the dark quick button exposes `aria-pressed`; entering explicit 0 prices reads "Subtotal (partial): 0" instead of "Cost not entered"; glue-rate sanity unit corrected to kg/m²; the settings panel heading says "Project settings" like the menu; apple-touch-icon gets the version query.

- **Critique fixes (v174)**: fixed an unclosed comment after the theme-color meta that leaked raw text into `<head>` (manifest/title/CSS now parse in `<head>` as intended, and the mobile-geometry leak scan now covers body-visible text, unclosed `/*`, and head integrity); hero pills corrected — steel reads "Beam · 4Ø12" (bars, not beams) with a "× N members" suffix when Number of members > 1, and the concrete pill is delivery-only in Total Volume mode; changing Currency or Cement bag size now holds the deferred meta-save/badge/refresh timers while the confirm dialog is open, persisting only after confirmation (a slow Cancel leaves localStorage, badges and open results untouched); the steel hero gradient is now warm stone `#57534e→#44403c` matching its home tile; warnings and the in-card prices link span the desktop result grid; the hero pill sits in a flex header row so short pills no longer reserve half the label width; New Project resets the auto-swell tracker; print cleanup fallback extended 5s → 60s; Summary PDF footer total shrinks-to-fit like row amounts; the earthwork trail note drops the "backfill not modeled" clause in Backfill mode; copied headlines include the hero sub-line (round-up note, tonnes); Badini wording fixes (بانێن, ڕێکخستنێن, بلۆکێ/خشتێ); Arabic language-switch cells drop the numeral before duals; brick area-thickness sanity aligned with blocks (0.05:1.5 m).

- **Result hero colour-coding (v173, proposal #1)**: each tool's result hero now wears its home-tile gradient — concrete teal, blocks blue, bricks terracotta, steel slate, earthwork amber — under a subtle blueprint-grid texture, with a small element/mode pill in the corner (e.g. "Slab · Site mix", "Beam × 4", "By Area", "Excavation") read from the form's own localized labels. Pure CSS + one hero hook: no formulas, no result-DOM changes, so copy/CSV/PDF text is untouched; in print the hero collapses to the usual forced-white sheet, the pill gets a black outline, and the texture never prints.

- **Critique fixes (v172)**: export-sheet buttons now set their own text colour (no more iOS ButtonText dark-on-dark in Dark Mode); the ready-mix round-up note stays visible in the hero sub-line ("Net volume 3.60 m³ · rounded up to whole m³"); the Earthwork hero keeps spaced custom currencies together ("EUR € 500.00"); copied/WhatsApp shopping lists now read "Cement Bags: 27 bags"; steel result rows carry icons (ruler/layers/scale/wallet/warning triangle) like the other tools and tonnes appear as a hero sub-line instead of squeezed into the unit; numbers inside "See details" and trail notes get `<bdi>` isolation for RTL; price inputs reserve 60px for long custom currencies; Blocks/Bricks wall fields parse through the locale-safe `num()`; steel stirrup sections start in their checked state (no boot flash); closing the app menu restores `aria-hidden`; the orphan concrete prices link above the result is removed for uniformity across tools; the misleading `no-print` class is dropped from `.app-shell`; the bar schedule matches the dashed See-details accordion; manifest gains `id`/`categories`, theme colour aligns to `--bg` (`#edf3f5`), and the service worker matches precached icons across `?v=` queries.

- **Critique fixes (v171)**: raw Ctrl+P in dark mode now forces every surface white (result rows, order rows, calculation trails, table headers/zebra rows, inputs, secondary buttons) and hides the header, calculator nav, mobile guide and sticky action bars; the steel home tile gets a full-bleed warm-stone rebar icon matching the set (no off-white frame); the Summary quantity parser handles mixed European formats ("1.234,5" → 1234.5); the result hero keeps spaced custom currencies together ("EUR € 12,500.00"); History restores custom currencies via the custom field; plus ks ئامادە spelling restored, Arabic cost-scope wording aligned (القالب), homeTip static fallback aligned, and dead wizard leftovers (.edit-inputs-bar cleanup, edit/hide mini-dict keys) removed.

- **Critique fixes (v170)**: print cleanup now waits for `afterprint` (500 ms timers could blank slow mobile print previews); Arabic dual quantities no longer print a stray numeral ("2 كيسان" → "كيسان"); sanity warnings run once per mobile Calculate; steel stirrup errors ring only the bad fields, as do the blocks/bricks openings-thickness and mortar errors; long Summary-PDF amounts shrink to fit their column instead of running under neighbours; plus static-fallback text aligned to the live strings (swell hint/placeholder, dry factors, thickness label), glue-rate badge now reads kg/m², dead CSS/listeners removed, and ku/ar wording fixes (ناشێت, خشتی, قەبارەی alignment, حصى ~20, م³ in ready-mix strings).

- **Critique fixes (v169)**: dry-joint walls no longer promote wall-volume details into "What to order" (the block/brick count now stays on the shopping list); malformed numbers like 4.2.5 are rejected instead of silently truncated in Blocks/Bricks/Steel/Earthwork; dark-mode printing no longer puts black text on charcoal cards and hides app chrome; currency prints one way everywhere ("EUR 12,500.00", Grand Total included, digit-currencies like KD3 survive the hero); CSV exports skip hidden cost rows and keep notes whole; plus precision alignments (openings thickness, ready-mix wastage trail), the settings breakpoint unified at 640px, dead chunk-loader/CSS/listeners removed, unused nav PNG icons deleted, and ku/ks/ar wording fixes.

- **Critique fixes (v168)**: settings/language edits now refresh Session rows and Grand Total money in place (they used to freeze the old-language row); the export sheet's calc Print runs the real export builder instead of printing raw app chrome; Escape/Tab always act on the topmost open sheet (open-order stack); Summary quantities parse locale-formatted numbers correctly (12,5 m³ no longer becomes 125); Reset/New Project clear the stuck stepper error ring and the forgotten pre-glue joint thickness; a fast double-tap on Save can no longer erase its label; steel reports unpriced cost as `null` like every other tool; the three cement-density fields carry the kg/m³ badge; validation rings only the fields that are actually wrong; history entries snapshot and restore their currency/bag/wastage settings; earthwork preset chips light up for boot/mode values; the blocked-out RTL Summary Amount column regains its full width; steel button groups gained aria labels; plus translation fragment fixes (ku/ks), sanity units in m²/m³, and dead CSS/JS/asset cleanup.

- **Steel simplified to one screen (v158)**: the Rebar wizard and its Next
  button are gone — four big element buttons (Footing · Slab · Beam ·
  Column, Slab preselected) switch the form in place, driven by the same
  hidden `#steel-element-selector` the calc/history/preview already read.
  Footing/Slab share one bar row per direction: Length, Width, Cover, then
  Ø + Spacing (or Count) with a per-direction Spacing|Count segment;
  "Same bars both directions" (default) applies the length row to both
  directions — untick it for a different width row. The hidden mirrored
  `-diameter-*-alt` selects and the global `footing-mode`/`slab-mode`
  radios are deleted. Beam/Column stirrups now pre-fill Spacing 200 + Ø8.
  Slab layers sit beside Cover; shop bar length and lap splices live in one collapsed
  **Advanced settings** section; the preset button is a small link; the
  steel `?` hints are removed except Cover. No formula changed (460 keys
  per language, +`sameBarsBoth`).
- **Fifth-critique fixes (v156)**: a language switch now rebuilds visible
  result cards in the new language even when inputs were edited after
  calculating (settings edits stay signature-guarded); Sorani documents
  declare `lang="ckb"`; the RTL advanced-settings chevron points down when
  open; the second leaked `//` comment (concrete price trail) is removed,
  ready-mix capacity `0` now errors clearly instead of silently dropping the
  truck row, and the ready-mix history subtitle shows the wet volume like the
  headline; float-epsilon (`-1e-9`) on bag/brick/block/stirrup counts so
  exact fits no longer order a phantom unit (K6 cavity wall 3,500 not 3,501);
  the steel packer reuses offcut tails (two 14 m pieces on 12 m stock = 3
  bars) with a lap-schedule footnote in all four languages; export documents
  stay disabled until something is calculated; CSV cells are
  formula-injection-guarded and blob URLs revoked; Summary/Grand-Total PDF
  headers wrap; dark-mode accent buttons use dark ink `#04211c` (6.8:1, was
  white ≈2.5:1); a first-ever service-worker install no longer shows a false
  update toast; ku `کگم`/`ڕێژەیا`, ks `ژمێر` wording; steel tile and bricks
  nav glyph redrawn.
- **Fourth-critique fixes (v155)**: a raw `//` comment that leaked into the
  steel bar schedule as page text is gone; Arabic/Kurdish PDF lines are no
  longer drawn off-canvas (canvas `textAlign` under RTL); ready-mix with an
  empty/0 truck capacity no longer crashes (ordered m³ needs no capacity);
  suspended-slab edge formwork renders once with its own Summary price key
  (`formworkEdge`/`formworkSoffit`), and the site-mix trail shows the formwork
  **total**; WhatsApp/Copy "This calculation" includes the headline + total
  again (the organiser hides the originals), order lists never borrow another
  tool's, and copying works over plain-HTTP LAN (execCommand fallback);
  earthwork truck counts get the float epsilon (7 not 8); the earthwork soil
  preset survives Reset correctly (no false reset prompt, no stuck "Custom",
  auto-swell tracker restored); the glue reminder hides once glue is chosen;
  the shop-bar warning stays quiet when lap splices are on; steel wastage is
  apportioned across cut groups (no per-group ceil inflation) and overlong
  offcuts stay reusable; stirrup cover 0 is accepted; lap-splice details start
  closed everywhere; changing currency/wastage/bag size refreshes untouched
  result cards (edited inputs are never silently submitted — by settings or by
  a language switch); negative Summary prices display the clamped 0; the
  custom currency is sanitized; order rows are always one column; steel tile
  + steel/bricks nav glyphs redrawn solid (the v154 tile's rib grooves severed
  the rods into stripes); contact-hint, bottom-sheet corners, and RTL chevrons
  fixed; ks/ku/array translation polish; the single-file build no longer
  registers a service worker or carries the stale external-CSS comment.
- **Instagram contact is visible from the first screen (v154)**: the handle
  `@rezan_salih_enginner` is prefilled by default (user-confirmed spelling),
  shown on a new Home-screen contact card under the tip box, editable/clearable
  in the ☰ Menu (separate *Instagram / Social* heading), and printed at the
  bottom of shared documents as before. Clearing the field hides it again.
- **Critique fixes (v154)**: custom block/brick sizes are labelled (cm) to
  match the math; the steel bar schedule carries mobile column labels; the
  Summary always bills ready-mix by ordered m³ (trucks informational only);
  site-mix partial subtotals include entered formwork; overlong steel pieces
  order enough shop bars (`ceil`); result Save/Share buttons never print; the
  currency-switch warning also covers the ready-mix price and saved Summary
  prices; masonry counts follow the actual joint (mortar cm / glue 3 mm / dry
  0) instead of fixed market rates, with a glue reminder for AAC/thermo
  blocks; ready-mix shows an explicit ordered-m³ row with the round-up noted;
  suspended-slab soffit AND edge formwork both appear in What-to-order and as
  split Summary lines; concrete placeholders follow the element labels and the
  element selector hides in Total-Volume mode; Earthwork opens on the matching
  soil preset with loose (hauling) volume in What-to-order; the cement bag
  size suffix is localized and switching size warns when a bag price exists;
  steel steppers step sensibly (10 mm / 5 mm cover / 0.1 m); history entries
  carry a recognisable subtitle; New Project clears the previous client's
  Summary meta and saved per-line prices; the welcome guide gained a Skip
  button; sanity warnings carry units and the current currency. Icons: steel
  tile redrawn full-bleed (two diagonal ribbed rods), steel/bricks nav glyphs
  re-exported crisp. Dictionary: 458 keys/language (+7).
- **Session Results labels corrected (all calculators)**: *Description* → **Volume** in the blocks/bricks tables (it shows the wall volume in m³), *Mortar Cement* → **Cement** and *Mortar Sand* → **Sand** (clear names in every language), and the earthwork *Description* column → **Dimensions**. The cost inputs now say *Cement Cost/Bag* and *Sand Cost/m³*.
- **Typed values no longer hide behind the +/− buttons**: compact number fields use a Tailwind `!p-2` padding override that used to cancel the stepper space reservation (worst in Arabic/Kurdish RTL, where the caret and digits start on the stepper side). The reservation is now `!important`, so values always show clearly in every language.
- **"Total Volume" mode asks for the volume only**: the confusing *Wall thickness* and *Wall leaves* fields were removed from the blocks/bricks total-volume mode (total volume already contains the thickness). Blocks and bricks are counted directly from the block module (length × height × block depth), and the result matches the dimensions mode exactly. Dimensions mode still asks for width and leaves.
- **Zoom is unlocked (v152)**: pinch, double-tap, keyboard and trackpad zoom follow the browser defaults, so users can enlarge text freely; the responsive layout itself is unchanged (320 px and up, no horizontal panning).
- **Project settings**: **General Material Wastage**, **Currency** (with a custom symbol option), **Cement bag size**, and the **Local Material Prices** presets that prefill every calculator's price fields. There is no exchange-rate field — prices are never converted, and switching currency warns first so numbers are not silently reinterpreted. The old *Project information* block was removed; project / client / contact / notes now live on the Summary sheet, and wastage + currency persist across reloads.
- **Project settings is its own screen**: tapping *Project settings* in the header now opens a dedicated settings view (back bar + bottom navigation) exactly like the calculators; closing it returns to the tool you were using (or home).
- The app ships as a folder (`index.html` + `new-style.css` + the root JavaScript files + `fonts/` + `vendor/`) for web hosting, and as a **single-file `material-estimator.html`** with CSS, JS, fonts and icons embedded for easy sharing. `manifest.webmanifest`, `icon.svg` and `favicon.ico` are included so it can be installed.
- Made the language selector, visible **Dark mode** switch, settings, and history controls a tidy two-column phone toolbar. The same switch works inside calculators and remembers your choice.
- Matched the header logo to the supplied brick-wall app icons.
- Stacked narrow dimension/input rows instead of squeezing three steppers across a phone; fixed widths, RTL positioning, and bottom-nav/action-bar space. No page-width panning is required.
- Removed the desktop metric dashboard from the small-screen calculator view, so the form starts higher on the screen. Phone tabs live in the bottom navigation; tablet/desktop use the standard tabs and action buttons.
- Bottom navigation respects the device safe area, and the keyboard hides the fixed action bar while typing.
- Fixed the specific iPhone screenshot failure: universal `border-box` sizing, full-width constrained number-field wrappers, and no native duplicate spinners. The width and padding of numeric inputs now stay inside their cards, just like selects.
- The service-worker cache name tracks the app version (currently **v178**), so an updated copy replaces the old shell cleanly instead of serving a stale one.

## Verification

`npm ci && npm run test:all && npm run test:audit`  (`test:all` includes the UI suite and the mobile-geometry browser check)

Also checked actual Chromium and WebKit (Safari engine) mobile viewports at 320, 375, 390, 428, and 600 pixels. In both engines, all six form controls from the reported iPhone screenshot stayed inside the same card, including when **all external CSS requests were blocked**. All calculator tabs at 320 pixels in English, Badini, Sorani, and Arabic had no page-width overflow or page errors. Zoom follows the browser defaults (unlocked in v152 — pinch and double-tap work, the layout itself simply fits without sideways scrolling).

Editable JavaScript is in `src/*.src.js`; use `npm run build` to regenerate the minified root scripts. The custom mobile layout source is `new-style.css`; after editing CSS alone, run `npm run build:css` to rebuild it (the app loads the external `new-style.css` since v63 — only the single-file `material-estimator.html` build embeds a copy, with `new-style.css` as its single source of record). If you have an older installed Home Screen copy, replace the deployed files, open the site online once, and reinstall/clear the previous site's data if it still shows the old layout.

Result layout: after **Calculate**, the answer appears as one compact card — a hero with the headline quantity and total cost, then the "What to order" shopping list. Save / CSV / PDF / WhatsApp / Copy all live behind the single **Share / Export** sheet (per result, Summary and Project scopes); the old per-card buttons are hidden plumbing it dispatches to. Cost and breakdown rows sit behind one "See details" section, and the calculation trail prints open.

Steel tool revision (October 2026): the rebar calculator was decluttered and extended. Lap-splice settings (standard bar length is now **"Bar length in shops (m)"** in the General section, and the lap factor) live in the **"Lap splices (for long bars)"** section at the bottom of Element details (left open so the include-lap checkbox is easy to find) at the bottom of Element details — closed by default, open it to include laps. The numbered "1./2./3." step headings were removed from every tool. The element list gained **Custom bars**: add rows of diameter + number of bars + bar length for dowels, chairs and odd jobs (member count is hidden for it since the rows are absolute). Every diameter list now offers Ø8–Ø32 (8, 10, 12, 14, 16, 18, 20, 22, 25, 28, 32). The result is flat: the headline is always **Total Weight** with the grand total, "What to order" lists each diameter as shop bars (e.g. "Ø12 mm — 850 kg · 71 Bars × 12 m"), and the per-direction/per-row breakdown plus the calculation note sit in **See details**. Fixed: member count now multiplies footings, slabs and one-way runs too (before, only beams and columns counted it); session "Dimensions" column values are language-neutral ("3×2 m"); per-member amounts are labelled when the member count is over one.

Everyone's-guides revision (October 2026): four aids make the app usable without engineering knowledge. (1) **Field hints** — a small **?** next to every technical label (spacing, diameter, concrete cover, stirrups, lap factor, member count, mortar, truck capacity, swell, …) taps open a plain-language note in the current language. (2) **Fill typical values** — a button in the Steel "Element details" step fills the engineering assumptions (footing Ø12 @ 150 mm, slab Ø10 @ 150 mm, stirrups Ø8 @ 200 mm with 40 mm cover, one-way Ø10 @ 150 mm) while never touching your measured dimensions or bar counts. (3) **Sanity warnings** — unusual entries (a 30 m wall height, spacing over 300 mm) are flagged in a non-blocking amber note above the result ("looks unusual — please check (1–20 m)"); the calculation still runs. (4) **First-run guide** — a three-screen welcome (Measure → Enter → Order) shows once on first launch in all four languages and remembers dismissal.

Live language switching (October 2026): changing the language now re-labels **everything**, not just the form. An open result is quietly re-calculated in the new language (labels, "What to order", "See details", calculation notes — no duplicate session row, no page jump), and the Session Results table and History re-render their stored rows with the current language's wording (e.g. an English "12 bags" row shows "12 كيس" after switching to Arabic, and a steel "Footing" row shows "أساس").

Formula audit (October 2026): every formula in every calculator was checked against the standard engineering method and verified with hand calculations and live test vectors (`archive/formula-audit.md` has the full report). Concrete uses the absolute-volume method (1:2:4 → 7 bags, 0.44 m³ sand, 0.88 m³ gravel per m³); masonry uses the face-area method with joint allowance and a mortar-by-volume method; steel uses D²/162 with exact lap-splice algebra (splices = ceil((L−O)/(S−O))−1) and stirrup cutting lengths including 2×10d hooks; earthwork applies swell to the bank volume before counting truck loads. Three defects were found and fixed: the one-way steel result showed "(undefined)" as the element name, the English word "bags" was hardcoded in three result locations, and the blocks mortar trail did not reconcile net vs ordered mortar. Regression vectors pin all of these values in the test suite.

Language and font polish (October 2026): the language picker is ordered **ENGLISH · KURDISH BADINI · KURDISH SORANI · ARABIC** with those Latin names (the picker is now wide enough that "KURDISH SORANI" never clips). The Kurdish Badini word for a cement sack is consistently **کیسک** everywhere (Sorani keeps **کیسە**). The UI font for the Arabic-script languages is **Vazirmatn** (modern, full Sorani/Badini coverage — ڕ ڵ ێ ۆ), subsetted to the app's characters and **embedded inside index.html as a data URI**, so there is no font folder to upload and the face can never 404 or fall back to the device default.

Cost honesty, data backup and steel schedules (October 2026): an **empty price field no longer shows a fake 0.00 cost anywhere** — the result says "Cost not entered", the hero omits the cost line, and the grand total only appears once every price is filled in (a price you type as 0 is still a real, entered 0). **Project settings gained a "Data backup" card**: *Back up (JSON)* downloads one JSON file with language, theme, settings, projects, session rows and history; *Restore from file* puts all of it back (invalid files are rejected with a message). The steel result now includes a **bar-bending schedule** (a collapsed "Bar schedule" table: mark, diameter, shape — stirrups show their ring size like 220×420 mm —, number of bars, cutting length and total length per diameter) plus a schedule note covering anchorage and hooks, and the cutting lists remain grouped by diameter with 12 m shop-bar counts.

Job-site enhancements (October 2026): the steel tool gained bar schedules (mark, diameter, shape, count, cut length) and a **cutting list**; **BRC mesh, custom-bar, staircase and land-converter elements were removed in v152** — only Footing, Slab, Beam and Column remain, each with its live preview diagram.

Quote refinements (October 2026): the quote sheet gained a **Send to WhatsApp** button beside Print — it builds a clean pre-filled message (title, date, project, client, contractor, contact, itemized lines with quantities × unit price = amount, grand total, notes), copies it to the clipboard and opens WhatsApp ready to send. The land converter now recalculates on both typing and unit switching (m² / Dunum / Olak). Printing is now strictly separated in both directions: printing the quote prints only the quote sheet (never a stale #print-area), and the app's PDF print never includes the quote overlay. All new interface strings are fully translated in the four languages.

Kurdish terminology & bidi polish (October 2026): Sorani wording fixes — gross volume is **قەبارەی سەرجەم** (Badini: **قەبارێ گشتی**), wet volume is **قەبارەی تەڕ**, "ordered" is **داواکراو**, and **بەرگری** replaces the loanword in the mix-assumption notes. All ratios (1:2:4, 1:6, …) and diameters (Ø12, Ø8, …) are now wrapped in `<bdi dir="ltr">` wherever they render, so they never scramble inside Arabic-script text; label updates also preserve button icons.

Language picker hardening (October 2026): the language names are always Latin — **ENGLISH · KURDISH BADINI · KURDISH SORANI · ARABIC** — and the picker is now forced left-to-right (`dir="ltr"`) with non-breaking spaces inside the two-word names, so an RTL page can never reverse or scramble them (e.g. "BADINI KURDISH") on any phone. A regression test pins the exact four names, their order, and their survival across language switches.

No more truncated labels (October 2026): the result action row (Save / CSV / PDF / Quote) no longer squeezes buttons into equal-width columns that cut labels off ("Qu…") — buttons now size to their full text, keep their icons, and the row wraps to a second line on narrow screens. The quote toolbar (Close / Print / Save as PDF / Send to WhatsApp) wraps too. Every other title in the app was checked: the language picker, header actions, hero labels, table headers (in scroll containers), bottom-nav labels (two-line by design) and form labels all display fully.

Summary + single PDF (October 2026): the price document is now called **Summary** in all four languages (EN Summary · KU خولاسە · KS پوختە · AR ملخص) — button, window title, and WhatsApp message title all renamed. The two separate prints were merged into **one combined PDF**: the PDF button in the result card now prints the calculation **plus** the full summary sheet (items, remembered prices, amounts, grand total, notes, and both signature lines) in a single document. The separate "Print / Save as PDF" button inside the summary window was removed; its toolbar keeps Close and Send to WhatsApp. Regression tests cover the new name, the removed button, and the combined document contents.

Engineering-review fixes (October 2026): (1) honest naming — the steel tool's page title and home tile no longer say "Structural Steel" or promise "bar bending schedules"; English reads "Rebar Calculator" / "Rebar weight and cost by element" and "Select an element". (2) The steel hero is now explicitly pinned to the Total Weight row (`data-hero`), so it can never flip to bar counts; BRC keeps "Mesh to order". (3) The lab-style "Approved recipe per m³" concrete mode was removed entirely (UI, engine, translations, tests) — mixes are nominal ratios (1:2:4 etc.) plus one custom nominal ratio. (4) Printing is a single pure-CSS path: `#print-area` prints alone when filled, otherwise the app prints normally — never a blank page; the old `body.printing-quote` class toggling is gone. (5) All diameter dropdowns (including JS-built custom rows) share one list: 8, 10, 12, 14, 16, 18, 20, 22, 25, 28, 32 mm. (6) Session descriptions use language-neutral "×" notation (e.g. 3×2×0.2 m). (7) Empty prices never render 0.00 — summary grand totals say "Cost not entered" until at least one price is typed. (8) Dead DOM removed (`.mobile-sticky-footer` bar, `.global-settings-placeholder` divs); the mobile Calculate/Reset buttons are created by app-ui and wired by delegation. (9) One stylesheet of record: compiled Tailwind utilities were merged into new-style.css (marked section) and assets/app.css deleted — embed-css.mjs embeds new-style.css once at build. Total-volume mode remains volume-only (no leaves/thickness inputs), now pinned by tests.

Phone-UX fixes (October 2026): the status-bar/browser-bar colour now tracks the app theme exactly (dark meta #0b1417 = the body background; manifest theme_color aligned to #f2f6f7 instead of teal). The session-table trash button asks for confirmation before deleting rows. Earthwork converter outputs (m²/dunum/olak) are visually distinct read-only fields (dashed muted style, no keyboard). Custom bar rows gained an optional note ("What are these bars for?") that flows into the result breakdown, the session description and the Summary line items. The Summary window keeps a "Print / Save as PDF" action that runs the exact same single combined document as the result card's PDF button. Orphan hidden translation spans removed; the rebar dropdown reads "One-way slab / strip" everywhere.

> **Historical changelog:** the entries below describe their own revision.
> Features they mention that no longer exist (BRC mesh, custom bars, one-way
> slab, 40 mm default covers) were removed or changed later — the newest
> entry (v174, first entry below) describes current behaviour.

## v53

- iOS status bar: `apple-mobile-web-app-status-bar-style` = `default` (dark clock/battery, readable on the light app).
- Integer count fields (bars, number-len/wid, quantities, element counts) switch to `inputmode="numeric"` — whole items only on the mobile keypad.
- All three dialogs (history, summary sheet, first-run guide) are registered in `setupDialogs()`: Escape closes, focus is trapped and returned; the close matcher also recognises `#quote-close-btn` / `data-close-modal`.
- RTL-safe spacing: physical `mr-1` icon margins → logical `me-1` (helper added to the stylesheet) across the backup and summary toolbars.
- Labels: `#quote-notes` label wired with `for`, `#custom-currency` (hidden) gains an accessible name (`customCurrencyLabel`).
- Pinned: status-bar meta, numeric inputmodes, no `mr/ml-*`, label wiring, dialog registration (calculations.test.js); Escape-closes-summary runtime check (full-ui-check D12).

## v54

- Land area converter is a real app accordion: `.advanced-details` + `land-plot` icon + rotating `sd-chev` chevron (CSS extended so `sd-chev` also rotates inside `advanced-details`).
- Window vs. door openings now have distinct labels in every language (`windowWidth` / `windowHeight` / `doorWidth` / `doorHeight`, EN/KU/KS/AR) in Blocks and Bricks — no more identical "Opening width" rows in RTL.
- `npm run build:css` now updates the stylesheet of record: Tailwind compiles to a temp file, `scripts/merge-utilities.mjs` rewrites the utilities section of new-style.css between its markers, and embed-css re-embeds. `tailwind.config.js` scans index.html + all root scripts so JS-template classes generate. (No more writing to the deleted assets/app.css.)
- "Fill typical values" flashes `✓ Filled!` for 1.2 s so taps/double-taps are visible, then restores its translated label.
- Reset (sticky action bar + per-tool buttons) asks for confirmation before wiping a form that contains typed values; a pristine form resets silently. `confirmReset` in all four languages.
- Pinned in tests: accordion markup + icons, window/door label keys, build:css target, preset feedback and reset confirmation (D13 runtime), plus `confirm` stubs in all three JSDOM harnesses.

## v55

- Kurdish results cleanup: Badini «جی بەفیڕۆچوونێ» → «پێش بەفیڕۆچوون» (trailBeforeWaste, trailCementBeforeWaste, trailMaterialLine). The other documented artifacts (سەڵامە، ستڕێنگ، چرکە، کورد) verified already correct since v47 and pinned so they cannot return.
- Steel naming: home card now "Rebar weight, lengths, and bar counts by element" in all languages (EN title "Rebar Calculator" since v51; diameters Ø8/14/25/28/32 and the Total-Weight hero pinned since v51).
- Steel hero shows the two numbers the supplier needs: Total Weight (kg) **and** total commercial bars (12 m) — never a raw bar count as the headline.
- Project Grand Total (Project settings → "Open combined purchase order"): one overlay aggregating cement bags, sand, aggregate, adhesive, blocks, bricks, steel (kg + tonnes) with a per-diameter breakdown and 12 m bar counts, plus excavation volume and truck loads — across all five tools' session tables. Print/Save-as-PDF uses the single print path; Esc closes; empty state included. All strings ×4.
- Error box already smooth-scrolls into view on validation errors (`showError`) — now pinned against regression.
- Architecture: `npm test` pins the shipped files against their `src/*.src.js` sources, and the viewer-guard check covers the single-file build. All eight shipped root JS files start with `/* AUTO-GENERATED - DO NOT EDIT DIRECTLY... */` (written by scripts/build.mjs).
- New tests: D14 (grand total: empty state, cement/sand/aggregate/steel aggregation, per-Ø bars, print, Esc) and static pins for all of the above.

## v56

- Project Grand Total gains **Send to WhatsApp**: one tap copies a clean purchase-order text (date + currency header, cement bags & tonnes, sand + aggregate m³, blocks/bricks/adhesive, steel kg + tonnes with per-diameter 12 m bar counts, excavation m³ + truck trips) and opens `api.whatsapp.com/send?text=…`.
- Form drafts: every tool's fields auto-save to `localStorage` (debounced 300 ms) and restore after a reload/tab discard; an explicit Reset clears that tool's draft. Dynamic custom-bar rows are not draft-saved.
- New Project button in Project settings: confirm, then wipes all five session tables in one tap (`confirmNewProject` ×4).
- Project Total is reachable from the mobile bottom nav (with live session-count badge), the desktop header quick actions, and by tapping the SESSION ITEMS metric card — not just buried in settings.
- `#grandtotal-overlay` now carries full dialog semantics (`modal-overlay`, `role="dialog"`, `aria-modal`, `aria-labelledby` → `h2#grandtotal-title`, present in empty state too).
- PWA update toast: `updatefound`/`controllerchange` show a discreet "Update available — [Reload]" bar; reload swaps in the new service worker without clearing site data.
- Earthwork adds **Backfill (compaction)** mode: `loose to order = required compacted volume ÷ (1 − shrink%)`, with swapped labels/hints (defaults 15%), its own result wording, and mode-aware trails. Excavation (swell) is unchanged and remains the default.
- Session metric/badge counts now only real session-table rows (cutting-list tables inside results no longer inflate the count).
- Tests: D15 (draft restore/save/reset-clear, WhatsApp order text, header/metric/nav access, dialog semantics, backfill math 4 m³ @15% → 4.71 m³ & 2 trips, new-project wipe) + static pins for all of the above.

## v57

- SVG sprite: added the missing `i-file-text`, `i-message-circle` (exact Lucide path), `i-shopping-cart`, `i-pencil-line`, `i-upload`, and `i-chevron-right` symbols — the WhatsApp button, Summary button, Project Total buttons, intro slides, Restore button and lap-splices chevron now render instead of blank boxes. `#new-project-btn` switched `trash` → `trash-2` (the sprite's real id).
- New regression sweep in tests: every `data-lucide` name and every `#i-…` reference across index.html + all sources must have a matching `<symbol>` — blank-box icons cannot return.
- CSS sync hardened to EXACT equality (embedded block ≡ new-style.css, both directions). Note: `.bn-badge` / `.metric-card-action` / `.update-toast` already lived in new-style.css — the copies in index.html are the build embed and were byte-identical; the real hole was the one-way subset comparison in check:sync, now closed.
- Mobile header toolbar: `#header-grandtotal-btn` spans both grid columns (accent styling) so the 5 items read as a balanced 2-1-2 layout.
- Earthwork Excavation/Backfill toggle now uses the app's segmented pill `role="radiogroup"` treatment like Concrete/Blocks/Bricks.
- Compaction math safety: the shrink input clamps to max 50 in backfill mode (100 for swell), and calc-earthwork carries a backstop (`>= 90 → 89`) so `bank / (1 − shrink)` can never divide by ~zero.

## v58 — Delete rows, dinar formatting, share, BRC dims, placeholders, RTL numbers

- **Per-row session delete.** Every session table row now carries a small ✕
  (tooltip + aria-label "Delete"). Deleting one row recalculates that table,
  the session count and the Project Total badge immediately — the rest of the
  table stays put (fix a single typo without wiping the table). Cells now show
  only real display values (no more `[object Object]` from engine data).
- **IQD money has no coins.** Dinar amounts print with thousands separators and
  zero decimals (14,850,000 د.ع). USD and other currencies keep two decimals
  ($1,250.50). Physical quantities still show 2 decimals (1.50 m³).
- **Share / Copy button** next to WhatsApp in both the Summary and Project
  Total toolbars. Uses the phone's native share sheet (Telegram, Viber, mail…)
  and falls back to clipboard copy where sharing is unavailable.
- **BRC wire mesh dims match the market.** Roll mode auto-fills 2.0 × 20.0 m
  rolls; sheet mode auto-fills 2.4 × 4.8 m commercial panels.
- **Earthwork placeholders follow the mode.** Backfill suggests
  `sand ~10, subbase ~15, soil ~20`; excavation suggests
  `sand ~12, gravel ~15, clay ~30, rock ~50`.
- **RTL number inputs type LTR.** In Kurdish/Arabic, numeric fields still read
  left-to-right with the cursor at the decimal end — no mirrored numbers.

Tests: D16 (row delete, dinar grouping, share fallback, BRC dims, placeholders)
plus money-format pins across the suites. All four suites green.

## v59 — Steel audit follow-through & unified dimension format

Most items from `archive/steel-audit.md` / `archive/NATIVE_REVIEW_STRINGS.md` were verified as
already live (member-quantity multiplies every element mode, hero is always
Total Weight, Ø8–32 diameter lists, lap splices in a collapsed "Lap splices
(for long bars)" block, "One-way slab / strip", "Rebar Calculator", order
breakdown by diameter with 12 m bar counts, member-quantity label in 4
languages, reviewed Sorani/Badini wording: قەبارەی تەڕ، بڕی داواکراو، بەرگری،
کیسک/کیسە). This round completed the rest:

- **Unified dimension format.** Session and result dimensions now read
  `3 × 2 m`, `5.0 × 3.0 × 2.0 m`, `220 × 420 mm` (spaces around ×) in every
  calculator, including the openings-deducted lines in all 4 languages —
  language-neutral on every screen.
- **Regression pins.** Slab and one-way member-quantity multipliers (previously
  only footing was pinned) and the Ø8–32 diameter completeness check.

sw.js → v59. All four suites green.

## v60 — Card headings without wizard numbers

The form cards no longer read like a numbered wizard on a single-screen layout:

- **Concrete**: "Dimensions & Quantity" · "Mix Specifications" · "Costing (Optional)"
- **Blocks & Bricks**: "Wall Dimensions" (or "Wall Volume" in volume mode) ·
  "Material Specifications" · "Costing (Optional)"
- **Steel**: "General Settings" · "Element Details" · "Costing (Optional)"
- **Earthwork**: "Excavation Details" · "Haulage & Soil"

Technical: the shared `step1Dimensions` / `step2Mix` keys that served several
different headings were split (`step1WallDims`, `step1WallVolume`,
`step2Material`) so each tool keeps its own wording in all 4 languages after a
language switch; English dict values were Title-Cased to match the markup.
Regression pin: no `[data-lang^="step"]` heading may start with "N.".

sw.js → v60. All four suites green.

## v61 — Local Material Prices (quick presets / memory) + audit docs closed

- **"Local Material Prices" card in Project settings.** Set your local rates
  once — cement (per bag), sand and aggregate (per m³), rebar (per kg), block
  and brick (per piece), glue (per bag), BRC mesh (per piece), formwork (per m²).
  Every calculator fills its empty price fields from these values across all
  five tabs, follows your edits, and re-fills after Reset.
- **Typed prices always win.** A price you type in a calculator is never
  overwritten by the memory; only empty or auto-filled fields follow it.
  Clearing a setting clears its auto-filled fields (typed ones stay).
- **Backup/restore carries prices** (`prices` key in the JSON, backward
  compatible with older backup files).
- **archive/steel-audit.md and archive/NATIVE_REVIEW_STRINGS.md are marked RESOLVED/CLOSED
  (v59)** with status headers — both describe issues already shipped in
  v55–v60 and are kept for historical reference only.

11 new translation keys × 4 languages. Regression suite D17 covers the memory
behavior. sw.js → v61. All suites green (`npm test`, `test:all`, `test:ui`,
`test:audit`).

## v62 (polish round: ordering guides, fallbacks, grouped counts)

- **Concrete (Total Volume mode):** the formwork cost input now **auto-hides**
  (row hidden) instead of merely disabling. The formwork dimension note is gone
  from that row (the cost scope line already explains it).
- **Openings summaries** (blocks/bricks) stay hidden until there is at least one
  window or door **and** the opening area/volume is > 0.
- **Earthwork truck capacity:** empty or invalid entries fall back strictly to
  the standard **4 m³** before any division (no more NaN/zero-path).
- **Sand & gravel order lines** show a real-world truck guide — e.g.
  `1.85 m³ (≈ ½ standard 4 m³ truck load)` (glyph fractions of a 4 m³ truck).
- **Mixing-water label** renamed with the exact wording
  (`Estimated batch mixing water (w/c ≈ 0.55–0.60)` + AR/KU/KS).
- **Stirrup rows** are suppressed when the checkbox is off (regression pinned —
  no empty "Stirrup/spacer" rows in the result or bar schedule).
- **Thousands separators** on whole-item counts and weights
  (`12,196 blocks`, `45,000 kg`, `1,483 pcs`) — volumes and money unchanged.
  Quote amount math now treats commas as thousands separators (not decimals).
- **Keyboard flow:** every card's fields carry `enterkeyhint="next"`, the last
  field `done`.
- **Quote export:** zero-quantity lines are dropped from the PDF summary and
  WhatsApp bill; the signature block never splits across printed pages
  (`break-inside: avoid`).
- Tests: new D18 suite (12 behaviours), boot hardened against timing flakes;
  `sw.js` CACHE = **v62**.

## v63 (architecture + site usability round)

- **CSS externalized (tech-debt fix):** the ~1000-line embedded style block and
  the base64 webfonts are gone from `index.html`. Styles now load from
  `new-style.css` via a normal `<link>`; the two Vazirmatn subsets live in
  `fonts/*.woff2` and are precached by the service worker. The embed/sync
  scripts (`embed-css.mjs`, `check-embed-sync.mjs`, `pretest`) were removed —
  edit `new-style.css` and refresh. Smaller HTML on every cold load, and the
  browser can cache CSS and fonts independently.
- **Phone header decluttered:** the top bar keeps only [logo + title] and
  [language chip] + [Menu ☰]. Language, Dark mode, Project settings, Recent
  calculations and Project Total moved into a slide-out menu drawer
  (Esc closes it, focus is trapped, tapping a tool closes it).
- **Quick picks:** concrete chips (Standard slab 15 cm / Standard footing 40 cm
  / Typical column 30 × 30 cm × 3 m), a soil-type picker for earthwork
  (Sandy +12% · Common +20% · Clay +30% · Rock +50% swell), and masonry wall
  chips (Partition 10/15 cm single leaf · Structural 20 cm double leaf).
- **Live SVG diagrams:** beam cross-section with main bars, stirrups and cover;
  footing/slab/one-way rebar grids; blocks/bricks wall elevations with the
  door/window openings drawn in. They update as you type.
- **Element groups (true BOQ phases):** tag any calculation with
  Substructure / Foundation, Ground Floor, Roof Slab, or Boundary Wall. Session
  rows show a phase badge and the Project Total (PDF + WhatsApp) splits into
  per-phase material lists — order the foundation first.
- **Export hardening:** CSVs keep the UTF-8 BOM for Excel on Arabic/Kurdish
  Windows; printing gets `@page` 10 mm margins, black-and-white high-contrast
  rules for job-site printers, and no URL footers.
- **Site micro-interactions:** stepper taps tick with `navigator.vibrate`,
  preset/default values select-on-focus for instant retyping, text fields get
  an inline clear (✕), and an "Offline Ready" pill appears once the app is
  cached (shown in the menu).
- Tests: new D19 suite; sprite gains `menu`/`languages`/`check-circle-2`;
  `sw.js` CACHE = **v63** (precache includes `new-style.css` + fonts).

## v64 (PDF export round: jsPDF, phase tags, summary export)

- **Real PDF export (jsPDF 2.5.2, vendored at `vendor/jspdf.umd.min.js`, MIT —
  works fully offline).** Two new "Download PDF" buttons: the quote-page
  toolbar exports that tab's Summary sheet (`Summary_<tab>.pdf`), and the
  Project Grand Total page exports a combined `project_total.pdf` grouped by
  phase. Both use an A4 points layout with repeated table headers on page
  breaks and contractor/client signature lines. Strings with Arabic script
  (Kurdish/Arabic) are drawn with the browser's own text engine onto a canvas
  and stamped into the PDF, so shaping, bidirectional text and digits are
  always correct; Latin/digit text stays selectable PDF text. If the library
  is missing, the button falls back to the print dialog.
- **Phase tags** (carried from v63): optional tag per result — Substructure,
  Ground Floor, Roof Slab, Boundary Wall — shown as a pill on the session row
  and as grouped sections in the grand total.
- **Summary export buttons** (carried from v63): "Save CSV" (Excel-safe UTF-8),
  "PDF" (print view) and "Summary" (WhatsApp/email list) on every quote page
  and the Project page.
- Tests: new D20 suite drives both PDF exports through a stubbed save
  (headers `%PDF-`, filenames, fallback); 15 calculation pins.
  `sw.js` CACHE = **v64** (precache adds `vendor/jspdf.umd.min.js`).

## v65 (declutter round: site tools, element presets, advanced volume)

- **Land area converter moved to a "Site Tools" popup.** The Dunum/Olak/m²
  converter no longer sits inside the excavation card — it lives in its own
  popup, opened from the app menu (Menu → Site Tools), with the same live
  conversions.
- **Concrete quick picks follow the element.** Slab presets (15 cm slab,
  40 cm footing) appear for Slab / Foundation, the column preset for Column,
  and a new "Typical beam · 30 × 50 cm × 4 m" preset for Beam — never the
  other elements' chips. Quick picks also hide in Total Volume mode. (The
  column preset now fills the 3 m side as the column height, matching the
  field labels.)
- **Masonry "Total Wall Volume" mode is advanced-only.** Blocks and bricks
  show Wall Dimensions (Length × Height × Thickness) as the only main form;
  a single collapsed "Advanced / Direct m³" toggle switches to direct volume
  entry for anyone who already knows the volume. The mode radios remain
  internally, so saved flows and formulas are unchanged.
- **Dev docs archived.** steel-audit.md, NATIVE_REVIEW_STRINGS.md,
  MOBILE_REVIEW.md, CHANGES_MOBILE_FIXES.md and formula-audit.md moved to
  `archive/`; only README.md stays at the production root. `archive/lang-table.json` is a pre-fix snapshot kept for reference — it is outdated and not deployed.
- Tests: new D21 suite (preset filtering, advanced toggles, Site Tools popup
  placement); boot helper retries once when the shell/nav never builds.
  `sw.js` CACHE = **v65**.

## v66 (file-count round: one merged app.js)

- **All application JavaScript ships as one `app.js`** (250 KB). The eight
  separate files (`app-ui.js`, `concrete-calculations.js` and the five lazy
  `calc-*.js` calculator chunks) are merged at build time in their original
  load order — behavior is identical, and the calculator handlers register
  at startup so the lazy loader never needs to fetch. `src/*.src.js` remain
  the editable sources; `npm run build` minifies and merges them.
- Deploy set shrinks from ~23 files to **15**: index.html, app.js,
  new-style.css, sw.js, manifest.webmanifest, 7 icons, fonts/ (2 woff2),
  vendor/jspdf.umd.min.js. CSS/fonts/PDF library stay separate per the v63
  architecture rules.
- `sw.js` CACHE = **v66** (precache now lists the single app.js).
- Tests: smoke/nav harnesses inline the one bundle; deployment-asset and
  AUTO-GENERATED pins updated. Full chain green.

## v67 (clarity audit round: plain labels, correct hints, full localization)

Every screen and string was audited the way a first-time user meets it. Fixed:
- **Wrong help text:** the Concrete "Calculate By" (?) explained steel bar
  spacing (copy-paste from the steel tool). It now explains dimensions vs
  total volume; steel keeps its own hint.
- **Plain labels:** "Total Volume concrete (Quantities)" → "Total Volume";
  "Element group" → "Project phase" (the options are phases);
  "Number of Walls / Sections" → "Number of elements (same size)";
  "Select an element / -- Please Choose --" → "Element type / Choose
  element…"; table column "Qty" → "Quantity".
- **Two PDF buttons no longer compete:** "Print / Save as PDF" is now just
  "Print" — "Download PDF" is the button that saves a PDF file.
- **Full localization:** the custom-ratio placeholder, custom block/brick
  size placeholders, the soil-swell placeholder (both modes), and three
  screen-reader labels (earthwork mode, home screen, workspace status) were
  hardcoded English — all are dictionary-driven now (all four languages),
  and placeholders translate on language switch (new `data-lang-placeholder`
  pass).
- Tests: new guard pins; one radiogroup pin updated to the translatable
  markup. `sw.js` CACHE = **v67**.

## v68
Declutter round 2 (user request "delete it"): removed the three confusing
extras — the wall elevation preview (blocks/bricks), the Project phase picker
and ALL phase grouping (Project Total is now one flat list in the modal, the
WhatsApp text, and the project PDF), and every Quick-picks chip row
(concrete + blocks + bricks). Steel's rebar section diagram stays. The
calculators no longer write a `tag` key. Quick-picks/preset dict keys become
orphans (harmless). 6 new guard pins keep the removed UI gone.

## v69
Menu declutter (user's pick: Language row + Dark mode): the drawer keeps four
actions (Project settings · Recent calculations · Site Tools · Project Total).
The header language chip now opens a small language popup (same pinned
4-language select); Dark mode moved inside Project settings. Deep audit round
(`tests/deep-audit.mjs`): 4-language static scan, live language-switch probes,
and hand-verified formulas (concrete 1:2:4 dry-volume method, glue 4 kg/m²
25 kg bags, BRC overlap count, earthwork swell/truck loads). Fixed: stepper
+/− buttons and the bottom nav now have translated accessible names, "Clear
this table" title/aria follow the language, the steel diagram is decorative
for screen readers, and an open Quote sheet / Project Total re-render on a
language switch. Guard pins updated (drawer layout, chip popup, settings
theme, quote re-render).

## v70
Two deletions (user decision):
1. **Wall leaves gone** (blocks + bricks). The question "one leaf or two?"
   confused the flow — the wall width the user types already says how thick
   the wall is. Layers through the thickness are now derived automatically
   (wall width ÷ block width + joint), so length × width × height is all you
   enter. The thickness-mismatch error is gone with it. Double-thick walls
   still count correctly (a 40 cm wall of 20 cm blocks = 2 layers).
2. **Site Tools deleted entirely** (land area converter + popup + menu
   button). This reverses v65's "keep as popup" — the new word wins.
Guard pins updated: site tools / leaves must stay gone, handlers must derive
layers from the width. Full chain green incl. tests/deep-audit.mjs (0 findings).

## v71
One export place for the whole app (user decision: "this type of export one
 time on my app").
- The result card's 4-button row (Save / CSV / PDF / Summary), the shopping
  list's Share button, the Summary's Print/WhatsApp/Copy, and Project Total's
  4 toolbar buttons are all GONE from view — replaced by ONE "Share / Export"
  button that opens THE export sheet (bottom-sheet).
- The sheet: choose WHAT (this calculation / shopping list / priced summary /
  project) and HOW (Save / PDF / CSV / Print / WhatsApp / Copy) — each export
  type listed exactly once, with an enable/disable matrix per document.
- The old buttons remain as hidden plumbing the sheet dispatches to, so every
  existing export (PDF builder, CSV, WhatsApp text, print sheet) works unchanged.
- Project Total appears once (bottom nav + status card) — removed from the menu
  drawer (drawer = Project settings + Recent calculations).
- Fixed: bottom-nav "Project Total" label stayed English after a language
  switch (the count badge stole the label's slot — .bn-label now).
Full chain green incl. deep-audit (0 findings); export sheet tested per scope.

## v72
One price place for the whole app (user decision — delete one, keep the best).
- KEPT: the global "Local Material Prices" panel in Project settings (9
  material prices, set once). It already auto-fills every calculator.
- DELETED from view: the per-tool "Costing (Optional)" wizard step in
  concrete / blocks / bricks / steel, plus the stray inline price fields
  (glue bag price, BRC price each, formwork cost). Wizards are now 2 steps.
- The removed fields stay as hidden plumbing (auto-fill + formulas unchanged),
  so every result, cost row and "Cost not entered" behaviour works as before.
- Fixed at the root: wizard labels (Back / Next / Review & calculate / Step)
  fell back to English on phones because they have no [data-lang] carrier —
  t() now reads the live dictionary first.
- Guards: the 4 cost cards carry data-wizard-skip (wizard excludes them, but
  steel's conditionally-revealed step 2 still counts); pins assert the global
  panel exists and the cost UI stays gone. Full chain green incl. deep-audit
  (0 findings).

## v73
Stepper fix (user report: typed numbers hide under the +/− buttons on phones).
- Root cause class removed: the steppers used to float ON the input (absolute,
  with a 100px padding reservation that some compact Tailwind !p-2 fields
  could fight). Layout now places the +/− buttons BESIDE the field (flex row;
  row-reverse in RTL so they stay on the right) — a typed value can never be
  covered at any width, zoom level or language direction. Also covers
  non-.pro-input inputs (quote prices) that never got the old reservation.
- Guard pins assert .num-field stays flex and .num-stepper stays static.
Full chain green incl. deep-audit (0 findings).

## v79 — Mortar accuracy + usability wins

1. **Cavity gap is no longer counted as mortar.** When the wall width is wider
   than the block/brick system (e.g. 30 cm wall of 19 cm blocks), the leftover
   space used to be included in the mortar volume — inflating cement ~5–6×
   (28 bags instead of 3 for a 10 m³ wall). Mortar now counts only the joints;
   matched walls are unchanged. A translated note shows the uncovered width
   ("{v} cm of the wall width is not covered by the chosen unit size …").
2. **Enter key calculates** — pressing Enter in any field runs the active
   calculator (PC keyboards; does not fire inside quotes, settings or the menu).
3. **Mixing water estimate everywhere** — concrete and block mortar now show
   the same water estimate bricks had (~0.6 L per kg of cement).
4. **Dead-code cleanup** — the unreachable imperial-units machinery and 15
   dictionary words from deleted features (quick picks, site tools, phase
   picker) are removed.

## v78 — Two formula-level fixes (user-approved)

1. **Wall leaves never exceed what physically fits.** The leaf count is now
   capped at `floor(wallWidth / blockWidth)` — a 30 cm wall of 19 cm blocks is
   1 leaf (2 × 19 cm cannot fit inside 30 cm), so block orders can no longer be
   nearly doubled in such combinations. Cases that already fit (e.g. 40 cm wall
   of 20 cm blocks = 2 leaves) are unchanged. The derived leaf count is shown
   in the calculation trail ("Leaves in the wall").
2. **Main bars deduct concrete cover.** Slab, footing, beam and column main-bar
   lengths are now `member length − 2 × cover` (new cover field for slab and
   footing, default 40 mm, same as beam/column). Steel weights are ~1–5% more
   accurate and the cutting list shows the real lengths to cut. Stirrups
   already used cover. Wastage % remains your safety margin on top.

## v77 — Quick wins (polish round)

1. **Singular grammar.** Counts of 1 now read properly in all 4 languages:
   "1 Roll", "1 bag", "1 pc", "1 Sheet", "1 Bar" (and "لفة / پێچە / کیسە …"),
   plurals unchanged (کیسک / کیسە word choices preserved).
2. **Sheet counts read clean** — "3 Sheets" instead of "3 Sheets (panels)";
   "(panels)" stays in the mode choice only.
3. **Glue joint transparency** — glue-mode results show "Glue joint: 3 mm
   (thin-bed)" in the calculation trail.
4. **Wastage sanity hint** — values outside 0–30% trigger the existing
   "looks unusual — please check" hint (never blocks the calculation).
5. **Dead-code cleanup** — leftover approved-recipe line and unused "leaves"
   dictionary words removed.

## v76 — Deep bug sweep + keyboard-compat fix

A third full sweep added an edge-case battery (`tests/edge-probe.mjs` — comma
decimals, negatives, zeros, huge numbers, 0–50% wastage, BRC sheet mode, custom
bar rows, Arabic RTL boot) on top of every green suite. One real bug found and
fixed:

**Decimal commas were being eaten.** The numeric fields were `type="number"`,
which silently rejects `,` on comma-decimal keyboards (Arabic/Kurdish Android &
iOS): typing `2,5` could leave the field empty — or worse, silently become `25`
and produce an estimate for the wrong dimension. All numeric fields are now
`type="text"` + `inputmode="decimal|numeric"` (same phone keypad) with an input
normalizer (`installDecimalCommaGuard`): `2,5` → `2.5`, `1.234,5` → `1234.5`,
US-style `1,234.5` → `1234.5`, and Arabic-Indic digits with the Arabic decimal
separator (`٢٫٥`) → `2.5`. Plain values are never touched.

## v75 — Full formula & bug audit

Every formula in the app was re-derived by hand from the source and then verified
by an independent battery, `tests/formula-audit.mjs` (22 checks with awkward
numbers and hand-computed expectations — concrete dims/volume modes, blocks
custom-mm + openings, glue, bricks, steel two-way + laps, BRC rolls, earthwork
excavation/backfill, Project Total aggregation, and error guards). All five
calculators were confirmed correct: dry-volume mix method with per-material
wastage, face-grid block/brick counts with openings, d²/162 steel with laps and
stirrup hooks, swell/shrink earthwork, and perimeter formwork — all × quantity.

Bugs found and fixed in this round:

1. **Glue joints were 30 mm, not 3 mm.** The glue joint type auto-set the joint
   thickness field to `3` — that field is centimetres (`value / 100`), so the
   block face grid used 3 cm joints instead of the intended 3 mm thin-bed joint,
   undercounting blocks. It now auto-sets `0.3` (3 mm).
2. **Input trails showed `Leaves: —`.** The blocks/bricks input-trail text still
   read the leaves field deleted in v70; the dead clause is gone.
3. **Inconsistent sand precision.** Blocks/bricks order rows printed sand at 3
   decimals (`0.327 m³`) while concrete printed 2 (`1.26 m³`); all order rows now
   use 2 decimals (calculation trails keep 3-decimal precision by design).

Documented conventions (unchanged): main-bar cut length uses the full member
length (cover is deducted in stirrup geometry only), and leaves per wall =
`round(wallWidth / (blockWidth + joint))` as pinned in v72.

## v74
Result cards show ZERO export buttons (user decision — exports live in
Project Total only).
- The 4 grey buttons (Save / CSV / PDF / Summary) were already supposed to be
  hidden plumbing since v71 but leaked through CSS: Tailwind's [hidden] rule
  lost to .btn's display. Fixed with [hidden] { display: none !important }.
- The green Share/Export opener is gone from all five results too. The export
  sheet now opens from Project Total alone (its "what" pills still cover this
  calculation / shopping list / priced summary / project — nothing is lost).
- The Summary VIEW keeps its own opener; results keep the hidden plumbing the
  sheet dispatches to (row auto-hidden when it holds only plumbing).
- Suite note: test:ui needs NODE_OPTIONS=--max-old-space-size=1536 on this
  2 GB host (a 4 GB cap causes swap-death OOM).
Full chain green incl. deep-audit (0 findings).

## v80 (stabilization round)

Backup id-format + panel/dialog fixes pinned in the tests.

## v81 (formwork into Project Total)

- **Formwork lands in the Grand Total** (was computed per-calc but never added
  to `collectGrandTotals` → row + hint `grandTotal` key + all 3 export
  builders). Backfill fixed: the fill/shrink gate swallowed the SWELL input.
- Quantity ≥ 1 surfaces in the Earthwork description line. Formula-audit
  Case 11 pins `87 bags` + `/3.23/` m² formwork.

## v82 (malformed-markup sweep)

- `stripTags` layered AFTER `escapeHtmlText` (v53 chained the other way →
  escaped markup printed literally in PDF/WA/summary), applied at all 4 output
  sites. 11 dead `upgradeLabels` keys removed (×4 dictionaries).

## v83 (deep bug hunt #2)

- **Stable quote-line keys** (`key` field + `ln.key` lookups at 6 sites) —
  remembered prices no longer jump between lines when a result's words change
  length across languages.
- **GT mass correctness**: `nums.cementBagKg`/`glueBagKg` per line;
  `addCement`/`addGlue` aggregate real kg (mixed = `4.70 t ≈ 188 bags`).
- **Backup round-trip** now keeps `estimatorQuotePrices` + `estimatorQuoteMeta`
  (local price memory was silently dropped before).

## v84 (local prices follow-through)

- Quote-price inputs `inputmode="decimal"` + `__normalizeNumText` parse
  (decimal comma), remembered prices sanitized on read.
- **Currency switch converts remembered prices** (`convertPrice` over
  `estimatorQuotePrices`); custom-currency option (`other`) restored — the
  new guard was blocking it. Audit case 14 pins 2,5→2.5, 2.5 IQD→1.25 USD.

## v85 (Kurdish Sorani font + typography round)

- 49 Cyrillic lookalikes (ракит...) inside Kurdish words
  transliterated to Kurdish/Arabic letters; tatweel stripped; 31 Arabic
  letter-forms in `ku` normalized (ي/ى→ی, ك→ک).
- Font gap closed: `fonts/vazirmatn-extra.woff2` (آ ٪ … ≈) +
  `fonts/symbols.woff2` (→ ↔ ✓ from DejaVu), both declared LAST
  in the @font-face chain so they win overlaps; spec-SVG font fixed too.

## v86 (steel review round)

- Hero weight-only (redundant total-bars drop, v61 pin reversed); per-branch kg/m
  shown in Ø menus (global 0.00617 d² exact vs printed 3-decimal factors);
  `meters` + Ø summary rows; per-element cover defaults (footing 50 / slab
  20 / beam+col 25 mm); stirrup cut note `cut X (2×10d)`; BRC size presets;
  mirrored Ø selects.

## v87 (staircase + bent-up bars round)

- **Stair flight element** (going/risers/landings, √-slope cut length,
  landing mesh) and **one-way slab cranked bars** (0.42·D extra length).
  18 dictionary keys ×4. Audit case 15 pins stair 82.75 kg + crank 72.35 kg.

## v88 (steel follow-up)

- `stair:'stairFlight'` key + localizeCell fix (stair rows no longer say
  "(stair)"); column section + stair grid diagrams (parametrized
  `beamSectionSVG`); 3 dead keys removed (×4).

## v112 (two bugs the user found in a screenshot — both fixed)

- **User report (screenshot):** “the upper part says I am on (شیش) but I am
  actually on (کارێ ئەردی) — fix it” and “when I open my app there is some
  number of some elements — I want the app to open empty/zero.”
- **Back-bar pill follows the open tool.** The title pill (هەمی ئامێر ‹ …)
  was set only when a home tile was clicked — switching tools with the tab
  bar left the previous tool's name on screen (said شیش while کارێ ئەردی
  was open). The tab-click handler now updates it, and leaving Project
  settings via a tab restores the normal calculator view. Regression pins
  added (ui-navigation-check: tab switch moves the back bar).
- **The app now OPENS EMPTY — always.** The old “form drafts” system saved
  every typed number and restored it into the fields at boot, so reopening
  the app showed old numbers (“some number of some elements”). Drafts are
  removed: every open starts from the built-in defaults and the session
  counter starts at 0. A page restored from the back/forward cache is reset
  the same way. Saved LOCAL PRICES still persist on purpose (“set your
  local rates once here”).
- **Fix within the fix:** the clean-open reset restores each select's HTML
  defaultSelected option (not the first option) — concrete-ratio lists C25
  first but defaults to C20, and selectedIndex = 0 silently changed the mix
  (caught by the deep-audit hand-math pin C1: 22 → 18 bags).
- Tests: 418 UI checks (draft pins replaced with open-empty + bfcache-reset
  pins); all suites green.

## v111 (Badini Kurdish vocabulary review — words a Duhok user understands)

- **User request: “review the KURDISH BADINI language — it is my accent
  and I did not understand all the words in my app; fix the words that
  are not suitable and not popular in Badini accent.”**
  - Full word-by-word review of all 492 ku strings (plus the four label
    dictionaries, the order-list strings and the file-viewer notice)
    against English meanings. 161 replacements applied.
  - Fixed broken/incorrect words, e.g. بێهتر (“better”) → پاشتر on Next,
    کۆلان/کولان (“street”) → کۆلین (excavation), قووریا/قورسیا (bottom/
    heaviness) → قووڵیا/ستووریا (depth/thickness), بەرهەدەرچوونێ →
    بەفیڕۆچوونێ (wastage), د دزین (“you steal”) → دنڤیسی, دەڤا-دەڤەکێان
    (“mouth-to-mouth”) → ناڤەندا ئێکێ بۆ ناڤەندا یا تر, هەرێمی (“regional”)
    → قوم/لم (sand), قەڵەعکرنا بەرد → بەردا تەقاندی (blasted rock),
    ئامادەیە بۆ کاربەسەر نەتەوە → ئامادەیە بێ ئینتەرنێت (offline ready),
    بەرنامەها کڕینێ → لیستا کڕینا تێکەلی (purchase list), تەماو → هەموو
    in confirm dialogs, پێشگرتن → گریمانە (assumption), نەمۆدەلێن →
    تێدا نەهاتینە هەژمارێ, حەجمی سائب → قەبارا سست (loose volume),
    ئیندەزیار → ئەندازیار (engineer), نارینە → شاندن (send).
  - Removed Sorani-only forms from Badini strings (پێویست → پێدڤی,
    تەنها → تنێ, خاک → ئاخ, پاشەکەوت → پاشکەفت, وردەکاری → هویرکاری,
    بۆ هەر → ب هەر) and Arabic-isms (یعنی → واتە, تخمینکری → خەمڵاندی).
  - Dialect words kept deliberately distinct: ژێبرن/سڕینەوە, قوم/خۆڵ,
    حەسو/چەو, هەژمار بکە/ژمیر بکە — pinned by tests.
  - Corruption-level typos fixed in Sorani too (هڕ → هەر, بلڕدیی → بەرزیی,
    پپراکتیککردن → کۆمپاکتکردن, قورسیی → قووڵیی, ثەرمەستۆن → تەرمەستۆن,
    ئیندەزیار → ئەندازیار, هەرێمی → لم for “sandy”, دەرکەوتووە → نییە
    for “excluded”, دوورییەکان → پێوانەکان for “dimensions”).
  - Five words that are genuinely the same popular word in both dialects
    (تەختە slab, تەختە / بناغە, ستاندارد, ڕۆمانی, تێخستنەکان inputs)
    added to the test-pinned SHARED list.
  - Tests: notice distinctness pin now checks the word roots
    (هەژمارکەر Badini vs ژمیرکەر Sorani); ku==ks pin extended to 95
    shared keys; all 415 UI checks pass.

## v110 (cleaner settings; “Start a new project” moves to the menu)

- **User request: “delete the data backup part and change the place of start
  a new project — make it better place.”**
  - The **Data backup** card (Back up (JSON) / Restore from file) is removed
    completely: the card, its handlers, its file input, and its eight
    translation keys in all four languages. Negative pins keep it gone.
  - **Start a new project** moved into the **app menu drawer** (below
    Project Grand Total) — same home the user liked for Grand Total in v106.
    The button keeps its id and its confirm-then-clears behaviour, now with
    the hint as a translated `title`; the settings dialog is down to just
    the local material prices. Suite pins the new placement and the removal.
  - Translation-table pin updated 500 → 492 keys (500 − 8 removed keys).
- **UI-suite OOM class fixed at the root**: runs kept being killed inside the
  phone-width viewport sweep (section G) — jsdom windows were closed but
  never collected, and with a 3 GB heap cap on a 1.9 GB box the kernel
  killed node (three wedges/OOMs across two sessions, always at G). The
  harness now forces a real GC every time a window is released (exposed via
  `v8.setFlagsFromString`, no extra flags needed). Result: full suite
  415/415 in 182 s (was 358–1200 s+ with failures), memory flat.

## v109 (the app now works in YOUR browser — one file, anywhere)

- **User report (3rd round): “when I open my app in my Google Chrome it is
  broken, but the preview button works — fix it.”** The web preview address
  is locked to the preview panel by the hosting layer (traffic-token check,
  verified: every path answers 403 outside the panel), so the fix is a copy
  of the app the user owns: **`material-estimator.html`** — ONE self-contained
  file with CSS, fonts, icons, app.js and jspdf all inlined. Download it,
  double-click it, and the full app runs in any browser, even offline, on
  any device. Generated by `node tests/build-onefile.mjs` (`npm run
  build:onefile`); the 18-file release stays canonical for hosting.
- **Build-corruption trap pinned**: `String.replace` treats `$&`, `` $` ``, `$'`
  in the replacement as patterns — minified app.js is full of `$&&` chains and
  got silently spliced the first time. The builder uses literal split/join
  only and asserts the js sources appear verbatim in the output.
- **Boot-abort bug fixed (real, pre-approved bug fix)**: unguarded
  `localStorage` access threw `SecurityError` in opaque origins (privacy
  modes, embedded file viewers, some `file://` contexts) and aborted app
  boot mid-way — nav built but the rest of the wiring never ran. All storage
  now goes through `window.__meStorage` (real localStorage when available,
  in-memory fallback otherwise): shim at the top of `app.src.js`, scope
  shadows in `app-ui.src.js` + the five calc chunks (zero call-site edits),
  and `syncLangChip` in index.html reads storage zero-throw. Probe-pinned:
  hostile origin ⇒ `openGrandTotal` wired, nav built, **zero uncaught errors**.
- **viewer-guard-check Case D**: material-estimator.html must boot with the
  guard off, notice hidden and the full app shell built with zero network.
  The guard notice now points at `material-estimator.html` first.

## v108 (the notice gets people to the app — and can never cover a working app)

- **User report: “what is this, I cannot open my app”** — the v107 guard
  notice showed up and the user was stuck on it. The notice is now
  action-first and radically simpler: a green “your app is working” badge,
  one line saying this screen is only the file viewer, and one big HOW-TO
  (“open the Live Preview panel named “Material Estimator” — do not open
  index.html from this file list”), with one-line translations in Badini,
  Sorani and Arabic.
- **Guard detector false-positive fixed**: the CSSOM-only probe misfired on
  `file://` (and any opaque origin) where the stylesheet applies fine but
  `cssRules` access is blocked — covering a perfectly working app. The
  cascade probe (“is .hidden actually hiding?”) is the primary signal again,
  CSSOM the secondary. Three-world pin in `tests/viewer-guard-check.js`:
  blocked resources ⇒ notice on; normal load ⇒ off; **CSSOM-blocked-but-
  styled ⇒ off**.
- **UI-suite harness fixes** (root-caused via a deterministic slow-script
  repro): `boot()` now waits for FULL shell wiring (nav + `openGrandTotal`
  + readyState complete), not just the nav — half-wired windows were racing
  the tests and flaking different dialogs per run; and a timed-out boot
  attempt is closed when it arrives instead of leaking a whole window
  (the leaks were starving later sections — runs wedged at ~370 checks and
  are now 20% faster). Two consecutive full-suite runs green (422/422),
  one of them exercising the new retry path.

## v107 (the file preview can never look broken again)

- **User report (second time): the workspace file preview shows the app
  unstyled/broken.** Root cause is the preview sandbox itself: it blocks all
  external stylesheets, scripts and images, so opening `index.html` from the
  files panel always rendered raw, unstyled markup (giant icons, hidden
  drawers visible, broken logo) that read as "the app is broken".
- Permanent fix in `index.html`: a tiny inline **file-preview guard** —
  when `./new-style.css` never becomes active (its CSSOM sheet is
  unreadable), the raw page is hidden and a styled, self-contained notice
  appears instead, in English, Badini, Sorani and Arabic, naming the
  **“Material Estimator” Live Preview panel** as the place to use the app.
  The notice heals away if the stylesheet arrives late (bounded retries,
  cancelled on pagehide). Real browsers load the stylesheet and never see
  any of it — zero change to the running app.
- The guard styles ONLY the notice; the app's CSS stays external (v63
  architecture pinned), and the detector is cheap by design (CSSOM probe
  only — no DOM mutations, no cascade computations): an earlier heavier
  probe slowed boots enough to flake dialog tests under load.
- Pins: `calculations.test.js` v107 block (guard + notice exist, detector
  present, notice names the Live Preview and speaks Badini/Sorani
  distinctly + Arabic); `tests/viewer-guard-check.js` runs both worlds in
  `test:all` — blocked resources ⇒ notice on/raw page hidden, loaded
  resources ⇒ guard off/notice hidden.

## v106 (Project Total moves to the menu + "no stale words after a language switch")

- **Project Grand Total relocated** out of the Project settings sidebar into
  the app-menu drawer (item `#grand-total-btn`, cart icon). The hint line
  moved inside the modal itself (`buildGrandTotalHTML`); menu closes through
  the shared closeMenu list. Every id/key pin kept (`grand-total-btn`,
  `grandTotalBtn`, `grandTotalTitle`, …).
- **User report: "I switch between English and Kurdish — there are still
  Kurdish words on it. Fix all of them."** Root cause: generated content is
  baked in the language active at calculate time. Fixed everywhere:
  - `#calc-back-title` (tool/settings header) now carries `dataset.langKey`
    and re-translates on every switch (this was the screenshot's leak).
  - New shared `localizeCell` maps ANY baked wording (every dictionary word,
    every language) back to the live language at render time — quote rows,
    summary sheet, PDF quote sheet, WhatsApp lines, GT BRC lines, session
    cells (supersedes the old pinned key list, one combined regex per
    language, unit-word swaps for "12 bags"-style quantities, per-segment
    mapping for "BRC mesh · 5.55" composites).
  - `app:lang` re-renders **every** tool with a shown result (not just the
    active tab), so returning to a tool after switching shows fresh text;
    `showError` stays silent during that recalc.
  - app-ui wizard strings (Step/Back/Next/Review) now read the live
    dictionary via `window.__translations` — they were stuck in English.
- Leak probe (`probe-lang.mjs`): 10 user-faithful scenarios (home / result /
  settings / quote / GT / history / return-to-tool, ks→en, en→ks, ar→en) —
  all clean. Tests: v106 pins in `calculations.test.js`; two older pins
  updated to the stronger mechanisms they verify; `test:ui` runs with a
  3 GB heap flag (jsdom suite needs headroom on small machines).

## v105 (language quality — real Badini vs real Sorani, all four languages audited)
- **User report: Badini and Sorani look the same.** Root cause: the Sorani (`ks`) column was Bahdini with cosmetic letter swaps ("هەژمار بکە"→"ئەژمار بکە") plus 91 byte-identical keys. Re-authored Sorani as genuine Central Kurdish: ژمیر family (was ئەژمار/هەژمار), زەواڵ (was بەفیڕۆچوون), مۆرتەر (was گیراوە), خۆڵ (was لم), plus broken strings fixed (باوەڕییە→ئاسایییە, hintEndExt garbage text, "بو"→"بۆ", ژەڈە/دەبەیت typos, share/Order mistranslations).
- Badini (`ku`) fixes: per-bag rule (بۆ هەر کیسە singular), "Order" = کڕین not فرۆشتن, ڕەژە→رێژە spelling, broken error words (موجەب/ئەرێنی → سوپ). Arabic: BRC/AAC brand names restored.
- Extras dictionaries (concrete/block/brick/recipe labels) got the same treatment — 12 more fixes; terminology aligned (home desc جسر/بناغە vs pickers; formwork = قاڵب everywhere).
- **Pins**: `tests/calculations.test.js` v105 block (Sorani vocabulary, bag rule, ku==ks only for a 92-key allowlist of genuinely shared words/loanwords, extras distinct); `tests/audit-deep.mjs` section 8 (dialect distinctness + live 4-language switch re-renders — ku shows هەژمار بکە, ks shows ژمیر بکە).
- Formula results unchanged — formula-audit 84/84, deep-audit 11 checks clean, test:audit ALL PASS.

## v104 (bug hunt #4 — history-save snapshot, pass-4 runtime probes)
- **History save bug (found by live probes)**: Save to History snapshotted the **active tab's form** (`getActiveFormInputValues`), so saving a card while another tab/home was active (reachable via the Save hotkey and the calculate→save dispatch) wrote an **empty or wrong form snapshot**. Now `getFormInputValues(saveTab)` reads the form belonging to the saved card itself (via `saveHistoryBtn.closest('.tab-content')`) — 17 keys restored where 0 were saved before.
- Deep audit strengthened: History Save→Load check now switches tabs before saving, mutates the form after saving, and asserts the restored value round-trips (`got 5 want 5`).
- Pass-4 probe matrix (all clean): Arabic-Indic digits + `٫` decimals parse (٥٠×٣×٠٫٢ → 30.00 m³); malformed inputs (`abc`, `12.5.3`, `+3`, `0x10`, empty) refuse to calculate and keep the last good result; XSS payloads in Client/Project/Notes render **escaped everywhere** (result cards, session table, quote sheet, print sheet) and never reach innerHTML raw; Quote prices + meta persist across close/reopen; live language switch re-renders result cards and the open Quote sheet with zero stale dict keys.
- Formula results unchanged — formula-audit 84/84, deep-audit 11 checks clean, test:audit ALL PASS.

## v103 (bug hunt #3 — dark-theme ink, runtime & template audit)

- **Dark-theme `--ink` flip (real visual bug)**: `.intro-card` (first-run guide)
  painted `var(--ink)` `#0b2023` on dark-mode `var(--surface)` `#132226` —
  near-invisible text for dark-mode first runs. `body.theme-dark` now overrides
  `--ink` like every other color token. Pinned.
- **Runtime NaN/Infinity sweep: clean** — every tool (concrete, blocks, bricks,
  steel, earthwork) calculated with zero/blank/huge inputs; rendered results,
  session tables and sanity banners contain no `NaN`/`Infinity`/`undefined`
  leaks in any case.
- **Template placeholder audit: clean** — all 10 dict strings carrying `{x}`
  placeholders resolve through `fill()` maps or the `generatedByLine` replace
  chain; no literal `{...}` can reach the UI.
- **Also swept clean**: delegation `closest()` targets, `window.*` API surface
  (only browser/vendor globals remain), modal Esc + focus-trap registration
  (all 7 overlays in one shared handler), `data-sane` vs `min`/`max` bands
  (warning band inside allowed band — by design), and a full read-through of
  sw.js + manifest.webmanifest (cache lifecycle, versioned cleanup, and
  navigation fallback are correct).

## v102 (deep bug hunt — dead code + orphaned refs sweep)

- **Orphaned `#mobile-active-tool` code removed**: the workspace shell kept a
  guarded `getElementById('mobile-active-tool')` + update line for an element
  that died with the old mobile sticky footer — permanent no-op code. Gone.
- **Six dead custom CSS rules removed**: `.text-end`, `.ms-auto`, `.ms-1`,
  `.header-action` (stripped from its 3 group selectors), the
  `.bg-gray-600/700/800/900` theme override, and `.text-yellow-400` — none of
  these classes appear anywhere in the HTML or JS (verified with
  composition-aware scans).
- **Unused `i-coins` sprite symbol removed** (composition-aware scan: the other
  51 symbols all resolve — `i-chevron-up` is set dynamically at runtime and
  stays).
- **Swept clean (no findings)**: duplicate ids, `for`/`aria-*`/`use` reference
  integrity, `data-lang-placeholder/-title/-aria` key coverage ×4, undefined
  `var()` in HTML/JS, localStorage get/set symmetry, dead translation keys (529
  en keys all referenced), service-worker cache completeness (18/18), and nav
  `data-lang-key` live re-translation.
- **Observation (left as designed)**: the Tailwind utilities blob inside
  new-style.css still carries stale unused utility definitions (e.g.
  `.text-end`) from an older `build:css` run — zero-match selectors, harmless;
  a future `npm run build:css` refresh would purge them.

## v101 (cleanup round 3 — alias tokens, explicit label links, table scopes)

- **Undefined `--card` / `--border` tokens**: five rules (lang chip, app menu
  sheet/head, quick picks, spec bars) referenced tokens no theme defines — the
  menu drawer rendered transparent over the page. Both are now mapped
  (`--card: var(--surface); --border: var(--line);`) in `:root` and
  `body.theme-dark`. Sweep result: the other undefined tokens (`--tile-accent`,
  `--warn-line`, `--warn-bg`) are intentional optional overrides with working
  fallbacks, and `--tw-shadow-color` is Tailwind-internal — left as designed.
- **Explicit `for` attributes** on the 10 remaining static labels: quote sheet
  fields (project/client/contractor/contact), BRC area + piece dims, steel shop
  bar length and lap splice factor.
- **Quote table `scope="col"`** on all four headers — both the static quote-doc
  table and the generated summary-sheet thead.
- **Intro dialog name**: `#intro-overlay` carries `aria-label="Welcome guide"`
  with `data-lang-aria="introGuide"` (translated ×4: ڕێنمایی بەخێربێیت /
  دليل الترحيب) so screen readers name it in every language.
- **Already clean in the workspace**: `src-input.css` is exactly the three
  `@tailwind` directives again (the appended prompt text lives only in the
  sender's copy — the v100 pin proves workspace state on every `npm test`), and
  the README changelog has no duplicated block (51 unique headings, verified).

## v100 (cleanup round 2 — a11y linking, dialog semantics, data-lang migration)

- **Label linking through hint wrappers (40+ inputs)**: `linkLabels()` walked
  only `label.nextElementSibling`, so every control wrapped in
  `<span class="label-with-hint">` (steel diameters, stair going/risers, beam
  covers, …) stayed unlinked for screen readers. It now resolves from the
  wrapper (`l.closest('.label-with-hint') || l`).
- **Dialog semantics everywhere**: `#quote-overlay` now carries
  `role="dialog" aria-modal="true" aria-labelledby="quote-title"` (new id on its
  static title) and the phantom static `aria-hidden="true"` is gone from
  `#quote-overlay`/`#language-overlay` (the open/close handlers still toggle it
  live). Sweep find: `#history-modal` had the same missing roles — added (its
  `#history-modal-title` target already existed).
- **One translation mechanism**: the 7 legacy `data-upgrade-label` strings
  (cement bag size, slab support) moved into the translations dicts ×4 and the
  attrs became plain `data-lang`; the parallel `upgradeLabels` map and its
  attribute loop are gone (the currency-conversion note keeps its updater as
  `applyCurrencyNote`). audit-deep's upgrade-map checks retired; the strings are
  now covered by the standard per-language key audit.
- **Volume-mode label**: `#concrete-total-volume` gained its missing `for=`
  (v99 added the block/brick twins).
- **Theme tokens**: the export-sheet styles stop referencing the phantom
  `var(--brand, #0f7464)` — all five references now use `var(--accent)`.
- **Already clean in the workspace**: `src-input.css` holds exactly the three
  `@tailwind` directives (the accidentally appended prompt line is gone — pinned
  so it cannot return) and the README changelog has no duplicated block (all
  version headings pinned unique).

## v99 (cleanup round — labels, focus ring, dead listener + CSV crash fix)

- **CSV export crash fixed (real bug, v98 regression)**: `exportToCSV` used the
  translated `T.quoteProject`… labels without declaring `T` in its scope — every
  CSV tap threw `ReferenceError: T is not defined` and died as an unhandled
  rejection. It now declares its own `const T = translations[...]` like every
  other consumer. `npm run test:audit` (the click-path audit, `audit-deep.mjs`)
  now finishes **ALL AUDIT CHECKS PASSED** instead of crashing, and a source pin
  in calculations.test.js keeps the declaration in place.
- **Label association**: the "Total Wall Volume (m³)" labels above
  `#block-wall-volume` and `#brick-wall-volume` now carry `for` attributes.
- **Keyboard focus ring**: `.tab-content [role="radiogroup"]
  label:has(input:focus-visible)` gets an accent outline (2px, offset 2) — the
  radiogroup pills were focus-invisible before.
- **Dead listener removed**: `#header-settings-btn` exists nowhere in the UI; the
  leftover `getElementById` + click wiring in the index.html workspace shell is
  deleted.
- **`src-input.css` verified clean byte-for-byte** (59 bytes: the three `@tailwind`
  directives only) — no stray text exists to remove; item skipped per user.

## v98 (export polish — approved A-D)

- **Export labels follow the live language**: CSV headers and the combined
  print header/footer now use translated keys (new `valueCol` + `generatedByLine`
  ×4; Client/Date/Notes reuse the quote keys). A Kurdish document now reads
  Kurdish from header to footer.
- **One meta store**: the print/CSV headers used to read the long-removed
  Project settings fields ("ghosts") and always printed "Construction Material
  Estimate" with a blank client. All exports now read the Client Quote sheet
  fields (the one live store) — header shows the typed project name and client.
- **Unicode-safe filenames** — Kurdish/Arabic titles keep their text in
  `..._estimation.csv` / `..._summary.pdf` names instead of becoming `___`.
- **Cleanups**: money format unified with the cards (vestigial IQD check gone),
  `qtyNum` duplicate removed (shared `quoteQtyNumber`), dead `projects` map out
  of backup/restore, `backupHint` ×4 no longer promises "projects".
- formula-audit 84/84 (C5 pins: panel prices on the export + typed project name
  in the print header). Deep-audit 0 findings.

## v97 (export review — bugs fixed, dislikes reported)

- **Exported documents now carry panel prices**: the Summary PDF and the
  combined print sheet only read per-quote saved prices — materials priced in
  Project settings exported with blank price columns and "Cost not entered"
  while the sheet showed them. All readers now follow the sheet's chain
  (saved price → panel unit price). C5 pins 95.00 / 105.08 on the export.
- **Project Total PDF prints the project/client header** (it read the quote
  meta but never used it — purchase orders were anonymous).
- **"Save to project" label → "Save to history"** ×4 (the export sheet's Save
  has saved to history since the Projects feature was removed).
- **Stock-bar length no longer hardcoded** as "(12 m)" in the GT WhatsApp text
  and the steel order note ×4 — the counts follow the user's bar length.
- formula-audit 83/83; 5 source pins; deep-audit 0 findings.

## v96 (Client Quote reachable from the app menu)

- **New "Summary" entry in the app menu** opens the Client Quote sheet for the
  last calculation (user-approved fix for the unreachable sheet — its only
  opener was hidden plumbing since v74). With no calculation yet it shows the
  existing "no items" hint instead of an empty sheet.
- **Latent bug fixed on the way**: `window.lastCalcData` was read by the export
  sheet and quote dispatch as a global but never assigned — every
  `lastCalcData.type` fallback was silently dead. The bridge now exists and the
  current tool is recorded on each successful calculate.
- Formula-audit C4 (menu entry routes + opens the quote sheet) — 82 asserts.

## v95 (app-wide sweep — approved cleanup)

- **59 dead translation keys removed from all 4 dictionaries** (~236 strings):
  ghosts of the deleted Projects save flow, a unit converter that never shipped,
  old hero copy, display leftovers (tableHeaderDesc, inclLap, errNegative…), and
  the cost-label cascade (costPerBlock, priceEach, step3Cost…).
- **Hidden cost-card chrome deleted** (accordion toggles + labels + hints around
  the 4 hidden price cards, plus their JS handler) — the price inputs themselves
  stay as one-price-place sync plumbing.
- **Chip quick-pick handler + `.chip-btn` CSS deleted** (the chips themselves died
  in v68), 17 dead CSS rules removed (eyebrow split from live .metric-label),
  dead sprite symbol `i-sun` removed.
- **`concrete-approved-ratio/-profile` renamed to `concrete-custom-ratio/-wrap`**
  (ids no longer claim an "approved" mix the disclaimer denies).
- **`unitOf` deduped** into the calculator ctx (was copied in 4 chunk files).
- **Correction**: the 4 hidden result-card buttons are pinned v74 plumbing the
  export sheet/quote-PDF/hotkeys/wizard dispatch through — kept.
- app.js 265,679 → 253,895 B (−11.8 KB). formula-audit 80/80; 3 pins updated to
  the new markup (grave-pin for the dead formwork note). Deep-audit 0 findings.

## v94 (app-wide sweep — bugs fixed, findings reported)

- **Formwork price honesty fix**: `concrete-formwork-cost` shipped `value="0"`,
  so a fresh session displayed “0.00” for an unentered formwork price instead of
  “Cost not entered” (violates the zero-vs-missing rule). The default is gone.
- **Packaging fix**: `sw.js` caches `./icon.svg` in its app shell, but staged
  releases never contained it — deploying a release folder would fail service
  worker install and silently kill offline mode. Staged sets now carry 18 files
  (13 root incl. `icon.svg` + 4 fonts + vendor jspdf).
- App-wide useless-code sweep completed; deletions listed in the round report
  await user approval (dead dict keys ×47, parked hidden export buttons ×20,
  chip quick-pick handler + CSS, dead sprite `i-sun`, 13 dead CSS classes).



## v93 (concrete review round)

- **Math clean bill**: volume × dry-factor → ratio split → cement weight →
  per-material wastage → bags; formwork formulas (slab edge + suspended soffit,
  column sides, beam sides+bottom) all hand-verified and re-pinned; volume mode
  honestly excludes formwork with its own note; cost total waits for all three
  material prices and includes formwork only when priced.
- **Session description now shows the element count** (`3 × 2 × 0.5 m × 2`,
  earthwork v89 parity); the calculation trail already showed it.
- **Useless code deleted**: the dead `isMember` constant gating the quantity
  field, two dead locals (`cementVolume`, `totalCementWeightWithWastage`), and
  the pure core's six always-null return fields (`waterLitres`, `admixture*`,
  `sand/aggregateWeightRequired`) — ghosts of the removed approved-recipe
  feature (its grave is pinned in calculations.test.js).
- **Cleanup**: client-quote lines reuse the parsed price variables instead of
  re-reading the DOM; hidden per-tool cost fields stay plumbing (prices live in
  Project settings only).
- Formula-audit case C3 (qty multiplier: 5.46 m³ / 37 bags, `× 2` description
  suffix, no `× 1`) — 80 asserts total. Deep-audit 0 findings.



## v92 (blocks review round)

- **Unit landmine defused**: block presets mixed `data-width="0.2"` (metres) with
  `data-length="400"` (millimetres) in one select, and the handler divided only
  length/height by 1000. All preset dims are now millimetres uniformly (handler
  divides all three); the regression pin that froze the mixed convention was
  rewritten to demand uniform mm for blocks AND bricks.
- **Thermo-stone picks show the grout note** under the picker (the form hint was
  `hollow`-only while the result note already covered
  `hollow/thermo_20/thermo_15` — now both lists match).
- **Mortar wastage applied once** (blocks now matches the bricks convention):
  the displayed cement weight and mixing water include the wastage, the mortar
  row shows “0.334 to batch (0.309 net + waste)”, and cement + sand + bags +
  water all reconcile with the shown mortar volume. (Bags and sand values are
  unchanged — only the weight/water display moved from net to ordered.)
- **Trail honesty**: the mortar calculation line only renders in mortar mode;
  glue mode shows its own “Adhesive: 46.7 kg → 2 × 25 kg” line instead of a
  “0.000 m³ mortar” stub (same gate added to the bricks trail when mortar is off).
- Formula-audit case B7 (preset-mm count 394, thermo hint visibility,
  wastage-once 127.99 kg / 0.334 to batch) — 77 asserts total. Deep-audit 0 findings.

## v91 (bricks review round)

- **Cost total follows the mortar checkbox** (bricks + blocks): with mortar off,
  only the brick/block price is required for a complete total (was “Cost not
  entered” even when everything shown was priced), and phantom “0” cement/sand
  cost rows no longer appear. Mortar-off no longer validates unused mortar
  fields (garbage in the hidden density box cannot block a brick-only estimate).
- **Volume-mode error routing** (bricks + blocks): a bad total volume now says
  “Please enter a valid total volume.” (`errTotalVolume`) instead of the
  dimensions-and-wall-width message.
- **Wall-gap note is wall geometry, not mortar**: the “{v} cm not covered” note
  now shows whenever the leaves leave a cavity — mortar off or glue joints
  included (it was trapped inside the mortar results block in both tools).
- **Bricks mortar settings hide when “Calculate with Mortar” is off**
  (values preserved; blocks already did this via `updateBlockJointVisibility`).
  Reset now re-syncs both mortar checkboxes (was leaving the panel hidden after
  a reset from the unchecked state).
- Tests: bricks-audit mirror model gained the v79 gap term + a 0.28 m cavity
  case; formula-audit case K6 (openings wall 1,212 bricks / 5 bags / 0.45 m³
  sand / “Deducted 0.631”, mortar-off cavity wall 3,501 bricks @ 0.25 = complete
  total, gap note, garbage-density tolerance, volume-message routing) — 72
  asserts total. Deep-audit 0 findings.

## v90 (earthwork deep-audit round 2)

- **Routed validation messages** (was one message for every failure): dims/quantity
  → `errEarthworkDims`; truck capacity → `errEarthworkTruck`; factor range →
  `errSwellRange`/`errShrinkRange` (3 new keys ×4 languages, modeled on the
  `errWastage` sentence pattern). 
- **Per-mode factor bounds enforced**: swell 0–100 (excavation), shrink 0–50
  (backfill — matches the mode-UI `max` intent). Typed values are never
  silently substituted anymore (the old `factorUsed >= 90 → 89` cap could
  quietly replace a typed 95 with 89; it stays as an unreachable backstop).
- **Honest truck capacity**: garbage is scrubbed by the numeric-field cleaner
  and empty falls back to the 4 m³ default — now written back into the field
  so the user sees it; non-positive/garbage values that slip past the input
  layer are a real error instead of a silent 4.
- Empty factor now errors (asks for a percentage) instead of silently meaning
  0%; HTML swell `max` corrected 50→100. Formula-audit case 16 grew 8 asserts
  (60 total): shrink-60/empty/garbage/empty-capacity/swell-150 routing, the
  written-back default, and the shrink-50 boundary (9/0.5 = 18 m³ → 5 loads).

## v89 (earthwork review round)

- **Per-mode soil balance** in `collectGrandTotals`: excavation → loose
  `+swell%`, backfill → dry `+shrink%`; all 3 Grand Total builders split
  "Excavation (swell)" / "Backfill (compaction)" + balance row
  (`soilExport`/`soilImport`).
- One hero result card only; `× quantity` in the description (result +
  quote line); typed swell survives mode flips (auto-swell tracked);
  soil-type picks hidden in Backfill mode; `shrinkWord` replaces hardcoded
  "shrink"; `errEarthworkDims` says "elements".
- Quality: dead `earthwork-shape` select deleted (all 3 options were the same
  L×W×H; zero code read it); truck-capacity presets 3/4/7 m³.
  Formula-audit case 16 (2-way soil balance 3.72 m³ import); deep-audit 0 findings.

## v113 (new project deletes everything + menu rebuilt)

The user's screenshot showed the Brick Estimation Result card still on screen
after tapping "Start a new project", and the menu needed a better order.

1. "Start a new project" now deletes EVERY result the user made:
   - every session table row (as before),
   - every visible result card (Concrete/Blocks/Bricks/Steel/Earthwork) —
     hidden again, numbers gone from the screen,
   - every field back to its true HTML default (v112 clean-open state),
   - the saved "Recent calculations" log (localStorage 'calculationHistory').
   Still asks for confirmation first. Prices, language and dark mode are
   kept (settings, not results).

2. The menu drawer was resorted by importance and simplified:
   - order now: Project Grand Total → Project settings → Recent calculations →
     (divider) → Start a new project (styled red/warning because it deletes).
   - "Summary" was removed from the drawer: it duplicated the Summary button
     that sits on every result card, and with no calculation it opened an
     empty sheet. The real Summary (with prices) still opens from any result.

Tests: 426 UI checks (new pins: new project hides every result card, empties
the fields, clears the saved log; drawer order Grand-Total-first /
new-project-last, Summary gone, warning style present). The v95 formula-audit
C4 pin was updated by user direction: the quote sheet now opens from a result
card's own Summary button instead of the deleted menu entry.

## v114 (four fixes from three screenshots)

1. "Project Total" was deleted from the bottom navigation bar by user
   request — the Project Grand Total already lives first in the app menu and
   on the home "Session items" metric card. The nav is now home + 5 tools
   (6 items) and its session-count badge went with the button.

2. Dark mode readability of the Unified Purchase Order (and the Material
   Quote sheet): these are PAPER documents — always dark ink (#16323a) on
   white. The global dark-theme rules (table td color: var(--text),
   .header-title, zebra rows, muted hints) had painted near-white text on
   the white sheet. The sheet's text, cells, zebra rows and hints are now
   locked to fixed ink in every theme; borders fixed to #c9d7dc.

3. The Badini word for sand قوم was changed to خیز everywhere in the
   Kurdish Badini strings (16 occurrences: labels, prices, table headers,
   hints, placeholders). Derived forms follow the app's own Badini
   precedent: بهایێ خیزێ (like بهایێ شیشێ), خیزا خەلتەی (like بلۆکا),
   خیزاوی. Sorani (خۆڵ) and Arabic (الرمل) are unchanged.

4. Steel "Choose element" now offers only Footing, Slab, Beam and Column.
   One-way slab/strip, Staircase (flight), BRC wire mesh and Custom bars
   were deleted by user request — options, input sections, calculation
   branches, presets and diagrams. Stirrups (inside beam/column) and lap
   splices stay. Old history entries with deleted element types still
   display (dict keys kept).

Tests: 433 UI checks (new v114 pins: nav = 6 items / no Project Total
button; dark-mode sheet = dark ink on white with light zebra; ku sand =
خیز with no قوم left; steel options exactly footing/slab/beam/column with
no leftover inputs; footing still hand-maths 67.01 kg). Pins updated by the
user's explicit direction (with reasons in the test comments): the v71/v68
Project-Total nav access pins, the v87 staircase/crank pins, the BRC
roll/sheet pins, the custom-bars pins, and the v111 ku sand pin (قوم→خیز).

## v115 (new app icon chosen by the user)

The user asked for a better app icon, compared two proposals, and picked
the calculator + ruler + bricks design (teal rounded square, white glyph —
"building materials + calculation" in one mark).

Regenerated from the chosen design, same filenames and conventions:
- icon-192.png / icon-512.png — rounded square, transparent corners (the
  in-app header brand-mark uses icon-192.png, so the header logo updated too)
- icon-maskable-192.png / icon-maskable-512.png — full-bleed teal gradient,
  glyph inside the safe zone (~62%)
- apple-touch-icon.png — 180x180, now opaque full-bleed (Apple guidance:
  no transparency)
- favicon.ico — 16/32/48 from the rounded version
- icon.svg — wraps the new design as embedded PNG (valid vector link)

No app logic changed. The one-file build inlines the new header logo and
SVG favicon. Service worker cache bumped to v115.

## v116 — new material icons (2026-12-23)

The five material icons (home tiles + bottom bar) were replaced with new
AI-generated tile art, chosen by the user after show-first proposals:

- Concrete (teal, cement mixer), Blocks (blue, hollow block), Bricks (orange,
  brick wall), Steel (slate, rebar mesh), Earth Work (amber, soil pile + shovel)
- Home tiles embed the rounded-square PNGs from `./icons/mat-<material>.png`
  (accent colors and tile design unchanged)
- Bottom bar tints white glyph masks (`./icons/nav-<material>.png`, plus a
  matching grid glyph `./icons/nav-home.png` for "All tools") via CSS
  mask-image, so they follow the active/inactive and dark-mode colors
- The one-file build inlines every icon as a data URI (CSS and img src);
  verified working from file:// with zero console errors
- Service worker cache bumped to v116 and precaches all 11 icon files

No calculation logic changed. Pinned by tests (v116 source + DOM checks).

## v117 — mobile icon bug fix (2026-12-24)

User reported from the phone: material icons showed broken "?" placeholders in
the app, and the home-screen shortcut still showed the OLD app icon.

Root cause: on the user's mobile path, separate image FILE requests fail
(token-gated preview / stale service-worker cache), so the newly added
`./icons/*.png` files never arrived. Fix — no separate files at all:

- Header brand logo + all 5 material tile icons are now embedded in index.html
  as data URIs (cannot fail to load, on any path, ever)
- All 6 bottom-bar glyph masks are embedded in new-style.css as data URIs
- manifest.webmanifest icon URLs carry a ?v=117 cache-buster so installed
  PWAs re-fetch the new home-screen icon when they next reach the network
- Service worker cache bumped to v117; the one-file build already embedded
  everything and needed no change
- Verified by blocking EVERY icon-file request in headless Chrome: the app is
  pixel-identical to the normal render (logo, 5 tiles, bottom-bar glyphs)

No calculation logic changed. Test pins updated with stated reason (v117).

## v168 — Critique sweep: stale results, dialog stack, locale quantities, rings (2026-10-14)

**Stale results fixed.** Settings and language edits now refresh the visible
card AND its session row (Session tables + Grand Total money follow) instead of
leaving the old-language/old-currency row frozen behind the __langRecalc guard.
The swap is guarded by a quantity fingerprint: currency, language and price
edits (quantities unchanged) swap the fresh row in; bag-size and wastage edits
keep the frozen row, so ordered mass never rewrites itself (v162 semantics) and
a manual Calculate still adds its own row.

**Print + dialogs.** The export sheet's calc Print runs the real export builder
(fills #print-area like PDF) instead of printing raw app chrome. Escape/Tab now
act on the topmost open sheet via a true open-order stack (was a fixed list
order, so Escape often closed a sheet underneath, e.g. the Summary under the
export sheet).

**Quantities in any locale.** Summary quantity parsing normalizes the browser-
formatted token (1,483 grouping, 12,5 comma-decimal, 2.500 dot-thousands)
instead of blindly dropping commas, which turned 12,5 m³ into 125.
Grand Total steel cost is now `null` when unpriced like every other tool (was
0), and the RTL Summary Amount column regains its full width (the v163 gap now
comes out of the wide Item zone).

**Rings, save, history.** Reset/New Project clear the stuck stepper `.num-error`
group ring and forget the pre-glue joint thickness. A fast double-tap on Save
can no longer snapshot the check icon as the button label. History entries
snapshot their currency/bag/wastage settings and restore them on load. Steel
validation rings only the fields that are actually bad (was: every field,
including hidden modes); the three cement-density fields carry the kg/m³ badge.

**Polish.** Earthwork preset chips light up for boot/mode values, not just taps;
steel button groups gained aria-labelledby labels from their visible captions;
the Grand Total tile image carries explicit dimensions; the block dropdown
orders hollow 20/15/12/10; sanity units print m²/m³; ku/ks ratioLooseVolume
lost its leading-colon fragment (cement word restored) and the Arabic
bar-too-long warning is singular like the source. Dead code removed: the
language-`<select>` CSS rule, a duplicate `.export-type` rule merged, the stale
`archive/lang-table.json` dump deleted, and the onefile builder comment updated.

**Tests.** calculations.test.js gains v168 pins; probe-v168.cjs verifies live
(22/22: language/currency session swaps, bag-freeze, ring reset, save double-
tap, Escape stack, print builder, de-DE quantity parse, preset chip, steel
rings, glue memory, history settings, density badge, tile dims, dropdown
order, Arabic price padding). Full battery green; formula-audit 94/94.
sw cache → `material-estimator-v168`; manifest `?v=168`. No calculation
formulas changed.

## v167 — Second critique pass: Sorani-leak purges, natural phrasing, unified terms (2026-10-14)

**Kurdish Badini.** Sorani leftovers purged: backfill presets are now
"ڕێژێن ئامادە یێن کۆمپاکتکرنێ" (پێشبینی meant forecasts), the half-rounding note
uses the Badini passive (هاتییە بەرزکرن), تەواو → تەمام in the cost-scope notes,
هەناردە → هنارتن/بهنێرە in share/export, گەیاندن → گەهاندن, and confirm Yes is
بەڵێ with the velarized ڵ. Grammar/gender repaired: looseOrder ("ماددەیا سست یا
پێدڤی بۆ کڕینێ"), sameBarsBoth, intro2Body's stray د, bagPriceWarn's کیسکێ,
errSelectElement's ئەندامەکی, homeBlocksDesc's چیمەنتۆی. The formwork-from-volume
note gained its subject (ناکرێت…قاڵبی…قەبارێ), soffit wording matches بنی بانی
(قاڵبێ بنی), truck capacity reads تراکا کۆنکریتێ, the earth note is لاکێشەیی with
سنوورێن باری, sanityUnusual uses هیڤییە like the rest of Badini, generatedByLine
is هاتییە, introSkip is دەرباز بکە, and the Grand-Total badge counts کەرەستە
instead of the informal تشت.

**Kurdish Sorani.** The opening-dimensions error no longer "hits" the thickness
(ئەپەکە ڕووبەرەکە جارانی ئەستووریی دیوار دەکات). Grand Total is a purchase list
(لیستی کڕینی یەکگرتوو, not بەرنامە), its hint gained لە هەموو ئامرازەکان, presetBtn
fills بەها ئاساییەکان (not باوەڕپێکراو), bars read شیشەکان بە درێژایی/پانایی,
includeStirrups is ئەتاریش هەژمار بکرێت, pricesHint uses خانەکانی نرخ بە هەمان نرخ,
the truck error asks for قەبارەی بارهەڵگرێک, columnDiameter is تیرەی ستوونەکە, and
و wastage allowance is زیادە (not the Arabic loanword هامش). Bag presets use کگم,
the guide says فۆرمەکە like resetFormLabel, and every preset dimension carries
its space ((40×20×20 سم), (215×102.5×65 مم)).

**Arabic.** Soil export/import are site terms now (تربة فائضة للترحيل / مادة ردم
للتورد), the schedule note names the real «قائمة الشراء» heading, gtSourceNote
reads الأدوات الخمس (feminine grammar), backfill presets use الحدل like every
other string, ready-mix pricing reads (لكل م³), slab support is إسناد, bag size
is وزن كيس الإسمنت (the options are weights), thermo blocks are مفرغ like hollow
blocks, hollow notes use تقديرًا tanween, common soil is تربة عادية, and the
element-count error requires a whole number (رقمًا صحيحًا موجبًا).

**English.** bar/bars lowercase like bag/bags, "Number of elements (same size)"
for both keys, errNumElements says "positive whole number", steel yards "sell
rebar as standard commercial bars", the dry-factor hint explains the 1.33
multiply, errMainBars gained its articles, the beam note uses an em-dash, and
Earthwork is one word everywhere (tab, title, result).

**Tests.** calculations.test.js gains v167 pins across all four languages;
probe-v167.cjs verifies live (ku dict + home desc, ks title/guide/presets,
ar soil/gtSource/errNumElements, en nav + lowercase bars). sw cache →
`material-estimator-v167`; manifest `?v=167`. No calculation formulas changed.

## v166 — Cross-language critique: Arabic plurals, clear-button name, dialect wording (2026-10-14)

**Arabic plural categories.** `unitOf` now knows the four Arabic count forms —
1 singular, 2 dual (كيسان), 3-10 short plural (أكياس), 11+ accusative singular
(كيساً) — for bags, pieces and steel bars, at every call site (results, session
rows, order lists, Summary) and in the order trail. The session-cell localizer
got the same count-aware treatment, so a row calculated in English still reads
`1,483 قطعةً` / `5 أكياس` after switching to Arabic. English trails read
"1 × 50 kg bag" for a single bag.

**Accessibility + error wording.** The input clear button is announced as
"Clear" (پاک بکە / سڕینەوە / مسح), not "Close". Error messages now match what
they validate: "valid numbers" where 0 is accepted (required fields, stirrup
cover), "positive numbers" where it is not (block/brick dims, total volume);
the By-Area mode has its own error naming wall area + thickness; opening
errors note that window/door counts must be whole numbers. The slab layers row
shows "(top + bottom)" only for exactly 2 layers. Cement weight is labelled
"(with wastage)" in all four languages, and the mix label/trail now both say
"by volume" (no more "by loose volume" in the trail).

**Static fallbacks synced.** The Summary print button reads "Print" (was
"Print / Save as PDF"), the column stirrup labels read Stirrup Spacing/
Diameter even before JS runs, the steel order note no longer hardcodes
"12 m", and the file-preview guard titles match the live app titles.

**Kurdish (Badini) + Sorani terminology.** Badini: جۆرێ, پیڤان, قووڵیا,
ڕێژەیا, ستووریا/پانیا/بلندیا unified; بها (not بەها/نرخ) in price labels;
زێدە/جودا, نەتەمام, پارێزراوە/تنێ, lap-schedule and beam-formwork notes
rewritten; gender chains unified (چیمەنتۆی, کۆنکریتی oblique, بلۆکی, بانی,
شیشێ, قەبارێ, خەلتێ); initial ر → ڕ in settings/deduct words. Sorani:
ناویی (not ناودار, and the English leftovers nominalWord/customNominalWord/
errCustomRatio/backfillPresets/readyMixRoundHalf/beamSpanLabel localized),
ئاسایی mortar, شیش (not شیشە/glass), تێهەڵکێش lap wording, سپانی جسر,
Estimator title (خەمڵێنەری), Urdu ھ → ه, کگم everywhere, چیمەنتۆ/ماددە
consistent, بۆش presets. Arabic: أسياخ and الحصى and القالب unified;
صحيح → صالح; للخلط; فقيرة; thickness wording with سماكة; glue note now says
غراء الطبقة الرقيقة / المونة الإسمنتية. All dictionaries standardized on
western digits (0-9) — presets, hints and errors now agree. The C25-C30 grade
reads "Structural rich mix" instead of "High strength".

**Tests.** calculations.test.js gains v166 pins (clearBtn in all four
languages, dual/acc plural wiring, area error key, layers gate, static
fallbacks, no eastern digits, no Urdu heh, dialect spot-checks);
probe-v166.cjs verifies live behaviour (clear aria en/ar, trail singular/
كيسان/كيساً, layers 2-vs-3 note, area error, swell ~20, ks title + presets,
Arabic قطعةً session row). sw cache → `material-estimator-v166`; manifest
`?v=166`. No calculation formulas changed.

## v165 — Audit fixes: leak-free schedule, RTL badges, honest money, billable summary lines (2026-12-29)

**Steel schedule leak + comma decimals.** A leftover source comment no longer
prints inside the steel bar schedule, and the thousands-comma heuristic now
refuses a leading zero: `0,115` / `0,200` stay decimal commas (0.115 / 0.200)
instead of becoming 115 / 200.

**RTL unit badges.** Unit badges and the settings currency symbol now sit on
the physical right (matching the reserved padding of the `dir=ltr` inputs),
and `kg/m³` fields reserve 64px. The settings grids stack to one column on
phones (Local Material Prices at 320px). The confirm sheet clears the home
indicator and joined the focus-trapped dialogs, so Escape closes the confirm
itself.

**Honest Grand Total money.** Money rows go through `formatMoney` (IQD grouped
without `.00`, e.g. `د.ع 12,500` instead of `12500.00`), and bogus `0.00`
buckets from unpriced calculators no longer print — while the `(partial)`
label still remembers them.

**Summary billing.** Ready-mix bills only the ordered-m³ line (the trucks line
forced "(partial)" when unpriced and double-billed when priced; the count
stays on the result card). Earthwork bills its priced volume line. Clearing a
Summary price now sticks — saved prices are presence-checked, so a deliberate
clear no longer resurrects the settings price on reopen.

**Deferred confirms.** Cancelling the currency or bag-size switch persists
nothing and leaves the `د.ع`/`$` symbols untouched: meta saves and symbol
syncs wait ~900ms for the async confirm to settle. Settings price edits and
Clear-all-prices refresh open result cards (debounced) instead of leaving them
stale, and the refresh loop restores the open Summary's tool afterwards.

**Validation rings.** Negative settings prices ring their own field on input;
the narrower-wall errors ring the active mode's field (area/volume/dims);
density errors ring the density field; fields inside collapsed sections are
surfaced by opening them; steel/concrete ring only the invalid fields; the
visible-only ring filter also fixes the dead `.num-field:has(> .input-error)`
selector. The concrete "Add prices" shortcut hides once prices exist or a
result is on screen.

**PDF/print/export.** Long RTL amounts clamp inside the 36pt margin, GT money
rows wrap instead of crossing the margin, canvas-measured Arabic runs use the
same +8px pad they are drawn with, the printed summary footer always spans 3
columns, print CSS uses the loaded Vazirmatn stack, and the export sheet reads
the language through the storage bridge.

**Text fixes.** Order text keeps a space before units (`4.00 m³`) and the cost
label (`Cost: …`); Summary price inputs carry aria-labels; masonry density
fields declare `kg/m³`; icon-only clear-table buttons drop `data-lang` (aria
remains); the app-menu focus race is settled (80ms). Kurdish/Sorani wording
corrected across `pricesEdit`, confirm Yes/No, `priceEarthwork`,
`lapScheduleNote`, `gradePlantSet`, `errCustomRatio`, `dimPlaceholderTD` and
the ku glue terms (چەسپێ aligned).

**Tests.** calculations.test.js gains v165 pins (leak, guard, formatMoney GT,
colspan, billing lines, deferred timers, presence check, CSS rules,
translations); mobile-geometry extends the leak scan to `/* */` and asserts
the 320px settings stack, confirm-sheet fit and RTL badge padding. sw cache →
`material-estimator-v165`; manifest `?v=165`. No calculation formulas changed.

## v164 — Ready-mix hero, visible Summary/Copy, confirm modal, unit badges, earthwork pricing (2026-10-14)

**Ready-Mix hero = ordered volume.** In ready-mix mode the big hero number is
now the **ordered** m³ (rounded up as the plant will bill it), with the net
volume as a subtle sub-line underneath — no more glancing at 3.60 m³ and
ordering short when the order is 4 m³.

**Result actions you can actually reach.** Every result card now shows a
visible **Summary** button (opens the editable priced Material Summary
directly — no more Menu hunting), and the **What to order** header gains a
1-tap **Copy** button that puts the order list on the clipboard for
WhatsApp/Viber. Save + Summary + Share/Export are the visible row; CSV/PDF
stay as export-sheet plumbing.

**In-app confirm modal.** Reset, Clear Table, Start a New Project, the
currency switch and the cement bag-size switch now ask through a themed
modal with translated Yes/Cancel buttons instead of the browser's
OS-styled English `window.confirm()` — no `window.confirm` remains in the
app source.

**Unit badges in numeric inputs.** 66 dimension fields carry a subtle muted
unit tag inside the box (m, mm, cm, m², m³, %, kg) before the steppers, so
metres and millimetres can't be confused while scanning Steel or Masonry
forms.

**Earthwork pricing + provenance notes.** Project settings gains an optional
**Earthwork (per m³)** price: when set, earthwork results show a cost row and
the amount joins the Project Grand Total money total (completeness judged
like every other tool). Result cards whose prices auto-fill from Project
settings show a quiet "Prices set in Project settings · Edit" note linking
straight to settings.

**Home tile session badge + openings placeholders.** The Project Grand Total
tile shows a live count badge ("3 items") of saved session calculations.
Manage Openings fields start empty with realistic placeholders (windows
1.2×1.5, doors 0.9×2.1) instead of a hard-coded 0.

**Tests.** The mobile-geometry suite (kept strict) gains v164 assertions: no
`//` comment text ever renders in a result card or `<details>`, the
`.num-field` error ring stays visible on validation failure, steel
Beam/Column placeholders are mm (≥100), exactly one smooth scroll follows
Calculate, and the desktop scroll-margin clears the sticky header. Six new
keys per language (`pricesFromSettings`, `pricesEdit`, `priceEarthwork`,
`confirmYesBtn`, `confirmCancelBtn`, `itemsWord`) via `v164ExtraLabels`;
base dictionary stays 460. sw cache → `material-estimator-v164`; manifest
icons `?v=164`. No numeric behaviour changed.

## v163 — Critique round: leaked comment, honest totals, single scroll, field-highlight corrections (2026-10-14)

**Critical fixes.** A stray `// v156:` source comment printed as visible text
under the steel bar schedule — deleted. Steel mm placeholders now match their
units and shipped values (beam width 250, depth 500, column 300×300; covers
20/25/25, stirrup spacing 200). The steel Column error highlighted a
nonexistent `column-length` field — it now rings `column-height`. The hollow-
block formwork note covers all six hollow sizes (was 3). Project Grand Total
no longer calls itself "Subtotal (partial)" merely because Earth Work (which
has no prices) is included — completeness is judged only over priced entries —
and the money total now travels into the Grand Total **PDF** and **WhatsApp**
order too, via one shared helper. Calculate now smooth-scrolls exactly once
(three competing scrolls removed) and result titles clear the sticky desktop
header. Validation rings now show on the whole stepper group
(`.num-field` gets the red ring too — the inner input's ring was clipped by
`overflow:hidden`), and errors highlight the fields the active mode actually
uses (custom dims, by-area, direct m³, circular column). "Start a new
project" clears stale amber sanity banners like Reset does.

**Medium items.** Earthwork backfill swell sanity bound follows the mode
(0:50% vs 0:100%). The concrete calculation trail states when formwork is
unpriced instead of presenting a materials-only sum as the full price. The
phone Material Summary hides the Qty column cleanly (`display:none` with the
footer colspan synced in editor and printed sheet). Quote PDF gains breathing
room (RTL price column gap, wider canvas text buffer).

**Cleanup.** All dead wizard code is deleted (JS builder/nav bridge, progress/
step CSS, edit-inputs bar, the trapped hidden "Add prices" link — it now sits
visibly above the Concrete result), plus the unused language-selector lookup
and a dead regex. Manifest theme colour unified with the page, orientation
`any`. Sorani copy: `کگم` standardised, `چەسپ` replaces `گلو`, a home-tip typo
fixed; English error wording smoothed. sw cache → `material-estimator-v163`;
manifest icons `?v=163`. No numeric behaviour changed.

## v162 — Single-screen tools + critique bug-fix round (2026-10-14)

**All five tools are now single-screen (user decision).** The wizard (steps,
Next/Back, progress bar) is removed from Concrete, Blocks, Bricks, Steel and
Earth Work: every form is one scroll with Calculate always reachable, and a
finished result scrolls into view with the inputs still visible above it. The
guide banner is rewritten ("Fill in the form, then tap Calculate below.") —
there are no steps to move through any more.

**Five reported bugs fixed.** (1) The concrete grade note vanished forever
after picking Custom ratio — switching back to C15/C20 un-hides it again.
(2) Ready-mix + Custom ratio left the grade select enabled showing "Custom
ratio" while the calculation silently used 1:2:4 — the select now locks
(disabled), Custom resets to C20, and the note reads "Grade is set by the
ready-mix plant." (3) The step banner is gone with the wizard. (4) The ✕
clear button inside text fields (project/client/contractor/contact/Instagram/
custom currency) now only appears once the field has text. (5) Validation
failures highlight the offending fields with the red `.input-error` ring and
focus the first one (typing in a marked field clears its mark) instead of
only showing the red banner.

**Polish from the same critique.** Steel tile and nav glyph are now chunky
ribbed diagonal bars on a full-bleed slate gradient; Blocks tile/nav use a
2-hole hollow block. The header is compact on phones and gains a quick
dark-mode toggle (moon/sun) synced with the Menu switch. The home tip now
mentions local prices; the prefilled Instagram handle stays. Settings price
fields carry the currency symbol and gain a **Clear all prices** button.
Concrete's cost card and every result card with a missing cost get a quiet
"Add prices in Project settings" link; the AAC/thermo glue note gains a 1-tap
**Use adhesive** button; steel inputs show subtle example placeholders;
earthwork preset chips (trucks, compaction, soil) keep a visible active state.
The Material Summary goes 3-column at ≤480px (quantity stacked under the
item, editor and printed sheet alike). **Project Grand Total now adds a
combined money total** across every priced entry (threaded from each tool's
calculation), honestly labelled "Subtotal (partial)" whenever any entry is
unpriced or partly priced. The export sheet hides unsupported options instead
of greying them, WhatsApp links are unified on `wa.me`, and 641–767px form
grids drop from 3 columns to 2 so the steppers have room. Four new keys per
language (`gradePlantSet`, `clearAllPrices`, `useAdhesiveBtn`,
`grandTotalCostLabel`) via `v162ExtraLabels`; the base dictionary stays 460.
sw cache → `material-estimator-v162`; manifest icons `?v=162`.

## v161 — Critique #8: RTL fixes, language buttons, glyphs + hole polish (2026-10-14)

- **RTL back chevron**: `#back-home-btn` icon flips in RTL (points right,
  toward "back").
- **RTL steppers fixed**: the v73-era `row-reverse` on `.num-field` put
  the + button next to the input and broke the separator borders (missing
  divider, doubled outer edge). Removed — natural RTL mirrors LTR:
  input at inline-start, − adjacent, + outer, `border-inline-start`
  separators correct on both sides.
- **Light `--muted`**: #6c828c → #526770 (AA on white/surface).
- **Steel tile icon**: regenerated fully opaque (full-bleed slate square,
  clipped by the container radius instead of a baked alpha mask).
- **Language picker**: the `<select>` is replaced by 4 direct buttons
  (English / کوردی بادینی / کوردی سۆرانی / العربية) with active-state
  ring + ✓; tapping one applies instantly, syncs the header chip, and
  closes the sheet. All former select-change listeners moved to the
  `app:lang` event.
- **Segmented toggles**: native radio dots hidden (segment carries the
  state; keyboard focus ring kept via `label:has(:focus-visible)`), and
  the three 2-option groups (concrete mode, site/ready-mix, earthwork
  mode) now stay side-by-side on phones (`.seg-2`).
- **Concrete scope notes** now sit directly under "What to order" (the
  organiser's final normalise re-anchors them; hero pass anchors after
  the order list when it exists).
- **Project Grand Total** gets its own violet accent (#6d28d9 tile +
  violet cart icon) — no longer shares Concrete's teal.
- **Desktop grid holes closed**: Slab support and Column shape become
  full-width rows in Concrete; Earthwork "Number of elements" and
  Settings "Cement bag size" span 2 columns.
- **Custom block/brick inputs** gain visible labels (reusing the
  placeholder translations) above each of the 6 fields.
- **Nav glyphs**: raster PNG masks replaced with crisp inline SVG data
  URIs (home grid, mixer, cube, brick bond, steel bars, mound+shovel).
- **Quote sheet**: `.quote-fields` stacks to one column at ≤480px.
- **Sheet animations**: Menu drawer slides in (direction-aware) and the
  Export sheet rises; both re-trigger on each open and respect the
  global reduced-motion rule. sw cache → `material-estimator-v161`;
  manifest icons `?v=161`. No new i18n keys.

Verified: npm test; formula-audit (94); test:ui; ui-nav; smoke;
audit-deep; bricks suites; mobile-geometry; viewer-guard; live probe
(30 checks) + Chromium screenshots (home, picker, seg-2 phone, result,
RTL chevron/stepper, nav glyphs, wide concrete/earthwork/settings,
360px quote).

## v160 — Critique #7 fixes: Sorani font, dark contrast, icons + layout polish (2026-10-14)

- **Sorani font restored**: ks sets `<html lang="ckb">` but the Vazirmatn
  rule only matched ku/ks/ar — Sorani fell back to the system font. The
  rule now includes `ckb` for body/input/select/button.
- **Dark-mode contrast**: `--warn-bg`/`--warn-line` tokens defined in both
  themes (were referenced but undefined, always falling back);
  `.btn-success` ink tokenized (`--on-success`: white on light green,
  dark ink on dark-mode bright green); export-sheet active chip uses
  `--on-accent`; the Summary prices link is locked to #0b7267 inside the
  always-white quote sheet (dark accent-ink #2dd4bf vanished on paper).
- **Steel tile icon**: redrawn slate (#475569→#1e293b) full-bleed squircle
  (reuses the shared tile alpha mask) with two diagonal ribbed bars echoing
  the nav glyph — no longer blends with Concrete's teal.
- **Home grid balanced**: 6th tile "Project Grand Total" (cart icon,
  opens the combined order) — 2×3 on phones, 3×2 on desktop, no orphan.
- **Wizard Step 1**: the fixed bottom bar now hides entirely until the
  final step (no more empty 66px strip); Reset moved into the wizard nav
  as an icon button (same confirm flow, aria label follows language).
- **Steel Beam/Column 2×2**: diameter selects no longer span 2 columns —
  Diameter pairs with Cover, Stirrup Spacing with Stirrup Diameter.
- **Quote sheet**: Amount column widened (34/18/22/26), inputs get an
  accent focus ring, sheet radius unified to --r-lg.
- **Polish**: mobile header row 2 end-aligned; number steppers grouped
  into one bordered box (wrapper focus ring, flat −/+ segments);
  #menu-contact-section tokenized (hint keeps its AA-safe light hex);
  `.card:hover` lift removed; `.spec-svg` centered; overlays blur at all
  widths; dead `.header-tools > select` removed; stale drawer comment
  fixed; Concrete/Earth Work nav glyphs redrawn chunkier (masks) so they
  read at 19px. One new i18n key (`homeGrandTotalDesc` ×4 via
  `v160ExtraLabels`). sw cache → `material-estimator-v160`; manifest
  icons `?v=160`.

Verified: npm test; formula-audit; test:ui; ui-nav; smoke; audit-deep;
bricks suites; mobile-geometry; viewer-guard; live probe (28 checks) +
Chromium screenshots (home EN/KS, wizard step 1, beam wide/mobile, dark
quote sheet with focused input).

## v159 — Batch 1+2 polish: defaults, ready-mix clarity, one-screen earthwork (2026-10-14)

- **Concrete ready-mix**: the grade select stays visible + enabled in
  ready-mix (it tells the plant what to pour; only the custom-ratio box
  hides), the mix grid is 2 columns (no blank columns), the ordered row is
  labelled "Net volume", and an optional "Round order up to nearest
  0.5 m³" checkbox replaces whole-m³ rounding when ticked. Custom-ratio
  errors now say what to type ("three positive numbers, e.g. 1:2:4").
  Formwork is an order row in every mode (was detail except suspended);
  trail water shows 0.50-style 2 decimals everywhere.
- **Blocks/Bricks**: mortar defaults to 1:4; openings grids go 3 columns,
  glue fields 2; hollow blocks gain 400×200×150/100/120 sizes; both show a
  **Net Wall Area** row, "pcs" on the count, and the cement bag size on the
  order line (`4 bags × 50 kg`); the session header reads
  "Cement / Glue". Bricks area-mode thickness label fixed.
- **Steel**: diameters preselected (slab Ø10, footing Ø12, beam/column Ø16),
  stirrups ticked by default (beam/column need section dims, as before),
  slab layers moved beside Cover, bar-too-long warning is an amber warn
  row above the order list (never buried/promoted), tonnes shown beside kg
  at ≥1000 kg, layers>1 says so in the breakdown, beam diagram cover text
  can't clip, unticking "same bars" copies the length direction's mode,
  and grand-total/session units use the localized kg/tonne words (Sorani
  bag labels unified to کگم).
- **Earth Work one screen**: both cards wizard-skipped; bigger 48px truck
  chips; backfill gains 10/15/20/30% compaction presets mirroring the soil
  picks (excavation keeps soil picks + auto-swell swap).
- **Shared**: history keeps 50 calculations (was 10); thickness fields
  keep their 1 cm stepper (metre fields still tap 5 cm); Reset stays
  visible on wizard Step 1 (only Calculate waits for the final step);
  a header settings chip opens Project settings (highlighted while open);
  the Summary sheet links "Add prices in Project settings" when no price
  is entered; export Print/Copy work for "This calculation" (interim —
  print rides the existing print CSS, copy reuses the WhatsApp text
  builder; a real PDF engine is a later batch).
- 13 new translation keys ×4 (base table still 460; merged via
  `v159ExtraLabels`). sw cache → `material-estimator-v159`; manifest
  icons `?v=159`.

Verified: npm test; formula-audit; test:ui; ui-nav; smoke; audit-deep;
bricks suites; mobile-geometry; viewer-guard; live probe (38 checks).

## v158 — Steel simplified: one screen, element buttons, per-direction bars (2026-10-14)

- **No wizard**: both steel cards carry `data-wizard-skip`, so the builder
  leaves steel unwizarded (the v121 blank-Step-2 failure mode is gone by
  construction). The dropdown becomes four big buttons
  (`.steel-elem-btn`, 2×2 on phones, 4-across ≥560px) writing the hidden
  `#steel-element-selector` (Slab `selected` by default; select `change`
  syncs the buttons, so history restore/clean-open/reset all stay in
  sync). `#steel-step-2-card` is shown from boot init.
- **Footing/Slab**: Length/Width/Cover, a "Same bars both directions"
  checkbox, and one row per direction (length always, width behind the
  checkbox). Each row has a Spacing|Count segment (`[data-dir-btn]`)
  driving a hidden `*-len-mode`/`*-wid-mode` input, its spacing/number
  field and ONE diameter select — the `-alt` mirrored selects are gone.
  Untick seeds the width row from the length row where empty.
- **Calc** (`calc-steel`): `readDir('len'|'wid')` resolves each direction
  (width mirrors length while "same" is ticked), validates number/spacing/
  diameter/dims with the same error keys as before, and counts from clear
  lengths exactly as v136. Identical inputs → identical results
  (219.91 kg slab example, 64.29 kg footing in spacing/mixed/number modes).
- **Preview** (`gridPlanSVG`): per-direction modes/counts (was the global
  radio); the width direction mirrors the length row while "same" is on.
- **Beam/Column**: stirrup Spacing pre-filled 200 and Ø8 pre-selected in
  HTML (placeholder no longer `selected`, so reset/clean-open keep Ø8).
- **Advanced settings**: the collapsed section (ex-`steel-lap-details`, now
  titled with the existing `advancedSettings` key) also holds the shop bar
  length (moved from General Settings) and the slab layers row (slab
  only). Number of members stays visible; the preset button shrinks to a
  small link (`.px-3 .py-1`); steel `?` hint buttons/notes are removed
  except the four Cover hints.
- **Reset/clean-open/history**: checkboxes restore `defaultChecked`
  (same-bars defaults on); hidden mode inputs re-dispatch `change` after
  restore so segments resync; `footing-mode`/`slab-mode` removed from the
  Reset radio list; presets set the per-direction modes via
  `setSteelDirMode`. Result card, schedule and ordering are unchanged.
  460 translation keys/language (+`sameBarsBoth` ×4). sw cache →
  `material-estimator-v158`; manifest icons `?v=158`.
- **Tests**: wizard pins repointed (6 `data-wizard-skip`; steel one-screen
  checks in full-ui C + audit-deep 4f), geometry taps the Beam button
  instead of Next, width-direction setups tick "different bars" first
  (13 spots), number-mode tests drive the segments + single selects,
  hint-count thresholds 40→18 with a steel-cover-only pin.

Verified: probe-v158 (live app) 14/14; npm test; formula-audit 94 passed /
0 failed; audit-deep, ui-nav, smoke, test:ui (615 PASS), mobile-geometry,
viewer-guard (incl. the new onefile), bricks audit/dom/live — all pass.

## v156 — Fifth critique fixes: language rebuild, error-box race, float epsilons, export guard (2026-10-14)

- **Language switch**: `refreshVisibleResults(force)` — a language switch
  force-rebuilds every visible card (no stale-language results after editing
  inputs post-calc; settings edits remain signature-guarded). `<html lang>`
  maps Sorani `ks`→`ckb`. The RTL open chevron `rotate(90deg)` now lands
  DOWN (was `-90` = up).
- **Error-box race (found by formula-audit B12)**: the debounced settings
  refresh recalculated *other* tools; their success path hid the shared
  error box, erasing a just-shown validation error (openings-too-big)
  within ~350 ms. All five calculators now hide the error on success only
  outside `__langRecalc` — a background refresh never touches the error
  box, mirroring `showError`. Pinned in calculations.test.js.
- **Float epsilons**: `-1e-9` on cement-bag (core/blocks/bricks), glue-bag,
  blocks/bricks-needed, stirrup, pooled-bar and steel-target ceils —
  exact-fit quantities no longer round up a phantom unit (K6:
  60/(0.24×0.075)×1.05 = 3500 exactly; float dust `3500.0000000000005`
  previously ordered 3501).
- **Concrete**: the second leaked `//` comment (inside the site-mix
  price-trail template literal) is removed — it printed as page text;
  ready-mix truck capacity keeps its raw text, so a typed `0`/negative
  shows the truck-capacity error instead of a silent N/A (blank still
  allowed); `histDetail` is always the wet volume, matching the headline.
- **Steel**: the packer tail segment first tries existing offcut bins
  (two 14 m pieces on 12 m stock now order 3 bars, not 4); the schedule
  gains the lap footnote (`lapScheduleNote`, all four languages) when
  splices are included. The SVG layer offset is clamped inside the
  concrete border.
- **Blocks/i18n**: the glue session cell uses the `·` separator so
  `localizeCell` translates it on language switch; duplicate
  `brickCalculationDetails` deleted (the bricks trail uses
  `calculationDetails`); ku `کگ`→`کگم`, `رێژەیا`→`ڕێژەیا`; ks
  `ژمیر`→`ژمێر` everywhere (`calculateBtn` = ژمێر بکە); mm-dimension
  labels joined with × in en/ku/ks/ar plus synced static fallbacks;
  openings placeholder/note via `parseFloat(toFixed(3))` (0.115 not 0.12);
  order mini-dict ks `edit` / ku `hide` fixed. 459 keys per language.
- **Export/security**: export documents grey out (`docReady`) until a
  calculation exists — no silent fire at the empty concrete card; CSV
  formula-prefix guard (`=`, `+`, `-`, `@`, tab, CR) with blob URL
  revoked; Summary and Grand-Total PDF header fields wrap via
  `pdfWrapLines` instead of running off A4.
- **CSS/PWA/icons**: dark `--on-accent #04211c` (6.8:1 on `#14b8a6`; the
  inherited white was ≈2.5:1); manifest `theme_color #edf3f5`, icons
  `?v=156`; first-ever SW install shows no update toast
  (`hadSWController` captured before register); steel tile and bricks nav
  glyph redrawn in sibling style, data-URI embeds regenerated.
- **Tests**: mobile-geometry additionally scans textareas/links, runs an
  ks RTL pass, and taps the real visible mobile Calculate button; new
  pins for the leak, raw truck capacity, epsilons, packer, ckb lang, force
  refresh, CSV guard, docReady, PDF wrap, chevron/on-accent tokens, SW
  guard and the error-box guard; the K6 pin corrected 3501→3500 (the pin
  had recorded the float-dust bug); v122 placeholder pins updated for the
  0.115 formatting.

Verified: probe-v156 (Chromium over the onefile) 17/17; npm test;
formula-audit 94 passed / 0 failed (twice); audit-deep, ui-nav, smoke,
test:ui (621 PASS), mobile-geometry, viewer-guard, bricks audit/dom/live
— all pass. sw cache → material-estimator-v156; manifest icons ?v=156.

## v155 — Fourth critique fixes: schedule text leak, RTL PDF canvas, ready-mix crash, export completeness (2026-10-14)

- **Critical**: the `// v154:` comment after the steel schedule's
  `.join('')` sat *inside* the template literal and rendered as page text
  above the table in every language/print — removed. The jsPDF canvas helper
  set `direction` but never `textAlign`, so RTL runs right-aligned at x=2 and
  grew off-canvas — Arabic/Kurdish PDF lines (and د.ع amounts) were blank;
  now pinned `left`. Ready-mix with an empty/0 truck capacity left
  `orderedReadyVolume` null and crashed on `.toFixed(2)` — the ordered m³ is
  now computed without a capacity (only the truck count needs one) and the
  history subtitle null-guarded. `.order-rows` could open an implicit second
  grid column from `col-span-2` items, halving sibling rows — forced single
  column. (Nav masks: both `-webkit-mask-image` and `mask-image` verified
  byte-identical to the new masters in the shipped CSS — the stale-pair
  report did not reproduce against the v154 artifacts; glyphs redrawn anyway.)
- **Concrete**: suspended-slab edge formwork rendered twice (detail + order)
  and shared the Summary price key `formwork` with the soffit — now rendered
  once, with distinct `formworkEdge`/`formworkSoffit` keys. The site-mix
  price trail showed the per-m² unit price instead of the formwork total
  (and in volume mode) — fixed. Volume-mode history subtitles no longer read
  the hidden element dropdown; the save handler now persists each
  calculation's `nums` too — the subtitle was computed but never saved, so
  it never rendered at all.
- **Export**: WhatsApp/Copy \"This calculation\" skipped the organiser-hidden
  headline item and grand total (hero values now included); the order-share
  fallback could grab another tool's list (scoped to the active result, with
  a visible-rows fallback); `navigator.clipboard` is undefined over HTTP LAN,
  so every copy path now falls back to a textarea + `execCommand('copy')`.
- **Steel/earthwork**: bar-too-long warning suppressed when lap splices are
  on; wastage apportioned across cut-length groups by largest remainder
  (per-group ceil inflated: 4+4 @5% ordered 10 instead of 9); overlong
  pieces segment into full bars + a reusable remainder bin; stirrup cover 0
  accepted; lap-splice details start closed (boot = New Project = Reset);
  earthwork truck counts use the `ceil(x - 1e-9)` epsilon like concrete/steel.
- **State/UX**: earthwork soil preset vs Reset — the +20% option now carries the
  `selected` attribute (boot also marks it `defaultSelected`) — no false
  reset prompt, Reset restores
  default-selected options like `cleanOpenState`, the mode-sync listener no
  longer receives the dispatched Event as its `fromBoot` flag (soil select
  stuck on Custom), and `lastAutoSwell` resets to '20'. Reset of the
  last-calculated tool falls back to another tool with a result instead of
  stranding Summary on \"Calculate first\". Settings edits (currency,
  wastage, bag size) refresh visible results whose inputs are untouched
  (signature stored at calculate time); a language switch uses the same guard
  instead of silently submitting edited inputs. Decimal-comma caret math
  fixed (removed separators shift left, converted stay). Negative Summary
  prices display the clamped 0. Custom currency sanitized before innerHTML.
- **Icons**: steel tile redrawn — the v154 rib grooves severed the rods into
  diagonal stripes; now two solid rods on the slate tile. Steel nav glyph =
  two solid diagonal rods; bricks nav = clean inset 3-course wall.
- **CSS/i18n**: `.contact-hint` light colour `#5a6d75` (~5.2:1, AA);
  bottom-sheet corners survive the radius authority rule (media-split);
  advanced-settings chevron flips in RTL. ks `readyMixRoundNote` uses م³;
  ku/ks glue notes use مم; span placeholders مەودا/ماوە; ku `dimPlaceholderTD`
  س/ت; duplicate `saveBtn` keys removed (ks/ar). Single-file build strips the
  SW registration block and the stale external-CSS comment.
- **Tests**: mobile-geometry now calculates blocks/bricks/steel/earthwork/
  concrete-dims results at phone widths and opens Summary via the visible
  result-actions button; new pins for the canvas align, clipboard fallback,
  formwork keys, epsilon, packer apportionment, signature refresh.

## v154 — Third critique fixes: cm labels, joint-responsive masonry, ready-mix billing, Home Instagram card (2026-10-14)

- **Bugs**: custom-size placeholders (cm) now match the /100 math; bar-schedule
  cells carry `data-label` for phones (≤640px hides thead); ready-mix Summary
  line is always `readyMixM3` × ordered m³ (trucks shown informationally when
  unpriced); site-mix partial subtotal includes entered formwork; an overlong
  steel piece orders `ceil(length/shop-bar)` stock bars; `.result-actions`
  hidden in print (both print stylesheets); currency warning covers
  `concrete-ready-mix-cost` + saved `estimatorQuotePrices`; `#app-menu`
  aria-hidden reset on reopen; concrete session footer colspan 7 (9 columns);
  Instagram URL sanitizer accepts bare `instagram.com/…`; Open-Instagram
  disabled while empty; `.contact-hint` uses `var(--muted)` (was ~2.8:1).
- **UX**: New Project also clears `estimatorQuoteMeta` + `estimatorQuotePrices`
  and the sheet fields; history rows show `nums.histDetail` subtitles
  (element · size/volume/weight); masonry unit counts use the real joint
  (thin-bed glue = 3 mm) at every thickness — the fixed 12/m² and 47/m²
  standard-face rates are gone (blocks 40×20: 12.5 dry / ~11.6 @1 cm / ~12.2
  glue; bricks 240×75: 55.6 dry / ~47.1 @1 cm); AAC/thermo blocks show a
  glue-recommendation note; ready-mix What-to-order shows the ordered m³ row
  with a round-up note; suspended slab edge formwork joins the soffit in
  What-to-order and the Summary splits soffit/edge lines (shared price key);
  concrete placeholders follow Height/Span labels and the element selector
  hides in Total-Volume mode; Earthwork boots on the matching soil preset
  (Common earth +20%) and loose volume is a What-to-order row; cement bag
  suffix localized (`kgUnit`) with a price-kept warning (`bagPriceWarn`);
  separate `contactMenuHeading` (no duplicate "Contact"); steel steppers
  a result-organiser crash on results carrying a cost-scope note (the grid
  lookup picked the note div, threw on insertInto-itself, and skipped the
  actions-row promotion — the reason Save/Share buttons reached the printer)
  is fixed (explicit `div.grid` lookup + contains guard); steel steppers
  10/5/0.1; "wall thickness" wording everywhere; intro Skip button; sanity
  units added (kg/m³, cm, m, m³) and the ready-mix band uses the live currency.
- **Instagram (user-approved placement)**: Home-screen contact card under the
  tip box (name + tappable handle, synced with the ☰ Menu field via
  `refreshContactFooters`); default handle `@rezan_salih_enginner` confirmed
  by the user (v120 spelling kept); header byline still desktop-only.
- **Icons**: steel home tile redrawn full-bleed (two diagonal ribbed rods on
  the slate gradient, matching the other tiles); steel + bricks bottom-nav
  glyphs re-exported as hard-alpha masks (no blur halos).
- **Translations**: Badini/Sorani bar/ready-mix/reset/motion fixes (شیشەک,
  گاڤا, خولاسەیێ/پوختە, دەرگا), Arabic الحصى consistency, (cm)/(سم)
  placeholders; new keys `contactMenuHeading`, `introSkip`,
  `glueRecommendNote`, `kgUnit`, `bagPriceWarn`, `dimPlaceholderSpan`,
  `readyMixRoundNote` (458/language).
- **Tests** updated for the intentional behaviour changes (joint-responsive
  counts, ready-mix quote shape, formwork split, colspan, placeholders,
  dictionary count, version pins).

## v153 — Critique fixes: honest copies, thousands separators, persisted settings, ready-mix totals (2026-10-14)

- **Copy actually copies**: the export sheet's Copy no longer dies on an
  undefined `showCopyToast()` (it ran outside that closure — now called via
  `window.__showCopyToast`), and Summary / Project Copy writes to the
  clipboard instead of opening the native share sheet (`shareTextOrCopy` is
  copy-first, share only as a fallback). Shopping List Copy/WhatsApp fall
  back to the visible result rows when the organiser built no order list
  (mortar-free walls), and the organiser now always promotes at least the
  shortest rows to a list so there is always something to send.
- **Thousands separators**: `1,500,000` / `1,200` in price and integer fields
  are thousands (two commas, or comma + 3 trailing digits), never 1.5 again;
  a unit typed after the number (`100 mm`, `2.5 m³`) is stripped to the number.
- **Settings persist**: wastage, currency and custom currency now save with
  the cement bag size in `estimatorProjectMeta` (prices already did) — and
  restoring the currency also restores `previousCurrency` + the custom box.
- **Ready-mix totals**: ordered m³ and truck counts join the Project Grand
  Total (sheet, WhatsApp and PDF); the two ready-mix Summary lines finally
  have distinct keys (`readyMixM3` / `readyMixTrucks`) so a per-m³ price can
  never price trucks; Summary-saved prices get a visible **Reset saved
  summary prices** button (shown only while overrides exist); negative
  unit prices are clamped to 0.
- **Layout >= 640 px**: hero, actions, order list and details span the full
  result width on two-column grids; the cost-scope note now sits under the
  hero; the steel Number-mode preview counts un-swapped; metre steppers step
  5 cm instead of 1 cm.
- **Print/PDF/exports**: print opens collapsed `<details>` (trail, schedule,
  notes); partial totals say "Subtotal (partial)" in the printed summary
  sheet too; the RTL summary PDF no longer clips "Cost not entered";
  WhatsApp sends only visible rows plus the contact footer; Quote WhatsApp
  no longer prints "Grand total: Subtotal (partial):"; CSV keeps note rows
  that have no `<strong>` label.
- **Sanity checks cover every wizard step** (Step 1 was skipped because it
  is never "current" on the final step) and the wastage field, while
  intentionally-zero opening dims, unused mortar thickness and mode-hidden
  concrete fields stay quiet.
- **Mortar sections' HTML fixed**: a stray `</div>` in the blocks/bricks
  mortar blocks closed the parent card early.
- **Small bugs**: Earthwork boot no longer flips the soil select (false
  Reset prompt); ready-mix no longer fails validation on hidden site-mix
  fields, and its Advanced/truck fields hide by mode; dry-joint walls count
  from the bare unit face (blocks 12.5/m², bricks 55.6/m²) instead of the
  jointed market rates; custom block/brick sizes are typed in cm like the
  presets; steel stock bars pack pieces first-fit across cut lengths
  (canonical examples unchanged) and warn when a cut exceeds one shop bar;
  the lap-splice section starts open; RTL tile corner, dark-mode sheet
  borders, the history double-open and the menu focus race are fixed.
- **Icons**: the steel home tile was rebuilt (bold white glyph on an even
  slate gradient — the old one washed out over a bright corner) and the
  steel nav glyph rebuilt crisp (solid strokes, no stray crescent);
  masters and embedded copies updated together.
- **Translations**: Badini/Sorani fixes (گاڤێ, هەژمارتن, پێوان, حەسو, چەو,
  ڕاست, دەرگا, کراوەیەک, جورێ ئەندامی, م²→م², …), the Arabic purchase-list
  heading and wall-thickness wording, and a localized "N/A" (`naLabel`).
- **README** top sections rewritten to match the current app (zoom unlocked,
  current settings contents, no exchange-rate / BRC / staircase claims).

## v152 — Second critique fixes: reachable Summary, honest ready-mix pricing, zoom unlocked (2026-10-14)

Answers the follow-up review; every claim verified in code first.

- **Summary is reachable**: a Summary entry in the ☰ menu opens the summary sheet for the last calculation (before, it existed only as hidden plumbing behind Share/Export). The Summary PDF now prints contact + notes like the WhatsApp text does, and any total built from unpriced lines is labelled "Subtotal (partial)" — in the sheet, the PDF and the result hero — instead of reading as a Grand Total.
- **Ready-mix can be priced**: a new Project-settings rate (Ready-mix concrete per m³) fills the concrete calculator; ready-mix totals price the ORDERED m³ (the Summary used to multiply the price by the truck count). The ready-mix result and calculation trail no longer show site-mix cement, mixing water, sand/aggregate lines or the site price line, and formwork-only pricing reads as a partial subtotal. Sand/aggregate "truck load" fractions (they divided by the ready-mix truck capacity) are deleted.
- **No duplicate session rows**: re-tapping Calculate with unchanged inputs replaces the last session row instead of adding a copy, so the Project Grand Total cannot double-count. Start-a-new-project (and a back/forward-cache restore) re-applies the saved price presets like a fresh boot.
- **Steel**: stock-bar counts to buy now include the wastage allowance (the kg figures already did). The beam/column cover field moved out of the collapsible stirrups section into the main-bars fields — calculation and preview both need it — the section preview falls back to the 25 mm field default (was 40), the slab/footing grid preview counts bars over the clear length (dimension minus cover) and draws the second grid for a 2-layer slab.
- **Copy feedback**: the export sheet's Copy shows a "Copied" toast; before, the sheet closed silently and the label flash landed on hidden buttons.
- **Zoom unlocked**: pinch, double-tap and keyboard zoom work again — viewport lock, gesture/touch/wheel guards and the pan-x/pan-y touch-action removed (buttons keep manipulation for delay-free taps).
- **Concrete form + openings**: in Total-Volume mode the slab-support and column-shape prompts no longer appear; the By-Area wall thickness now feeds the openings live summary, and the dead window-area/door-area fields are gone.
- **Wizard**: on the final step the wizard's own Review button hides — the fixed Calculate bar is the single button (two competing calculate buttons before).
- **Money + labels**: IQD amounts read with a space after the currency sign; the result hero keeps "(partial)" in its label; the duplicate footer designer credit removed (header byline stays).
- **Dictionary**: the swell hint states the 20% default (said 25–30%), the grand-total hint lists adhesive and earthwork too, ku/ks partial labels gained their "(ناتەواو)" qualifier, Instagram placeholders are "@your.name" in every language.
- **Icons**: the steel tile had a stray crescent under its square and the steel nav glyph was a solid block (inverted alpha) — both regenerated from the original artwork and re-embedded.
- **Dead code removed**: BRC mesh lines in the purchase-order/WhatsApp/PDF paths, the one-way history fallback, and the truck-load-fraction / brcMesh / oneWay dictionary keys. Dictionary 448 → 447 keys per language.
- Test pins updated with stated reasons (zoom lock, truck-load fractions, summary-PDF partial label, dictionary count).

## v151 — User critique fixes: visible Save/Share, honest counts, explicit toggles (2026-10-14)

Answers a 17-point review of the shipped app; every claim was verified in code before changing anything.

- **Save + Share/Export are back on every result card** (the v74 hidden-button design hid them): the result-actions row again shows a working **Save** and a **Share / Export** button that opens the unified export sheet. CSV/PDF/Summary stay as hidden plumbing the sheet dispatches to, so there is still exactly one export flow.
- **Masonry counts follow the chosen size**: the v147 market rates (12 blocks/m², 47 bricks/m² per leaf) now apply only to the standard faces they were measured on (400×200 blocks, 240×75 Iraqi bricks). Thermo/AAC 600 mm blocks, Roman/hollow bricks and custom sizes count from the actual unit face including the joint — the same joint-based count the mortar already used.
- **Steel lap splices need an explicit tick**: opening the "Lap splices" section no longer adds steel by itself; the new *Include lap splices* checkbox (factor field hidden until ticked) controls it.
- **Concrete: Site mix vs Ready-mix delivery toggle.** Site mix orders bags/sand/aggregate; Ready-mix orders mixer trucks only, with the ratio block hidden (the plant designs the mix) and project totals no longer counting un-ordered site materials. Sand/aggregate load fractions now divide by the same truck-capacity input the ready-mix row uses (no more "4 m³ truck" beside an 8 m³ truck). **Custom ratio** became the fourth grade option — the second, unlabeled dropdown is gone. Suspended-slab soffit formwork is now an order row, not buried in details.
- **Blocks/Bricks mode is one 3-option segmented switch** (Dimensions | By Area (m²) | Direct (m³)) replacing the two checkboxes that acted like radios. **Wall Width → Wall Thickness** with a T placeholder.
- **Blocks joint type is a single dropdown** (Cement mortar / Thin-bed adhesive / No mortar) — unchecking mortar no longer hides the glue option.
- **Earthwork**: truck presets moved directly under Truck Capacity; default swell is now 20% (Common earth preset, select stays in sync); the `?` hint shows swell or compaction text to match the active mode.
- **Steel preview** no longer invents a 300×500 / 2-Ø12 (or 3×2 m) example — it stays hidden until dimensions are typed. **Steel icons** regenerated: the tile band no longer washes out to white, and the nav glyph is padded so nothing clips.
- **Currency switch warns** when prices are entered (numbers are kept, never converted — declining restores the old currency). The **Shopping list** export pill gained **Copy**, and *This calculation* WhatsApp now sends the full result instead of duplicating the order list.
- **Contact starts empty**: the prefilled Instagram handle is no longer stamped on documents — type your own once in the ☰ Menu (editable, clearing hides the footer again). **Guide text** now matches the wizard ("Move through the steps with Next…", no Steel-only "Fill typical values" claim). The cement price label shows the selected bag size, and the openings hint says block/brick correctly per tool.

## v150 — Deep-audit cleanup: duplicate-ID bug fix + proven-dead removals (2026-10-14)

Found by a fresh full audit (user: "check again and look deeper"):
- BUG FIX: the Concrete circular-column inputs reused the Steel column
  ids (column-height / column-diameter, since v143). getElementById
  returned the Concrete field, so Steel -> Column calculations read the
  hidden Concrete inputs and always failed validation. Renamed to
  concrete-column-diameter / concrete-column-height (labels + reads).
  Old history entries saved under the concrete tab's old ids simply no
  longer restore those two fields; steel entries are unaffected.
- Deleted 7 dictionary keys x4 languages with zero shipped references:
  saveToHistory, netWallArea, barsAlongLength, barsAlongWidth,
  weightAlongLength, weightAlongWidth, singleStirrupLength (436 base
  keys; look-alikes such as saveToHistoryTitle are live and untouched).
- Deleted dead CSS: the metric-card block left behind by v149 A9,
  the custom-bars rows (feature deleted in v148), .limit-warning
  (displays removed in v139/v140), and the unused .border-gray-600
  selector. Removed the unused i-git-commit-horizontal SVG symbol,
  the unread data-slide attributes, and the window.__loadCalc /
  window.closeExport aliases (assigned once, read nowhere).
- icons/*.png are no longer shipped or precached (128 KB): tiles and
  nav glyphs have been embedded data URIs since v117; the PNG masters
  stay in the workspace icons/ folder only.
- CSS rebuilt after the JS build, dropping 20 stale generated
  utilities. sw/manifest -> v150. Pins updated with v150 reasons.

## v149 — Friendliness pass: advanced settings, partial subtotal, plain wording, removals (2026-10-14)

Per the user ("do A1, A5, A7, A8, A9, A10") from the audit:
- A1: expert fields (dry-volume factor, cement density) now sit inside a
  collapsed "Advanced settings" details in Concrete/Blocks/Bricks Step 2.
  Truck capacity stays visible (v142 feature). Defaults unchanged.
- A5: entering some (not all) prices now shows a partial subtotal of the
  entered lines instead of only "Cost not entered". Grand total, session
  rows and documents keep complete-only semantics.
- A7: plain wording — "Leaves in the wall" -> "Wall layers"; dry-factor
  labels lose "(estimate)"/"dry-volume" jargon; mix ratio "by loose
  volume" -> "by volume" (all four languages, minimal edits).
- A8: custom-ratio and dry-factor disclaimer notes deleted (elements +
  keys). Grade notes, wall-gap/hollow/steel/earthwork notes kept.
- A9: drawer metric cards removed (active tool / session items /
  default wastage) with their JS; Grand Total still opens from the menu
  Grand Total button.
- A10: USD<->IQD price conversion removed (exchange-rate field, convert
  code, note). Currency symbol choice incl. custom symbol kept; prices
  are no longer rescaled on currency switch.
11 dead dictionary keys removed (443 keys). Pins updated with stated
reasons; sw/manifest -> v149.

## v148 — Audit cleanup: dead keys, dead observer trail, test leftovers (2026-10-14)

Per the user ("delete all B"): everything the audit flagged as
unnecessary/dead removed, with no visible change except Earthwork's
result trail now built by its own handler (same text, byte-identical):
- B1: 61 unused dictionary keys removed from all four languages
  (513 -> 452 keys): leftovers of the removed stairs, BRC mesh,
  custom bar rows and crank features, dormant warning strings, and
  labels nothing references any more.
- B2: the app.src.js MutationObserver "mode trail" deleted. It never
  rendered for Concrete/Blocks/Bricks (their handlers' own details
  pre-empt it) and only ever showed for Earthwork; Earthwork's trail
  text now comes from calc-earthwork.src.js. Keys only the observer
  used were removed with it (counted in B1).
- B3: leftover probe/edge test scripts and a stray screenshot deleted
  from tests/ (battery files unchanged; bricks-dom/live checks kept —
  they are wired in package.json scripts).

Pins updated with stated reasons: dictionary key count, the v147 ks
trail-note wording fragment (key deleted), sw/manifest -> v148.

## v147 — Masonry counts reset to the standard market rates (2026-10-14)

Per the user ("reset my formula app with that detail"): block and brick
ORDER counts now use the simple market rule instead of deriving from the
selected unit's face size:
- Blocks: 12 per m² per leaf.
- Bricks: 47 per m² per leaf (12 cm wall = 47/m²; 24 cm double leaf = 94/m²).
- Net area = gross wall area − openings; then the one global wastage %
  applies (default 5%).

Examples now reproduced exactly: 4×3 m wall → 152 blocks; same wall in
12 cm bricks → 593 bricks; 6×3 m with a 2 m² door → 202 blocks; 4×5 m
room (height 3 m) with door + window of 2 m² each → 630 blocks; 20×2 m
fence → 504 blocks.

Mortar, cement and sand volumes are unchanged: they still come from the
joint-based envelope calculation (wall volume − units − cavity gap) using
the unit's own dimensions, so mortar quantities for standard units match
the previous version, and large-face (600 mm) block types stay valid
instead of failing. The trail note wording ×4 now states the standard
rate. Test pins that encoded the old geometric counts were updated with
this stated reason (1483→1481, 495→494, 122→126, 366→378, 47.06→47/m²).

## v146 — By Area mode for blocks + bricks (2026-10-14)

Per the user: a "By Area / Direct m²" tick beside Advanced/Direct m³ in
both masonry tools. Tick it and the inputs are just gross wall area +
thickness; openings deduct by area through the shared openings editor.
Area x thickness enters the same downstream path as Dimensions mode, so
counts match an equal dims wall. Dimensions and Direct m³ unchanged.

## v145 — mixer trucks in the concrete session table (2026-10-14)

Per the user: the session table gained a "Ready-mix mixer trucks"
column showing the same load text as the result (e.g. "3 × 8 m³
(17 m³)"; "N/A" when no truck capacity is set). Footer colspan
adjusted. No calculation changed.

## v144 — circular column fields start empty (2026-10-14)

Per the user: the circular-column Diameter/Height inputs no longer come
prefilled (0.5 / 3); they start empty like the LxWxT fields until typed.

## v143 — circular columns (2026-10-14)

Per the Arabic example: choosing Column now offers Rectangular /
Circular. Circular takes Diameter (m) + Height (m) instead of
LxWxT; wet volume = pi x r^2 x h x quantity, formwork = pi x D x h.
Session description reads "Ø0.5 × 3 m". Rectangular unchanged.

## v142 — ready-mix mixer trucks in the concrete result (2026-10-14)

Per the user's Arabic ready-mix example: the concrete result now shows
how many mixer trucks to order. Order volume = wet volume × (1 +
wastage), rounded UP to whole m³; trucks = ceil(order / capacity), with
an editable "Ready-mix truck capacity (m³)" field (default 8, per the
example's 6–9 m³ range). The row appears in "What to order" and in the
calculation trail. Site-mix quantities (bags/sand/aggregate) unchanged.

## v141 — ku بان/جوری wording, RTL order-row fix, fuller session tables (2026-10-14)

Per the user's screenshots: (1) Badini (ku) slab word تەختە → بان in all
slab-sense strings (BRC mesh sheets keep تەختە); the steel selector label
جورێ ئەندامی → جوری and placeholder ئەندام هەلبژێرە… → جوری هەلبژێرە….
(2) "What to order" rows in RTL languages no longer jumble weight/bar
count: the organiser's <bdi> wrap keyed on `querySelector('bdi')`, which
found the Ø label's bdi inside <strong> and skipped wrapping the value;
now it checks direct children and sets dir="ltr". (3) Session tables show
all results: steel gained Bars (Ø×count per diameter + stock length) and
Total Length columns; concrete gained a Formwork Area column ('N/A' when
none). Blocks/bricks/earthwork already showed their quantities. No
calculation changed.

## v140 — concrete nominal-mix warning removed (2026-10-14)

Same treatment as the steel note (v139), per the user's confirmation: the
"not a certified strength design…" paragraph no longer appears beside the
concrete mix selector, at the top of the concrete result, or at the end of
the concrete calculation trail/details. The cost-scope note, excluded-
materials note and beam formwork note remain (scope information, not the
nominal-mix disclaimer). No calculation changed; dictionary keys retained
unused.

## v139 — steel limitation paragraph removed from display (2026-10-14)

The long "Rough quantity estimate only — not structural design…" paragraph
was shown three times for steel (settings under the element selector, top
of the result card, and as the whole Calculation Details trail). Per the
user's request it is no longer displayed anywhere; the steel trail builder
now skips empty trails so no empty Calculation Details box remains. The
text was also partly outdated (stock-bar cutting IS modeled since v136).
No calculation changed; the dictionary keys are retained unused.

## v138 — "What to order" simplified to the buy list only (2026-10-14)

The v137 result showed two bar numbers side by side (52 placed pieces and
22 shop bars), which confused the customer. Per the user's screenshot
feedback, the visible order row now shows **only what to buy** per diameter
(weight ≈ shop bars, e.g. "231.39 kg ≈ 22 Bars (12 m)"), and the separate
total-pieces row is gone. Placed-piece counts remain available in the
details schedule (bars per direction + cutting list) for the installer.

## v137 — placed-bar count visible in the steel result (2026-10-14)

Per user request, the steel result now shows the **number of placed bars**
in the main result (not only inside the collapsed details): each Ø order
row is prefixed with its placed pieces (e.g. "52 pcs · 247.4 m · 219.91 kg
≈ 22 Bars (12 m)"), and a visible **Bars — 52 pcs** row sits next to the
Total Weight. Counts come from the bar schedule rows (× layers × members),
so the example reads 21 + 31 = 52 placed bars, 22 shop bars to buy.

## v136 — user example: two-way slab steel worked like the Arabic example (2026-10-14)

The steel slab/footing grid now follows the worked example (6 × 4 m slab,
Ø12 @ 200 mm both ways, cover 25 mm):

- **Bar counts from the clear distribution length**: spaces = dimension minus
  cover at both faces, rounded up, + 1 — ceil(3950/200)+1 = 21 bars running
  the 6 m way, ceil(5950/200)+1 = 31 bars running the 4 m way (previously the
  full dimension was used). Cut lengths stay dimension − 2×cover, so the
  example's net weight is 219.91 kg ≈ 220 kg.
- **Stock bars by cut-length group**: pieces of one cut length are grouped per
  12 m shop bar (21 × 5.95 m → 11 bars, 31 × 3.95 m → 11 bars, total **22
  bars** ≈ 235 kg of Ø12) instead of pooling total metres. Lap-spliced runs
  keep the pooled-metres estimate.
- **Slab layers field** (1 = one layer, 2 = top + bottom identical grid):
  counts, weights and stock bars scale accordingly (2 layers → 42 bars,
  439.82 kg for the example). New `slabLayers` label in all four languages
  (504 dictionary keys).

Test pins updated with stated reason (v135→v136 formula change per the user
example): footing/slab spacing-mode weight 67.01 → 64.29 kg (counts 15→14
across the clear 1.92 m), number-mode cross-check count 15→14.

## v135 — user audit: mortar hint gravel, concrete-trail word order, ks/ku grammar sweep, ar "valid numbers" (2026-10-14)

- **hintMixRatio (all languages)**: the mortar-ratio hint no longer mentions
  gravel/aggregate (mortar is cement + sand only) — now "1:3 to 1:6 is common
  for mortar" in en/ku/ks/ar, matching the Cement:Sand fields it labels.
- **Concrete calculation trail word order**: the code printed the nominal/custom
  adjective before the ratio noun, which is ungrammatical in Arabic, Badini and
  Sorani. The ar/ku/ks dictionary entries now carry the full ordered phrase
  (النسبة الاسمية للإسمنت… / ڕێژا ناڤلێکری یا چیمەنتۆ… / ڕێژەی ناوداری چیمەنتۆ…),
  with the “: sand : aggregate…” tail kept in ratioLooseVolume so the builder's
  one template serves all four languages (English keeps its prefix form).
- **index.html English fallbacks** updated to the dictionary wording:
  typeSave "Save to history", exportHowLabel "How to send it", quoteTitle
  "Material Summary", deductOpenings "Manage Openings", includeMortar(Bricks)
  "Use Mortar Thickness in Calculation", column mainBars "Main Bars" (was
  "Vertical Bars"), plus the static hintMixRatio fallback text.
- **ks (Sorani)**: trailEarthNote rewritten (لاکێشەییە / لێژایییەکان /
  کۆمپاکتکردن / هەژمار نەکراون); trailAssumption زیادەکارییەکان→زیادکراوەکان
  (admixtures); beamFormworkNote ژمارە دەکرێن→هەژمار دەکرێن and پارێزکارە→
  خەمڵاندنێکی وریایانەیە; trailSteelNote بڕی ماددەیە + هەژمار نەکراون; bags
  unified to کیسە/کیسەکانی (Badini کیسک removed from ks); hollow notes
  لەخۆناگرێت; typos fixed (viewer-guard پێشبینی, soilExport خاکی زیادە بۆ
  دەرکردن, hintCrankDepth "minus cover" phrasing, پاگرد, دەپشکنێت,
  هیچ کراوەیەک); triple-ی ئاسایییە→ئاساییە in all 9 hints.
- **ku (Badini)**: wallGapNote نەهاتییە گرتن + (د بڕێن ماددەیان دا نینە);
  homeScreenLabel هەژمارکەرەکی; quoteNoItems سەرەتا; errMainBars تیرەیا دروست;
  gradeOptC20 کۆنکریتا عادی; BRC تۆرا سیمی (×3); customNotePlaceholder
  بناغەیا ستوینێ; thermo blocks بلۆکا تەرمەستۆن یا بەتاڵ; beamFormworkNote
  completed (ب قووڵیا تەماما جسری, خەمڵاندنەکا وریا یە); slabFormwork double
  izafe removed; cementOrderQuantity بڕێ چیمەنتۆیێ بۆ داخوازکرنێ;
  trailTotalWallVolumeMode دیواری; hintCrankDepth ژ بلی بەرگێ;
  errOpeningExceeds چ ڤالاهیەک.
- **ar**: "أرقام صحيحة" (integers) → "أرقام صالحة" in the eight error strings
  (plus the same-class أبعاد/قيم صالحة siblings), trailCementOrdered
  من التقريب, trailBagsOrdered word order, trailEarthNote متوازي مستطيلات,
  trailSteelNote قص الأسياخ القياسية (أسياخ السوق).
- **Calculation-trail observer race fixed**: when the UI organiser built a
  result's collapsed “See details” section first (earthwork, steel, and any
  result with extra rows), the trail builder then skipped adding its trail
  forever, so trailEarthNote/trailSteelNote never appeared. The builder now
  appends the trail into the existing collapsed section in the same merged
  shape, so those notes actually show in every language.
- Already correct on re-check, left untouched: ks homeBricksDesc already used
  مۆرتەر (no مۆرتار remains anywhere). The ku/ks کگ vs کگم unit mix noted in the
  audit is cosmetic only and was left as-is.

## v134 — same-class leftovers from the v133 audit sweep (2026-10-14)

Re-verifying the v133 audit against the shipped build surfaced three sibling
strings of the same word classes that the per-key list had not named:
ku ناونراو→ناڤلێکری in trailMixRatioWord, trailAssumptionNominal and
mixModeNominal; shareBtn هاوبەشکری→هاوبەشکرن; trailWallVolume قەبارێ دیواری
(missing izafe, same as step1WallVolume). Everything else in the audit was
already present in v133 (re-scan: 51/54 spot-checks clean before this patch;
the remaining Sorani-remnant classes — کراوە/دکات/زیادکراو/بەستراو/ناوەند —
have zero occurrences left in ku).

## v133 — user audit: remaining Sorani leftovers in Badini, wrong-meaning terms, triple-ی (2026-10-14)

1. **Badini (ku) Sorani leftovers purged** — costNotEntered بها نەهاتییە
   نڤیسین; stepperIncrease زێدەکرن; trailAssumption (دڵنیاکری یە / پەسەندکری یە
   / زێدەکری); excludedMaterialsNote پەسەندکری + پێدڤی ب; stairEndExt زێدەکرن;
   hintCrankDepth زێدە دکەت; hintBrc (ڕێیان، گرێدای، دهێت); hintOverlap
   تۆرا زێدەتر; "ئەگەر تو دزانی" in hintAdvancedVolume/hintCalcModeConcrete;
   nominal/customNominal → ناڤلێکری; trailDryFactorNote فاکتەرێ;
   costScopeNote سنوورێ; beamFormworkNote قووڵیا/قاڵبێ ئالی;
   formworkCostBreakdown بهایێ قاڵبی; quoteTitle خولاسا ماددەیان;
   glueJointNote درزا چەسپێ (تەنک); viewer-guard notice wording.
2. **ku wrong meanings** — glueThinBed/hintGlue چەسپا تەخا تەنک (was "narrow
   jaw"); crank keys → چەماندی/خوارکری; homeTip points at Project settings;
   hintLapFactor rewritten; trailCementOrdered ژ تەمامکرنا کیسکان;
   exportOpenBtn هاوبەشکرن; trailSteelNote quantity wording (بڕێ ماددەیێ,
   double-negative removed, قولاپ mass noun); brcTotal تۆرا; app-ui edit
   دەستکاریا تێخستنان.
3. **ku typos/grammar** — دپارێزیت/دەرڤەی/لدیڤ جۆرێ (hintCover); دگریت
   (hintTruck/errEarthworkTruck); دفرۆشیت + orderBarsNote reworded;
   hintCalcMode verb restored; intro3Body typos; truckLoadOne gender;
   step1WallVolume izafe دیواری; triple-ی ئاسایییە→ئاسایی یە (10 sites);
   word-initial ڕێژا standardized (5 sites). (عێراقی was already consistent.)
4. **Sorani (ks)** — glueThinBed/hintGlue چەسپی چینی تەنک; glueJointNote
   (تەنک); schedCutLen درێژی بڕین; hintOverlap بڕین; crank keys → چەماوە;
   hintSwell هەڵکەندراو; homeBricksDesc کراوەکان; homeBack ئامرازەکان;
   مۆرتار→مۆرتەر (4 sites); brcArea ڕووبەر; quotePriceHint ڕێککەوتوو;
   quoteWhatsappDone کۆپی; beamFormworkNote قووڵی/پێکەوەداڕێژراوەکان/
   لاکان هەیە; hollowBlockNote دەژمێردرێت; hintMixRatio verb restored;
   viewer-guard فایلی. (selectOption's هەڵبژێرە, barSchedule/schedNote's
   بڕینە were verified already correct.)
5. **Arabic (ar)** — bent-up bars مقوّس→مكسوح; hintCrankDepth البلاطة /
   الغطاء الخرساني; beamFormworkNote الجسر/القالب (+ grandTotalHint الشدة→
   القالب); mortarMixRatio إسمنت. (hintCementDensity's شائع was already
   correct.)

## v132 — user audit: wrong-meaning words, Sorani leftovers in Badini, ks/ar term fixes (2026-10-14)

1. **Badini (ku) wrong-meaning words fixed** — intro3Body دابخە→کلیک ل
   «هەژمار بکە» بکە; soilClay گەلا چڕ→ئاخا تەقن (گڵا چڕ) and swellPlaceholder
   گەل→گڵ; stairFlight پلان→قادرمە; hintAdvancedVolume بەتاڵ بکە→دەرباز بکە;
   exportWhatLabel چی هنارم بکە→چ بهێتە هنارتن; installApp ئەپێ دابەزە→
   ئەپێ دابەزینە; removeRowBtn ژێببەین→ژێبرن; trailSteelNote بتنی→بتنێ and the
   code-compliance phrase reworded; errOpeningExceeds گشتی یێ; schedCutLen
   بڕینێ; hintNumberOfBars person fix (تو … ددانی); hintDryFactor/hintDistLength
   reworded; trailEarthNote ژێوان→لێژی.
2. **Sorani leftovers purged from ku** — introGuide, currency note
   (پشتەڤانی دهێتە کرن), pricesHint/intro2Body suffixes, gtSourceNote/
   grandTotalHint (نوکە، دهێنە کۆکرن), quote texts, customRatioNote,
   gradeNoteC15 (نینە), hintSwell (کۆلای), perMember (ئەندامەکی), hintCalcMode
   (تو), hintBarLength, hintMemberQty, hintMixRatio (کیسکەکێ), soilExport/
   Import (دەرئینانێ/ئینانێ), custom mix labels (ناڤلێکری), advancedDirectM3
   (پێشکەفتی), BRC terms (فرۆشتن/ڕووبەر), themeToggleLabel (تاری),
   docProject (ب تەمامی).
3. **ku grammar/consistency** — gender/izafe endings (docCalc, netWallArea,
   oneWay, confirms, پرۆژەی, beam/column/door labels جسری/ستوینێ/دەرگای,
   beamFormwork, sanityIntro, homeSteelDesc, mobileGuide, mixRatio,
   cementDensity/looseDensity); slab standardized on تەختە (was سلەب/سڵاب/
   بانی in 6 keys), beam on جسر (beamFormworkNote), formwork on قاڵب
   (6 sweeps), cement on چیمەنتۆ (17 sweeps), openings on ڤالاهی
   (errOpeningDimensions was کونەکێ).
4. **Sorani (ks)** — سووپ ("soup") purged from all 6 error messages →
   پۆزەتیڤ; contractor پێکهاتەگەر→بەڵێندەر; hintAdvancedVolume skip wording;
   gtPerDiameter قطر→تیرە; mortarDryFactor حەجمی→قەبارەی (both definitions);
   hintBrc لە جیاتی/ڕووبەر; trailSteelNote چەماندنەوە/قولاپەکان/بڕینی;
   soil ئەلباری→چەو; beamFormworkNote جسر (was تیرە) + تەختە (was سڵاب).
   (hintOverlap's زەواڵ and swellPlaceholderBackfill were verified already
   correct.)
5. **Arabic (ar)** — compaction التدعيم (shoring!) → الحدل in backfillMode,
   compactionFactorLabel, compactedVolume (المحدول), hintCompaction and
   errShrinkRange; trail notes غير نمذجية→غير مشمولة في النموذج and
   والمضغوطة→والحدل; hintMixRatio حصًا→حصًى; hintBrc المناور→الممرات.

## v131 — user audit: steel shop-bar validation, reset state, translation fixes (2026-10-14)

1. **Steel "Bar length in shops" validated even with lap splices closed** —
   clearing it (or 0/-5) now errors instead of producing NaN/Infinity bar
   counts in the result card, What to order, Summary and the combined PO.
   An empty element cover field errors too, instead of silently using 40 mm.
2. **Start a new project / Reset leave no stale state** — mode radios now
   fire `change` on reset (panels, labels and the .seg-on pill follow the
   restored mode), wizards return to Step 1, and both paths clear the cached
   calculation (`lastCalcData`) and quote lines, so Export → Summary can no
   longer resurrect a deleted result.
3. **Empty mortar thickness errors** in blocks/bricks instead of silently
   calculating zero mortar (Number('') was passing as 0).
4. **Spaced custom currencies** (e.g. "EUR €") stay whole in the result-hero
   cost and the CSV total — the label is split at its parenthetical.
   PDF canvas runs now use the page's bidi direction; opening Project
   settings from the menu keeps focus on the settings close button.
5. **Translations** — ar hintTruck grammar ("كم تحمل الشاحنة الواحدة");
   ku bag wording aligned to کیسک (bagUnitOne, cement/glue price labels);
   ks hintCrankDepth قووڵیی and بڕینە spellings. (ar errEarthworkTruck's
   المكعب and ks schedNote's پێش were verified already correct.)
6. **Hygiene** — README/index.html no longer claim the CSS is embedded in
   index.html (it loads external new-style.css; only the one-file build
   embeds a copy); duplicate RTL input selector removed; duplicate en
   `saveBtn` removed.

## v130 — user audit: hollow-note leak, dry sane bounds, Sorani phrasing, volume-mode thickness (2026-10-14)

1. **Hollow-brick/block notes no longer leak into "What to order"** — both notes
   now carry `data-kind="detail"`. Previously they reached "See details" only
   via the >140-char text heuristic, which the shorter Arabic wording failed.
   The concrete formwork-area and soffit rows (same untagged class) are tagged
   `detail` too — in dims mode they were appearing in the order list.
2. **Dry-factor sane bounds aligned** — `#brick-mortar-dry-factor` and
   `#block-mortar-dry-factor` lower bounds 0.5 → 1, matching validation.
3. **Sorani openings line corrected** — `ks.openingsDeducted` now uses Sorani
   phrasing (کەمکراوە … م³ … ئەستووریی دیوار) instead of Badini words.
4. **Direct m³ mode honours a typed wall thickness** — when
   `#brick-openings-thickness` (resp. blocks) is typed, that thickness now
   drives the leaf split exactly like dims mode (collar joint counts as
   mortar, not bricks); left empty, the previous single-leaf behaviour is
   unchanged. Applied to bricks as reported and to blocks for consistency.

Pinned in `tests/calculations.test.js` (v130 source block) and
`tests/full-ui-check.js` (v130 behavioural block: ar note placement, ks line,
volume≡dims brick count at 0.24 m).

## v129 — user audit: float-dust epsilons, leaf-joint geometry, dry-factor gate (2026-10-14)

1. **Leaf-fit epsilon (blocks + bricks)** — `Math.floor((wallThicknessM + 1e-9) / blockWidthM)`
   (resp. brickWidthM) so an exact fit never floors one leaf short on float dust.
2. **Wall gap counts joints only between leaves** — `wallThicknessM - (leaves*unit +
   (leaves-1)*joint)` (was `leaves*(unit+joint)`, one joint too many); mortar
   volume follows the corrected gap in both tools.
3. **Mortar dry-factor gate (blocks)** — the `< 1` validation now applies only
   when mortar is actually used (`includeMortar && !glueMode`); glue mode no
   longer inherits a spurious dry-factor error.
4. **Dust-mortar thresholds (blocks)** — calc and result-HTML gates raised from
   `mortarVolume > 0` to `> 1e-6`, and cement/sand cost rows are gated on the
   same threshold (no phantom mortar, no $0.00 rows). The same row gate was
   applied to bricks for consistency (its calc already used `> 1e-6`).
5. **Steel lap-splice epsilon** — `Math.ceil(q - 1e-9) - 1` in
   `calculateLengthWithLap`, so float dust just above an exact stock fit does
   not invent an extra splice. The calculations lap mirror updated to match.

Pinned in `tests/calculations.test.js` (v129 source block + lap mirror) and
`tests/full-ui-check.js` (v129 behavioural block: glue-mode dry-factor gate).

## v128 — user audit: sane bounds, custom-ratio digits, mixing-water consistency, beam formwork note (2026-10-14)

1. **False sanity warning on Column/Beam widths fixed** — `#concrete-width`
   `data-sane` lower bound 0.3 → 0.1 m, so normal 0.20–0.25 m columns/beams no
   longer trigger the amber "looks unusual" banner (the bound was slab-sized).
2. **Mixing water reconciled** — the "water excluded" disclaimers now clarify
   that admixtures are excluded and the mixing-water figure is an estimate
   only; concrete now bases water on cement actually batched (incl. wastage
   allowance, same as blocks/bricks mortar) instead of net cement; and the
   w/c factor follows the preset richness (C25–C30 1:1.5:3 → 0.50, C20 1:2:4 →
   0.55, C15 1:3:6 → 0.65, custom → 0.55) with the printed label interpolating
   the real factor. Mortar (blocks/bricks) keeps 0.60 L/kg.
3. **Beam formwork simplification now noted** — the visible scope note now
   states beam side shuttering is taken at full depth (conservative for
   monolithic slab–beam casts), for beam dimension calculations.
4. **Custom ratio accepts Arabic-Indic digits and decimal commas** — the
   ratio text is digit-normalized before parsing (`١:٢:٤`, `1:1,5:3` work).
5. **Dry-factor sane bound aligned with validation** — `data-sane` lower
   bound 0.5 → 1, matching the `>= 1` check in the calculator.
6. **Formwork price in Grand Total** — verified consistent with the cost-scope
   spec (total adds formwork only when its price is entered); no change.

Pinned in `tests/calculations.test.js` (v128 source block) and
`tests/full-ui-check.js` (v128 behavioural block; the D18 water-label pin
updated to the interpolated real factor).

## v127 — user report: cramped 481–640px inputs, sheet dismissal, reset prompt, guard text, tidier repo/tests (2026-10-14)

1. **3-column rows now stack up to 640px** — the stack-to-one-column breakpoint
   moved from 480px to 640px, so large phones / foldables / small tablets no
   longer squeeze inputs between their 40px steppers.
2. **Tap-outside-to-close on all bottom sheets** — export, summary (quote) and
   grand-total overlays now dismiss on a backdrop tap, matching the app menu,
   history and language sheets.
3. **Reset no longer prompts on untouched forms** — the dirty-check skips
   hidden fields and inputs auto-filled from saved Local Material Prices
   (`dataset.presetPrice`), which previously made every form look modified.
   Radio-mode changes (e.g. earthwork Backfill) now correctly count as edits.
4. **Viewer-guard translations completed** — the ku/ks/ar lines in
   `#viewer-guard-notice` now mention opening `material-estimator.html` as well
   as the Live Preview panel, like the English text.
5. **Root cleanup** — `material-icon-proposals.html` and
   `material-icons-final-preview.html` moved to `archive/` (preview icon paths
   repointed to `../icons/`); the production root only ships the app.
6. **Mobile-geometry coverage extended** — the Playwright test now taps Next
   into Step 2 (steel Beam/Column, custom masonry), opens the Summary / Export /
   Grand Total sheets and backdrop-taps them closed, and checks ar/ku RTL
   widths at 360px and 600px. The extended test caught two real sheet bugs,
   fixed in this release: the quote sheet sized to max-content and blew past
   narrow viewports (now `width:100%` + capped height + fixed-layout table),
   and the export sheet's close icon rendered at the 300x150 SVG default size
   (`.icon-btn` was used but never defined — now defined and sized).

Pinned in `tests/calculations.test.js` (v127 source block),
`tests/full-ui-check.js` (v127 behavioural block: backdrop dismissal ×3,
preset-price vs radio dirty-check) and the extended mobile-geometry suite.

## v126 — user bug report: empty Summary export, dead WhatsApp pill, reset syncs, PDF RTL (2026-10-14)

1. **Summary (priced) export from Project Grand Total no longer comes out
   blank** — the quote lines were only built when the Summary sheet was opened
   from a result card, so exporting Summary straight from the Grand Total
   produced an empty PDF/message. `ensureQuoteState()` now populates the quote
   state from the last calculation before any Summary export (PDF, WhatsApp,
   copy), and the Summary PDF resolves the tool itself when needed.
2. **WhatsApp pill for "This calculation" / Shopping list now opens WhatsApp**
   — it used to trigger the hidden share button (native share sheet or silent
   clipboard copy). It now builds the order text and opens
   `api.whatsapp.com/send?text=...`, like the Summary/Project scopes.
3. **Reset syncs three leftover states** — steel stirrup detail panels close
   with their (now unchecked) checkboxes; earthwork returns to Excavation mode
   (labels synced); the concrete grade note follows the ratio back to C20.
4. **Summary PDF RTL layout fixed** — columns mirror for ar/ku/ks (Item far
   right … Amount far left); the grand-total row no longer collides with
   "Cost not entered" (label at the right margin, value in the amount zone).
   Both PDF generators now word-wrap long item names/values so nothing bleeds
   into the next column.
5. **`data-lang-title` tooltips work** — `changeLanguage` now applies
   `[data-lang-title]` (e.g. the New Project button tooltip in all languages).
6. **Truck-load grammar** — exactly ≈1.0 loads now uses the singular wording
   ("1 standard 4 m³ truck load").
7. **0 cm mortar cost** — blocks/bricks with mortar thickness 0 no longer
   demand cement/sand prices before showing the cost total (zero-quantity
   materials need no prices).
8. **Accessible names** — `concrete-mix-basis`, `concrete-custom-ratio` and the
   block/brick custom-size inputs now carry translated `aria-label`s (new
   `mixBasisLabel` key ×4; dictionary is 503 keys).

Pinned in `tests/calculations.test.js` (v126 source block) and
`tests/full-ui-check.js` (v126 behavioural block: truck grammar, summary PDF
without opening the sheet, ensure-quote-state, WhatsApp pill URL, the three
reset syncs, 0 cm mortar cost, ar tooltip/aria labels and RTL PDF anchoring).

## v125 — Badini (ku) language audit: wrong-meaning words and Sorani leftovers fixed (2026-10-14)

The user's Badini audit found strings in the `ku` dictionary that meant the
wrong thing or were Sorani forms that do not belong in Badini. All fixes are
scoped to `ku` only — the Sorani (`ks`) dictionary is intentionally unchanged
(identical-looking Sorani strings were left alone), pinned by tests:

1. **Wrong-meaning words** — "positive" was written as سوپ (soup) in six
   error messages; it now reads پۆزەتیڤ (زێدەتر ژ سفرێ). "Ordered" was written
   with the mounted-vehicle word (سیارەکراو); the whole order family now uses
   داخوازکری / داخوازکرنێ. Suspended slab هەلبژێرتیی → هەلاویستی; wet volume
   قەبارێی بیس → قەبارێ تەڕ; dry volume شک → هشک; export-how چاڤیا شاندنێ →
   چەوانیا شاندنێ; contractor پێکهاتەگەر → بەلێندەر; cement bag size کەسا →
   کیسکێ چیمەنتویێ; preset button → بهایێن ئاسایی تژی بکە; intro copy updated
   to match (کلیک ل ؟ بکە, لیستا کڕینێ).
2. **Sorani demonstratives/plurals/suffixes purged from `ku`** — ئەم/ئەمە/ئەوەی/
   لێرەدا → ئەڤ/ئەڤە/ئەوا/ل ڤێرە; definite plurals (هەژمارکەرەکان, تێخستنەکان,
   درزەکان…) → Badini forms; -ەوە/-ەکە verb suffixes (سڕینەوە, کەمکردنەوە,
   پڕکرنەوە…) → ژێبرن/کێمکرن/پڕکرن/نویکرن/زڤڕین/ئەپێ; Sorani verbs
   (دەفرۆشن, دەگۆڕێت, ناتوانرێت, دروستکراوە لەلایەن, پڕ بکە) → Badini forms
   (دفروشن, دهێتە گوهۆڕین, نەشێت…بهێتە کرن, هاتیە دروستکرن ژلایێ, تژی بکە).
3. **Sorani vocabulary** — هەموو→هەمی, بەپێی/ب پێی→لدیڤ, سەرەوە→سەری,
   دەرەوە/ناڤەوە→دەرڤە/ناڤدا, تەواوی→تەواوێ, داگرتنی→داگرتنا, ناوی→ناڤێ,
   واژووی→ئیمزایا, کۆی گشتی→کۆیا گشتی, دانشتنێ→روونشتنێ, یێک→ئێک.
4. **Grammar/consistency** — ل سەرا ئاخێ → ل سەر ئاخێ; masc. izafe fixes
   (پرۆژێ→پرۆژەیێ, بەردا→بەردێ, دراڤا→دراڤێ, بلندییا ستوین→ستوینێ,
   جورێ ئەندامێ→ئەندامی); قطر→تیرەی; مۆرتار→خەلتە; فالە→بەتاڵ;
   هەژمارکەرێ خشت→خشتان; چیمەنت→چیمەنتۆ; کۆپی هاتە کرن→هاتە کۆپیکرن.
5. **Duplicate key removed** — the `ku` block defined `saveBtn` twice
   (پاشکەفتکە, then پاشکەفت); the first definition is gone.
6. The viewer-guard Badini line now reads نە ئەڤ فایلە.

Regression-pinned in `tests/calculations.test.js` (v125 block: corrected
wordings present, banned Sorani tokens absent from `ku`, single ku saveBtn,
and the Sorani dict verified unchanged).

## v124 — misleading-estimate guards, prominent limitations, tidy tests (2026-10-14)

The user's audit found edge cases where the app could produce a plausible-
looking but wrong order. All are fixed and regression-pinned:

1. **Lap-splice totals now scale with identical members** — the headline
   "Total number of splices" and "Total lap length added" were computed for
   ONE member even when the member quantity was > 1 (the weights and order
   lengths already scaled). Both totals now multiply by the member quantity
   (formula-audit S7b: 2 members -> 18 splices, 10.80 m, 412.56 kg).
2. **Oversized concrete cover is rejected** — in footing/slab SPACING mode
   the code never checked that cover left a positive bar run, so cover wider
   than half the element produced zero/negative bar lengths. Both grid modes
   and the beam/column main bars now require a positive run after deducting
   cover from both faces (and reject negative cover). Regression: S7c +
   full-ui D6.
3. **Masonry openings must fit inside the wall** — previously only the total
   opening VOLUME was checked, so a window wider (or taller) than the wall
   passed whenever its area happened to be smaller. In dimensions mode each
   window/door must now fit within the wall's length × height; the
   `errOpeningExceeds` text (all four languages) says so. Direct-m³ mode
   keeps the volume check (wall dimensions are unknown there).
4. **Engineering limitations are prominent** — a visible amber
   `.limit-warning` now sits beside the concrete mix selector AND on the
   concrete result (trailAssumption was previously folded inside
   Calculation details): the C20/C25–C30 labels are nominal loose-volume
   ratios and do not certify strength. The steel tool likewise shows
   `trailSteelNote` beside the element selector and on its result, reworded
   in all four languages to state plainly: quantity estimate only — not
   structural design or a code-compliance check.
5. **Test workflow tidied** — `tests/mobile-geometry.playwright.cjs` is
   restored: a real-Chromium check at 320/360/375/390/428/600 px asserting
   no sideways overflow and every visible control inside the viewport on
   home + all five tools (skips cleanly when no Playwright browser is
   installed). `npm run test:all` now also runs `test:ui` and
   `test:mobile-geometry`.
6. **Dev dependencies updated** — `npm update` within the existing ranges
   (tailwindcss 3.4.19, terser 5.51.4, patched transitive parse5/undici/
   postcss-selector-parser). `npm audit` now reports **0 vulnerabilities**
   (was 2 moderate + 2 high, all dev-only).
sw `material-estimator-v124` + manifest `?v=124`.

## v123 — six fixes from the user's polish report (2026-10-14)

1. **Numeric inputs wrapped twice** — since v76 numeric fields are `type="text"
   inputmode="decimal"`, so the v63 clear-button loop also wrapped them in
   `.input-clear-wrap` (inside their existing `.num-field`), which broke the
   `.num-field > .pro-input` flex rule and squeezed three buttons (✕ − +) into
   narrow 320–360 px screens. Numeric fields are now excluded from the clear
   wrap (they keep their −/+ steppers); plain text fields keep their clear ✕
   exactly as before. Belt-and-suspenders: `.num-field > .input-clear-wrap`
   also gained `flex: 1 1 auto; min-width: 0;` so the layout can never break
   again even if a wrap lands there.
2. **Concrete dimension labels survive language switches** — selecting Column or
   Beam relabels the inputs (Column height/width/depth, Beam span/width/depth),
   but switching language reset them to Length / Width / Thickness. The
   `app:lang` listener now re-runs the concrete label update after the static
   translator (it runs after the relabel, so Column/Beam labels survive the
   switch, in the new language).
3. **numberOfElements copy** — the Concrete quantity label said "(ستوین/جسر)" /
   "(ستوون/جسر)" / "(أعمدة/جسور)" (columns/beams) even when Slab or Foundation
   was selected. It now mirrors Earthwork's "same size" wording: "(هەمان قەبارە)"
   (ku + ks, distinct full strings) and "(نفس المقاس)" (ar). English "Number of
   Elements" unchanged.
4. **Steel cover hint** — `hintCover` said "40 mm is common" while the element
   defaults are 50 mm (footing), 20 mm (slab), 25 mm (beam/column). It now reads
   "20–50 mm is common depending on the element" — translated in all four
   languages (English default text in index.html updated too).
5. **One-file build cleanup** — `material-estimator.html` no longer carries the
   `#viewer-guard-notice` block and its detector script (~2.5 KB of unused
   markup): the guard protects `index.html` in viewers that block the EXTERNAL
   stylesheet, but the onefile inlines its CSS, so the detector could never
   fire there. `index.html` keeps the full guard; the onefile boots identically.
6. **README Quick Start** — removed the stale `npm run embed:css` and
   `assets/app.css` mentions (both gone since v63); the docs now point at
   `new-style.css` + `npm run build:css`.
sw `material-estimator-v123` + manifest `?v=123`.

## v122 — three improvements from the user's review (2026-12-24)

1. **Openings deduction in Direct m³ mode (blocks/bricks)** — previously the
   opening area was always multiplied by the selected unit width (one leaf),
   so a double-leaf wall (e.g. 40 cm of 20 cm blocks) deducted only half the
   real opening volume. The Manage Openings panel now has an OPTIONAL "Wall
   thickness for openings (m)" input in direct-m³ mode (hidden in dimensions
   mode, where the typed wall width is already the true thickness). Empty =
   one unit width — exactly the old behaviour, unchanged by default. The
   input's placeholder shows the current unit width, the live openings
   summary now states the thickness used ("Total Opening Volume: 0.400 m³
   (× 0.40 m)"), and the result's deduction line appends it too ("… × wall
   thickness (0.40 m)"). Labels translated in all four languages
   (openingsThicknessLabel / openingsThicknessHint in blockExtraLabels,
   Badini ≠ Sorani, ks clean).
2. **Wizard Reset** — clicking Reset restored all fields but left the user on
   Step 2; the reset handler now sends the tool's wizard back to Step 1 via
   the new window.__wizardGoTo bridge (works for the per-tool Reset buttons
   and the mobile action-bar reset, which both go through the same handler).
3. **Mobile Calculate vs. Next button** — on mobile Step 1 the wizard's Next
   button and the fixed bottom Calculate bar competed. The bar is now hidden
   while the active tool's wizard is not on its final step
   (`body.wiz-not-final .mobile-actions { display: none !important }`,
   synced from every wizard render, tab switch and language refresh) and
   returns on the final step — an accidental tap can never calculate
   prematurely. The in-card Calculate buttons and the wizard's own "Review &
   calculate" are unaffected.
sw `material-estimator-v122` + manifest `?v=122`; 496 UI pins green +
formula/guard/deep audits green.

## v121 — nine bug fixes from the user's detailed audit report (2026-12-24)

The user sent a nine-point bug report; every point is fixed and pinned:

1. **Steel live SVG diagram** (steel-spec-preview, footing/slab): length and
   width are typed in METRES but the diagram divided them by the MILLIMETRE
   spacing (3 / 150 → 0 → clamped to 1), so the grid collapsed to one
   vertical + one horizontal line as soon as real numbers were typed. It now
   converts m → mm first and counts bars exactly like the real calculation
   (`ceil(L*1000 / spacing) + 1`). Number-of-Bars mode now reads number-len /
   number-wid instead of the hidden spacing fields (labels show `8-Ø12`).
2. **Wall thinner than the selected block/brick** (Dimensions mode, both
   calculators): the leaf count used to clamp to 1, the unit volume exceeded
   the wall volume, mortar went negative and the misleading "fill in all
   required fields" error appeared for valid numbers. New translated errors
   (errWallNarrowerBlock / errWallNarrowerBrick × 4 languages): "Wall width
   is narrower than the selected block/brick width — choose a thinner unit
   or a thicker wall."
3. **Loading from History while on Home** trapped the user (calculator under
   the home tiles, no back bar/nav/Calculate): the Load handler now calls
   `window.openTool(item.type)` which clears view-home and hides #home-screen.
4. **PDF export**: the non-Latin text canvas was 2× but the context was never
   scaled, so Arabic/Kurdish lines printed at roughly HALF size — now
   `ctx2.scale(2, 2)` (verified in real Chrome: every draw has scaleX=2 and
   fills the canvas). RTL grand-total PDF rows: labels right-aligned at
   x=357 with values left-aligned at x=287 could collide — RTL rows now keep
   the label right-aligned at the margin and the value right-aligned a
   MEASURED 18 pt gap to its left (verified: exact 18 pt gap in a real PDF).
5. **Steel wizard Step 2 opened blank** when Next was tapped with no element
   selected — the wizard now blocks the advance, shows the existing "Please
   select an element first." error and focuses the selector.
6. **Project Settings prices**: the leftover #price-brc field (BRC mesh,
   element deleted in v114, field unmapped — typing there did nothing) is
   removed; USD ↔ IQD conversion now also converts the VISIBLE #price-*
   fields and their saved estimatorPrices store (previously only hidden
   calculator inputs + quote prices were converted, so a reset/reload pulled
   old-scale rates).
7. **Combined Purchase Order**: "Excavation (swell)" / "Backfill (compaction)"
   / "Steel by diameter" sub-headings are now `h4 text-sm` — one level below
   the `h3` tool sections and "Grand total". Block/brick piece counts, truck
   loads and bar counts now go through formatQty() in the order HTML, order
   PDF and order WhatsApp text (2,965 instead of 2965).
8. **Translations & accessibility**: Arabic brickWidth said "الارتفاع (مم)"
   (Height) — now "العرض (مم)" (Width); typos fixed (الفائب→السائب،
   والالشدة→والشدة، المعكب→المكعب، للتخلیط→للتخليط، Sorani کاتێئاو→کاتێ ئاو);
   #history-modal no longer carries a second role="dialog" on the inner card;
   dimension placeholders (L/W/H/T-D) are translatable via data-lang-
   placeholder (en L/W/H/T-D, ku+ks د/پ/ب/ئ-ت in the SHARED set — single
   letters identical in both dialects by nature, ar ط/ع/ا/س-ق).
Dict 502 keys; sw `material-estimator-v121` + manifest `?v=121`; 484 UI pins
green + formula/guard/deep audits green. Two old pins (steel wizard walk in
full-ui-check + audit-deep) were updated with the stated reason above: the
user's bug report overrides them.

## v120 — the user's own Instagram handle is now the default contact (2026-12-24)

The user supplied their handle in chat — `@rezan_salih_enginner` (exact
spelling, including 'enginner') — and directed it into the app. The contact
field now opens PREFILLED with `@rezan_salih_enginner` on first open (HTML
value + `CONTACT_DEFAULT`), and every shared document carries
`Instagram: @rezan_salih_enginner` from the very first use. Still fully
self-serve: the field stays editable; CLEARING it stores an empty string
which is RESPECTED (footer hides and stays hidden after reload) — only a
never-set key (null) falls back to the default. This is the user's explicit
direction and overrides the v119 "opens with an EMPTY field" pins for this
one identity field (v112 opens-empty still governs every calculator field);
the UI pins were updated with that stated reason and now also pin the
cleared-is-respected behaviour. sw `material-estimator-v120` + manifest
`?v=120`. 465 UI pins green.

## v119 — contact: your Instagram name on every shared document (2026-12-24)

User-approved (proposal picture shown and approved before any change,
"Yes — build it like the picture ✅"): the estimator now carries a contact
identity. The user types their Instagram name ONCE in the ☰ menu → new
CONTACT section (label + input + Open button + hint). The name is saved on
the phone (`estimatorContactInstagram` via the safe storage wrapper) and is
printed as a centered `Instagram: @name` line at the bottom of EVERY shared
document: the Summary document (incl. #quote-contact-footer under the
signature lines), the combined purchase order (#grandtotal-content, incl.
the empty-order notice), the order/quote WhatsApp texts, the list-share
text, the Summary PDF and the project-total PDF (centered line above the
bottom margin), and the generated-by print footer (result-card PDF + quote
print). CSV export is deliberately NOT given the line (data file, not a
client document). The app opens with an EMPTY field (v112 opens-empty):
while unset, no footer appears anywhere — zero visual change for users who
never set it. Handle normalisation strips a pasted instagram.com URL,
query, trailing slash and leading @ (so `https://www.instagram.com/X/?hl=en`
→ `@X`); the Open button opens `https://www.instagram.com/<handle>/` in a
new tab with noopener. All labels/placeholders/hints translated in all four
languages (4 new dict keys × 4, Badini ≠ Sorani genuinely distinct, ks
clean of banned roots, ku placeholder in Kurdish script @ناڤێ_تە — the deep
audit caught a Latin-word draft). Light + dark both verified in real Chrome
412×915: the menu sheet follows the body.theme-dark design tokens; the
DOCUMENT sheets (.quote-sheet) stay always-white by design (v114), so the
document contact line keeps explicit dark text in BOTH themes and is never
lightened — a pin enforces exactly that. 464 UI pins green, formula/guard/
deep audits green, sw `material-estimator-v119` + manifest `?v=119`.

## v118 — openings in direct m³ mode + per-material purchase order (2026-12-24)

User request (from three WhatsApp screenshots): "when I tick on the advanced/
direct m the opening manage disappear — fix that" and "when I have order on
bricks material, write bricks then tell me what I buy it, then for another
material, to see what I order for every material."

**1. Manage Openings now stays in Advanced / Direct m³ mode** (blocks AND
bricks). Root cause: ticking "Advanced (direct m³)" hid the whole dimensions
card, and the openings section lived INSIDE it. Fix:

- The openings section moved out of the dims cards into its own card
  (`#block-openings-card` / `#brick-openings-card`) right under the direct
  volume input — visible and usable in BOTH modes (ids unchanged)
- Direct-m³ calculations now DEDUCT openings too (they used to ignore them):
  opening volume = (windows + doors area) × wall thickness, where thickness =
  the selected block/brick unit width (custom width honoured) — the same
  one-layer assumption the dimension mode uses. Guard: openings larger than
  the wall are rejected with a clear error. Result card shows the deduction
  row ("Total Opening Volume Deducted 0.300 m³: 1 window(s) 1 × 1.5 m + …")
- Live summary works in both modes; the wizard keeps openings in step 1

**2. Combined purchase order is now grouped PER MATERIAL** (HTML dialog,
WhatsApp text, PDF, print). When the session has orders from more than one
tool, the order shows one section per material — e.g. "Bricks: Cement Bags
17 bags, Sand 1.73 m³, Bricks Required 2965 pcs" then "Earth Work: …" — and a
final "Grand total" section combining everything. A single-material session
keeps its single labelled section; an empty session keeps the flat layout.

**3. Bug fix found while verifying the request (pre-existing since the icon
sprite was introduced):** tapping "Deduct Openings" threw
"Cannot read properties of null (reading 'setAttribute')" in the console and
the chevron never flipped. The inline icon sprite replaces every
`<i data-lucide>` with an `<svg>` on DOMContentLoaded — BEFORE the toggle
handler captured its icon reference — so the captured value was null. The
panel still opened (the class toggle ran first) but the error fired every tap.
The toggle now re-queries the live icon on each tap and flips the glyph
through the sprite `<use href>`.

**Test-infrastructure fix (no app change):** the v117 data-URI embedding made
every jsdom boot ~3× heavier and `npm run test:ui` began aborting with V8
"AllocateInYoungGeneration" on this 2 GB box (kernel OOM-kill observed).
full-ui-check.js now (a) shrinks giant base64 payloads to 1×1 placeholders in
the fetched page/css (the `data:image/png;base64,` prefix — what every v117
pin asserts — is preserved), (b) clears the 30 s boot-timeout timer once a
boot settles (a pending timer kept each closed window strongly referenced for
30 s), (c) waits a tick and GCs twice after each close, and (d) runs via
`node --max-semi-space-size=64 --max-old-space-size=1536`. All v118 pins ride
ONE shared boot instead of three.

Verified: blocks 10 m³ − (1×1×1.5×unit) = 9.70 m³ with deduction row; bricks
10 m³ − (1×2×0.115) = 9.77 m³; order shows Bricks + Earth Work + Grand total
sections; openings toggle zero page errors + chevron flips; onefile
(download-and-open path) verified in real Chrome; test:ui 454/454.
sw cache → material-estimator-v118; manifest icons ?v=118.

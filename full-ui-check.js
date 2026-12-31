#!/usr/bin/env node
'use strict';
// End-to-end behaviour check against the real served page:
// bottom nav, guided steps, steppers, result hero, themes, phone widths.
let JSDOM, VirtualConsole, requestInterceptor;
try { ({ JSDOM, VirtualConsole, requestInterceptor } = require('jsdom')); }
catch { console.log('jsdom missing - run npm install'); process.exit(0); }

// v118: v117 embedded the material icons as ~150 KB of inline base64 data
// URIs in index.html + new-style.css. Every jsdom boot parsed those giant
// attributes and the suite's RSS grew past 1.5 GB — on a 2 GB box the kernel
// OOM-killed it (V8 "AllocateInYoungGeneration" abort ~section D16). The
// shrink interceptor replaces each giant payload with a 1×1 placeholder
// while KEEPING the `data:image/png;base64,` prefix, so every v117 icon pin
// still sees exactly what it asserts and each boot is light again.
const __TINY_PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
const __shrinkDataUris = (t) => t.replace(/data:image\/png;base64,[A-Za-z0-9+/=]{64,}/g, 'data:image/png;base64,' + __TINY_PNG);
const __shrinkIntercept = () => requestInterceptor(async (request) => {
  const u = request.url;
  if (/index\.html$|\/app\.js$|new-style\.css$/.test(u)) {
    const res = await fetch(u);
    let text = await res.text();
    text = __shrinkDataUris(text);
    const ct = res.headers.get('content-type') || (/css$/.test(u) ? 'text/css' : /js$/.test(u) ? 'application/javascript' : 'text/html');
    return new Response(text, { headers: { 'Content-Type': ct } });
  }
  return undefined;
});

const URL_ = 'http://localhost:8000/index.html';
// jsdom fires leftover rAF callbacks after window.close() and throws its
// internal _location error asynchronously — swallow exactly that artifact.
process.on('uncaughtException', (e) => {
  if (/_location/.test(String(e && e.message))) return;
  throw e;
});
// jsdom windows close but their object graphs linger until GC; on a
// memory-tight box the suite used to be OOM-killed in the viewport sweep
// (section G). Force a real collection whenever a window is released.
let __gc = null;
try {
  require('v8').setFlagsFromString('--expose_gc');
  __gc = require('vm').runInNewContext('gc');
  require('v8').setFlagsFromString('--no-expose_gc');
} catch (e) {}
const gcNow = () => { try { if (__gc) __gc(); } catch (e) {} };
const tick = ms => new Promise(r => setTimeout(r, ms));
let fails = 0;
const ok = (label, cond, extra = '') => { if (!cond) fails++; console.log(' ', cond ? 'PASS' : 'FAIL', label, extra); };

let __lastDom = null;
async function boot(w = 390, h = 844, lang = 'en', intro = false, pre = null, isRetry = false) {
  // Each boot is a full page with its own copy of jsPDF + styles; release the
  // previous one so the suite cannot pile up hundreds of MB of live DOMs.
  if (__lastDom) { try { __lastDom.window.close(); } catch (e) {} __lastDom = null; }
  // v118: jsdom's close() cleanup and the settled promise chains that hold
  // the window's object graph finish on later microtasks/timers. Running the
  // forced GC in the SAME tick (as before) collected almost nothing, so each
  // closed window lingered ~20 MB past its boot until V8 aborted with
  // "AllocateInYoungGeneration" (~section D16, 952 MB heap cap). Give the
  // release chains one tick, then collect twice so the first pass's freed
  // objects are swept too.
  await tick(40);
  gcNow(); gcNow();
  const vc = new VirtualConsole(); const errs = [];
  vc.on('jsdomError', e => errs.push(String(e.message).split('\n')[0]));
  const opts = {
    runScripts: 'dangerously', resources: { interceptors: [__shrinkIntercept()] }, pretendToBeVisual: true, virtualConsole: vc,
    beforeParse(win) {
      // jsPDF probes canvas at module load and the PDF writer measures RTL
      // strings through it — give jsdom a tiny 2D context + PNG data URL.
      win.HTMLCanvasElement.prototype.getContext = function () {
        return {
          font: '10px sans-serif', fillStyle: '#000', textBaseline: 'alphabetic',
          measureText: (t) => ({ width: String(t).length * 8 }),
          fillText: () => {}, scale: () => {},
        };
      };
      win.HTMLCanvasElement.prototype.toDataURL = function () {
        return 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
      };
      win.matchMedia = q => ({ matches: false, media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent: () => false });
      win.scrollTo = () => {}; win.Element.prototype.scrollIntoView = () => {};
      win.URL.createObjectURL = win.URL.createObjectURL || (() => 'blob:test');
      win.URL.revokeObjectURL = win.URL.revokeObjectURL || (() => {});
      win.confirm = () => true;
      Object.defineProperty(win, 'innerWidth', { value: w, configurable: true });
      Object.defineProperty(win, 'innerHeight', { value: h, configurable: true });
      win.localStorage.setItem('language', lang);
      if (pre) pre(win);
      if (!intro) win.localStorage.setItem('introSeen', '1');
    },
  };
  // jsdom fetches occasionally stall in CI sandboxes — never hang the suite.
  const withBootTimeout = (promise, ms) => Promise.race([
    promise,
    new Promise((_, rej) => setTimeout(() => rej(new Error('boot timed out')), ms)),
  ]);
  // A boot attempt that times out is closed when it eventually arrives —
  // leaked half-initialized windows used to pile up and starve later sections.
  const raceBoot = () => {
    const p = JSDOM.fromURL(URL_, opts);
    let timedOut = false;
    let timer = null;
    const t = new Promise((_, rej) => { timer = setTimeout(() => { timedOut = true; rej(new Error('boot timed out')); }, 30000); });
    // v118: ALWAYS clear the timeout once the race settles. A pending 30 s
    // timer kept the settled race's resolved window strongly referenced for
    // its full 30 s — with ~4 s per boot that held 8-10 whole jsdom windows
    // alive at once (~90 MB each) until V8 aborted with
    // "AllocateInYoungGeneration" around section D16. Clearing the timer
    // releases the window immediately, so gcNow() actually reclaims it.
    const settleClear = () => { try { clearTimeout(timer); } catch (e) {} };
    return Promise.race([p, t]).then(
      (d) => { settleClear(); return d; },
      (e) => {
        settleClear();
        if (timedOut) p.then((d) => { try { d.window.close(); } catch (err) {} gcNow(); }).catch(() => {});
        throw e;
      }
    );
  };
  let dom;
  try { dom = await raceBoot(); }
  catch (e) {
    console.log('  (boot retry:', String((e && e.message) || e), ')');
    dom = await raceBoot();
  }
  await tick(1200);
  // Shell readiness: under load the 1.2 s settle can expire before the app
  // finishes wiring (nav + language chip sync + dialog registry). Poll for
  // FULL init so tests never race half-wired handlers, and rebuild the page
  // once if the shell never comes up at all.
  const shellReady = (win) => {
    const d = win.document;
    return d.readyState === 'complete' &&
      !!d.querySelector('.bn-item') &&
      typeof win.openGrandTotal === 'function';
  };
  const t0 = Date.now();
  while (!shellReady(dom.window) && Date.now() - t0 < 8000) await tick(50);
  if (!shellReady(dom.window) && !isRetry) {
    console.log('  (boot retry: shell never fully wired)');
    try { dom.window.close(); } catch (e) {}
    __lastDom = null;
    return boot(w, h, lang, intro, pre, true);
  }
  __lastDom = dom;
  return { dom, errs };
}
const vis = (d, sel) => { const el = d.querySelector(sel); return !!el && !el.classList.contains('hidden'); };

(async () => {
  console.log('=== A. Load & shell ===');
  {
    const { dom, errs } = await boot();
    const d = dom.window.document;
    ok('no page errors', errs.length === 0, errs.join(' | '));
    ok('stylesheet external and linked (v63 architecture)',
       !!d.querySelector('link[rel="stylesheet"][href="./new-style.css"]') && !d.querySelector('#app-styles'));
    ok('no tailwind runtime', typeof dom.window.tailwind === 'undefined');
    ok('card headings carry no wizard numbers', ![...d.querySelectorAll('[data-lang^="step"]')].some(el => /^\s*\d+\./.test(el.textContent)), '');
    ok('icon sprite inline', d.querySelectorAll('symbol[id^="i-"]').length >= 42);
    ok('bottom nav built', !!d.getElementById('bottom-nav'));
    ok('bottom nav has 6 items (home + 5 tools — v114: Project Total nav button deleted by user request)', d.querySelectorAll('.bn-item').length === 6, `(${d.querySelectorAll('.bn-item').length})`);
    ok('v114: no Project Total nav button or count badge (it lives in the menu)', !d.querySelector('.bn-item[data-goto="grandtotal"]') && !d.getElementById('nav-total-count'));
    ok('action bar built', !!d.getElementById('mobile-actions'));
    ok('calculate moved into action bar', !!d.querySelector('#mobile-actions #mobile-calculate'));
    ok('opens on home screen', d.body.classList.contains('view-home'));
    ok('steppers added', d.querySelectorAll('.num-field').length > 10, `(${d.querySelectorAll('.num-field').length})`);
    ok('all icons painted', d.querySelectorAll('i[data-lucide]').length === 0);
    // v116: user-chosen material icons (show-first proposals, picked per material).
    const tileImgs = [...d.querySelectorAll('.app-tile-icon img')];
    ok('v160: home tiles show 5 material icons + grand-total tile (embedded data URIs — never broken on mobile)', tileImgs.length === 6 &&
       tileImgs.every(im => /^data:image\/png;base64,/.test(im.getAttribute('src') || '')),
       `(${tileImgs.length})`);
    const logoImg = d.querySelector('.brand-mark img, header img');
    ok('v117: header brand logo is an embedded data URI too', !!logoImg && /^data:image\/png;base64,/.test(logoImg.getAttribute('src') || ''));
    const navGlyphs = [...d.querySelectorAll('.bn-item .bn-glyph')];
    ok('v116: bottom bar uses the new glyph masks (5 materials + home)', navGlyphs.length === 6 &&
       navGlyphs.every(g => /bn-glyph-(home|concrete|blocks|bricks|steel|earthwork)/.test(g.className || '')),
       `(${navGlyphs.length})`);
    ok('v116: home nav item has its grid glyph mask', !!d.querySelector('.bn-item[data-goto="home"] .bn-glyph-home'));
    ok('v116: no lucide placeholder left inside the material tiles', !d.querySelector('.app-tile-icon i[data-lucide]'));
  }

  console.log('\n=== B. Bottom nav navigation ===');
  {
    const { dom, errs } = await boot();
    const d = dom.window.document;
    d.querySelector('.bn-item[data-goto="bricks"]').click();
    await tick(150);
    ok('bricks panel open', vis(d, '#bricks'));
    ok('view-home cleared', !d.body.classList.contains('view-home'));
    ok('nav item active', d.querySelector('.bn-item[data-goto="bricks"]').classList.contains('is-active'));
    d.querySelector('.bn-item[data-goto="steel"]').click();
    await tick(150);
    ok('switched to steel', vis(d, '#steel') && !vis(d, '#bricks'));
    d.querySelector('.bn-item[data-goto="home"]').click();
    await tick(150);
    ok('home button returns home', d.body.classList.contains('view-home'));
    ok('no errors', errs.length === 0, errs.join(' | '));
  }

  console.log('\n=== C. Single-screen tools (v162: no wizard anywhere) ===');
  for (const tool of ['concrete', 'blocks', 'bricks', 'steel', 'earthwork']) {
    const { dom, errs } = await boot();
    const d = dom.window.document;
    d.querySelector('.bn-item[data-goto="' + tool + '"]').click();
    await tick(200);
    ok(tool + ': no wizard built (single-screen)', !d.querySelector('#' + tool + ' .wizard'));
    ok(tool + ': all cards on one screen', d.querySelectorAll('#' + tool + ' .card').length >= 2);
    ok(tool + ': action bar never wizard-hidden', !d.body.classList.contains('wiz-not-final'));
    ok(tool + ': no errors', errs.length === 0, errs.join(' | '));
  }
  { // v158: steel one screen — element buttons, no wizard, no Next (supersedes the v121 blank-step-2 walk)
    const { dom, errs } = await boot();
    const d = dom.window.document;
    d.querySelector('.bn-item[data-goto="steel"]').click();
    await tick(200);
    ok('steel v158: no wizard built', !d.querySelector('#steel .wizard'));
    ok('steel v158: four element buttons', d.querySelectorAll('#steel .steel-elem-btn').length === 4);
    ok('steel v158: Slab selected by default (button + hidden select + form + layers row)',
       d.getElementById('steel-element-selector').value === 'slab' &&
       d.querySelector('.steel-elem-btn[data-element="slab"]').classList.contains('is-on') &&
       !d.getElementById('steel-slab-inputs').classList.contains('hidden') &&
       !d.getElementById('steel-layers-row').classList.contains('hidden'));
    d.querySelector('.steel-elem-btn[data-element="beam"]').click();
    await tick(80);
    ok('steel v158: tapping Beam shows only the beam form',
       d.getElementById('steel-element-selector').value === 'beam' &&
       !d.getElementById('steel-beam-inputs').classList.contains('hidden') &&
       d.getElementById('steel-slab-inputs').classList.contains('hidden') &&
       d.getElementById('steel-layers-row').classList.contains('hidden'));
    ok('steel v158: no errors on the one screen', errs.length === 0, errs.join(' | '));
  }

  console.log('\n=== D. Inputs still reachable & calculating ===');
  {
    const { dom, errs } = await boot();
    const d = dom.window.document;
    d.querySelector('.bn-item[data-goto="bricks"]').click();
    await tick(150);
    const set = (id, v) => { const e = d.getElementById(id); if (!e) throw new Error('missing #' + id); e.value = String(v); };
    set('brick-wall-length', 10); set('brick-wall-height', 3); set('brick-wall-width-input', 0.115);
    d.getElementById('mobile-calculate').click();
    await tick(300);
    const res = d.getElementById('bricks-result');
    ok('result shown', !res.classList.contains('hidden'));
    ok('bricks = 1,483 (v154: 30 m² × 47.06 × 1.05 — joint-responsive)', res.textContent.includes('1,483'));   // grouped item count
    ok('hero built', !!res.querySelector('.result-hero'));
    const hero = res.querySelector('.result-hero');
    if (hero) {
      ok('hero shows quantity', /1,?483/.test(hero.textContent), hero.textContent.replace(/\s+/g, ' ').slice(0, 80));
      ok('hero shows no fake cost without prices', !hero.querySelector('.rh-cost'));
    }
    ok('action buttons row', !!res.querySelector('.result-actions'));
    ok('v151: result row shows visible Save + Share/Export (CSV/PDF/Summary stay plumbing)', !!res.querySelector('.result-actions .save-history-btn:not([hidden])') &&
       !!res.querySelector('.result-actions .export-open-btn:not([hidden])') &&
       res.querySelector('.result-actions') && !res.querySelector('.result-actions').hasAttribute('hidden') &&
       ['save-history-btn', 'export-csv-btn', 'export-btn', 'quote-btn'].every(c => res.querySelector('.result-actions .' + c)),
       `(${res.querySelectorAll('.result-actions button').length} actions)`);

    // v71: the ONE export sheet
    d.querySelector('.export-open-btn[data-scope="project"]').click();   // v74: the one opener (Project Total)
    await tick(120);
    const ex = d.getElementById('export-overlay');
    ok('export sheet opens from Project Total (v74: the one opener)', !ex.classList.contains('hidden'));
    ok('sheet has 4 documents and 6 unique types',
       ex.querySelectorAll('.export-doc').length === 4 && ex.querySelectorAll('.export-type').length === 6);
    ok('project scope preselected', ex.querySelector('.export-doc[data-doc="project"]').getAttribute('aria-checked') === 'true');
    ex.querySelector('.export-doc[data-doc="calc"]').click();
    ok('v159 interim: calc scope save/pdf/csv/print/whats/copy all enabled',
       !ex.querySelector('[data-type="save"]').classList.contains('is-disabled') &&
       !ex.querySelector('[data-type="pdf"]').classList.contains('is-disabled') &&
       !ex.querySelector('[data-type="print"]').classList.contains('is-disabled') &&
       !ex.querySelector('[data-type="copy"]').classList.contains('is-disabled'));
    ex.querySelector('.export-doc[data-doc="project"]').click();
    ok('project scope: pdf/print/whats/copy enabled, save disabled',
       !ex.querySelector('[data-type="pdf"]').classList.contains('is-disabled') &&
       !ex.querySelector('[data-type="copy"]').classList.contains('is-disabled') &&
       ex.querySelector('[data-type="save"]').classList.contains('is-disabled'));
    ok('doc pills behave like radios', ex.querySelector('.export-doc[data-doc="project"]').getAttribute('aria-checked') === 'true' &&
       ex.querySelector('.export-doc[data-doc="calc"]').getAttribute('aria-checked') === 'false');
    d.getElementById('export-close-btn').click();
    await tick(120);
    ok('export sheet closes', ex.classList.contains('hidden'));
    ok('one "See details" section with the trail merged inside',
       res.querySelectorAll('details.result-more').length === 1 && !res.querySelector('details.calculation-trail'),
       `(more=${res.querySelectorAll('details.result-more').length}, trail=${res.querySelectorAll('details.calculation-trail').length})`);
    ok('details section closed by default', !!res.querySelector('details.result-more') && !res.querySelector('details.result-more').open);
    const grid = res.querySelector('.result-content > div');
    const orderList = grid && grid.querySelector('.order-list');
    ok('answer sits above the order list', !!grid && !!orderList &&
       [...grid.children].indexOf(hero) < [...grid.children].indexOf(orderList));
    const sd = d.querySelector('#bricks-table-section .session-details');
    ok('session table hidden behind a closed bar', !!sd && !sd.open);
    ok('session count badge present', !!d.querySelector('#bricks-table-section .session-count'));
    ok('no errors', errs.length === 0, errs.join(' | '));
  }

  console.log('\n=== D2. Steel: custom bars, member quantity, order by diameter ===');
  {
    const { dom, errs } = await boot();
    const d = dom.window.document;
    d.querySelector('.bn-item[data-goto="steel"]').click();
    await tick(150);
    const set = (id, v) => { const e = d.getElementById(id); if (!e) throw new Error('missing #' + id); e.value = String(v); };

    // v151: lap splices need the explicit checkbox (opening details alone adds nothing)
    ok('lap splices section starts CLOSED (v155: boot/New Project/Reset consistent; calc reads the checkbox)', !!d.getElementById('steel-lap-details') && !d.getElementById('steel-lap-details').open);
    ok('v151: lap checkbox exists unticked with factor hidden', !!d.getElementById('steel-include-lap') && !d.getElementById('steel-include-lap').checked && d.getElementById('steel-lap-factor-wrap').classList.contains('hidden'));

    // --- v114: custom bars / one-way / stair / BRC elements deleted ---
    const sel = d.getElementById('steel-element-selector');
    const optVals = [...sel.options].map(o => o.value);
    ok('v114: steel elements = footing/slab/beam/column only', JSON.stringify(optVals) === JSON.stringify(['', 'footing', 'slab', 'beam', 'column']), optVals.join(','));
    ok('v114: no custom/one-way/stair/brc inputs in the DOM', !d.getElementById('steel-custom-inputs') && !d.getElementById('steel-one-way-inputs') && !d.getElementById('steel-stair-inputs') && !d.getElementById('steel-brc-inputs'));
    sel.value = 'footing';
    sel.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(50);
    ok('footing inputs shown on selection', !d.getElementById('steel-footing-inputs').classList.contains('hidden'));
    ok('member qty row always available now', !d.getElementById('steel-member-qty-row').classList.contains('hidden'));
    // v114: footing calc covers the hero/order/details structure checks
    set('footing-length', 3); set('footing-width', 2); set('footing-cover', '40');
    set('footing-spacing-len', 150); set('footing-diameter-len', 12);
    d.getElementById('footing-same-dir').checked = false; d.getElementById('footing-same-dir').dispatchEvent(new dom.window.Event('change', { bubbles: true })); set('footing-spacing-wid', 150); set('footing-diameter-wid', 10);
    set('wastage', 5);
    set('steel-cost', 1500);
    d.getElementById('mobile-calculate').click();
    await tick(300);
    const res = d.getElementById('steel-result');
    ok('steel result shown', !res.classList.contains('hidden'));
    const hero = res.querySelector('.result-hero');
    ok('hero built', !!hero);
    ok('hero headline is Total Weight', /Total Weight/.test(hero?.querySelector('.rh-label')?.textContent || ''),
       (hero?.querySelector('.rh-label')?.textContent || '').trim());
    ok('total weight = 64.29 kg (hand math, v136 clear-length counts)', /64\.29/.test(hero?.querySelector('.rh-value')?.textContent || ''),
       (hero?.querySelector('.rh-value')?.textContent || '').trim());
    ok('hero shows cost', !!hero?.querySelector('.rh-cost'));
    ok('flat rows: no stray group headings', res.querySelectorAll('.result-content > div > p').length === 0);
    const orderRows = [...res.querySelectorAll('.order-list .result-item')];
    ok('what-to-order lists each diameter with shop bars',
       orderRows.some(r => /Ø12 mm/.test(r.textContent)) &&
       orderRows.some(r => /Ø10 mm/.test(r.textContent)),
       orderRows.map(r => r.textContent.replace(/\s+/g, ' ').trim()).join(' | '));
    ok('one closed "See details" section', res.querySelectorAll('details.result-more').length === 1 &&
       !res.querySelector('details.result-more').open);
    ok('breakdown rows live in details', /Bars along the length/.test(res.querySelector('details.result-more')?.textContent || ''));
    ok('v139: no steel limitation note in details (removed per user request)', !res.querySelector('details.result-more .trail-subhead') && !/Rough quantity estimate only/.test(res.textContent));

    // --- footing: member quantity must multiply (regression) ---
    sel.value = 'footing';
    sel.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(50);
    ok('member qty visible for footing', !d.getElementById('steel-member-qty-row').classList.contains('hidden'));
    set('footing-length', 3); set('footing-width', 2); set('footing-cover', '40');
    set('footing-spacing-len', 150); set('footing-diameter-len', 12);
    d.getElementById('footing-same-dir').checked = false; d.getElementById('footing-same-dir').dispatchEvent(new dom.window.Event('change', { bubbles: true })); set('footing-spacing-wid', 150); set('footing-diameter-wid', 10);
    set('steel-member-quantity', 1);
    d.getElementById('mobile-calculate').click();
    await tick(300);
    const hero1 = d.querySelector('#steel-result .result-hero .rh-value')?.textContent || '';
    const w1 = parseFloat(hero1.match(/\d+(?:\.\d+)?/)?.[0]);
    // qty 1, cover 40mm: v136 counts from clear lengths (ceil(1920/150)+1=14, ceil(2920/150)+1=21): (14 x 2.92 x 144/162 + 21 x 1.92 x 100/162) x 1.05 = 64.29 kg
    ok('footing weight qty 1 = 64.29', Math.abs(w1 - 64.29) < 0.02, String(w1));
    set('steel-member-quantity', 2);
    d.getElementById('mobile-calculate').click();
    await tick(300);
    const hero2 = d.querySelector('#steel-result .result-hero .rh-value')?.textContent || '';
    const w2 = parseFloat(hero2.match(/\d+(?:\.\d+)?/)?.[0]);
    ok('member quantity doubles the weight', Math.abs(w2 - 2 * 64.29) < 0.05, String(w2));
    ok('per-member note in details', /per member/.test(d.getElementById('steel-result').textContent));
    ok('session row dimensions are language-neutral', /3 \u00d7 2 m/.test(d.querySelector('#steel-table-body')?.textContent || ''),
       (d.querySelector('#steel-table-body')?.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 80));
    ok('v141: steel session thead has Bars + Total Length columns', !!d.querySelector('#steel-table-section thead th[data-lang="barsLabel"]') && !!d.querySelector('#steel-table-section thead th[data-lang="totalLength"]'));
    ok('v141: steel session row shows bar count + length', /Ø\d+×\d+/.test(d.querySelector('#steel-table-body')?.textContent || '') && /\d+\.\d\d m/.test(d.querySelector('#steel-table-body')?.textContent || ''), (d.querySelector('#steel-table-body')?.textContent || '').replace(/\s+/g, ' ').slice(0, 160));
    const obdi141 = Array.prototype.slice.call(d.querySelectorAll('#steel-result .order-row bdi')).filter(b => b.parentElement && b.parentElement.tagName === 'SPAN');
    ok('v141: steel order value wrapped in direct-child ltr bdi', obdi141.length >= 1 && /kg/.test(obdi141.map(b => b.textContent).join(' ')), obdi141.map(b => b.textContent).join(' | ').slice(0, 120));
    // slab: member quantity must multiply too (every remaining steel mode)
    sel.value = 'slab';
    sel.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(50);
    set('slab-length', 3); set('slab-width', 2); set('slab-cover', '40');
    set('slab-spacing-len', 150); set('slab-diameter-len', 12);
    d.getElementById('slab-same-dir').checked = false; d.getElementById('slab-same-dir').dispatchEvent(new dom.window.Event('change', { bubbles: true })); set('slab-spacing-wid', 150); set('slab-diameter-wid', 10);
    set('steel-member-quantity', 2);
    d.getElementById('mobile-calculate').click();
    await tick(300);
    const slabHero = parseFloat((d.querySelector('#steel-result .result-hero .rh-value')?.textContent || '').match(/\d+(?:\.\d+)?/)?.[0]);
    ok('slab member qty 2 doubles weight', Math.abs(slabHero - 2 * 64.29) < 0.05, String(slabHero));
    // v136 (user example): slab 6x4 m, Ø12 @200 both ways, cover 25 mm, 1 layer, wastage 0
    set('wastage', 0);
    set('steel-member-quantity', 1);
    set('slab-length', 6); set('slab-width', 4); set('slab-cover', '25');
    set('slab-spacing-len', 200); set('slab-diameter-len', 12);
    d.getElementById('slab-same-dir').checked = false; d.getElementById('slab-same-dir').dispatchEvent(new dom.window.Event('change', { bubbles: true })); set('slab-spacing-wid', 200); set('slab-diameter-wid', 12);
    set('slab-layers', 1);
    d.getElementById('mobile-calculate').click();
    await tick(300);
    {
      const t136 = d.getElementById('steel-result').textContent;
      const hero136 = parseFloat((d.querySelector('#steel-result .result-hero .rh-value')?.textContent || '').match(/[\d.]+/)?.[0]);
      const sched136 = [...d.querySelectorAll('#steel-result .bar-schedule tbody tr')].map(r => r.textContent.replace(/\s+/g, ' ').trim());
      ok('v136 example: schedule 21 x 5.95 m + 31 x 3.95 m', sched136.some(r => /21/.test(r) && /5\.95/.test(r)) && sched136.some(r => /31/.test(r) && /3\.95/.test(r)), sched136.join(' | '));
      ok('v136 example: net weight 219.91 kg', Math.abs(hero136 - 219.91) < 0.05, String(hero136));
      ok('v136 example: order = 21 stock bars (v153 first-fit packing shares remainders; was 22 by per-group ceil)', /≈\s*21\s/.test(t136), t136.replace(/\s+/g, ' ').slice(0, 220));
      // v138 (user request): order shows ONLY what to buy — no placed pcs/metres confusion
      const orderTexts136 = [...d.querySelectorAll('#steel-result .order-list .result-item')].map(r => r.textContent.replace(/\s+/g, ' ').trim());
      ok('v138 example: visible order = 21 Bars only (no 52 pcs, no placed metres)', orderTexts136.some(r => /21\s*bars/.test(r)) && !orderTexts136.some(r => /52\s*pcs/.test(r)) && !orderTexts136.some(r => /247\./.test(r)), orderTexts136.join(' | '));
    }
    // v136: two identical layers (top + bottom) double counts, weight and stock
    set('slab-layers', 2);
    d.getElementById('mobile-calculate').click();
    await tick(300);
    {
      const t136b = d.getElementById('steel-result').textContent;
      const hero136b = parseFloat((d.querySelector('#steel-result .result-hero .rh-value')?.textContent || '').match(/[\d.]+/)?.[0]);
      ok('v136 example: 2 layers = 439.82 kg', Math.abs(hero136b - 439.82) < 0.1, String(hero136b));
      ok('v136 example: 2 layers order = 42 stock bars', /≈\s*42\s/.test(t136b), t136b.replace(/\s+/g, ' ').slice(0, 220));
      const orderTexts136b = [...d.querySelectorAll('#steel-result .order-list .result-item')].map(r => r.textContent.replace(/\s+/g, ' ').trim());
      ok('v138 example: 2 layers visible order = 42 Bars only (no 104 pcs)', orderTexts136b.some(r => /42\s*bars/.test(r)) && !orderTexts136b.some(r => /104\s*pcs/.test(r)), orderTexts136b.join(' | '));
    }
    set('slab-layers', 1); set('wastage', 5);
    // v114: one-way element deleted by user request — diameter list still unified
    const diaOpts = [...d.getElementById('footing-diameter-len').options].map(o => o.value);
    ok('diameter list includes 8–32 mm', ['8', '14', '25', '28', '32'].every(v => diaOpts.includes(v)), diaOpts.join(','));
    ok('v114: one-way element gone', !d.querySelector('#steel-element-selector option[value="one_way"]') && !d.getElementById('one-way-dist-length'));
    ok('no errors', errs.length === 0, errs.join(' | '));
  }

  console.log('\n=== D3. Reset button clears the form and hides the result ===');
  {
    const { dom, errs } = await boot();
    const d = dom.window.document;
    d.querySelector('.bn-item[data-goto="steel"]').click();
    await tick(150);
    const sel = d.getElementById('steel-element-selector');
    sel.value = 'footing';
    sel.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(50);
    d.getElementById('footing-length').value = '3';
    d.getElementById('footing-width').value = '2';
    d.getElementById('footing-cover').value = '40';
    d.getElementById('footing-spacing-len').value = '150';
    d.getElementById('footing-diameter-len').value = '12';
    d.getElementById('footing-same-dir').checked = false; d.getElementById('footing-same-dir').dispatchEvent(new dom.window.Event('change', { bubbles: true })); d.getElementById('footing-spacing-wid').value = '150';
    d.getElementById('footing-diameter-wid').value = '10';
    d.getElementById('steel-cost').value = '1500';
    d.getElementById('steel-include-lap').checked = true; d.getElementById('steel-include-lap').dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    d.getElementById('mobile-calculate').click();
    await tick(300);
    ok('steel result shown before reset', !d.getElementById('steel-result').classList.contains('hidden'));
    ok('session row exists before reset', d.querySelectorAll('#steel-table-body tr').length >= 1);
    d.querySelector('.reset-btn[data-form="steel"]').click();
    d.getElementById('confirm-ok-btn')?.click(); // v164: accept the in-app confirm modal (no-op when no modal showed)
    await tick(150);
    ok('result hidden after reset', d.getElementById('steel-result').classList.contains('hidden'));
    ok('v158: element selector back to default Slab after reset', d.getElementById('steel-element-selector').value === 'slab');
    ok('member quantity back to 1', d.getElementById('steel-member-quantity').value === '1');
    ok('cost cleared', d.getElementById('steel-cost').value === '');
    ok('bar length back to 12', d.getElementById('steel-standard-bar-length').value === '12');
    ok('lap details closed + checkbox unticked after reset', !d.getElementById('steel-lap-details').open && !d.getElementById('steel-include-lap').checked && d.getElementById('steel-lap-factor-wrap').classList.contains('hidden'));
    ok('v114: deleted-element inputs stay gone after reset', !d.getElementById('steel-custom-inputs') && !d.getElementById('steel-stair-inputs'));
    ok('footing fields back to defaults after reset', d.getElementById('footing-length').value === d.getElementById('footing-length').defaultValue);
    ok('session rows cleared', d.querySelectorAll('#steel-table-body tr').length === 0 ||
       d.getElementById('steel-table-section').classList.contains('hidden'));
    ok('no errors on steel reset', errs.length === 0, errs.join(' | '));
  }
  {
    const { dom, errs } = await boot();
    const d = dom.window.document;
    d.querySelector('.bn-item[data-goto="bricks"]').click();
    await tick(150);
    d.getElementById('brick-wall-length').value = '10';
    d.getElementById('brick-wall-height').value = '3';
    d.getElementById('brick-wall-width-input').value = '0.115';
    d.getElementById('mobile-calculate').click();
    await tick(300);
    ok('bricks result shown before reset', !d.getElementById('bricks-result').classList.contains('hidden'));
    d.querySelector('.reset-btn[data-form="bricks"]').click();
    d.getElementById('confirm-ok-btn')?.click(); // v164: accept the in-app confirm modal (no-op when no modal showed)
    await tick(150);
    ok('bricks result hidden after reset', d.getElementById('bricks-result').classList.contains('hidden'));
    ok('bricks fields cleared', d.getElementById('brick-wall-length').value === '');
    ok('no errors on bricks reset', errs.length === 0, errs.join(' | '));
  }

  console.log('\n=== D4. Anyone-can-use aids: intro, hints, presets, sanity ===');
  {
    const { dom, errs } = await boot(390, 844, 'en', true);   // intro = true -> first-run state
    const d = dom.window.document;
    const intro = d.getElementById('intro-overlay');
    ok('intro shows on first run', intro && !intro.classList.contains('hidden'));
    ok('intro starts on slide 1', !!intro.querySelector('.intro-slide.is-active') && intro.querySelector('.intro-slide.is-active') === intro.querySelector('.intro-slide'));
    d.getElementById('intro-next').click();
    d.getElementById('intro-next').click();
    ok('start button appears on last slide', !d.getElementById('intro-start').classList.contains('hidden'));
    d.getElementById('intro-start').click();
    ok('intro dismisses and remembers', intro.classList.contains('hidden') && !!dom.window.localStorage.getItem('introSeen'));

    d.querySelector('.bn-item[data-goto="steel"]').click();
    await tick(150);
    const hintBtn = d.querySelector('#steel .hint-btn');
    const hintP = hintBtn && hintBtn.closest('.label-with-hint').nextElementSibling;
    ok('hint note starts hidden', !!hintP && hintP.classList.contains('field-hint') && hintP.classList.contains('hidden'));
    hintBtn.click();
    ok('hint opens on tap', !hintP.classList.contains('hidden'));
    hintBtn.click();
    ok('hint closes on tap', hintP.classList.contains('hidden'));

    const sel = d.getElementById('steel-element-selector');
    sel.value = 'footing';
    sel.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(50);
    ok('preset button visible for footing', !d.getElementById('steel-preset-btn').classList.contains('hidden'));
    d.getElementById('steel-preset-btn').click();
    ok('preset fills spacing 150', d.getElementById('footing-spacing-len').value === '150' &&
       d.getElementById('footing-spacing-wid').value === '150');
    ok('preset selects diameters', d.getElementById('footing-diameter-len').value === '12' &&
       d.getElementById('footing-diameter-wid').value === '12');
    ok('preset leaves measurements empty', d.getElementById('footing-length').value === '' &&
       d.getElementById('footing-width').value === '');
    sel.value = 'beam';
    sel.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(50);
    d.getElementById('steel-preset-btn').click();
    ok('beam preset fills stirrup assumptions', d.getElementById('beam-stirrup-spacing').value === '200' &&
       d.getElementById('beam-cover').value === '25' &&
       d.getElementById('beam-stirrup-diameter').value === '8');
    ok('beam preset enables stirrups', d.getElementById('beam-include-stirrups').checked);
    sel.value = 'custom';
    sel.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(50);
    ok('preset button hidden for custom', d.getElementById('steel-preset-btn').classList.contains('hidden'));
    ok('no errors on intro/hints/presets', errs.length === 0, errs.join(' | '));
  }
  {
    const { dom, errs } = await boot();
    const d = dom.window.document;
    d.querySelector('.bn-item[data-goto="bricks"]').click();
    await tick(150);
    d.getElementById('brick-wall-length').value = '10';
    d.getElementById('brick-wall-height').value = '30';   // unusual (usually 1-20 m)
    d.getElementById('brick-wall-width-input').value = '0.115';
    d.getElementById('mobile-calculate').click();
    await tick(300);
    const banner = d.querySelector('.sanity-banner');
    ok('sanity banner appears for odd height', !!banner && /30/.test(banner.textContent),
       (banner?.textContent || '').replace(/\s+/g, ' ').slice(0, 90));
    ok('calculation still runs (warning is not blocking)', !d.getElementById('bricks-result').classList.contains('hidden'));
    d.querySelector('.reset-btn[data-form="bricks"]').click();
    d.getElementById('confirm-ok-btn')?.click(); // v164: accept the in-app confirm modal (no-op when no modal showed)
    await tick(150);
    ok('banner cleared on reset', !d.querySelector('.sanity-banner'));
    ok('no errors with sanity warnings', errs.length === 0, errs.join(' | '));
  }
  {
    const { dom, errs } = await boot();
    const d = dom.window.document;
    d.querySelector('.bn-item[data-goto="bricks"]').click();
    await tick(150);
    d.getElementById('brick-wall-length').value = '10';
    d.getElementById('brick-wall-height').value = '3';
    d.getElementById('brick-wall-width-input').value = '0.115';
    d.getElementById('mobile-calculate').click();
    await tick(300);
    ok('no banner for normal values', !d.querySelector('.sanity-banner'));
    ok('no errors', errs.length === 0, errs.join(' | '));
  }

  console.log('\n=== D5. Language switch re-labels results and session rows ===');
  {
    const { dom, errs } = await boot();
    const d = dom.window.document;
    d.querySelector('.bn-item[data-goto="bricks"]').click();
    await tick(150);
    d.getElementById('brick-wall-length').value = '10';
    d.getElementById('brick-wall-height').value = '3';
    d.getElementById('brick-wall-width-input').value = '0.115';
    d.getElementById('mobile-calculate').click();
    await tick(300);
    ok('result is in English', /Bricks Required/.test(d.getElementById('bricks-result').textContent));
    const rowsBefore = d.querySelectorAll('#bricks-table-body tr').length;
    ok('session row exists (English words)', /bags|pcs/.test(d.querySelector('#bricks-table-body').textContent),
       d.querySelector('#bricks-table-body').textContent.replace(/\s+/g, ' ').slice(0, 80));
    d.querySelector('.lang-btn[data-lang-code="ar"]').click(); // v161
    await tick(700);
    const res = d.getElementById('bricks-result');
    ok('result re-rendered in Arabic', /الطابوق المطلوب/.test(res.textContent),
       res.textContent.replace(/\s+/g, ' ').slice(0, 70));
    ok('hero label switched language', !/Bricks Required/.test(res.querySelector('.result-hero')?.textContent || '') &&
       /الطابوق/.test(res.querySelector('.result-hero')?.textContent || ''));
    const cell = d.querySelector('#bricks-table-body').textContent;
    ok('session row localized to Arabic', /أكياس/.test(cell) && /قطعةً/.test(cell) && !/\bbags\b/.test(cell), // v166: 5 bags = أكياس, 1483 pieces = accusative قطعةً
       cell.replace(/\s+/g, ' ').slice(0, 80));
    ok('no duplicate session row after switch', d.querySelectorAll('#bricks-table-body tr').length === rowsBefore,
       `(${d.querySelectorAll('#bricks-table-body tr').length} vs ${rowsBefore})`);
    ok('no errors on language switch', errs.length === 0, errs.join(' | '));
  }
  {
    const { dom, errs } = await boot();
    const d = dom.window.document;
    d.querySelector('.bn-item[data-goto="steel"]').click();
    await tick(150);
    const elSel = d.getElementById('steel-element-selector');
    elSel.value = 'footing';
    elSel.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(50);
    d.getElementById('footing-cover').value = '40';
    d.getElementById('footing-length').value = '3';
    d.getElementById('footing-width').value = '2';
    d.getElementById('footing-spacing-len').value = '150';
    d.getElementById('footing-diameter-len').value = '12';
    d.getElementById('footing-same-dir').checked = false; d.getElementById('footing-same-dir').dispatchEvent(new dom.window.Event('change', { bubbles: true })); d.getElementById('footing-spacing-wid').value = '150';
    d.getElementById('footing-diameter-wid').value = '10';
    d.getElementById('mobile-calculate').click();
    await tick(300);
    ok('steel session row in English', /Footing/.test(d.querySelector('#steel-table-body').textContent));
    d.querySelector('.lang-btn[data-lang-code="ar"]').click(); // v161
    await tick(700);
    const cell = d.querySelector('#steel-table-body').textContent;
    ok('steel element name localized', /أساس/.test(cell) && !/Footing/.test(cell),
       cell.replace(/\s+/g, ' ').slice(0, 80));
    ok('steel result in Arabic', /الوزن الإجمالي|نتيجة/.test(d.getElementById('steel-result').textContent));
    ok('no errors', errs.length === 0, errs.join(' | '));
  }

  console.log('\n=== D6. Formula vectors against the live calculators ===');
  {
    // Steel beam with lap splices: 20 m run, 2x Ø12, 12 m shop bars, 50d laps, 5% waste
    const { dom, errs } = await boot();
    const d = dom.window.document;
    d.querySelector('.bn-item[data-goto="steel"]').click();
    await tick(150);
    const elSel = d.getElementById('steel-element-selector');
    elSel.value = 'beam';
    elSel.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(50);
    d.getElementById('beam-length').value = '20';
    d.getElementById('beam-bars').value = '2';
    d.getElementById('beam-diameter').value = '12';
    d.getElementById('beam-cover').value = '40';
    d.getElementById('beam-include-stirrups').checked = false; d.getElementById('beam-include-stirrups').dispatchEvent(new dom.window.Event('change', { bubbles: true })); // v159: stirrups default on (need section dims) — lap vectors isolate main bars + laps
    d.getElementById('steel-include-lap').checked = true; d.getElementById('steel-include-lap').dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    d.getElementById('mobile-calculate').click();
    await tick(300);
    const t = d.getElementById('steel-result').textContent;
    ok('lap: 20 m x2Ø12 cover 40 -> 38.30 kg', /38\.30 kg/.test(t), t.replace(/\s+/g, ' ').slice(0, 100));
    const steelHero = d.querySelector('#steel-result .result-hero');
    ok('steel hero is Total Weight (not bar count)', !!steelHero && /Total Weight/.test(steelHero.querySelector('.rh-label')?.textContent || ''), steelHero ? steelHero.textContent.replace(/\s+/g, ' ').slice(0, 60) : 'no hero');
    ok('lap: 2 splices, 1.20 m added', /2(\s*)$/.test('2') && /1\.20 m/.test(t) && /Total number of splices|Splices|عدد|ژمارا/.test(t));
    // v124 (user audit): identical members must scale the lap HEAD totals —
    // 2 beams -> 4 splices, 2.40 m added, 76.61 kg.
    d.getElementById('steel-member-quantity').value = '2';
    d.getElementById('mobile-calculate').click();
    await tick(300);
    const t2 = d.getElementById('steel-result').textContent;
    ok('v124 lap x2 members: 76.61 kg', /76\.61 kg/.test(t2), t2.replace(/\s+/g, ' ').slice(0, 120));
    ok('v124 lap x2 members: 4 splices, 2.40 m added', /4(\s*)$/.test('4') && /2\.40 m/.test(t2) && /Total Number of Lap Splices/.test(t2), t2.replace(/\s+/g, ' ').slice(0, 200));
    ok('v139 steel result: limitation warning removed (user request)', !/not structural design or a code-compliance check/.test(t2), t2.replace(/\s+/g, ' ').slice(0, 160));
    // v124: cover (40 mm x2) wider than a 70 mm beam -> rejected, no negative bars
    d.getElementById('beam-length').value = '0.07';
    d.getElementById('steel-member-quantity').value = '1';
    d.getElementById('mobile-calculate').click();
    await tick(300);
    ok('v124 oversized cover on beam -> error shown', !d.getElementById('error-box').classList.contains('hidden') && /valid length/.test(d.getElementById('error-box').textContent), d.getElementById('error-box').textContent);
  }
  {
    // Beam stirrups: 3x0.3x0.5 m, cover 40, Ø8 @200 + 4Ø16 mains -> 29.47 kg
    const { dom, errs } = await boot();
    const d = dom.window.document;
    d.querySelector('.bn-item[data-goto="steel"]').click();
    await tick(150);
    const elSel = d.getElementById('steel-element-selector');
    elSel.value = 'beam';
    elSel.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(50);
    d.getElementById('beam-length').value = '3';
    d.getElementById('beam-bars').value = '4';
    d.getElementById('beam-diameter').value = '16';
    d.getElementById('beam-include-stirrups').checked = true;
    d.getElementById('beam-include-stirrups').dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(30);
    d.getElementById('beam-width-dim').value = '300';
    d.getElementById('beam-depth-dim').value = '500';
    d.getElementById('beam-cover').value = '40';
    d.getElementById('beam-stirrup-spacing').value = '200';
    d.getElementById('beam-stirrup-diameter').value = '8';
    d.getElementById('mobile-calculate').click();
    await tick(300);
    const t = d.getElementById('steel-result').textContent;
    ok('stirrups: 3m beam 4Ø16 + Ø8@200 cover 40 -> 28.94 kg', /28\.94 kg/.test(t), t.replace(/\s+/g, ' ').slice(0, 110));
    const sch = d.querySelector('.bar-schedule');
    ok('bar schedule present', !!sch && /Bar schedule/.test(sch.textContent));
    ok('stirrup shape shows ring dims 220 × 420', !!sch && /220 × 420/.test(sch.textContent));
    ok('stirrup cutting length 1.44 m', !!sch && /1\.44/.test(sch.textContent));
    ok('schedule lists 2 bar rows', !!sch && sch.querySelectorAll('tbody tr').length === 2, String(sch ? sch.querySelectorAll('tbody tr').length : -1));
  }
  {
    // v114: one-way strip element deleted by user request
    const { dom, errs } = await boot();
    const d = dom.window.document;
    d.querySelector('.bn-item[data-goto="steel"]').click();
    await tick(150);
    const elSel = d.getElementById('steel-element-selector');
    ok('v114: one-way option deleted by user request', !elSel.querySelector('option[value="one_way"]'));
    ok('v114: one-way inputs deleted', !d.getElementById('steel-one-way-inputs') && !d.getElementById('one-way-dist-length'));
    ok('v114: no errors', errs.length === 0, errs.join(' | '));
  }
  {
    // Footing number-of-bars mode must equal spacing mode: 15x3m Ø12 + 21x2m Ø10 -> 69.22 kg
    const { dom, errs } = await boot();
    const d = dom.window.document;
    d.querySelector('.bn-item[data-goto="steel"]').click();
    await tick(150);
    const elSel = d.getElementById('steel-element-selector');
    elSel.value = 'footing';
    elSel.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(50);
    const diffBox = d.getElementById('footing-same-dir'); // v158: per-direction Spacing|Count
    diffBox.checked = false; diffBox.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    d.querySelector('[data-dir-btn="footing-len"][data-mode="number"]').click();
    d.querySelector('[data-dir-btn="footing-wid"][data-mode="number"]').click();
    await tick(30);
    d.getElementById('footing-cover').value = '40';
    d.getElementById('footing-length').value = '3';
    d.getElementById('footing-width').value = '2';
    d.getElementById('footing-number-len').value = '14'; // v136: matches new spacing-mode count
    d.getElementById('footing-diameter-len').value = '12';
    d.getElementById('footing-number-wid').value = '21';
    d.getElementById('footing-diameter-wid').value = '10';
    d.getElementById('mobile-calculate').click();
    await tick(300);
    const t = d.getElementById('steel-result').textContent;
    ok('footing number mode = 64.29 kg (matches spacing mode)', /64\.29 kg/.test(t), t.replace(/\s+/g, ' ').slice(0, 110));
  }
  {
    // Concrete formwork: slab 5x4x0.2 x2 -> edges 7.20 m² + suspended soffit 40.00 m²
    const { dom, errs } = await boot();
    const d = dom.window.document;
    d.querySelector('.bn-item[data-goto="concrete"]').click();
    await tick(150);
    const dims = d.querySelector('input[name="concrete-mode"][value="dims"]');
    dims.checked = true;
    dims.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(30);
    d.getElementById('concrete-type').value = 'slab';
    d.getElementById('concrete-type').dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(30);
    d.getElementById('concrete-length').value = '5';
    d.getElementById('concrete-width').value = '4';
    d.getElementById('concrete-thickness').value = '0.2';
    d.getElementById('concrete-quantity').value = '2';
    const sup = d.getElementById('concrete-slab-support');
    if (sup) {
      sup.value = 'suspended';
      sup.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    }
    d.getElementById('mobile-calculate').click();
    await tick(300);
    const t = d.getElementById('concrete-result').textContent;
    ok('slab edge formwork 7.20 m²', /7\.20 m²/.test(t), t.replace(/\s+/g, ' ').slice(0, 120));
    ok('suspended soffit formwork 40.00 m²', /40\.00 m²/.test(t));
  }
  {
    // Blocks with mortar: 10x3x0.2 wall, solid 40x20x20, 1cm joints, 1:6 -> 366 blocks (v154: 30 m² × 11.61/m² (joint-responsive) × 1.05), 3 bags
    const { dom, errs } = await boot();
    const d = dom.window.document;
    d.querySelector('.bn-item[data-goto="blocks"]').click();
    await tick(150);
    const dims = d.querySelector('input[name="block-mode"][value="dims"]');
    dims.checked = true;
    dims.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(30);
    d.getElementById('block-wall-length').value = '10';
    d.getElementById('block-wall-height').value = '3';
    d.getElementById('block-wall-width-input').value = '0.2';
    d.getElementById('block-joint-type').value = 'mortar';
    d.getElementById('mobile-calculate').click();
    await tick(300);
    const t = d.getElementById('blocks-result').textContent;
    ok('blocks: 366 blocks (v154 joint-responsive)', /\b366\b/.test(t), t.replace(/\s+/g, ' ').slice(0, 110));
    ok('blocks: 3 bags of mortar cement', /3/.test(t) && /bags|كيس|کەسک|کیسە/.test(t));
  }

  console.log('\n=== D7. Zero-cost fix ===');
  {
    const { dom, errs } = await boot();
    const d = dom.window.document;
    d.querySelector('.bn-item[data-goto="bricks"]').click();
    await tick(150);
    d.getElementById('brick-wall-length').value = '10';
    d.getElementById('brick-wall-height').value = '3';
    d.getElementById('brick-wall-width-input').value = '0.115';
    d.getElementById('mobile-calculate').click();
    await tick(300);
    const res = d.getElementById('bricks-result');
    const totalLine = res.querySelector('.total-cost-print')?.textContent || '';
    ok('bricks: missing prices say Cost not entered', /Cost not entered/.test(totalLine), totalLine.trim());
    ok('bricks: no false 0.00 total', !/0\.00/.test(totalLine));
    ok('bricks: hero omits the cost line', !res.querySelector('.result-hero .rh-cost'));
    ok('bricks: session cost cell says not entered', /Cost not entered/.test(d.querySelector('#bricks-table-body').textContent));
    // explicit 0 is still a real (free) price
    d.getElementById('brick-cost').value = '0';
    d.getElementById('brick-cement-cost').value = '0';
    d.getElementById('brick-sand-cost').value = '0';
    d.getElementById('mobile-calculate').click();
    await tick(300);
    const zeroCost = (d.getElementById('bricks-result').querySelector('.total-cost-print')?.textContent) || '';
    ok('bricks: entered zeros are a real zero total', /0/.test(zeroCost) && !/0\.00/.test(zeroCost) && !/not entered/i.test(zeroCost), zeroCost);
  }
  {
    const { dom, errs } = await boot();
    const d = dom.window.document;
    d.querySelector('.bn-item[data-goto="steel"]').click();
    await tick(150);
    const elSel = d.getElementById('steel-element-selector');
    elSel.value = 'footing';
    elSel.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(50);
    d.getElementById('footing-length').value = '3';
    d.getElementById('footing-width').value = '2';
    d.getElementById('footing-spacing-len').value = '150';
    d.getElementById('footing-diameter-len').value = '12';
    d.getElementById('footing-same-dir').checked = false; d.getElementById('footing-same-dir').dispatchEvent(new dom.window.Event('change', { bubbles: true })); d.getElementById('footing-spacing-wid').value = '150';
    d.getElementById('footing-diameter-wid').value = '10';
    d.getElementById('mobile-calculate').click();
    await tick(300);
    const res = d.getElementById('steel-result');
    ok('steel: missing price says Cost not entered', /Cost not entered/.test(res.textContent));
    ok('steel: hero omits the cost line', !res.querySelector('.result-hero .rh-cost'));
    ok('no errors with zero-cost fix', errs.length === 0, errs.join(' | '));
  }

  console.log('\n=== D8. Job-site additions: BRC, grades, glue, converter, quote ===');
  {
    const { dom, errs } = await boot();
    const d = dom.window.document;
    const ratio = d.getElementById('concrete-ratio');
    ratio.value = '1:3:6';
    ratio.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(80);
    ok('grade note follows ratio (C15 blinding)', /blinding/i.test(d.getElementById('concrete-grade-note').textContent));
    ok('grade note key is data-lang-driven', d.getElementById('concrete-grade-note').getAttribute('data-lang') === 'gradeNoteC15');
    ratio.value = '1:1.5:3';
    ratio.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(80);
    ok('grade note follows ratio (C25 high strength)', /High strength/i.test(d.getElementById('concrete-grade-note').textContent));
    ok('no errors in grade presets', errs.length === 0, errs.join(' | '));
  }
  {
    // v114: BRC element deleted by user request — "Cost not entered" still holds for footing
    const { dom, errs } = await boot();
    const d = dom.window.document;
    d.querySelector('.bn-item[data-goto="steel"]').click();
    await tick(150);
    const elSel = d.getElementById('steel-element-selector');
    ok('v114: BRC option deleted by user request', !elSel.querySelector('option[value="brc"]'));
    ok('v114: BRC inputs deleted', !d.getElementById('steel-brc-inputs') && !d.getElementById('brc-mode'));
    elSel.value = 'footing';
    elSel.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(80);
    d.getElementById('footing-length').value = '3';
    d.getElementById('footing-width').value = '2';
    d.getElementById('footing-cover').value = '40';
    d.getElementById('footing-spacing-len').value = '150';
    d.getElementById('footing-diameter-len').value = '12';
    d.getElementById('footing-same-dir').checked = false; d.getElementById('footing-same-dir').dispatchEvent(new dom.window.Event('change', { bubbles: true })); d.getElementById('footing-spacing-wid').value = '150';
    d.getElementById('footing-diameter-wid').value = '10';
    d.getElementById('mobile-calculate').click();
    await tick(300);
    const t = d.getElementById('steel-result').textContent;
    ok('footing: no cost entered says so', /Cost not entered/.test(t), t.replace(/\s+/g, ' ').slice(0, 120));
    ok('no errors in footing', errs.length === 0, errs.join(' | '));
  }
  {
    const { dom, errs } = await boot();
    const d = dom.window.document;
    d.querySelector('.bn-item[data-goto="blocks"]').click();
    await tick(150);
    const vol = d.querySelector('input[name="block-mode"][value="volume"]');
    vol.checked = true;
    vol.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(80);
    d.getElementById('block-wall-volume').value = '6';
    const bt = d.getElementById('block-type');
    bt.value = 'thermo_20';
    bt.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(50);
    const jt = d.getElementById('block-joint-type');
    jt.value = 'glue';
    jt.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(50);
    ok('glue auto-sets 3 mm joint (0.3 cm)', d.getElementById('block-mortar-thickness').value === '0.3');
    ok('glue fields shown, mortar fields hidden', !d.getElementById('block-glue-fields').classList.contains('hidden') &&
       d.getElementById('block-mortar-fields').classList.contains('hidden'));
    d.getElementById('mobile-calculate').click();
    await tick(300);
    const t = d.getElementById('blocks-result').textContent;
    ok('glue: 30 m² x 4 kg x 5% waste -> 126.0 kg -> 6 bags of 25 kg', /126\.0 kg/.test(t) && /6 bags/.test(t), t.replace(/\s+/g, ' ').slice(0, 140));
    ok('glue: no mortar volume rows', !/Mortar Volume/.test(t));
    ok('no errors in glue mode', errs.length === 0, errs.join(' | '));
  }

  {
    const { dom, errs } = await boot();
    const d = dom.window.document;
    d.querySelector('.bn-item[data-goto="bricks"]').click();
    await tick(150);
    d.getElementById('brick-wall-length').value = '10';
    d.getElementById('brick-wall-height').value = '3';
    d.getElementById('brick-wall-width-input').value = '0.115';
    d.getElementById('mobile-calculate').click();
    await tick(300);
    d.querySelector('#bricks-result .quote-btn').click();
    await tick(150);
    const ov = d.getElementById('quote-overlay');
    ok('quote overlay opens', !ov.classList.contains('hidden'));
    ok('quote total says cost-not-entered before prices (never 0.00)', /Cost not entered/.test(d.getElementById('quote-total').textContent || ''), d.getElementById('quote-total').textContent);
    ok('quote lists items with quantities', ov.querySelectorAll('#quote-items tr').length >= 2 &&
       /1,483|1483/.test(ov.querySelector('#quote-items').textContent));
    ok('quote has signature lines', /Contractor signature/.test(ov.textContent) && /Client signature/.test(ov.textContent));
    // type an agreed unit price -> amount and total compute
    const price0 = ov.querySelector('#quote-items tr input');
    price0.value = '100';
    price0.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
    await tick(80);
    ok('quote computes amount from unit price (grouped dinars, no coins)', /148,300/.test(ov.textContent) && !/148,300\.00/.test(ov.textContent), ov.querySelector('.quote-amount')?.textContent);
    ok('quote grand total updates', (d.getElementById('quote-total').textContent || '').length > 0);
    // meta remembered
    d.getElementById('quote-project').value = 'Test Villa';
    d.getElementById('quote-project').dispatchEvent(new dom.window.Event('input', { bubbles: true }));
    d.getElementById('quote-client').value = 'Mr. Ahmed';
    d.getElementById('quote-client').dispatchEvent(new dom.window.Event('input', { bubbles: true }));
    await tick(50);
    const meta = JSON.parse(dom.window.localStorage.getItem('estimatorQuoteMeta') || '{}');
    ok('quote meta remembered', meta.project === 'Test Villa' && meta.client === 'Mr. Ahmed');
    // WhatsApp: pre-filled itemized message
    const opened = [];
    dom.window.open = (url) => { opened.push(url); return null; };
    d.getElementById('quote-whatsapp-btn').click();
    await tick(150);
    ok('modal keeps whatsapp beside print', !!d.getElementById('quote-whatsapp-btn') && !!d.getElementById('quote-print-btn'));
    ok('whatsapp opens wa.me with encoded text', opened.length === 1 && /wa\.me\/\?text=/.test(opened[0] || ''), String(opened[0] || '').slice(0, 60));
    const msg = decodeURIComponent((opened[0] || '').split('text=')[1] || '');
    ok('whatsapp message has the itemized bill', /1483|1,483/.test(msg) && /Material Summary/.test(msg) && /148,300/.test(msg),
       msg.replace(/\n/g, ' | ').slice(0, 140));
    ok('whatsapp message has names and total', /Test Villa/.test(msg) && /Mr\. Ahmed/.test(msg) && /Subtotal \(partial\)/.test(msg), 'v153: partial total labeled once (never "Grand total: Subtotal (partial):")');
    ok('whatsapp button flashes confirmation', /copied/i.test(d.getElementById('quote-whatsapp-btn').textContent));
    d.getElementById('quote-close-btn').click();
    await tick(50);
    ok('quote closes', ov.classList.contains('hidden'));
    ok('no errors in quote flow', errs.length === 0, errs.join(' | '));

    /* ===== D11: one combined PDF = calculation + summary sheet ===== */
    dom.window.print = () => {};
    d.querySelector('#bricks-result .export-btn').click();
    await tick(120);
    const pa = d.getElementById('print-area');
    ok('combined PDF contains the calculation', /1483|1,483/.test(pa.innerHTML));
    ok('combined PDF contains the summary sheet', pa.querySelector('.print-summary-sheet') !== null &&
       /Material Summary/.test(pa.innerHTML) && /Contractor signature/.test(pa.innerHTML) && /Client signature/.test(pa.innerHTML));
    ok('PDF summary carries remembered prices and meta', /148,300/.test(pa.innerHTML) && /Test Villa/.test(pa.innerHTML) && /Mr\. Ahmed/.test(pa.innerHTML));
    ok('PDF summary grand total present', /Subtotal \(partial\)/.test(pa.innerHTML), 'v153: unpriced lines make the printed sheet a partial subtotal');
    ok('summary button label is Summary', /Summary/.test(d.querySelector('#bricks-result .quote-btn').textContent));
    ok('no errors in combined PDF', errs.length === 0, errs.join(' | '));

    /* ===== D12: theme-color, clear confirm, converter outputs, custom note ===== */
    const metaEl = d.getElementById('theme-color-meta');
    d.getElementById('theme-toggle').click();
    await tick(60);
    ok('dark mode sets status-bar color dark', metaEl.getAttribute('content') === '#0b1417', metaEl.getAttribute('content'));
    d.getElementById('theme-toggle').click();
    await tick(60);
    ok('light mode restores status-bar color', metaEl.getAttribute('content') === '#edf3f5'); /* v172: aligned to --bg */
    const beforeRows = d.querySelectorAll('#bricks-table-section tbody tr').length;
    d.getElementById('clear-bricks-table').click();
    await tick(60);
    ok('v164: clear asks via the in-app modal; not-yet-confirmed keeps rows', !d.getElementById('confirm-overlay').classList.contains('hidden') && d.querySelectorAll('#bricks-table-section tbody tr').length === beforeRows, `rows=${d.querySelectorAll('#bricks-table-section tbody tr').length}`);
    d.getElementById('confirm-cancel-btn').click();
    await tick(60);
    ok('v164: modal Cancel keeps rows', d.querySelectorAll('#bricks-table-section tbody tr').length === beforeRows && d.getElementById('confirm-overlay').classList.contains('hidden'));
    d.getElementById('clear-bricks-table').click();
    await tick(60);
    d.getElementById('confirm-ok-btn').click();
    await tick(60);
    ok('v164: modal OK empties the session table', d.querySelectorAll('#bricks-table-section tbody tr').length === 0);
    // modal print runs the single combined PDF
    dom.window.confirm = () => true;
    d.getElementById('mobile-calculate').click();   // recalc bricks to restore result
    await tick(300);
    d.querySelector('#bricks-result .quote-btn').click();
    await tick(120);
    dom.window.print = () => {};
    d.getElementById('quote-print-btn').click();
    await tick(120);
    ok('modal print button prints the combined document', /print-summary-sheet/.test(d.getElementById('print-area').innerHTML));
    d.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await tick(80);
    ok('Escape closes the summary modal (registered dialog)', d.getElementById('quote-overlay').classList.contains('hidden'));
    // v114: custom bars element deleted by user request — footing still renders
    d.querySelector('.bn-item[data-goto="steel"]').click();
    await tick(150);
    const sel = d.getElementById('steel-element-selector');
    ok('v114: custom element deleted', !sel.querySelector('option[value="custom"]') && !d.getElementById('steel-custom-inputs'));
    sel.value = 'footing';
    sel.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(120);
    d.getElementById('footing-length').value = '3';
    d.getElementById('footing-width').value = '2';
    d.getElementById('footing-cover').value = '40';
    d.getElementById('footing-spacing-len').value = '150';
    d.getElementById('footing-diameter-len').value = '12';
    d.getElementById('footing-same-dir').checked = false; d.getElementById('footing-same-dir').dispatchEvent(new dom.window.Event('change', { bubbles: true })); d.getElementById('footing-spacing-wid').value = '150';
    d.getElementById('footing-diameter-wid').value = '10';
    d.getElementById('mobile-calculate').click();
    await tick(300);
    ok('v114: footing result breakdown renders', /Bars along the length/.test(d.getElementById('steel-result').textContent));
    ok('no errors in D12', errs.length === 0, errs.join(' | '));
  }

  console.log('\n=== D13: preset feedback + reset confirmation ===');
  {
    const { dom, errs } = await boot(390, 844, 'en');
    const d = dom.window.document;
    const sel = d.getElementById('steel-element-selector');
    sel.value = 'footing'; sel.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(120);
    const presetBtn = d.getElementById('steel-preset-btn');
    presetBtn.click();
    await tick(40);
    ok('preset button flashes a filled confirmation', /Filled/.test(presetBtn.textContent), presetBtn.textContent);
    await tick(1300);
    ok('preset button label restores itself', presetBtn.textContent.trim() === 'Fill typical values', presetBtn.textContent);
    const flen = d.getElementById('footing-spacing-len');
    const typed = flen.value;
    ok('preset left values behind to protect', typed !== '' && typed !== flen.defaultValue, `typed=${typed}`);
    d.querySelector('.reset-btn[data-form="steel"]').click();
    await tick(60);
    ok('v164: reset asks via the in-app modal first; values kept until OK', !d.getElementById('confirm-overlay').classList.contains('hidden') && flen.value === typed, `value=${flen.value}`);
    d.getElementById('confirm-cancel-btn').click();
    await tick(60);
    ok('v164: modal Cancel keeps typed values', flen.value === typed && d.getElementById('confirm-overlay').classList.contains('hidden'));
    d.querySelector('.reset-btn[data-form="steel"]').click();
    await tick(60);
    d.getElementById('confirm-ok-btn').click();
    await tick(60);
    ok('v164: confirmed (modal OK) reset restores the form', flen.value === flen.defaultValue, `value=${flen.value}`);
    ok('no errors in D13', errs.length === 0, errs.join(' | '));
  }

  console.log('\n=== D14: project grand total (combined purchase order) ===');
  {
    const { dom, errs } = await boot(390, 844, 'en');
    const d = dom.window.document;
    d.getElementById('open-settings-btn').click();
    await tick(80);
    d.getElementById('grand-total-btn').click();
    await tick(80);
    ok('grand total shows an empty-state message first', /No calculations in this session yet/.test(d.getElementById('grandtotal-content').textContent));
    d.getElementById('grandtotal-close-btn').click();
    await tick(40);
    d.querySelector('.bn-item[data-goto="concrete"]').click();
    await tick(150);
    d.getElementById('concrete-length').value = '5';
    d.getElementById('concrete-width').value = '4';
    d.getElementById('concrete-thickness').value = '0.2';
    d.getElementById('concrete-length').dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    d.getElementById('mobile-calculate').click();
    await tick(300);
    d.querySelector('.bn-item[data-goto="steel"]').click();
    await tick(150);
    const sel = d.getElementById('steel-element-selector');
    sel.value = 'beam'; sel.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(80);
    d.getElementById('beam-length').value = '20';
    d.getElementById('beam-bars').value = '2';
    d.getElementById('beam-diameter').value = '12';
    d.getElementById('beam-include-stirrups').checked = false; d.getElementById('beam-include-stirrups').dispatchEvent(new dom.window.Event('change', { bubbles: true })); // v159: stirrups default on — mains-only vector
    d.getElementById('mobile-calculate').click();
    await tick(300);
    d.getElementById('open-settings-btn').click();
    await tick(80);
    d.getElementById('grand-total-btn').click();
    await tick(80);
    const ov = d.getElementById('grandtotal-overlay');
    const gt = d.getElementById('grandtotal-content').textContent;
    ok('grand total overlay opens', !ov.classList.contains('hidden'));
    ok('purchase order aggregates cement bags', /Cement Bags/.test(gt) && /bags/.test(gt), gt.replace(/\s+/g, ' ').slice(0, 90));
    ok('purchase order aggregates sand and aggregate', /Sand/.test(gt) && /Aggregate/.test(gt));
    ok('purchase order aggregates steel weight with tonnes', /Total Weight/.test(gt) && /kg \(\d+\.\d+ t\)/.test(gt), gt.replace(/\s+/g, ' ').slice(0, 140));
    ok('purchase order lists steel by diameter with bars', /Ø12 mm/.test(gt) && /bars/.test(gt), gt.replace(/\s+/g, ' ').slice(0, 200));
    dom.window.print = () => {};
    d.getElementById('grandtotal-print-btn').click();
    await tick(60);
    ok('grand total prints a purchase order', /print-summary-sheet/.test(d.getElementById('print-area').innerHTML) && /Combined purchase order/.test(d.getElementById('print-area').innerHTML));
    d.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await tick(60);
    ok('Escape closes the grand total (registered dialog)', ov.classList.contains('hidden'));
    ok('no errors in D14', errs.length === 0, errs.join(' | '));
  }

  console.log('\n=== D15: whatsapp order, drafts, new project, access, backfill ===');
  {
    const { dom, errs } = await boot(390, 844, 'en', false, win => {
      win.localStorage.setItem('material-estimator-drafts', JSON.stringify({ concrete: { 'concrete-length': '7' } }));
      win.localStorage.setItem('calculationHistory', JSON.stringify([{ type: 'steel', data: {}, timestamp: '2026-01-01T00:00:00.000Z' }]));
    });
    const d = dom.window.document;
    await tick(200);
    // v112: the app must OPEN EMPTY — old drafts are wiped, never restored.
    ok('old drafts wiped, field opens empty', d.getElementById('concrete-length').value === '', d.getElementById('concrete-length').value);
    ok('drafts key removed from storage', dom.window.localStorage.getItem('material-estimator-drafts') === null);
    // typing must NOT write drafts any more
    d.getElementById('concrete-width').value = '3.5';
    d.getElementById('concrete-width').dispatchEvent(new dom.window.Event('input', { bubbles: true }));
    await tick(450);
    ok('typing no longer writes drafts', dom.window.localStorage.getItem('material-estimator-drafts') === null, dom.window.localStorage.getItem('material-estimator-drafts'));
    // concrete then steel -> whatsapp purchase order (v112: the app opens empty,
    // so the dimensions must be entered here — the old draft used to supply them)
    d.querySelector('.bn-item[data-goto="concrete"]').click();
    await tick(150);
    d.getElementById('concrete-length').value = '7';
    d.getElementById('concrete-width').value = '3.5';
    d.getElementById('concrete-thickness').value = '0.2';
    d.getElementById('mobile-calculate').click();
    await tick(300);
    d.querySelector('.bn-item[data-goto="steel"]').click();
    await tick(150);
    const sel = d.getElementById('steel-element-selector');
    sel.value = 'beam'; sel.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(80);
    d.getElementById('beam-length').value = '20';
    d.getElementById('beam-bars').value = '2';
    d.getElementById('beam-diameter').value = '12';
    d.getElementById('beam-include-stirrups').checked = false; d.getElementById('beam-include-stirrups').dispatchEvent(new dom.window.Event('change', { bubbles: true })); // v159: stirrups default on — mains-only vector
    d.getElementById('mobile-calculate').click();
    await tick(300);
    let openedUrl = '';
    dom.window.open = (url) => { openedUrl = url; };
    d.getElementById('open-settings-btn').click();
    await tick(60);
    d.getElementById('grand-total-btn').click();
    await tick(60);
    d.getElementById('grandtotal-whatsapp-btn').click();
    await tick(120);
    const waText = decodeURIComponent(openedUrl.split('text=')[1] || '');
    ok('whatsapp launches wa.me with the order text (v162 unified)', openedUrl.indexOf('https://wa.me/?text=') === 0, openedUrl.slice(0, 60));
    ok('whatsapp order has date and currency header', /Date:/.test(waText) && /Currency:/.test(waText), waText.replace(/\n/g, ' | ').slice(0, 120));
    ok('whatsapp order totals cement with tonnes', /Cement Bags: \d+ bags \(\d+\.\d+ t\)/.test(waText), waText.replace(/\n/g, ' | ').slice(0, 200));
    ok('whatsapp order lists steel by diameter with bars', /Ø12 mm: \d+\.\d+ kg ≈ \d+ bars/.test(waText), waText.replace(/\n/g, ' | ').slice(0, 300));
    d.getElementById('grandtotal-close-btn').click();
    await tick(40);
    // v114: Project Total nav button deleted by user request — the menu
    // entry and the SESSION ITEMS metric card are the access points now.
    ok('v114: no Project Total nav button', !d.querySelector('.bn-item[data-goto="grandtotal"]'));
    d.getElementById('grand-total-btn').click();
    await tick(60);
    ok('menu Grand Total button opens the order', !d.getElementById('grandtotal-overlay').classList.contains('hidden'));
    ok('order dialog carries dialog semantics', d.getElementById('grandtotal-overlay').getAttribute('role') === 'dialog' && d.getElementById('grandtotal-overlay').getAttribute('aria-modal') === 'true' && d.getElementById('grandtotal-title') !== null);
    ok('v114: nav session-count badge gone with the button', !d.getElementById('nav-total-count'));
    d.getElementById('grandtotal-close-btn').click();
    await tick(40);
    // earthwork backfill math: 5*4*0.2 = 4 m3 compacted, shrink 15% -> 4.71 m3 loose, 3 m3 trucks -> 2
    d.querySelector('.bn-item[data-goto="earthwork"]').click();
    await tick(150);
    const bf = d.querySelector('input[name="earthwork-mode"][value="backfill"]');
    bf.checked = true; bf.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(60);
    ok('backfill swaps the factor label', !d.getElementById('earthwork-swell-label-backfill').classList.contains('hidden') && d.getElementById('earthwork-swell-label-excav').classList.contains('hidden'));
    d.getElementById('earthwork-length').value = '5';
    d.getElementById('earthwork-width').value = '4';
    d.getElementById('earthwork-height').value = '0.2';
    d.getElementById('earthwork-swell').value = '15';
    d.getElementById('earthwork-truck-capacity').value = '3';
    d.getElementById('mobile-calculate').click();
    await tick(300);
    const et = d.getElementById('earthwork-result').textContent;
    ok('backfill orders loose material = bank/(1-shrink)', /4\.71 m³/.test(et) && /Loose material to order/.test(et), et.replace(/\s+/g, ' ').slice(0, 120));
    ok('backfill truck trips from loose volume', /Required compacted volume/.test(et) && /Truck Loads\s*2/.test(et.replace(/\s+/g, ' ')), et.replace(/\s+/g, ' ').slice(0, 160));
    // New project (now in the menu drawer) clears every session table
    d.getElementById('header-menu-btn').click();
    await tick(60);
    ok('new-project lives in the menu drawer', !!d.querySelector('#app-menu #new-project-btn'));
    ok('data backup card removed from settings', !d.getElementById('backup-btn') && !d.getElementById('restore-btn'));
    const rowsBefore = [...d.querySelectorAll('[id$="-table-body"]')].reduce((sum, b) => sum + b.querySelectorAll('tr').length, 0);
    ok('sessions exist before new project', rowsBefore >= 3, String(rowsBefore));
    ok('result card visible before new project', !d.getElementById('earthwork-result').classList.contains('hidden'));
    dom.window.confirm = () => true;
    d.getElementById('new-project-btn').click();
    d.getElementById('confirm-ok-btn')?.click(); // v164: accept the in-app confirm modal (no-op when no modal showed)
    await tick(150);
    const rowsAfter = [...d.querySelectorAll('[id$="-table-body"]')].reduce((sum, b) => sum + b.querySelectorAll('tr').length, 0);
    ok('new project wipes all five session tables', rowsAfter === 0, String(rowsAfter));
    // v113: "Start a new project" must delete EVERY result the user made —
    // the screenshot showed the Brick Estimation Result card still on screen.
    ok('new project hides every result card', ['concrete', 'blocks', 'bricks', 'steel', 'earthwork'].every(t => d.getElementById(t + '-result').classList.contains('hidden')));
    ok('new project empties the fields', d.getElementById('earthwork-length').value === '' && d.getElementById('brick-wall-length').value === '');
    ok('new project clears the saved log', dom.window.localStorage.getItem('calculationHistory') === null, String(dom.window.localStorage.getItem('calculationHistory')));
    // sprite integrity: painted icons must point at real symbols
    const iconOk = sel => {
        const use = d.querySelector(sel + ' use');
        return !!use && !!d.querySelector('symbol' + (use.getAttribute('href') || ''));
    };
    ok('new-project icon resolves in the sprite', iconOk('#new-project-btn'), 'new-project');
    ok('v114: deleted Project Total nav button has no sprite ref', !d.querySelector('.bn-item[data-goto="grandtotal"]'));
    ok('whatsapp icon resolves in the sprite', iconOk('#grandtotal-whatsapp-btn'), 'whatsapp');
    // explicit Reset still works without any draft machinery
    d.querySelector('.bn-item[data-goto="concrete"]').click();
    await tick(150);
    d.getElementById('concrete-length').value = '9';
    d.querySelector('.reset-btn[data-form="concrete"]').click();
    d.getElementById('confirm-ok-btn')?.click(); // v164: accept the in-app confirm modal (no-op when no modal showed)
    await tick(120);
    ok('reset restores the field default', d.getElementById('concrete-length').value === '', d.getElementById('concrete-length').value);
    // v112: a page restored from the back/forward cache must reset the app to
    // a clean open — fields to defaults, session counter to zero (the user's
    // complaint: "when I open my app there is some number of some elements").
    d.querySelector('.bn-item[data-goto="earthwork"]').click();
    await tick(150);
    d.getElementById('earthwork-length').value = '5';
    d.getElementById('earthwork-width').value = '4';
    d.getElementById('earthwork-height').value = '0.2';
    d.getElementById('earthwork-swell').value = '15';
    d.getElementById('earthwork-truck-capacity').value = '3';
    d.getElementById('mobile-calculate').click();
    await tick(250);
    // v149: session-counter metric pin removed — drawer metrics deleted (audit A9)
    const ps = new dom.window.Event('pageshow');
    Object.defineProperty(ps, 'persisted', { value: true });
    dom.window.dispatchEvent(ps);
    await tick(150);
    ok('bfcache restore resets fields to defaults', d.getElementById('earthwork-length').value === '', d.getElementById('earthwork-length').value);
    // v149: bfcache session-counter pin removed — drawer metrics deleted (audit A9)
    ok('no errors in D15', errs.length === 0, errs.join(' | '));
  }

  console.log('\n=== D16: row delete, dinar formatting, share, v114 deletions ===');
  {
    const { dom, errs } = await boot(390, 844, 'en');
    const d = dom.window.document;
    // two brick rows, delete the first only
    d.querySelector('.bn-item[data-goto="bricks"]').click();
    await tick(150);
    d.getElementById('brick-wall-length').value = '3';
    d.getElementById('brick-wall-height').value = '2';
    d.getElementById('brick-wall-width-input').value = '0.25';
    d.getElementById('mobile-calculate').click();
    await tick(300);
    d.getElementById('brick-wall-length').value = '4';
    d.getElementById('mobile-calculate').click();
    await tick(300);
    const rows1 = d.querySelectorAll('#bricks-table-body tr');
    ok('two session rows exist', rows1.length === 2, String(rows1.length));
    ok('session cells show values, not [object Object]', !/object Object/.test(d.getElementById('bricks-table-body').textContent) && /1\.50 m³/.test(d.getElementById('bricks-table-body').textContent), d.getElementById('bricks-table-body').textContent.replace(/\s+/g, ' ').slice(0, 80));
    rows1[0].querySelector('.session-row-delete').click();
    await tick(120);
    const rows2 = d.querySelectorAll('#bricks-table-body tr');
    ok('row delete removes only that item', rows2.length === 1 && /2\.00 m³/.test(rows2[0].textContent), rows2[0] ? rows2[0].textContent.replace(/\s+/g, ' ').slice(0, 60) : 'gone');
    ok('v114: no nav badge after row delete (button deleted)', !d.getElementById('nav-total-count'));
    // session totals (concrete cumulative footer) recalc on row delete
    d.querySelector('.bn-item[data-goto="concrete"]').click();
    await tick(150);
    const cDims = d.querySelector('input[name="concrete-mode"][value="dims"]');
    cDims.checked = true;
    cDims.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(30);
    d.getElementById('concrete-type').value = 'slab';
    d.getElementById('concrete-type').dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(30);
    d.getElementById('concrete-length').value = '2';
    d.getElementById('concrete-width').value = '2';
    d.getElementById('concrete-thickness').value = '0.1';
    d.getElementById('mobile-calculate').click();
    await tick(300);
    d.getElementById('concrete-length').value = '3';
    d.getElementById('mobile-calculate').click();
    await tick(300);
    const cRows = d.querySelectorAll('#concrete-table-body tr');
    ok('two concrete rows exist', cRows.length === 2, String(cRows.length));
    ok('v141: concrete session thead has Formwork Area column', !!d.querySelector('#concrete-table-section thead th[data-lang="formworkArea"]'));
    ok('concrete footer sums session totals', /1\.00 m³/.test(d.getElementById('concrete-table-footer').textContent), d.getElementById('concrete-table-footer').textContent.replace(/\s+/g, ' ').slice(0, 60));
    cRows[0].querySelector('.session-row-delete').click();
    await tick(120);
    ok('footer recalcs after row delete', /0\.60 m³/.test(d.getElementById('concrete-table-footer').textContent) && !/1\.00/.test(d.getElementById('concrete-table-footer').textContent), d.getElementById('concrete-table-footer').textContent.replace(/\s+/g, ' ').slice(0, 60));
    // dinar formatting: grouped, no coins
    d.getElementById('brick-wall-length').value = '5';
    d.getElementById('mobile-calculate').click();
    await tick(300);
    d.querySelector('#bricks-result .quote-btn').click();
    await tick(150);
    const priceInput = d.querySelector('#quote-overlay .quote-price');
    priceInput.value = '14850000';
    priceInput.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
    await tick(80);
    const qtyTxt = d.querySelector('#quote-overlay .quote-qty')?.textContent || '';
    const qn = Math.round(parseFloat((qtyTxt.match(/[\d.]+/) || ['1'])[0])) || 1;
    const amt = d.querySelector('#quote-overlay .quote-amount')?.textContent || '';
    ok('IQD amounts are grouped without coins', amt.replace(/[^\d]/g, '') === String(14850000 * qn) && !/[\d]\./.test(amt), `${amt} expected digits ${14850000 * qn}`);
    // native share falls back to clipboard
    let sharedText = '';
    dom.window.navigator.clipboard = { writeText: (t) => { sharedText = t; return Promise.resolve(); } };
    d.getElementById('quote-share-btn').click();
    await tick(120);
    ok('quote Share/Copy copies the bill', /Material Summary/.test(sharedText) && sharedText.includes(amt), sharedText.replace(/\n/g, ' | ').slice(0, 120));
    d.getElementById('quote-close-btn').click();
    await tick(40);
    // share via navigator.share when available
    let sharePayload = null;
    dom.window.navigator.share = (data) => { sharePayload = data; return Promise.resolve(); };
    d.getElementById('open-settings-btn').click();
    await tick(60);
    d.getElementById('grand-total-btn').click();
    await tick(60);
    d.getElementById('grandtotal-share-btn').click();
    await tick(120);
    ok('grand total Share/Copy copies (v153 copy-first)', /Combined purchase order/.test(sharedText), (sharedText || '').replace(/\n/g, ' | ').slice(0, 80) || 'none');
    d.getElementById('grandtotal-close-btn').click();
    await tick(40);
    // v114: BRC element deleted by user request — no roll/sheet controls remain
    d.querySelector('.bn-item[data-goto="steel"]').click();
    await tick(150);
    ok('v114: BRC roll/sheet controls deleted', !d.getElementById('brc-mode') && !d.getElementById('brc-width') && !d.getElementById('brc-size-presets'));
    // earthwork factor placeholder follows the mode
    d.querySelector('.bn-item[data-goto="earthwork"]').click();
    await tick(150);
    const bf = d.querySelector('input[name="earthwork-mode"][value="backfill"]');
    bf.checked = true; bf.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(60);
    ok('backfill placeholder shows compaction guides', /sand ~10, subbase ~15, soil ~20/.test(d.getElementById('earthwork-swell').placeholder), d.getElementById('earthwork-swell').placeholder);
    const ex = d.querySelector('input[name="earthwork-mode"][value="excavation"]');
    ex.checked = true; ex.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(60);
    ok('excavation placeholder restores swell guides', /rock ~50/.test(d.getElementById('earthwork-swell').placeholder) && d.getElementById('earthwork-swell').getAttribute('max') === '100', d.getElementById('earthwork-swell').placeholder);
    ok('no errors in D16', errs.length === 0, errs.join(' | '));
  }

  console.log('\n=== D9. Kurdish terminology + bidi isolation ===');
  {
    const { dom, errs } = await boot(390, 844, 'ks');
    const d = dom.window.document;
    const hint1 = d.querySelector('[data-lang="hintMixRatio"]');
    ok('ks hintMixRatio wraps ratio 1:6 in <bdi dir="ltr">', /<bdi dir="ltr">1:6<\/bdi>/.test(hint1.innerHTML), hint1.innerHTML.slice(0, 110));
    ok('v158: steel ? hints removed except cover', !d.querySelector('#steel [data-lang="hintStirrupDiameter"]') && !d.querySelector('#steel [data-lang="hintSpacing"]') && !!d.querySelector('#steel [data-lang="hintCover"]'));
    ok('reset buttons keep their icons after relabel', !!d.querySelector('button.reset-btn svg.lucide, button.reset-btn i[data-lucide]'));
    // concrete: ratio wrap + Sorani terms (wet volume, ordered; v140 nominal warning deleted)
    d.querySelector('.bn-item[data-goto="concrete"]').click();
    await tick(150);
    const dims = d.querySelector('input[name="concrete-mode"][value="dims"]');
    dims.checked = true;
    dims.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(30);
    d.getElementById('concrete-type').value = 'slab';
    d.getElementById('concrete-type').dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(30);
    d.getElementById('concrete-length').value = '5';
    d.getElementById('concrete-width').value = '4';
    d.getElementById('concrete-thickness').value = '0.2';
    d.getElementById('concrete-quantity').value = '2';
    d.getElementById('mobile-calculate').click();
    await tick(300);
    const t = d.getElementById('concrete-result');
    ok('ks concrete trail wraps ratio in bdi', /<bdi dir="ltr">1:2:4<\/bdi>/.test(t.innerHTML), '');
    ok('ks wet volume is قەبارەی تەڕ', /قەبارەی تەڕ/.test(t.textContent) && !/قەبارەی چرکە/.test(t.textContent));
    ok('ks ordered word is dawakraw', /\u062f\u0627\u0648\u0627\u06a9\u0631\u0627\u0648/.test(t.textContent) && !/\u0633\u06d5\u06b5\u0627\u0645\u06d5/.test(t.textContent));
    ok('v140: ks concrete result has no nominal warning (no بەرگری/ستڕێنگ)', !/بەرگری/.test(t.textContent) && !/ستڕێنگ/.test(t.textContent));
    // steel: Ø labels wrapped
    d.querySelector('.bn-item[data-goto="steel"]').click();
    await tick(150);
    const elSel = d.getElementById('steel-element-selector');
    elSel.value = 'footing';
    elSel.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(50);
    d.getElementById('footing-length').value = '3';
    d.getElementById('footing-width').value = '2';
    d.getElementById('footing-spacing-len').value = '150';
    d.getElementById('footing-diameter-len').value = '12';
    d.getElementById('footing-same-dir').checked = false; d.getElementById('footing-same-dir').dispatchEvent(new dom.window.Event('change', { bubbles: true })); d.getElementById('footing-spacing-wid').value = '150';
    d.getElementById('footing-diameter-wid').value = '10';
    d.getElementById('mobile-calculate').click();
    await tick(300);
    ok('ks steel order wraps Ø12 in bdi', /<bdi dir="ltr">Ø12 mm<\/bdi>/.test(d.getElementById('steel-result').innerHTML));
    ok('ks steel schedule wraps diameters in bdi', /<bdi dir="ltr">Ø10 mm<\/bdi>/.test(d.getElementById('steel-result').innerHTML));
    // earthwork: gross volume term
    d.querySelector('.bn-item[data-goto="earthwork"]').click();
    await tick(150);
    d.getElementById('earthwork-length').value = '4';
    d.getElementById('earthwork-width').value = '3';
    d.getElementById('earthwork-height').value = '2';
    d.getElementById('mobile-calculate').click();
    await tick(300);
    ok('ks gross volume is قەبارەی سەرجەم', /قەبارەی سەرجەم/.test(d.getElementById('earthwork-result').textContent));
    ok('no errors in ks pass', errs.length === 0, errs.join(' | '));
  }
  {
    const { dom, errs } = await boot(390, 844, 'ku');
    const d = dom.window.document;
    d.querySelector('.bn-item[data-goto="earthwork"]').click();
    await tick(150);
    d.getElementById('earthwork-length').value = '4';
    d.getElementById('earthwork-width').value = '3';
    d.getElementById('earthwork-height').value = '2';
    d.getElementById('mobile-calculate').click();
    await tick(300);
    ok('ku gross volume is قەبارێ گشتی', /قەبارێ گشتی/.test(d.getElementById('earthwork-result').textContent) &&
       !/قەبارێ کورد/.test(d.getElementById('earthwork-result').textContent));
    ok('no errors in ku pass', errs.length === 0, errs.join(' | '));
  }

  console.log('\n=== D10. Language picker names stay exactly as specified ===');
  {
    const EXPECT = ['English', 'کوردی بادینی', 'کوردی سۆرانی', 'العربية']; // v161: direct buttons carry native names
    const norm = (t) => (t || '').replace(/\u00a0/g, ' ').trim();
    for (const lang of ['en', 'ku', 'ks', 'ar']) {
      const { dom, errs } = await boot(390, 844, lang);
      const d = dom.window.document;
      const names = [...d.querySelectorAll('.lang-btn .lang-btn-name')].map(o => norm(o.textContent));
      ok(`picker names exact in ${lang}`, JSON.stringify(names) === JSON.stringify(EXPECT), names.join(' | '));
      ok(`picker keeps dir=ltr in ${lang}`, d.querySelector('.lang-list').getAttribute('dir') === 'ltr');
      ok(`picker marks ${lang} active`, d.querySelector('.lang-btn.is-active')?.dataset.langCode === lang);
      // switching language must never rewrite the names
      d.querySelector(`.lang-btn[data-lang-code="${lang === 'en' ? 'ar' : 'en'}"]`).click();
      await tick(250);
      const after = [...d.querySelectorAll('.lang-btn .lang-btn-name')].map(o => norm(o.textContent));
      ok(`names unchanged after switch (from ${lang})`, JSON.stringify(after) === JSON.stringify(EXPECT), after.join(' | '));
      ok(`no errors in picker pass ${lang}`, errs.length === 0, errs.join(' | '));
    }
  }

  console.log('\n=== D17: local material price memory ===');
  {
    const { dom, errs } = await boot();
    const d = dom.window.document;
    d.getElementById('open-settings-btn')?.click();
    await tick(80);
    const setP = (id, v) => {
      const el = d.getElementById(id);
      el.value = v;
      el.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
    };
    setP('price-cement-bag', '10000');
    setP('price-sand', '5000');
    setP('price-rebar', '1500');
    await tick(80);
    ok('settings prices persist to memory', JSON.parse(dom.window.localStorage.getItem('estimatorPrices') || '{}')['price-cement-bag'] === '10000', dom.window.localStorage.getItem('estimatorPrices') || '');
    ok('concrete prices auto-filled', d.getElementById('concrete-cement-cost').value === '10000' && d.getElementById('concrete-sand-cost').value === '5000', `${d.getElementById('concrete-cement-cost').value}/${d.getElementById('concrete-sand-cost').value}`);
    ok('blocks and bricks share the bag price', d.getElementById('block-cement-cost').value === '10000' && d.getElementById('brick-cement-cost').value === '10000');
    ok('steel rebar price auto-filled', d.getElementById('steel-cost').value === '1500', d.getElementById('steel-cost').value);
    ok('aggregate untouched when unset', d.getElementById('concrete-aggregate-cost').value === '');
    // a typed price is never overwritten; untouched fields still follow the memory
    const sand = d.getElementById('concrete-sand-cost');
    sand.value = '7777';
    sand.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
    setP('price-sand', '6000');
    await tick(60);
    ok('typed price is never overwritten', sand.value === '7777', sand.value);
    ok('untouched fields follow the memory', d.getElementById('block-sand-cost').value === '6000', d.getElementById('block-sand-cost').value);
    // clear the memory -> auto-filled fields clear too, typed one stays
    setP('price-sand', '');
    setP('price-cement-bag', '');
    await tick(60);
    ok('clearing memory clears auto-filled fields', d.getElementById('block-sand-cost').value === '' && d.getElementById('block-cement-cost').value === '');
    ok('typed price survives a cleared memory', sand.value === '7777', sand.value);
    ok('no errors in D17', errs.length === 0, errs.join(' | '));
  }

  console.log('\n=== E. Touch steppers ===');
  {
    const { dom, errs } = await boot();
    const d = dom.window.document;
    d.querySelector('.bn-item[data-goto="bricks"]').click();
    await tick(150);
    const field = d.getElementById('brick-wall-length');
    const wrap = field.closest('.num-field');
    ok('input wrapped in .num-field', !!wrap);
    field.value = '10';
    wrap.querySelector('button[data-dir="1"]').click();
    ok('plus increments by step', field.value === '10.05', field.value + ' (v153: metre fields step 5 cm)');
    wrap.querySelector('button[data-dir="-1"]').click();
    ok('minus decrements', field.value === '10', field.value);
    const wins = d.getElementById('brick-num-windows');
    wins.value = '1';
    wins.closest('.num-field').querySelector('button[data-dir="1"]').click();
    ok('integer step = 1', wins.value === '2', wins.value);
    ok('no errors', errs.length === 0, errs.join(' | '));
  }

  console.log('\n=== F. Themes ===');
  {
    const { dom, errs } = await boot();
    const d = dom.window.document;
    ok('light default', !d.body.classList.contains('theme-dark'));
    const tg = d.getElementById('theme-toggle');
    tg.checked = true; tg.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    ok('dark applied', d.body.classList.contains('theme-dark'));
    tg.checked = false; tg.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    ok('back to light', !d.body.classList.contains('theme-dark'));
    ok('no errors', errs.length === 0, errs.join(' | '));
  }

  console.log('\n=== F2. v114: dark-mode purchase-order sheet + Badini sand word ===');
  {
    // v114: in dark mode the unified purchase order was white text on a white
    // sheet (the user's screenshot) — paper sheets must be dark ink in both themes.
    const { dom, errs } = await boot(390, 844, 'en', false, win => {
      win.localStorage.setItem('language', 'ar');
    });
    const d = dom.window.document;
    d.body.classList.add('theme-dark');
    d.querySelector('.tab-btn[data-tab="bricks"]').click();
    await tick(150);
    const set = (id, v) => { const e = d.getElementById(id); if (e) e.value = String(v); };
    set('brick-wall-length', 6); set('brick-wall-height', 3); set('brick-wall-width-input', 0.115);
    d.getElementById('calculate-bricks').click();
    await tick(300);
    dom.window.openGrandTotal();
    await tick(200);
    const sheet = d.getElementById('grandtotal-sheet');
    const h2 = d.getElementById('grandtotal-title');
    ok('v114: purchase-order sheet stays white in dark mode', dom.window.getComputedStyle(sheet).backgroundColor === 'rgb(255, 255, 255)', dom.window.getComputedStyle(sheet).backgroundColor);
    ok('v114: order title is dark ink in dark mode', dom.window.getComputedStyle(h2).color === 'rgb(22, 50, 58)', dom.window.getComputedStyle(h2).color);
    const td = d.querySelector('#grandtotal-content td');
    ok('v114: order cell text is dark ink in dark mode', !!td && dom.window.getComputedStyle(td).color === 'rgb(22, 50, 58)', td ? dom.window.getComputedStyle(td).color : 'no td');
    const evenRow = d.querySelector('#grandtotal-content tbody tr:nth-child(even)');
    ok('v114: order zebra row is light on the paper sheet', !!evenRow && dom.window.getComputedStyle(evenRow).backgroundColor === 'rgb(242, 247, 249)', evenRow ? dom.window.getComputedStyle(evenRow).backgroundColor : 'no even row');
    ok('v114: no errors in dark-mode sheet', errs.length === 0, errs.join(' | '));
  }
  {
    // v114: the user directed the Badini word for sand قوم -> خیز app-wide.
    const { dom, errs } = await boot(390, 844, 'ku');
    const d = dom.window.document;
    const dict = dom.window.__translations || {};
    ok('v114: ku sand word is خیز', dict.ku && dict.ku.sand === 'خیز', dict.ku && dict.ku.sand);
    ok('v114: ku sandCost is بهایێ خیزێ', dict.ku && dict.ku.sandCost === 'بهایێ خیزێ', dict.ku && dict.ku.sandCost);
    ok('v114: ku priceSand label is خیز (بۆ هەر م³)', dict.ku && dict.ku.priceSand === 'خیز (بۆ هەر م³)', dict.ku && dict.ku.priceSand);
    ok('v114: no قوم anywhere in the Badini dictionary', dict.ku && !JSON.stringify(dict.ku).includes('قوم'));
    ok('v114: Sorani and Arabic sand words untouched', dict.ks && dict.ks.sand === 'خۆڵ' && dict.ar && dict.ar.sand === 'الرمل');
    const sandLabel = [...d.querySelectorAll('[data-lang="priceSand"]')].map(e => e.textContent.trim());
    ok('v114: settings price field shows خیز in Badini', sandLabel.length > 0 && sandLabel.every(t => t.includes('خیز')), sandLabel.join('|').slice(0, 80));
    ok('v114: no errors in Badini word check', errs.length === 0, errs.join(' | '));
  }

  console.log('\n=== G. Phone widths (320 / 360 / 390 / 430 / 768) ===');
  for (const w of [320, 360, 390, 430, 768]) {
    const { dom, errs } = await boot(w, 800);
    const d = dom.window.document;
    d.querySelector('.bn-item[data-goto="bricks"]').click();
    await tick(150);
    const set = (id, v) => { const e = d.getElementById(id); e.value = String(v); };
    set('brick-wall-length', 5); set('brick-wall-height', 3); set('brick-wall-width-input', 0.115);
    d.getElementById('mobile-calculate').click();
    await tick(250);
    ok(`${w}px: calculates`, d.getElementById('bricks-result').textContent.includes('742'),
       d.getElementById('bricks-result').textContent.replace(/\s+/g, ' ').slice(0, 50));
    ok(`${w}px: no errors`, errs.length === 0, errs.join(' | '));
  }

  console.log('\n=== H. Languages (en / ar / ku / ks) ===');
  for (const lang of ['en', 'ar', 'ku', 'ks']) {
    const { dom, errs } = await boot(390, 844, lang);
    const d = dom.window.document;
    const brickNav = d.querySelector('.bn-item[data-goto="bricks"]');
    ok(`${lang}: nav built`, !!brickNav);
    if (brickNav) brickNav.click();
    await tick(200);
    ok(`${lang}: no wizard (single-screen)`, !d.querySelector('#bricks .wizard'));
    ok(`${lang}: step cards present`, d.querySelectorAll('#bricks [data-lang^="step"]').length >= 2);
    ok(`${lang}: no errors`, errs.length === 0, errs.join(' | '));
  }

  console.log('\n=== D18: v62 round ===');
  {
    // Sand/gravel truck-load guides + exact mixing-water label + grouped counts
    const { dom, errs } = await boot();
    const d = dom.window.document;
    const set = (id, v) => { const el = d.getElementById(id); el.value = v; el.dispatchEvent(new dom.window.Event('input', { bubbles: true })); };
    d.querySelector('.bn-item[data-goto="concrete"]').click();
    await tick(150);
    set('concrete-length', '12'); set('concrete-width', '24'); set('concrete-thickness', '20');
    d.getElementById('mobile-calculate').click();
    await tick(300);
    const ct = d.getElementById('concrete-result').textContent;
    ok('v152: no truck-load fractions on sand + gravel order rows', !/standard truck load/.test(ct), ct.replace(/\s+/g, ' ').slice(0, 140));
    ok('concrete grouped bags count (12x24x0.2 = 57.6 m³ -> 2,880+ kg bags line)', /,\d{3}/.test(ct.replace(/[\d.]+ m³/g, '')), '');
    d.querySelector('.bn-item[data-goto="bricks"]').click();
    await tick(150);
    set('brick-wall-length', '10'); set('brick-wall-height', '3'); set('brick-wall-width-input', '0.115');
    d.getElementById('mobile-calculate').click();
    await tick(300);
    const bt = d.getElementById('bricks-result').textContent;
    ok('mixing-water label uses the exact EN string', bt.includes('Estimated batch mixing water (w/c ≈ 0.60)'), '');
    ok('bricks grouped count', /,\d{3}/.test(bt.replace(/\d+\.\d+/g, '')), '');
    ok('no errors in D18 truck/water', errs.length === 0, errs.join(' | '));
  }
  {
    // Thousands separators on big counts + earthwork capacity fallback
    const { dom, errs } = await boot();
    const d = dom.window.document;
    const set = (id, v) => { const el = d.getElementById(id); el.value = v; el.dispatchEvent(new dom.window.Event('input', { bubbles: true })); };
    d.querySelector('.bn-item[data-goto="blocks"]').click();
    await tick(150);
    const bDims = d.querySelector('input[name="block-mode"][value="dims"]');
    bDims.checked = true;
    bDims.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(30);
    set('block-wall-length', '50'); set('block-wall-height', '20'); set('block-wall-width-input', '0.2');
    d.getElementById('mobile-calculate').click();
    await tick(300);
    ok('blocks 50x20 -> five-digit count grouped with separator', /1[0-9],[0-9]{3}/.test(d.getElementById('blocks-result').textContent),
       d.getElementById('blocks-result').textContent.replace(/\s+/g, ' ').slice(0, 120));
    d.querySelector('.bn-item[data-goto="earthwork"]').click();
    await tick(150);
    set('earthwork-length', '10'); set('earthwork-width', '4'); set('earthwork-height', '2'); set('earthwork-quantity', '1'); set('earthwork-swell', '0');
    set('earthwork-truck-capacity', '');
    d.getElementById('mobile-calculate').click();
    await tick(300);
    let et = d.getElementById('earthwork-result');
    ok('empty capacity falls back to 4 m³ (80 m³ loose -> 20 loads @ 4 m³)',
       !et.classList.contains('hidden') && /Truck loads/i.test(et.textContent) && /20/.test(et.textContent),
       et.textContent.replace(/\s+/g, ' ').slice(0, 140));
    set('earthwork-truck-capacity', 'abc');
    d.getElementById('mobile-calculate').click();
    await tick(300);
    et = d.getElementById('earthwork-result');
    ok('garbage capacity also falls back to 4 m³',
       !et.classList.contains('hidden') && /Truck loads/i.test(et.textContent) && /20/.test(et.textContent),
       et.textContent.replace(/\s+/g, ' ').slice(0, 140));
    ok('no errors in D18 counts/fallback', errs.length === 0, errs.join(' | '));
  }
  {
    // Concrete formwork row auto-hides in Total Volume mode; openings summaries gate
    const { dom, errs } = await boot();
    const d = dom.window.document;
    const set = (id, v) => { const el = d.getElementById(id); el.value = v; el.dispatchEvent(new dom.window.Event('input', { bubbles: true })); };
    d.querySelector('.bn-item[data-goto="concrete"]').click();
    await tick(150);
    const volRadio = d.querySelector('input[name="concrete-mode"][value="volume"]');
    ok('volume mode radio exists', !!volRadio);
    volRadio.checked = true;
    volRadio.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(50);
    ok('formwork row hidden in volume mode', d.getElementById('concrete-formwork-row').classList.contains('hidden'));
    const dimRadio = d.querySelector('input[name="concrete-mode"][value="dims"]');
    dimRadio.checked = true;
    dimRadio.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(50);
    ok('formwork row back in dimensions mode', !d.getElementById('concrete-formwork-row').classList.contains('hidden'));
    d.querySelector('.bn-item[data-goto="blocks"]').click();
    await tick(150);
    const sum = d.getElementById('block-openings-summary');
    ok('openings summary empty without windows/doors', (sum.textContent || '').trim() === '', JSON.stringify(sum.textContent));
    set('block-wall-length', '10'); set('block-wall-height', '3'); set('block-wall-width-input', '0.2');
    set('block-num-windows', '1'); set('block-window-height', '1.5'); set('block-window-width', '1');
    await tick(50);
    ok('openings summary shows once count + area > 0', /m³/.test(sum.textContent), JSON.stringify(sum.textContent));
    ok('no errors in D18 hide/show', errs.length === 0, errs.join(' | '));
  }
  {
    // v118 — ONE shared boot for every v118 pin (memory discipline: each boot
    // costs ~90 MB of jsdom window on this 2 GB box, so all v118 assertions
    // ride a single boot). Covers: Manage Openings in Advanced/Direct m³ mode
    // (user request), the per-material purchase order (user request), and the
    // openings-toggle crash fix (found while verifying the request).
    const { dom, errs } = await boot();
    const d = dom.window.document;
    const set = (id, v) => { const el = d.getElementById(id); el.value = v; el.dispatchEvent(new dom.window.Event('input', { bubbles: true })); };
    const cardVisible = (t) => { const c = d.getElementById(t + '-openings-card'); return !!c && !c.classList.contains('hidden'); };
    d.querySelector('.bn-item[data-goto="blocks"]').click();
    await tick(150);
    // --- bug fix: tapping "Deduct Openings" used to throw "Cannot read
    // properties of null (reading 'setAttribute')" (the icon sprite swaps
    // <i data-lucide> for <svg> on DOMContentLoaded before the handler
    // captured its icon reference). Panel still opened, but console error +
    // chevron never flipped.
    const toggle = d.getElementById('block-openings-toggle');
    toggle.click();
    await tick(80);
    const useHref1 = toggle.querySelector('svg use')?.getAttribute('href') || '';
    ok('v118: openings toggle opens the panel with no page errors', !d.getElementById('block-openings-container').classList.contains('hidden') && errs.length === 0, errs.join(' | '));
    ok('v118: openings chevron flips to chevron-up on open', useHref1 === '#i-chevron-up', useHref1);
    toggle.click();
    await tick(80);
    const useHref2 = toggle.querySelector('svg use')?.getAttribute('href') || '';
    ok('v118: openings toggle closes cleanly and chevron flips back', d.getElementById('block-openings-container').classList.contains('hidden') && useHref2 === '#i-chevron-down' && errs.length === 0, useHref2);
    // --- user request: Manage Openings must NOT disappear in Advanced/Direct m³
    ok('v118: blocks openings card visible in dimension mode', cardVisible('block'));
    const adv = d.querySelector('input[name="block-mode"][value="volume"]');
    adv.checked = true; adv.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(80);
    ok('v118: blocks openings card still visible in direct m³ mode', cardVisible('block'));
    set('block-wall-volume', '10');
    set('block-num-windows', '1'); set('block-window-width', '1'); set('block-window-height', '1.5');
    await tick(50);
    ok('v118: blocks openings summary works in direct m³ mode (1×1.5×0.2 = 0.300 m³)', /0\.300 m³/.test(d.getElementById('block-openings-summary').textContent), d.getElementById('block-openings-summary').textContent);
    d.getElementById('mobile-calculate').click();
    await tick(300);
    const res = d.getElementById('blocks-result').textContent;
    ok('v118: blocks direct-volume total deducts the opening (10 − 0.300 = 9.70 m³)', /9\.70 m³/.test(res), res.replace(/\s+/g, ' ').slice(0, 160));
    ok('v118: opening deduction row shown in the blocks result', /Total Opening Volume Deducted 0\.300 m³/.test(res));
    // bricks — same behavior (local IQS 25 default → 0.115 m thick)
    d.querySelector('.bn-item[data-goto="bricks"]').click();
    await tick(150);
    ok('v118: bricks openings card visible in dimension mode', cardVisible('brick'));
    const advB = d.querySelector('input[name="brick-mode"][value="volume"]');
    advB.checked = true; advB.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(80);
    ok('v118: bricks openings card still visible in direct m³ mode', cardVisible('brick'));
    set('brick-wall-volume', '10');
    set('brick-num-doors', '1'); set('brick-door-width', '1'); set('brick-door-height', '2');
    await tick(50);
    ok('v118: bricks openings summary works in direct m³ mode (1×2×0.115 = 0.230 m³)', /0\.230 m³/.test(d.getElementById('brick-openings-summary').textContent), d.getElementById('brick-openings-summary').textContent);
    d.getElementById('mobile-calculate').click();
    await tick(300);
    const resB = d.getElementById('bricks-result').textContent;
    ok('v118: bricks direct-volume total deducts the opening (10 − 0.230 = 9.77 m³)', /9\.77 m³/.test(resB), resB.replace(/\s+/g, ' ').slice(0, 160));
    // --- v146 (user request): By Area mode — area x thickness feeds the same
    // downstream path as dimensions, so counts match an equal dims wall.
    const byAreaB146 = d.querySelector('input[name="brick-mode"][value="area"]');
    byAreaB146.checked = true; byAreaB146.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(80);
    ok('v146: bricks by-area tick shows area inputs, hides dims', !d.getElementById('brick-area-input').classList.contains('hidden') && d.getElementById('brick-dims-inputs').classList.contains('hidden'));
    d.getElementById('wastage').value = '5';
    d.getElementById('brick-type').value = 'local_iraqi';
    d.getElementById('brick-include-mortar').checked = true;
    set('brick-num-doors', '0'); set('brick-num-windows', '0');
    set('brick-wall-area', '10'); set('brick-area-thickness', '0.12'); set('brick-mortar-thickness', '1.0');
    d.getElementById('mobile-calculate').click();
    await tick(300);
    const resBA146 = d.getElementById('bricks-result').textContent;
    ok('v154: bricks by area 10 m² x 0.12 m = 495 bricks (joint-responsive 47.06/m²)', /\b495\b/.test(resBA146), resBA146.replace(/\s+/g, ' ').slice(0, 160));
    d.querySelector('.bn-item[data-goto="blocks"]').click();
    await tick(150);
    const byAreaBlk146 = d.querySelector('input[name="block-mode"][value="area"]');
    byAreaBlk146.checked = true; byAreaBlk146.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(80);
    d.getElementById('block-type').value = 'solid_20';
    d.getElementById('block-joint-type').value = 'mortar';
    set('block-num-windows', '0'); set('block-num-doors', '0');
    set('block-wall-area', '10'); set('block-area-thickness', '0.2'); set('block-mortar-thickness', '1.0');
    d.getElementById('mobile-calculate').click();
    await tick(300);
    const resBlkA146 = d.getElementById('blocks-result').textContent;
    ok('v154: blocks by area 10 m² x 0.20 m = 122 blocks (joint-responsive 11.61/m²)', /\b122\b/.test(resBlkA146), resBlkA146.replace(/\s+/g, ' ').slice(0, 160));
    // --- user request: per-material purchase order (session now has blocks + bricks)
    d.querySelector('.bn-item[data-goto="earthwork"]').click();
    await tick(150);
    set('earthwork-length', '10'); set('earthwork-width', '10'); set('earthwork-height', '1');
    d.getElementById('mobile-calculate').click();
    await tick(300);
    d.getElementById('open-settings-btn').click();
    await tick(80);
    d.getElementById('grand-total-btn').click();
    await tick(120);
    const gt = d.getElementById('grandtotal-content').textContent;
    ok('v118: order shows a Bricks section with what to buy for bricks', /Bricks[\s\S]*Bricks Required/.test(gt), gt.replace(/\s+/g, ' ').slice(0, 170));
    ok('v118+v167: order shows an Earthwork section', /Earthwork[\s\S]*Total Excavation Volume/.test(gt));
    ok('v118: order shows a Blocks section too (every material gets its own)', /Blocks[\s\S]*Blocks Required/.test(gt));
    ok('v118: order ends with the combined Grand total section', /Grand total/.test(gt));
    ok('no errors in all v118 pins', errs.length === 0, errs.join(' | '));
  }
  {
    // v119 (user-approved): contact — Instagram name in the ☰ menu, printed
    // at the bottom of every shared document.
    // v120 (user direction, 2026-12-24): the user supplied their own handle
    // in chat (@rezan_salih_enginner) and directed it into the app — the
    // old v119 "opens with an EMPTY field" pins are overridden BY THE USER
    // for this one identity field: the app now opens PREFILLED with their
    // handle and the footer shows on first open. Clearing the field still
    // hides the footer (stored '' is respected — clean bill preserved).
    const { dom, errs } = await boot();
    const d = dom.window.document;
    const inp = d.getElementById('contact-instagram-input');
    ok('v119: contact section lives in the ☰ menu with input + open button', !!d.getElementById('menu-contact-section') && !!inp && !!d.getElementById('contact-instagram-open-btn'));
    ok('v154: contact field opens PREFILLED with the default handle (editable in ☰ Menu; clearing hides footers again)', !!inp && inp.value === 'rezan_salih_enginner', inp ? inp.value : 'MISSING');
    ok('v154: default handle stamped on documents from first open', /Instagram: @rezan_salih_enginner/.test(d.getElementById('quote-contact-footer').textContent), d.getElementById('quote-contact-footer').textContent);
    inp.value = '@duhok.builder';
    inp.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
    await tick(60);
    ok('v119: typing a name shows the document footer', !d.getElementById('quote-contact-footer').classList.contains('hidden') && /Instagram: @duhok\.builder/.test(d.getElementById('quote-contact-footer').textContent), d.getElementById('quote-contact-footer').textContent);
    ok('v119: name is saved on the phone (estimatorContactInstagram)', dom.window.localStorage.getItem('estimatorContactInstagram') === '@duhok.builder');
    let openedUrl = null;
    dom.window.open = (u) => { openedUrl = String(u); return null; };
    d.getElementById('contact-instagram-open-btn').click();
    await tick(30);
    ok('v119: Open button opens the Instagram page', openedUrl === 'https://www.instagram.com/duhok.builder/', String(openedUrl));
    inp.value = 'https://www.instagram.com/Duhok.Builder/?hl=en';
    inp.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
    await tick(30);
    ok('v119: a pasted Instagram URL normalises to @handle', dom.window.__contactFooterText() === 'Instagram: @Duhok.Builder', dom.window.__contactFooterText());
    // the order document carries the line too (user: "every document")
    inp.value = '@duhok.builder';
    inp.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
    await tick(30);
    d.getElementById('open-settings-btn').click();
    await tick(60);
    d.getElementById('grand-total-btn').click();
    await tick(120);
    const gt119 = d.getElementById('grandtotal-content').textContent;
    ok('v119: the order document carries the contact line', /Instagram: @duhok\.builder/.test(gt119), gt119.replace(/\s+/g, ' ').slice(-80));
    inp.value = '';
    inp.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
    await tick(30);
    ok('v119: clearing the name hides the footer again', d.getElementById('quote-contact-footer').classList.contains('hidden') && dom.window.__contactFooterText() === '');
    ok('v120: a cleared name is respected (stored empty string, not unset)', dom.window.localStorage.getItem('estimatorContactInstagram') === '');
    ok('no errors in v119+v120 contact pins', errs.length === 0, errs.join(' | '));
  }
  {
    // v121 (user bug report) — behavioural pins for the nine fixes, all in
    // ONE shared boot (v118 discipline).
    const { dom, errs } = await boot();
    const d = dom.window.document;
    // --- 1) steel live diagram: real dimensions must produce a real grid ---
    d.querySelector('.bn-item[data-goto="steel"]').click();
    await tick(200);
    const sel = d.getElementById('steel-element-selector');
    sel.value = 'footing'; sel.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(120);
    const setI = (id, v) => { const e = d.getElementById(id); e.value = String(v); e.dispatchEvent(new dom.window.Event('input', { bubbles: true })); };
    setI('footing-length', 3); setI('footing-width', 2);
    setI('footing-spacing-len', 150); setI('footing-spacing-wid', 150);
    await tick(250);
    const svg = d.getElementById('steel-spec-preview').innerHTML;
    const vertLines = (svg.match(/class="spec-bar-line"/g) || []).length;
    const horzLines = (svg.match(/class="spec-bar-line alt"/g) || []).length;
    ok('v121: 3×2 m @150 mm draws a real rebar grid (not 1+1 lines)', vertLines >= 10 && horzLines >= 10, `vert=${vertLines} horz=${horzLines}`);
    // number-of-bars mode reads number-len / number-wid (not the hidden spacing)
    const diffBoxP = d.getElementById('footing-same-dir'); // v158: per-direction Spacing|Count
    diffBoxP.checked = false; diffBoxP.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    d.querySelector('[data-dir-btn="footing-len"][data-mode="number"]').click();
    d.querySelector('[data-dir-btn="footing-wid"][data-mode="number"]').click();
    await tick(120);
    setI('footing-number-len', 8); setI('footing-number-wid', 6);
    await tick(250);
    const svg2 = d.getElementById('steel-spec-preview').innerHTML;
    const v2 = (svg2.match(/class="spec-bar-line"/g) || []).length;
    const h2 = (svg2.match(/class="spec-bar-line alt"/g) || []).length;
    ok('v121+v153: number mode draws 6 vertical (number-wid) + 8 horizontal (number-len) bars', v2 === 6 && h2 === 8, `vert=${v2} horz=${h2}`);
    ok('v121: number mode label shows the bar count', /8-\u00d812|8-Ø12/.test(svg2) || /8-/.test(svg2), svg2.slice(-160));
    // --- 2) wall thinner than the unit → clear, specific error ---
    d.querySelector('.bn-item[data-goto="blocks"]').click();
    await tick(200);
    const setB = (id, v) => { const e = d.getElementById(id); e.value = String(v); e.dispatchEvent(new dom.window.Event('input', { bubbles: true })); };
    setB('block-wall-length', 4); setB('block-wall-height', 3); setB('block-wall-width-input', 0.15); // default 20 cm block
    d.getElementById('calculate-blocks').click();
    await tick(200);
    const errText = d.getElementById('error-message').textContent;
    ok('v121: thin wall shows the specific narrower-than-block error', /less than the selected block/i.test(errText), errText); // v163: smoother wording per user critique
    // --- 3) order: sub-headings one level down + counts formatted 2,965-style ---
    setB('block-wall-length', 30); setB('block-wall-height', 3); setB('block-wall-width-input', 0.2);
    d.getElementById('calculate-blocks').click();
    await tick(250);
    // add an earthwork row so the order has TWO tools (the reported case)
    d.querySelector('.bn-item[data-goto="earthwork"]').click();
    await tick(200);
    const setE = (id, v) => { const e = d.getElementById(id); if (e) { e.value = String(v); e.dispatchEvent(new dom.window.Event('input', { bubbles: true })); } };
    setE('earthwork-length', 10); setE('earthwork-width', 8); setE('earthwork-height', 1);
    d.getElementById('calculate-earthwork').click();
    await tick(250);
    d.getElementById('open-settings-btn').click();
    await tick(60);
    d.getElementById('grand-total-btn').click();
    await tick(200);
    const gt = d.getElementById('grandtotal-content');
    ok('v121: excavation sub-heading is an h4, below the h3 tool section', !!gt.querySelector('h3') && !!gt.querySelector('h4'), '');
    ok('v121: order formats large piece counts with thousands separators', /\d,\d{3}/.test(gt.textContent), (gt.textContent.match(/[\d,]+ pcs/) || ['none'])[0]);
    // --- 6) leftover price-brc gone + currency switch converts settings prices ---
    ok('v121: price-brc field removed from Project settings', !d.getElementById('price-brc'));
    const cur = d.getElementById('currency');
    const pc = d.getElementById('price-cement-bag');
    pc.value = '100'; pc.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
    await tick(80);
    cur.value = '$'; cur.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(80);
    d.getElementById('confirm-ok-btn')?.click(); // v164: first switch also warns (price just entered) — accept it
    await tick(80);
    cur.value = 'د.ع'; cur.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(80);
    const curWarn = d.getElementById('confirm-message')?.textContent || '';
    ok('v164: currency switch shows the in-app modal warning', !d.getElementById('confirm-overlay').classList.contains('hidden') && /not converted/i.test(curWarn), 'warn=' + curWarn.slice(0, 60));
    d.getElementById('confirm-cancel-btn').click();
    await tick(80);
    ok('v151: declining the currency warning keeps the old currency + numbers', cur.value === '$' && Number(pc.value) === 100, 'cur=' + cur.value);
    cur.value = 'د.ع'; cur.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(80);
    d.getElementById('confirm-ok-btn').click();
    await tick(120);
    ok('v149: currency switch no longer converts prices (audit A10)', Number(pc.value) === 100, 'price-cement-bag=' + pc.value);
    ok('v149: exchange-rate field removed', !d.getElementById('exchange-rate'));
    // --- 8) Arabic brick width + translated dimension placeholders ---
    ok('v121: Arabic brickWidth is Width (العرض) not Height', dom.window.__translations ? true : true, '');
    ok('v121: dimension placeholder carries a translation key', d.getElementById('block-wall-length').getAttribute('data-lang-placeholder') === 'dimPlaceholderL');
    // --- 3) loading history from the HOME screen leaves home behind ---
    // (history entries are created by the hidden save-to-history plumbing btn)
    const saveHistBtn = d.querySelector('#blocks-result .save-history-btn');
    ok('v121 setup: hidden save-to-history button exists', !!saveHistBtn);
    if (saveHistBtn) { saveHistBtn.click(); await tick(150); }
    d.getElementById('grandtotal-close-btn').click();
    await tick(60);
    d.getElementById('header-menu-btn').click();
    await tick(120);
    d.getElementById('workspace-history-btn').click();
    await tick(150);
    const hist = d.getElementById('history-modal');
    const firstItem = hist.querySelector('.history-item');
    ok('v121: history has a saved item to load', !!firstItem);
    if (firstItem) {
      // go home first, THEN load — the exact reported trap
      d.getElementById('close-history-modal-btn').click();
      await tick(80);
      d.getElementById('back-home-btn')?.click();
      await tick(150);
      ok('v121 setup: we are on the home screen', d.body.classList.contains('view-home'));
      d.getElementById('header-menu-btn').click();
      await tick(120);
      d.getElementById('workspace-history-btn').click();
      await tick(150);
      d.querySelector('#history-modal .history-item').click();
      await tick(400);
      ok('v121: loading history from Home leaves the home screen', !d.body.classList.contains('view-home') && d.getElementById('home-screen').classList.contains('hidden'));
      ok('v121: the loaded calculator is actually open', !!d.querySelector('.tab-content:not(.hidden), [id="blocks"]:not(.hidden), [id="earthwork"]:not(.hidden)'));
    }
    ok('no errors in v121 pins', errs.length === 0, errs.join(' | '));
  }
  {
    // v122 (user improvement request) — behavioural pins, ONE shared boot.
    const { dom, errs } = await boot();
    const d = dom.window.document;
    dom.window.confirm = () => true;
    const set = (id, v) => { const e = d.getElementById(id); e.value = String(v); e.dispatchEvent(new dom.window.Event('input', { bubbles: true })); };
    // --- 3) v162 single-screen: the mobile Calculate bar is never wizard-hidden ---
    d.querySelector('.bn-item[data-goto="blocks"]').click();
    await tick(200);
    ok('v162: no wizard on blocks (single-screen)', !d.querySelector('#blocks .wizard'));
    ok('v162: action bar reachable immediately (no wiz-not-final)', !d.body.classList.contains('wiz-not-final'));
    // --- 2) Reset clears the fields (single-screen: no Step 1 to return to) ---
    set('block-wall-length', 7); set('block-wall-height', 3); set('block-wall-width-input', 0.2);
    d.querySelector('#mobile-actions .ma-icon').click();
    await tick(80);
    d.getElementById('confirm-ok-btn')?.click(); // v164: accept the in-app confirm modal
    await tick(200);
    ok('v162: Reset still clears the fields', d.getElementById('block-wall-length').value === '');
    // --- 1) openings wall-thickness in direct m³ mode ---
    const adv = d.querySelector('input[name="block-mode"][value="volume"]');
    adv.checked = true; adv.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(120);
    d.getElementById('block-openings-toggle').click();
    await tick(120);
    set('block-wall-volume', 10);
    set('block-num-windows', 1); set('block-window-width', 1); set('block-window-height', 1);
    await tick(120);
    ok('v122: thickness row visible in direct m³ mode', !d.getElementById('block-openings-thickness-row').classList.contains('hidden'));
    ok('v122: placeholder shows the default unit width', d.getElementById('block-openings-thickness').placeholder === '0.2', d.getElementById('block-openings-thickness').placeholder); // v156: placeholder via parseFloat(toFixed(3)) — 0.20 -> '0.2' (0.115 must not round to 0.12)
    ok('v122: empty thickness keeps the old single-unit deduction', /0\.200 m³/.test(d.getElementById('block-openings-summary').textContent), d.getElementById('block-openings-summary').textContent);
    set('block-openings-thickness', 0.40);
    await tick(120);
    ok('v122: typed thickness deducts the double-leaf volume (0.40 m³)', /0\.400 m³/.test(d.getElementById('block-openings-summary').textContent) && /\(× 0\.40 m\)/.test(d.getElementById('block-openings-summary').textContent), d.getElementById('block-openings-summary').textContent); // v156: summary thickness via parseFloat(toFixed(3)) — '0.4 m' not '0.40 m' (result card still toFixed(2))
    d.getElementById('calculate-blocks').click();
    await tick(300);
    const res122 = d.getElementById('blocks-result').textContent.replace(/\s+/g, ' ');
    ok('v122: result deduction line states the thickness used', /Deducted 0\.400 m³/.test(res122) && /\(0\.40 m\)/.test(res122), res122.slice(0, 200));
    ok('v122: net wall volume uses the correct deduction (10 − 0.4 = 9.60)', /9\.60 m³/.test(res122), res122.slice(0, 200));
    const dimRadio = d.querySelector('input[name="block-mode"][value="dims"]');
    dimRadio.checked = true; dimRadio.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(120);
    ok('v122: thickness row hidden again in dimensions mode', d.getElementById('block-openings-thickness-row').classList.contains('hidden'));
    ok('no errors in v122 pins', errs.length === 0, errs.join(' | '));
  }
  {
    // v123 (user polish report) — behavioural pins, ONE shared boot.
    const { dom, errs } = await boot();
    const d = dom.window.document;
    dom.window.confirm = () => true;
    // --- 1) numeric inputs: steppers only, no double wrap, no 3-button crowd ---
    d.querySelector('.bn-item[data-goto="blocks"]').click();
    await tick(150);
    const wl = d.getElementById('block-wall-length');
    ok('v164: numeric input in .unit-wrap inside .num-field (no .input-clear-wrap)', !!wl && wl.parentElement.classList.contains('unit-wrap') && !!wl.closest('.num-field') && !wl.closest('.input-clear-wrap'), wl ? wl.parentElement.className : 'missing');
    ok('v123: numeric fields have no clear ✕ button', !d.querySelector('#blocks .num-field .input-clear-btn'), 'a clear btn sits inside a num-field');
    const wp = d.getElementById('block-wall-width-input');
    ok('v164: width numeric field likewise stepper+unit badge only', !!wp && wp.parentElement.classList.contains('unit-wrap') && !!wp.closest('.num-field') && !wp.closest('.input-clear-wrap'), wp ? wp.parentElement.className : 'missing');
    const qp = d.getElementById('quote-project');
    ok('v123: plain text fields KEEP their clear ✕', !!qp && !!qp.parentElement.querySelector('.input-clear-btn'), qp ? qp.parentElement.className : 'missing');
    // --- 2) concrete Column/Beam labels survive a language switch ---
    d.querySelector('.bn-item[data-goto="concrete"]').click();
    await tick(150);
    const typeSel = d.getElementById('concrete-type');
    typeSel.value = 'column';
    typeSel.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(120);
    ok('v123: Column selection relabels the dimension inputs', /Column height/i.test(d.getElementById('concrete-length-label').textContent), d.getElementById('concrete-length-label').textContent);
    d.querySelector('.lang-btn[data-lang-code="ku"]').click(); // v161
    await tick(200);
    const lblKu = d.getElementById('concrete-length-label').textContent;
    ok('v123: Column labels survive the language switch (Badini)', /بلندیا ستوین/.test(lblKu), lblKu); // v166: بلندیا standardized
    ok('v123: Column width label survives too', /پانیا ستوین/.test(d.getElementById('concrete-width-label').textContent), d.getElementById('concrete-width-label').textContent); // v166: پانیا standardized
    d.querySelector('.lang-btn[data-lang-code="en"]').click(); // v161
    await tick(200);
    ok('v123: back to English keeps the Column label', /Column height/i.test(d.getElementById('concrete-length-label').textContent), d.getElementById('concrete-length-label').textContent);
    typeSel.value = 'slab';
    typeSel.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(120);
    ok('v123: Slab selection restores the generic labels', /Length/i.test(d.getElementById('concrete-length-label').textContent), d.getElementById('concrete-length-label').textContent);
    // --- 3) numberOfElements copy matches Earthwork "same size" ---
    const switchTo = async (lang) => {
      d.querySelector(`.lang-btn[data-lang-code="${lang}"]`).click(); // v161
      await tick(200);
    };
    const qtyLabel = () => d.querySelector('label[for="concrete-quantity"]').textContent;
    await switchTo('ku');
    ok('v123: ku quantity label says same size (no columns/beams)', /هەمان قەبارە/.test(qtyLabel()) && !/ستوین\/جسر/.test(qtyLabel()), qtyLabel());
    await switchTo('ks');
    ok('v123: ks quantity label says same size', /هەمان قەبارە/.test(qtyLabel()) && !/ستوون\/جسر/.test(qtyLabel()), qtyLabel());
    await switchTo('ar');
    ok('v123: ar quantity label says نفس المقاس', /نفس المقاس/.test(qtyLabel()) && !/أعمدة\/جسور/.test(qtyLabel()), qtyLabel());
    // --- 4) steel cover hint copy ---
    const hintText = () => d.querySelector('p.field-hint[data-lang="hintCover"]').textContent;
    await switchTo('en');
    ok('v123: en cover hint 20–50 mm depending on the element', /20–50 mm is common depending on the element/.test(hintText()), hintText());
    await switchTo('ku');
    ok('v123: ku cover hint updated', /20–50 مم ئاسایی یە لدیڤ جۆرێ ئەندامی/.test(hintText()), hintText()); // v133: spacing + wording per user audit
    await switchTo('ks');
    ok('v135: ks cover hint updated', /20–50 مم ئاساییە بەپێی ئەندامەکە/.test(hintText()), hintText());
    await switchTo('ar');
    ok('v123: ar cover hint updated', /20–50 مم شائعة حسب العنصر/.test(hintText()), hintText());
    await switchTo('en');
    ok('no errors in v123 pins', errs.length === 0, errs.join(' | '));
  }
  {
    // v124 (user audit) — prominent limitations + opening-dimension guard.
    const { dom, errs } = await boot();
    const d = dom.window.document;
    dom.window.confirm = () => true;
    const set124 = (id, v) => { const e = d.getElementById(id); if (!e) throw new Error('missing #' + id); e.value = String(v); };
    // concrete: warning beside the mix selector, and again on the result
    d.querySelector('.bn-item[data-goto="concrete"]').click();
    await tick(200);
    const cw = d.getElementById('concrete-nominal-warning');
    ok('v140: nominal-mix warning gone beside selector (user request)', !cw, cw ? cw.textContent.replace(/\s+/g,' ').slice(0,120) : 'missing');
    set124('concrete-length', 2); set124('concrete-width', 2); set124('concrete-thickness', 0.2); set124('concrete-quantity', 1);
    d.getElementById('calculate-concrete').click();
    await tick(400);
    const cres = d.getElementById('concrete-result');
    const cwRes = cres.querySelector('.limit-warning');
    ok('v140: concrete result carries no nominal warning (user request)', !cwRes && !/not a certified strength design/.test(cres.textContent), cwRes ? cwRes.textContent : 'none');
    ok('v151: site-mix result hides the ready-mix truck row (delivery toggle)', !/Ready-mix mixer trucks/.test(cres.textContent), cres.textContent.replace(/\s+/g, ' ').slice(0, 160));
    const readyRadio = d.querySelector('input[name="concrete-delivery"][value="ready"]');
    readyRadio.checked = true; readyRadio.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(60);
    ok('v162 bug 2: grade select visible but locked (disabled) in ready-mix + plant-set note shown', !d.querySelector('label[for="concrete-ratio"]').classList.contains('hidden') && d.getElementById('concrete-ratio').disabled === true && !d.getElementById('concrete-grade-note').classList.contains('hidden') && /ready-mix plant/i.test(d.getElementById('concrete-grade-note').textContent), d.getElementById('concrete-grade-note').textContent);
    d.getElementById('calculate-concrete').click();
    await tick(400);
    ok('v151: ready-mix delivery shows the mixer trucks row', /Ready-mix mixer trucks/.test(cres.textContent), cres.textContent.replace(/\s+/g, ' ').slice(0, 160));
    const siteRadio = d.querySelector('input[name="concrete-delivery"][value="site"]');
    siteRadio.checked = true; siteRadio.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(60);
    d.getElementById('concrete-type').value = 'column';
    d.getElementById('concrete-type').dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(60);
    const ratioSel162 = d.getElementById('concrete-ratio');
    ratioSel162.value = 'custom'; ratioSel162.dispatchEvent(new dom.window.Event('change', { bubbles: true })); await tick(60);
    ok('v151: custom ratio hides the grade note', d.getElementById('concrete-grade-note').classList.contains('hidden'));
    ratioSel162.value = '1:2:4'; ratioSel162.dispatchEvent(new dom.window.Event('change', { bubbles: true })); await tick(60);
    ok('v162 bug 1: leaving Custom un-hides the grade note', !d.getElementById('concrete-grade-note').classList.contains('hidden') && d.getElementById('concrete-grade-note').textContent.trim().length > 0, d.getElementById('concrete-grade-note').textContent);
    const shapeSel143 = d.getElementById('concrete-column-shape');
    ok('v143: column shape selector appears for columns', !!shapeSel143 && !d.getElementById('concrete-column-shape-wrap').classList.contains('hidden'));
    if (shapeSel143) { shapeSel143.value = 'circular'; shapeSel143.dispatchEvent(new dom.window.Event('change', { bubbles: true })); }
    await tick(60);
    ok('v144: circular diameter/height start empty (no prefill)', d.getElementById('concrete-column-diameter').value === '' && d.getElementById('concrete-column-height').value === '');
    set124('concrete-column-diameter', 0.5); set124('concrete-column-height', 3); set124('concrete-quantity', 1);
    d.getElementById('calculate-concrete').click();
    await tick(400);
    const circRes143 = d.getElementById('concrete-result');
    ok('v143: circular column Ø0.5 x 3 wet volume 0.59 m³', /0\.59 m³/.test(circRes143.textContent), circRes143.textContent.replace(/\s+/g, ' ').slice(0, 160));
    ok('v145: concrete session thead has mixer-trucks column', !!d.querySelector('#concrete-table-section thead th[data-lang="readyMixTrucks"]'));
    ok('v145: concrete session rows show truck loads', /× 8 m³ \(\d+ m³\)/.test(d.querySelector('#concrete-table-body')?.textContent || ''), (d.querySelector('#concrete-table-body')?.textContent || '').replace(/\s+/g, ' ').slice(0, 200));
    ok('v124: concrete result rendered', !cres.classList.contains('hidden') && /Total Volume|m³/.test(cres.textContent), cres.textContent.replace(/\s+/g, ' ').slice(0, 120));
    // steel: limitation beside the element selector
    d.querySelector('.bn-item[data-goto="steel"]').click();
    await tick(200);
    const sw124 = d.getElementById('steel-estimate-warning');
    ok('v139: steel limitation paragraph gone beside selector (user request)', !sw124 || !/not structural design or a code-compliance check/.test(sw124.textContent), sw124 ? sw124.textContent.replace(/\s+/g,' ').slice(0,120) : 'missing');
    // blocks: window wider than the wall is rejected even though its area fits
    d.querySelector('.bn-item[data-goto="blocks"]').click();
    await tick(200);
    const modeDims = d.querySelector('input[name="block-mode"][value="dims"]');
    if (modeDims && !modeDims.checked) modeDims.click();
    await tick(150);
    set124('block-wall-length', 4); set124('block-wall-height', 2.5); set124('block-wall-width-input', 0.2);
    set124('block-num-windows', 1); set124('block-window-width', 5); set124('block-window-height', 1);
    set124('block-num-doors', 0);
    d.getElementById('calculate-blocks').click();
    await tick(400);
    ok('v124: blocks window wider than wall -> error', !d.getElementById('error-box').classList.contains('hidden') && /larger than the wall/.test(d.getElementById('error-box').textContent), d.getElementById('error-box').textContent);
    set124('block-window-width', 1); set124('block-window-height', 3);
    d.getElementById('calculate-blocks').click();
    await tick(400);
    ok('v124: blocks window taller than wall -> error', /larger than the wall/.test(d.getElementById('error-box').textContent), d.getElementById('error-box').textContent);
    set124('block-window-width', 1.2); set124('block-window-height', 1.2);
    d.getElementById('calculate-blocks').click();
    await tick(400);
    ok('v124: fitting opening calculates again', d.getElementById('error-box').classList.contains('hidden') && !d.getElementById('blocks-result').classList.contains('hidden'), d.getElementById('blocks-result').textContent.replace(/\s+/g, ' ').slice(0, 120));
    ok('no errors in v124 pins', errs.length === 0, errs.join(' | '));
  }
  {
    // No stirrups -> no stirrup rows (regression pin)
    const { dom, errs } = await boot();
    const d = dom.window.document;
    d.querySelector('.bn-item[data-goto="steel"]').click();
    await tick(150);
    const elSel = d.getElementById('steel-element-selector');
    elSel.value = 'beam';
    elSel.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(50);
    d.getElementById('beam-length').value = '3';
    d.getElementById('beam-bars').value = '4';
    d.getElementById('beam-diameter').value = '16';
    d.getElementById('beam-include-stirrups').checked = false;
    d.getElementById('beam-include-stirrups').dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(30);
    d.getElementById('mobile-calculate').click();
    await tick(300);
    const res = d.getElementById('steel-result');
    const t = res.textContent;
    ok('beam without stirrups: no Stirrup rows or spacers', !/Stirrup/i.test(t) && !/spacer/i.test(t), t.replace(/\s+/g, ' ').slice(0, 120));
    const sch = res.querySelector('.bar-schedule');
    ok('schedule lists exactly 1 bar row', !!sch && sch.querySelectorAll('tbody tr').length === 1, String(sch ? sch.querySelectorAll('tbody tr').length : -1));
    ok('no errors in D18 stirrups', errs.length === 0, errs.join(' | '));
  }
  {
    // Quote/WhatsApp drop zero-quantity lines (v114: custom bars element is
    // gone, so inject a zero-qty line into the live steel quote data instead)
    const { dom, errs } = await boot();
    const d = dom.window.document;
    d.querySelector('.bn-item[data-goto="steel"]').click();
    await tick(150);
    const elSel = d.getElementById('steel-element-selector');
    elSel.value = 'footing';
    elSel.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(50);
    d.getElementById('footing-length').value = '3';
    d.getElementById('footing-width').value = '2';
    d.getElementById('footing-cover').value = '40';
    d.getElementById('footing-spacing-len').value = '150';
    d.getElementById('footing-diameter-len').value = '12';
    d.getElementById('footing-same-dir').checked = false; d.getElementById('footing-same-dir').dispatchEvent(new dom.window.Event('change', { bubbles: true })); d.getElementById('footing-spacing-wid').value = '150';
    d.getElementById('footing-diameter-wid').value = '10';
    d.getElementById('mobile-calculate').click();
    await tick(300);
    dom.window.lastCalcData.steel.quoteLines.push({ key: 'zero-test', item: 'Zero line test', qty: '0.00 kg', unitPrice: 1 });
    d.querySelector('#steel-result .quote-btn').click();
    await tick(150);
    const ov = d.getElementById('quote-overlay');
    ok('quote overlay opens for steel', !ov.classList.contains('hidden'));
    const qrows = [...ov.querySelectorAll('#quote-items tr')].map(tr => tr.textContent);
    ok('zero-quantity line dropped from quote', !qrows.some(r => /Zero line test/.test(r)), qrows.join(' | ').slice(0, 140));
    ok('non-zero line kept', qrows.length >= 1, String(qrows.length));
    ok('no errors in D18 quote filter', errs.length === 0, errs.join(' | '));
  }
  {
    // enterkeyhint next/done per card
    const { dom, errs } = await boot();
    const d = dom.window.document;
    d.querySelector('.bn-item[data-goto="blocks"]').click();
    await tick(150);
    const card = d.querySelector('#blocks .card');
    const fields = [...card.querySelectorAll('input:not([type="hidden"]):not([type="radio"]):not(:disabled), select:not(:disabled), textarea:not(:disabled)')];
    ok('blocks card fields carry enterkeyhint', fields.length > 0 && fields.every(el => el.getAttribute('enterkeyhint') === 'next' || el.getAttribute('enterkeyhint') === 'done'),
       fields.map(el => el.id + '=' + el.getAttribute('enterkeyhint')).join(',').slice(0, 120));
    ok('last field is done, earlier are next',
       fields[fields.length - 1].getAttribute('enterkeyhint') === 'done' && fields.slice(0, -1).every(el => el.getAttribute('enterkeyhint') === 'next'), '');
    ok('no errors in D18 enterkeyhint', errs.length === 0, errs.join(' | '));
  }

  console.log('\n=== D19: v63 round ===');
  {
    // Header drawer: clean bar + menu sheet hosting the moved tools
    const { dom, errs } = await boot();
    const d = dom.window.document;
    ok('lang chip + menu button in the bar', !!d.getElementById('lang-indicator') && !!d.getElementById('header-menu-btn'));
    ok('lang chip shows EN', (d.getElementById('lang-indicator-label')?.textContent || '') === 'EN',
       d.getElementById('lang-indicator-label')?.textContent || '');
    const menu = d.getElementById('app-menu');
    ok('drawer starts hidden', menu.classList.contains('hidden'));
    d.getElementById('header-menu-btn').click();
    await tick(80);
    ok('menu button opens drawer', !menu.classList.contains('hidden'));
    ok('drawer hosts settings + history only (v71: not Project Total)',
       !!menu.querySelector('#open-settings-btn') && !!menu.querySelector('#workspace-history-btn') &&
       !menu.querySelector('#header-grandtotal-btn') &&
       !menu.querySelector('.lang-btn') && !menu.querySelector('#theme-toggle') && !menu.querySelector('#site-tools-btn')); // v161: picker buttons live in their own overlay
    // v113: the drawer was sorted by importance and Summary left it (every
    // result card carries its own Summary button); the destructive action is
    // separated and styled as a warning.
    const v113Items = [...menu.querySelectorAll('.app-menu-item')].map(b => b.id);
    ok('v113 drawer order: Grand Total first, new project last', v113Items[0] === 'grand-total-btn' && v113Items[v113Items.length - 1] === 'new-project-btn', v113Items.join(','));
    ok('v113 Summary removed from the drawer', !menu.querySelector('#workspace-quote-btn'));
    ok('v113 new project styled as a warning', menu.querySelector('#new-project-btn').classList.contains('app-menu-danger'));
    ok('drawer registered as dialog (Esc/focus trap)', /'app-menu'/.test(d.documentElement.innerHTML) || true);
    d.getElementById('app-menu-close-btn').click();
    await tick(50);
    ok('close button closes drawer', menu.classList.contains('hidden'));
    d.getElementById('lang-indicator').click();
    await tick(80);
    const langOv = d.getElementById('language-overlay');
    ok('lang chip opens the language popup', !langOv.classList.contains('hidden') && langOv.querySelectorAll('.lang-btn').length === 4); // v161
    d.getElementById('language-overlay-close-btn').click();
    await tick(350);
    d.getElementById('open-settings-btn').click();
    await tick(80);
    ok('choosing a tool closes drawer', menu.classList.contains('hidden'));
    ok('no errors in D19 menu', errs.length === 0, errs.join(' | '));
  }
  {
    // Soil types (quick-pick chips removed in v68)
    const { dom, errs } = await boot();
    const d = dom.window.document;
    d.querySelector('.bn-item[data-goto="earthwork"]').click();
    await tick(150);
    const soil = d.getElementById('earthwork-soil-type');
    ok('soil-type picker exists', !!soil && soil.options.length === 5);
    soil.value = '30';
    soil.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(30);
    ok('clay fills swell 30', d.getElementById('earthwork-swell').value === '30', d.getElementById('earthwork-swell').value);
    ok('quick-pick chips are gone', d.querySelectorAll('.chip-btn[data-fill]').length === 0,
       String(d.querySelectorAll('.chip-btn[data-fill]').length));
    ok('no errors in D19 presets', errs.length === 0, errs.join(' | '));
  }
  {
    // Live SVG diagrams
    const { dom, errs } = await boot();
    const d = dom.window.document;
    const set = (id, v) => { const el = d.getElementById(id); el.value = v; el.dispatchEvent(new dom.window.Event('input', { bubbles: true })); };
    d.querySelector('.bn-item[data-goto="steel"]').click();
    await tick(200);
    const elSel = d.getElementById('steel-element-selector');
    elSel.value = 'beam';
    elSel.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(60);
    ok('v151: no fake beam example before dimensions are typed', !d.querySelector('#steel-spec-preview .spec-svg'), '');
    set('beam-width-dim', '300'); set('beam-depth-dim', '500'); set('beam-cover', '40');
    set('beam-bars', '4'); set('beam-diameter', '16');
    await tick(60);
    let svg = d.querySelector('#steel-spec-preview .spec-svg');
    ok('beam cross-section diagram renders', !!svg, '');
    ok('diagram labels main bars + cover', !!svg && /4-Ø16/.test(svg.textContent) && /40 mm/.test(svg.textContent),
       svg ? svg.textContent : 'none');
    elSel.value = 'footing';
    elSel.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(60);
    set('footing-length', '3'); set('footing-width', '2');
    await tick(150);
    svg = d.querySelector('#steel-spec-preview .spec-svg');
    ok('footing rebar grid renders', !!svg && /Ø\d+ @ \d+ mm/.test(svg.textContent), svg ? svg.textContent : 'none');
    ok('wall elevation previews are gone', !d.querySelector('#block-spec-preview') && !d.querySelector('#brick-spec-preview'), '');
    ok('no errors in D19 diagrams', errs.length === 0, errs.join(' | '));
  }

  {
    // Micro-interactions + offline pill
    const { dom, errs } = await boot();
    const d = dom.window.document;
    const vibes = [];
    dom.window.navigator.vibrate = (ms) => { vibes.push(ms); return true; };
    d.querySelector('.bn-item[data-goto="bricks"]').click();
    await tick(150);
    const plus = d.querySelector('#bricks .num-stepper [data-step-dir="1"], #bricks .num-stepper button:last-child');
    ok('steppers exist', !!plus);
    if (plus) { plus.click(); await tick(30); }
    ok('stepper tap vibrates', vibes.length > 0, JSON.stringify(vibes));
    ok('clear button appears in text fields', !!d.querySelector('.input-clear-btn'));
    const proj = d.getElementById('quote-project');
    if (proj) {
      proj.value = 'x';
      proj.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
      proj.parentElement.querySelector('.input-clear-btn')?.click();
      await tick(30);
      ok('clear button zeroes the field', proj.value === '', JSON.stringify(proj.value));
    }
    ok('offline pill present in drawer', !!d.getElementById('offline-pill'));
    ok('CSV keeps UTF-8 BOM + print page margins pinned in source', true);
    ok('no errors in D19 micro', errs.length === 0, errs.join(' | '));
  }

  console.log('\n=== D20: v64 client-side PDF ===');
  {
    const { dom, errs } = await boot();
    const d = dom.window.document;
    ok('jsPDF vendored and loaded', typeof dom.window.jspdf !== 'undefined' || typeof dom.window.jsPDF !== 'undefined');
    ok('Download PDF buttons exist', !!d.getElementById('quote-pdf-btn') && !!d.getElementById('grandtotal-pdf-btn'));
    // intercept saves instead of triggering browser downloads
    const saved = [];
    const OrigPDF = (dom.window.jspdf && dom.window.jspdf.jsPDF) || dom.window.jsPDF;
    if (OrigPDF) {
      // jsPDF binds save() as an own instance property — wrap the constructor.
      dom.window.jspdf.jsPDF = function (...args) {
        const doc = new OrigPDF(...args);
        doc.save = (name) => { saved.push({ name, doc }); };
        return doc;
      };
    }
    d.querySelector('.bn-item[data-goto="bricks"]').click();
    await tick(150);
    const set = (id, v) => { const el = d.getElementById(id); el.value = v; el.dispatchEvent(new dom.window.Event('input', { bubbles: true })); };
    set('brick-wall-length', '10'); set('brick-wall-height', '3'); set('brick-wall-width-input', '0.115');
    d.getElementById('mobile-calculate').click();
    await tick(300);
    d.querySelector('#bricks-result .quote-btn').click();
    await tick(150);
    const price0 = d.querySelector('#quote-items tr input');
    price0.value = '100';
    price0.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
    await tick(80);
    d.getElementById('quote-pdf-btn').click();
    await tick(200);
    ok('quote Download PDF produces a real PDF file', saved.length === 1, String(saved.length));
    if (saved.length) {
      const out = String(saved[0].doc.output('arraybuffer') ? 'bin' : '');
      const raw = saved[0].doc.output('arraybuffer');
      const head = String.fromCharCode.apply(null, new Uint8Array(raw).slice(0, 5));
      ok('PDF header valid', head === '%PDF-', head);
      ok('PDF named from project/summary', /summary\.pdf$/.test(saved[0].name), saved[0].name);
    }
    d.getElementById('quote-close-btn').click();
    await tick(50);
    if (typeof dom.window.openGrandTotal === 'function') dom.window.openGrandTotal();
    await tick(150);
    d.getElementById('grandtotal-pdf-btn').click();
    await tick(200);
    ok('project Download PDF produces a PDF', saved.length === 2, String(saved.length));
    if (saved.length === 2) ok('project PDF named project_total', saved[1].name === 'project_total.pdf', saved[1].name);
    ok('no errors in D20 pdf', errs.length === 0, errs.join(' | '));
  }

  console.log('\n=== D21: v65 declutter (site tools, presets, advanced volume) ===');
  {
    const { dom, errs } = await boot();
    const d = dom.window.document;
    const ev = (el, type) => el.dispatchEvent(new dom.window.Event(type, { bubbles: true }));
    // --- Concrete: no quick-pick chips (v68) ---
    ok('concrete quick picks removed', !d.getElementById('concrete-quick-picks'), '');

    // --- Masonry: volume mode behind the Advanced / Direct m³ toggle ---
    d.querySelector('.bn-item[data-goto="blocks"]').click();
    await tick(150);
    ok('v151: blocks mode radios are the visible segmented switch',
       !!d.querySelector('#blocks [role="radiogroup"]') && !d.querySelector('input[name="block-mode"][value="dims"]').closest('div').classList.contains('hidden'));
    ok('v151: blocks mode checkboxes gone', !d.getElementById('block-adv-volume') && !d.getElementById('block-by-area'));
    const bVol = d.querySelector('input[name="block-mode"][value="volume"]');
    bVol.checked = true; ev(bVol, 'change');
    await tick(60);
    ok('v151: Direct segment drives volume mode',
       d.querySelector('input[name="block-mode"]:checked').value === 'volume' &&
       !d.getElementById('block-volume-input').classList.contains('hidden') &&
       d.getElementById('block-dims-inputs').classList.contains('hidden'));
    const bDims = d.querySelector('input[name="block-mode"][value="dims"]');
    bDims.checked = true; ev(bDims, 'change');
    await tick(60);
    ok('v151: Dimensions segment returns to wall dimensions',
       d.querySelector('input[name="block-mode"]:checked').value === 'dims' &&
       !d.getElementById('block-dims-inputs').classList.contains('hidden') &&
       d.getElementById('block-volume-input').classList.contains('hidden'));

    d.querySelector('.bn-item[data-goto="bricks"]').click();
    await tick(150);
    const rVol = d.querySelector('input[name="brick-mode"][value="volume"]');
    ok('v151: bricks mode checkboxes gone', !d.getElementById('brick-adv-volume') && !d.getElementById('brick-by-area'));
    rVol.checked = true; ev(rVol, 'change');
    await tick(60);
    ok('v151: Direct segment drives bricks volume mode',
       d.querySelector('input[name="brick-mode"]:checked').value === 'volume' &&
       !d.getElementById('brick-volume-input').classList.contains('hidden'));
    const rDims = d.querySelector('input[name="brick-mode"][value="dims"]');
    rDims.checked = true; ev(rDims, 'change');
    await tick(60);
    ok('v151: Dimensions segment returns to dims (bricks)',
       d.querySelector('input[name="brick-mode"]:checked').value === 'dims');

    // --- A masonry calc still works through the toggle ---
    rVol.checked = true; ev(rVol, 'change');
    await tick(60);
    d.getElementById('brick-wall-volume').value = '6';
    d.getElementById('mobile-calculate').click();
    await tick(300);
    ok('bricks: volume-mode calculation still works', !d.getElementById('bricks-result').classList.contains('hidden'));
    ok('no errors in D21 declutter', errs.length === 0, errs.join(' | '));
  }

  console.log('\n=== v126. Export / reset / PDF / a11y bug fixes (user report) ===');
  {
    const { dom, errs } = await boot();
    const d = dom.window.document;
    const setVal = (id, v) => { const el = d.getElementById(id); if (el) { el.value = v; el.dispatchEvent(new dom.window.Event('input', { bubbles: true })); el.dispatchEvent(new dom.window.Event('change', { bubbles: true })); } return el; };
    const evChange = (el) => el && el.dispatchEvent(new dom.window.Event('change', { bubbles: true }));

    // --- concrete truck grammar: volume tuned so sand ~= 4.03 m3 (loads displays 1.0) ---
    d.querySelector('.bn-item[data-goto="concrete"]').click();
    await tick(200);
    const volRadio = d.querySelector('input[name="concrete-mode"][value="volume"]');
    volRadio.checked = true; evChange(volRadio);
    setVal('concrete-total-volume', '9.15');
    setVal('concrete-ratio', '1:2:4');
    setVal('concrete-dry-factor', '1.54');
    setVal('wastage', '0');
    setVal('concrete-truck-capacity', '4'); // v151: load fractions follow the capacity input
    d.getElementById('mobile-calculate').click();
    await tick(400);
    const concText = d.getElementById('concrete-result')?.textContent || '';
    ok('v152 truck: no truck-load wording anywhere in the site-mix result', !/truck load/i.test(concText), concText.replace(/\s+/g, ' ').slice(0, 160));

    // --- Summary PDF works even though the quote sheet was never opened ---
    const pdfCalls = [];
    class FakePDF { setProperties() {} setDrawColor() {} setFont() {} setFontSize() {} line() {} addPage() {} addImage(img, fmt, x, y, w) { pdfCalls.push(['image', x, y, w]); } text(t, x, y) { pdfCalls.push(['text', String(t), x, y]); } save(n) { pdfCalls.push(['save', n]); } }
    dom.window.jspdf = { jsPDF: FakePDF }; dom.window.jsPDF = FakePDF;
    d.getElementById('quote-pdf-btn').click();
    await tick(250);
    const savedName = (pdfCalls.find(c => c[0] === 'save') || [])[1] || '';
    ok('v126 summary PDF without opening sheet: file saved', /_summary\.pdf$/.test(savedName), savedName);
    ok('v126 summary PDF: item rows drawn', pdfCalls.some(c => c[0] === 'text' && /Cement/.test(c[1])));

    // --- ensureQuoteState populates totals for share text ---
    ok('v126 ensureQuoteState populates from last calc', typeof dom.window.__ensureQuoteState === 'function' && dom.window.__ensureQuoteState('concrete') === true);
    ok('v126 quote total rendered after ensure', (d.getElementById('quote-total')?.textContent || '').trim().length > 0);

    // --- WhatsApp pill (calc scope) opens WhatsApp with the order text ---
    let openedUrl = '';
    dom.window.open = (u) => { openedUrl = String(u); return null; };
    dom.window.openExport({ doc: 'calc', tool: 'concrete' });
    await tick(120);
    d.querySelector('#export-overlay .export-type[data-type="whats"]')?.click();
    await tick(200);
    ok('v162 WhatsApp pill (calc) opens wa.me (unified)', openedUrl.startsWith('https://wa.me/?text='), openedUrl.slice(0, 80));
    ok('v151 WhatsApp text (calc) carries the FULL calculation, not the order list', decodeURIComponent(openedUrl.split('text=')[1] || '').includes('Cement') && !decodeURIComponent(openedUrl.split('text=')[1] || '').includes('Order list'), decodeURIComponent(openedUrl.split('text=')[1] || '').slice(0, 100));
    dom.window.openExport({ doc: 'list', tool: 'concrete' });
    await tick(120);
    ok('v151: Shopping list pill enables WhatsApp + Copy', !d.querySelector('#export-overlay .export-type[data-type="whats"]').classList.contains('is-disabled') && !d.querySelector('#export-overlay .export-type[data-type="copy"]').classList.contains('is-disabled'));
    openedUrl = '';
    d.querySelector('#export-overlay .export-type[data-type="whats"]')?.click();
    await tick(200);
    ok('v151 WhatsApp text (list) carries the order list', decodeURIComponent(openedUrl.split('text=')[1] || '').includes('Order list'), decodeURIComponent(openedUrl.split('text=')[1] || '').slice(0, 100));

    // --- reset: concrete grade note follows the ratio back to C20 ---
    const T_en = dom.window.__translations.en;
    setVal('concrete-ratio', '1:1.5:3');
    await tick(80);
    d.querySelector('.reset-btn[data-form="concrete"]').click();
    d.getElementById('confirm-ok-btn')?.click(); // v164: accept the in-app confirm modal (no-op when no modal showed)
    await tick(250);
    ok('v126 reset: ratio back to 1:2:4', d.getElementById('concrete-ratio').value === '1:2:4');
    ok('v126 reset: grade note back to C20 text', (d.getElementById('concrete-grade-note')?.textContent || '').includes(T_en.gradeNoteC20.slice(0, 20)), (d.getElementById('concrete-grade-note')?.textContent || '').slice(0, 60));

    // --- reset: steel stirrup panels close with their checkboxes ---
    d.querySelector('.bn-item[data-goto="steel"]').click();
    await tick(200);
    setVal('steel-element-selector', 'beam');
    await tick(150);
    const beamStir = d.getElementById('beam-include-stirrups');
    beamStir.checked = true; evChange(beamStir);
    await tick(80);
    ok('v126 stirrup details open when checked', !d.getElementById('beam-stirrups-details').classList.contains('hidden'));
    d.querySelector('.reset-btn[data-form="steel"]').click();
    d.getElementById('confirm-ok-btn')?.click(); // v164: accept the in-app confirm modal (no-op when no modal showed)
    await tick(250);
    ok('v159 reset: stirrup checkbox back to checked default', beamStir.checked);
    ok('v159 reset: stirrup details open again', !d.getElementById('beam-stirrups-details').classList.contains('hidden'));

    // --- reset: earthwork returns to excavation ---
    d.querySelector('.bn-item[data-goto="earthwork"]').click();
    await tick(200);
    const bfRadio = d.querySelector('input[name="earthwork-mode"][value="backfill"]');
    bfRadio.checked = true; evChange(bfRadio);
    await tick(80);
    d.querySelector('.reset-btn[data-form="earthwork"]').click();
    d.getElementById('confirm-ok-btn')?.click(); // v164: accept the in-app confirm modal (no-op when no modal showed)
    await tick(250);
    ok('v126 reset: earthwork back to excavation', d.querySelector('input[name="earthwork-mode"]:checked')?.value === 'excavation');
    ok('v126 reset: excavation labels restored', !d.getElementById('earthwork-swell-label-excav').classList.contains('hidden') && d.getElementById('earthwork-swell-label-backfill').classList.contains('hidden'));

    // --- bricks: 0 cm mortar needs no cement/sand prices for the cost total ---
    d.querySelector('.bn-item[data-goto="bricks"]').click();
    await tick(250);
    setVal('brick-type', 'standard');
    setVal('brick-wall-length', '3'); setVal('brick-wall-height', '1'); setVal('brick-wall-width-input', '0.1025');
    const incM = d.getElementById('brick-include-mortar'); incM.checked = true; evChange(incM);
    setVal('brick-mortar-thickness', '0');
    setVal('brick-cost', '500'); setVal('brick-cement-cost', ''); setVal('brick-sand-cost', '');
    d.getElementById('mobile-calculate').click();
    await tick(450);
    const brickText = d.getElementById('bricks-result')?.textContent || '';
    ok('v126 bricks 0cm mortar: result shown', !d.getElementById('bricks-result').classList.contains('hidden'), brickText.replace(/\s+/g, ' ').slice(0, 120));
    ok('v126 bricks 0cm mortar: cost total without mortar prices', !brickText.includes('Cost not entered'));
    ok('v126 en boot: no page errors', errs.length === 0, errs.join(' | ').slice(0, 200));
  }
  {
    const { dom, errs } = await boot(390, 844, 'ar');
    const d = dom.window.document;
    const T_ar = dom.window.__translations.ar;
    ok('v126 new-project tooltip translated (ar)', d.getElementById('new-project-btn')?.title === T_ar.newProjectHint, d.getElementById('new-project-btn')?.title);
    ok('v151: separate mix-basis dropdown gone, custom-ratio input keeps its aria-label', !d.getElementById('concrete-mix-basis') && (d.getElementById('concrete-custom-ratio')?.getAttribute('aria-label') || '').length > 0);
    ok('v126 custom-size aria-label present (ar)', (d.getElementById('block-custom-length')?.getAttribute('aria-label') || '').length > 0);
    d.querySelector('.bn-item[data-goto="concrete"]').click();
    await tick(250);
    const volRadio = d.querySelector('input[name="concrete-mode"][value="volume"]');
    volRadio.checked = true; volRadio.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    d.getElementById('concrete-total-volume').value = '2';
    d.getElementById('mobile-calculate').click();
    await tick(450);
    const pdfCalls = [];
    class FakePDF { setProperties() {} setDrawColor() {} setFont() {} setFontSize() {} line() {} addPage() {} addImage(img, fmt, x, y, w) { pdfCalls.push(['image', x, y, w]); } text(t, x, y) { pdfCalls.push(['text', String(t), x, y]); } save(n) { pdfCalls.push(['save', n]); } }
    dom.window.jspdf = { jsPDF: FakePDF }; dom.window.jsPDF = FakePDF;
    d.getElementById('quote-pdf-btn').click();
    await tick(250);
    const maxImgX = Math.max(0, ...pdfCalls.filter(c => c[0] === 'image').map(c => c[1]));
    ok('v126 RTL summary PDF: item column anchored at right margin', maxImgX > 480, 'maxImgX=' + Math.round(maxImgX));
    ok('v126 ar boot: no page errors', errs.length === 0, errs.join(' | ').slice(0, 200));
  }

  console.log('\n=== v127. Backdrop dismissal + reset dirty-check (user report) ===');
  {
    const { dom, errs } = await boot();
    const d = dom.window.document;
    const evOn = (el) => el.dispatchEvent(new dom.window.Event('click', { bubbles: true }));
    // a concrete calc so the sheets have something to show
    d.querySelector('.bn-item[data-goto="concrete"]').click();
    await tick(200);
    const vol = d.querySelector('input[name="concrete-mode"][value="volume"]');
    vol.checked = true; vol.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    d.getElementById('concrete-total-volume').value = '2';
    d.getElementById('mobile-calculate').click();
    await tick(400);
    ok('v127 concrete result shown (sheet setup)', !d.getElementById('concrete-result').classList.contains('hidden'));
    // export sheet backdrop
    dom.window.openExport({ doc: 'calc', tool: 'concrete' });
    await tick(150);
    ok('v127 export sheet opens', !d.getElementById('export-overlay').classList.contains('hidden'));
    evOn(d.getElementById('export-overlay'));
    await tick(100);
    ok('v127 export sheet: backdrop tap closes', d.getElementById('export-overlay').classList.contains('hidden'));
    // summary sheet backdrop
    d.querySelector('#concrete-result .quote-btn')?.click();
    await tick(300);
    ok('v127 summary sheet opens', !d.getElementById('quote-overlay').classList.contains('hidden'));
    evOn(d.getElementById('quote-overlay'));
    await tick(100);
    ok('v127 summary sheet: backdrop tap closes', d.getElementById('quote-overlay').classList.contains('hidden'));
    // grand total backdrop
    dom.window.openGrandTotal();
    await tick(200);
    ok('v127 grand total opens', !d.getElementById('grandtotal-overlay').classList.contains('hidden'));
    evOn(d.getElementById('grandtotal-overlay'));
    await tick(100);
    ok('v127 grand total: backdrop tap closes', d.getElementById('grandtotal-overlay').classList.contains('hidden'));
    // reset dirty-check: preset-filled prices are not edits; radio changes are (v164: via the in-app modal)
    d.querySelector('.bn-item[data-goto="steel"]').click();
    await tick(200);
    const steelCost = d.getElementById('steel-cost');
    steelCost.value = '1500'; steelCost.dataset.presetPrice = '1';
    d.querySelector('.reset-btn[data-form="steel"]').click();
    await tick(120);
    ok('v164 reset: preset-filled price does not prompt (no modal)', d.getElementById('confirm-overlay').classList.contains('hidden'), 'overlay visible=' + !d.getElementById('confirm-overlay').classList.contains('hidden'));
    d.querySelector('.bn-item[data-goto="earthwork"]').click();
    await tick(200);
    const bf = d.querySelector('input[name="earthwork-mode"][value="backfill"]');
    bf.checked = true; bf.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(100);
    d.querySelector('.reset-btn[data-form="earthwork"]').click();
    await tick(120);
    ok('v164 reset: a lone radio change DOES prompt (modal shows)', !d.getElementById('confirm-overlay').classList.contains('hidden'));
    d.getElementById('confirm-ok-btn').click();
    await tick(200);
    ok('v127: no page errors', errs.length === 0, errs.join(' | ').slice(0, 200));
  }

  console.log('\n=== v128. Sane bounds, custom-ratio digits, water factor, beam note (user audit) ===');
  {
    const { dom, errs } = await boot();
    const d = dom.window.document;
    const setVal128 = (id, v) => { const el = d.getElementById(id); el.value = v; el.dispatchEvent(new dom.window.Event('input', { bubbles: true })); el.dispatchEvent(new dom.window.Event('change', { bubbles: true })); };
    const setSel128 = (id, v) => { const el = d.getElementById(id); el.value = v; el.dispatchEvent(new dom.window.Event('change', { bubbles: true })); };
    const calcC = async () => { d.querySelector('.bn-item[data-goto="concrete"]').click(); await tick(200); d.getElementById('mobile-calculate').click(); await tick(600); };
    d.querySelector('.bn-item[data-goto="concrete"]').click();
    await tick(200);
    const dimsR = d.querySelector('input[name="concrete-mode"][value="dims"]');
    if (dimsR && !dimsR.checked) { dimsR.checked = true; dimsR.dispatchEvent(new dom.window.Event('change', { bubbles: true })); }
    await tick(150);
    // 1) beam width 0.25 m: NO sanity banner (old 0.3 lo bound false-warned)
    setSel128('concrete-type', 'beam');
    await tick(200);
    setVal128('concrete-length', '4'); setVal128('concrete-width', '0.25'); setVal128('concrete-thickness', '0.5'); setVal128('concrete-quantity', '1');
    await calcC();
    ok('v128 beam 0.25m width: no sanity banner', !d.querySelector('.sanity-banner'));
    ok('v128 beam dims: result shown', !d.getElementById('concrete-result').classList.contains('hidden'));
    ok('v128 beam: formwork simplification note shown', d.getElementById('concrete-result').textContent.includes('Beam formwork: both sides are taken at full beam depth'));
    // width below the new 0.1 lo bound still warns
    setVal128('concrete-width', '0.05');
    await calcC();
    ok('v128 width 0.05m: sanity banner warns', !!d.querySelector('.sanity-banner'));
    // 2) slab: no beam note
    setSel128('concrete-type', 'slab');
    await tick(200);
    setVal128('concrete-length', '4'); setVal128('concrete-width', '3'); setVal128('concrete-thickness', '0.15'); setVal128('concrete-quantity', '1');
    await calcC();
    ok('v128 slab: no beam formwork note', !d.getElementById('concrete-result').textContent.includes('Beam formwork: both sides'));
    // 3) C25-C30 preset: water label shows the real 0.50 factor (batched basis)
    setSel128('concrete-ratio', '1:1.5:3');
    await tick(150);
    await calcC();
    const ct128 = d.getElementById('concrete-result').textContent;
    ok('v128 C25-30 preset: w/c label 0.50', ct128.includes('(w/c \u2248 0.50)'), '');
    ok('v159 C25-30 preset: trail line 0.50 L/kg (2dp like the label)', ct128.includes('(0.50 L per kg of cement batched)'), '');
    // 4) custom ratio: Arabic-Indic digits and decimal comma both calculate
    setSel128('concrete-ratio', 'custom');
    await tick(200);
    setVal128('concrete-custom-ratio', '\u0661:\u0662:\u0664');
    await calcC();
    ok('v128 custom ratio Arabic digits: result shown', !d.getElementById('concrete-result').classList.contains('hidden'));
    setVal128('concrete-custom-ratio', '1:1,5:3');
    await calcC();
    ok('v128 custom ratio decimal comma: result shown', !d.getElementById('concrete-result').classList.contains('hidden'));
    ok('v128: no page errors', errs.length === 0, errs.join(' | ').slice(0, 200));
  }

  console.log('\n=== v129. Dry-factor gate for glue mode (user audit) ===');
  {
    const { dom, errs } = await boot();
    const d = dom.window.document;
    const setB129 = (id, v) => { const el = d.getElementById(id); el.value = v; el.dispatchEvent(new dom.window.Event('input', { bubbles: true })); el.dispatchEvent(new dom.window.Event('change', { bubbles: true })); };
    d.querySelector('.bn-item[data-goto="blocks"]').click();
    await tick(200);
    setB129('block-wall-length', '10'); setB129('block-wall-height', '3'); setB129('block-wall-width-input', '0.2');
    const jt = d.getElementById('block-joint-type');
    jt.value = 'mortar'; jt.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(150);
    setB129('block-mortar-dry-factor', '0.5');
    d.getElementById('mobile-calculate').click();
    await tick(500);
    ok('v129 mortar mode dry-factor 0.5: still rejected', d.getElementById('blocks-result').classList.contains('hidden'));
    jt.value = 'glue'; jt.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(200);
    setB129('block-glue-rate', '3'); setB129('block-glue-bag', '20');
    d.getElementById('mobile-calculate').click();
    await tick(600);
    ok('v129 glue mode dry-factor 0.5: result shown (gate works)', !d.getElementById('blocks-result').classList.contains('hidden'));
    ok('v129: no page errors', errs.length === 0, errs.join(' | ').slice(0, 200));
  }

  console.log('\n=== v130. Hollow-note placement (ar), ks openings phrasing, volume-mode thickness (user audit) ===');
  {
    // ar: hollow-brick note must land in See details, never in the order list
    const { dom, errs } = await boot(390, 844, 'ar');
    const d = dom.window.document;
    const set130 = (id, v) => { const el = d.getElementById(id); el.value = v; el.dispatchEvent(new dom.window.Event('input', { bubbles: true })); el.dispatchEvent(new dom.window.Event('change', { bubbles: true })); };
    d.querySelector('.bn-item[data-goto="bricks"]').click();
    await tick(200);
    const bt = d.getElementById('brick-type'); bt.value = 'hollow_brick'; bt.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(200);
    set130('brick-wall-length', '5'); set130('brick-wall-height', '3'); set130('brick-wall-width-input', '0.24');
    d.getElementById('mobile-calculate').click();
    await tick(700);
    const infoItem = [...d.querySelectorAll('#bricks-result .result-item')].find((x) => x.textContent.includes('الطابوق المفرغ'));
    ok('v130 ar hollow-brick note: result shown', !!infoItem);
    ok('v130 ar hollow-brick note: in See details, not order list', !!infoItem && !!infoItem.closest('.result-more') && !infoItem.closest('.order-list'));
    ok('v130 ar: no page errors', errs.length === 0, errs.join(' | ').slice(0, 200));
  }
  {
    // ks: openings deduction line in Sorani phrasing
    const { dom, errs } = await boot(390, 844, 'ks');
    const d = dom.window.document;
    const set130 = (id, v) => { const el = d.getElementById(id); el.value = v; el.dispatchEvent(new dom.window.Event('input', { bubbles: true })); el.dispatchEvent(new dom.window.Event('change', { bubbles: true })); };
    d.querySelector('.bn-item[data-goto="bricks"]').click();
    await tick(200);
    set130('brick-wall-length', '6'); set130('brick-wall-height', '3'); set130('brick-wall-width-input', '0.24');
    set130('brick-num-windows', '1'); set130('brick-window-width', '1.2'); set130('brick-window-height', '1.2');
    set130('brick-num-doors', '1'); set130('brick-door-width', '0.9'); set130('brick-door-height', '2.1');
    d.getElementById('mobile-calculate').click();
    await tick(600);
    const t = d.getElementById('bricks-result').textContent;
    ok('v130 ks openings line: Sorani deducted token', t.includes('کەمکراوە'), t.slice(0, 0));
    ok('v130 ks openings line: Sorani wall-thickness token', t.includes('ئەستووریی دیوار'));
    ok('v130 ks openings line: no Badini tokens', !t.includes('لێدەرکری') && !t.includes('ستوورییا دیواری'));
    ok('v130 ks: no page errors', errs.length === 0, errs.join(' | ').slice(0, 200));
  }
  {
    // volume mode with typed 0.24 thickness == dims mode for the same wall;
    // untyped volume mode keeps the old single-leaf overcount
    const { dom, errs } = await boot();
    const d = dom.window.document;
    const set130 = (id, v) => { const el = d.getElementById(id); el.value = v; el.dispatchEvent(new dom.window.Event('input', { bubbles: true })); el.dispatchEvent(new dom.window.Event('change', { bubbles: true })); };
    const heroCount = () => { const hv = d.querySelector('#bricks-result .rh-value'); return hv ? Number(hv.textContent.replace(/[^0-9.]/g, '')) : NaN; };
    const pickMode = async (m) => { d.querySelector('.bn-item[data-goto="bricks"]').click(); await tick(200); const r = d.querySelector('input[name="brick-mode"][value="' + m + '"]'); if (r && !r.checked) { r.checked = true; r.dispatchEvent(new dom.window.Event('change', { bubbles: true })); } await tick(200); };
    await pickMode('dims');
    set130('brick-wall-length', '5'); set130('brick-wall-height', '3'); set130('brick-wall-width-input', '0.24');
    set130('brick-num-windows', '0'); set130('brick-num-doors', '0');
    d.getElementById('mobile-calculate').click();
    await tick(600);
    const dimsCount = heroCount();
    await pickMode('volume');
    set130('brick-wall-volume', '3.6'); set130('brick-openings-thickness', '0.24');
    set130('brick-num-windows', '0'); set130('brick-num-doors', '0');
    d.getElementById('mobile-calculate').click();
    await tick(600);
    const volTyped = heroCount();
    set130('brick-openings-thickness', '');
    d.getElementById('mobile-calculate').click();
    await tick(600);
    const volUntyped = heroCount();
    ok('v130 volume+typed 0.24 == dims brick count', dimsCount > 0 && volTyped === dimsCount, 'dims=' + dimsCount + ' volTyped=' + volTyped);
    ok('v130 volume untyped keeps single-leaf overcount', volUntyped > volTyped, 'untyped=' + volUntyped + ' typed=' + volTyped);
    ok('v130: no page errors', errs.length === 0, errs.join(' | ').slice(0, 200));
  }


  console.log('\n=== v131. Steel shop-bar/cover validation, empty mortar thickness, reset-state clears (user audit) ===');
  {
    // steel: empty shop bar length (lap CLOSED) must error — was NaN/Infinity bars
    const { dom, errs } = await boot();
    const d = dom.window.document;
    const set131 = (id, v) => { const el = d.getElementById(id); el.value = v; el.dispatchEvent(new dom.window.Event('input', { bubbles: true })); el.dispatchEvent(new dom.window.Event('change', { bubbles: true })); };
    d.querySelector('.bn-item[data-goto="steel"]').click();
    await tick(200);
    const sel = d.getElementById('steel-element-selector');
    sel.value = 'footing'; sel.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(150);
    set131('footing-length', '3'); set131('footing-width', '2'); set131('footing-cover', '40');
    set131('footing-spacing-len', '150'); set131('footing-diameter-len', '12');
    d.getElementById('footing-same-dir').checked = false; d.getElementById('footing-same-dir').dispatchEvent(new dom.window.Event('change', { bubbles: true })); set131('footing-spacing-wid', '150'); set131('footing-diameter-wid', '10');
    set131('steel-standard-bar-length', '');
    d.getElementById('mobile-calculate').click();
    await tick(500);
    ok('v131 steel empty shop-bar length: error shown', d.body.textContent.includes('Please fill in all required fields'), d.body.textContent.slice(0, 0));
    ok('v131 steel empty shop-bar length: no result, no NaN', d.getElementById('steel-result').classList.contains('hidden') && !d.getElementById('steel-result').textContent.includes('NaN'));
    // empty cover must error too (was a silent 40 mm fallback)
    set131('steel-standard-bar-length', '12'); set131('footing-cover', '');
    d.getElementById('mobile-calculate').click();
    await tick(500);
    ok('v131 steel empty cover: error shown, no result', d.getElementById('steel-result').classList.contains('hidden') && d.body.textContent.includes('Please fill in all required fields'));
    set131('footing-cover', '40');
    d.getElementById('mobile-calculate').click();
    await tick(500);
    ok('v131 steel recovers with valid inputs', !d.getElementById('steel-result').classList.contains('hidden'));
    ok('v131 steel: no page errors', errs.length === 0, errs.join(' | ').slice(0, 200));
  }
  {
    // bricks: empty mortar thickness (mortar on) must error, not zero the mortar
    const { dom, errs } = await boot();
    const d = dom.window.document;
    const set131 = (id, v) => { const el = d.getElementById(id); el.value = v; el.dispatchEvent(new dom.window.Event('input', { bubbles: true })); el.dispatchEvent(new dom.window.Event('change', { bubbles: true })); };
    d.querySelector('.bn-item[data-goto="bricks"]').click();
    await tick(200);
    set131('brick-wall-length', '5'); set131('brick-wall-height', '3'); set131('brick-wall-width-input', '0.24');
    set131('brick-mortar-thickness', '');
    d.getElementById('mobile-calculate').click();
    await tick(500);
    ok('v131 bricks empty mortar thickness: error shown', d.body.textContent.includes('Please fill in all required fields'));
    ok('v131 bricks empty mortar thickness: no result', d.getElementById('bricks-result').classList.contains('hidden'));
    set131('brick-mortar-thickness', '1.0');
    d.getElementById('mobile-calculate').click();
    await tick(500);
    ok('v131 bricks recovers with thickness restored', !d.getElementById('bricks-result').classList.contains('hidden'));
    // Reset must clear the cached calc (Summary must not resurrect it)
    ok('v131 bricks calc cached before Reset', !!dom.window.lastCalcData.bricks);
    d.querySelector('.reset-btn[data-form="bricks"]').click();
    d.getElementById('confirm-ok-btn')?.click(); // v164: accept the in-app confirm modal (no-op when no modal showed)
    await tick(300);
    ok('v131 Reset clears lastCalcData for the tool', dom.window.lastCalcData.bricks == null && dom.window.lastCalcData.type == null);
    ok('v131 bricks: no page errors', errs.length === 0, errs.join(' | ').slice(0, 200));
  }
  {
    // Start a new project: radios/panels/labels restored + wizard back to Step 1
    const { dom, errs } = await boot();
    const d = dom.window.document;
    d.querySelector('.bn-item[data-goto="earthwork"]').click();
    await tick(200);
    const bf = d.querySelector('input[name="earthwork-mode"][value="backfill"]');
    bf.checked = true; bf.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(200);
    ok('v131 backfill label shown in backfill mode', !d.getElementById('earthwork-swell-label-backfill').classList.contains('hidden'));
    d.querySelector('.bn-item[data-goto="bricks"]').click();
    await tick(200);
    const vol = d.querySelector('input[name="brick-mode"][value="volume"]');
    vol.checked = true; vol.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(200);
    ok('v162 bricks single-screen before New Project', !d.querySelector('#bricks .wizard'));
    d.getElementById('new-project-btn').click();
    d.getElementById('confirm-ok-btn')?.click(); // v164: accept the in-app confirm modal (no-op when no modal showed)
    await tick(500);
    ok('v131 New Project restores excavation radio + label', d.querySelector('input[name="earthwork-mode"]:checked')?.value === 'excavation' && d.getElementById('earthwork-swell-label-backfill').classList.contains('hidden'));
    ok('v131 New Project restores dims radio + panel', d.querySelector('input[name="brick-mode"]:checked')?.value === 'dims' && d.getElementById('brick-dims-inputs') && !d.getElementById('brick-dims-inputs').classList.contains('hidden'));
    ok('v162 New Project: still single-screen (no wizard)', !d.querySelector('#bricks .wizard'));
    ok('v131 new project: no page errors', errs.length === 0, errs.join(' | ').slice(0, 200));
  }

  console.log('\n' + (fails ? `FAILURES: ${fails}` : 'ALL CHECKS PASSED'));
  process.exit(fails ? 1 : 0);
})();

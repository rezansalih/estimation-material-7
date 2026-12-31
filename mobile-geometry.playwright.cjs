#!/usr/bin/env node
'use strict';
/* Mobile geometry reality check (restored in v124).
   Drives the REAL app in Chromium at phone widths and proves, on the home
   screen and inside every tool, that (a) the page never overflows sideways
   and (b) every visible form control stays inside the viewport. This is the
   class of bug behind the original iPhone screenshot (form controls wider
   than the phone) and the v123 double-wrapped numeric fields, which jsdom
   cannot see because it has no layout engine.
   Run standalone:  npm run test:mobile-geometry
   (needs the Playwright browser once:  npx playwright install chromium)
   v127 extensions: wizard Step 2 (custom masonry; steel went one-screen in v158).
   v164 extensions: no // comment text ever renders in results, .num-field error
   rings stay visible, steel mm placeholders >= 100, exactly one smooth scroll
   per Calculate, desktop scroll-margin clears the sticky header, Summary /
   Grand Total / Export sheets with backdrop-tap dismissal, and ar/ku/ks RTL
   widths. v169 adds: RTL price-input badge padding, cement-density badge
   padding, and Export->Print running the export builder (never raw chrome).
   widths. checkSurface now scans the whole document so modal controls count. */
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.json': 'application/json',
  '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.ico': 'image/x-icon', '.woff2': 'font/woff2',
};

const server = http.createServer((req, res) => {
  try {
    const urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
    const file = path.normalize(path.join(ROOT, rel));
    if (!file.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
    fs.readFile(file, (err, data) => {
      if (err) { res.writeHead(404); return res.end('not found'); }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
      res.end(data);
    });
  } catch (e) { res.writeHead(500); res.end(String(e)); }
});

let fails = 0;
const ok = (label, cond, extra = '') => {
  if (!cond) fails++;
  console.log(' ', cond ? 'PASS' : 'FAIL', label, extra ? ':: ' + String(extra).slice(0, 220) : '');
};

async function checkSurface(page, label) {
  const d = await page.evaluate(() => {
    const width = window.innerWidth;
    const scope = document; // visible controls anywhere (panels, wizard steps, sheets)
    const bad = [...scope.querySelectorAll('input, select, button, textarea, a:not(.skip-link)')]
      .filter(el => {
        const rects = el.getClientRects();
        if (!rects.length) return false;
        const cs = getComputedStyle(el);
        const r = rects[0];
        return cs.display !== 'none' && cs.visibility !== 'hidden' && r.width > 0 && r.height > 0;
      })
      .map(el => {
        const r = el.getBoundingClientRect();
        return { tag: el.tagName, id: el.id || '', left: Math.round(r.left), right: Math.round(r.right) };
      })
      .filter(x => x.left < -1 || x.right > width + 1);
    return {
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: width,
      badCount: bad.length,
      bad: bad.slice(0, 6),
    };
  });
  ok(`${label}: no sideways page overflow`, d.scrollWidth <= d.innerWidth + 1,
     `scrollWidth=${d.scrollWidth} viewport=${d.innerWidth}`);
  ok(`${label}: every visible control inside the viewport`, d.badCount === 0,
     d.bad.map(b => `${b.tag}#${b.id} [${b.left}..${b.right}]`).join('; '));
}

(async () => {
  let chromium = null;
  try { ({ chromium } = require('playwright')); } catch (e) { /* fall through */ }
  if (!chromium) { try { ({ chromium } = require('playwright-core')); } catch (e) { /* fall through */ } }
  if (!chromium) {
    console.log('SKIP mobile-geometry: playwright not installed — run `npm ci` first.');
    return;
  }
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  let browser = null;
  try {
    // Skip ONLY when the browser binary is genuinely absent; a launch crash
    // with the binary present is a real failure and must not pass silently.
    const exe = typeof chromium.executablePath === 'function' ? chromium.executablePath() : '';
    if (exe && !fs.existsSync(exe)) {
      console.log('SKIP mobile-geometry: no Chromium binary — run `npx playwright install chromium` once.');
      return;
    }
    try {
      browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
    } catch (e) {
      console.log('FAIL mobile-geometry: Chromium present but failed to launch.');
      console.log('  (' + String(e && e.message || e).split('\n')[0] + ')');
      fails++;
      return;
    }
    const widths = [320, 360, 375, 390, 428, 600];
    const tools = ['concrete', 'blocks', 'bricks', 'steel', 'earthwork'];
    for (const w of widths) {
      const ctx = await browser.newContext({ viewport: { width: w, height: 780 } });
      const page = await ctx.newPage();
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      await page.addInitScript(() => { try { localStorage.setItem('introSeen', '1'); } catch (e) {} });
      await page.goto(base + '/', { waitUntil: 'domcontentloaded' });
      await page.waitForSelector('.app-tile', { state: 'attached', timeout: 15000 });
      await page.waitForTimeout(250);
      await checkSurface(page, `${w}px home`);
      for (const tool of tools) {
        const onHome = await page.evaluate(() => document.body.classList.contains('view-home'));
        await page.click(onHome ? `.app-tile[data-goto="${tool}"]` : `.bn-item[data-goto="${tool}"]`);
        await page.waitForFunction(t => {
          const el = document.getElementById(t);
          return el && !el.classList.contains('hidden') && el.getBoundingClientRect().width > 0;
        }, tool, { timeout: 10000 });
        await page.waitForTimeout(200);
        await checkSurface(page, `${w}px ${tool}`);
        if (tool === 'blocks' && (w === 320 || w === 360)) {
          const nf = await page.evaluate(() => {
            const el = document.getElementById('block-wall-length');
            const r = el && el.closest('.num-field') ? el.closest('.num-field').getBoundingClientRect() : null;
            return {
              found: !!el,
              parentIsNumField: !!el && (el.parentElement.classList.contains('num-field') || (el.parentElement.classList.contains('unit-wrap') && !!el.closest('.num-field'))), /* v164: unit-badge wrap inside the num-field is the one sanctioned wrapper */
              doubleWrapped: !!(el && el.closest('.input-clear-wrap')),
              right: r ? Math.round(r.right) : -1,
              width: r ? Math.round(r.width) : -1,
            };
          });
          ok(`${w}px blocks: numeric field single-wrapped (stepper + unit badge) with room to spare`,
             nf.found && nf.parentIsNumField && !nf.doubleWrapped && nf.right <= w + 1 && nf.width > 120,
             JSON.stringify(nf));
        }
        /* v127: step-2 widths; v158: steel one screen; v162: ALL tools single-screen — no Next */
        if (tool === 'steel') {
          await page.evaluate(() => { document.querySelector('.steel-elem-btn[data-element="beam"]').click(); });
          await page.waitForTimeout(300);
          const s2vis = await page.evaluate(() => { const c = document.getElementById('steel-beam-inputs'); return !!(c && c.offsetParent !== null && !c.classList.contains('hidden')); });
          ok(`${w}px steel beam: form visible on one screen (v158, no wizard)`, s2vis);
          await checkSurface(page, `${w}px steel beam form`);
          await page.evaluate(() => { const sel = document.getElementById('steel-element-selector'); sel.value = 'column'; sel.dispatchEvent(new Event('change', { bubbles: true })); });
          await page.waitForTimeout(200);
          await checkSurface(page, `${w}px steel column step2`);
        }
        if (tool === 'blocks' || tool === 'bricks') {
          await page.evaluate((id) => { const sel = document.getElementById(id); sel.value = 'custom'; sel.dispatchEvent(new Event('change', { bubbles: true })); }, tool === 'blocks' ? 'block-type' : 'brick-type');
          await page.waitForTimeout(150);
          await page.waitForTimeout(200); /* v162 single-screen: the custom-profile fields are on the same screen — no wizard Next */
          await page.waitForTimeout(300);
          await checkSurface(page, `${w}px ${tool} custom step2`);
        }
      }
      /* v155: RESULT cards for every tool at phone widths (was concrete-only,
         which is how the schedule-text / 2-column / edge-duplication bugs shipped) */
      await page.click('.bn-item[data-goto="blocks"]'); await page.waitForTimeout(300);
      await page.evaluate(() => { const bt = document.getElementById('block-type'); if (bt) { bt.value = bt.options[0].value; bt.dispatchEvent(new Event('change', { bubbles: true })); } const g = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; }; g('block-wall-length', '4'); g('block-wall-height', '3'); g('block-wall-width-input', '0.2'); document.getElementById('calculate-blocks')?.click(); }); /* v155: undo the custom-preset surface check above (empty custom dims would fail validation) */
      await page.waitForSelector('#blocks-result:not(.hidden)', { timeout: 10000 }); await page.waitForTimeout(350);
      await checkSurface(page, `${w}px blocks result`);
      await page.click('.bn-item[data-goto="bricks"]'); await page.waitForTimeout(300);
      await page.evaluate(() => { const bt = document.getElementById('brick-type'); if (bt) { bt.value = bt.options[0].value; bt.dispatchEvent(new Event('change', { bubbles: true })); } const g = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; }; g('brick-wall-length', '5'); g('brick-wall-height', '3'); g('brick-wall-width-input', '0.115'); document.getElementById('calculate-bricks')?.click(); }); /* v155: undo the custom-preset surface check above */
      await page.waitForSelector('#bricks-result:not(.hidden)', { timeout: 10000 }); await page.waitForTimeout(350);
      await checkSurface(page, `${w}px bricks result`);
      await page.click('.bn-item[data-goto="steel"]'); await page.waitForTimeout(300);
      await page.evaluate(() => { const sel = document.getElementById('steel-element-selector'); if (sel) { sel.value = 'slab'; sel.dispatchEvent(new Event('change', { bubbles: true })); } const g = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; }; g('slab-length', '6'); g('slab-width', '4'); g('slab-spacing-len', '200'); g('slab-spacing-wid', '200'); g('slab-diameter-len', '10'); g('slab-diameter-wid', '10'); g('slab-cover', '25'); document.getElementById('calculate-steel')?.click(); });
      await page.waitForSelector('#steel-result:not(.hidden)', { timeout: 10000 }); await page.waitForTimeout(350);
      await checkSurface(page, `${w}px steel result`);
      await page.click('.bn-item[data-goto="earthwork"]'); await page.waitForTimeout(300);
      await page.evaluate(() => { const g = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; }; g('earthwork-length', '10'); g('earthwork-width', '8'); g('earthwork-height', '1'); document.getElementById('calculate-earthwork')?.click(); });
      await page.waitForSelector('#earthwork-result:not(.hidden)', { timeout: 10000 }); await page.waitForTimeout(350);
      await checkSurface(page, `${w}px earthwork result`);
      await page.click('.bn-item[data-goto="concrete"]'); await page.waitForTimeout(300);
      await page.evaluate(() => { const d = document.querySelector('input[name="concrete-mode"][value="dims"]'); if (d) { d.checked = true; d.dispatchEvent(new Event('change', { bubbles: true })); } const g = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; }; g('concrete-length', '6'); g('concrete-width', '4'); g('concrete-thickness', '0.15'); document.getElementById('calculate-concrete')?.click(); });
      await page.waitForSelector('#concrete-result:not(.hidden)', { timeout: 10000 }); await page.waitForTimeout(350);
      await checkSurface(page, `${w}px concrete dims result`);

      /* v127: result sheets — Summary, Export, Grand Total — open, fit, and
         dismiss on a backdrop tap */
      await page.click('.bn-item[data-goto="concrete"]');
      await page.waitForTimeout(300);
      await page.evaluate(() => {
        const vol = document.querySelector('input[name="concrete-mode"][value="volume"]');
        if (vol) { vol.checked = true; vol.dispatchEvent(new Event('change', { bubbles: true })); }
        const tv = document.getElementById('concrete-total-volume'); if (tv) tv.value = '2';
      });
      const mobBtn = page.locator('#mobile-calculate');
      if (await mobBtn.isVisible().catch(() => false)) {
        ok(`${w}px mobile action bar: #mobile-calculate visible`, true);
        await mobBtn.scrollIntoViewIfNeeded().catch(() => {});
        await mobBtn.click(); // v156: REAL tap through the visible mobile bar (was an evaluate-click bypassing its visibility)
      } else {
        await page.evaluate(() => document.getElementById('calculate-concrete')?.click());
      }
      await page.waitForSelector('#concrete-result:not(.hidden)', { timeout: 10000 });
      await page.waitForTimeout(350);
      await page.evaluate(() => { const btns = [...document.querySelectorAll('#concrete-result .result-actions button')]; const b = btns.find(x => /summary/i.test(x.textContent)) || document.querySelector('#concrete-result .quote-btn'); if (b) { b.scrollIntoView({ block: 'center' }); b.click(); } }); /* v155: the visible Summary button (real user path), plumbing only as fallback */
      await page.waitForTimeout(450);
      await checkSurface(page, `${w}px summary sheet`);
      await page.mouse.click(Math.round(w / 2), 24);
      await page.waitForTimeout(350);
      ok(`${w}px summary sheet: backdrop tap closes`, await page.evaluate(() => document.getElementById('quote-overlay').classList.contains('hidden')));
      await page.evaluate(() => { if (typeof window.openExport === 'function') window.openExport({ doc: 'calc', tool: 'concrete' }); });
      await page.waitForTimeout(450);
      ok(`${w}px export sheet: opens`, await page.evaluate(() => !document.getElementById('export-overlay').classList.contains('hidden')));
      await checkSurface(page, `${w}px export sheet`);
      await page.mouse.click(Math.round(w / 2), 24);
      await page.waitForTimeout(350);
      ok(`${w}px export sheet: backdrop tap closes`, await page.evaluate(() => document.getElementById('export-overlay').classList.contains('hidden')));
      /* v169: Export -> This calculation -> Print must run the export builder (PDF download or a filled #print-area), never raw chrome */
      await page.evaluate(() => { window.__printAreaLen = -1; window.print = () => { const pa = document.getElementById('print-area'); window.__printAreaLen = pa ? pa.innerHTML.length : 0; }; });
      let pdfDownloaded169 = false;
      const onDl169 = async (d) => { pdfDownloaded169 = true; try { await d.cancel(); } catch (e) {} };
      page.on('download', onDl169);
      await page.evaluate(() => { if (typeof window.openExport === 'function') window.openExport({ doc: 'calc', tool: 'concrete' }); });
      await page.waitForTimeout(500);
      await page.evaluate(() => { const b = document.querySelector('#export-sheet .export-type[data-type="print"]'); b && b.click(); });
      await page.waitForTimeout(1500);
      page.off('download', onDl169);
      const printLen169 = await page.evaluate(() => window.__printAreaLen);
      ok(`${w}px v169: calc Print runs the export builder`, pdfDownloaded169 || printLen169 > 200, `download=${pdfDownloaded169} printArea=${printLen169}`);
      await page.click('#header-menu-btn');
      await page.waitForTimeout(400);
      await page.click('#grand-total-btn');
      await page.waitForTimeout(450);
      await checkSurface(page, `${w}px grand total sheet`);
      await page.mouse.click(Math.round(w / 2), 24);
      await page.waitForTimeout(350);
      ok(`${w}px grand total sheet: backdrop tap closes`, await page.evaluate(() => document.getElementById('grandtotal-overlay').classList.contains('hidden')));


      /* v164 assertions (user §7): comment-leak scan, num-field error visibility,
         steel mm placeholders, single smooth scroll. Results for all tools were
         produced above in this same context. */
      const leak = await page.evaluate(() => {
        const bad = /\/\/\s*v\d{2,4}\s*:|\/\*|\*\//i; // v174: closed AND unclosed block-comment leaks
        const hits = [];
        ['concrete', 'blocks', 'bricks', 'steel', 'earthwork'].forEach((id) => {
          const el = document.getElementById(id + '-result');
          if (el && bad.test(el.textContent || '')) hits.push(id);
          if (el) el.querySelectorAll('details').forEach((det) => { if (bad.test(det.textContent || '')) hits.push(id + '-details'); });
        });
        if (bad.test(document.body.innerText || '')) hits.push('body-visible-text'); // v174: a head leak lands as visible body text
        const headBad = [];
        if (!document.head.querySelector('link[rel="manifest"]')) headBad.push('manifest-not-in-head');
        if (!document.head.querySelector('#theme-color-meta')) headBad.push('theme-meta-not-in-head');
        const ttl = document.head.querySelector('title');
        if (!ttl || !ttl.textContent.trim()) headBad.push('no-title-in-head');
        return { hits, headBad };
      });
      ok(`${w}px v164+v174: no comment text renders in results, details or body`, leak.hits.length === 0, leak.hits.join(','));
      ok(`${w}px v174: head intact (manifest link, theme meta, title inside <head>)`, leak.headBad.length === 0, leak.headBad.join(','));
      /* v165 assertions: settings grids stack; confirm sheet fits the phone */
      await page.evaluate(() => { if (window.openTool) window.openTool('settings'); });
      await page.waitForTimeout(350);
      const setTracks = await page.evaluate(() => {
        const g = document.querySelector('#global-settings-wrapper [class~="grid-cols-2"]');
        if (!g) return -1;
        return getComputedStyle(g).gridTemplateColumns.split(' ').filter(Boolean).length;
      });
      ok(`${w}px v165: settings grids single-column`, setTracks === 1, 'tracks=' + setTracks);
      const sheetFit = await page.evaluate(() => {
        const o = document.getElementById('confirm-overlay');
        o.classList.remove('hidden'); o.setAttribute('aria-hidden', 'false');
        const r = document.querySelector('.confirm-sheet').getBoundingClientRect();
        const out = { left: Math.round(r.left), right: Math.round(r.right), vw: window.innerWidth };
        o.classList.add('hidden'); o.setAttribute('aria-hidden', 'true');
        return out;
      });
      ok(`${w}px v165: confirm sheet inside viewport`, sheetFit.left >= -1 && sheetFit.right <= sheetFit.vw + 1, JSON.stringify(sheetFit));
      await page.click('.bn-item[data-goto="steel"]'); await page.waitForTimeout(300);
      const ph = await page.evaluate(() => {
        const btn = document.querySelector('#steel .steel-elem-btn[data-element="beam"]'); if (btn) btn.click();
        const g = (id) => { const e = document.getElementById(id); return e ? parseFloat(e.getAttribute('placeholder')) : NaN; };
        return [g('beam-width-dim'), g('beam-depth-dim'), g('column-width-dim'), g('column-depth-dim')];
      });
      ok(`${w}px v164: steel beam/column dimension placeholders are mm (>=100)`, ph.every(v => Number.isFinite(v) && v >= 100), ph.join(','));
      await page.click('.bn-item[data-goto="blocks"]'); await page.waitForTimeout(300);
      await page.evaluate(() => {
        const r = document.querySelector('input[name="block-mode"][value="area"]');
        if (r) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); }
        const a = document.getElementById('block-wall-area'); if (a) a.value = '';
        const th = document.getElementById('block-area-thickness'); if (th) th.value = '';
        document.getElementById('calculate-blocks')?.click();
      });
      await page.waitForTimeout(700);
      const errState = await page.evaluate(() => {
        const inp = document.getElementById('block-wall-area');
        const wrap = inp ? inp.closest('.num-field') : null;
        if (!inp || !wrap) return { ring: false, visible: false, marked: false };
        const rect = wrap.getBoundingClientRect();
        return { ring: wrap.classList.contains('num-error'), visible: rect.width > 0 && rect.height > 0, marked: inp.classList.contains('input-error') };
      });
      ok(`${w}px v164: .num-field error ring visible on validation failure`, errState.ring && errState.marked && errState.visible, JSON.stringify(errState));
      await page.click('.bn-item[data-goto="concrete"]'); await page.waitForTimeout(300);
      await page.evaluate(() => {
        window.__scrollCalls = 0;
        window.__origSIV = Element.prototype.scrollIntoView;
        Element.prototype.scrollIntoView = function () { window.__scrollCalls++; };
        const g = (id, v) => { const e = document.getElementById(id); if (e) { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); } };
        g('concrete-length', '5'); g('concrete-width', '4'); g('concrete-thickness', '0.15');
        document.getElementById('calculate-concrete')?.click();
      });
      await page.waitForTimeout(900);
      const scrollN = await page.evaluate(() => { const n = window.__scrollCalls || 0; if (window.__origSIV) Element.prototype.scrollIntoView = window.__origSIV; return n; });
      ok(`${w}px v164: exactly one smooth scroll after Calculate`, scrollN === 1, 'scrollIntoView calls=' + scrollN);

      ok(`${w}px: no page errors`, errors.length === 0, errors.join(' | '));
      await ctx.close();
    }
    /* v127: RTL widths (ar + ku) — home, steel, and Beam Step 2 */
    for (const lang of ['ar', 'ku', 'ks']) { // v156: Sorani (ks) joins the RTL width pass (was ar+ku only)
      for (const w of [360, 600]) {
        const ctx = await browser.newContext({ viewport: { width: w, height: 780 } });
        const page = await ctx.newPage();
        const errors = [];
        page.on('pageerror', e => errors.push(e.message));
        await page.addInitScript((lg) => { try { localStorage.setItem('introSeen', '1'); localStorage.setItem('language', lg); } catch (e) {} }, lang);
        await page.goto(base + '/', { waitUntil: 'domcontentloaded' });
        await page.waitForSelector('.app-tile', { state: 'attached', timeout: 15000 });
        await page.waitForTimeout(300);
        const dir = await page.evaluate(() => document.documentElement.dir);
        ok(`${w}px ${lang}: RTL active`, dir === 'rtl', dir);
        await checkSurface(page, `${w}px ${lang} home`);
        await page.click('.app-tile[data-goto="steel"]');
        await page.waitForTimeout(300);
        await checkSurface(page, `${w}px ${lang} steel`);
        await page.evaluate(() => { document.querySelector('.steel-elem-btn[data-element="beam"]').click(); });
        await page.waitForTimeout(300);
        await checkSurface(page, `${w}px ${lang} steel beam form`);
        const padInfo = await page.evaluate(() => {
          const els = [...document.querySelectorAll('.pro-input[data-unit]')].filter(e => e.offsetParent !== null).slice(0, 8);
          return els.map(e => ({ u: e.getAttribute('data-unit'), pr: Math.round(parseFloat(getComputedStyle(e).paddingRight) || 0) }));
        });
        ok(`${w}px ${lang} v165: unit inputs reserve badge space (physical right padding)`, padInfo.length > 0 && padInfo.every(p => p.pr >= (p.u === 'kg/m\u00b3' ? 60 : 50)), JSON.stringify(padInfo.slice(0, 3)));
        const pricePad169 = await page.evaluate(() => { const e = document.getElementById('price-sand'); return e ? Math.round(parseFloat(getComputedStyle(e).paddingRight) || 0) : -1; });
        ok(`${w}px ${lang} v169+v172: RTL price input reserves currency-badge space`, pricePad169 === 60, 'pad=' + pricePad169);
        const densPad169 = await page.evaluate(() => { const e = document.getElementById('concrete-cement-density'); return e ? Math.round(parseFloat(getComputedStyle(e).paddingRight) || 0) : -1; });
        ok(`${w}px ${lang} v169: cement-density badge space (kg/m³)`, densPad169 === 64, 'pad=' + densPad169);
        ok(`${w}px ${lang}: no page errors`, errors.length === 0, errors.join(' | '));
        await ctx.close();
      }
    }

    /* v164: desktop — result scroll-margin clears the sticky header */
    if (browser) {
      const dctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      const dpage = await dctx.newPage();
      const derrs = [];
      dpage.on('pageerror', (e) => derrs.push(String(e && e.message || e)));
      await dpage.goto(base + '/index.html', { waitUntil: 'domcontentloaded' });
      await dpage.waitForTimeout(1600);
      await dpage.evaluate(() => { try { localStorage.setItem('introSeen', '1'); } catch (e) {} });
      await dpage.reload({ waitUntil: 'domcontentloaded' });
      await dpage.waitForTimeout(1500);
      await dpage.evaluate(() => { if (window.openTool) window.openTool('concrete'); });
      await dpage.waitForTimeout(600);
      const marginInfo = await dpage.evaluate(() => {
        const res = document.getElementById('concrete-result');
        const hdr = document.querySelector('.app-header');
        if (!res || !hdr) return null;
        const mt = parseFloat(getComputedStyle(res).scrollMarginTop) || 0;
        const hr = hdr.getBoundingClientRect();
        return { marginTop: mt, headerBottom: Math.round(hr.bottom), headerHeight: Math.round(hr.height) };
      });
      ok('desktop v164: scroll-margin-top clears the sticky header', !!marginInfo && marginInfo.marginTop >= marginInfo.headerBottom, JSON.stringify(marginInfo));
      ok('desktop v164: no page errors', derrs.length === 0, derrs.join(' | '));
      await dctx.close();
    }
  } finally {
    if (browser) await browser.close().catch(() => {});
    server.close();
  }
  console.log(fails ? `\nMOBILE GEOMETRY FAILURES: ${fails}` : '\nALL MOBILE GEOMETRY CHECKS PASSED');
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error('FAIL', e && e.stack || e); process.exit(1); });

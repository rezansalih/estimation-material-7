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
   v127 extensions: wizard Step 2 (steel Beam, custom masonry), the Summary /
   Grand Total / Export sheets with backdrop-tap dismissal, and ar/ku RTL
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
              parentIsNumField: !!el && el.parentElement.classList.contains('num-field'),
              doubleWrapped: !!(el && el.closest('.input-clear-wrap')),
              right: r ? Math.round(r.right) : -1,
              width: r ? Math.round(r.width) : -1,
            };
          });
          ok(`${w}px blocks: numeric field single-wrapped with room to spare`,
             nf.found && nf.parentIsNumField && !nf.doubleWrapped && nf.right <= w + 1 && nf.width > 120,
             JSON.stringify(nf));
        }
        /* v127: wizard Step 2 — tap Next into the widest second-step forms */
        if (tool === 'steel') {
          await page.evaluate(() => { const sel = document.getElementById('steel-element-selector'); sel.value = 'beam'; sel.dispatchEvent(new Event('change', { bubbles: true })); });
          await page.waitForTimeout(150);
          await page.click('.tab-content:not(.hidden) .wizard-nav .btn-primary');
          await page.waitForTimeout(300);
          const s2vis = await page.evaluate(() => { const c = document.getElementById('steel-step-2-card'); return !!(c && c.offsetParent !== null); });
          ok(`${w}px steel beam: Step 2 visible after Next`, s2vis);
          await checkSurface(page, `${w}px steel beam step2`);
          await page.evaluate(() => { const sel = document.getElementById('steel-element-selector'); sel.value = 'column'; sel.dispatchEvent(new Event('change', { bubbles: true })); });
          await page.waitForTimeout(200);
          await checkSurface(page, `${w}px steel column step2`);
        }
        if (tool === 'blocks' || tool === 'bricks') {
          await page.evaluate((id) => { const sel = document.getElementById(id); sel.value = 'custom'; sel.dispatchEvent(new Event('change', { bubbles: true })); }, tool === 'blocks' ? 'block-type' : 'brick-type');
          await page.waitForTimeout(150);
          await page.click('.tab-content:not(.hidden) .wizard-nav .btn-primary');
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
      await page.click('#header-menu-btn');
      await page.waitForTimeout(400);
      await page.click('#grand-total-btn');
      await page.waitForTimeout(450);
      await checkSurface(page, `${w}px grand total sheet`);
      await page.mouse.click(Math.round(w / 2), 24);
      await page.waitForTimeout(350);
      ok(`${w}px grand total sheet: backdrop tap closes`, await page.evaluate(() => document.getElementById('grandtotal-overlay').classList.contains('hidden')));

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
        await page.evaluate(() => { const sel = document.getElementById('steel-element-selector'); sel.value = 'beam'; sel.dispatchEvent(new Event('change', { bubbles: true })); });
        await page.waitForTimeout(150);
        await page.click('.tab-content:not(.hidden) .wizard-nav .btn-primary');
        await page.waitForTimeout(300);
        await checkSurface(page, `${w}px ${lang} steel beam step2`);
        ok(`${w}px ${lang}: no page errors`, errors.length === 0, errors.join(' | '));
        await ctx.close();
      }
    }
  } finally {
    if (browser) await browser.close().catch(() => {});
    server.close();
  }
  console.log(fails ? `\nMOBILE GEOMETRY FAILURES: ${fails}` : '\nALL MOBILE GEOMETRY CHECKS PASSED');
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error('FAIL', e && e.stack || e); process.exit(1); });

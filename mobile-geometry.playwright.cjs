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
   (needs the Playwright browser once:  npx playwright install chromium) */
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
    const panel = document.querySelector('.tab-content:not(.hidden)');
    const scope = panel || document;
    const bad = [...scope.querySelectorAll('input, select, button')]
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
      }
      ok(`${w}px: no page errors`, errors.length === 0, errors.join(' | '));
      await ctx.close();
    }
  } finally {
    if (browser) await browser.close().catch(() => {});
    server.close();
  }
  console.log(fails ? `\nMOBILE GEOMETRY FAILURES: ${fails}` : '\nALL MOBILE GEOMETRY CHECKS PASSED');
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error('FAIL', e && e.stack || e); process.exit(1); });

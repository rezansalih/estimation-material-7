/* v107: file-preview guard runtime check.
   Case A — resources BLOCKED (the Arena workspace file viewer): the guard
   must arm and swap the raw page for the multilingual notice.
   Case B — resources LOADED (real browser / test harness): the guard must
   never arm and the notice must stay hidden.
   Case C — CSSOM-blocked but styled (the file:// world): the guard must
   never arm and the notice must stay hidden.
   Case D — material-estimator.html (one-file build): styles and scripts are
   inlined, so even with no network the guard must stay off and the full app
   shell must build.
   Needs the dev server on :8000 for case B. */
const assert = require('assert');
const path = require('path');
const { JSDOM } = require('jsdom');

const tick = (ms) => new Promise((r) => setTimeout(r, ms));
const quiet = (win) => {
  win.matchMedia = (q) => ({ matches: false, media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
  win.scrollTo = () => {};
};

(async () => {
  /* ---- Case A: blocked resources ---- */
  const a = await JSDOM.fromFile(path.join(__dirname, '..', 'index.html'), {
    runScripts: 'dangerously', pretendToBeVisual: true,
    beforeParse(win) {
      quiet(win);
      win.HTMLCanvasElement.prototype.getContext = function () {
        return { font: '', fillStyle: '', textBaseline: '', measureText: (t) => ({ width: String(t).length * 8 }), fillText() {}, scale() {} };
      };
      win.HTMLCanvasElement.prototype.toDataURL = () => 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
    },
  });
  await tick(600);
  const wa = a.window;
  const docA = wa.document;
  assert.ok(docA.documentElement.classList.contains('boot-guard'), 'blocked: guard must arm');
  const notice = docA.getElementById('viewer-guard-notice');
  assert.ok(notice, 'blocked: notice must exist');
  assert.notStrictEqual(wa.getComputedStyle(notice).display, 'none', 'blocked: notice must be visible');
  assert.ok(notice.textContent.indexOf('Material Estimator') !== -1, 'blocked: notice names the live preview panel');
  const visible = [...docA.body.children].filter((el) => el.id !== 'viewer-guard-notice' && wa.getComputedStyle(el).display !== 'none');
  assert.strictEqual(visible.length, 0, 'blocked: raw page must be hidden, leaked: ' + visible.map((v) => v.tagName + '#' + (v.id || '')).join(','));
  console.log('PASS blocked-resources: guard armed, notice visible, raw page hidden');
  // window.close() skipped: jsdom rAF crash after close (see probes)

  /* ---- Case B: resources loaded ---- */
  const b = await JSDOM.fromURL('http://localhost:8000/index.html', {
    runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true,
    beforeParse(win) {
      quiet(win);
      win.HTMLCanvasElement.prototype.getContext = function () {
        return { font: '', fillStyle: '', textBaseline: '', measureText: (t) => ({ width: String(t).length * 8 }), fillText() {}, scale() {} };
      };
      win.HTMLCanvasElement.prototype.toDataURL = () => 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
    },
  });
  await tick(1500);
  const wb = b.window;
  assert.ok(!wb.document.documentElement.classList.contains('boot-guard'), 'loaded: guard must stay off');
  assert.strictEqual(wb.getComputedStyle(wb.document.getElementById('viewer-guard-notice')).display, 'none', 'loaded: notice must stay hidden');
  assert.ok(wb.document.getElementById('app-menu') && wb.document.querySelector('.bn-item'), 'loaded: app shell + nav built');
  console.log('PASS resources-loaded: guard off, notice hidden');

  /* ---- Case C: styles APPLIED but CSSOM rules unreadable (file:// in real
     browsers). The guard must NOT arm — the app renders fine there. ---- */
  const c = await JSDOM.fromFile(path.join(__dirname, '..', 'index.html'), {
    runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true,
    beforeParse(win) {
      quiet(win);
      win.HTMLCanvasElement.prototype.getContext = function () {
        return { font: '', fillStyle: '', textBaseline: '', measureText: (t) => ({ width: String(t).length * 8 }), fillText() {}, scale() {} };
      };
      win.HTMLCanvasElement.prototype.toDataURL = () => 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
      Object.defineProperty(win.CSSStyleSheet.prototype, 'cssRules', {
        configurable: true,
        get() { throw new win.DOMException('SecurityError', 'SecurityError'); },
      });
    },
  });
  await tick(1500);
  const wc = c.window;
  const probe = wc.document.createElement('div');
  probe.className = 'hidden';
  wc.document.body.appendChild(probe);
  const applied = wc.getComputedStyle(probe).display === 'none';
  probe.parentNode.removeChild(probe);
  assert.ok(applied, 'file-styles case: stylesheet must actually apply (probe setup)');
  assert.ok(!wc.document.documentElement.classList.contains('boot-guard'), 'file-styles case: guard must stay off when styles apply');
  assert.strictEqual(wc.getComputedStyle(wc.document.getElementById('viewer-guard-notice')).display, 'none', 'file-styles case: notice must stay hidden');
  console.log('PASS cssom-blocked-but-styled (file:// world): guard off, notice hidden');

  /* ---- Case D: one-file build (material-estimator.html) ---- */
  const d = await JSDOM.fromFile(path.join(__dirname, '..', 'material-estimator.html'), {
    runScripts: 'dangerously', pretendToBeVisual: true,
    beforeParse(win) {
      quiet(win);
      win.HTMLCanvasElement.prototype.getContext = function () {
        return { font: '', fillStyle: '', textBaseline: '', measureText: (t) => ({ width: String(t).length * 8 }), fillText() {}, scale() {} };
      };
      win.HTMLCanvasElement.prototype.toDataURL = () => 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
    },
  });
  // everything is inlined — poll for the full app shell (nav + wiring)
  const t0 = Date.now();
  while (Date.now() - t0 < 8000 &&
    !(d.window.document.querySelector('.bn-item') && typeof d.window.openGrandTotal === 'function')) {
    await tick(100);
  }
  const wd = d.window;
  // v123 (user report): the guard is index.html-only — its block, notice and
  // detector script were dead markup in the standalone file (the onefile
  // inlines its CSS, so the detector could never fire). Explicit user direction
  // overrides the old "notice present but hidden" pin: now it must be ABSENT.
  assert.ok(!wd.document.documentElement.classList.contains('boot-guard'), 'onefile: guard must stay off');
  assert.ok(!wd.document.getElementById('viewer-guard-notice'), 'v123: onefile must not contain the viewer-guard notice (index.html-only)');
  assert.ok(!/viewer-guard|boot-guard/.test(wd.document.documentElement.outerHTML.slice(0, 400000)), 'v123: no viewer-guard markup left in the onefile');
  assert.ok(wd.document.getElementById('app-menu') && wd.document.querySelector('.bn-item'), 'onefile: app shell + nav built from inlined scripts');
  assert.ok(typeof wd.openGrandTotal === 'function', 'onefile: app fully wired');
  const probeD = wd.document.createElement('div');
  probeD.className = 'hidden';
  wd.document.body.appendChild(probeD);
  const appliedD = wd.getComputedStyle(probeD).display === 'none';
  probeD.parentNode.removeChild(probeD);
  assert.ok(appliedD, 'onefile: inlined stylesheet must apply (probe setup)');
  console.log('PASS onefile build: guard absent (index.html-only, v123), full app works with zero network');

  console.log('ALL VIEWER-GUARD CHECKS PASSED');
  process.exit(0);
})().catch((e) => { console.error('FAIL', e && e.stack || e); process.exit(1); });

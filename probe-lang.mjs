/* v106 language-leak probe: user-faithful VISIBLE-surface scan.
   Every scenario = act like a user, switch the language, then scan only
   what is on screen (skip hidden subtrees + hidden plumbing). */
import { JSDOM, VirtualConsole } from 'jsdom';
const tick = ms => new Promise(r => setTimeout(r, ms));

function makeDom(bootLang) {
  const vc = new VirtualConsole();
  vc.on('jsdomError', () => {});
  return JSDOM.fromURL('http://localhost:8000/index.html', {
    runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, virtualConsole: vc,
    beforeParse(win) {
      win.HTMLCanvasElement.prototype.getContext = function () {
        return { font: '', fillStyle: '', textBaseline: '', measureText: t => ({ width: String(t).length * 8 }), fillText() {}, scale() {} };
      };
      win.HTMLCanvasElement.prototype.toDataURL = () => 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
      win.matchMedia = q => ({ matches: false, media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent: () => false });
      win.scrollTo = () => {}; win.Element.prototype.scrollIntoView = () => {};
      Object.defineProperty(win, 'innerWidth', { value: 390, configurable: true });
      win.localStorage.setItem('language', bootLang);
      win.URL.createObjectURL = () => 'blob:fake'; win.URL.revokeObjectURL = () => {};
      win.confirm = () => true; win.navigator.clipboard = { writeText: () => Promise.resolve() };
    },
  });
}

const AR = /[\u0600-\u06FF]/;
const LATIN = /[A-Za-z]{2,}/;
const AR_WHITELIST = [/د\.ع/];               // currency label is bilingual by design
const LATIN_WHITELIST = [/^(m|m2|m3|mm|cm|kg|km|g|t|n\/a|iqd|pdf|csv|brc|ok|s\d+|x)$/i,
  /^(kg|m|mm|cm|km|g|t|m2|m3|m³|m²)(\/(kg|m|mm|cm|m2|m3|m³|m²))?[.,;:!]*$/i,
  /^(en|ku|ks|ar|ckb)$/i, /^https?:/, /^\d/];

function isHidden(el, doc) {
  for (let n = el; n && n !== doc; n = n.parentElement) {
    if (n.hidden) return true;
    if (n.getAttribute && n.getAttribute('aria-hidden') === 'true') return true;
    if (n.classList && n.classList.contains('hidden')) return true;
    if (n.id === 'print-area') return true;
    if (n.classList && (n.classList.contains('export-hidden') || n.id === 'grandtotal-export-block')) return true;
  }
  return false;
}

function scanVisible(dom, mode) {
  const doc = dom.window.document;
  const leaks = [];
  const check = (text, where) => {
    if (!text) return;
    const bits = String(text).split(/\s+/).filter(w => w.trim());
    bits.forEach(w0 => {
      const word = w0.trim().replace(/^[("'«»]+|[)\"'«».,;:!؟]+$/g, '');
      if (!word) return;
      if (mode === 'en') {
        if (AR.test(word) && !AR_WHITELIST.some(r => r.test(word))) leaks.push(`AR "${word}" @${where}`);
      } else {
        if (LATIN.test(word) && !LATIN_WHITELIST.some(r => r.test(word))) leaks.push(`LATIN "${word}" @${where}`);
      }
    });
  };
  const walk = (el) => {
    if (isHidden(el, doc)) return;
    if (el.id === 'app' && el.childNodes.length === 0) return;
    if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE'].includes(el.tagName)) return;
    if (el.id === 'lang-indicator-label' || (el.closest && el.closest('#lang-indicator-label'))) return;
    for (const n of el.childNodes) {
      if (n.nodeType === 3) {
        const t = n.textContent.trim();
        if (t) {
          let where = el.id || el.className || el.dataset.lang || el.tagName;
          where = String(where).slice(0, 30);
          check(t, where);
        }
      } else if (n.nodeType === 1) {
        if (n.getAttribute('placeholder')) check(n.getAttribute('placeholder'), (n.id || 'ph') + '/placeholder');
        if (n.getAttribute('title')) check(n.getAttribute('title'), (n.id || n.className || 'title') + '/title');
        if (n.getAttribute('aria-label')) check(n.getAttribute('aria-label'), (n.id || 'aria') + '/aria');
        walk(n);
      }
    }
  };
  walk(doc.body);
  return leaks;
}

function fmt(leaks) {
  if (!leaks.length) return 'CLEAN';
  return `${leaks.length} LEAKS: ` + leaks.slice(0, 8).join(' | ') + (leaks.length > 8 ? ` …+${leaks.length - 8}` : '');
}

async function scenario(boot, to, name, setup) {
  const dom = await makeDom(boot);
  await tick(1300);
  {
    await setup(dom);
    const sel = dom.window.document.getElementById('language-selector');
    sel.value = to;
    sel.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await tick(700);
    const leaks = scanVisible(dom, to);
    console.log(`${name.padEnd(44)} [${boot}->${to}] ${fmt(leaks)}`);
    return leaks.length;
  }
}

const calcConcrete = async (dom) => {
  const d = dom.window.document;
  d.querySelector('.bn-item[data-goto="concrete"]').click(); await tick(200);
  d.getElementById('concrete-length').value = '5';
  d.getElementById('concrete-width').value = '4';
  d.getElementById('concrete-thickness').value = '0.2';
  d.getElementById('concrete-cement-cost').value = '5000';
  d.getElementById('concrete-sand-cost').value = '30000';
  d.getElementById('concrete-aggregate-cost').value = '40000';
  d.getElementById('calculate-concrete').click(); await tick(350);
};

let bad = 0;
console.log('==== v106 language-switch leak probe (visible surfaces) ====');
bad += await scenario('ks', 'en', 'home + switch', async () => {});
bad += await scenario('ks', 'en', 'concrete result open + switch', calcConcrete);
bad += await scenario('ks', 'en', 'settings screen + switch (back-title!)', async (dom) => {
  await calcConcrete(dom);
  dom.window.document.getElementById('open-settings-btn').click(); await tick(200);
});
bad += await scenario('ks', 'en', 'quote sheet open + switch', async (dom) => {
  await calcConcrete(dom);
  dom.window.document.getElementById('workspace-quote-btn').click(); await tick(300);
});
bad += await scenario('ks', 'en', 'grand total open + switch', async (dom) => {
  await calcConcrete(dom);
  dom.window.document.getElementById('grand-total-btn').click(); await tick(300);
});
bad += await scenario('ks', 'en', 'history open + switch', async (dom) => {
  await calcConcrete(dom);
  const d = dom.window.document;
  d.getElementById('save-history-btn')?.click(); await tick(150);
  d.getElementById('workspace-history-btn').click(); await tick(250);
});
bad += await scenario('ks', 'en', 'return-to-tool after switch (settings roundtrip)', async (dom) => {
  await calcConcrete(dom);
  const d = dom.window.document;
  d.getElementById('open-settings-btn').click(); await tick(150);
  const sel = d.getElementById('language-selector');
  sel.value = 'en'; sel.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
  await tick(600);
  d.querySelector('.bn-item[data-goto="concrete"]').click(); await tick(250);
});
bad += await scenario('en', 'ks', 'concrete result open + switch (reverse)', calcConcrete);
bad += await scenario('en', 'ks', 'quote sheet open + switch (reverse)', async (dom) => {
  await calcConcrete(dom);
  dom.window.document.getElementById('workspace-quote-btn').click(); await tick(300);
});
bad += await scenario('ar', 'en', 'concrete result open + switch (ar->en)', calcConcrete);
console.log(bad === 0 ? '>>> ALL SCENARIOS CLEAN' : `>>> ${bad} scenario leak groups remain`);
process.exit(bad === 0 ? 0 : 1);

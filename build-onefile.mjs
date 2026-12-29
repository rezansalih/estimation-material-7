// Builds material-estimator.html — ONE self-contained file (CSS + fonts +
// icons + app.js + jspdf all inlined) so the app opens and works from ANY
// browser, including file:// after a plain download. The multi-file release
// stays canonical for hosting; this is the convenience copy.
//
// Faithful-order rule: index.html loads app.js with `defer`, so app.js runs
// AFTER every inline script in the body. Inline scripts cannot be deferred,
// so the inlined blocks are appended at the very end of <body> — giving the
// same execution order as the defer semantics (inline scripts first, then
// jspdf, then app.js).
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');
const readB64 = (p) => readFileSync(join(root, p)).toString('base64');

let html = read('index.html');

// ---- 1) CSS with fonts inlined as data URIs -----------------------------
let css = read('new-style.css');
for (const f of ['symbols', 'vazirmatn-arabic', 'vazirmatn-extra', 'vazirmatn-latin']) {
  const before = css;
  css = css.split(`url('./fonts/${f}.woff2')`).join(`url(data:font/woff2;base64,${readB64('fonts/' + f + '.woff2')})`);
  if (css === before) throw new Error('font ref not found in css: ' + f);
}
if (/url\(['"]?\.?\/?fonts\//.test(css)) throw new Error('unresolved font url left in css');
// v117: nav glyph masks are already embedded as data URIs in new-style.css
// (user's phone could not fetch separate image files — v117 bug fix). If a
// source ever regresses to a file reference, inline it here; otherwise verify.
const MATERIALS = ['concrete', 'blocks', 'bricks', 'steel', 'earthwork'];
for (const m of ['home', ...MATERIALS]) {
  const ref = `url('./icons/nav-${m}.png')`;
  if (css.includes(ref)) {
    css = css.split(ref).join(`url(data:image/png;base64,${readB64('icons/nav-' + m + '.png')})`);
  } else if (!css.includes(`bn-glyph-${m}`) || !/url\(("data:image\/svg\+xml,|data:image\/png;base64,)/.test(css)) { // v161: glyphs are inline SVG now
    throw new Error('nav glyph missing (neither file ref nor data URI): ' + m);
  }
}
if (css.includes('</style')) throw new Error('</style inside css');
const linkTag = '<link rel="stylesheet" href="./new-style.css">';
if (!html.includes(linkTag)) throw new Error('css link tag not found');
html = html.split(linkTag).join(`<style id="onefile-styles">\n${css}\n</style>`);

// ---- 2) brand logo img + favicon inlined; other icon links stripped -----
if (html.includes('<img src="./icon-192.png"')) {
  html = html.split('<img src="./icon-192.png"').join(`<img src="data:image/png;base64,${readB64('icon-192.png')}"`);
} else if (!html.includes('<img src="data:image/png;base64,')) {
  throw new Error('logo img not found (neither file ref nor data URI)');
}
const svgB64 = Buffer.from(read('icon.svg'), 'utf8').toString('base64');
if (!html.includes('<link rel="icon" href="./icon.svg" type="image/svg+xml">')) throw new Error('svg favicon link not found');
html = html.split('<link rel="icon" href="./icon.svg" type="image/svg+xml">').join(
  `<link rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,${svgB64}">`);
html = html.split('\n    <link rel="icon" href="./favicon.ico" sizes="any">').join('');
html = html.split('\n    <link rel="apple-touch-icon" sizes="180x180" href="./apple-touch-icon.png">').join('');
html = html.split('\n    <link rel="manifest" href="./manifest.webmanifest">').join('');

// ---- 2b) material tile icons inlined as data URIs ------------------------
// v117: material tile icons are already embedded as data URIs in index.html
// (same mobile bug fix as the nav glyphs). Inline if a file ref ever returns.
for (const m of MATERIALS) {
  const ref = `src="./icons/mat-${m}.png"`;
  if (html.includes(ref)) {
    html = html.split(ref).join(`src="data:image/png;base64,${readB64('icons/mat-' + m + '.png')})`);
  } else if (!html.includes(`src="data:image/png;base64,`) ) {
    throw new Error('material icon missing (neither file ref nor data URI): ' + m);
  }
}

// ---- 2c) v123 (user report): the file-preview guard is index.html-only ---
// The guard exists for viewers that block the EXTERNAL stylesheet. The
// onefile inlines its CSS in <style id="onefile-styles">, so the detector can
// never fire there — the block, its notice and its script were ~2.5 KB of
// dead markup in the standalone file. Strip all three (index.html unchanged).
const vgStyleStart = html.indexOf('<style id="viewer-guard">');
if (vgStyleStart < 0) throw new Error('viewer-guard style not found');
const vgStyleEnd = html.indexOf('</style>', vgStyleStart);
if (vgStyleEnd < 0) throw new Error('viewer-guard style end not found');
html = html.slice(0, vgStyleStart) + html.slice(vgStyleEnd + '</style>'.length);
const vgNoticeStart = html.indexOf('<!-- v107: shown only when');
if (vgNoticeStart < 0) throw new Error('viewer-guard notice comment not found');
const vgDetStart = html.indexOf('/* v107 file-preview guard detector.');
if (vgDetStart < 0) throw new Error('viewer-guard detector not found');
const vgDetEnd = html.indexOf('</script>', vgDetStart);
if (vgDetEnd < 0) throw new Error('viewer-guard detector end not found');
html = html.slice(0, vgNoticeStart) + html.slice(vgDetEnd + '</script>'.length);
if (html.includes('viewer-guard') || html.includes('boot-guard')) throw new Error('viewer-guard leftover in onefile');

// ---- 2d) v155: single-file trim — no service worker, no stale CSS comment --
// A lone .html file has no sw.js beside it; registering one only 404s (and the
// "external stylesheet" comment is wrong once the CSS is embedded above).
const swCommentIdx = html.indexOf('/* ===== OFFLINE APP REGISTRATION ===== */');
if (swCommentIdx < 0) throw new Error('SW registration block not found');
const swScriptStart = html.lastIndexOf('<script>', swCommentIdx);
const swScriptEnd = html.indexOf('</script>', swCommentIdx);
if (swScriptStart < 0 || swScriptEnd < 0) throw new Error('SW block bounds not found');
html = html.slice(0, swScriptStart) + html.slice(swScriptEnd + '</script>'.length);
if (html.includes('serviceWorker.register')) throw new Error('SW register leftover in onefile');
const cssComment = '<!-- App styling lives in ./new-style.css (the single-file build embeds its own copy of it). -->';
if (!html.includes(cssComment)) throw new Error('css comment not found');
html = html.split(cssComment).join('');

// ---- 3) scripts inlined at end of body (defer-order preserved) ----------
const jspdf = read('vendor/jspdf.umd.min.js');
const app = read('app.js');
for (const s of ['<script src="./vendor/jspdf.umd.min.js" defer></script>', '<script src="./app.js" defer></script>']) {
  if (!html.includes(s)) throw new Error('script tag missing: ' + s);
  html = html.split(s).join('');
}
if (jspdf.includes('</script') || app.includes('</script')) throw new Error('</script inside js');
if (!html.includes('</body>')) throw new Error('</body> not found');
html = html.split('</body>').join(`<script>\n${jspdf}\n</script>\n<script>\n${app}\n</script>\n</body>`);

// ---- verbatim integrity: js sources must appear unaltered ($-patterns
// in String.replace used to corrupt them — split/join above is literal) ----
if (!html.includes(app)) throw new Error('app.js content corrupted in output');
if (!html.includes(jspdf)) throw new Error('jspdf content corrupted in output');

// ---- sanity: nothing external left except harmless comments ------------
for (const bad of ['<script src="./', '<link rel="stylesheet"', 'src="./icon', 'src="./icons/', "url('./icons/", 'url(./icons/', 'url(\'./fonts/']) {
  if (html.includes(bad)) throw new Error('external ref left in onefile: ' + bad);
}

writeFileSync(join(root, 'material-estimator.html'), html);
console.log('material-estimator.html written:', html.length, 'bytes');

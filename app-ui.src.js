/* ==========================================================================
   app-ui.js — presentation layer
   Adds bottom navigation, guided steps, touch steppers and the result hero.
   It NEVER touches calculation logic: it only moves/annotates existing DOM.
   Runs after the main app script on DOMContentLoaded.
   ========================================================================== */
(function () {
  'use strict';
  var localStorage = window.__meStorage;
  var doc = document;
  var body = doc.body;

  // Material ids double as glyph names: nav glyphs are CSS mask-image data
  // URIs (.bn-glyph-<id> in new-style.css) and home-tile art is embedded
  // data URIs in index.html. The PNG masters live in workspace icons/ only
  // (v150: no longer shipped in the release or precached).
  var TOOLS = [
    { id: 'concrete',  icon: 'concrete',  key: 'tabConcrete'  },
    { id: 'blocks',    icon: 'blocks',    key: 'tabBlocks'    },
    { id: 'bricks',    icon: 'bricks',    key: 'tabBricks'    },
    { id: 'steel',     icon: 'steel',     key: 'tabSteel'     },
    { id: 'earthwork', icon: 'earthwork', key: 'tabEarthwork' }
  ];

  // The translation table lives inside the app script's scope, so read strings
  // back off the DOM: every translatable string has a [data-lang] carrier that
  // applyTranslations() keeps current. That keeps the UI layer localised too.
  var t = function (key, fallback) {
    // v72: prefer the live dictionary — wizard-only strings (Back, Next,
    // Review & calculate, Step) have no [data-lang] carrier and used to fall
    // back to English on phones.
    try {
      var lang = localStorage.getItem('language') || 'en';
      var dict = (typeof translations !== 'undefined' && translations) || window.__translations;
      if (dict && dict[lang] && dict[lang][key]) {
        return dict[lang][key];
      }
    } catch (e) {}
    var el = doc.querySelector('[data-lang="' + key + '"]');
    var txt = el ? el.textContent.trim() : '';
    return txt || fallback;
  };

  /* -------------------------------------------------- 1. bottom nav bar --- */
  function buildBottomNav() {
    var nav = doc.createElement('nav');
    nav.className = 'bottom-nav';
    nav.id = 'bottom-nav';
    nav.setAttribute('data-lang-aria', 'calculatorsNav');
    nav.setAttribute('aria-label', t('calculatorsNav', 'Calculators'));

    nav.appendChild(navButton({ id: 'home', key: 'homeBack', icon: 'home', label: function () { return t('homeBack', 'All tools'); } }));
    TOOLS.forEach(function (tool) {
      nav.appendChild(navButton({
        id: tool.id, icon: tool.icon, key: tool.key,
        label: function () { return t(tool.key, tool.id); }
      }));
    });
    // v114: the "Project Total" nav button was removed by user request — the
    // Project Grand Total already lives in the app menu (first item) and on
    // the home "Session items" metric card.
    body.appendChild(nav);

    function navButton(cfg) {
      var b = doc.createElement('button');
      b.type = 'button';
      b.className = 'bn-item';
      b.setAttribute('data-goto', cfg.id);
      b.setAttribute('data-lang-key', cfg.key);
      b.innerHTML =
        '<span class="bn-icon"><span class="bn-glyph bn-glyph-' + cfg.icon + '" aria-hidden="true"></span></span>' +
        '<span class="bn-label"></span>';
      b.querySelector('.bn-label').textContent = cfg.label();
      if (cfg.badgeId) {
        var badge = doc.createElement('span');
        badge.className = 'bn-badge';
        badge.id = cfg.badgeId;
        b.appendChild(badge);
      }
      b.addEventListener('click', function () {
        if (navigator.vibrate) navigator.vibrate(18);
        if (cfg.action) { cfg.action(); }
        else if (cfg.id === 'home') { window.goHomeUI ? window.goHomeUI() : location.reload(); }
        else { window.openToolUI ? window.openToolUI(cfg.id) : null; }
      });
      return b;
    }
    return nav;
  }

  /* ---------------------------------------- 2. contextual action bar ----- */
  function buildActionBar() {
    if (doc.getElementById('mobile-actions')) return;

    var bar = doc.createElement('div');
    bar.className = 'mobile-actions';
    bar.id = 'mobile-actions';

    var reset = doc.createElement('button');
    reset.type = 'button';
    reset.className = 'ma-icon';
    reset.id = 'mobile-reset';
    reset.setAttribute('data-lang-aria', 'resetFormLabel');
    reset.setAttribute('aria-label', t('resetBtn', 'Reset'));
    reset.innerHTML = '<svg class="lucide" aria-hidden="true"><use href="#i-rotate-ccw"></use></svg>';

    var calc = doc.createElement('button');
    calc.type = 'button';
    calc.className = 'btn btn-primary ma-primary';
    calc.id = 'mobile-calculate';
    calc.innerHTML = '<span data-lang="calculateBtn"></span>';
    calc.querySelector('span').textContent = t('calculateBtn', 'Calculate');

    bar.appendChild(reset);
    bar.appendChild(calc);
    body.appendChild(bar);
  }

  /* ------------------------------------- 2b. decimal-comma input guard --- */
  /* Numeric fields are type="text" + inputmode so comma-decimal keyboards
     (ar/kur Android & iOS) can type "2,5" — normalize it to "2.5" on input.
     (the old numeric input type silently rejected "," — "2,5" became "" or "25".) */
  (function installDecimalCommaGuard(doc) {
    function isNumericField(el) {
      return !!el && el.tagName === 'INPUT' &&
        (el.getAttribute('inputmode') === 'decimal' || el.getAttribute('inputmode') === 'numeric');
    }
    function normalizeNumText(t) {
      var s = String(t)
        .replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); })
        .replace(/[\u06F0-\u06F9]/g, function (d) { return String(d.charCodeAt(0) - 0x06F0); })
        .replace(/\u066B/g, ',')   // Arabic decimal separator -> decimal comma
        .replace(/\u066C/g, '');   // Arabic thousands separator -> drop
      s = s.replace(/\s/g, '');
      /* v169: units stripped BEFORE the thousands-comma decision below — "5,200 m" used to fail the grouping regex and parse as 5.200 */
      s = s.replace(/(mm|cm|m2|m3|m²|m³|kg|litres?|liters?|bags?|ltr|l|m)\s*$/i, '');
      if (s.indexOf(',') !== -1) {
        if (s.indexOf('.') !== -1) {
          // both separators present: the later one is the decimal point
          if (s.lastIndexOf(',') > s.lastIndexOf('.')) s = s.replace(/\./g, '').replace(',', '.');
          else s = s.replace(/,/g, '');
        } else if ((s.match(/,/g) || []).length >= 2 || /^(?!0,)[1-9]\d{0,2}(,\d{3})+$/.test(s)) { // v165: 0,115 / 0,200 are decimal commas, never thousands (was a 1000x error)
          // v153: thousands separators (1,500,000 / 1,200) — never a decimal comma
          s = s.replace(/,/g, '');
        } else {
          s = s.replace(',', '.').replace(/,/g, '');
        }
      }
      /* v153: drop a unit typed after the number ("100 mm", "2.5 m³", "20 cm") */
      return s.replace(/[^\d.-]/g, '');
    }
    window.__normalizeNumText = normalizeNumText;
    doc.addEventListener('input', function (e) {
      var el = e.target;
      if (!isNumericField(el)) return;
      var v = el.value;
      if (/^[0-9.\-]*$/.test(v)) return; // already clean — leave the caret alone
      var pos = el.selectionStart == null ? v.length : el.selectionStart;
      var commasBefore = (v.slice(0, pos).match(/[,\u066B]/g) || []).length;
      var nv = normalizeNumText(v);
      el.value = nv;
      // v155: a comma converted to '.' keeps the caret; commas REMOVED (thousands groups, second separator) and stripped spaces shift it left (was: +commasBefore jumped it right)
      var sFlat = v.replace(/\s/g, '');
      var commasRemoved = ((sFlat.match(/,/g) || []).length >= 2 || /,\d{3}$/.test(sFlat) || (sFlat.indexOf(',') !== -1 && sFlat.indexOf('.') !== -1 && sFlat.lastIndexOf('.') > sFlat.lastIndexOf(','))) ? commasBefore : 0;
      var removedBefore = (v.slice(0, pos).match(/[\s\u066C]/g) || []).length + commasRemoved;
      var np = Math.max(0, Math.min(pos - removedBefore, nv.length));
      try { el.setSelectionRange(np, np); } catch (_) {}
    });
  })(document);

  /* --------------------------------------- 2c. Enter key calculates --- */
  (function installEnterToCalculate(doc) {
    var SECTIONS = ['concrete', 'blocks', 'bricks', 'steel', 'earthwork'];
    doc.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' || e.isComposing || e.defaultPrevented) return;
      var t = e.target;
      if (!t || !t.closest) return;
      if (t.tagName !== 'INPUT' && t.tagName !== 'SELECT') return;
      if (t.closest('#quote-overlay') || t.closest('#app-menu') || t.closest('#global-settings-wrapper')) return;
      for (var i = 0; i < SECTIONS.length; i++) {
        var sec = doc.getElementById(SECTIONS[i]);
        if (sec && !sec.classList.contains('hidden') && sec.contains(t)) {
          var btn = sec.querySelector('[id^="calculate-"]') || doc.getElementById('mobile-calculate');
          if (btn) { e.preventDefault(); btn.click(); }
          return;
        }
      }
    });
  })(document);

  /* ------------------------------------------------------- 3. steppers --- */
  var STEPPER_SKIP = { wastage: 1 };

  function addSteppers(root) {
    var inputs = root.querySelectorAll('input[inputmode="decimal"], input[inputmode="numeric"]');
    Array.prototype.forEach.call(inputs, function (input) {
      if (input.parentElement && input.parentElement.classList.contains('num-field')) return;
      if (STEPPER_SKIP[input.id]) return;
      if (input.type === 'hidden') return;

      var step = parseFloat(input.getAttribute('step'));
      if (!isFinite(step) || step <= 0) step = (input.getAttribute('step') || '').indexOf('.') >= 0 ? 0.01 : 1;
      /* v153: metre dimension fields step 5 cm — 1 cm taps made typing 3 m take hundreds of taps */
      var saneSpec = (input.getAttribute('data-sane') || '').split(':');
      if (saneSpec[2] === 'm' && step < 0.05 && !/thickness|wall-width/.test(input.id || '')) step = 0.05; // v159: thickness fields keep their 1 cm step
      var min = input.hasAttribute('min') ? parseFloat(input.getAttribute('min')) : -Infinity;
      var max = input.hasAttribute('max') ? parseFloat(input.getAttribute('max')) : Infinity;

      var wrap = doc.createElement('div');
      wrap.className = 'num-field';
      input.parentNode.insertBefore(wrap, input);
      wrap.appendChild(input);

      var box = doc.createElement('div');
      box.className = 'num-stepper';
      box.innerHTML =
        '<button type="button" data-dir="-1" data-lang-aria="stepperDecrease" aria-label="' + t('stepperDecrease', 'Decrease') + '">−</button>' +
        '<button type="button" data-dir="1" data-lang-aria="stepperIncrease" aria-label="' + t('stepperIncrease', 'Increase') + '">+</button>';
      wrap.appendChild(box);

      box.addEventListener('click', function (e) {
        if (navigator.vibrate) navigator.vibrate(10);
        var b = e.target.closest('button[data-dir]');
        if (!b) return;
        e.preventDefault();
        var dir = parseFloat(b.getAttribute('data-dir'));
        var cur = parseFloat(input.value);
        if (!isFinite(cur)) cur = isFinite(min) ? min : 0;
        var next = Math.round((cur + dir * step) * 1000) / 1000;
        if (next < min) next = min;
        if (next > max) next = max;
        input.value = String(next);
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.dispatchEvent(new Event('change', { bubbles: true }));
        if (navigator.vibrate) navigator.vibrate(8);
      });
    });
  }

  /* --------------------------------------------- 4. segmented radios ----- */
  function markSegments(root) {
    Array.prototype.forEach.call(root.querySelectorAll('[role="radiogroup"]'), function (group) {
      var labels = Array.prototype.slice.call(group.querySelectorAll('label'));
      var sync = function () {
        labels.forEach(function (l) {
          var r = l.querySelector('input[type="radio"]');
          l.classList.toggle('seg-on', !!(r && r.checked));
        });
      };
      labels.forEach(function (l) {
        var r = l.querySelector('input[type="radio"]');
        if (r) r.addEventListener('change', sync);
      });
      sync();
    });
  }

  /* --------------------------------------------------- 6. result hero ---- */
  var VOLUME = /m[\u00b3\u0f33]|ft[\u00b33]|yd[\u00b33]|c\.?f|c\.?y|ltr|l\b/i;

  // Which result row becomes the hero headline, per tool.
  var HEADLINE = {
    concrete: 'first',          // Total Volume
    earthwork: 'first',         // Total Excavation Volume
    blocks: 'firstNonVolume',   // Blocks Required
    bricks: 'firstNonVolume',   // Bricks Required
    steel: 'lastNonMoney'       // combined Total Weight
  };

  // "د.ع0.00" / "$12.34" -> money; "149340.80 kg" / "Cost not entered" -> not.
  function isMoneyLike(text) {
    return /[^\d\s]/.test(text) && /\d/.test(text) && !/^\s*[\d]/.test(text);
  }

  function isolateItemValues(root) { /* v172: same value-wrapping the order rows already get, for rows parked in See details */
    Array.prototype.forEach.call(root.querySelectorAll('.result-item'), function (it) {
      var sp = it.querySelector('span');
      if (!sp) return;
      if (Array.prototype.some.call(sp.childNodes, function (n) { return n.nodeName === 'BDI'; })) return;
      var st = sp.querySelector('strong');
      var bdi = doc.createElement('bdi'); bdi.setAttribute('dir', 'ltr');
      Array.prototype.slice.call(sp.childNodes).forEach(function (n) { if (n !== st) bdi.appendChild(n); });
      if (bdi.textContent.trim()) sp.appendChild(bdi);
    });
  }
  function rawValue(item) {
    var strong = item.querySelector('strong');
    var span = item.querySelector('span');
    if (!span) return '';
    var txt = span.textContent.trim();
    if (strong) txt = txt.replace(strong.textContent, '').trim();
    return txt;
  }

  function heroPillText(toolId) { /* v173: mode/element pill from the already-localized form labels */
    try {
      var lab = function (el) { return el ? (el.textContent || '').replace(/\s+/g, ' ').trim().replace(/\s*\([^)]*\)\s*$/, '') : ''; };
      if (toolId === 'concrete') {
        var parts = [];
        var cmode = doc.querySelector('input[name="concrete-mode"]:checked');
        var ty = (cmode && cmode.value === 'volume') ? null : doc.getElementById('concrete-type'); /* v174: volume mode has no element — pill is delivery-only */
        if (ty && ty.selectedIndex >= 0) { var et = lab(ty.options[ty.selectedIndex]).split('/')[0].trim(); if (et) parts.push(et); }
        var dv = doc.querySelector('input[name="concrete-delivery"]:checked');
        var dl = dv ? lab(dv.closest('label')) : '';
        if (dl) parts.push(dl);
        return parts.join(' · ');
      }
      if (toolId === 'earthwork') {
        var em = doc.querySelector('input[name="earthwork-mode"]:checked');
        return em ? lab(em.closest('label')) : '';
      }
      if (toolId === 'steel') {
        var btn = doc.querySelector('.steel-elem-btn.is-on');
        var bt = lab(btn);
        if (btn && btn.getAttribute('data-element') === 'beam') {
          var nb = doc.getElementById('beam-bars'), nd = doc.getElementById('beam-diameter');
          var nv = nb ? String(nb.value || '').trim() : '', dvv = nd ? String(nd.value || '').trim() : '';
          if (nv) bt = bt + ' · ' + nv + 'Ø' + dvv; /* v174: bars, not beams — "Beam · 4Ø12" */
        }
        var mq = doc.getElementById('steel-member-quantity');
        var mv = mq ? parseInt(String(mq.value || '1'), 10) : 1;
        if (mv > 1) bt = bt + ' × ' + mv; /* v174: members multiplier for every element */
        return bt;
      }
      if (toolId === 'blocks' || toolId === 'bricks') {
        var md = doc.querySelector('input[name="' + (toolId === 'blocks' ? 'block-mode' : 'brick-mode') + '"]:checked');
        if (!md || md.value === 'dims') return '';
        return lab(md.closest('label'));
      }
    } catch (e) { }
    return '';
  }
  function heroFromResult(resultEl, toolId) {
    var card = resultEl.querySelector('.result-card');
    if (!card || card.querySelector('.result-hero')) return;

    var items = Array.prototype.slice.call(card.querySelectorAll('.result-item'));
    if (!items.length) return;

    var grid = card.querySelector('.result-content > div.grid') || card.querySelector('.result-content > div:not(.result-scope-note)'); // v154: a scope-note div may precede the grid — picking it made insertBefore(note into itself) throw, aborting the actions promotion (buttons then printed!)
    if (!grid) return;

    var totalEl = card.querySelector('.total-cost-print strong');
    var totalTxt = totalEl ? totalEl.textContent.trim() : '';
    // "Grand Total (Estimated) $12.34"  ->  label / currency / amount
    var tm = /^(.*?[):])[\s:]*(.+?)\s*([\d][\d,]*(?:\.\d{2})?)\s*$/.exec(totalTxt) || /^(.*?)[\s:]*([^\s]+)\s*([\d][\d,]*(?:\.\d{2})?)\s*$/.exec(totalTxt); // v171: label-anchored first (currency may contain spaces: "EUR €"); fallback keeps the v169 single-token digit-currency parse // v131: the cost label ends at its parenthetical
    var money = tm ? tm[2] + ' ' + tm[3] : '';
    var costLabel = tm ? tm[1].replace(/[:\s]+$/, '') /* v152: keep (partial); only a trailing colon goes */.trim() : '';

    // Headline = the single number the user came for. Each tool reports in a
    // different shape, so the pick is per-tool rather than one guessed rule.
    var pick = HEADLINE[toolId] || 'firstNonVolume';
    var lastItem = items[items.length - 1];
    var isMoneyItem = lastItem && isMoneyLike(rawValue(lastItem));

    var headIdx = 0;
    if (pick === 'firstNonVolume') {
      for (var i = 0; i < items.length; i++) {
        var v = itemValue(items[i]);
        if (VOLUME.test(v.unit) || v.unit.length > 14) continue;
        headIdx = i; break;
      }
    } else if (pick === 'lastNonMoney') {
      // Steel: the headline is the combined Total Weight. Skip cost rows and
      // breakdown/detail rows (with lap splices on, those sit at the end).
      headIdx = items.length - 1;
      while (headIdx > 0 &&
             (items[headIdx].getAttribute('data-kind') === 'detail' ||
              items[headIdx].getAttribute('data-kind') === 'cost' ||
              isMoneyLike(rawValue(items[headIdx])))) {
        headIdx--;
      }
    }

    // Explicit headline marker wins (steel marks its Total Weight row).
    var marked = card.querySelector('.result-item[data-hero]');
    if (marked) { var mi = items.indexOf(marked); if (mi > -1) headIdx = mi; }

    var head = items[headIdx];
    var strong = head.querySelector('strong');
    var label = strong ? strong.textContent.trim() : '';
    var parsed = itemValue(head);

    // Cost: prefer the printed grand total; steel renders it as a result row.
    if (!money && isMoneyItem && lastItem !== head) {
      var rawLast = rawValue(lastItem);
      var lmStrong = lastItem.querySelector('strong') ? lastItem.querySelector('strong').textContent.trim() : '';
      var lm = /^(.*?[):])[\s:]*(.+?)\s*([\d][\d,]*(?:\.\d{2})?)\s*$/.exec(rawLast) || /^(.*?)[\s:]*([^\s\d][\s\S]*?)\s*([\d][\d,]*(?:\.\d{2})?)\s*$/.exec(rawLast); /* v172: multi-word currency fallback — earthwork has no .total-cost-print and its label is already stripped, so the full prefix ("EUR €") stays with the amount */
      if (lm) {
        money = lm[2] + ' ' + lm[3];
        costLabel = (lm[1] || lmStrong).replace(/[:\s]+$/, '') /* v152: keep (partial); only a trailing colon goes */.trim();
      } else if (lmStrong && rawLast.indexOf(lmStrong) !== 0) {
        // v131: rawValue stripped the label, so everything before the
        // trailing amount is the currency — spaces included ("EUR €").
        var lmAmt = /([\d][\d,\.]*)\s*$/.exec(rawLast);
        var lmCur = lmAmt ? rawLast.slice(0, lmAmt.index).trim() : '';
        if (lmAmt && lmCur) {
          money = lmCur + ' ' + lmAmt[1];
          costLabel = lmStrong.replace(/[:\s]+$/, '') /* v152: keep (partial); only a trailing colon goes */.trim();
        }
      }
      if (!money) {
        var lmLegacy = /^(.*?)[\s:]+([^\s\d]+?)\s*([\d][\d,\.]*)\s*$/.exec(rawLast);
        if (lmLegacy) {
          money = lmLegacy[2] + ' ' + lmLegacy[3];
          costLabel = (lmLegacy[1] || lmStrong).replace(/[:\s]+$/, '') /* v152: keep (partial); only a trailing colon goes */.trim();
        }
      }
    }

    var hero = doc.createElement('div');
    hero.className = 'result-hero hero-' + toolId; /* v173: per-material gradient */
    hero.innerHTML =
      '<div class="rh-head"><div class="rh-label"></div><span class="rh-pill" hidden></span></div>' +
      '<div class="rh-value"></div>' +
      (money ? '<div class="rh-cost"><span></span><strong></strong></div>' : '');
    hero.querySelector('.rh-label').textContent = label;
    var pillTxt = heroPillText(toolId); /* v173 */
    if (pillTxt) { var pillEl = hero.querySelector('.rh-pill'); pillEl.textContent = pillTxt; pillEl.hidden = false; hero.classList.add('has-pill'); }
    hero.querySelector('.rh-value').textContent = groupDigits(parsed.qty) || '\u2014';
    if (parsed.unit) {
      var u = doc.createElement('span');
      u.className = 'rh-unit';
      u.textContent = parsed.unit.split('·')[0].trim(); /* v168: pill shows the leading unit only */
      hero.querySelector('.rh-value').appendChild(doc.createTextNode(' ')); // v165: space before the unit (was "4.00m³" in WhatsApp/Copy text)
      hero.querySelector('.rh-value').appendChild(u);
    }
    if (money) {
      hero.querySelector('.rh-cost span').textContent = costLabel;
      hero.querySelector('.rh-cost strong').textContent = money;
    }
    var heroSub = marked ? (marked.getAttribute('data-hero-sub') || '') : ''; // v164: e.g. ready-mix hero = ordered volume + net volume as a subtle line
    if (heroSub) { var hsEl = doc.createElement('div'); hsEl.className = 'rh-sub'; hsEl.textContent = heroSub; hero.appendChild(hsEl); }
    grid.insertBefore(hero, grid.firstChild);
    // v153: cost-scope note(s) baked above the grid belong UNDER the hero.
    var scopeAnchor = grid.querySelector('.order-list') || hero; // v161: notes sit under What to order when it already exists
    Array.prototype.forEach.call(card.querySelectorAll('.result-scope-note'), function (n) {
      if (n.parentElement !== grid && n !== grid && !n.contains(grid)) { grid.insertBefore(n, scopeAnchor.nextSibling); scopeAnchor = n; } // v154: never insert a node into itself/its descendant
    });

    // Promote the save / CSV / print buttons out of the header into their own row.
    var header = card.querySelector('.result-card > .flex, .result-card > div');
    var actions = card.querySelector('.save-history-btn') || card.querySelector('.export-btn');
    if (actions && !card.querySelector('.result-actions')) {
      var tray = actions.parentElement;
      var row = doc.createElement('div');
      row.className = 'result-actions';
      Array.prototype.slice.call(tray.children).forEach(function (b) {
        b.classList.add('btn', b.classList.contains('export-open-btn') ? 'btn-primary' : 'btn-secondary');
        row.appendChild(b);
      });
      tray.remove();
      // v74: exports live in Project Total only — when the row holds nothing
      // but hidden plumbing, the row itself stays hidden too.
      if (!row.querySelector('button:not([hidden])')) row.hidden = true;
      grid.insertBefore(row, hero.nextSibling);
      if (!money) { // v162+v177: quiet one-tap path to the price fields whenever cost is missing (earthwork included — its price field exists since v164)
        var plink = doc.createElement('button');
        plink.type = 'button'; plink.className = 'prices-link result-prices-link'; plink.setAttribute('data-lang', 'pricesLink');
        try { plink.textContent = ((window.__translations || {})[localStorage.getItem('language') || 'en'] || {}).pricesLink || 'Add prices in Project settings'; } catch (e) { plink.textContent = 'Add prices in Project settings'; }
        plink.addEventListener('click', function () { if (window.openTool) window.openTool('settings'); });
        row.parentElement.insertBefore(plink, row.nextSibling);
      }
    }

    // The headline and the grand total are now inside the hero, so stop showing
    // them twice. They are HIDDEN, not removed: exportToCSV() enumerates
    // .result-item, and PDF/print already shows both values inside the hero.
    head.style.display = 'none';
    head.setAttribute('aria-hidden', 'true');
    if (totalEl) {
      var tp = totalEl.closest('.total-cost-print');
      if (tp) tp.style.display = 'none';
    }
    if (money && isMoneyItem && lastItem !== head) lastItem.style.display = 'none';
    if (typeof window.lucide !== 'undefined') window.lucide.createIcons();
  }

  function groupDigits(qty) {
    if (!qty || !/^[\d][\d,\.]*$/.test(qty)) return qty;
    var parts = qty.split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return parts.join('.');
  }

  function itemValue(item) {
    var txt = rawValue(item);
    var m = /^([\d][\d,\.]*)\s*(.*)$/.exec(txt);
    return m ? { qty: m[1], unit: m[2] } : { qty: txt, unit: '' };
  }


  /* ------------------------------------------- 6b. result organiser ---- */
  // After the hero, results used to be one flat grid of up to 23 rows.
  // Now: hero (the answer) -> "What to order" (final quantities only,
  // max 6 rows + Share) -> everything else inside a collapsed details
  // section. Cost rows with no prices entered are hidden entirely.
  // Nothing is removed from the DOM, only moved/hidden, so CSV/PDF
  // export (which enumerates .result-item) keeps working exactly as before.
  var RESULT_STRINGS = {
    en: { order: 'What to order', more: 'See details', share: 'Share list', copied: 'Copied ✓', copy: 'Copy', listTitle: 'Order list', clearBtn: 'Clear' },
    ku: { order: 'لیستا کڕینێ', more: 'هویرکارییان ببینە', share: 'لیستێ هاوبەش بکە', copied: 'هاتە کۆپیکرن ✓', copy: 'کۆپی بکە', listTitle: 'لیستا کڕینێ', clearBtn: 'پاک بکە' },
    ks: { order: 'لیستی کڕین', more: 'وردەکاری ببینە', share: 'هاوبەشکردنی لیست', copied: 'کۆپی کرا ✓', copy: 'کۆپی بکە', listTitle: 'لیستی کڕین', clearBtn: 'سڕینەوە' },
    ar: { order: 'قائمة الشراء', more: 'عرض التفاصيل', share: 'مشاركة القائمة', copied: 'تم النسخ ✓', copy: 'نسخ', listTitle: 'قائمة الشراء', clearBtn: 'مسح' }
  };
  function resultStrings() {
    var lang = 'en';
    try { lang = localStorage.getItem('language') || 'en'; } catch (e) {}
    return RESULT_STRINGS[lang] || RESULT_STRINGS.en;
  }
  function itemIcon(item) {
    var use = item.querySelector('use');
    return use ? (use.getAttribute('href') || '') : '';
  }
  function isCostItem(item) {
    return /circle-dollar-sign|wallet/.test(itemIcon(item));
  }
  function organizeResult(resultEl) {
    var card = resultEl.querySelector('.result-card');
    if (!card || card.querySelector('.order-list')) return;
    var strings = resultStrings();

    var items = Array.prototype.slice.call(card.querySelectorAll('.result-item')).filter(function (it) {
      return it.style.display !== 'none' && !it.closest('.order-list') && !it.closest('.result-more');
    });
    if (!items.length) return;

    var order = [], more = [], warns = []; // v159: warn rows (steel bar-too-long) stay visible above the order list
    items.forEach(function (it) {
      var kind = it.getAttribute('data-kind');
      if (kind === 'warn') { warns.push(it); return; } // v159
      if (kind === 'cost') {
        if (!/\d/.test(rawValue(it))) { it.style.display = 'none'; it.setAttribute('aria-hidden', 'true'); return; }
        more.push(it); return;
      }
      if (kind === 'detail') { more.push(it); return; }
      if (kind === 'order') { if (order.length < 6) order.push(it); else more.push(it); return; }
      if (isCostItem(it)) {
        // No prices entered -> the row only says so. Hide it (kept in DOM for export).
        if (!/\d/.test(rawValue(it))) { it.style.display = 'none'; it.setAttribute('aria-hidden', 'true'); return; }
        more.push(it); return;
      }
      var lbl = it.querySelector('strong') ? it.querySelector('strong').textContent : '';
      if (/before wast/i.test(lbl) || it.querySelector('details.calculation-trail') || it.textContent.trim().length > 140) { more.push(it); return; }
      if (order.length < 6) order.push(it); else more.push(it);
    });
    if (!order.length) {
      // v169: dry-joint walls — heroFromResult consumed the ONLY order row (block/brick count) as the headline and hid it; bring order-kind rows back instead of promoting detail rows (wall volume / net area are breakdowns, not shopping items — supplier was told to order "2.40 m³")
      var hiddenOrder = Array.prototype.slice.call(card.querySelectorAll('.result-item[data-kind="order"]')).filter(function (it) { return it.style.display === 'none'; });
      hiddenOrder.forEach(function (it) { it.style.display = ''; it.removeAttribute('aria-hidden'); if (order.length < 6) order.push(it); });
      if (order.length) order.sort(function (a, b) { return items.indexOf(a) - items.indexOf(b); });
    }
    if (!order.length) {
      // v153: no order-kind rows (mortar-free walls, notes-only results) still
      // needs a shopping list — promote the shortest visible non-cost rows so
      // Shopping List Copy/WhatsApp never silently no-op.
      var visibleShort = items.filter(function (it) { return it.style.display !== 'none' && it.getAttribute('data-kind') !== 'cost' && it.getAttribute('data-kind') !== 'warn' && it.getAttribute('data-kind') !== 'detail' && !isCostItem(it); }); // v159: never promote a warning into the order list
      visibleShort.sort(function (a, b) { return a.textContent.trim().length - b.textContent.trim().length; });
      visibleShort.slice(0, 3).forEach(function (it) { order.push(it); });
      for (var vi = more.length - 1; vi >= 0; vi--) { if (order.indexOf(more[vi]) > -1) more.splice(vi, 1); }
      order.sort(function (a, b) { return items.indexOf(a) - items.indexOf(b); });
    }
    if (!order.length) return;
    var grid = order[0].parentElement;
    if (!grid) return;

    // Order rows show only the final quantity: "1.20 + 0.06 waste = 1.26 m3" -> "1.26 m3"
    order.forEach(function (it) {
      var span = it.querySelector('span');
      if (!span) return;
      var strong = span.querySelector('strong');
      var txt = rawValue(it);
      if (txt.indexOf('=') > -1 && txt.indexOf('\u00d7') === -1) {
        var finalPart = txt.split('=').pop().trim();
        span.textContent = '';
        if (strong) span.appendChild(strong);
        span.appendChild(doc.createTextNode(' ' + finalPart));
      }
      it.classList.add('order-row');
      // Keep number+unit together inside RTL sentences (never "m3 1.85" reorder).
      var sp = it.querySelector('span');
      // v141: a label may itself contain a <bdi> (steel Ø labels live inside
      // <strong>) — only a DIRECT-child bdi means the value is already wrapped.
      var hasBdi = sp ? Array.prototype.some.call(sp.childNodes, function (n) { return n.nodeName === 'BDI'; }) : false;
      if (sp && !hasBdi) {
        var bdi = doc.createElement('bdi');
        bdi.setAttribute('dir', 'ltr');
        Array.prototype.slice.call(sp.childNodes).forEach(function (n) {
          if (n !== sp.querySelector('strong')) bdi.appendChild(n);
        });
        if (bdi.textContent.trim()) sp.appendChild(bdi);
      }
    });

    var warnBlock = null;
    var section = doc.createElement('section');
    section.className = 'order-list';
    var heading = doc.createElement('div');
    heading.className = 'order-head';
    var h = doc.createElement('h3'); h.textContent = strings.order;
    var shareBtn = doc.createElement('button');
    shareBtn.type = 'button'; shareBtn.className = 'btn btn-secondary order-share';
    shareBtn.textContent = strings.share;
    // v71: hidden plumbing — the ONE export sheet dispatches to it.
    shareBtn.hidden = true; shareBtn.setAttribute('aria-hidden', 'true'); shareBtn.setAttribute('tabindex', '-1');
    function buildOrderText() {
      var lines = [strings.listTitle];
      var hv = card.querySelector('.rh-value'), hl = card.querySelector('.rh-label');
      var hs = card.querySelector('.rh-sub');
      if (hl && hv) lines.push(hl.textContent.trim() + ': ' + hv.textContent.trim() + (hs && hs.textContent.trim() ? ' (' + hs.textContent.trim() + ')' : '')); /* v174: round-up note / tonnes travel with the headline */
      order.forEach(function (it) { /* v172: "Label: value" — strong and value are adjacent siblings with no separator in the DOM */
        var full = it.textContent.replace(/\s+/g, ' ').trim();
        var st = it.querySelector('strong');
        var lab = st ? st.textContent.replace(/\s+/g, ' ').trim() : '';
        var val = (lab && full.indexOf(lab) === 0) ? full.slice(lab.length).trim() : '';
        lines.push('- ' + (val ? lab + ': ' + val : full));
      });
      var cost = card.querySelector('.rh-cost strong'), costLab = card.querySelector('.rh-cost span');
      if (cost) lines.push(((costLab && costLab.textContent.trim()) ? costLab.textContent.trim() + ': ' : '') + cost.textContent.trim()); // v165: keep the cost label, not just the amount
      // v119 (user-approved): the contact line (Instagram) goes at the bottom
      // of every shared document — same source as the Summary / order / PDFs.
      var cf = (window.__contactFooterText && window.__contactFooterText()) || '';
      if (cf) lines.push(cf);
      return lines.join('\n');
    }
    shareBtn.__buildOrderText = buildOrderText;
    shareBtn.addEventListener('click', function () {
      var text = buildOrderText();
      var done = function () { shareBtn.textContent = strings.copied; setTimeout(function () { shareBtn.textContent = strings.share; }, 1600); };
      if (navigator.share) navigator.share({ text: text }).catch(function () {});
      else if (window.__copyTextCompat) window.__copyTextCompat(text).then(function (okFlag) { if (okFlag) done(); }, function () {}); // v155: execCommand fallback for insecure origins
      else if (navigator.clipboard) navigator.clipboard.writeText(text).then(done).catch(function () {});
      if (navigator.vibrate) navigator.vibrate(20);
    });
    heading.appendChild(h);
    var copyBtn = doc.createElement('button'); // v164: 1-tap Copy of the order list (foremen paste into WhatsApp/Viber)
    copyBtn.type = 'button'; copyBtn.className = 'btn btn-secondary order-copy';
    copyBtn.textContent = strings.copy || 'Copy';
    copyBtn.addEventListener('click', function () {
      var text = buildOrderText();
      var done = function () { copyBtn.textContent = strings.copied; setTimeout(function () { copyBtn.textContent = strings.copy || 'Copy'; }, 1600); };
      if (window.__copyTextCompat) window.__copyTextCompat(text).then(function (okFlag) { if (okFlag) done(); }, function () {});
      else if (navigator.clipboard) navigator.clipboard.writeText(text).then(done).catch(function () {});
      if (navigator.vibrate) navigator.vibrate(20);
    });
    heading.appendChild(copyBtn);
    heading.appendChild(shareBtn);
    var rows = doc.createElement('div'); rows.className = 'order-rows';
    order.forEach(function (it) { rows.appendChild(it); });
    section.appendChild(heading); section.appendChild(rows);
    if (resultEl.id === 'steel-result') {
      var barsNote = doc.createElement('p');
      barsNote.className = 'order-note';
      barsNote.setAttribute('data-lang', 'orderBarsNote');
      barsNote.innerHTML = t('orderBarsNote', 'Steel yards sell rebar as standard commercial bars — the counts above are bars to order.'); /* v166: fallback synced with the live dict (no hardcoded 12 m); v163: dead 12 m regex removed — no translation ever matched it */
      rows.appendChild(barsNote);
    }

    grid.insertBefore(section, grid.firstChild);
    if (warns.length) { // v159: amber warnings sit between the buttons and What-to-order, never buried in details
      warnBlock = doc.createElement('div');
      warnBlock.className = 'result-warn';
      warnBlock.setAttribute('role', 'status');
      warns.forEach(function (it) { warnBlock.appendChild(it); });
      grid.insertBefore(warnBlock, section);
    }

    // One single collapsed section: the cost/breakdown rows AND the
    // calculation trail (flattened) live behind one "See details" tap.
    var trail = card.querySelector('details.calculation-trail');
    if (more.length || trail) {
      var details = doc.createElement('details');
      details.className = 'result-more';
      var summary = doc.createElement('summary'); summary.textContent = strings.more;
      details.appendChild(summary);
      if (more.length) {
        var moreRows = doc.createElement('div'); moreRows.className = 'order-rows';
        more.forEach(function (it) { moreRows.appendChild(it); });
        details.appendChild(moreRows);
      }
      if (trail) {
        var tsum = trail.querySelector('summary');
        var sub = doc.createElement('div');
        sub.className = 'trail-subhead';
        sub.textContent = tsum ? tsum.textContent.trim() : strings.more;
        var body = doc.createElement('div');
        body.className = 'trail-body';
        Array.prototype.slice.call(trail.childNodes).forEach(function (n) {
          if (n === tsum) return;
          body.appendChild(n);
        });
        details.appendChild(sub);
        details.appendChild(body);
        Array.prototype.forEach.call(body.children, function (ln) { /* v172: isolate numbers in trail notes for RTL */
          if (!/\d/.test(ln.textContent || '') || (ln.querySelector && ln.querySelector('table, details'))) return;
          var ok = Array.prototype.every.call(ln.childNodes, function (n) { return n.nodeType === 3 || n.nodeName === 'STRONG' || n.nodeName === 'SPAN' || n.nodeName === 'BDI' || n.nodeName === 'BR'; });
          if (!ok || Array.prototype.some.call(ln.childNodes, function (n) { return n.nodeName === 'BDI'; })) return;
          var stL = ln.querySelector('strong');
          var bdiL = doc.createElement('bdi'); bdiL.setAttribute('dir', 'ltr');
          Array.prototype.slice.call(ln.childNodes).forEach(function (n) { if (n !== stL) bdiL.appendChild(n); });
          if (bdiL.textContent.trim()) ln.appendChild(bdiL);
        });
        if (trail.parentNode) trail.parentNode.removeChild(trail);
      }
      isolateItemValues(details); /* v172: See-details numbers get bdi isolation too */
      grid.appendChild(details);
    }

    // Normalise the card layout: the answer -> buttons -> what to order ->
    // one collapsed details section. (Left-over rows are hidden for export.)
    var hero = card.querySelector('.result-hero');
    var actions = card.querySelector('.result-actions');
    if (hero) grid.appendChild(hero);
    if (actions) grid.appendChild(actions);
    if (warnBlock) grid.insertBefore(warnBlock, section); // v159
    grid.appendChild(section);
    var merged = grid.querySelector('.result-more');
    if (merged) grid.appendChild(merged);
    // v161: concrete scope notes sit directly under What to order (above See details), never parked at the end
    var noteAnchor = section;
    Array.prototype.forEach.call(card.querySelectorAll('.result-scope-note'), function (n) {
      if (n.parentElement === grid) { grid.insertBefore(n, noteAnchor.nextSibling); noteAnchor = n; }
    });
    // Park export-only (hidden) leftovers after the visible blocks.
    Array.prototype.slice.call(grid.children).forEach(function (n) {
      if (n !== hero && n !== actions && n !== section && n !== merged && n !== warnBlock && !n.classList.contains('result-scope-note')) grid.appendChild(n); // v159+v161: keep warn block + scope notes parked in place
    });

    card.classList.add('result-ready');
    if (window.__bgRefresh) card.classList.add('no-pop'); /* v175: settings/language rebuilds don't replay the pop */
    if (navigator.vibrate && !window.__bgRefresh) navigator.vibrate(25); /* v175: no haptic on background refreshes */
    var heroFinal = card.querySelector('.result-hero');
  }


  /* Collapse the input wizard behind an "Edit inputs" bar once a result
     exists, so on a phone the result is the page, not the form + result.
     Reset/hiding the result restores the wizard (see watchResults). */
  function collapseInputs(resultEl) { /* v163: single-screen — the calc handler owns the one smooth scroll; no input collapsing any more. */ }

  function watchResults() {
    ['concrete', 'blocks', 'bricks', 'steel', 'earthwork'].forEach(function (type) {
      var target = doc.getElementById(type + '-result');
      if (!target) return;
      var run = function () {
        if (!target.classList.contains('hidden') && target.querySelector('.result-card')) try { heroFromResult(target, type); organizeResult(target); collapseInputs(target); } catch (e) { console.error('result organiser:', e); }
      };
      new MutationObserver(run).observe(target, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    });
  }

  /* ------------------------------------------------------------- boot ---- */
  function init() {
    initMobileKeyboard();
    buildBottomNav();
    buildActionBar();
    var settingsChip = doc.getElementById('settings-chip'); // v159: header chip opens Project settings (highlighted while settings are open)
    if (settingsChip) settingsChip.addEventListener('click', function () { if (window.openTool) window.openTool('settings'); });

    ['concrete', 'blocks', 'bricks', 'steel', 'earthwork'].forEach(function (id) {
      var tab = doc.getElementById(id);
      if (!tab) return;
      addSteppers(tab);
      markSegments(tab);
      /* v162 (user decision): single-screen tools — no wizard steps anywhere;
         every form is one scroll with Calculate always reachable. */
    });

    /* v164: unit badges inside numeric inputs (m / mm / cm / m² / m³ / % / kg)
       so metres and millimetres can never be confused at a glance. */
    doc.querySelectorAll('input[data-unit]').forEach(function (input) {
      if (input.parentElement && input.parentElement.classList.contains('unit-wrap')) return;
      var wrap = doc.createElement('span'); wrap.className = 'unit-wrap';
      input.parentNode.insertBefore(wrap, input); wrap.appendChild(input);
      var b = doc.createElement('span'); b.className = 'unit-badge'; b.textContent = input.getAttribute('data-unit'); b.setAttribute('aria-hidden', 'true');
      wrap.appendChild(b);
    });

    // Soft-keyboard flow per card: every typed field advances with "next",
    // the card's last field closes the keyboard with "done".
    doc.querySelectorAll('main .card').forEach(function (card) {
      var fields = Array.prototype.slice.call(card.querySelectorAll('input:not([type="hidden"]):not([type="radio"]):not(:disabled), select:not(:disabled), textarea:not(:disabled)'));
      fields.forEach(function (el, i) {
        el.setAttribute('enterkeyhint', i === fields.length - 1 ? 'done' : 'next');
      });
    });


    // Truck capacity quick presets (numeric labels — language-neutral).
    doc.querySelectorAll('#earthwork-truck-presets .truck-preset').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var cap = doc.getElementById('earthwork-truck-capacity');
        if (cap) { cap.value = btn.dataset.v; cap.dispatchEvent(new Event('input', { bubbles: true })); }
        if (navigator.vibrate) navigator.vibrate(10);
      });
    });

    // v159: backfill compaction presets fill the shrinkage % (backfill only).
    doc.querySelectorAll('.compaction-preset').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var sw = doc.getElementById('earthwork-swell');
        if (sw) { sw.value = btn.dataset.v; sw.dispatchEvent(new Event('input', { bubbles: true })); }
        if (navigator.vibrate) navigator.vibrate(10);
      });
    });

    // v162: tapped preset chips keep a visible active state (and manual edits clear it).
    ['#earthwork-truck-presets', '#earthwork-compaction-picks'] /* v170: soil-picks hosts a <select>, not buttons — its chip listener was dead. */.forEach(function (sel) {
      var host = doc.querySelector(sel);
      if (!host) return;
      host.addEventListener('click', function (e) {
        var btn = e.target && e.target.closest && e.target.closest('button');
        if (!btn || !host.contains(btn)) return;
        host.querySelectorAll('button').forEach(function (b) { b.classList.toggle('is-active', b === btn); });
      });
    });
    [['earthwork-truck-capacity', '#earthwork-truck-presets'], ['earthwork-swell', '#earthwork-compaction-picks']].forEach(function (pair) {
      var inp = doc.getElementById(pair[0]);
      var host = doc.querySelector(pair[1]);
      if (inp && host) inp.addEventListener('input', function () { host.querySelectorAll('button.is-active').forEach(function (b) { b.classList.remove('is-active'); }); });
    });
    // v168: chips also start lit when their field already holds the preset value (boot defaults, mode auto-fill and history restore set the field without a tap)
    function syncPresetChips168() {
      [['earthwork-truck-capacity', '#earthwork-truck-presets'], ['earthwork-swell', '#earthwork-compaction-picks']].forEach(function (pair) {
        var inp = doc.getElementById(pair[0]); var host = doc.querySelector(pair[1]); if (!inp || !host) return;
        host.querySelectorAll('button').forEach(function (b) { b.classList.toggle('is-active', b.dataset.v === String(inp.value)); });
      });
    }
    syncPresetChips168();
    doc.querySelectorAll('.reset-btn').forEach(function (b) { b.addEventListener('click', function () { setTimeout(syncPresetChips168, 0); }); }); /* v177: Reset restores preset values without firing input — re-sync the chips afterwards */
    doc.querySelectorAll('input[name="earthwork-mode"]').forEach(function (r) { r.addEventListener('change', function () { setTimeout(syncPresetChips168, 0); }); }); // v168: mode switch auto-fills swell 20/15 — chips follow

    // v63 soil types: picking a soil fills the swell factor (excavation only).
    var soilSel = doc.getElementById('earthwork-soil-type');
    var swellEl = doc.getElementById('earthwork-swell');
    if (soilSel) {
      soilSel.addEventListener('change', function () {
        if (soilSel.value !== '' && swellEl) {
          swellEl.value = soilSel.value;
          swellEl.dispatchEvent(new Event('input', { bubbles: true }));
          swellEl.dataset.presetFilled = '1';
        }
        if (navigator.vibrate) navigator.vibrate(10);
      });
    }
    if (swellEl) {
      swellEl.addEventListener('input', function () {
        if (soilSel && soilSel.value !== swellEl.value) soilSel.value = '';
      });
    }
    if (soilSel && swellEl && soilSel.value === '' && swellEl.value === '20') { soilSel.value = '20'; swellEl.dataset.presetFilled = '1'; Array.prototype.forEach.call(soilSel.options, function (o) { o.defaultSelected = (o.value === '20'); }); } // v154+v155: boot swell 20% shows as Common earth/gravel +20% (not Custom) AND becomes the default-selected option, so Reset's dirty-check does not false-prompt on an untouched form
    /* v169: soil/compaction picks visibility is owned by app.src syncEarthworkModeUI — this duplicate copy removed */

    // v63 micro: typing replaces preset/default values (select on focus).
    doc.addEventListener('focusin', function (e) {
      var el = e.target;
      if (!el || el.tagName !== 'INPUT') return;
      if (el.type !== 'number' && el.type !== 'text' && el.type !== 'search') return;
      if (el.dataset.presetFilled === '1' || (el.value !== '' && el.value === el.getAttribute('value'))) {
        el.select();
      }
    });
    doc.addEventListener('input', function (e) {
      if (e.target && e.target.dataset) delete e.target.dataset.presetFilled;
    });

    // v63 micro: quick clear (x) inside text fields so gloved hands can zero them.
    // v123 (user bug report): numeric inputs (type=text + inputmode since v76)
    // already live inside .num-field with −/+ steppers — wrapping them again in
    // .input-clear-wrap broke the flex sizing and squeezed 3 buttons (✕ − +)
    // into narrow 320–360px screens. Numeric fields keep only their steppers;
    // plain text fields keep the clear button as before.
    doc.querySelectorAll('input[type="text"], input[type="search"]').forEach(function (el) {
      if (el.readOnly || el.closest('.input-clear-wrap')) return;
      var im = el.getAttribute('inputmode');
      if (im === 'decimal' || im === 'numeric' || el.closest('.num-field')) return;
      var wrap = doc.createElement('span');
      wrap.className = 'input-clear-wrap';
      el.parentNode.insertBefore(wrap, el);
      wrap.appendChild(el);
      var btn = doc.createElement('button');
      btn.type = 'button';
      btn.className = 'input-clear-btn';
      btn.setAttribute('data-lang-aria', 'clearBtn'); // v166: announced as "Clear", not "Close"
      btn.setAttribute('aria-label', resultStrings().clearBtn); // v169: localized from boot (was hardcoded 'Clear' until the first language pass)
      btn.innerHTML = '<svg class="lucide lucide-default" aria-hidden="true" focusable="false"><use href="#i-x"></use></svg>';
      var syncClear = function () { btn.classList.toggle('hidden', !String(el.value || '').trim()); }; // v162 bug 4: the (x) only appears on a filled field
      el.addEventListener('input', syncClear);
      doc.addEventListener('app:lang', syncClear);
      btn.addEventListener('click', function () {
        el.value = '';
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.focus();
      });
      wrap.appendChild(btn);
      syncClear();
      setTimeout(syncClear, 60); // v162: catch preset fills applied after init
    });

    // v63 micro: the site crew must know the app will work underground/offline.
    if (navigator.serviceWorker && navigator.serviceWorker.ready) {
      navigator.serviceWorker.ready.then(function () {
        var pill = doc.getElementById('offline-pill');
        if (pill) pill.classList.remove('hidden');
      });
    }

    /* v63 spec previews: lightweight SVG diagrams so a mistyped Length/Thickness
       is visible at a glance. currentColor + CSS vars — RTL and dark-mode safe. */
    function svgOpen(title) {
      /* The diagram is decorative — the numbers live in the text rows next
         to it, so screen readers skip the drawing entirely. */
      return '<svg class="spec-svg" viewBox="0 0 320 190" aria-hidden="true">' +
        '<rect x="0" y="0" width="320" height="190" rx="10" fill="none"></rect>';
    }
    function specNum(id) {
      var el = doc.getElementById(id);
      var v = el ? parseFloat(el.value) : NaN;
      return Number.isFinite(v) ? v : 0;
    }
    function specText(x, y, str, anchor) {
      return '<text x="' + x + '" y="' + y + '" text-anchor="' + (anchor || 'middle') +
        '" font-size="10" fill="currentColor" opacity="0.85">' + str + '</text>';
    }
    function beamSectionSVG(pre) {
      pre = pre || 'beam';
      var w = specNum(pre + '-width-dim'), d = specNum(pre + '-depth-dim');
      if (!w || !d) return ''; // v151: no fake example section before dimensions are typed
      var cover = specNum(pre + '-cover'); if (!Number.isFinite(cover) || cover < 0) return ''; // v168: no section preview until a real cover is typed — the calculator rejects a missing one, so the drawing must not invent 25mm
      var bars = Math.max(2, Math.round(specNum(pre + '-bars') || 2));
      var dia = specNum(pre + '-diameter') || 12;
      var stirrups = (doc.getElementById(pre + '-include-stirrups') || {}).checked;
      var sp = specNum(pre + '-stirrup-spacing') || 0;
      var sDia = specNum(pre + '-stirrup-diameter') || 8;
      var boxW = 210, boxH = 130;
      var sc = Math.min(boxW / w, boxH / d);
      var rw = w * sc, rh = d * sc;
      var x0 = 160 - rw / 2, y0 = 22 + (boxH - rh) / 2;
      var cPx = Math.max(3, cover * sc);
      var out = svgOpen('steel section');
      out += '<rect x="' + x0 + '" y="' + y0 + '" width="' + rw + '" height="' + rh + '" rx="3" class="spec-concrete"></rect>';
      if (stirrups) out += '<rect x="' + (x0 + cPx) + '" y="' + (y0 + cPx) + '" width="' + (rw - 2 * cPx) + '" height="' + (rh - 2 * cPx) + '" rx="3" class="spec-stirrup"></rect>';
      var top = Math.ceil(bars / 2), bot = Math.floor(bars / 2);
      var i, t, cx, cy;
      for (i = 0; i < top; i++) {
        cx = x0 + cPx + (rw - 2 * cPx) * (i + 1) / (top + 1);
        cy = y0 + cPx;
        out += '<circle cx="' + cx + '" cy="' + cy + '" r="4.2" class="spec-bar"></circle>';
      }
      for (i = 0; i < bot; i++) {
        cx = x0 + cPx + (rw - 2 * cPx) * (i + 1) / (bot + 1);
        cy = y0 + rh - cPx;
        out += '<circle cx="' + cx + '" cy="' + cy + '" r="4.2" class="spec-bar"></circle>';
      }
      t = bars + '-\u00d8' + dia;
      out += specText(160, 16, t);
      if (stirrups && sp > 0) out += specText(160, 182, '\u00d8' + sDia + ' @ ' + sp + ' mm');
      out += specText(Math.max(46, x0 - 8), y0 + rh / 2, cover + ' mm', 'end'); // v159: never clip off the left edge
      out += '<line x1="' + (x0 - 5) + '" y1="' + (y0 + 2) + '" x2="' + (x0 - 5) + '" y2="' + (y0 + cPx) + '" class="spec-dim"></line>';
      out += '</svg>';
      return out;
    }
    function gridPlanSVG() {
      var kind = (doc.getElementById('steel-element-selector') || {}).value || 'footing';
      // v121 bug fix (user report): footing/slab length + width are typed in
      // METRES but this diagram divided them straight by the MILLIMETRE
      // spacing (3 / 150 → 0 → clamped to 1), so the rebar grid collapsed to
      // a single vertical + horizontal line as soon as real dimensions were
      // typed. Convert m → mm first and count the bars exactly like the real
      // calculation does: ceil(L*1000 / spacing) + 1. Also, in Number-of-Bars
      // mode the diagram now reads number-len / number-wid instead of the
      // hidden spacing fields (user report).
      var pre = kind === 'slab' ? 'slab' : 'footing';
      var Lm = specNum(pre + '-length'), Wm = specNum(pre + '-width');
      if (!Lm || !Wm) return ''; // v151: no fake 3x2 m example before dimensions are typed
      var L = Lm * 1000, W = Wm * 1000;          // mm, like the spacing fields
      // v158: per-direction Spacing|Count (hidden *-len-mode / *-wid-mode);
      // with "same bars" ticked the width direction mirrors the length row.
      var diffDir = false;
      var sameBox = doc.getElementById(pre + '-same-dir');
      if (sameBox && !sameBox.checked) diffDir = true;
      function dirMode(k) { var m = doc.getElementById(pre + '-' + k + '-mode'); return m && m.value === 'number' ? 'number' : 'spacing'; }
      var lenMode = dirMode('len');
      var widMode = diffDir ? dirMode('wid') : lenMode;
      var dL = specNum(pre + '-diameter-len') || 12, dW = diffDir ? (specNum(pre + '-diameter-wid') || 12) : dL;
      var nVert, nHorz, labelTop, labelBottom;
      var coverMm = specNum(pre + '-cover'); // v152: mirror the calc — counts run over the CLEAR length (dimension minus cover at both faces)
      var i, n;
      var spL = 150, spW = 150, numL = 1, numW = 1;
      if (lenMode === 'spacing') spL = specNum(pre + '-spacing-len') || 150; else numL = Math.max(1, Math.round(specNum(pre + '-number-len') || 1));
      if (widMode === 'spacing') spW = diffDir ? (specNum(pre + '-spacing-wid') || 150) : spL; else numW = diffDir ? Math.max(1, Math.round(specNum(pre + '-number-wid') || 1)) : numL;
      // vertical lines are the WIDTHWISE bars (distributed along the length);
      // horizontal lines are the LENGTHWISE bars (distributed along the width)
      nVert = widMode === 'spacing' ? Math.min(24, Math.max(1, Math.ceil((L - 2 * coverMm) / spW - 1e-9) + 1)) : Math.min(24, numW);
      nHorz = lenMode === 'spacing' ? Math.min(24, Math.max(1, Math.ceil((W - 2 * coverMm) / spL - 1e-9) + 1)) : Math.min(24, numL);
      labelTop = lenMode === 'spacing' ? '\u00d8' + dL + ' @ ' + spL + ' mm' : numL + '-\u00d8' + dL;
      labelBottom = widMode === 'spacing' ? '\u00d8' + dW + ' @ ' + spW + ' mm' : numW + '-\u00d8' + dW;
      var boxW = 250, boxH = 128;
      var sc = Math.min(boxW / L, boxH / W);
      var rw = Math.max(40, L * sc), rh = Math.max(30, W * sc);
      var x0 = 160 - rw / 2, y0 = 30 + (boxH - rh) / 2;
      var out = svgOpen('rebar grid');
      out += '<rect x="' + x0 + '" y="' + y0 + '" width="' + rw + '" height="' + rh + '" rx="3" class="spec-concrete"></rect>';
      /* v152: bars sit inside the cover inset (real run lengths are clear of
         the cover) and a 2-layer slab draws the same grid again on top,
         offset — the preview used to ignore both. */
      var covPxX = Math.min(L > 0 ? rw * coverMm / L : 0, rw * 0.3);
      var covPxY = Math.min(W > 0 ? rh * coverMm / W : 0, rh * 0.3);
      var layerCount = kind === 'slab' ? Math.round(specNum('slab-layers') || 1) : 1;
      var offX = Math.min(4, covPxX > 0 ? covPxX : rw * 0.05), offY = Math.min(4, covPxY > 0 ? covPxY : rh * 0.05); // v156: layer offset clamped to the cover inset so layer 2 never leaves the concrete border on small aspects
      var lay, dx, dy;
      for (lay = 0; lay < layerCount; lay++) {
        dx = lay * offX; dy = lay * offY;
        var op = lay > 0 ? ' opacity="0.55"' : '';
        n = nVert;
        for (i = 1; i <= n; i++) {
          var gx = x0 + covPxX + (rw - 2 * covPxX) * i / (n + 1) + dx;
          out += '<line x1="' + gx + '" y1="' + (y0 + covPxY + dy) + '" x2="' + gx + '" y2="' + (y0 + rh - covPxY + dy) + '" class="spec-bar-line"' + op + '></line>';
        }
        n = nHorz;
        for (i = 1; i <= n; i++) {
          var gy = y0 + covPxY + (rh - 2 * covPxY) * i / (n + 1) + dy;
          out += '<line x1="' + (x0 + covPxX + dx) + '" y1="' + gy + '" x2="' + (x0 + rw - covPxX + dx) + '" y2="' + gy + '" class="spec-bar-line alt"' + op + '></line>';
        }
      }
      out += specText(160, 16, labelTop);
      out += specText(160, 182, labelBottom);
      out += '</svg>';
      return out;
    }
    function drawPreviews() {
      var steelBox = doc.getElementById('steel-spec-preview');
      if (steelBox) {
        var kind = (doc.getElementById('steel-element-selector') || {}).value || 'beam';
        // v114: custom/BRC previews were deleted with their elements.
        if (kind === 'beam' || kind === 'column') steelBox.innerHTML = beamSectionSVG(kind);
        else steelBox.innerHTML = gridPlanSVG();
        steelBox.style.display = steelBox.innerHTML ? '' : 'none'; // v151: hide the empty preview box entirely
      }
    }
    var drawQueued = false;
    function queueDraw() {
      if (drawQueued) return;
      drawQueued = true;
      requestAnimationFrame(function () { drawQueued = false; drawPreviews(); });
    }
    ['steel'].forEach(function (id) {
      var tab = doc.getElementById(id);
      if (tab) ['input', 'change'].forEach(function (ev) { tab.addEventListener(ev, queueDraw); });
    });
    queueDraw();

    watchResults();

    // Expose the same verbs the home tiles use, so the bottom nav can reuse them.
    window.goHomeUI = function () {
      var back = doc.getElementById('back-home-btn');
      if (back) back.click();
      else { body.classList.add('view-home'); }
    };
    window.openToolUI = function (toolId) {
      var tile = doc.querySelector('.app-tile[data-goto="' + toolId + '"]');
      if (tile) tile.click();
    };

    // PWA install: show the home button when the browser defers the prompt
    var deferredInstall = null;
    var installBtn = doc.getElementById('install-app-btn');
    if (installBtn) {
      window.addEventListener('beforeinstallprompt', function (e) {
        e.preventDefault();
        deferredInstall = e;
        installBtn.classList.remove('hidden');
      });
      window.addEventListener('appinstalled', function () {
        installBtn.classList.add('hidden');
        deferredInstall = null;
      });
      installBtn.addEventListener('click', function () {
        if (!deferredInstall) return;
        deferredInstall.prompt();
        deferredInstall.userChoice.then(function (choice) {
          if (choice.outcome === 'accepted') installBtn.classList.add('hidden');
          deferredInstall = null;
        });
      });
    }

    function syncNav() {
      var active = doc.querySelector('.tab-btn.tab-active');
      Array.prototype.forEach.call(doc.querySelectorAll('.bn-item'), function (b) {
        var on = active && b.getAttribute('data-goto') === active.dataset.tab;
        b.classList.toggle('is-active', !!on);
        b.setAttribute('aria-current', on ? 'page' : 'false');
      });
    }
    // Sync straight away (same tick) and once more after the app's own handler
    // has swapped the active tab, so the nav is correct either way.
    doc.addEventListener('click', function () { syncNav(); setTimeout(syncNav, 0); }); // v163: syncActionBar (wizard) deleted
    syncNav();

    // Re-read every string when the language changes (applyTranslations runs first).
    function refreshLang() {
      Array.prototype.forEach.call(doc.querySelectorAll('.bn-item'), function (b) {
        var lbl = b.querySelector('.bn-label');
        if (lbl) lbl.textContent = t(b.getAttribute('data-lang-key'), lbl.textContent);
      });
      syncNav(); // v163: wizard renders deleted
    }
    // The main app applies the saved language on DOMContentLoaded and emits
    // 'app:lang' — without this, nav/wizard labels stay in English on phones.
    doc.addEventListener('app:lang', function () { setTimeout(refreshLang, 0); });
  }

  /* Mobile keyboard: hide bottom nav while typing, and give phone
     keyboards the right action key (Next/Done) on every field. */
  function initMobileKeyboard() {
    Array.prototype.forEach.call(doc.querySelectorAll('input, select, textarea'), function (el) {
      if (!el.getAttribute('enterkeyhint')) {
        el.setAttribute('enterkeyhint', (el.tagName === 'SELECT' || el.type === 'text') ? 'next' : 'done');
      }
      if (!el.name && el.id) el.name = el.id;
    });
    if (!window.visualViewport) return;
    var vv = window.visualViewport;
    var onResize = function () {
      var open = (window.innerHeight - vv.height) > 150;
      doc.body.classList.toggle('keyboard-open', open);
    };
    vv.addEventListener('resize', onResize);
    onResize();
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();
})();
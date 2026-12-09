// design-check.js: checks the page in front of it against skills/design-rules/SKILL.md.
// Run it in the browser on each screen, at 1280px wide and again at 375px wide:
// paste it into the devtools console, run it with a browser tool, or pass it to Playwright's page.evaluate.
// It returns { summary, findings } and also prints a table. It only reads the page; it changes nothing.
// Set window.DESIGN_CHECK_OPTIONS first to match the project's DESIGN.md, for example:
//   window.DESIGN_CHECK_OPTIONS = { sizes: [12, 14, 16, 20, 24], colour: false, chips: false, weights: [400] }
(function (opts) {
  const o = Object.assign({ sizes: [12, 14, 16, 20, 24], colour: false, chips: false, weights: [400], grid: 4 }, opts || {});
  const findings = [];
  const seen = new Map();
  const W = innerWidth;
  const label = e => {
    const t = (e.getAttribute && (e.getAttribute('aria-label') || e.getAttribute('placeholder'))) || e.textContent || '';
    return `<${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''}> ${t.trim().replace(/\s+/g, ' ').slice(0, 40)}`;
  };
  const add = (rule, e, detail) => {
    const key = rule + '|' + (detail || '');
    const f = seen.get(key);
    if (f) { f.count++; if (f.examples.length < 3) f.examples.push(label(e)); return; }
    const n = { rule, detail: detail || '', count: 1, examples: [label(e)] };
    seen.set(key, n); findings.push(n);
  };
  const visible = e => {
    const r = e.getBoundingClientRect(), s = getComputedStyle(e);
    return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity !== 0;
  };
  const ownText = e => [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim();
  const cx = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), cache = new Map();
  const parse = c => {
    if (!c || c === 'transparent') return null;
    if (cache.has(c)) return cache.get(c);
    let v = null;
    const m = c.match(/^rgba?\(([^)]+)\)$/);
    if (m) { const [r, g, b, a = 1] = m[1].split(/[ ,\/]+/).filter(Boolean).map(Number); v = { r, g, b, a }; }
    else { cx.clearRect(0, 0, 1, 1); cx.fillStyle = '#000'; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; v = { r: d[0], g: d[1], b: d[2], a: d[3] / 255 }; }
    cache.set(c, v); return v;
  };
  const sat = c => { const x = parse(c); if (!x || x.a < 0.05) return 0; const mx = Math.max(x.r, x.g, x.b), mn = Math.min(x.r, x.g, x.b); return mx === 0 ? 0 : (mx - mn) / mx; };
  const lum = x => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(x.r) + 0.7152 * f(x.g) + 0.0722 * f(x.b); };
  const bgOf = e => { for (let p = e; p && p !== document.documentElement; p = p.parentElement) { const c = parse(getComputedStyle(p).backgroundColor); if (c && c.a > 0.5) return c; } return { r: 255, g: 255, b: 255, a: 1 }; };
  const contrast = (a, b) => { const l1 = lum(a), l2 = lum(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); };
  const scrolls = e => { const s = getComputedStyle(e); return /(auto|scroll)/.test(s.overflowY) && e.scrollHeight > e.clientHeight + 1; };
  const emoji = /(?![©®™])\p{Extended_Pictographic}/u;

  const els = [...document.body.querySelectorAll('*')].filter(e => !['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE'].includes(e.tagName) && visible(e));
  for (const e of els) {
    const s = getComputedStyle(e), r = e.getBoundingClientRect(), text = ownText(e);
    if (text) {
      const w = +s.fontWeight, size = parseFloat(s.fontSize);
      if (!o.weights.includes(w)) add('Type: weight not allowed', e, String(w));
      if (/serif/i.test(s.fontFamily.split(',')[0]) && !/sans/i.test(s.fontFamily.split(',')[0]) || /^(georgia|times|garamond|playfair|instrument serif|merriweather)/i.test(s.fontFamily.replace(/["']/g, ''))) add('Type: serif typeface', e, s.fontFamily.split(',')[0]);
      if (/mono|menlo|consolas|courier/i.test(s.fontFamily)) add('Type: monospace font', e, s.fontFamily.split(',')[0]);
      if (s.textTransform === 'uppercase' || /small-caps/.test(s.fontVariantCaps) || (text.length > 3 && /[A-Z]{4,}/.test(text) && text === text.toUpperCase() && /[A-Z]/.test(text))) add('Type: all caps', e);
      if (!o.sizes.includes(Math.round(size * 10) / 10)) add('Type: size outside the scale', e, size + 'px');
      if (s.fontStyle === 'italic' && e.tagName !== 'EM') add('Type: italic', e);
      const fg = parse(s.color);
      if (fg) { const ratio = contrast(fg, bgOf(e)), large = size >= 24 || (size >= 18.5 && w >= 700); if (ratio < (large ? 3 : 4.5)) add('Contrast: below WCAG AA', e, ratio.toFixed(2) + ':1 ' + s.color); }
      if (!o.colour && sat(s.color) > 0.2) add('Colour: coloured text', e, s.color);
      if (emoji.test(text)) add('Icons: emoji in text', e);
    }
    if (['INPUT', 'TEXTAREA'].includes(e.tagName) && W < 768 && parseFloat(s.fontSize) < 16) add('Responsive: input text under 16px on a phone', e, s.fontSize);
    if (!o.colour && sat(s.backgroundColor) > 0.15) add('Colour: coloured background', e, s.backgroundColor);
    if (!o.colour && parseFloat(s.borderTopWidth) > 0 && sat(s.borderTopColor) > 0.2) add('Colour: coloured border', e, s.borderTopColor);
    if (/gradient/.test(s.backgroundImage)) add('Colour: gradient', e);
    if (s.backdropFilter && s.backdropFilter !== 'none') add('Colour: glass effect', e);
    if (/\d+px \d+px (\d+)px/.test(s.boxShadow) && +s.boxShadow.match(/\d+px \d+px (\d+)px/)[1] >= 16 && !e.matches('[role=listbox],[role=menu],[role=dialog],[data-radix-popper-content-wrapper] *')) add('Colour: heavy shadow', e, s.boxShadow.slice(0, 40));
    const rad = parseFloat(s.borderTopLeftRadius);
    if (!o.chips && rad > 0 && rad >= r.height / 2 - 1 && r.width > r.height * 1.3 && r.height <= 40) add('Components: pill or chip', e);
    const bl = parseFloat(s.borderLeftWidth);
    if (bl >= 2 && bl > parseFloat(s.borderTopWidth) && bl > parseFloat(s.borderRightWidth)) add('Layout: left accent stripe', e, bl + 'px');
    if (e.tagName === 'SELECT' && r.width > 2 && r.height > 2 && !e.closest('[aria-hidden="true"]')) add('Components: native select', e); // headless libraries hide a 1px native select for forms
    if (e.tagName === 'DETAILS' || e.tagName === 'SUMMARY') add('Components: triangle toggle (details/summary)', e);
    if (e.tagName === 'BUTTON' || e.getAttribute('role') === 'button' || e.tagName === 'A') {
      const hasIcon = e.querySelector('svg, img, i');
      const isMenu = e.hasAttribute('aria-haspopup') || e.getAttribute('role') === 'combobox' || e.hasAttribute('aria-expanded');
      if (hasIcon && !isMenu && e.textContent.trim().length > 1) add('Icons: icon on a button with a text label', e);
      if (W < 768 && (r.height < 44 || r.width < 44)) add('Responsive: touch target under 44px', e);
    }
    if (e.tagName.toLowerCase() === 'svg') {
      const p = e.parentElement, ps = p && getComputedStyle(p), pr = p && p.getBoundingClientRect();
      if (p && p.children.length === 1 && !ownText(p) && pr.width <= 56 && pr.height <= 56 && parseFloat(ps.borderTopLeftRadius) > 0 && (parseFloat(ps.borderTopWidth) > 0 || parse(ps.backgroundColor)?.a > 0.05) && !['BUTTON', 'A'].includes(p.tagName)) add('Icons: icon in a box', p);
    }
    for (const k of ['paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'marginTop', 'marginBottom', 'rowGap', 'columnGap']) {
      const v = parseFloat(s[k]);
      if (v > 1 && Math.abs(v - Math.round(v / o.grid) * o.grid) > 0.5) add('Spacing: off the ' + o.grid + 'px grid', e, k + ' ' + v + 'px');
    }
    const p = e.parentElement;
    if (p && rad > 0) {
      const ps = getComputedStyle(p), pr = p.getBoundingClientRect(), prad = parseFloat(ps.borderTopLeftRadius);
      const inset = Math.min(r.left - pr.left, r.top - pr.top);
      if (prad > 0 && inset > 0 && inset < prad * 2 && Math.abs(prad - rad) < 0.5) add('Shape: nested corner same radius as container', e, rad + 'px inside ' + prad + 'px, inset ' + Math.round(inset) + 'px');
    }
    if (scrolls(e) && e.tagName !== 'TEXTAREA') { for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) if (scrolls(a)) { add('Layout: scroll area inside a scroll area', e); break; } }
  }
  if (document.documentElement.scrollWidth > W + 1) add('Responsive: page scrolls sideways', document.documentElement, document.documentElement.scrollWidth + 'px wide at ' + W + 'px');
  if (W < 768) {
    for (const e of els) { const r = e.getBoundingClientRect(); if (/^(ASIDE|NAV)$/.test(e.tagName) && r.height > innerHeight * 0.6 && r.width > W * 0.3) add('Responsive: sidebar still open on a phone', e, Math.round(r.width) + 'px of ' + W + 'px'); }
    for (const e of els) { if (e.tagName === 'MAIN') { const r = e.getBoundingClientRect(); if (r.width < W * 0.7) add('Responsive: main content squeezed on a phone', e, Math.round(r.width) + 'px of ' + W + 'px'); } }
  }
  findings.sort((a, b) => a.rule.localeCompare(b.rule));
  const summary = findings.length ? `${findings.length} problems on ${location.pathname} at ${W}px` : `No problems found on ${location.pathname} at ${W}px`;
  try { console.log(summary); if (findings.length) console.table(findings.map(f => ({ rule: f.rule, detail: f.detail, count: f.count, example: f.examples[0] }))); } catch (_) {}
  return { summary, findings };
})(typeof window !== 'undefined' && window.DESIGN_CHECK_OPTIONS);

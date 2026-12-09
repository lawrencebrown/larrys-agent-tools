// design-panel: review mode and hand-back to the agent.
// Load it in development only, as early in <head> as you can:
//   <script src="http://localhost:4747/panel.js"></script>
// Alt+R opens the panel. Click any element to add a note, then send the notes to
// the agent. Options (set before the script loads):
//   window.DESIGN_PANEL_OPTIONS = { state: () => 'signed in, 3 items in basket' }
(() => {
  'use strict';
  if (window.__designPanel) return;

  const script = document.currentScript;
  const SERVER = script && script.src ? new URL(script.src).origin : (window.DESIGN_PANEL_SERVER || 'http://localhost:4747');
  const OPTS = window.DESIGN_PANEL_OPTIONS || {};
  const NOTES_KEY = 'design-panel-notes';
  const OPEN_KEY = 'design-panel-open';
  const SIDE_KEY = 'design-panel-side';
  const STEPS_KEY = 'design-panel-steps';

  const load = (s, k, d) => { try { return JSON.parse(s.getItem(k)) ?? d; } catch { return d; } };
  const save = (s, k, v) => { try { s.setItem(k, JSON.stringify(v)); } catch { /* storage full or blocked */ } };
  const here = () => location.pathname + location.search + location.hash;
  const squash = (s, max) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, max);

  // ---- Capture console errors and steps from the moment the script loads ----

  const errors = [];
  const fmt = (v) => (v instanceof Error ? v.message : typeof v === 'string' ? v : (() => { try { return JSON.stringify(v); } catch { return String(v); } })());
  const pushError = (text) => { errors.push({ t: Date.now(), text: squash(text, 300) }); if (errors.length > 20) errors.shift(); };
  const consoleError = console.error;
  console.error = function (...a) { pushError(a.map(fmt).join(' ')); return consoleError.apply(this, a); };
  addEventListener('error', (e) => pushError(e.message + (e.filename ? ` (${e.filename.split('/').pop()}:${e.lineno})` : '')));
  addEventListener('unhandledrejection', (e) => pushError('Unhandled promise rejection: ' + fmt(e.reason)));

  const steps = () => load(sessionStorage, STEPS_KEY, []);
  function logStep(text) {
    const s = steps();
    if (s.length && s[s.length - 1].text === text) return;
    s.push({ t: Date.now(), text });
    save(sessionStorage, STEPS_KEY, s.slice(-40));
  }
  let lastPage = null;
  function logPage() { const p = here(); if (p !== lastPage) { lastPage = p; logStep(p); } }
  for (const fn of ['pushState', 'replaceState']) {
    const orig = history[fn];
    history[fn] = function (...a) { const r = orig.apply(this, a); setTimeout(logPage); return r; };
  }
  addEventListener('popstate', logPage);
  addEventListener('hashchange', logPage);
  logPage();

  // ---- Describe an element --------------------------------------------------

  const unique = (sel) => { try { return document.querySelectorAll(sel).length === 1; } catch { return false; } };

  function selectorOf(el) {
    if (el.id && unique('#' + CSS.escape(el.id))) return '#' + CSS.escape(el.id);
    const parts = [];
    for (let n = el; n && n.nodeType === 1 && n !== document.documentElement; n = n.parentElement) {
      if (n.id && unique('#' + CSS.escape(n.id))) { parts.unshift('#' + CSS.escape(n.id)); break; }
      let p = n.tagName.toLowerCase();
      const testId = n.getAttribute('data-testid');
      if (testId) p += `[data-testid="${testId.replace(/"/g, '\\"')}"]`;
      else {
        const cls = [...n.classList].filter((c) => !/^(css-|sc-|jsx-|svelte-|_)|[0-9]{3,}|[:[\]/]/.test(c)).slice(0, 2);
        if (cls.length) p += '.' + cls.map((c) => CSS.escape(c)).join('.');
        const parent = n.parentElement;
        if (parent) {
          const same = [...parent.children].filter((c) => c.tagName === n.tagName);
          if (same.length > 1) p += `:nth-of-type(${same.indexOf(n) + 1})`;
        }
      }
      parts.unshift(p);
      if (unique(parts.join(' > '))) break;
    }
    return parts.join(' > ');
  }

  function nameOf(el) {
    const label = el.labels && el.labels[0] ? el.labels[0].innerText : '';
    return squash(el.getAttribute('aria-label') || el.getAttribute('alt') || el.getAttribute('title') || label ||
      el.getAttribute('placeholder') || el.innerText || el.value || '', 80);
  }

  const ROLES = { A: 'link', BUTTON: 'button', INPUT: 'field', TEXTAREA: 'field', SELECT: 'dropdown', IMG: 'image', H1: 'heading', H2: 'heading', H3: 'heading', H4: 'heading', LABEL: 'label', NAV: 'navigation', FORM: 'form', UL: 'list', OL: 'list', LI: 'list item', TABLE: 'table', DIALOG: 'dialog' };
  const roleOf = (el) => el.getAttribute('role') || ROLES[el.tagName] || el.tagName.toLowerCase();

  // React 19 keeps the stack where each element was created. The first frame in
  // the app's own code is the file and line of the JSX (line numbers are of the
  // dev server's transformed file, so they can be a few lines out).
  function fileFromStack(stack) {
    for (const line of String(stack || '').split('\n')) {
      const m = line.match(/(https?:\/\/[^\s)]+?):(\d+):\d+\)?\s*$/);
      if (!m || /node_modules|\/\.vite\/|\/@react-refresh|react[-_]jsx|react-dom/.test(m[1])) continue;
      try { return new URL(m[1]).pathname.replace(/^\//, '') + ':' + m[2]; } catch { /* not a URL */ }
    }
    return null;
  }

  function sourceOf(el) {
    for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
      const attr = n.getAttribute('data-source') || n.getAttribute('data-inspector-relative-path');
      if (attr) {
        const line = n.getAttribute('data-inspector-line');
        return { file: line ? `${attr}:${line}` : attr };
      }
      const fiberKey = Object.keys(n).find((k) => k.startsWith('__reactFiber$'));
      if (fiberKey) {
        // Collect up to three files going up the tree, so an element from a shared
        // component (such as ui.jsx) also names the screen that uses it.
        let component = null;
        const files = [];
        for (let f = n[fiberKey], i = 0; f && i < 80 && files.length < 3; f = f.return, i++) {
          let file = null;
          if (f._debugSource) file = `${f._debugSource.fileName}:${f._debugSource.lineNumber}`;
          else if (f._debugStack) file = fileFromStack(f._debugStack.stack); // React 19
          if (file && !files.some((x) => x.split(':')[0] === file.split(':')[0])) files.push(file);
          if (!component && typeof f.type === 'function') component = f.type.displayName || f.type.name || null;
        }
        if (component || files.length) return { component, file: files[0] || null, usedIn: files.slice(1) };
      }
      const vue = n.__vueParentComponent;
      if (vue && vue.type) return { component: vue.type.name || vue.type.__name || null, file: vue.type.__file || null };
      const svelte = n.__svelte_meta;
      if (svelte && svelte.loc) return { file: `${svelte.loc.file}:${svelte.loc.line + 1}` };
    }
    return null;
  }

  function describe(el) {
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    const bg = cs.backgroundColor === 'rgba(0, 0, 0, 0)' ? 'none' : cs.backgroundColor;
    const html = el.outerHTML.replace(/\s+/g, ' ');
    return {
      selector: selectorOf(el),
      tag: el.tagName.toLowerCase(),
      role: roleOf(el),
      name: nameOf(el),
      size: `${Math.round(r.width)}×${Math.round(r.height)} at ${Math.round(r.left)},${Math.round(r.top + scrollY)}`,
      styles: `font ${cs.fontSize}/${cs.lineHeight} weight ${cs.fontWeight}; colour ${cs.color}; background ${bg}; padding ${cs.padding}; margin ${cs.margin}; radius ${cs.borderRadius}`,
      html: html.length > 240 ? html.slice(0, 240) + '…' : html,
    };
  }

  function stateOf() {
    const parts = [];
    if (typeof OPTS.state === 'function') { try { parts.push(String(OPTS.state())); } catch { /* app hook failed */ } }
    const dialog = document.querySelector('dialog[open], [role="dialog"]:not([hidden]), [aria-modal="true"]');
    if (dialog && !host.contains(dialog)) parts.push(`dialog open: ${nameOf(dialog).slice(0, 60)}`);
    if (matchMedia('(prefers-color-scheme: dark)').matches) parts.push('system dark mode');
    return parts.filter(Boolean).join('; ');
  }

  // ---- Notes --------------------------------------------------------------

  const notes = () => load(localStorage, NOTES_KEY, []);
  const setNotes = (list) => { save(localStorage, NOTES_KEY, list); render(); };

  function makeNote(text, el) {
    const since = Date.now() - 120000;
    return {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      text,
      page: here(),
      title: document.title,
      viewport: { w: innerWidth, h: innerHeight },
      state: stateOf(),
      element: el ? describe(el) : null,
      // For a note on the whole page, name the code of the main content instead.
      source: sourceOf(el || document.querySelector('main, [role="main"]') || (document.body && document.body.firstElementChild)),
      steps: steps().slice(-20).map((s) => s.text),
      errors: errors.filter((e) => e.t > since).slice(-5).map((e) => e.text),
      created: Date.now(),
    };
  }

  // ---- Interface ------------------------------------------------------------

  const ICON = {
    swap: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3 4 7l4 4"/><path d="M4 7h16"/><path d="m16 21 4-4-4-4"/><path d="M20 17H4"/></svg>',
    x: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
    trash: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>',
  };

  const CSS_TEXT = `
    :host { all: initial; }
    * { box-sizing: border-box; }
    .ui { font: 14px/20px -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif; font-weight: 400; color: #171717; -webkit-font-smoothing: antialiased; }
    button, textarea, input { font: inherit; color: inherit; }
    button { height: 32px; padding: 0 12px; border: 1px solid #d4d4d4; border-radius: 6px; background: #fff; cursor: pointer; transition: background-color 120ms; }
    button:hover { background: #f5f5f5; }
    button[aria-pressed="true"] { background: #e5e5e5; border-color: #a3a3a3; }
    button.primary { background: #171717; border-color: #171717; color: #fff; }
    button.primary:hover { background: #404040; }
    button.primary:disabled { background: #a3a3a3; border-color: #a3a3a3; cursor: default; }
    button.icon { width: 32px; padding: 0; border-color: transparent; background: transparent; display: inline-flex; align-items: center; justify-content: center; color: #525252; }
    button.icon:hover { background: #f5f5f5; color: #171717; }
    button:focus-visible, textarea:focus-visible, input:focus-visible, .note:focus-visible { outline: 2px solid #171717; outline-offset: 2px; }
    .launcher { position: fixed; bottom: 16px; z-index: 2147483646; box-shadow: 0 1px 2px rgba(0,0,0,.08); }
    .launcher, .panel { right: 16px; }
    .left .launcher, .left .panel { right: auto; left: 16px; }
    .panel { position: fixed; bottom: 16px; z-index: 2147483646; width: 336px; max-height: calc(100vh - 32px); display: flex; flex-direction: column; background: #fff; border: 1px solid #e5e5e5; border-radius: 8px; box-shadow: 0 4px 16px rgba(0,0,0,.08); }
    .head { display: flex; align-items: center; gap: 0; padding: 8px 8px 8px 16px; }
    .head .count { margin-right: 8px; }
    .head .title { flex: 1; }
    .count { color: #737373; }
    .tools { display: flex; gap: 8px; padding: 0 16px 8px; }
    .hint { padding: 0 16px 8px; font-size: 12px; line-height: 16px; color: #737373; min-height: 24px; }
    .list { overflow-y: auto; padding: 0 8px; flex: 1; min-height: 0; }
    .group { padding: 8px 8px 4px; font-size: 12px; line-height: 16px; color: #737373; overflow-wrap: anywhere; }
    .note { display: grid; grid-template-columns: 24px 1fr 32px; gap: 0 8px; align-items: start; padding: 6px 0 6px 8px; border-radius: 6px; cursor: pointer; }
    .note:hover { background: #f5f5f5; }
    .num { color: #737373; padding-top: 6px; }
    .text { padding-top: 6px; overflow-wrap: anywhere; }
    .where { grid-column: 2; font-size: 12px; line-height: 16px; color: #737373; overflow-wrap: anywhere; }
    .note button.icon { grid-row: 1 / span 2; grid-column: 3; }
    .empty { padding: 8px; color: #737373; }
    .foot { padding: 16px; display: grid; gap: 8px; }
    .msg { font-size: 12px; line-height: 16px; color: #525252; min-height: 16px; overflow-wrap: anywhere; }
    .msg input { width: 100%; height: 32px; padding: 0 8px; border: 1px solid #d4d4d4; border-radius: 6px; font-size: 12px; margin-top: 4px; }
    .last { padding: 8px 0; }
    .compact .list, .compact .foot { display: none; }
    .compact .hint { padding-bottom: 16px; }
    .status { display: grid; grid-template-columns: 24px 1fr; gap: 0 8px; padding: 4px 8px; }
    .status .num { padding-top: 0; }
    .status .s { grid-column: 2; font-size: 12px; line-height: 16px; color: #737373; overflow-wrap: anywhere; }
    .box { position: fixed; z-index: 2147483645; pointer-events: none; border: 1px solid #171717; background: rgba(23,23,23,.06); border-radius: 2px; display: none; }
    .tag { position: fixed; z-index: 2147483646; pointer-events: none; display: none; max-width: 320px; padding: 2px 6px; background: #171717; color: #fff; font-size: 12px; line-height: 16px; border-radius: 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .pin { position: fixed; z-index: 2147483645; width: 20px; height: 20px; border-radius: 4px; background: #171717; color: #fff; font-size: 12px; line-height: 20px; text-align: center; pointer-events: none; }
    .composer { position: fixed; z-index: 2147483647; width: 304px; padding: 16px; display: grid; gap: 8px; background: #fff; border: 1px solid #e5e5e5; border-radius: 8px; box-shadow: 0 4px 16px rgba(0,0,0,.08); }
    .composer .about { font-size: 12px; line-height: 16px; color: #737373; overflow-wrap: anywhere; }
    .composer textarea { width: 100%; min-height: 72px; padding: 6px 8px; border: 1px solid #d4d4d4; border-radius: 6px; resize: vertical; }
    .composer .row { display: flex; gap: 8px; align-items: center; }
    .composer .row .keys { flex: 1; font-size: 12px; line-height: 16px; color: #737373; }
  `;

  const host = document.createElement('design-panel');
  host.style.cssText = 'position:static!important;display:contents!important';
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `<style>${CSS_TEXT}</style><div class="ui"><div class="layer"></div><div class="mount"></div></div>`;
  const layer = root.querySelector('.layer');
  const mount = root.querySelector('.mount');
  const box = document.createElement('div'); box.className = 'box';
  const tag = document.createElement('div'); tag.className = 'tag';
  layer.append(box, tag);

  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const widthName = (w) => (w < 640 ? 'phone' : w < 1024 ? 'tablet' : 'desktop');

  let open = load(sessionStorage, OPEN_KEY, false);
  let side = load(localStorage, SIDE_KEY, 'right');
  let picking = false;
  let composing = null; // { el }
  let message = '';
  let promptText = '';
  let last = null; // { file, items }

  function whereText(n) {
    const bits = [];
    if (n.element) bits.push(n.element.name ? `${n.element.role} “${n.element.name.slice(0, 40)}”` : n.element.role);
    else bits.push('whole page');
    bits.push(widthName(n.viewport.w));
    return bits.join(', ');
  }

  function render() {
    mount.className = side === 'left' ? 'mount left' : 'mount';
    if (!open) {
      mount.innerHTML = `<button class="launcher" data-a="open" title="Review (Alt+R)">Review</button>`;
      drawPins();
      return;
    }
    const list = notes();
    const pages = new Map();
    list.forEach((n, i) => { if (!pages.has(n.page)) pages.set(n.page, []); pages.get(n.page).push([n, i + 1]); });
    let body = '';
    for (const [page, items] of pages) {
      body += `<div class="group">${esc(page)}</div>`;
      for (const [n, i] of items) {
        body += `<div class="note" tabindex="0" data-a="show" data-id="${n.id}"><span class="num">${i}</span><span class="text">${esc(n.text)}</span>` +
          `<button class="icon" data-a="del" data-id="${n.id}" aria-label="Delete note ${i}" title="Delete">${ICON.trash}</button>` +
          `<span class="where">${esc(whereText(n))}</span></div>`;
      }
    }
    if (!list.length) body = `<div class="empty">No notes yet. Pick an element to add one.</div>`;
    let lastHtml = '';
    if (last && last.file && last.items.length) {
      const done = last.items.filter((it) => /^fixed\b/i.test(it.status)).length;
      lastHtml = `<div class="last"><div class="group">Last hand-back: ${done} of ${last.items.length} fixed</div>` +
        last.items.map((it) => `<div class="status"><span class="num">${it.n}</span><span>${esc(it.title)}</span><span class="s">${esc(statusText(it.status))}</span></div>`).join('') + '</div>';
    }
    const hint = picking ? 'Click anything on the page to add a note. Esc stops.' : 'Alt+R opens and closes this panel.';
    // While picking, the page matters more than the list: show only the header.
    const compact = picking ? ' compact' : '';
    mount.innerHTML = `<section class="panel${compact}" role="dialog" aria-label="Design review">
      <div class="head"><span class="title">Review</span><span class="count">${list.length ? list.length + (list.length === 1 ? ' note' : ' notes') : ''}</span>
        <button class="icon" data-a="side" aria-label="Move panel to the ${side === 'right' ? 'left' : 'right'}" title="Move to the ${side === 'right' ? 'left' : 'right'}">${ICON.swap}</button>
        <button class="icon" data-a="close" aria-label="Close review panel" title="Close (Alt+R)">${ICON.x}</button></div>
      <div class="tools"><button data-a="pick" aria-pressed="${picking}">Pick element</button><button data-a="page">Note on page</button></div>
      <div class="hint">${hint}</div>
      <div class="list">${body}${lastHtml}</div>
      <div class="foot"><button class="primary" data-a="send" ${list.length ? '' : 'disabled'}>Send to agent</button>
        <div class="msg" aria-live="polite">${esc(message)}${promptText ? `<input readonly value="${esc(promptText)}" aria-label="Prompt to paste into your agent">` : ''}</div></div>
    </section>`;
    drawPins();
  }

  function statusText(s) {
    if (/^open$/i.test(s)) return 'Open';
    const m = s.match(/^(fixed, not checked|fixed|not fixed|question)\s*:?\s*(.*)$/i);
    if (!m) return s;
    const word = { 'fixed, not checked': 'Fixed, not checked', fixed: 'Fixed', 'not fixed': 'Not fixed', question: 'Question' }[m[1].toLowerCase()];
    return m[2] ? `${word}: ${m[2]}` : word;
  }

  // Pins mark notes on this page. They follow scrolling while the panel is open.
  let pins = [];
  function drawPins() {
    pins.forEach((p) => p.node.remove());
    pins = [];
    if (!open) return;
    const page = here();
    notes().forEach((n, i) => {
      if (n.page !== page || !n.element) return;
      let el = null;
      try { el = document.querySelector(n.element.selector); } catch { /* selector no longer valid */ }
      // The same URL can show another view: pin only the element the note was about.
      if (!el || nameOf(el).slice(0, 30) !== (n.element.name || '').slice(0, 30)) return;
      const node = document.createElement('div');
      node.className = 'pin';
      node.textContent = i + 1;
      layer.append(node);
      pins.push({ node, el });
    });
    placePins();
  }
  function placePins() {
    for (const p of pins) {
      const r = p.el.getBoundingClientRect();
      const hidden = r.width === 0 && r.height === 0;
      p.node.style.display = hidden ? 'none' : 'block';
      // On the element's top-left corner, so it is clearly attached to it.
      p.node.style.left = Math.max(0, r.left - 10) + 'px';
      p.node.style.top = Math.max(0, r.top - 10) + 'px';
    }
  }
  addEventListener('scroll', () => { placePins(); if (composing) placeComposer(); }, true);
  addEventListener('resize', () => { placePins(); if (composing) placeComposer(); });
  let pinTimer = setInterval(() => { if (open && here() !== lastPinPage) { lastPinPage = here(); drawPins(); } }, 500);
  let lastPinPage = here();

  // ---- Picking -------------------------------------------------------------

  const inPanel = (e) => e.composedPath().includes(host);
  // Pick the control, not the icon or text inside it.
  const CONTROL = 'a, button, [role="button"], [role="tab"], [role="menuitem"], [role="option"], [role="combobox"], label, summary, select';
  function target(node) {
    if (!node || node.nodeType !== 1 || node === document.documentElement || node === document.body) return null;
    if (node.matches('input, textarea, select, [contenteditable="true"]')) return node;
    const svg = node.closest('svg');
    const el = svg && svg.parentElement ? svg.parentElement : node;
    return el.closest(CONTROL) || (svg || el);
  }
  let hovered = null;

  function highlight(el) {
    hovered = el;
    if (!el) { box.style.display = 'none'; tag.style.display = 'none'; return; }
    const r = el.getBoundingClientRect();
    Object.assign(box.style, { display: 'block', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
    const d = nameOf(el);
    tag.textContent = roleOf(el) + (d ? ` “${d.slice(0, 40)}”` : '') + `  ${Math.round(r.width)}×${Math.round(r.height)}`;
    tag.style.display = 'block';
    tag.style.left = Math.max(4, Math.min(r.left, innerWidth - 324)) + 'px';
    tag.style.top = (r.top > 28 ? r.top - 24 : r.bottom + 4) + 'px';
  }

  addEventListener('pointermove', (e) => {
    if (!picking || composing) return;
    if (inPanel(e)) { highlight(null); return; }
    const el = target(e.target);
    if (el && el !== hovered) highlight(el);
  }, true);

  // While picking, clicks on the page add a note instead of reaching the page.
  for (const type of ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click', 'dblclick', 'submit']) {
    addEventListener(type, (e) => {
      if (!picking || inPanel(e)) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      // Use the clicked element itself: touch screens have no hover.
      const el = target(e.target);
      if (type === 'click' && !composing && el) startNote(el);
    }, true);
  }

  // Outside picking, log what the user clicks, so a note can show the steps before it.
  addEventListener('click', (e) => {
    if (picking || inPanel(e)) return;
    const t = e.target.closest && e.target.closest('a, button, [role="button"], input[type="submit"], input[type="checkbox"], input[type="radio"], summary, label');
    if (t) logStep(`clicked ${roleOf(t)} “${nameOf(t).slice(0, 40)}”`);
  }, true);
  addEventListener('change', (e) => {
    if (inPanel(e) || !e.target.tagName) return;
    logStep(`changed ${roleOf(e.target)} “${nameOf(e.target).slice(0, 40)}”`);
  }, true);

  // ---- Composer ------------------------------------------------------------

  let composer = null;
  function startNote(el) {
    composing = { el };
    if (el) highlight(el); else highlight(null);
    composer = document.createElement('div');
    composer.className = 'composer';
    const about = el ? `${roleOf(el)}${nameOf(el) ? ` “${esc(nameOf(el).slice(0, 60))}”` : ''}` : `Whole page, ${esc(here())}`;
    composer.innerHTML = `<div class="about">${about}</div>
      <textarea aria-label="Note for the agent" placeholder="What should change?"></textarea>
      <div class="row"><span class="keys">Enter saves</span><button data-a="cancel">Cancel</button><button data-a="save">Save</button></div>`;
    layer.append(composer);
    placeComposer();
    composer.querySelector('textarea').focus();
  }
  function placeComposer() {
    if (!composer) return;
    const w = 304, h = composer.offsetHeight || 160;
    let left = 16, top = 16;
    if (composing.el) {
      const r = composing.el.getBoundingClientRect();
      left = Math.min(Math.max(8, r.left), innerWidth - w - 8);
      top = r.bottom + 8 + h < innerHeight ? r.bottom + 8 : Math.max(8, r.top - h - 8);
    } else {
      left = side === 'right' ? Math.max(8, innerWidth - w - 368) : Math.min(innerWidth - w - 8, 368);
      top = Math.max(8, innerHeight - h - 16);
    }
    composer.style.left = left + 'px';
    composer.style.top = top + 'px';
  }
  function endNote(keep) {
    if (!composer) return;
    const text = composer.querySelector('textarea').value.trim();
    if (keep && text) {
      setNotes([...notes(), makeNote(text, composing.el)]);
      message = '';
      promptText = '';
    }
    composer.remove();
    composer = null;
    composing = null;
    highlight(null);
    render();
  }

  // ---- Actions -------------------------------------------------------------

  async function fetchLast() {
    try {
      const r = await fetch(SERVER + '/handoff/latest');
      if (r.ok) { last = await r.json(); if (open && !composing) render(); }
    } catch { /* server not running */ }
  }

  async function sendNotes() {
    const list = notes();
    if (!list.length) return;
    message = 'Sending…';
    promptText = '';
    render();
    try {
      const r = await fetch(SERVER + '/handoff', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ origin: location.origin, notes: list }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || 'The server refused the notes.');
      save(localStorage, NOTES_KEY, []);
      try {
        await navigator.clipboard.writeText(j.prompt);
        message = `Saved ${j.file}. The prompt is copied: paste it into your agent.`;
      } catch {
        message = `Saved ${j.file}. Copy this prompt into your agent:`;
        promptText = j.prompt;
      }
      fetchLast();
    } catch (e) {
      message = e instanceof TypeError ? `Could not reach the panel server at ${SERVER}. Start it with node tools/design-panel/server.js.` : e.message;
    }
    render();
  }

  function setOpen(v) {
    open = v;
    save(sessionStorage, OPEN_KEY, v);
    if (!v) { picking = false; endNote(false); highlight(null); }
    if (v) fetchLast();
    render();
  }

  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-a]');
    if (!b) return;
    const a = b.dataset.a;
    if (a === 'open') setOpen(true);
    else if (a === 'close') setOpen(false);
    else if (a === 'side') { side = side === 'right' ? 'left' : 'right'; save(localStorage, SIDE_KEY, side); render(); placeComposer(); }
    else if (a === 'pick') { picking = !picking; highlight(null); render(); }
    else if (a === 'page') { endNote(false); startNote(null); }
    else if (a === 'save') endNote(true);
    else if (a === 'cancel') endNote(false);
    else if (a === 'send') sendNotes();
    else if (a === 'del') { e.stopPropagation(); setNotes(notes().filter((n) => n.id !== b.dataset.id)); }
    else if (a === 'show') showNote(b.dataset.id);
  });

  function showNote(id) {
    const n = notes().find((x) => x.id === id);
    if (!n || !n.element || n.page !== here()) return;
    let el = null;
    try { el = document.querySelector(n.element.selector); } catch { /* invalid */ }
    if (!el) return;
    el.scrollIntoView({ block: 'center' });
    highlight(el);
    setTimeout(() => { if (!picking) highlight(null); }, 1200);
  }

  // Keys typed in the panel stay in the panel, so the page's own shortcuts do not fire.
  root.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'TEXTAREA') {
      if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); endNote(true); }
      else if (e.key === 'Escape') endNote(false);
    } else if (e.key === 'Enter' && e.target.classList && e.target.classList.contains('note')) {
      showNote(e.target.dataset.id);
    }
    if (e.altKey && e.code === 'KeyR') { e.preventDefault(); setOpen(!open); }
    else if (e.key === 'Escape' && picking && !composing) { picking = false; highlight(null); render(); }
    e.stopPropagation();
  });
  addEventListener('keydown', (e) => {
    if (e.altKey && e.code === 'KeyR' && !inPanel(e)) { e.preventDefault(); setOpen(!open); }
    else if (e.key === 'Escape' && picking && !inPanel(e)) { e.preventDefault(); e.stopImmediatePropagation(); picking = false; highlight(null); render(); }
  }, true);

  // Check the last hand-back for status changes while the panel is open.
  setInterval(() => { if (open && !composing && document.visibilityState === 'visible') fetchLast(); }, 5000);

  function mountHost() {
    (document.body || document.documentElement).append(host);
    render();
    if (open) fetchLast();
  }
  if (document.body) mountHost(); else addEventListener('DOMContentLoaded', mountHost);

  window.__designPanel = { open: () => setOpen(true), close: () => setOpen(false), notes, server: SERVER, _timer: pinTimer };
})();

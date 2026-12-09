#!/usr/bin/env node
// design-panel server: serves panel.js and writes hand-back files for the agent.
//
//   node tools/design-panel/server.js --dir /path/to/project [--port 4747]
//
// It listens on 127.0.0.1 only. It writes only to <dir>/.design/handoff/, with
// file names it makes itself, and it accepts notes only from local pages
// (localhost, 127.0.0.1, *.localhost, *.test) unless you add --allow-origin.
// It has no dependencies.
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
const DIR = path.resolve(opt('--dir', process.cwd()));
const PORT = Number(opt('--port', 4747));
const EXTRA_ORIGINS = args.flatMap((a, i) => (a === '--allow-origin' && args[i + 1] ? [args[i + 1]] : []));
const OUT = path.join(DIR, '.design', 'handoff');
const PANEL = path.join(__dirname, 'panel.js');
const LOCAL = /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\]|[a-z0-9.-]+\.localhost|[a-z0-9.-]+\.test)(:\d+)?$/i;

const allowed = (origin) => !!origin && (LOCAL.test(origin) || EXTRA_ORIGINS.includes(origin));

function send(res, status, body, type = 'application/json', origin) {
  const headers = { 'content-type': type, 'cache-control': 'no-store' };
  if (origin) headers['access-control-allow-origin'] = origin;
  res.writeHead(status, headers);
  res.end(typeof body === 'string' ? body : JSON.stringify(body));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > 2e6) { reject(new Error('Too large')); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

// ---- Markdown ------------------------------------------------------------

const clean = (s, max = 400) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
const code = (s) => '`' + clean(s, 300).replace(/`/g, "'") + '`';
const pad = (n) => String(n).padStart(2, '0');
const stamp = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}`;

function widthName(w) {
  if (w < 640) return 'phone';
  if (w < 1024) return 'tablet';
  return 'desktop';
}

// Notes on the same element of the same page become one item.
function groupNotes(notes) {
  const pages = new Map();
  for (const n of notes) {
    const page = clean(n.page || '/', 200);
    if (!pages.has(page)) pages.set(page, []);
    const items = pages.get(page);
    const key = n.element ? n.element.selector : null;
    const same = key && items.find((it) => it[0].element && it[0].element.selector === key);
    if (same) same.push(n); else items.push([n]);
  }
  return pages;
}

function markdown(payload, when) {
  const notes = payload.notes;
  const pages = groupNotes(notes);
  const count = [...pages.values()].reduce((a, items) => a + items.length, 0);
  const lines = [];
  lines.push(`# Design hand-back ${stamp(when).slice(0, 10)} ${pad(when.getHours())}:${pad(when.getMinutes())}`, '');
  lines.push(`From ${clean(payload.origin, 200) || 'a local page'}. ${count} ${count === 1 ? 'item' : 'items'}, written by the design panel.`, '');
  lines.push('For the agent: read all the items first, because notes on different pages are often one problem. Then fix each item and change its Status line to one of these:');
  lines.push('- `fixed: <what you changed, and any choice you made that the note did not>`');
  lines.push('- `fixed, not checked: <what you changed>` when you could not see the result in a browser');
  lines.push('- `not fixed: <why>`');
  lines.push('- `question: <what you need to know>`');
  lines.push('');
  lines.push('Do not change anything else in this file. Where an item has no source file, find the element from its HTML, page and selector. To check a fix, open the page at the width given and follow its steps, which run from when the user opened the app.');
  let n = 0;
  for (const [page, items] of pages) {
    lines.push('', `## ${page} (${items.length} ${items.length === 1 ? 'item' : 'items'})`);
    for (const group of items) {
      n += 1;
      const first = group[0];
      const full = clean(first.text, 2000).replace(/^#+\s*/, '');
      const title = (full.length > 80 ? full.slice(0, 80).replace(/\s+\S*$/, '') + '…' : full) || 'Note';
      lines.push('', `### ${n}. ${title}`);
      lines.push('- Status: open');
      for (const g of group) lines.push(`- Note: ${clean(g.text, 2000)}`);
      const vp = first.viewport || {};
      const where = [`${page}`];
      if (first.title) where.push(`"${clean(first.title, 80)}"`);
      if (vp.w) where.push(`${widthName(vp.w)} ${vp.w}×${vp.h}`);
      lines.push(`- Page: ${where.join(', ')}`);
      if (first.state) lines.push(`- State: ${clean(first.state, 300)}`);
      const el = first.element;
      if (el) {
        const desc = [el.role || el.tag, el.name ? `"${clean(el.name, 80)}"` : ''].filter(Boolean).join(' ');
        lines.push(`- Element: ${desc}, ${code(el.selector)}`);
        if (el.size) lines.push(`- Size: ${clean(el.size, 60)}`);
        if (el.styles) lines.push(`- Styles: ${clean(el.styles, 400)}`);
        if (el.html) lines.push(`- HTML: ${code(el.html)}`);
      } else {
        lines.push('- Element: none (a note on the whole page)');
      }
      const src = first.source;
      if (src && (src.file || src.component)) {
        const used = (src.usedIn || []).slice(0, 2).map(code).join(', ');
        lines.push(`- Source: ${[src.file ? code(src.file) : '', src.component ? `component ${clean(src.component, 80)}` : '', used ? `used in ${used}` : ''].filter(Boolean).join(', ')}`);
      }
      if (first.steps && first.steps.length) {
        lines.push(`- Steps: ${collapse(first.steps.map((s) => clean(s, 120))).join(' → ')}`);
      }
      if (first.errors && first.errors.length) {
        lines.push(`- Console errors: ${first.errors.map((e) => code(e)).join('; ')}`);
      }
    }
  }
  lines.push('');
  return { text: lines.join('\n'), count };
}

// Going back and forth (A → B → A → B) reads as one A → B.
function collapse(steps) {
  const out = [];
  for (const s of steps) {
    out.push(s);
    for (let size = 1; size <= 3; size++) {
      const n = out.length;
      if (n >= size * 2 && out.slice(n - size).join('\u0000') === out.slice(n - size * 2, n - size).join('\u0000')) {
        out.splice(n - size, size);
        break;
      }
    }
  }
  return out;
}

function parse(text) {
  const items = [];
  const re = /^### (\d+)\. (.*)\n- Status: (.*)$/gm;
  let m;
  while ((m = re.exec(text))) items.push({ n: Number(m[1]), title: m[2].trim(), status: m[3].trim() });
  return items;
}

function latestFile() {
  if (!fs.existsSync(OUT)) return null;
  const files = fs.readdirSync(OUT).filter((f) => f.endsWith('.md')).sort();
  return files.length ? files[files.length - 1] : null;
}

// ---- Help page -----------------------------------------------------------

function help() {
  const src = `http://localhost:${PORT}/panel.js`;
  const bookmarklet = `javascript:(()=>{const s=document.createElement('script');s.src='${src}';document.head.appendChild(s)})()`;
  return `<!doctype html><meta charset="utf-8"><title>Design panel</title>
<style>body{font:14px/1.5 system-ui,sans-serif;color:#171717;max-width:640px;margin:48px 32px}h1{font-size:20px;font-weight:400}code{font:inherit;background:#f5f5f5;padding:0 4px;border-radius:4px}a{color:#171717}p{color:#404040}</style>
<h1>Design panel</h1>
<p>Writing hand-backs to <code>${OUT.replace(/</g, '&lt;')}</code>.</p>
<p>Add this to your page in development, as early in the head as you can:</p>
<p><code>&lt;script src="${src}"&gt;&lt;/script&gt;</code></p>
<p>Or drag this link to your bookmarks bar and click it on any local page: <a href="${bookmarklet}">Design panel</a></p>
<p>Open the panel with Alt+R.</p>`;
}

// ---- Server --------------------------------------------------------------

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  const origin = req.headers.origin;
  try {
    if (req.method === 'OPTIONS') {
      if (!allowed(origin)) return send(res, 403, { error: 'Origin not allowed' });
      res.writeHead(204, {
        'access-control-allow-origin': origin,
        'access-control-allow-methods': 'GET, POST',
        'access-control-allow-headers': 'content-type',
        'access-control-max-age': '600',
      });
      return res.end();
    }
    if (req.method === 'GET' && url.pathname === '/panel.js') {
      return send(res, 200, fs.readFileSync(PANEL, 'utf8'), 'text/javascript; charset=utf-8');
    }
    if (req.method === 'GET' && url.pathname === '/') {
      return send(res, 200, help(), 'text/html; charset=utf-8');
    }
    if (req.method === 'POST' && url.pathname === '/handoff') {
      if (!allowed(origin)) return send(res, 403, { error: `Notes from ${origin || 'this page'} are not allowed. Start the server with --allow-origin ${origin || '<origin>'}.` });
      const payload = JSON.parse(await readBody(req));
      if (!Array.isArray(payload.notes) || !payload.notes.length || payload.notes.length > 300) {
        return send(res, 400, { error: 'No notes to send' }, undefined, origin);
      }
      const when = new Date();
      const { text, count } = markdown(payload, when);
      fs.mkdirSync(OUT, { recursive: true });
      let name = `${stamp(when)}.md`;
      for (let i = 2; fs.existsSync(path.join(OUT, name)); i++) name = `${stamp(when)}-${i}.md`;
      fs.writeFileSync(path.join(OUT, name), text);
      const file = path.relative(DIR, path.join(OUT, name));
      const prompt = `Read ${file} and fix the ${count} ${count === 1 ? 'item' : 'items'} in it. Mark each one in that file as you go.`;
      console.log(`Wrote ${file} (${count} ${count === 1 ? 'item' : 'items'})`);
      return send(res, 200, { file, prompt, count }, undefined, origin);
    }
    if (req.method === 'GET' && url.pathname === '/handoff/latest') {
      if (!allowed(origin)) return send(res, 403, { error: 'Origin not allowed' });
      const name = latestFile();
      if (!name) return send(res, 200, { file: null, items: [] }, undefined, origin);
      const text = fs.readFileSync(path.join(OUT, name), 'utf8');
      return send(res, 200, { file: path.relative(DIR, path.join(OUT, name)), items: parse(text) }, undefined, origin);
    }
    send(res, 404, { error: 'Not found' }, undefined, allowed(origin) ? origin : undefined);
  } catch (e) {
    send(res, 500, { error: e.message }, undefined, allowed(origin) ? origin : undefined);
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Design panel server on http://localhost:${PORT}`);
  console.log(`Hand-backs go to ${OUT}`);
  console.log(`Add <script src="http://localhost:${PORT}/panel.js"></script> to the page, or open http://localhost:${PORT} for a bookmarklet.`);
});

#!/usr/bin/env node
/* Local server for the deck, with a small comments API.

   Usage: npm run serve        http://localhost:5194

   Serves the folder as static files, the same as any web server.
   GET  /api/comments          the comments file
   POST /api/comments          { op: 'add' | 'update' | 'delete' | 'submit' | 'resolve' | 'clearDone', ... }

   Comments live in comments.json next to index.html. The deck writes to it in comment mode
   (press C), and Claude reads it, makes the changes and writes a reply back.
*/
import { createServer } from 'node:http';
import { createReadStream, existsSync, readFileSync, statSync, writeFileSync, renameSync } from 'node:fs';
import { extname, join, normalize, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PORT = Number(process.env.PORT || 5194);
const FILE = join(root, 'comments.json');

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif',
  '.mp4': 'video/mp4', '.webm': 'video/webm', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.pdf': 'application/pdf'
};

/* ---------- Comments file ---------- */
function load() {
  try { return JSON.parse(readFileSync(FILE, 'utf8')); } catch { return { comments: [], submittedAt: null, handledAt: null }; }
}
function save(data) {
  const tmp = FILE + '.tmp';
  writeFileSync(tmp, JSON.stringify(data, null, 2) + '\n');
  renameSync(tmp, FILE);
}
const clean = (s, max) => String(s == null ? '' : s).slice(0, max);

function apply(body) {
  const data = load();
  const list = data.comments;
  const now = new Date().toISOString();
  const find = (id) => list.find((c) => c.id === id);

  switch (body.op) {
    case 'add': {
      const n = list.reduce((m, c) => Math.max(m, c.n || 0), 0) + 1;
      list.push({
        id: 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        n,
        slide: Number(body.slide) || 1,
        slideTitle: clean(body.slideTitle, 200),
        x: Math.round(Number(body.x) || 0),
        y: Math.round(Number(body.y) || 0),
        target: clean(body.target, 300),
        text: clean(body.text, 4000),
        status: 'open',
        reply: '',
        created: now
      });
      break;
    }
    case 'update': {
      const c = find(body.id);
      if (!c) throw new Error('No comment ' + body.id);
      if (body.text != null) c.text = clean(body.text, 4000);
      if (body.status === 'open') { c.status = 'open'; c.reply = ''; }
      c.updated = now;
      break;
    }
    case 'resolve': {
      /* Used by Claude after making a change: { op: 'resolve', id, reply } */
      const c = find(body.id);
      if (!c) throw new Error('No comment ' + body.id);
      c.status = 'done';
      c.reply = clean(body.reply, 4000);
      c.done = now;
      if (!list.some((x) => x.status === 'submitted')) data.handledAt = now;
      break;
    }
    case 'clearDone':
      /* The bar's Clear button: removes finished comments, keeps drafts and ones with Claude */
      data.comments = list.filter((c) => c.status !== 'done');
      break;
    case 'delete':
      data.comments = list.filter((c) => c.id !== body.id);
      break;
    case 'submit': {
      let count = 0;
      list.forEach((c) => { if (c.status === 'open') { c.status = 'submitted'; c.submitted = now; count++; } });
      if (count) data.submittedAt = now;
      break;
    }
    default:
      throw new Error('Unknown op');
  }
  save(data);
  return data;
}

/* ---------- Server ---------- */
function send(res, code, body, type) {
  res.writeHead(code, { 'Content-Type': type || 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(typeof body === 'string' ? body : JSON.stringify(body));
}

createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');

  if (url.pathname === '/api/comments') {
    if (req.method === 'GET') return send(res, 200, load());
    if (req.method === 'POST') {
      let raw = '';
      req.on('data', (d) => { raw += d; if (raw.length > 1e6) req.destroy(); });
      req.on('end', () => {
        try { send(res, 200, apply(JSON.parse(raw || '{}'))); }
        catch (e) { send(res, 400, { error: e.message }); }
      });
      return;
    }
    return send(res, 405, { error: 'Method not allowed' });
  }

  /* Static files */
  let path = normalize(decodeURIComponent(url.pathname)).replace(/^(\.\.[/\\])+/, '');
  let file = join(root, path);
  if (!file.startsWith(root)) return send(res, 403, 'Forbidden', 'text/plain');
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!existsSync(file)) return send(res, 404, 'Not found', 'text/plain');

  const size = statSync(file).size;
  const type = TYPES[extname(file).toLowerCase()] || 'application/octet-stream';
  const range = /bytes=(\d*)-(\d*)/.exec(req.headers.range || '');
  if (range) {
    /* Byte ranges, so videos can seek and Safari plays them */
    const start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
    const end = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
    if (start >= size || start > end) { res.writeHead(416, { 'Content-Range': `bytes */${size}` }); return res.end(); }
    res.writeHead(206, { 'Content-Type': type, 'Content-Range': `bytes ${start}-${end}/${size}`, 'Accept-Ranges': 'bytes', 'Content-Length': end - start + 1, 'Cache-Control': 'no-cache' });
    return createReadStream(file, { start, end }).pipe(res);
  }
  res.writeHead(200, { 'Content-Type': type, 'Content-Length': size, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-cache' });
  if (req.method === 'HEAD') return res.end();
  createReadStream(file).pipe(res);
}).listen(PORT, '127.0.0.1', () => {
  console.log(`Deck on http://localhost:${PORT}  (press C on a slide to comment)`);
});

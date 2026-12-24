#!/usr/bin/env node
// Minimal static file server for local previews and tests. Loopback only by default. No dependencies.
// Usage: node tools/serve.js [port] [host] [folder]   →   http://127.0.0.1:8480/demo/     Without a folder: the pages of the repository.
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = process.argv[4] ? path.resolve(process.argv[4]) : path.resolve(__dirname, '..');
const port = Number(process.argv[2]) || 8480, host = process.argv[3] || '127.0.0.1';
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.md': 'text/plain; charset=utf-8', '.txt': 'text/plain; charset=utf-8' };
const ALLOWED = ['index.html', 'about', 'docs', 'site', 'playground', 'demo', 'src', 'dist', 'examples', 'tests'];
http.createServer((req, res) => {
  let p;
  try { p = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch (e) { res.writeHead(400).end(); return; }
  if (p.endsWith('/')) p += 'index.html';
  const file = path.normalize(path.join(ROOT, p));
  const top = path.relative(ROOT, file).split(path.sep)[0];
  if (!file.startsWith(ROOT + path.sep) || !(process.argv[4] ? !top.startsWith('.') : ALLOWED.includes(top)) || req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(404).end('Not found'); return; }
  fs.readFile(file, (err, body) => {
    if (err) { res.writeHead(404, { 'Content-Type': 'text/plain' }).end('Not found'); return; }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'same-origin',
      'Content-Security-Policy': "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; connect-src 'self'" });
    res.end(req.method === 'HEAD' ? undefined : body);
  });
}).listen(port, host, () => console.log('Festina Lente preview: http://' + host + ':' + port + '/'));

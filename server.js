'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = __dirname;
const PORT = Number(process.env.PORT) || 8080;
const HOST = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1';

const ALLOWED_FILES = new Map([
  ['/', 'index.html'],
  ['/index.html', 'index.html'],
  ['/styles.css', 'styles.css'],
  ['/src/engine.js', 'src/engine.js'],
  ['/src/games.js', 'src/games.js'],
  ['/src/games-wave2.js', 'src/games-wave2.js'],
  ['/src/games-wave3.js', 'src/games-wave3.js'],
  ['/src/games-wave4.js', 'src/games-wave4.js'],
  ['/src/games-wave5.js', 'src/games-wave5.js'],
  ['/src/portal.js', 'src/portal.js'],
  ['/public/firebase-bundle.js', 'public/firebase-bundle.js'],
]);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

const FAVICON_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36">' +
  '<rect width="36" height="36" rx="10" fill="#E04F44"/>' +
  '<circle cx="13" cy="18" r="5" fill="#FFFDF7"/>' +
  '<rect x="21" y="13" width="6" height="10" rx="3" fill="#F7C948"/>' +
  '</svg>';

const server = http.createServer((req, res) => {
  const urlObj = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const pathname = urlObj.pathname;

  if (pathname === '/healthz') {
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('ok');
    return;
  }

  if (pathname === '/favicon.ico') {
    res.writeHead(200, {
      'Content-Type': 'image/svg+xml',
      'Cache-Control': 'public, max-age=86400',
    });
    res.end(FAVICON_SVG);
    return;
  }

  const relPath = ALLOWED_FILES.get(pathname);
  if (!relPath) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
    return;
  }

  const fullPath = path.join(ROOT, relPath);
  fs.readFile(fullPath, (err, data) => {
    if (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Internal Server Error');
      return;
    }
    const ext = path.extname(fullPath);
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=300',
      'X-Content-Type-Options': 'nosniff',
    });
    res.end(data);
  });
});

server.listen(PORT, HOST, () => {
  console.log(`Fun Games listening at http://localhost:${PORT}`);
});

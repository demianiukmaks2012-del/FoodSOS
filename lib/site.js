'use strict';
const fs = require('node:fs');
const path = require('node:path');
const prices = require('./prices.js');
const mime = {'.html':'text/html', '.js':'text/javascript', '.css':'text/css'};
module.exports = function site(req, res) {
  function fail(code) { res.writeHead(code); res.end(); }
  if (!/^(127\.0\.0\.1|localhost):\d+$/.test(req.headers.host)) return fail(403);
  if (req.method !== 'GET') return fail(405);
  const route = req.url.split('?')[0];
  if (route === '/api/prices' || route === '/api/status') {
    if (req.headers['sec-fetch-site'] === 'cross-site') return fail(403);
    return prices(req,res);
  }
  const file = route === '/' ? '/index.html' : route;
  if (file !== '/index.html' && !/^\/assets\/[\w-]+\.(css|js)$/.test(file)) return fail(404);
  fs.readFile(path.join(__dirname,'..',file), (err, body) => {
    if (err) return fail(404);
    res.writeHead(200, {
      'Content-Type': mime[path.extname(file)]+'; charset=utf-8',
      'X-Content-Type-Options':'nosniff', 'X-Frame-Options':'DENY', 'Cache-Control':'no-cache'
    });
    res.end(body);
  });
};

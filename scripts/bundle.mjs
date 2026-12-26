// Manual Pages deploy: node scripts/bundle.mjs dist <outdir>/_worker.js, then POST it to the
// project's deployments API (multipart: manifest={}, branch=main, _worker.js).
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import path from 'node:path';
const [dist, out] = process.argv.slice(2);
const types = { '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.json':'application/json; charset=utf-8', '.svg':'image/svg+xml', '.sh':'text/plain; charset=utf-8', '.pptx':'application/vnd.openxmlformats-officedocument.presentationml.presentation' };
const binary = new Set(['.pptx']); // stored as base64
const files = {};
(function walk(d){ for (const f of readdirSync(d)) { const p = path.join(d,f); statSync(p).isDirectory() ? walk(p) : files['/'+path.relative(dist,p)] = [types[path.extname(p)], readFileSync(p, binary.has(path.extname(p)) ? 'base64' : 'utf8'), binary.has(path.extname(p)) ? 1 : 0]; } })(dist);
writeFileSync(out, `const F = ${JSON.stringify(files)};
export default { async fetch(request) {
  if (!['GET','HEAD'].includes(request.method)) return new Response('Method not allowed', { status: 405 });
  const url = new URL(request.url);
  let p = url.pathname;
  if (p.endsWith('.html')) { url.pathname = p === '/index.html' ? '/' : p.slice(0, -5); return Response.redirect(url.href, 308); }
  if (p.length > 1 && p.endsWith('/')) { url.pathname = p.slice(0, -1); return Response.redirect(url.href, 308); }
  if (p === '/') p = '/index.html';
  let hit = Object.hasOwn(F, p) ? F[p] : Object.hasOwn(F, p + '.html') ? F[p + '.html'] : null;
  const status = hit ? 200 : 404;
  hit ||= F['/404.html'];
  const body = hit[2] ? Uint8Array.from(atob(hit[1]), (c) => c.charCodeAt(0)) : hit[1];
  return new Response(request.method === 'HEAD' ? null : body, { status, headers: { 'content-type': hit[0], 'cache-control': 'public, max-age=0, must-revalidate', 'x-content-type-options': 'nosniff' } });
} };
`);

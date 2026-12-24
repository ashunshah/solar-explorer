// Written by tools/build_sw.py. Keeps the site working without internet.
// FILES: path -> [hash, size, 1 when the site can't start without it]. A file is stored under its hash, so an update only fetches what changed.
const FILES = {/*FILES*/};
const CACHE = 'sse', key = f => new URL(`${f}?h=${FILES[f][0]}`, registration.scope).href;
const keep = async f => { const c = await caches.open(CACHE), k = key(f), old = await c.match(k); if (old) return old; const r = await fetch(k); if (!r.ok) throw Error(f + ' ' + r.status); const mine = new Response(await r.blob(), { headers: { 'content-type': r.headers.get('content-type') || '' } }); await c.put(k, mine.clone()).catch(() => {}); return mine };
addEventListener('install', e => e.waitUntil((async () => { const L = Object.keys(FILES).filter(f => FILES[f][2]); await Promise.all([...Array(6)].map(async () => { for (let f; f = L.shift();) await keep(f) })) })()));
addEventListener('activate', e => e.waitUntil((async () => { const c = await caches.open(CACHE), ok = new Set(Object.keys(FILES).map(key)); for (const r of await c.keys()) if (!ok.has(r.url)) await c.delete(r); await clients.claim() })()));
addEventListener('fetch', e => { const u = new URL(e.request.url); if (e.request.method !== 'GET' || !u.href.startsWith(registration.scope)) return; const f = u.pathname.slice(new URL(registration.scope).pathname.length) || 'index.html'; if (!Object.hasOwn(FILES, f)) return; e.respondWith(keep(f).catch(() => fetch(e.request))) });
addEventListener('message', e => {
  if (e.data === 'take') return skipWaiting();
  if (e.data === 'list') e.waitUntil((async () => { const c = await caches.open(CACHE), have = new Set((await c.keys()).map(r => r.url)); e.ports[0].postMessage(Object.entries(FILES).map(([f, [, n]]) => [f, n, have.has(key(f))])) })());
  if (e.data?.save && Object.hasOwn(FILES, e.data.save)) e.waitUntil(keep(e.data.save).then(() => caches.open(CACHE)).then(c => c.match(key(e.data.save))).then(r => e.ports[0].postMessage(!!r), () => e.ports[0].postMessage(false)));
});

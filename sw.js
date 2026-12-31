// Written by tools/stamp.js from tools/sw.src.js. Keeps the whole game on the device. The game always starts from there, so it never needs internet to open,
// and it's always one complete version: the page and its files are never mixed. A new version is fetched on the side and takes over once every file of it has arrived.
const V = '32655876', FILES = ["data.js?v=d98c9bbe","eras.js?v=0a080012","countries.js?v=e3fcd33f","more.js?v=ebf10ae9","saga.js?v=a1ae2a8a","ventures.js?v=fc13a86b","kin.js?v=570dedd8","human.js?v=c3ed49af","town.js?v=32de1985","council.js?v=80a19b5f","craft.js?v=7598ff04","daily.js?v=041626d1","trove.js?v=609d4f21","events.js?v=463b1b34","events2.js?v=2eadd081","peril.js?v=58b3e557","gaol.js?v=9bddf7c9","after.js?v=b2519c4c","frame.js?v=02c75f53","school.js?v=0f175765","work.js?v=c709e9a8","law.js?v=9c4ad9b3","callings.js?v=73c1fd71","body.js?v=9daf1bcf","things.js?v=49f49bcb","money.js?v=f7f6b44a","social.js?v=ecf716bb","crown.js?v=77997252","empire.js?v=ea586133","fate.js?v=c7dfec08","hidden.js?v=63ff82e5","grow.js?v=7a97156a","outdoors.js?v=e8c7f88a","works.js?v=dc1d9c7f","missions.js?v=39da7e26","politics.js?v=561af72a","company.js?v=76d27ac2","circuit.js?v=a6513d35","mastery.js?v=898e7b43","weekly.js?v=20510cfc","dark.js?v=7bea3baa","events3.js?v=ddcddd43","engine.js?v=1cf8d4e1","first.js?v=493c50f9","art.js?v=3c261a16","places.js?v=60594ceb","sound.js?v=30b829c2","games.js?v=1072eb4e","ui.js?v=39c0d2b3","icon.png?v=bd6a63f9","manifest.webmanifest?v=c0415bc5","fonts/alegreya-sans-latin-400.woff2","fonts/alegreya-sans-latin-500.woff2","fonts/alegreya-sans-latin-700.woff2","fonts/alegreya-sans-latin-ext-400.woff2","fonts/alegreya-sans-latin-ext-500.woff2","fonts/alegreya-sans-latin-ext-700.woff2","fonts/grenze-gotisch-latin-700.woff2","fonts/grenze-gotisch-latin-ext-700.woff2","icon512.png","icon-mask.png"], CACHE = 'hexpectancy-' + V;
const tell = async m => { for (const w of await self.clients.matchAll({ type: 'window', includeUncontrolled: true })) w.postMessage(m); };
// game.js?v=1a2b3c4d: the last part is a fingerprint of the file, so a file that's cut short or out of date is noticed
async function good(f, r) { const v = /\?v=(\w+)$/.exec(f); if (!r.ok || !v) return r.ok; const h = await crypto.subtle.digest('SHA-256', await r.clone().arrayBuffer()); return [...new Uint8Array(h)].slice(0, 4).map(b => b.toString(16).padStart(2, '0')).join('') == v[1]; }
async function bring(f) {
  const kept = await caches.match(f); if (kept && f.includes('?')) return kept;          // what hasn't changed isn't fetched again
  for (const how of ['default', 'reload', 'reload']) { try { const r = await fetch(f, { cache: f.includes('?') ? how : 'reload' }); if (await good(f, r)) return r; } catch {} await new Promise(z => setTimeout(z, 1500)); }
  if (kept) return kept; throw new Error(f + ' did not arrive');
}
self.addEventListener('install', e => e.waitUntil((async () => {
  // the page and this list have to belong together. If GitHub still hands out an older page, give up and try again later
  const page = await fetch('./', { cache: 'reload' }), text = await page.clone().text(); if (!page.ok || !text.includes(`content="${V}"`)) throw new Error('The page is older than its worker, trying again later');
  const c = await caches.open(CACHE); let n = 0; await Promise.all(FILES.map(async f => { await c.put(f, await bring(f)); tell({ keeping: V, n: ++n, of: FILES.length }); }));
  await c.put('./', new Response(text, { headers: { 'content-type': 'text/html; charset=utf-8' } })); await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  const old = (await caches.keys()).filter(k => k.startsWith('hexpectancy-') && k != CACHE); for (const k of old.slice(0, -1)) await caches.delete(k);          // the version before this one stays: a game that's still open may need its files
  await self.clients.claim(); await tell({ hex: V });
})()));
self.addEventListener('fetch', e => {
  const q = e.request; if (q.method != 'GET' || new URL(q.url).origin != location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE); if (q.mode == 'navigate') return await c.match('./') || fetch(q);
    return await c.match(q, { ignoreVary: true }) || await caches.match(q, { ignoreVary: true }) || fetch(q).catch(async x => { const r = await c.match(q, { ignoreSearch: true, ignoreVary: true }); if (r) return r; throw x; });
  })());
});

// Written by tools/stamp.js from tools/sw.src.js. Keeps the whole game on the device. The game always starts from there, so it never needs internet to open,
// and it's always one complete version: the page and its files are never mixed. A new version is fetched on the side and takes over once every file of it has arrived.
const V = '9f08465e', FILES = ["data.js?v=0b869927","eras.js?v=d1c44765","more.js?v=ebf10ae9","saga.js?v=602f3ce5","ventures.js?v=fc13a86b","kin.js?v=97cc1201","human.js?v=c3ed49af","town.js?v=ef8b1ac5","council.js?v=80a19b5f","craft.js?v=d5bf79b2","daily.js?v=8d80e3bf","trove.js?v=9314b76a","events.js?v=0d92b94a","events2.js?v=218b9cd7","peril.js?v=58b3e557","gaol.js?v=b6abeead","after.js?v=b3594acc","frame.js?v=d153b473","school.js?v=c0ec06c6","work.js?v=2788aeb5","law.js?v=728d748f","callings.js?v=dce062d5","body.js?v=3a14ee76","things.js?v=8d10d4a7","money.js?v=b251b9a2","social.js?v=fb8c3481","crown.js?v=da319ed9","empire.js?v=c02ba08b","fate.js?v=e1ff517d","events3.js?v=db6777ae","engine.js?v=7884f9f3","first.js?v=1caa027a","art.js?v=505416e9","places.js?v=cb3b039b","sound.js?v=30b829c2","games.js?v=9cdba01d","ui.js?v=3a16eeb2","icon.png?v=bd6a63f9","manifest.webmanifest?v=49a8f1a7","fonts/alegreya-sans-latin-400.woff2","fonts/alegreya-sans-latin-500.woff2","fonts/alegreya-sans-latin-700.woff2","fonts/alegreya-sans-latin-ext-400.woff2","fonts/alegreya-sans-latin-ext-500.woff2","fonts/alegreya-sans-latin-ext-700.woff2","fonts/grenze-gotisch-latin-700.woff2","fonts/grenze-gotisch-latin-ext-700.woff2","icon512.png","icon-mask.png"], CACHE = 'hexpectancy-' + V;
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

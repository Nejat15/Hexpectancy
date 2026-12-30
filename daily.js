// One life a day, the same for everybody: creature, year, name and goal. Your own life waits safely in META.park
const GOALS = [ // what to do, score, how it's written, and what earns each star
  ['Live as long as you can', () => S.age, n => `aged ${n}`, d => [.3, .55, .8, .95, 1.05].map(x => Math.round(x * spanOf(d.sp)))], ['Die as rich as you can', () => Math.round(S.gold), n => gold(n), () => [5e3, 5e4, 2e5, 6e5, 1.2e6]], ['Be as good as you can', () => S.k, n => `${n} karma`, () => [15, 35, 60, 85, 100]], ['Be as wicked as you can', () => -S.k, n => `${n} wickedness`, () => [10, 30, 55, 80, 100]],
  ['Leave as many friends as you can', () => living('friend').filter(p => p.r >= 40).length, n => `${n} ${n === 1 ? 'friend' : 'friends'}`, () => [1, 3, 5, 6, 8]], ['Raise the biggest family you can', () => S.ppl.filter(p => /child/.test(p.role)).length, n => `${n} children and grandchildren`, () => [1, 3, 5, 8, 11]], ['Go on as many expeditions as you can', () => S.st.trips || 0, n => `${n} ${n === 1 ? 'expedition' : 'expeditions'}`, () => [2, 6, 12, 25, 40]], ['Be loved by your town', () => town().me, n => `standing ${n}`, () => [10, 30, 50, 75, 100]],
  ['Rise as far as you can in your clan', () => S.clan ? S.clan.r * 10 + Math.round(S.clan.st / 10) : 0, n => `clan score ${n}`, () => [5, 15, 30, 45, 58]], ['See as many ages as you can', () => S.age + (S.st.eras || 0) * 100, n => `${n} points for years and ages`, d => [.3, .6, .9, 1.1, 1.4].map(x => Math.round(x * spanOf(d.sp)))]
];
const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;   // the player's own date
function seeded(text) { let h = 1779033703; for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 3432918353), h = h << 13 | h >>> 19; return () => { h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; }
function dayOf(key) { const r = seeded('hexpectancy ' + key), all = [...(key < '2026-12-27' ? KINDS.slice(0, 12) : KINDS), 'human']; for (let i = 0; i < 5; i++) r(); const d = { key, sp: all[Math.floor(r() * all.length)], y0: STARTS[Math.floor(r() * STARTS.length)], g: Math.floor(r() * GOALS.length), n: NAMES.first[Math.floor(r() * NAMES.first.length)] }, C = COUNTRY[LANDS2[Math.floor(r() * LANDS2.length)]]; if (key > '2026-12-31') { d.ct = C.id; d.y0 = 1950 + Math.floor(r() * 77); d.pr = r() < .5 ? 'she' : 'he'; const L = d.pr === 'she' ? C.her : C.his; d.n = L[Math.floor(r() * L.length)]; } return d; }
const dayTitle = key => { const [y, m, d] = key.split('-'); return `${+d} ${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][m - 1]}`; };
function startDaily(key) {
  const d = dayOf(key); if (going() && !S.daily) META.park = S; else if (!S || !S.daily) META.park = null;
  const real = Math.random; Math.random = seeded('birth ' + key); try { newLife(d.sp, { y0: d.y0, n: d.n, ct: d.ct || 'GB', pr: d.pr, daily: 1 }); } finally { Math.random = real; }
  S.daily = key; S.goal = d.g; META.daily[key] = META.daily[key] || { s: null, st: 0, a: 0 }; const keys = Object.keys(META.daily).sort(); while (keys.length > 60) delete META.daily[keys.shift()];
}
const dayStars = (d, s) => GOALS[d.g][3](d).filter(x => s >= x).length;
function endDaily() { // when a daily life ends
  const d = dayOf(S.daily), s = GOALS[d.g][1](), st = dayStars(d, s); META.daily[S.daily] = { s, st, a: S.age, why: S.dead.why }; if (st === 5) award('five'); award('daily'); if (streak() >= 7) award('week'); return { d, s, st };
}
function unpark() { S = META.park || null; META.park = null; if (S) mend(); }
function streak() { let n = 0; const d = new Date(); if (!(META.daily[dayKey(d)] || {}).a) d.setDate(d.getDate() - 1); while ((META.daily[dayKey(d)] || {}).a) { n++; d.setDate(d.getDate() - 1); } return n; }
const dayShare = key => { const d = dayOf(key), R = META.daily[key]; return `Hexpectancy, ${dayTitle(key)}\n${spName(d.sp)}, born ${d.y0}. ${GOALS[d.g][0]}.\n${'★'.repeat(R.st)}${'☆'.repeat(5 - R.st)} ${GOALS[d.g][2](typeof R.s === 'number' && d.g === 1 ? R.s : R.s)}\nhttps://nejat15.github.io/Hexpectancy/`; };
ACH.push(['daily', 'Today’s news', 'Finish a daily life'], ['five', 'Perfect day', 'Get five stars on a daily life'], ['week', 'Every day this week', 'Finish seven daily lives in a row']);

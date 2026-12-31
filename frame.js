// The frame every bigger system hangs on. A system is a mod: what it keeps in S, what happens to it each year, and what it leaves behind.
// Its menus are data (SC), so the page draws them and the tests press every button in them
const MODS = [], mod = m => MODS.push(m), SC = {}, HAS = {}, FX = {}, SHOW = {}, QEV = {}, RIB = [];
// mod: k where it lives in S, init() a fresh one, ok(v) is this one sound, year(quiet), heir(old), end()
const modInit = () => { for (const m of MODS) if (m.k) { let good = false; try { good = S[m.k] !== undefined && !!m.ok(S[m.k]); } catch (e) {} if (!good) S[m.k] = m.init(); } };
const modRun = (h, ...a) => { for (const m of MODS) { if (h === 'year' && S.dead) return; if (m[h]) m[h](...a); } };
const isN = Number.isFinite, isT = v => typeof v === 'string', inR = (v, a, b) => isN(v) && v >= a && v <= b, isO = v => !!v && typeof v === 'object' && !Array.isArray(v), isP = p => isO(p) && isT(p.n) && Object.hasOwn(SP, p.sp) && inR(p.r, 0, 100);
const did = k => !!S.used[k], adult = () => S.age >= 18, someone = (r = between(35, 60)) => { const sp = chance(.78) ? 'human' : pick(KINDS); const pr = pick(['she', 'he']); return { n: firstName(pr), pr, sp, r }; };
// one line of a menu. fn does the thing and returns what to say. o: sub, cost, key (once a year), off, end, bar, h (a heading before it)
function it(t, fn, o = {}) {
  const off = !!o.off || !!o.key && did(o.key) || !!o.cost && S.gold < o.cost;
  return { t, s: o.key && did(o.key) ? 'Done this year' : o.sub, off, end: o.end || (o.cost ? gold(o.cost) : ''), bar: o.bar, h: o.h, game: o.game, quiet: o.quiet, hard: o.hard, run: x => act(o.key || '', () => { if (o.cost) S.gold -= o.cost; return fn(x); }) };
}
const roleName = p => ({ inlaw: 'mother-in-law', estranged: `estranged ${kinName(p.was || 'child', p.pr)}`, friend: p.best ? 'best friend' : 'friend', child: `${p.ad ? 'adopted ' : ''}${kinName('child', p.pr)}` })[p.role] || kinName(p.role, p.pr);
const go = (t, id, o = {}) => ({ t, s: o.sub, go: id, arg: o.arg, end: o.end, bar: o.bar, off: o.off, h: o.h });   // a line that opens another menu
FX.fame = () => {};                                     // nobody is famous until there are callings
const ask = q => { S.ev = q; };                         // a question that needs an answer before anything else: { q: 'trial', ... }
const FROM = k => a => S.age >= a && opened(k);

// ---- what you have learned to do. Lessons, clubs and callings all feed these
const SKILL = { voice: 'Singing', stage: 'Acting', play: 'Music', sport: 'Football', pen: 'Writing', fight: 'Duelling', fly: 'Flying', cook: 'Cooking', sneak: 'Sneaking' };
mod({ k: 'sk', init: () => ({}), ok: v => isO(v) && Object.entries(v).every(([k, n]) => SKILL[k] && inR(n, 0, 100)), heir: old => { for (const k in old.sk || {}) if (old.sk[k] >= 70 && chance(.5)) { S.sk[k] = 15; log(`You have ${old.n}’s gift for ${SKILL[k].toLowerCase()}. People keep saying so.`, 'good'); break; } } });
const skill = k => S.sk[k] || 0, learn = (k, n) => { const was = skill(k); S.sk[k] = clamp(was + n); if (was < 100 && S.sk[k] === 100) award('master'); };
for (const k in SKILL) FX[k] = v => learn(k, v);
ACH.push(['master', 'Nothing left to teach you', 'Master a skill completely']);

// ---- questions that wait for the next birthday
const later = q => { if (S.que.length < 4) S.que.push(q); }, goodQ = q => isO(q) && Object.hasOwn(QEV, q.q || '') && (!QEV[q.q].ok || !!QEV[q.q].ok(q));
mod({ k: 'que', init: () => [], ok: v => Array.isArray(v) && v.length < 5 && v.every(goodQ) });
const qView = ev => { const Q = QEV[ev.q]; return { t: tx(Q.t(ev)), c: Q.c(ev).map(c => c[0]), sub: Q.c(ev).map(c => c[1]), q: 1 }; };
const qChoose = (ev, i) => { const Q = QEV[ev.q], c = Q.c(ev); log(Q.t(ev)); const t = c[Math.min(i, c.length - 1)][2](); if (t) log(t); return t ? tx(t) : ''; };

// ---- somebody new, for the matchmaker and for nights out
const TRAITS = ['collects doorknobs', 'has read everything, once', 'is allergic to Tuesdays', 'was raised by geese', 'owns a boat, or says so', 'can whistle in two directions', 'laughs before the joke', 'has never lost at dominoes, and will tell you', 'cries at weddings, and at furniture', 'has an excellent aunt', 'keeps bees, somewhere on them', 'is on speaking terms with the sea'];
const card = kind => { const sp = kind === 'human' ? 'human' : kind === 'own' ? S.sp : chance(.65) ? 'human' : pick(KINDS), x = body() / spanS(), a = suitAge(sp, x); const pr = S.like || pick(['she', 'he']); return { n: firstName(pr), pr, sp, a, r: between(40, 62), t: rnd(TRAITS.length), rich: kind === 'rich' ? between(20, 90) * 1000 : 0, roy: kind === 'royal' ? 1 : 0 }; };
const suitor = c => { c = c || card('any'); const p = person('partner', c.sp, c.a, Math.min(100, c.r + Math.round(S.l / 10))); p.n = c.n; if (c.pr) p.pr = c.pr; if (c.rich) p.rich = c.rich; if (c.roy) p.roy = 1; return p; };

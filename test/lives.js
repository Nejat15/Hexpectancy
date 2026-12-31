// Plays thousands of whole lives, half of them badly, and checks every event, ending and number on the way.
const fs = require('fs'), root = __dirname + '/../', src = ['data.js', 'eras.js', 'countries.js', 'more.js', 'saga.js', 'ventures.js', 'kin.js', 'human.js', 'town.js', 'council.js', 'craft.js', 'daily.js', 'trove.js', 'events.js', 'events2.js', 'peril.js', 'gaol.js', 'after.js', 'frame.js', 'school.js', 'work.js', 'law.js', 'callings.js', 'body.js', 'things.js', 'money.js', 'social.js', 'crown.js', 'empire.js', 'fate.js', 'hidden.js', 'grow.js', 'outdoors.js', 'works.js', 'missions.js', 'politics.js', 'company.js', 'circuit.js', 'mastery.js', 'weekly.js', 'dark.js', 'events3.js', 'engine.js'].map(f => fs.readFileSync(root + f, 'utf8')).join('\n');
const N = +process.env.LIVES || 60, OLD = fs.existsSync(__dirname + '/old-saves.json') ? JSON.parse(fs.readFileSync(__dirname + '/old-saves.json')) : [];
const out = new Function('N', 'OLD', src + `
const bad = [], used = new Set(), PCHK = [], didIt = new Set();
// the writing
for (const p of PERIL) { if (p.c.length !== 3 || !(p.who === '+' || SP[p.who]) || !p.end) bad.push('odd close call ' + p.t); for (const c of p.c) { if (!'hwlsc'.includes(c.k) || ![1, 2, 3].includes(c.d) || !c.win || !c.lose || !c.wf) bad.push('odd way out ' + p.t + JSON.stringify(c)); PCHK.push([c.wf, p.t], [c.lf, p.t]); } } for (const k in SP) if (!PERIL.some(p => p.who === k)) bad.push('no close call for ' + k);
for (const m of MATES) PCHK.push([m[2], m[0]]); for (const k in AJOBS) for (const j of AJOBS[k]) PCHK.push([j[2], j[0]]);
if (new Set(REC.map(r => [...r[2]].sort().join())).size !== REC.length || REC.some(r => r[2].some(k => !ING[k]) || typeof r[5] !== 'function')) bad.push('two recipes share a pot'); for (const m of MOTIONS) if (![...m[4], ...m[5]].every(k => KINDS.includes(k)) || m[4].some(k => m[5].includes(k))) bad.push('odd motion ' + m[1]);
for (const L of [JOBS, BIZ, CHAL, ACH, MOTIONS, REC, DEST.map(d => [d.id])]) if (new Set(L.map(x => x[0])).size !== L.length) bad.push('two things share a name: ' + L.map(x => x[0]).find((x, i, a) => a.indexOf(x) !== i)); for (const d of DEST) if (d.relics.length !== 3 || d.rooms.length !== 4 || d.rooms.some(r => r[1].length !== 2 || r[1].some(w => !'hwls'.includes(w[1]) || w.length !== 4))) bad.push('odd place ' + d.n);
const OKFX = new RegExp('^((h|m|w|l|s|c|k|p|f|v|\\\\$|clan|riv|kid|me|nb|pet|rs|wd|fav|pc|' + Object.keys(FX).join('|') + ')[+-]\\\\d+|friend|moved|fired|(special|cover|jail):\\\\d+|flag:\\\\w+|give:\\\\w+|die:\\\\w+)$');
const chk = (e, w) => (e || '').split(' ').forEach(t => { if (t && !OKFX.test(t)) bad.push('unknown change ' + t + ' in ' + w); });
PCHK.forEach(([e, w]) => chk(e, w));
EV.forEach(e => { const X = e[5] || {}; if (X.town && !KIND[X.town] || X.nb && !NB[X.nb]) bad.push('no such place ' + e[3]); for (const g of JSON.stringify(e).match(/give:\\w+/g) || []) if (!ING[g.slice(5)]) bad.push('no ingredient ' + g); if (JSON.stringify(e).includes('{pet}') !== !!X.pet || JSON.stringify(e).includes('{child}') !== !!X.kid) bad.push('missing condition ' + e[3]); if (!'*+'.includes(e[0]) && !SP[e[0]]) bad.push('no creature ' + e[0]); if (e[1] > e[2]) bad.push('impossible age ' + e[3]); e[4].forEach(c => c[1].forEach(o => { if (o.length !== 3) bad.push('odd outcome in ' + e[3]); chk(o[2], e[3]); })); });
for (const k in SP) { if (POW[k].length !== 8) bad.push(k + ' should have eight powers'); POW[k].forEach(p => p[3].forEach(o => chk(o[2], k + ' ' + p[0]))); if (!CLAN[k] || SP[k].homes.length !== 4 || !JOBS.some(j => j[5] === k)) bad.push('something is missing for ' + k); }
const all = JSON.stringify(EV); EV.forEach(e => { if (e[5] && e[5].if && !all.includes('flag:' + e[5].if)) bad.push('nothing leads to ' + e[5].if); if (e[5] && e[5].from > (e[5].to || 9999)) bad.push('impossible years ' + e[3]); });
if (Object.keys(EVID).length !== EV.length) bad.push('two events share a text');
if ((all + JSON.stringify(POW)).replace(/\\{(friend|rival|town|love|child|age|pet|baker|vicar|widow|landlord|constable|nosy|inlaw|best|ex|small)\\}/g, '').replace(/\\{[^{}|]*\\|[^{}|]*\\}/g, '').match(/"[^"]*[{][^"\\[]*[|][^"]*"/)) bad.push('a broken {now|then}');
for (let y = 1400; y < 2400; y += 25) for (const k in SP) { S = null; newLife(k, { y0: y }); S.age = 40; const n = EV.filter(e => ((k === 'human' ? '+' : '*+').includes(e[0]) || e[0] === k) && !(e[5] && (e[5].if || e[5].clan != null || e[5].kid || e[5].pet || e[5].cn || e[5].mayor || e[5].town || e[5].gaol || e[5].after)) && e[1] <= 40 && e[2] >= 40 && !(e[5] && (e[5].from > y + 40 || e[5].to < y + 40))).length; if (n < 25) bad.push('only ' + n + ' events for ' + k + ' in ' + (y + 40)); if (JOBS.filter(j => jobOpen(j) && (!j[5] || j[5] === k)).length < 8) bad.push('few jobs ' + y); }

const sane = w => { for (const k in S.bag) if (!(S.bag[k] >= 0)) throw Error('bag ' + k); if (S.cn) for (const k in S.cn.rel) if (!(Math.abs(S.cn.rel[k]) <= 100)) throw Error('council ' + k + S.cn.rel[k]); { const T = town(); if (T.nb.length !== 5 || !(T.g >= 0 && T.g <= 100) || !(Math.abs(T.me) <= 100)) throw Error('town ' + JSON.stringify(T)); } if (!Number.isFinite(body())) throw Error('body'); for (const b of S.biz) if (!Number.isFinite(b.rep) || b.lv < 1 || b.lv > 5) throw Error('biz ' + JSON.stringify(b)); for (const k of ['h', 'm', 'w', 'l', 's', 's2', 'c', 'gold', 'k', 'y0', 'age']) if (!Number.isFinite(S[k])) throw Error(w + ': ' + k + ' is ' + S[k]); if (S.gold < 0) throw Error(w + ': gold ' + S.gold); for (const k of ['h', 'm', 'w', 'l', 's', 's2', 'c']) if (S[k] < 0 || S[k] > 100) throw Error(w + ' ' + k + S[k]); if (S.clan && !(S.clan.r >= 0 && S.clan.r <= 5 && S.clan.st >= 0)) throw Error('clan ' + JSON.stringify(S.clan)); for (const p of S.ppl) if (!Number.isFinite(p.r) || !Number.isFinite(p.a)) throw Error(w + ' person ' + JSON.stringify(p)); };
const texts = () => S.log.map(g => g.l.map(x => x[0]).join(' ')).join(' ');
// press the buttons in the menus that are written as data (SC, see frame.js), as the page would
const ROOTS = { dark: () => S.age >= 10, fling: () => S.age >= 18, garage: () => S.age >= 16, pit: () => S.age >= 18 && !isHuman(), firm: () => S.age >= 18, table: () => S.age >= 18, mission: () => S.age >= 18, politics: () => S.age >= 18, works: () => S.age >= 14, outdoors: () => S.age >= 8, museum: () => S.age >= 18, likes: () => S.age >= 18, school2: () => S.age >= 7 && S.age < 18, yearout: () => S.uni > 0, daysout: () => S.age >= 8, street: () => S.age >= 14, tally: () => true, hide: () => S.age >= 10 && !isHuman(), lands: () => S.age >= 18, zoo: () => S.age >= 18, fol: () => S.age >= 18, crown: () => S.age >= 5 && (S.age >= 18 || S.cr.r > 0), match: () => S.age >= 18, grow: () => S.age >= 18, bank: () => S.age >= 18, omens: () => S.age >= 18, cards: () => S.age >= 18, things: () => S.age >= 16, auction: () => S.age >= 18, house: () => S.age >= 18 && S.home >= 0, lets: () => S.age >= 18, mind: () => S.age >= 5, healers: () => S.age >= 5, salon: () => S.age >= 13, theatre: () => S.age >= 16, night: () => S.age >= 18, holiday: () => S.age >= 18, callings: () => S.age >= 16, fame: () => S.fm > 9, vine: () => S.age >= 13, suits: () => S.age >= 18, newts: () => S.age >= 18 && !isHuman(), crimes: () => S.age >= 10, papers: () => S.age >= 18, school: () => S.age < 18, job: () => !!S.job, gigs: () => S.age >= 18, parttime: () => S.age >= 18, crow: () => S.age >= 18, uni: () => S.age >= 18 };
const pressed = new Set(), good4 = w => { for (const m of MODS) if (m.k && !m.ok(JSON.parse(JSON.stringify(S[m.k])))) throw Error('unsound ' + m.k + ' after ' + w + ' ' + JSON.stringify(S[m.k]).slice(0, 300)); };
const clearEv = () => { let g = 0; while (S.ev && !S.dead && g++ < 9) { const v = eventView(); if (!v.t || v.c.length < 2 || v.c.some(c => !c)) bad.push('odd question ' + JSON.stringify(S.ev)); choose(rnd(v.c.length)); } };
function poke(n) {
  for (let i = 0; i < n; i++) {
    if (S.dead || S.jail || S.age < 6) return; clearEv(); if (S.dead || S.jail) return;
    const R = Object.keys(ROOTS).filter(k => ROOTS[k]()); let id = pick(R), arg;
    for (let s = 0; s < 8; s++) {
      if (!SC[id]) { bad.push('no such menu ' + id); break; } const D = SC[id](arg), T = [D.title, ...D.items.flatMap(x => [x.t, x.s, x.p, x.end, x.h, x.b && x.b[0]])].map(x => x == null ? '' : tx(String(x))).join(' ~ '), m = T.match(/undefined|NaN|\\[object|[{}|]| null|-0 gold|Infinity/); if (m) bad.push('odd menu ' + id + ': …' + T.slice(Math.max(0, m.index - 60), m.index + 40));
      if (D.back && !SC[D.back] && !['life', 'people', 'work', 'homes', 'hall', 'power', 'menu'].includes(D.back)) bad.push('no way back from ' + id); for (const x of D.items) if (x.b && !(x.b[1] >= 0 && x.b[1] <= 100) || x.bar != null && !(x.bar >= 0 && x.bar <= 100)) bad.push('odd bar in ' + id + ' ' + JSON.stringify(x));
      const L = D.items.filter(x => x.t && !x.off); if (!L.length) break; const x = pick(L); if (x.go) { id = x.go; arg = x.arg; continue; }
      const r = x.run(x.game && chance(.6) ? chance(.5) : undefined); pressed.add(id + ': ' + x.t); if (!r) bad.push('nothing happened: ' + id + ' ' + x.t); good4(id + ' ' + x.t); if (S.gold < 0) S.gold < -1 ? bad.push('in the red: ' + id + ' ' + x.t + S.gold) : S.gold = 0; if (S.dead || S.jail || S.ev) break;
    }
  }
  clearEv();
}
function turn(mode) {
  if (mode === 'active') { poke(5); if (S.dead) return; }
  if (mode === 'active' && S.age >= 5) {
    for (const [sp, q, key] of S.sp2 ? [[S.sp, 'p', 's'], [S.sp2, 'q', 's2']] : [[S.sp, 'p', 's']]) { const P = POW[sp].map((p, i) => [p, i]).filter(([p, i]) => S.age >= p[2] && S.gold >= (p[4] || 0) && powFound(i, sp)); if (S[key] < 60 && P[0]) power(P[0][1], sp); if (P.length && chance(.4) && !S.dead) power(pick(P)[1], sp); }
    if (S.dead) return;
    if (S.jail) { const k = pick(Object.keys(gaolDay)); gaolDay[k](); didIt.add('gaol ' + k); gaolDay.letters(); if (S.jail && !S.dead) { const L = ['dig', 'dig', 'dig', 'sneak', ...(S.gold >= bribeCost() ? ['bribe'] : []), ...(S.gold >= 800 && !S.pen.app ? ['appeal'] : []), ...(S.pen.rs >= 50 ? ['riot'] : [])], w = pick(L); if (chance(.5)) { wayOut[w](w === 'sneak' && chance(.3) ? chance(.5) : undefined); didIt.add('out ' + w); } } if (S.jail && !S.pen) bad.push('no cell'); }
    else {
      if (S.age > 6 && S.age < 18) study(); if (S.age === 18) enrol();
      if (S.age >= 18 && !S.job && !S.uni) { const L = JOBS.filter(j => (!j[5] || j[5] === S.sp || j[5] === S.sp2) && jobOpen(j) && canJob(j)); if (L.length) apply(pick(L)[0]); }
      if (S.job) workHard(); if (S.age >= 20 && !partner() && chance(.2)) findLove();
      for (const p of [pick(living('friend', 'spouse', 'partner', 'child', 'mother', 'ex', 'estranged', 'inlaw', 'sibling').concat([null])), chance(.3) ? rival() : null]) if (p && !S.dead) { const A = [...relActions(p), ...moreActions(p)].filter(a => !a[2] && !S.used[a[0] + p.id]); if (A.length) { const k = pick(A)[0]; rel(p.id, k); didIt.add('rel ' + k); clearEv(); } }
      if (S.dead) return;
      if (S.age >= 18) { if (!S.clan) { if (chance(.1)) clanAct.join(); } else if (S.clan.r > 4) pick([clanAct.hide, clanAct.grow, clanAct.tax, clanAct.war, clanAct.peace, clanAct.feast].slice(0, S.gold >= 4000 ? 6 : 5))(); else { clanAct.favour(); if (S.gold > tribute() * 4) clanAct.tribute(); if (S.clan.st >= NEED[S.clan.r]) clanAct.rise(); } }
      if (S.dead) return;
      if (S.age >= 18 && !S.dead) {
        if (chance(.25)) { const D = DEST.filter(d => destOpen(d) && S.gold >= d.cost); if (D.length && S.h > 45) { setOut(pick(D).id); while (S.ev) { const v = eventView(); if (!v.t || v.c.length < 2) bad.push('odd trip'); choose(rnd(2)); sane('trip'); if (S.dead) return; } trips++; } }
        if (S.biz.length < 3) { const B = BIZ.filter(b => year() >= b[3] && S.gold > b[2] * 1.4 && !S.biz.some(x => x.id === b[0])); if (B.length && chance(.3)) bizNew(pick(B)[0]); }
        for (const b of [...S.biz]) { if (chance(.5)) bizTend(b.id); if (b.lv < 5 && S.gold > upCost(b) * 1.5) bizGrow(b.id); if (chance(.004)) bizSell(b.id); }
        if (chance(.5)) nbAct[pick(isHuman() ? ['chat', 'help'] : ['chat', 'chat', 'help', 'scare'])](pick(Object.keys(NB))); { const p = pick(town().nb); if (p.r >= 65 && !p.ally) nbAct.trust(p.k); }
        if (S.mayor) pick(S.gold >= 4000 ? [hall.fete, hall.blind, hall.tax, hall.build] : [hall.blind, hall.tax])(); else if (town().me >= 40 && S.age >= 25) hall.stand(); if (chance(.1) && S.gold >= 1500) (isHuman() ? hall.sorry : hall.bump)();
        if (canSit()) { council(); seat.vote(pick([1, -1, 0])); if (S.gold > 3000) (chance(.8) ? seat.court : seat.snub)(pick(KINDS.filter(k => k !== S.sp))); if (S.cn.high) seat.decree(rnd(S.gold >= 6000 ? 3 : 2)); else if (S.clan.r > 4 && chance(.2)) seat.high(); }
        craftAct.gather(); if (S.gold > 2000) craftAct.buy(pick(Object.keys(ING))); { const have = Object.keys(ING).filter(k => bagN(k)); if (have.length >= 3) craftAct.brew(chance(.5) ? (REC.find(r => r[2].every(k => bagN(k))) || [0, 0, have.slice(0, 3)])[2] : [...have].sort(() => Math.random() - .5).slice(0, 3)); } for (const id of Object.keys(S.pot)) if (chance(/mortal|other/.test(id) ? .06 : .4)) craftAct.drink(id);
        if (S.dead) return; if (pets().length < 3 && chance(.2)) { const k = pick(Object.keys(BEAST).filter(k => BEAST[k][1] && BEAST[k][1] < S.gold)); if (k) petAct.get(k); } for (const p of pets()) if (chance(.4)) { const A = relActions(p); rel(p.id, pick(A)[0]); }
        if (S.gold > 3000 && living('child', 'spouse').length && chance(.2)) life.outing();
      }
      if (S.c < 35) { life.low(); if (S.gold > 1500 && S.age > 17 && chance(.4)) life.move(); } if (S.ail && S.gold > 600) life.heal();
      if (S.gold > HOMECOST[Math.min(3, S.home + 1)] * 1.5 && S.home < 3) buyHome(S.home + 1);
      if (S.age >= 18 && chance(.04)) crime(rnd(CRIMES.length), chance(.3) ? chance(.5) : undefined);
    }
  }
  if (S.dead) return;
  ((SP[S.sp].skip || (SP[S.sp2] || {}).skip) && S.age > 40 && chance(.5) && !S.jail) ? skip() : ageUp();
  if (S.ev) { const v = eventView(); if (v.c.some(c => !c) || !v.t) bad.push('empty event'); if (!S.ev.hunter && !S.ev.peril) used.add(S.ev.i); choose(rnd(v.c.length), S.ev.hunter && chance(.3) ? chance(.5) : undefined); }
  sane(S.sp + ' ' + S.age);
}
// what comes next: play it, then go back to where the family was, or on
let beyonds = 0, backs = 0;
function after() {
  const ok = w => { for (const k of ['y', 'fav', 'pc', 'tk']) if (!Number.isFinite(S.af[k]) || S.af[k] < 0) throw Error(w + ' ' + k + S.af[k]); if (S.af.fav > 100 || S.af.pc > 100) throw Error(w); };
  beyond(); beyonds++; const n = between(1, 45);
  for (let i = 0; i < n; i++) { ageUp(); ok('after'); if (S.ev) { const v = eventView(); if (!v.t || v.c.length !== 3) bad.push('odd after ' + v.t); used.add(S.ev.i); choose(rnd(3)); } ok('chosen');
    afterAct.job(rnd(3)); const H = here(); if (H.length) afterAct.sit(pick(H).id); const L = S.ppl.filter(p => p.alive && p.role !== 'ex'); if (L.length) afterAct[pick(['watch', 'sign', 'haunt'])](pick(L).id); if (S.af.fav >= 20 && S.af.gift < 3 && chance(.2)) afterAct.gift(); if (S.af.fav >= 20 && chance(.1)) afterAct.word(); if (!S.af.called) (chance(.5) ? afterAct.wait : afterAct.push)(); if (S.af.fav >= 25 && chance(.15)) afterAct.move(pick(['up', 'mid', 'down'].filter(k => k !== S.af.at))); ok('did'); }
  const t = texts(), m = t.match(/undefined|NaN|[{}|]|\\[object| null|  /); if (m) bad.push('odd text after: …' + t.slice(Math.max(0, m.index - 50), m.index + 40)); mend(); ok('mended'); return n;
}
const years = []; let rewinds = 0; const lines = []; let trips = 0, gens = 0, leaders = 0, truces = 0, wins = 0;
for (const mode of ['idle', 'active']) for (const sp of [...Object.keys(SP), 'half']) {
  const ages = [], golds = []; let hunters = 0, span = 0;
  for (let n = 0; n < N; n++) {
    const a = sp === 'half' ? pick(KINDS) : sp, b = sp === 'half' ? pick(KINDS.filter(k => k !== a)) : ''; newLife(a, { sp2: b, y0: pick(STARTS), chal: chance(.5) ? pick(CHAL)[0] : null, weave: chance(.15) ? { h: rnd(101), w: rnd(101), l: rnd(101), s: rnd(101), royal: chance(.5), gold: chance(.5) } : null }); span = spanS();
    for (let g = 0; g < 4; g++) {
      let guard = 0; while (!S.dead && guard++ < 4000) { if (chance(.05) && !S.ev && !S.dead) years.push(JSON.stringify(S)); turn(mode); } if (!S.dead) throw Error('immortal ' + sp);
      if (S.dead && chance(.15) && S.age > 20 && years.length) { finish(); const g = META.graves.length, l = META.lives, x = pick(years); rewind(x); rewinds++; if (S.dead || !S.wound || META.lives !== l - 1 || g < 40 && META.graves.length !== g - 1) bad.push('the clock went back wrong'); sane('rewound'); guard = 0; while (!S.dead && guard++ < 4000) turn(mode); } years.length = 0;
      if (S.st.led) leaders++; if (S.flags.truce) truces++; hunters += S.st.hunters || 0;
      finish(); if (!g) { ages.push(S.age); golds.push(S.gold); }
      const t = texts(); const m = t.match(/undefined|NaN|[{}|]|\\[object| null|  /); if (m) bad.push('odd text: …' + t.slice(Math.max(0, m.index - 50), m.index + 40)); JSON.stringify(S);
      if (chance(.5)) { const y0 = S.y0 + S.age, n = after(), H = heirs(); if (H.length && chance(.6)) { const a = H[0].a; playHeir(H[0].id); if (S.y0 + S.age !== y0 + n || S.age !== a) bad.push('the years do not add up'); sane('heir after'); gens++; continue; }
        if (S.sp !== 'ghost' && S.sp2 !== 'ghost' && chance(.4) && backs < 400) { const a = nowAge(), y = year(); comeBack(); backs++; if (S.age !== a || year() !== y || body() !== 18 || S.dead) bad.push('came back wrong'); sane('back'); mend(); continue; } if (chance(.5)) { restHere(); break; } bornAgain(pick([...KINDS, 'human'])); sane('again'); continue; }
      if (!heirs().length) break; playHeir(pick(heirs()).id); gens++; sane('heir'); mend(); sane('heir mended');
    }
  }
  const q = (L, f) => L.sort((x, y) => x - y)[Math.floor(L.length * f)]; lines.push([mode.padEnd(7), sp.padEnd(9), 'ages', q(ages, .1), q(ages, .5), q(ages, .9), 'of', span, 'gold', Math.round(q(golds, .5)), 'hunters', (hunters / N).toFixed(1)].join(' '));
}
const kept = META;
// saves from earlier versions still open, and play on
for (const o of OLD) { META = o.META; S = o.S; mend(); sane('old save'); if (S.ev) { eventView(); choose(0); } for (let i = 0; i < 40 && !S.dead; i++) turn('active'); if (S.dead) finish(); }
// nobody under 18 is ever part of the dark side
{ META = JSON.parse(JSON.stringify(kept)); newLife('fae', {}); for (const a of [5, 12, 17]) { S.age = a; if (SC.dark().items.length > 1 || moreActions({ role: 'partner', a: 30, r: 90 }).some(x => x[0] === 'early')) bad.push('dark at ' + a); } S.age = 40; S.ppl = []; for (const [r, a] of [['child', 9], ['child', 17], ['sibling', 12], ['friend', 16], ['grandchild', 30], ['pet', 40]]) S.ppl.push(person(r, 'fae', a, 50)); if (TARGETS().length || SC.murder().items.some(x => x.t)) bad.push('a child in the dark'); for (let i = 0; i < 3000; i++) { S.age = 18 + i % 900; if (suited().a < 18) bad.push('a fling with a child'); } if (moreActions({ role: 'partner', a: 17, r: 90 }).some(x => x[0] === 'early')) bad.push('early night with a child'); }
// the week's list: the same all week, counts across lives, and wins one thing
{ const seen = new Set(); for (let i = 0; i < 80; i++) { const k = monday(new Date(2026, 11, 28 + i * 7)), D = weekOf(k); if (weekNo(k) !== i || k !== monday(new Date(2026, 11, 28 + i * 7 + 6)) || JSON.stringify(D.L.map(wText)) !== JSON.stringify(weekOf(k).L.map(wText)) || D.L[2] === D.L[3]) bad.push('odd week ' + k); D.L.forEach(t => { seen.add(t[0]); if (/undefined|[{}]/.test(wText(t))) bad.push('odd task ' + wText(t)); }); } if (seen.size < 60) bad.push('weekly variety ' + seen.size);
  META = JSON.parse(JSON.stringify(kept)); META.week = null; META.hats = {}; const D = weekOf(monday()), sp = [...KINDS, 'human'].find(k => D.L[0][0].endsWith(art(spName(k)))); newLife(sp, { ct: Object.keys(COUNTRY).find(c => D.L[1][0].endsWith(' in ' + COUNTRY[c].n)) }); weekTick(); S.age = 30; weekTick(); if (weekly().n[0] !== 30 || weekly().n[1] !== 30) bad.push('the week counted ' + weekly().n); S.age = 90; weekTick(); weekTick(); if (weekly().n[0] !== D.L[0][1] || wDone() < 2) bad.push('the week did not finish its first tasks'); newLife('fae', {}); S.age = 40; weekTick(); if (Object.keys(META.hats).length) bad.push('a hat for nothing'); weekly().n = D.L.map(t => t[1]); weekTick(); if (!META.hats[D.hat] || !weekly().won) bad.push('no hat'); META.week = { k: 3 }; mendMeta(); if (META.week) bad.push('kept a broken week'); }
// the daily life: the same for everybody, your own life kept safe, one result
{ META = JSON.parse(JSON.stringify(kept)); newLife('witch', { n: 'Kept', y0: 1750 }); S.age = 40; const own = JSON.stringify(S); const kinds = new Set(), goals = new Set();
  for (let i = 1; i <= 28; i++) for (const m of ['01', '05', '11']) { const key = '2027-' + m + '-' + String(i).padStart(2, '0'), d = dayOf(key); kinds.add(d.sp); goals.add(d.g); startDaily(key); const born = [S.n, S.ln, S.town, S.h, S.w, S.l, S.sp, S.y0, S.ppl.map(p => p.n)].join(); startDaily(key); if (born !== [S.n, S.ln, S.town, S.h, S.w, S.l, S.sp, S.y0, S.ppl.map(p => p.n)].join()) bad.push('daily births differ ' + key); let g = 0; while (!S.dead && g++ < 3000) turn('active'); finish(); const R = META.daily[key]; if (!(R.st >= 0 && R.st <= 5) || !Number.isFinite(R.s) || heirs().length || /undefined|NaN/.test(dayShare(key))) bad.push('daily result ' + key + JSON.stringify(R)); const L = GOALS[d.g][3](d); if (L.some((x, j) => j && x <= L[j - 1])) bad.push('daily stars ' + key); }
  unpark(); if (JSON.stringify(S) !== own) bad.push('the daily life changed the real one'); if (kinds.size < 15 || goals.size < 10) bad.push('daily variety ' + kinds.size + ' ' + goals.size); if (Object.keys(META.daily).length > 60) bad.push('too many days kept'); }
return { bad: [...new Set(bad)], lines, unseen: EV.filter(e => !used.has(evKey(e[3]))).map(e => e[3].slice(0, 60)), events: EV.length, ach: ACH.filter(a => !kept.ach[a[0]] && !['daily', 'five', 'week', 'week1', 'hat1', 'hats12'].includes(a[0])).map(a => a[1]), chal: CHAL.filter(c => !kept.chal[c[0]]).map(c => c[1]), gens, trips, relics: Object.keys(kept.relics).length, rec: Object.keys(kept.rec).length, relAll: RELICS.length, recAll: REC.length, leaders, truces, old: OLD.length, beyonds, backs, did: [...didIt].sort(), pressed: pressed.size };
`)(N, OLD);
console.log(out.lines.join('\n')); console.log(out.events + ' events, ' + out.gens + ' heirs, ' + out.trips + ' expeditions, ' + out.relics + ' of ' + out.relAll + ' relics, ' + out.rec + ' of ' + out.recAll + ' recipes, ' + out.leaders + ' clan leaders, ' + out.truces + ' truces, ' + out.old + ' old saves opened, ' + out.beyonds + ' trips beyond, ' + out.backs + ' ghosts who came back'); console.log('buttons pressed in the menus: ' + out.pressed); console.log('in gaol: ' + out.did.join(', ')); console.log('never came up:', out.unseen, '\nachievements never won:', out.ach, '\nchallenges never won:', out.chal);
if (out.bad.length) { console.error('FAILED', out.bad.slice(0, 20)); process.exit(1); } console.log('all good');

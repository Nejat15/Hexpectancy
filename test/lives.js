// Plays thousands of whole lives, half of them badly, and checks every event, ending and number on the way.
const fs = require('fs'), root = __dirname + '/../', src = ['data.js', 'eras.js', 'more.js', 'saga.js', 'ventures.js', 'engine.js'].map(f => fs.readFileSync(root + f, 'utf8')).join('\n');
const N = +process.env.LIVES || 120, OLD = fs.existsSync(__dirname + '/old-saves.json') ? JSON.parse(fs.readFileSync(__dirname + '/old-saves.json')) : [];
const out = new Function('N', 'OLD', src + `
const bad = [], used = new Set();
// the writing
const chk = (e, w) => (e || '').split(' ').forEach(t => { if (t && !/^((h|m|w|l|s|c|k|p|f|v|\\$|clan|riv|kid)[+-]\\d+|friend|moved|fired|(special|cover|jail):\\d+|flag:\\w+|die:\\w+)$/.test(t)) bad.push('unknown change ' + t + ' in ' + w); });
EV.forEach(e => { if (e[0] !== '*' && !SP[e[0]]) bad.push('no creature ' + e[0]); if (e[1] > e[2]) bad.push('impossible age ' + e[3]); e[4].forEach(c => c[1].forEach(o => { if (o.length !== 3) bad.push('odd outcome in ' + e[3]); chk(o[2], e[3]); })); });
for (const k in SP) { POW[k].forEach(p => p[3].forEach(o => chk(o[2], k + ' ' + p[0]))); if (!CLAN[k] || !NAMES.last[k] || SP[k].homes.length !== 4 || !JOBS.some(j => j[5] === k)) bad.push('something is missing for ' + k); }
const all = JSON.stringify(EV); EV.forEach(e => { if (e[5] && e[5].if && !all.includes('flag:' + e[5].if)) bad.push('nothing leads to ' + e[5].if); if (e[5] && e[5].from > (e[5].to || 9999)) bad.push('impossible years ' + e[3]); });
if (Object.keys(EVID).length !== EV.length) bad.push('two events share a text');
if ((all + JSON.stringify(POW)).replace(/\\{(friend|rival|town|love|child|age)\\}/g, '').replace(/\\{[^{}|]*\\|[^{}|]*\\}/g, '').match(/"[^"]*[{][^"\\[]*[|][^"]*"/)) bad.push('a broken {now|then}');
for (let y = 1400; y < 2400; y += 25) for (const k in SP) { S = null; newLife(k, { y0: y }); S.age = 40; const n = EV.filter(e => (e[0] === '*' || e[0] === k) && !(e[5] && (e[5].if || e[5].clan != null || e[5].kid)) && e[1] <= 40 && e[2] >= 40 && !(e[5] && (e[5].from > y + 40 || e[5].to < y + 40))).length; if (n < 25) bad.push('only ' + n + ' events for ' + k + ' in ' + (y + 40)); if (JOBS.filter(j => jobOpen(j) && (!j[5] || j[5] === k)).length < 8) bad.push('few jobs ' + y); }

const sane = w => { for (const b of S.biz) if (!Number.isFinite(b.rep) || b.lv < 1 || b.lv > 5) throw Error('biz ' + JSON.stringify(b)); for (const k of ['h', 'm', 'w', 'l', 's', 's2', 'c', 'gold', 'k', 'y0', 'age']) if (!Number.isFinite(S[k])) throw Error(w + ': ' + k + ' is ' + S[k]); if (S.gold < 0) throw Error(w + ': gold ' + S.gold); for (const k of ['h', 'm', 'w', 'l', 's', 's2', 'c']) if (S[k] < 0 || S[k] > 100) throw Error(w + ' ' + k + S[k]); if (S.clan && !(S.clan.r >= 0 && S.clan.r <= 5 && S.clan.st >= 0)) throw Error('clan ' + JSON.stringify(S.clan)); for (const p of S.ppl) if (!Number.isFinite(p.r) || !Number.isFinite(p.a)) throw Error(w + ' person ' + JSON.stringify(p)); };
const texts = () => S.log.map(g => g.l.map(x => x[0]).join(' ')).join(' ');
function turn(mode) {
  if (mode === 'active' && S.age >= 5) {
    for (const [sp, q, key] of S.sp2 ? [[S.sp, 'p', 's'], [S.sp2, 'q', 's2']] : [[S.sp, 'p', 's']]) { const P = POW[sp].map((p, i) => [p, i]).filter(([p]) => S.age >= p[2] && S.gold >= (p[4] || 0)); if (S[key] < 60 && P[0]) power(P[0][1], sp); if (P.length && chance(.4) && !S.dead) power(pick(P)[1], sp); }
    if (S.dead) return;
    if (S.jail) escape(chance(.3) ? chance(.5) : undefined);
    else {
      if (S.age > 6 && S.age < 18) study(); if (S.age === 18) enrol();
      if (S.age >= 18 && !S.job && !S.uni) { const L = JOBS.filter(j => (!j[5] || j[5] === S.sp || j[5] === S.sp2) && jobOpen(j) && canJob(j)); if (L.length) apply(pick(L)[0]); }
      if (S.job) workHard(); if (S.age >= 20 && !partner() && chance(.2)) findLove();
      for (const p of [pick(living('friend', 'spouse', 'partner', 'child', 'mother').concat([null])), chance(.3) ? rival() : null]) if (p && !S.dead) { const A = relActions(p).filter(a => !a[2]); if (A.length) rel(p.id, pick(A)[0]); }
      if (S.dead) return;
      if (S.age >= 18) { if (!S.clan) { if (chance(.1)) clanAct.join(); } else if (S.clan.r > 4) pick([clanAct.hide, clanAct.grow, clanAct.tax, clanAct.war, clanAct.peace, clanAct.feast].slice(0, S.gold >= 4000 ? 6 : 5))(); else { clanAct.favour(); if (S.gold > tribute() * 4) clanAct.tribute(); if (S.clan.st >= NEED[S.clan.r]) clanAct.rise(); } }
      if (S.dead) return;
      if (S.age >= 18 && !S.dead) {
        if (chance(.25)) { const D = DEST.filter(d => destOpen(d) && S.gold >= d.cost); if (D.length && S.h > 45) { setOut(pick(D).id); while (S.ev) { const v = eventView(); if (!v.t || v.c.length < 2) bad.push('odd trip'); choose(rnd(2)); sane('trip'); if (S.dead) return; } trips++; } }
        if (S.biz.length < 3) { const B = BIZ.filter(b => year() >= b[3] && S.gold > b[2] * 1.4 && !S.biz.some(x => x.id === b[0])); if (B.length && chance(.3)) bizNew(pick(B)[0]); }
        for (const b of [...S.biz]) { if (chance(.5)) bizTend(b.id); if (b.lv < 5 && S.gold > upCost(b) * 1.5) bizGrow(b.id); if (chance(.004)) bizSell(b.id); }
        if (S.gold > 3000 && living('child', 'spouse').length && chance(.2)) life.outing();
      }
      if (S.c < 35) { life.low(); if (S.gold > 1500 && S.age > 17 && chance(.4)) life.move(); } if (S.ail && S.gold > 600) life.heal();
      if (S.gold > HOMECOST[Math.min(3, S.home + 1)] * 1.5 && S.home < 3) buyHome(S.home + 1);
      if (S.age >= 18 && chance(.02)) crime(rnd(4), chance(.3) ? chance(.5) : undefined);
    }
  }
  if (S.dead) return;
  ((SP[S.sp].skip || (SP[S.sp2] || {}).skip) && S.age > 40 && chance(.5) && !S.jail) ? skip() : ageUp();
  if (S.ev) { const v = eventView(); if (v.c.some(c => !c) || !v.t) bad.push('empty event'); if (!S.ev.hunter) used.add(S.ev.i); choose(rnd(v.c.length), S.ev.hunter && chance(.3) ? chance(.5) : undefined); }
  sane(S.sp + ' ' + S.age);
}
const lines = []; let trips = 0, gens = 0, leaders = 0, truces = 0, wins = 0;
for (const mode of ['idle', 'active']) for (const sp of [...Object.keys(SP), 'half']) {
  const ages = [], golds = []; let hunters = 0, span = 0;
  for (let n = 0; n < N; n++) {
    const a = sp === 'half' ? pick(Object.keys(SP)) : sp, b = sp === 'half' ? pick(Object.keys(SP).filter(k => k !== a)) : ''; newLife(a, { sp2: b, y0: pick(STARTS), chal: chance(.5) ? pick(CHAL)[0] : null }); span = spanS();
    for (let g = 0; g < 4; g++) {
      let guard = 0; while (!S.dead && guard++ < 4000) turn(mode); if (!S.dead) throw Error('immortal ' + sp);
      if (S.st.led) leaders++; if (S.flags.truce) truces++; hunters += S.st.hunters || 0;
      finish(); if (!g) { ages.push(S.age); golds.push(S.gold); }
      const t = texts(); const m = t.match(/undefined|NaN|[{}|]|\\[object| null|  /); if (m) bad.push('odd text: …' + t.slice(Math.max(0, m.index - 50), m.index + 40)); JSON.stringify(S);
      if (!heirs().length) break; playHeir(pick(heirs()).id); gens++; sane('heir'); mend(); sane('heir mended');
    }
  }
  const q = (L, f) => L.sort((x, y) => x - y)[Math.floor(L.length * f)]; lines.push([mode.padEnd(7), sp.padEnd(9), 'ages', q(ages, .1), q(ages, .5), q(ages, .9), 'of', span, 'gold', Math.round(q(golds, .5)), 'hunters', (hunters / N).toFixed(1)].join(' '));
}
const kept = META;
// saves from earlier versions still open, and play on
for (const o of OLD) { META = o.META; S = o.S; mend(); sane('old save'); if (S.ev) { eventView(); choose(0); } for (let i = 0; i < 40 && !S.dead; i++) turn('active'); if (S.dead) finish(); }
return { bad: [...new Set(bad)], lines, unseen: EV.filter(e => !used.has(evKey(e[3]))).map(e => e[3].slice(0, 60)), events: EV.length, ach: ACH.filter(a => !kept.ach[a[0]]).map(a => a[1]), chal: CHAL.filter(c => !kept.chal[c[0]]).map(c => c[1]), gens, trips, relics: Object.keys(kept.relics).length, leaders, truces, old: OLD.length };
`)(N, OLD);
console.log(out.lines.join('\n')); console.log(out.events + ' events, ' + out.gens + ' heirs, ' + out.trips + ' expeditions, ' + out.relics + ' of 24 relics, ' + out.leaders + ' clan leaders, ' + out.truces + ' truces, ' + out.old + ' old saves opened'); console.log('never came up:', out.unseen, '\nachievements never won:', out.ach, '\nchallenges never won:', out.chal);
if (out.bad.length) { console.error('FAILED', out.bad.slice(0, 20)); process.exit(1); } console.log('all good');

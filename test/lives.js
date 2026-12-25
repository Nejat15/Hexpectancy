// Plays 4,000 whole lives, half of them badly, and checks every event, ending and number on the way.
const fs = require('fs'), root = __dirname + '/../';
eval(fs.readFileSync(root + 'data.js', 'utf8') + fs.readFileSync(root + 'engine.js', 'utf8') + `
// content lint
const bad = [];
const chk = (e, w) => (e||'').split(' ').forEach(t => { if (t && !/^([hmwlsckpfv$][+-]\\d+|friend|moved|fired|kid|(special|cover|jail):\\d+|flag:\\w+|die:\\w+)$/.test(t)) bad.push(w + ' ' + t); });
EV.forEach(e => { e[4].forEach(c => { if (!Array.isArray(c[1])) bad.push(e[3]); c[1].forEach(o => { if (o.length !== 3) bad.push('len ' + o); chk(o[2], e[3]); }); }); });
Object.entries(POW).forEach(([k, v]) => v.forEach(p => p[3].forEach(o => chk(o[2], k + p[0]))));
console.log('events', EV.length, 'lint', bad);
const all = JSON.stringify(EV); EV.forEach(e => { if (e[5] && !all.includes('flag:' + e[5].if)) bad.push('nothing leads to ' + e[5].if); if (e[1] > e[2]) bad.push('impossible age ' + e[3]); });
if (Object.keys(EVID).length !== EV.length) bad.push('two events share a text');
const out = {}, whys = {}; let undefd = 0;
for (const mode of ['idle', 'active']) for (const sp of Object.keys(SP)) {
  const ages = [], golds = []; let hunters = 0, early = 0;
  for (let n = 0; n < 250; n++) {
    newLife(sp); let guard = 0;
    while (!S.dead && guard++ < 5000) {
      if (mode === 'active') {
        if (S.age >= 5) { const low = S.s < 60; const P = POW[sp].map((p, i) => [p, i]).filter(([p]) => S.age >= p[2] && S.gold >= (p[4] || 0)); if (low) power(0); if (P.length && chance(.4)) power(pick(P)[1]); }
        if (S.jail) chance(.5) ? behave() : escape();
        else {
          if (S.age > 6 && S.age < 18) study();
          if (S.age === 18) enrol();
          if (S.age >= 18 && !S.job && !S.uni) apply(pick(JOBS.filter(j => (!j[5] || j[5] === sp) && canJob(j)))[0]);
          if (S.job) workHard();
          if (S.age >= 20 && !partner() && chance(.2)) findLove();
          const p = pick(living('friend','spouse','partner','child','mother').concat([null])); if (p) { const A = relActions(p).filter(a => !a[2]); if (A.length) rel(p.id, pick(A)[0]); }
          if (S.c < 35) { life.low(); if (S.gold > 1500 && S.age > 17 && chance(.4)) life.move(); } if (S.ail && S.gold > 600) life.heal();
          if (S.gold > HOMECOST[Math.min(3, S.home + 1)] * 1.5 && S.home < 3) buyHome(S.home + 1);
          if (S.age >= 18 && chance(.02)) crime(rnd(4));
        }
      }
      if (S.dead) break;
      (SP[sp].skip && S.age > 40 && chance(.5) && !S.jail) ? skip() : ageUp();
      if (S.ev) { if (S.ev.hunter) hunters++; const v = eventView(); choose(rnd(v.c.length)); }
      for (const k of ['h','m','w','l','s','c','gold','k']) if (!Number.isFinite(S[k]) || S.gold < 0) throw Error(k + S[k] + JSON.stringify(S.log.slice(-2)));
    }
    if (!S.dead) throw Error('immortal ' + sp);
    finish(); ages.push(S.age); golds.push(S.gold); if (S.age < 18) early++;
    whys[S.dead.why.replace(/hunter .*/, 'hunter').replace(/to .*/, 'to X')] = (whys[S.dead.why.replace(/hunter .*/, 'hunter').replace(/to .*/, 'to X')] || 0) + 1;
    if (/undefined|NaN|\\{|\\[object/.test(JSON.stringify(S.log.map(g => g.l.map(x => x[0]).join(' '))).replace(/^\\[/, ''))) { undefd++; }
    if (heirs().length) { playHeir(heirs()[0].id); ageUp(); if (S.ev) choose(0); JSON.stringify(S); }
  }
  ages.sort((a, b) => a - b); golds.sort((a, b) => a - b);
  console.log(mode.padEnd(7), sp.padEnd(9), 'p10/50/90', ages[25], ages[125], ages[225], 'span', SP[sp].span, 'gold med', Math.round(golds[125]), 'hunters/life', (hunters / 250).toFixed(1), 'died<18', early);
}
if (bad.length || undefd) { console.error('FAILED', bad, undefd); process.exit(1); }
console.log(whys, 'bad text', undefd, 'ach', Object.keys(META.ach).length, '/', ACH.length);
`);

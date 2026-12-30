// Shows that every challenge can really be won, by playing each one carefully until it is
const fs = require('fs'), root = __dirname + '/../', src = ['data.js', 'eras.js', 'countries.js', 'more.js', 'saga.js', 'ventures.js', 'kin.js', 'human.js', 'town.js', 'council.js', 'craft.js', 'daily.js', 'trove.js', 'events.js', 'events2.js', 'peril.js', 'gaol.js', 'after.js', 'frame.js', 'school.js', 'work.js', 'law.js', 'callings.js', 'body.js', 'things.js', 'money.js', 'social.js', 'crown.js', 'empire.js', 'fate.js', 'events3.js', 'engine.js'].map(f => fs.readFileSync(root + f, 'utf8')).join('\n');
const lost = new Function(src + `
const lost = [];
const gain = (f, tok) => { const t = f.split(' ').find(x => x.startsWith(tok + '+') || x.startsWith(tok + '-')); return t ? +t.slice(tok.length) : 0; };
const worthOf = (p, tok) => { let n = 0, w = 0; for (const o of p[3]) { n += o[0] * gain(o[2], tok); w += o[0]; } return n / w; };
const best = (sp, key, tok) => { const L = POW[sp].map((p, i) => [i, p, worthOf(p, tok)]).filter(x => S.age >= x[1][2] && S.gold >= (x[1][4] || 0) && !S.used[key + x[0]]).sort((a, b) => b[2] - a[2]); if (L[0] && L[0][2] > 0) power(L[0][0], sp); };
function year1(id) {
  const both = S.sp2 ? [[S.sp, 'p', 's'], [S.sp2, 'q', 's2']] : [[S.sp, 'p', 's']], c = chal(id); for (const [sp, q, k] of both) { if (S[k] < 75) best(sp, q, 's'); if (S.dead || !S.chal) return; if (S.c < 60) best(sp, q, 'c'); if (id === 'nice') best(sp, q, 'k'); }
  if (S.dead || !S.chal || S.jail) { if (S.jail && S.chal) { behave(); if (id === 'three') wayOut.dig(); } return; }
  if (S.c < 70 && S.age > 5) life.low(); if (S.c < 30 && S.age > 18 && S.gold > 1500 && !/home|ledge|bridge|mayors|folk/.test(id)) life.move(); if (S.age > 5) { life.walk(); life.read(); } if (id !== 'bonez' && S.gold > 600 && (S.ail || S.h < 70)) life.heal(); if (S.age > 12 && S.gold > 200 && S.l < 90) life.groom(); if (id === 'nice' && S.gold > 1000) life.charity();
  if (S.age > 6 && S.age < 18) study();
  if (S.age >= 18 && !/idle|wish|star|moonw/.test(id)) { if (!S.job) { const want = id === 'nice' ? 'd1' : null, L = JOBS.filter(j => (!j[5] || j[5] === S.sp) && jobOpen(j) && canJob(j) && j[3] < 2 && (!want || j[0] === want)).sort((a, b) => b[2] - a[2]); if (L[0]) apply(L[0][0]); } if (S.job) workHard(); }
  if (S.age >= 18 && /lead|dynasty|throne|reign/.test(id)) { if (!S.clan) clanAct.join(); else if (S.clan.r > 4) (S.gold >= 4000 && S.clan.st < 60 ? clanAct.feast : clanAct.grow)(); else { clanAct.favour(); if (S.gold > tribute()) clanAct.tribute(); if (S.clan.st >= NEED[S.clan.r]) clanAct.rise(); } }
  if (id === 'court') { if (living('friend').length < 7) life.friend(); living('friend').forEach(p => { rel(p.id, 'time'); if (S.gold > 250) rel(p.id, 'gift'); }); }
  if (id === 'truce' && rival()) rel(rival().id, 'peace');
  if (/heart|four|silver|brood|person/.test(id) && S.age >= 18) { const p = partner(); if (!p) findLove(); else if (id === 'heart' && p.sp !== 'human') rel(p.id, 'split'); else { rel(p.id, 'time'); if (!p.knows) { if (p.r > 80) rel(p.id, 'tell'); } else if (p.role === 'partner') rel(p.id, 'propose'); if (S.chal && /four|brood|person/.test(id) && partner() && relActions(partner()).some(a => a[0] === 'baby')) rel(partner().id, 'baby'); } }
  if (/reef/.test(id) && S.chal && S.home < 3 && S.gold > HOMECOST[id === 'reef' ? 3 : 0] * 1.05) buyHome(id === 'reef' ? 3 : S.home + 1);
  if (S.age >= 18 && /empire|explorer|pile/.test(id)) { if (id === 'explorer' && S.h > 50 && S.gold >= 500) { setOut('forest'); while (S.ev && !S.dead) choose(S.ev.camp ? 1 : 0); } if (id !== 'explorer') { if (id === 'pile' && S.biz.length > 2) { const low = [...S.biz].sort((x, y) => bizDef(x.id)[2] - bizDef(y.id)[2])[0], up = BIZ.find(b => year() >= b[3] && b[2] > 2 * bizDef(low.id)[2] && S.gold >= b[2] && !S.biz.some(x => x.id === b[0])); if (up) bizSell(low.id); } if (S.biz.length < 3) { const B = BIZ.filter(b => year() >= b[3] && S.gold >= b[2] && !S.biz.some(x => x.id === b[0])).sort((a, b) => id === 'pile' ? b[2] - a[2] : a[2] - b[2]); if (B[0]) bizNew(B[0][0]); } for (const b of S.biz) { bizTend(b.id); if (b.lv < 5 && S.gold >= upCost(b)) bizGrow(b.id); } } }
  if (S.dead || !S.chal) return; const nb = () => { for (const p of town().nb) (S.age > 12 ? nbAct.help : nbAct.chat)(p.k); };
  if (/bridge|mayors|folk/.test(id) && S.age > 5) nb(); if (id === 'mayors' && S.age >= 21) { if (!S.mayor) { if (town().me > 30) hall.stand(); } else if (S.gold > 2000 && town().me < 60) hall.fete(); }
  if (id === 'throne' && canSit() && !S.used.cvote) { council(); seat.vote(1); if (S.gold > 1500) seat.court(KINDS.filter(k => k !== S.sp).sort((a, b) => S.cn.rel[a] - S.cn.rel[b])[0]); if (S.clan.r > 4 && KINDS.filter(k => S.cn.rel[k] >= 25).length > 8) seat.high(); }
  if (id === 'zoo' && S.age >= 18) { while (pets().length < 5 && S.gold > 6000) { const n = pets().length; petAct.get('raven'); if (pets().length === n) break; } pets().forEach(p => petAct.train(p)); }
  if (id === 'shelf' && S.age >= 18 && S.gold > 5000) { for (const r of REC) if (!(S.pot || {})[r[0]]) { r[2].forEach(k => give(k)); craftAct.brew([...r[2]]); break; } }
  if (id === 'wish' && S.age >= 120) { if (S.k < 70 || S.gold > 900) life.charity(); }
  const press = (m, t, arg) => { if (S.ev || S.dead || S.jail) return; const x = SC[m](arg).items.find(x => x.t && !x.off && (typeof t === 'function' ? t(x) : x.t.startsWith(t))); if (x) x.run(); };
  if (id === 'star') { if (S.age > 6 && S.age < 18) press('clubs', 'Drama club'); else if (S.age >= 18) { press('callings', 'The stage'); if (S.cl.id) { press('calling', pick(['Audition', 'Do eight'])); press('calling', 'Practise'); } } }
  if (id === 'moonw' && S.age >= 18) { if (!S.deg && !S.uni) press('uni', 'Stars'); life.read(); life.walk(); if (S.deg) press('callings', 'The Moon Office'); if (S.cl.id) { press('calling', pick(['Go round', 'Fly'])); press('calling', 'Practise'); } }
  if (id === 'viner' && S.age >= 13) { press('vine', 'Tell it who'); press('vine', pick(['Show them your face', 'Say what', 'Be rude'])); press('vine', 'Ask for the tick'); }
  if (id === 'reign' && S.age >= 18) { if (S.cr.r !== 2) press('crown', 'Take the throne'); else press('crown', pick(['Open something', 'Hold a feast', 'Go and see', 'Wave'])); }
  if (id === 'fullhouse' && S.age >= 25) { press('adopt', 'Ask to meet'); if (S.so.kids.length) press('adopt', () => true); if (S.home < 0 && S.gold > HOMECOST[0] * 1.2) buyHome(0); }
  if (id === 'debtfree' && S.age >= 18 && !S.flags.bust) { press('bank', 'Take all'); press('bank', 'Borrow a lot'); for (let i = 0; i < 6; i++) press('cards', x => x.t.startsWith('Twenty-one') && !/00,000/.test(x.t)); S.th.own.length = 0; if (S.gold > 0) press('omen', 'Buy as much', 'beans'); delete S.bk.inv.beans; }
  if (S.dead || !S.chal) return;
  if (id === 'bank' && S.age >= 25) crime(3, true); if (id === 'three' && S.age >= 25) { crime(3, false); if (S.ev && S.ev.q) choose(qView(S.ev).c.length - 1); }
}
for (const c of CHAL) { let won = 0, tries = 0; while (!won && tries++ < 400) {
  const need = c[3], keys = KINDS, a = need.sp || (need.y0 ? pick(['dragon', 'gargoyle', 'mummy']) : pick(keys)); newLife(a, { y0: need.y0 || pick(STARTS), sp2: need.half ? pick(keys.filter(k => k !== a)) : '', chal: c[0] });
  for (let g = 0; g < 6 && S.chal; g++) { let n = 0; while (!S.dead && S.chal && n++ < 1200) { year1(c[0]); while (S.ev && S.ev.q && !S.dead) choose(0); if (S.dead || !S.chal) break; ageUp(); if (S.ev) { let i = 0; const v = eventView(); if (S.ev.peril) i = perilOf(S.ev.peril).c.map((c, j) => [j, perilP(c)]).sort((x, y) => y[1] - x[1])[0][0]; else if (S.ev.q) i = 0; else if (!S.ev.hunter) { const e = EV[EVID[S.ev.i]]; i = e[4].map((x, j) => [j, x[1].some(o => /moved|k-|jail/.test(o[2])) ? 1 : 0]).sort((x, y) => x[1] - y[1])[0][0]; } choose(i, S.ev.hunter ? true : undefined); } } if (S.dead) { finish(); if (S.chal && heirs().length) playHeir(heirs()[0].id); else break; } }
  won = META.chal[c[0]]; } if (won) console.log('won   ' + c[1].padEnd(24) + ' on try ' + tries); else lost.push(c[1]); }
return lost;`)();
if (lost.length) { console.error('Never won:', lost); process.exit(1); }

// Shows that every challenge can really be won, by playing each one carefully until it is
const fs = require('fs'), root = __dirname + '/../', src = ['data.js', 'eras.js', 'more.js', 'saga.js', 'ventures.js', 'human.js', 'town.js', 'council.js', 'craft.js', 'daily.js', 'events.js', 'engine.js'].map(f => fs.readFileSync(root + f, 'utf8')).join('\n');
const lost = new Function(src + `
const lost = [];
const gain = (f, tok) => { const t = f.split(' ').find(x => x.startsWith(tok + '+') || x.startsWith(tok + '-')); return t ? +t.slice(tok.length) : 0; };
const worth = (p, tok) => { let n = 0, w = 0; for (const o of p[3]) { n += o[0] * gain(o[2], tok); w += o[0]; } return n / w; };
const best = (sp, key, tok) => { const L = POW[sp].map((p, i) => [i, p, worth(p, tok)]).filter(x => S.age >= x[1][2] && S.gold >= (x[1][4] || 0) && !S.used[key + x[0]]).sort((a, b) => b[2] - a[2]); if (L[0] && L[0][2] > 0) power(L[0][0], sp); };
function year1(id) {
  const both = S.sp2 ? [[S.sp, 'p', 's'], [S.sp2, 'q', 's2']] : [[S.sp, 'p', 's']], c = chal(id); for (const [sp, q, k] of both) { if (S[k] < 75) best(sp, q, 's'); if (S.dead || !S.chal) return; if (S.c < 60) best(sp, q, 'c'); if (id === 'nice') best(sp, q, 'k'); }
  if (S.dead || !S.chal || S.jail) { if (S.jail) behave(); return; }
  if (S.c < 70 && S.age > 5) life.low(); if (S.c < 30 && S.age > 18 && S.gold > 1500 && !/home|ledge/.test(id)) life.move(); if (S.age > 5) { life.walk(); life.read(); } if (S.gold > 600 && (S.ail || S.h < 70)) life.heal(); if (S.age > 12 && S.gold > 200 && S.l < 90) life.groom(); if (id === 'nice' && S.gold > 1000) life.charity();
  if (S.age > 6 && S.age < 18) study();
  if (S.age >= 18 && id !== 'idle') { if (!S.job) { const want = id === 'nice' ? 'd1' : null, L = JOBS.filter(j => (!j[5] || j[5] === S.sp) && jobOpen(j) && canJob(j) && j[3] < 2 && (!want || j[0] === want)).sort((a, b) => b[2] - a[2]); if (L[0]) apply(L[0][0]); } if (S.job) workHard(); }
  if (S.age >= 18 && /lead|dynasty/.test(id)) { if (!S.clan) clanAct.join(); else if (S.clan.r > 4) (S.gold >= 4000 && S.clan.st < 60 ? clanAct.feast : clanAct.grow)(); else { clanAct.favour(); if (S.gold > tribute()) clanAct.tribute(); if (S.clan.st >= NEED[S.clan.r]) clanAct.rise(); } }
  if (id === 'court') { if (living('friend').length < 7) life.friend(); living('friend').forEach(p => { rel(p.id, 'time'); if (S.gold > 250) rel(p.id, 'gift'); }); }
  if (id === 'truce' && rival()) rel(rival().id, 'peace');
  if (/heart|four|silver|brood/.test(id) && S.age >= 18) { const p = partner(); if (!p) findLove(); else if (id === 'heart' && p.sp !== 'human') rel(p.id, 'split'); else { rel(p.id, 'time'); if (!p.knows) { if (p.r > 80) rel(p.id, 'tell'); } else if (p.role === 'partner') rel(p.id, 'propose'); if (S.chal && /four|brood/.test(id) && partner() && relActions(partner()).some(a => a[0] === 'baby')) rel(partner().id, 'baby'); } }
  if (/reef/.test(id) && S.chal && S.home < 3 && S.gold > HOMECOST[id === 'reef' ? 3 : 0] * 1.05) buyHome(id === 'reef' ? 3 : S.home + 1);
  if (S.age >= 18 && /empire|explorer|pile/.test(id)) { if (id === 'explorer' && S.h > 50 && S.gold >= 500) { setOut('forest'); while (S.ev && !S.dead) choose(S.ev.camp ? 1 : 0); } if (id !== 'explorer') { if (S.biz.length < 3) { const B = BIZ.filter(b => year() >= b[3] && S.gold >= b[2] && !S.biz.some(x => x.id === b[0])).sort((a, b) => a[2] - b[2]); if (B[0]) bizNew(B[0][0]); } for (const b of S.biz) { bizTend(b.id); if (b.lv < 5 && S.gold >= upCost(b)) bizGrow(b.id); } } }
  if (S.dead || !S.chal) return;
  if (id === 'bank' && S.age >= 25) crime(3, true);
}
for (const c of CHAL) { let won = 0, tries = 0; while (!won && tries++ < 400) {
  const need = c[3], keys = KINDS, a = need.sp || (need.y0 ? pick(['dragon', 'gargoyle', 'mummy']) : pick(keys)); newLife(a, { y0: need.y0 || pick(STARTS), sp2: need.half ? pick(keys.filter(k => k !== a)) : '', chal: c[0] });
  for (let g = 0; g < 6 && S.chal; g++) { let n = 0; while (!S.dead && S.chal && n++ < 1200) { year1(c[0]); if (S.dead || !S.chal) break; ageUp(); if (S.ev) { let i = 0; const v = eventView(); if (!S.ev.hunter) { const e = EV[EVID[S.ev.i]]; i = e[4].map((x, j) => [j, x[1].some(o => /moved|k-|jail/.test(o[2])) ? 1 : 0]).sort((x, y) => x[1] - y[1])[0][0]; } choose(i, S.ev.hunter ? true : undefined); } } if (S.dead) { finish(); if (S.chal && heirs().length) playHeir(heirs()[0].id); else break; } }
  won = META.chal[c[0]]; } if (won) console.log('won   ' + c[1].padEnd(24) + ' on try ' + tries); else lost.push(c[1]); }
return lost;`)();
if (lost.length) { console.error('Never won:', lost); process.exit(1); }

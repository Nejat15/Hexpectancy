// Rules. No page code in here, so it can be tested on its own.
let S = null;                                   // the current life, plain JSON
let META = { graves: [], ach: {}, done: {}, lines: {}, chal: {}, relics: {}, rec: {}, daily: {}, park: null };   // kept between lives
const rnd = n => Math.floor(Math.random() * n), pick = a => a[rnd(a.length)], between = (a, b) => a + rnd(b - a + 1);
const chance = p => Math.random() < p, clamp = v => Math.max(0, Math.min(100, Math.round(v)));
const gold = n => money(n);
const cap = t => t[0].toUpperCase() + t.slice(1);
const year = () => S.y0 + S.age + (S.af ? S.af.y : 0), era = () => S ? eraOf(year()) : 3;
const tx = t => String(t == null ? '' : t).replace(/\{town\}/g, () => S ? S.town : 'town').replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (m, now, then) => era() >= 3 ? now : then).replace(/\b(\d[\d,]*) gold\b/g, (m, n) => S && era() >= 3 ? money(+n.replace(/,/g, '')) : m).replace(/\b([Vv])icar\b/g, (m, v) => { const c = S ? landHere().clergy : 'vicar'; return v === 'V' ? cap(c) : c; }).replace(/\bchurch hall\b/g, () => S && landHere().clergy === 'caretaker' ? 'community hall' : 'church hall').replace(/\bchurch\b/g, () => S && landHere().clergy === 'caretaker' ? 'old hall' : 'church');   // {bus|cart}, 600 gold in the money of the country, and somebody to look after the big old building
const spanOf = sp => sp === 'human' ? 82 : SP[sp].span;
const spName = sp => sp === 'human' ? 'Human' : SP[sp].n;
const spanP = p => p.sp2 ? Math.round((spanOf(p.sp) + spanOf(p.sp2)) / 2) : spanOf(p.sp), spanS = () => spanP(S);
const kindOf = p => p.sp2 ? `half ${spName(p.sp).toLowerCase()}, half ${spName(p.sp2).toLowerCase()}` : spName(p.sp).toLowerCase();
const STAGES = ['Baby', 'Child', 'Teen', 'Adult', 'Elder'];
function stageOf(age, sp, sp2) { return age < 5 ? 0 : age < 13 ? 1 : age < 18 ? 2 : age < spanP({ sp, sp2 }) * .72 ? 3 : 4; }

function award(id) { if (!META.ach[id]) { META.ach[id] = 1; if (S) S.fresh.push(ACH.find(a => a[0] === id)[1]); } }
function log(t, c) {
  t = tx(t);
  const g = S.log[S.log.length - 1];
  if (!g || g.a !== nowAge()) S.log.push({ a: nowAge(), l: [[t, c || '']] }); else g.l.push([t, c || '']);
  if (S.log.length > 260) S.log.splice(1, 1);
}
function rolled(outs) { let t = 0; outs.forEach(o => t += o[0]); let r = Math.random() * t; for (const o of outs) if ((r -= o[0]) < 0) return o; return outs[0]; }

const nameFor = role => { const pr = /mother|inlaw/.test(role) ? 'she' : /father/.test(role) ? 'he' : role === 'partner' && S && S.like || (chance(.03) ? 'they' : pick(['she', 'he'])); return [firstName(pr, /mother|father|parent|sibling|child|cousin/.test(role) ? landHere() : abroad1()), pr]; };
function person(role, sp, age, r) {
  let [n, pr] = nameFor(role); for (let i = 0; i < 5 && S && (S.n === n || S.ppl.some(p => p.n === n && p.role !== 'pet')); i++) [n, pr] = nameFor(role); return { id: S.nid++, n, pr, ln: lastName(pr), role, sp, a: age, r: r == null ? between(45, 80) : r, alive: true, knows: sp !== 'human' || !!S && S.sp === 'human' };
}
const living = (...roles) => S.ppl.filter(p => p.alive && roles.includes(p.role));
const partner = () => living('partner', 'spouse')[0];

function newLife(sp, o = {}) {
  const ct = Object.hasOwn(COUNTRY, o.ct || '') ? o.ct : someLand(sp), C = COUNTRY[ct], pr = o.pr || (chance(.06) ? 'they' : pick(['she', 'he']));
  S = {
    v: 2, sp, sp2: o.sp2 && o.sp2 !== sp && o.sp2 !== 'human' && sp !== 'human' ? o.sp2 : '', y0: o.y0 || someYear(), s2: between(65, 90), st: {}, clan: null, hl: [], o: {}, biz: [], off: 0, tw: {}, bag: {}, pot: {}, cn: null, mayor: null, pen: null, af: null, chal: o.chal || null, line: o.line || 'l' + Date.now().toString(36) + rnd(1e6).toString(36), n: o.n || firstName(pr, C), ln: o.ln ? lnFor(o.ln, pr) : lastName(pr, C), pr, ct, town: C.c.includes(o.town) ? o.town : someCity(ct),
    age: 0, h: between(70, 100), m: between(60, 95), w: between(20, 90), l: between(20, 90), s: between(65, 90), c: between(75, 95), k: 0, gold: 0,
    ppl: [], log: [], used: {}, seen: {}, flags: {}, items: [], job: null, deg: 0, uni: 0, grade: between(45, 75), home: -1, jail: 0, ail: null, ev: null, dead: null, fresh: [], nid: 1, look: Number.isFinite(o.look) ? o.look : rnd(1e6), gen: o.gen || 1
  };
  modInit();
  for (const d of DEST) if (setDone(d)) { const [k, v] = d.perk; if (k === 'gold') S.gold += v; else if (k === 'k') S.k += v; else S[k] = clamp(S[k] + v); }   // full sets in the cabinet
  const A = Math.round(spanOf(sp) * .18) + 12, other = S.sp2 || sp;
  if (!o.heir) {
    for (const i in META.lines) if (!META.lines[i].m.length) delete META.lines[i];
    ['mother', 'father'].forEach(r => { const q = r === 'father' ? other : sp, p = person(r, q, Math.min(between(Math.max(20, A - 6), A + 10), Math.round(spanOf(q) * .5))); p.ln = S.ln; S.ppl.push(p); });
    if (chance(.45)) { const p = person('sibling', sp, between(1, 9)); p.ln = S.ln; p.sp2 = S.sp2; S.ppl.push(p); }
    log(pick(SP[sp].born));
    const [a, b] = S.ppl;
    log(`Your name is ${S.n} ${S.ln}. Your parents are ${a.n} and ${b.n}, ${S.sp2 ? `${art(spName(sp))} and ${art(spName(S.sp2))}` : 'both ' + plural(sp)}, living quietly in ${S.town}, in ${inThe(S.ct)}.${isHuman() ? '' : ' Next door think that you’re a perfectly ordinary family. Keep it that way.'}`);
    log(`The year is ${S.y0}. ${ERAS[era()][2]}`);
    if (o.weave && !o.chal) weave(o.weave); else if (!o.daily && !o.chal && !META.intro && chance(.025)) crownOn(1);   // somebody has to be
  }
  return S;
}
const plural = sp => ({ werewolf: 'werewolves', witch: 'witches', fae: 'faeries', mer: 'merfolk', human: 'humans', mummy: 'mummies', djinn: 'djinn' })[sp] || SP[sp].n.toLowerCase() + 's';

function fx(str, ctx) {
  if (!str) return;
  if (ctx && ctx.alt) str = str.replace(/(^| )s([+-])/g, '$1s2$2').replace('special:', 'special2:');
  for (const tok of str.split(' ')) {
    const m = tok.match(/^([a-z$]+2?)([+-]\d+)$/);
    if (m) {
      const k = m[1], v = +m[2];
      if (FX[k]) FX[k](v);
      else if (k === '$') S.gold = Math.max(0, S.gold + v);
      else if (k === 'k') S.k = Math.max(-100, Math.min(100, S.k + v));
      else if (k === 'p') living('mother', 'father').forEach(p => p.r = clamp(p.r + v));
      else if (k === 'f') { const f = ctx && ctx.f && S.ppl.find(p => p.id === ctx.f); (f ? [f] : living('friend')).forEach(p => p.r = clamp(p.r + v)); }
      else if (k === 'clan') { if (S.clan) S.clan.st = clamp(S.clan.st + v); }
      else if (k === 'me') standWith(v);
      else if (k === 'fav' || k === 'pc') { if (S.af) S.af[k] = clamp(S.af[k] + v); }
      else if (k === 'rs' || k === 'wd') { if (S.pen) S.pen[k] = clamp(S.pen[k] + v); }
      else if (k === 'nb') { const p = ctx && ctx.nb && nbOf(ctx.nb); if (p) p.r = clamp(p.r + v); }
      else if (k === 'pet') { const p = ctx && ctx.pet && S.ppl.find(p => p.id === ctx.pet); if (p) { p.r = clamp(p.r + v); p.tr = Math.min(100, (p.tr || 0) + Math.max(0, Math.round(v / 2))); } }
      else if (k === 'kid') { const p = ctx && ctx.kid && S.ppl.find(p => p.id === ctx.kid); if (p) p.r = clamp(p.r + v); }
      else if (k === 'riv') { const p = living('rival')[0]; if (p) p.r = clamp(p.r + v); }
      else if (k === 'v') { const p = partner(); if (p) p.r = clamp(p.r + v); }
      else { S[k] = clamp(S[k] + (k === 'm' && v > 0 && S.m > 65 ? v * .5 : v)); if (k === 'h' && S.age < 13) S.h = Math.max(12, S.h); if (k === 'c' && v <= -8 && chance(.2)) slip(); }
      continue;
    }
    const [k, v] = tok.split(':');
    if (k === 'friend') addFriend(); else if (k === 'give') give(v);
    else if (k === 'special') S.s = +v; else if (k === 'special2') S.s2 = +v;
    else if (k === 'cover') S.c = +v;
    else if (k === 'flag') S.flags[v] = S.age || 1;
    else if (k === 'jail') gaol(+v);
    else if (k === 'fired' && S.job) { log(`You lost your job as ${title()}.`, 'bad'); S.job = null; }
    else if (k === 'moved') { S.town = newTown(); S.st.moves = (S.st.moves || 0) + 1; S.c = clamp(S.c + 25); log(`You moved to ${S.town} and started again.`); }
    else if (k === 'die') die(v.replace(/_/g, ' '));
  }
}
function addFriend() {
  if (living('friend').length > 7) return null;
  const sp = chance(.72) ? 'human' : pick(KINDS);
  const p = person('friend', sp, S.age < 18 ? Math.max(3, S.age + between(-1, 1)) : between(18, Math.round(spanOf(sp) * .6)), between(45, 70) + (line().rep >= 45 ? 8 : 0));
  S.ppl.push(p); log(`You made a friend: ${p.n}, ${art(spName(p.sp))}.`, 'good'); return p;
}
const art = w => (/^[aeiou]/i.test(w) ? 'an ' : 'a ') + (/^[A-Z][a-z]+$/.test(w) ? w.toLowerCase() : w);

const jobDef = id => JOBS.find(j => j[0] === id);
const title = () => S.job ? tx(jobDef(S.job.id)[1][S.job.lv]) : '';
const jobOpen = (j, y = year()) => !j[6] || y >= j[6][0] && y <= (j[6][1] || 9999);
const pay = () => S.job ? Math.round(landPay() * (KIND[kindTown()][3].includes(S.job.id) ? 1.25 : 1) * jobDef(S.job.id)[2] * [1, 1.6, 2.6, 4.5][S.job.lv] * (1 + S.job.raise)) : 0;

function die(why) { if (S.dead) return; S.dead = { why, ribbon: '' }; S.ev = null; }
function finish() { // called once per death
  if (S.dead.done) return; S.dead.done = 1; META.lives = (META.lives || 0) + 1; if (!S.daily) META.intro = 0;
  const kids = S.ppl.filter(p => p.role === 'child').length, ladder = S.job && S.job.lv === 3;
  if (S.k >= 60) award('saint'); if (S.k <= -50) award('wicked');
  if (isHuman() && !S.st.turned) award('plain');
  META.done[S.sp] = 1; if (S.sp2) { META.done[S.sp2] = 1; award('mix'); } if (KINDS.slice(0, 12).every(k => META.done[k])) award('all'); if (KINDS.every(k => META.done[k])) award('kin');
  const rib = RIB.find(r => r[1]()); modRun('end');
  S.dead.ribbon = rib ? rib[0] : S.clan && S.clan.r > 4 ? 'Clan leader' : S.flags.heist ? 'Master thief' : S.k >= 60 ? 'Suspiciously kind' : S.k <= -50 ? 'Thoroughly rotten' : S.gold >= 1e6 ? 'Hoarder' : ladder || S.flags.top ? 'Top of the ladder' : kids >= 4 ? 'Big family'
    : S.flags.gaol ? 'Repeat offender' : S.age >= spanS() ? 'Outlasted everyone' : S.age < 30 ? 'Brief but vivid' : S.m >= 75 ? 'Content' : S.c < 25 ? 'Badly kept secret' : 'Quietly odd';
  log(`${S.n} ${S.ln} ${S.dead.why}, aged ${S.age}.`, 'end');
  META.graves.unshift({ n: S.n + ' ' + S.ln, sp: S.sp, sp2: S.sp2 || '', o: S.o || {}, y: S.y0, a: S.age, why: S.dead.why, r: S.dead.ribbon, g: Math.round(S.gold), look: S.look });
  META.graves.length = Math.min(META.graves.length, 40); enterLine(); if (S.daily) endDaily();
}

function heirs() { if (S.daily) return []; const L = r => S.ppl.filter(p => p.role === r && p.alive && SP[p.sp]), c = L('child'); return c.length ? c : L('grandchild'); }   // children first
function playHeir(id) {
  const old = S, k = old.ppl.find(p => p.id === id), kids = heirs();
  const share = Math.round(willShare(old, id, kids));
  newLife(k.sp, { heir: 1, sp2: k.sp2, y0: old.y0 + old.age + (old.af ? old.af.y : 0) - k.a, chal: old.chal && chal(old.chal) && !Object.keys(chal(old.chal)[3]).length ? old.chal : null, line: old.line, n: k.n, pr: k.pr, ln: old.ln, ct: old.ct, town: old.town, gen: old.gen + 1 });
  S.age = k.a; S.gold = share; S.look = k.id * 7919 + old.look; S.home = k.a >= 18 && k.sp === old.sp ? old.home : -1;
  const grand = k.role === 'grandchild' ? 'grand' : '', role = grand + (old.pr === 'he' ? 'father' : old.pr === 'she' ? 'mother' : 'parent');
  S.ppl.push({ id: S.nid++, n: old.n, ln: old.ln, role, sp: old.sp, sp2: old.sp2, a: old.age, r: k.r, alive: false, knows: true });
  const sp = old.ppl.find(p => p.role === 'spouse' && p.alive);
  if (sp) S.ppl.push({ ...sp, id: S.nid++, role: grand + 'parent', r: between(55, 85) });
  kids.filter(p => p.id !== id).forEach(p => S.ppl.push({ ...p, id: S.nid++, role: grand ? 'cousin' : 'sibling', r: between(40, 80) }));
  for (const t in k.tw || {}) if (['w', 'h', 's', 'l'].includes(t)) S[t] = clamp(S[t] + k.tw[t]);
  S.tw = old.tw || {}; S.bag = old.bag || {}; S.pot = old.pot || {};
  S.biz = (old.biz || []).map(b => ({ ...b, rep: clamp(b.rep - 8) }));
  log(`You are ${S.n} ${S.ln}, ${grand ? 'grandchild' : 'child'} of ${old.n}. ${old.bk && old.bk.will === 'good' ? `${old.n} left nearly everything to a home for tired donkeys. The town is very proud. ` : old.bk && old.bk.will === 'mine' ? `${old.n} took it all along. There was a very heavy box. ` : ''}You inherited ${gold(share)}${S.home >= 0 ? `, the ${SP[S.sp].homes[S.home].toLowerCase()}` : ''} and a lot of unanswered post.`);
  inherit(old); if (old.af && old.af.gift) { const g = old.af.gift * 5000; S.gold += g; S.m = clamp(S.m + 8); log(`You found a tin behind a loose board, with ${gold(g)} in it, and a note. The note says “I knew that you’d look here”.`, 'good'); } award('heir'); if (S.gen >= 4) award('line'); checkChal();
}

// ---- the yearly turn
const TAKEHOME = .19;   // how much of a year's pay is left at the end of it
function ageUp(quiet) {
  if (S.dead || S.ev) return S.af && afterYear();
  const D = SP[S.sp], D2 = SP[S.sp2]; S.age++; S.used = {}; S.fresh = [];
  const st = stageNow(), old = stageOf(body() - 1, S.sp, S.sp2);
  S.log.push({ a: S.age, l: [] });
  if (era() !== eraOf(year() - 1)) { const E = ERAS[era()]; S.st.eras = (S.st.eras || 0) + 1; log(`${E[1]} has begun. ${E[2]}`, 'end'); if (S.st.eras >= 2) award('eras'); }
  if (NEWS[year()] && S.age > 3) log(NEWS[year()]);
  if (S.age === 6) log(isHuman() ? `You started school in ${S.town}. Two of the other children have tails. Nobody has said anything, so nor have you.` : `You started school in ${S.town}, among humans. Rule one: blend in.`);
  if (S.age === 18) { log(D.adult); log(S.grade >= 75 ? 'You left school with excellent marks.' : S.grade >= 45 ? 'You left school with respectable marks.' : 'You left school with a certificate for attendance.'); }
  if (st === 4 && old === 3 && S.age > 25) log('You are officially an elder. People have started asking you about the old days.');

  // body and secrets
  const drain = d => (quiet ? d * .25 : d * (.7 + Math.random() * .6)) * (S.sp2 ? .75 : 1);
  if (S.age >= 9) { S.s = clamp(S.s - drain(D.drain)); if (D2) S.s2 = clamp(S.s2 - drain(D2.drain)); }
  S.c = clamp(S.c + (S.items.includes('cloak') ? 3 : 0) + (S.age < 18 ? 1 : 0) - (S.age > 25 && spanS() > 150 ? .9 : S.age > 17 ? .6 : 0) * (quiet ? .7 : 1) - (S.job ? jobDef(S.job.id)[3] * .8 : 0));
  if (S.age > 30 && S.c < 35 && chance(.4)) log(spanS() > 150 ? 'People have noticed something about you. Tidy up, get new papers, or move.' : isHuman() ? 'Things in the dark have started to talk about you. Consider moving town.' : 'People have started to talk about you. Tidy up, or move.', 'bad');
  S.m = clamp(S.m + (50 + Math.max(0, S.home) * 4 - S.m) * .15); if (S.m < 14 && S.age > 12) { S.h = clamp(S.h - 3); if (chance(.5)) log('It has been a grey sort of year. Something nice would do you good.', 'bad'); }
  const old01 = body() / spanS();
  if (old01 > .7) { if (chance(quiet ? .5 : .6)) S.h = clamp(S.h - 1); if (chance(.12)) S.l = clamp(S.l - 1); } else if (S.h < 80) S.h = clamp(S.h + 2);
  if (S.ail) {
    S.h = clamp(S.h - (S.age < 13 ? 1 : 6)); S.m = clamp(S.m - 4); S.ail.y++;
    if (S.ail.y > 1 && chance(.35)) { log(`Your ${S.ail.n} cleared up on its own.`, 'good'); S.ail = null; } else log(`You are still suffering from ${S.ail.n}.`, 'bad');
  } else if (S.age > 3 && chance(quiet ? .02 : .06)) { S.ail = { n: pick(D2 && chance(.5) ? D2.ails : D.ails), y: 0 }; log(`You have come down with ${S.ail.n}. A healer could help.`, 'bad'); }

  // school, work, money
  if (S.age > 6 && S.age < 18) { S.grade = clamp(S.grade + (S.w - S.grade) * .12 + between(-4, 3)); if (chance(.5)) S.w = clamp(S.w + 1); }
  if (S.uni) { S.gold = Math.max(0, S.gold - 1500); S.w = clamp(S.w + 3); if (--S.uni === 0) { S.deg = 1; log('You graduated. The hat was square, which felt wrong.', 'good'); } }
  if (S.job && !S.jail) {
    const j = jobDef(S.job.id); S.job.y++; if (!jobOpen(j)) { log(`Nobody needs ${art(title().toLowerCase())} any more. Times change, and yours just did.`, 'bad'); S.job = null; S.m = clamp(S.m - 6); }
  }
  if (S.job && !S.jail) { S.gold += pay() * TAKEHOME;
    S.job.p = clamp(S.job.p + between(-7, 5) + (S.w - 50) / 20 + (S.m - 50) / 25);
    if (S.job.p < 12 && chance(.5)) { log(`You were let go as ${title()}. They kept your mug.`, 'bad'); S.job = null; S.m = clamp(S.m - 12); }
    else if (S.job.lv < 3 && S.job.p > 62 && S.job.y >= 3 + S.job.lv * 2 && chance(.4)) { S.job.lv++; S.job.y = 0; S.job.p = 50; log(`You were promoted to ${title()}, on ${gold(pay())} a year.`, 'good'); S.m = clamp(S.m + 10); if (S.job.lv === 3) { award('top'); S.flags.top = 1; } }
  } else if (S.age >= 22 && !S.jail && S.home < 0) S.gold = Math.max(0, S.gold - 400);
  if (S.home >= 0) { S.gold -= HOMECOST[S.home] * .012; if (S.gold < 0) { S.gold = 0; if (chance(.25) && S.home > 0) { S.home--; log(`You could not keep up with the bills and moved down to ${art(SP[S.sp].homes[S.home].toLowerCase())}.`, 'bad'); } } }
  if (S.gold > 40000) S.gold -= (S.gold - 40000) * ([S.sp, S.sp2].includes('dragon') ? .012 : .045); // the rich have overheads. Dragons know where every coin is
  if (S.jail) gaolYear();

  // people
  for (const p of S.ppl) {
    if (!p.alive) continue; p.a++;
    const x = p.a / (p.role === 'pet' ? petSpan(p) : spanP(p));
    if (p.role === 'pet' && x > .9 && [p.kind, p.kind2].includes('phoenix')) { p.a = 0; p.r = clamp(p.r + 10); log(`${p.n} caught fire, politely, and climbed out of the ashes as a chick. It wants feeding.`, 'good'); continue; }
    if (x > .8 && chance(Math.pow((x - .8) / .4, 2) * .5 + .01)) {
      p.alive = false; const close = p.r > 40 && !/ex|friend|estranged/.test(p.role) || !!p.best;
      if (p.role === 'rival') { log(`Your rival ${p.n} has died, aged ${p.a}. You had a speech ready. You find that you do not want to give it.`, 'bad'); S.m = clamp(S.m - 14); award('outlive'); continue; }
      log(`Your ${roleName(p)} ${p.n} died, aged ${p.a}.`, 'bad'); if (!quiet && !S.jail && !S.que.length && S.age >= 5 && (p.best || close && /spouse|partner|child|mother|father|parent|sibling/.test(p.role) && chance(.6))) later({ q: 'funeral', n: p.n, role: roleName(p) }); S.m = clamp(S.m - (close ? 16 : 6));
      if (/mother|father|parent/.test(p.role) && S.age >= 18 && chance(.6)) { const g = between(5, 60) * 200; S.gold += g; log(`${p.n} left you ${gold(g)}.`); }
      continue;
    }
    if (S.age > 12 && chance(.5)) p.r = clamp(p.r - (/child|spouse|pet/.test(p.role) ? 1 : 2));
    if (p.role === 'friend' && p.r < 8) { p.gone = 1; log(`You and ${p.n} drifted apart.`); }
    if (/partner|spouse/.test(p.role) && p.r < 12 && chance(.6)) { p.role = 'ex'; log(`${p.n} left you. ${p.knows ? 'It wasn’t the supernatural part.' : 'They said you were always hiding something.'}`, 'bad'); S.m = clamp(S.m - 18); }
  }
  S.ppl = S.ppl.filter(p => !p.gone);
  if (S.age < 12 && living('mother', 'father').length === 2 && S.ppl.filter(p => p.role === 'sibling').length < 3 && chance(.07)) { const p = person('sibling', S.sp, 0, 50); p.ln = S.ln; p.sp2 = S.sp2; S.ppl.push(p); log(`You have a new ${kinName('sibling', p.pr)}: ${p.n}.`); }

  rivalYear(quiet); clanYear(); bizYear(quiet); familyYear(); townYear(quiet); councilYear(); petYear(quiet); modRun('year', quiet); if (S.dead) return; if (S.clan && S.clan.r > 4) S.st.led = (S.st.led || 0) + 1; checkChal();

  if (S.age >= 100) award('old'); if (S.age >= 300) award('ancient'); if (S.gold >= 1e6) award('rich'); if (S.gold >= 1e7) award('rich2');

  // endings and crises
  const slow = S.items.includes('clock') ? .12 : 0, x = old01 - slow;
  if (x > .85 && chance(Math.pow((x - .85) / .4, 2) * .45)) return die('died of old age, in bed, mid-anecdote');
  for (const [d, k] of D2 ? [[D, 's'], [D2, 's2']] : [[D, 's']]) {
    if (S[k] <= 0) { const [t, e] = d.zero; if (e.startsWith('die') && (S.age < 18 || D2)) { S[k] = 45; log(S.age < 18 ? 'You almost faded away. Your parents talked about you all night until you came back.' : 'Your ghost half went out like a candle. The other half sat up all night, and lit it again.', 'bad'); if (S.age >= 18) fx('h-15 m-10'); } else { log(t, 'bad'); fx(e, { alt: k === 's2' }); } }
    else if (S[k] < 22 && S.age >= 9) log(`Your ${d.stat.toLowerCase()} is running dangerously low.`, 'bad');
    if (S.dead) return;
  }
  if (S.dead) return;
  if (S.h <= 0) return die(S.ail ? `succumbed to ${S.ail.n}` : 'came to an end after one scrape too many');
  if ((S.c <= 0 || S.age >= 16 && S.c < 22 && chance((24 - S.c) / 75)) && !S.jail) {
    if (S.age < 16) { const from = S.town; fx('moved'); S.st.moves--; S.c = 65; if (!line().ban.includes(from)) line().ban.push(from); S.ppl = S.ppl.filter(p => p.role !== 'friend'); log('People were talking, so your family packed up overnight. You left your friends behind.', 'bad'); S.m = clamp(S.m - 12); }
    else { S.st.hunters = (S.st.hunters || 0) + 1; S.ev = { hunter: 1, n: isHuman() ? firstName('') : (p => firstName(p) + ' ' + lastName(p))(pick(['she', 'he'])) }; return; }
  }
  if (S.que.length && !S.jail) { S.ev = S.que.shift(); return; }
  if (S.age >= 18 && !S.jail && chance(7 / spanS() * (quiet ? .7 : 1)) && (S.ev = drawPeril())) return;
  if (quiet) return;
  if (chance(S.jail ? .7 : .78)) S.ev = drawEvent(); if (!S.ev && !S.log[S.log.length - 1].l.length) log(pick(era() === 4 && chance(.5) ? PASS_FUTURE : PASS));
}
function skip() { // up to ten years, stopping if something needs you
  const start = S.age;
  for (let i = 0; i < 10 && !S.dead && !S.ev; i++) { ageUp(true); if (S.h < 22 || S.s < 12 || S.sp2 && S.s2 < 12 || S.c < 10) { if (i < 9) log('Something needed your attention, so you came back early.'); break; } }
  if (!S.dead && !S.ev && !S.log[S.log.length - 1].l.length) log(`${S.age - start} years went by.`);
  S.log = S.log.filter(g => g.l.length);
}

// saves remember events by a fingerprint of their text, so adding or moving events never mixes up a life in progress
const EVID = {}, evKey = t => { let h = 5381; for (let i = 0; i < t.length; i++) h = (h * 33 ^ t.charCodeAt(i)) >>> 0; return 'e' + h.toString(36); };
EV.forEach((e, i) => { EVID[evKey(e[3])] = i; });
const NEEDS = EV.map(e => { const t = JSON.stringify(e); return { f: t.includes('{friend}'), r: t.includes('{rival}'), v: t.includes('{love}') }; });
function mend() { // a save from an earlier version
  mendMeta(); if (!S) return; if (!S.y0) S.y0 = new Date().getFullYear() - S.age;    // from before there were years
  if (!Object.hasOwn(COUNTRY, S.ct || '')) {                             // from before the game was set on Earth
    S.ct = WASLAND[S.ld && S.ld.at] || 'GB'; S.ld = undefined; const to = t => WASTOWN[t] || t; S.tw = Object.fromEntries(Object.entries(S.tw || {}).map(([t, T]) => [to(t), T])); if (S.mayor) S.mayor = to(S.mayor); S.town = to(S.town); if (!COUNTRY[S.ct].c.includes(S.town)) { S.town = someCity(S.ct); S.mayor = null; }
    if (S.y0 && !S.dead && !S.af) log(`You have looked at a map, properly, for the first time. It turns out that this is ${S.town}, in ${inThe(S.ct)}.`);
  }
  if (!COUNTRY[S.ct].c.includes(S.town)) S.town = COUNTRY[S.ct].c[0];
  for (const p of S.ppl) if (!['she', 'he', 'they'].includes(p.pr)) p.pr = /mother|inlaw/.test(p.role) ? 'she' : /father/.test(p.role) ? 'he' : prOf(p.n);
  modInit(); if (S.ev && S.ev.q) { if (!goodQ(S.ev)) S.ev = null; }
  else if (S.ev && S.ev.peril) { if (!perilOf(S.ev.peril)) S.ev = null; }
  else if (S.ev && S.ev.trip) { if (!destOf(S.ev.trip) || !Array.isArray(S.ev.order)) S.ev = null; }
  else if (S.ev && !S.ev.hunter) { if (typeof S.ev.i === 'number') S.ev = EV[S.ev.i] ? { ...S.ev, i: evKey(EV[S.ev.i][3]) } : null; else if (!Object.hasOwn(EVID, S.ev.i)) S.ev = null; }
  S.items = S.items.filter(i => ITEMS.some(x => x[0] === i)); if (S.job && !jobDef(S.job.id)) S.job = null;
  for (const [k, v] of Object.entries({ sp2: '', s2: 75, st: {}, clan: null, hl: [], o: {}, chal: null, biz: [], off: 0, tw: {}, bag: {}, pot: {}, cn: null, mayor: null, pen: null, af: null })) if (S[k] === undefined || S[k] === null && v !== null) S[k] = v;
  if (S.cn) for (const k of KINDS) if (!Number.isFinite(S.cn.rel[k])) S.cn.rel[k] = between(-15, 25);     // clans that joined later
  if (!S.line) S.line = 'l' + Date.now().toString(36) + rnd(1e6).toString(36);
  for (const p of S.ppl) if (p.role === 'pet' && !BEAST[p.kind]) { p.kind = 'own'; p.tr = p.tr || 0; }
  if (!S.jail) S.pen = null; else pen(); if (S.job && !S.st.jobs) S.st.jobs = 1; if (S.chal && !chal(S.chal)) S.chal = null; if (S.sp2 && !SP[S.sp2]) S.sp2 = '';
}
function mendMeta() { for (const k of ['ach', 'done', 'lines', 'chal', 'relics', 'rec', 'daily', 'seen']) if (!META[k] || typeof META[k] !== 'object') META[k] = {}; if (!Array.isArray(META.graves)) META.graves = []; if (META.intro !== 1) META.intro = 0; if (!Number.isFinite(META.lives)) META.lives = META.graves.length; }
function drawEvent() {
  const fr = living('friend'), riv = rival(), Y = year(), love = partner(), kids = e => S.ppl.filter(p => p.alive && p.role === 'child' && p.a >= e[5].kid[0] && p.a <= e[5].kid[1]);
  const pool = [];
  EV.forEach((e, i) => {
    if (e[0] === '*' ? isHuman() : e[0] !== '+' && e[0] !== S.sp && e[0] !== S.sp2) return; if (S.age < e[1] || S.age > e[2]) return;
    const seen = S.seen[evKey(e[3])]; if (seen && (S.age < 18 || S.age - seen < 45)) return;
    if (NEEDS[i].f && !fr.length || NEEDS[i].r && !riv || NEEDS[i].v && !love || e[5] && e[5].kid && !kids(e).length) return; const X = e[5] || {}; if (!X.gaol !== !S.jail || X.after || X.has && !(HAS[X.has] && HAS[X.has]()) || X.from && Y < X.from || X.to && Y > X.to || X.clan != null && (!S.clan || S.clan.r < X.clan) || X.town && X.town !== kindTown() || X.pet && !pets().length || X.cn && !(S.cn && canSit()) || X.mayor && !S.mayor) return;
    const back = e[5] && e[5].if, since = back && S.age - S.flags[back]; if (back && (seen || !(since >= 8) || since > 50 && !e[5].ever)) return; // something you did long ago, once per life
    const w = back ? 6 : (e[0] === '*' || e[0] === '+' ? X.town || X.nb || X.pet || X.has || X.kid || X.mayor || X.cn ? 1.5 : 1 : 2.2) * (seen ? .2 : 1) * (META.lives - (META.seen || {})[evKey(e[3])] < 4 ? .15 : 1); for (let n = 0; n < w * 14; n++) pool.push(i);     // new ones first, and ones from your last few lives last
  });
  if (!pool.length) return null;
  const i = evKey(EV[pick(pool)][3]); S.seen[i] = S.age; (META.seen = META.seen || {})[i] = META.lives || 0; const mark = EV[EVID[i]][5]; if (mark && mark.if) delete S.flags[mark.if];
  let kid2 = null; const f = fr.length ? pick(fr) : null, kid = mark && mark.kid ? pick(kids(EV[EVID[i]])) : null;
  return { i, f: f && f.id, fn: f && f.n, rn: riv ? riv.n : '', ln: love ? love.n : '', kid: kid && kid.id, kn: kid ? kid.n : '', nb: mark && mark.nb, pet: mark && mark.pet && (kid2 = pick(pets())).id, pn: kid2 && kid2.n, ka: kid ? kid.a : '' };
}
const fill = (t, ev) => tx(t.replace(/\{friend\}/g, ev.fn || 'a friend').replace(/\{rival\}/g, ev.rn || 'your rival').replace(/\{love\}/g, ev.ln || 'your love').replace(/\{child\}/g, ev.kn || 'your child').replace(/\{age\}/g, ev.ka).replace(/\{pet\}/g, ev.pn || 'your pet').replace(/\{(baker|vicar|widow|landlord|constable)\}/g, (m, k) => nbOf(k === 'vicar' ? 'priest' : k).n).replace(/\{inlaw\}/g, (living('inlaw')[0] || { n: 'your mother-in-law' }).n).replace(/\{best\}/g, (S.ppl.find(p => p.alive && p.best) || { n: 'your best friend' }).n).replace(/\{ex\}/g, (living('ex')[0] || { n: 'your ex' }).n).replace(/\{nosy\}/g, S.hd.who ? S.hd.who.n : 'Somebody').replace(/\{small\}/g, (S.ppl.find(p => p.alive && p.ad) || { n: 'your youngest' }).n).replace(/\{town\}/g, S.town));
const fillIn = t => fill(t, { rn: (rival() || {}).n });
function eventView() {
  const ev = S.ev;
  if (ev.q) return qView(ev); if (ev.trip) return tripView(ev); if (ev.peril) return perilView(ev);
  if (ev.hunter) return { t: `${isHuman() ? `Something has noticed you noticing. ${ev.n}, ${FOES[ev.n.length % FOES.length]}, is standing in your kitchen.` : `Too many people have noticed you. ${ev.n}, ${HUNTERS[era()]}, has tracked you to ${S.town}, and is standing in your kitchen.`}`, c: hunterChoices().map(c => c[0]), danger: 1 };
  const e = EV[EVID[ev.i]]; return { t: fill(e[3], ev), c: e[4].map(c => fill(c[0], ev)) };
}
function hunterChoices() {
  const power = S.sp2 ? Math.max(S.s, S.s2) : S.s, p = .35 + S.h / 400 + power / 400, bribe = Math.max(2000, Math.round(S.gold * .3 / 100) * 100);
  const L = [['Fight', w => (w == null ? chance(p) : w) ? ['It was close, and the kitchen will never be the same. ' + (isHuman() ? 'It left by the wall.' : 'The hunter ran.'), 'h-18 cover:45 m+6', 1] : ['You were outmatched.', 'h-70 cover:40']],
    ['Leave everything and run', () => ['You left with one bag. New town, new name on the door.', 'fired moved cover:60 m-12', 1]],
    ['Talk', () => chance(.3 + S.w / 220 + S.k / 400) ? ['You talked until sunrise. ' + (isHuman() ? 'It had been lonely, more than anything.' : 'They had doubts already. They put the weapon down.'), 'cover:55 k+6 m+8', 1] : ['They had heard that speech before.', 'h-55 cover:40']]];
  if (S.gold >= bribe) L.push([`Pay them off (${gold(bribe)})`, () => ['Everyone has a price, and theirs came with a receipt.', `$-${bribe} cover:50`, 1]]);
  return L;
}
function choose(ci, won) { // won: how a mini-game went, or nothing for a roll of the dice
  const ev = S.ev; S.ev = null; S.fresh = []; const before = snap(); let text;
  if (won) award('skill');
  if (ev.q) text = qChoose(ev, ci);
  else if (ev.peril) text = perilChoose(ev, ci);
  else if (ev.trip) { text = tripChoose(ev, ci); if (text) log(text); if (S.h <= 0) { S.ev = null; die(`was last seen going deeper into ${destOf(ev.trip).n.replace('The ', 'the ')}`); } }
  else if (ev.hunter) {
    const from = S.town, [t, e, ok] = hunterChoices()[ci][1](won); text = t; log(isHuman() ? `${ev.n} came for you.` : `The hunter ${ev.n} found you.`, 'bad'); log(t);
    fx(e); if (S.town !== from && !line().ban.includes(from)) { line().ban.push(from); log(`The ${S.ln}s are no longer welcome in ${from}.`); }
    if (S.h <= 0) { if (S.items.includes('amulet')) { S.items = S.items.filter(i => i !== 'amulet'); S.h = 20; log('Your amulet cracked in half, and you didn’t.', 'good'); text += ' Your amulet took the worst of it and broke.'; award('hunter'); } else die(isHuman() ? `was last seen talking to ${FOES[ev.n.length % FOES.length]}` : 'was brought down by the hunter ' + ev.n); }
    else award('hunter');
  } else {
    const e = EV[EVID[ev.i]], [, t, f] = rolled(e[4][ci][1]); text = fill(t, ev);
    log(fill(e[3], ev)); log(text); fx(f, { f: ev.f, kid: ev.kid, nb: ev.nb, pet: ev.pet, alt: e[0] === S.sp2 }); if (S.h <= 0) die('came to an unlikely end');
  }
  if (!S.dead) checkChal();
  return { t: text, d: diff(before) };
}
const KEYS = ['h', 'm', 'w', 'l', 's', 's2', 'c'];
const EXTRA = ['fav', 'pc', 'rs', 'wd', ...Object.keys(SHOW)], valOf = k => SHOW[k] ? SHOW[k][1]() : k === 'fav' || k === 'pc' ? (S.af ? S.af[k] : 0) : k === 'rs' || k === 'wd' ? (S.pen ? S.pen[k] : null) : S[k];
const snap = () => Object.fromEntries([...KEYS, 'gold', ...EXTRA].map(k => [k, valOf(k)]));
const diff = b => (S.af ? ['fav', 'pc'] : [...KEYS, 'gold', 'rs', 'wd', ...Object.keys(SHOW)]).map(k => [k, valOf(k) == null || b[k] == null ? 0 : Math.round(valOf(k) - b[k])]).filter(d => d[1] && (d[0] !== 's2' || S.sp2));

// ---- things you do. Each returns {t, d}; most can be done once a year
function act(key, fn) {
  if (S.dead && !S.af || S.ev) return null; if (key && S.used[key]) return { t: 'You have already done that this year.', d: [] };
  S.fresh = []; const b = snap(), t = tx(fn()); if (key) S.used[key] = 1; if (t) log(t); if (S.h <= 0 && !S.dead) die('overdid it'); if (!S.dead) checkChal(); return { t, d: diff(b) };
}
const power = (i, sp = S.sp) => act((sp === S.sp ? 'p' : 'q') + i, () => { const p = POW[sp][i], o = rolled(p[3]); fx(o[2], { alt: sp === S.sp2 }); return o[1]; });

const canJob = j => { const n = j[4]; return S.w >= (n.w || 0) && S.l >= (n.l || 0) && (j[5] === S.sp2 ? S.s2 : S.s) >= (n.s || 0) && S.h >= (n.h || 0) && (!n.deg || S.deg) && (!n.fac || S.deg && S.sch.fac === n.fac) && (!n.doc || S.sch.doc); };
const jobNeeds = j => { const n = j[4], o = []; if (n.w) o.push('wits ' + n.w); if (n.l) o.push('looks ' + n.l); if (n.h) o.push('health ' + n.h); if (n.s) o.push(SP[j[5]].stat.toLowerCase() + ' ' + n.s); if (n.deg) o.push('a degree'); if (n.fac) o.push(`a degree in ${FAC.find(f => f[0] === n.fac)[1].toLowerCase()}`); if (n.doc) o.push('a doctorate'); return o.join(', '); };
const apply = (id, right) => act('job' + id, () => {   // right: how the interview question went, if there was one
  const j = jobDef(id); if (!canJob(j)) return `They turned you down as ${tx(j[1][0]).toLowerCase()}: you need ${jobNeeds(j)}.`;
  if (chance(right == null ? .72 : right ? .92 : .4)) { S.job = { id, lv: 0, y: 0, p: 50, raise: 0 }; S.st.jobs = (S.st.jobs || 0) + 1; return `You started work: ${title()}, on ${gold(pay())} a year.`; }
  return `You interviewed for ${tx(j[1][0]).toLowerCase()}. They went with someone “more alive to the opportunity”.`;
});
const workHard = () => act('hard', () => { S.job.p = clamp(S.job.p + 14); fx('m-4'); return 'You put in a hard year. Someone noticed.'; });
const askRaise = () => act('raise', () => { if (S.job.p > 55 && chance(.55)) { S.job.raise += .12; return `You got the raise. You are now on ${gold(pay())} a year.`; } S.job.p = clamp(S.job.p - 6); return 'You asked for a raise. They laughed until you left the room.'; });
const quit = () => act('', () => { const t = title(); S.job = null; return `You resigned as ${t}. You left through the wall, for effect.`; });
const enrol = () => act('uni', () => { if (S.grade < 45 && S.w < 60) return 'The university read your application aloud, to each other.'; S.uni = 4; return 'You enrolled at university. Four years, 1,500 gold a year, one kettle.'; });
const study = () => act('study', () => { S.grade = clamp(S.grade + 9); fx('w+3 m-2'); return 'You studied hard, by whatever light you can stand.'; });
const slack = () => act('study', () => { S.grade = clamp(S.grade - 8); fx('m+7'); return 'You spent the year perfecting the art of the window seat.'; });
const club = () => act('club', () => { if (chance(.5)) { addFriend(); fx('m+5'); } else fx('m+4 l+2'); return pick(['You joined the choir. They have asked you to sing quieter.', 'You joined the chess club and beat the caretaker.', 'You joined drama club. You were already dramatic.']); });

const life = {
  outing: () => outing(),
  walk: () => act('walk', () => { fx('h+6 m+3'); return 'You took up long night walks. Owls know you by name.'; }),
  read: () => act('read', () => { fx('w+4'); return pick(['You read a shelf of forbidden books. Mostly recipes.', 'You learned chess from a book and beat the book.', 'You learned a new language. It is rude in all the right ways.']); }),
  groom: () => act('groom', () => { S.gold -= 200; fx(chance(.8) ? 'l+5 m+2' : 'l-3 m-4'); return 'You had a full makeover at a {salon|barber’s} that asks no questions.'; }),
  heal: () => act('heal', () => { S.st.healed = 1; S.gold -= 600; if (S.ail) { const n = S.ail.n; if (chance(.8)) { S.ail = null; fx('h+14'); return `The healer cured your ${n} with something that was still moving.`; } return `The healer tried everything on your ${n}, including shouting.`; } fx('h+9'); return 'The healer says you are in fine shape, considering.'; }),
  trip: () => act('trip', () => { S.gold -= 2500; fx('m+16 c+4'); return pick(['You took a {night train|slow coach} to Transylvania. Very touristy now.', 'You spent a week in a haunted {hotel|inn}. The breakfast screamed.', 'You went to the edge of the map. There was a gift shop.']); }),
  charity: () => act('charity', () => { S.gold -= 1000; fx('k+9 m+4'); return 'You gave 1,000 gold to the Home for Retired Familiars.'; }),
  move: () => act('move', () => { S.gold -= 1500; S.town = newTown(); S.st.moves = (S.st.moves || 0) + 1; S.c = clamp(S.c + 45); living('friend').forEach(p => p.r = clamp(p.r - 15)); fx('m-4'); return `You moved to ${S.town}, with new curtains and a new life story.`; }),
  low: () => act('low', () => { fx('c+9 m-4'); return 'You kept your head down and talked about the weather all year.'; }),
  friend: () => act('friend', () => { if (chance(.7)) { if (addFriend()) fx('m+4'); return ''; } fx('m-2'); return 'You went out to meet people. You met one pigeon, who was busy.'; }),
  pet: () => act('pet', () => { S.gold -= 300; const p = person('pet', S.sp, 0, 60); p.ln = ''; p.pet = SP[S.sp].pet; S.ppl.push(p); fx('m+10'); return `You took in a ${p.pet} and named it ${p.n}.`; })
};
function crime(i, won) {
  return act('crime', () => {
    const [n, , p, lo, hi, yrs, k] = CRIMES[i]; fx(k); if (won) award('skill');
    if (won != null ? won : chance(p + (S.w - 50) / 250 + (S.s - 50) / 500)) { const g = between(lo, hi); S.gold += g; fx('c-4 m+5 not+' + Math.ceil(yrs * 1.5)); S.st.jobs2 = (S.st.jobs2 || 0) + 1; if (i === 3) { award('heist'); S.flags.heist = 1; } return `${n}: you got away with ${gold(g)}.`; }
return caught(tx(n), Math.max(1, between(Math.ceil(yrs / 2), yrs)));
  });
}

const homeWorth = () => S.home >= 0 ? Math.max(0, HOMECOST[S.home] * (.8 + S.th.hq * .04) - S.th.mort) : 0;
const buyHome = i => act('', () => { S.gold += homeWorth() - HOMECOST[i]; S.home = i; S.th.mort = 0; S.th.hq = 0; fx('m+12'); if (i === 3) award('castle'); return `You moved into your new home: ${SP[S.sp].homes[i].toLowerCase()}.`; });
const buyItem = id => act('', () => { const it = ITEMS.find(x => x[0] === id); S.gold -= it[2]; S.items.push(id); fx(it[4]); return `You bought: ${it[1].toLowerCase()}.`; });

// ---- people. Romance only between adults
const suitAge = (sp, x) => Math.max(18, Math.min(S.age, 32) - between(0, 5), Math.min(Math.round(spanOf(sp) * .7), Math.round(spanOf(sp) * x) + between(-3, 5)));   // near enough to you, whatever you both are
const findLove = () => act('love', () => {
  if (chance(.2)) { fx('m-4'); return 'You went on six bad dates. One was with a coat stand.'; }
  const sp = chance(.7) ? 'human' : chance(.4) ? S.sp : pick(KINDS);
  const x = body() / spanS(), a = suitAge(sp, x);
  const p = person('partner', sp, a, between(45, 65) + Math.round(S.l / 10)); S.ppl.push(p); fx('m+12');
  return `You started seeing ${p.n}, ${art(spName(sp))} aged ${a}.${sp === 'human' && !isHuman() ? ' They don’t know what you are.' : ''}`;
});
const rel = (id, what) => {
  const p = S.ppl.find(q => q.id === id), N = p.n;
  return act(what === 'propose' || what === 'split' || what === 'bury' ? what + id : what + id, () => {
    const add = v => p.r = clamp(p.r + v);
    switch (what) {
      case 'time': add(between(7, 14)); fx('m+4'); return p.role === 'pet' ? `You spent time with ${N}. It judged you warmly.` : pick([`You and ${N} talked all night.`, `You took ${N} to see the old bridge. It behaved.`, `You and ${N} cooked. The {fire brigade|neighbours} were lovely.`]);
      case 'gift': S.gold -= 250; add(between(8, 18)); return pick([`You gave ${N} a jar of bottled thunder.`, `You gave ${N} a ring that whispers. They love it.`, `You gave ${N} socks. Enchanted, but socks.`]);
      case 'train': case 'show': return petAct[what](p);
      case 'breed': return petAct.breed(p, pets().find(q => q !== p && grown(q) && q.r >= 50));
      case 'beturned': { const k = p.sp; if (p.r < 50 || chance(.15)) { p.r = clamp(p.r - 4); return `${N} looked at you for a long time. “Not yet,” they said. “Have your summer first.”`; } become(k, clampPart()); p.r = clamp(p.r + 14); fx('m+14'); return `${N} asked you three times if you were sure. You are ${art(spName(k))} now. The night has got a great deal louder.`; }
      case 'teach': case 'spoil': return familyAct[what](p);
      case 'tease': case 'trip': case 'duel': case 'peace': return rivalAct[what](p);
      case 'argue': add(-between(10, 22)); fx('m-3'); return `You argued with ${N} about something that happened in ${between(1, 9)}00 BC.`;
      case 'ask': { if (p.r > 55 && chance(.7)) { const g = between(1, 8) * 100; S.gold += g; add(-6); return `${N} slipped you ${gold(g)}.`; } add(-6); return `${N} said money doesn’t grow on trees. In fact, one of the trees disagrees.`; }
      case 'tell': {
        p.knows = true; fx('m+4');
        if (chance(.3 + p.r / 140)) { add(18); if (/partner|spouse/.test(p.role)) award('truth'); return `You told ${N} what you are. There was a long silence, then: “That explains the ${pick(['curtains', 'cellar', 'howling', 'smell', 'hours you keep'])}.”`; }
        add(-45); fx('c-18'); return `You told ${N} what you are. They remembered they had left the oven on, in another country.`;
      }
      case 'turn': {
        if (p.r > 65 && chance(.7)) { p.sp = S.sp; p.knows = true; add(12); award('turn'); fx('m+14'); return `${N} asked to become ${art(SP[S.sp].n)}, and you said yes. They are taking to it alarmingly well.`; }
        add(-10); return `You offered to make ${N} ${art(SP[S.sp].n)}. They would like to stay as they are.`;
      }
      case 'propose': if (p.r > 60 && chance(.85)) { p.role = 'spouse'; add(12); fx('m+20'); ask({ q: 'wed', id: p.id }); return `You asked ${N}, on the old bridge. ${N} said yes before you had finished, and then the bridge did.`; } add(-14); fx('m-12'); return `You proposed to ${N}. They said they needed to think, and then ran.`;
      case 'split': { const wed = p.role === 'spouse'; p.role = 'ex'; p.r = 20; fx('m-8'); if (wed) settle(p); } return `You and ${N} parted ways.`;
      case 'baby': {
        const charm = S.flags.charm; if (charm) delete S.flags.charm; else if (!chance(.7)) return `You and ${N} hoped for a child this year. Not this time.`;
        const mine = pick([S.sp, S.sp2 || S.sp]), theirs = p.sp === 'human' ? (chance(.15) ? 'human' : mine) : p.sp2 ? pick([p.sp, p.sp2]) : p.sp, mix = mine !== theirs && mine !== 'human' && theirs !== 'human' && chance(.5), one = chance(.6) ? mine : theirs;
        const c = person('child', mix ? mine : one, 0, 80); c.ln = S.ln; if (mix) c.sp2 = theirs; S.ppl.push(c); fx('m+16'); if (charm && chance(.3)) { const d = person('child', c.sp, 0, 80); d.ln = S.ln; if (c.sp2) d.sp2 = c.sp2; S.ppl.push(d); newborn(c, d); return `You and ${N} have two children, all at once. The tin bird on the bed-head looks very pleased with itself.`; }
        if (S.ppl.filter(q => q.role === 'child').length >= 4) award('family');
        newborn(c); return `You and ${N} have a ${kinName('child', c.pr)}, ${mix ? kindOf(c) : art(spName(c.sp))}.`;
      }
      default: return socAct[what](p);
    }
  });
};
function relActions(p) {
  if (!p.alive || /^(ex|estranged)$/.test(p.role)) return [];
  if (p.role === 'rival') return S.age < 9 ? [] : [['peace', 'Make an effort'], ['tease', 'Be cutting'], ['trip', 'Ruin their evening'], ...(S.age >= 18 ? [['duel', 'Duel at dawn']] : [])];
  const A = [['time', 'Spend time together']]; const adult = S.age >= 18 && p.a >= 18;
  if (p.role === 'pet') { A.push(['train', 'Train']); if (grown(p) && S.age >= 8) A.push(['show', 'Enter in a show']); const q = pets().find(q => q !== p && grown(q) && q.r >= 50); if (q && grown(p) && p.r >= 50 && pets().length < 6) A.push(['breed', `Introduce to ${q.n}`]); return A; }
  A.push(['gift', 'Give a gift (250 gold)', S.gold < 250]);
  if (S.age >= 18 && p.role === 'child' && p.a >= 3 && p.a < 18) A.push(['teach', 'Teach them something']);
  if (p.role === 'grandchild' && p.a < 18) A.push(['spoil', 'Spoil them (500 gold)', S.gold < 500]);
  if (/mother|father|parent/.test(p.role)) A.push(['ask', 'Ask for money']);
  if (!p.knows && S.age >= 13) A.push(['tell', 'Tell them what you are']);
  if (adult && /partner|spouse/.test(p.role)) {
    if (p.sp === 'human' && p.knows && /vampire|werewolf|zombie/.test(S.sp)) A.push(['turn', 'Offer to turn them']);
    if (isHuman() && /vampire|werewolf|zombie/.test(p.sp)) A.push(['beturned', `Ask to become ${art(spName(p.sp))}`]);
    if (p.role === 'partner') A.push(['propose', 'Propose']);
    if (p.a < spanP(p) * .55 && body() < spanS() * .6 && S.ppl.filter(q => q.role === 'child' && q.alive).length < 6) A.push(['baby', 'Try for a child']);
    A.push(['split', p.role === 'spouse' ? 'Divorce' : 'Break up']);
  }
  A.push(['argue', 'Start an argument']);
  return A;
}

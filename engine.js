// Rules. No page code in here, so it can be tested on its own.
let S = null;                                   // the current life, plain JSON
let META = { graves: [], ach: {}, done: {} };   // kept between lives
const rnd = n => Math.floor(Math.random() * n), pick = a => a[rnd(a.length)], between = (a, b) => a + rnd(b - a + 1);
const chance = p => Math.random() < p, clamp = v => Math.max(0, Math.min(100, Math.round(v)));
const gold = n => Math.round(n).toLocaleString('en-GB') + ' gold';
const cap = t => t[0].toUpperCase() + t.slice(1);
const spanOf = sp => sp === 'human' ? 82 : SP[sp].span;
const spName = sp => sp === 'human' ? 'Human' : SP[sp].n;
const STAGES = ['Baby', 'Child', 'Teen', 'Adult', 'Elder'];
function stageOf(age, sp) { return age < 5 ? 0 : age < 13 ? 1 : age < 18 ? 2 : age < spanOf(sp) * .72 ? 3 : 4; }

function award(id) { if (!META.ach[id]) { META.ach[id] = 1; if (S) S.fresh.push(ACH.find(a => a[0] === id)[1]); } }
function log(t, c) {
  const g = S.log[S.log.length - 1];
  if (!g || g.a !== S.age) S.log.push({ a: S.age, l: [[t, c || '']] }); else g.l.push([t, c || '']);
  if (S.log.length > 260) S.log.splice(1, 1);
}
function rolled(outs) { let t = 0; outs.forEach(o => t += o[0]); let r = Math.random() * t; for (const o of outs) if ((r -= o[0]) < 0) return o; return outs[0]; }

function person(role, sp, age, r) {
  return { id: S.nid++, n: pick(sp === 'human' ? NAMES.human : NAMES.first), ln: pick(NAMES.last[sp].split(' ')), role, sp, a: age, r: r == null ? between(45, 80) : r, alive: true, knows: sp !== 'human' };
}
const living = (...roles) => S.ppl.filter(p => p.alive && roles.includes(p.role));
const partner = () => living('partner', 'spouse')[0];

function newLife(sp, o = {}) {
  S = {
    v: 1, sp, n: o.n || pick(NAMES.first), ln: o.ln || pick(NAMES.last[sp].split(' ')), pr: o.pr || pick(['she', 'he', 'they']), town: o.town || pick(TOWNS),
    age: 0, h: between(70, 100), m: between(60, 95), w: between(20, 90), l: between(20, 90), s: between(65, 90), c: between(75, 95), k: 0, gold: 0,
    ppl: [], log: [], used: {}, seen: {}, flags: {}, items: [], job: null, deg: 0, uni: 0, grade: between(45, 75), home: -1, jail: 0, ail: null, ev: null, dead: null, fresh: [], nid: 1, look: rnd(1e6), gen: o.gen || 1
  };
  const A = Math.round(spanOf(sp) * .18) + 12;
  if (!o.heir) {
    ['mother', 'father'].forEach(r => { const p = person(r, sp, between(Math.max(20, A - 6), A + 10)); p.ln = S.ln; S.ppl.push(p); });
    if (chance(.45)) { const p = person('sibling', sp, between(1, 9)); p.ln = S.ln; S.ppl.push(p); }
    log(pick(SP[sp].born));
    const [a, b] = S.ppl;
    log(`Your name is ${S.n} ${S.ln}. Your parents are ${a.n} and ${b.n}, both ${plural(sp)}, living quietly in ${S.town}.`);
  }
  return S;
}
const plural = sp => ({ werewolf: 'werewolves', witch: 'witches', fae: 'faeries', mer: 'merfolk', human: 'humans' })[sp] || SP[sp].n.toLowerCase() + 's';

function fx(str, ctx) {
  if (!str) return;
  for (const tok of str.split(' ')) {
    const m = tok.match(/^([a-z$]+)([+-]\d+)$/);
    if (m) {
      const k = m[1], v = +m[2];
      if (k === '$') S.gold = Math.max(0, S.gold + v);
      else if (k === 'k') S.k = Math.max(-100, Math.min(100, S.k + v));
      else if (k === 'p') living('mother', 'father').forEach(p => p.r = clamp(p.r + v));
      else if (k === 'f') { const f = ctx && ctx.f && S.ppl.find(p => p.id === ctx.f); (f ? [f] : living('friend')).forEach(p => p.r = clamp(p.r + v)); }
      else if (k === 'v') { const p = partner(); if (p) p.r = clamp(p.r + v); }
      else { S[k] = clamp(S[k] + v); if (k === 'h' && S.age < 13) S.h = Math.max(12, S.h); }
      continue;
    }
    const [k, v] = tok.split(':');
    if (k === 'friend') addFriend();
    else if (k === 'special') S.s = +v;
    else if (k === 'cover') S.c = +v;
    else if (k === 'flag') S.flags[v] = S.age || 1;
    else if (k === 'jail') gaol(+v);
    else if (k === 'fired' && S.job) { log(`You lost your job as ${title()}.`, 'bad'); S.job = null; }
    else if (k === 'moved') { S.town = pick(TOWNS.filter(t => t !== S.town)); S.c = clamp(S.c + 25); log(`You moved to ${S.town} and started again.`); }
    else if (k === 'die') die(v.replace(/_/g, ' '));
  }
}
function addFriend() {
  if (living('friend').length > 7) return null;
  const sp = chance(.45) ? 'human' : pick(Object.keys(SP));
  const p = person('friend', sp, S.age < 18 ? Math.max(3, S.age + between(-1, 1)) : between(18, Math.round(spanOf(sp) * .6)), between(45, 70));
  S.ppl.push(p); log(`You made a friend: ${p.n}, ${art(spName(p.sp))}.`, 'good'); return p;
}
const art = w => (/^[aeiou]/i.test(w) ? 'an ' : 'a ') + (/^[A-Z][a-z]+$/.test(w) ? w.toLowerCase() : w);

const jobDef = id => JOBS.find(j => j[0] === id);
const title = () => S.job ? jobDef(S.job.id)[1][S.job.lv] : '';
const pay = () => S.job ? Math.round(jobDef(S.job.id)[2] * [1, 1.6, 2.6, 4.5][S.job.lv] * (1 + S.job.raise)) : 0;

function die(why) { if (S.dead) return; S.dead = { why, ribbon: '' }; S.ev = null; }
function finish() { // called once per death
  if (S.dead.done) return; S.dead.done = 1;
  const kids = S.ppl.filter(p => p.role === 'child').length, ladder = S.job && S.job.lv === 3;
  if (S.k >= 60) award('saint'); if (S.k <= -50) award('wicked');
  META.done[S.sp] = 1; if (Object.keys(SP).every(k => META.done[k])) award('all');
  S.dead.ribbon = S.flags.heist ? 'Master thief' : S.k >= 60 ? 'Suspiciously kind' : S.k <= -50 ? 'Thoroughly rotten' : S.gold >= 1e6 ? 'Hoarder' : ladder || S.flags.top ? 'Top of the ladder' : kids >= 4 ? 'Big family'
    : S.flags.gaol ? 'Repeat offender' : S.age >= spanOf(S.sp) ? 'Outlasted everyone' : S.age < 30 ? 'Brief but vivid' : S.m >= 75 ? 'Content' : S.c < 25 ? 'Badly kept secret' : 'Quietly odd';
  log(`${S.n} ${S.ln} ${S.dead.why}, aged ${S.age}.`, 'end');
  META.graves.unshift({ n: S.n + ' ' + S.ln, sp: S.sp, a: S.age, why: S.dead.why, r: S.dead.ribbon, g: Math.round(S.gold), look: S.look });
  META.graves.length = Math.min(META.graves.length, 40);
}

function heirs() { return S.ppl.filter(p => p.role === 'child' && p.alive && SP[p.sp]); }
function playHeir(id) {
  const old = S, k = old.ppl.find(p => p.id === id), kids = heirs();
  const share = Math.round(old.gold / Math.max(1, kids.length));
  newLife(k.sp, { heir: 1, n: k.n, ln: old.ln, town: old.town, gen: old.gen + 1 });
  S.age = k.a; S.gold = share; S.look = k.id * 7919 + old.look; S.home = k.a >= 18 && k.sp === old.sp ? old.home : -1;
  const role = old.pr === 'he' ? 'father' : old.pr === 'she' ? 'mother' : 'parent';
  S.ppl.push({ id: S.nid++, n: old.n, ln: old.ln, role, sp: old.sp, a: old.age, r: k.r, alive: false, knows: true });
  const sp = old.ppl.find(p => p.role === 'spouse' && p.alive);
  if (sp) S.ppl.push({ ...sp, id: S.nid++, role: 'parent', r: between(55, 85) });
  kids.filter(p => p.id !== id).forEach(p => S.ppl.push({ ...p, id: S.nid++, role: 'sibling', r: between(40, 80) }));
  log(`You are ${S.n} ${S.ln}, child of ${old.n}. You inherited ${gold(share)}${S.home >= 0 ? `, the ${SP[S.sp].homes[S.home].toLowerCase()}` : ''} and a lot of unanswered post.`);
  award('heir');
}

// ---- the yearly turn
function ageUp(quiet) {
  if (S.dead || S.ev) return;
  const D = SP[S.sp]; S.age++; S.used = {}; S.fresh = [];
  const st = stageOf(S.age, S.sp), old = stageOf(S.age - 1, S.sp);
  S.log.push({ a: S.age, l: [] });
  if (S.age === 6) log(`You started school in ${S.town}, among humans. Rule one: blend in.`);
  if (S.age === 18) { log(D.adult); log(S.grade >= 75 ? 'You left school with excellent marks.' : S.grade >= 45 ? 'You left school with respectable marks.' : 'You left school with a certificate for attendance.'); }
  if (st === 4 && old === 3) log('You are officially an elder. People have started asking you about the old days.');

  // body and secrets
  if (S.age >= 9) S.s = clamp(S.s - (quiet ? D.drain * .25 : D.drain * (.7 + Math.random() * .6)));
  S.c = clamp(S.c + (S.items.includes('cloak') ? 3 : 0) + (S.age < 18 ? 1 : 0) - (S.age > 25 && D.span > 150 ? 1.6 : S.age > 17 ? .6 : 0) * (quiet ? .7 : 1) - (S.job ? jobDef(S.job.id)[3] * .8 : 0));
  if (S.age > 30 && S.c < 35 && chance(.4)) log(D.span > 150 ? 'People have noticed that you never look any older. Consider moving town.' : 'People have started to talk about you. Consider moving town.', 'bad');
  S.m = clamp(S.m + (55 - S.m) * .08 + (S.home > 0 ? S.home : 0));
  const old01 = S.age / spanOf(S.sp);
  if (old01 > .7) { if (chance(quiet ? .5 : .6)) S.h = clamp(S.h - 1); if (chance(.12)) S.l = clamp(S.l - 1); } else if (S.h < 80) S.h = clamp(S.h + 2);
  if (S.ail) {
    S.h = clamp(S.h - (S.age < 13 ? 1 : 6)); S.m = clamp(S.m - 4); S.ail.y++;
    if (S.ail.y > 1 && chance(.35)) { log(`Your ${S.ail.n} cleared up on its own.`, 'good'); S.ail = null; } else log(`You are still suffering from ${S.ail.n}.`, 'bad');
  } else if (S.age > 3 && chance(quiet ? .02 : .06)) { S.ail = { n: pick(D.ails), y: 0 }; log(`You have come down with ${S.ail.n}. A healer could help.`, 'bad'); }

  // school, work, money
  if (S.age > 6 && S.age < 18) { S.grade = clamp(S.grade + (S.w - S.grade) * .12 + between(-4, 3)); if (chance(.5)) S.w = clamp(S.w + 1); }
  if (S.uni) { S.gold = Math.max(0, S.gold - 1500); S.w = clamp(S.w + 3); if (--S.uni === 0) { S.deg = 1; log('You graduated. The hat was square, which felt wrong.', 'good'); } }
  if (S.job && !S.jail) {
    const j = jobDef(S.job.id); S.job.y++; S.gold += pay() * .3;
    S.job.p = clamp(S.job.p + between(-7, 5) + (S.w - 50) / 20 + (S.m - 50) / 25);
    if (S.job.p < 12 && chance(.5)) { log(`You were let go as ${title()}. They kept your mug.`, 'bad'); S.job = null; S.m = clamp(S.m - 12); }
    else if (S.job.lv < 3 && S.job.p > 62 && S.job.y >= 3 + S.job.lv * 2 && chance(.4)) { S.job.lv++; S.job.y = 0; S.job.p = 50; log(`You were promoted to ${title()}, on ${gold(pay())} a year.`, 'good'); S.m = clamp(S.m + 10); if (S.job.lv === 3) { award('top'); S.flags.top = 1; } }
  } else if (S.age >= 22 && !S.jail && S.home < 0) S.gold = Math.max(0, S.gold - 400);
  if (S.home >= 0) { S.gold -= HOMECOST[S.home] * .012; if (S.gold < 0) { S.gold = 0; if (chance(.25) && S.home > 0) { S.home--; log(`You could not keep up with the bills and moved down to ${art(SP[S.sp].homes[S.home].toLowerCase())}.`, 'bad'); } } }
  if (S.gold > 40000) S.gold -= (S.gold - 40000) * .025; // the rich have overheads
  if (S.jail) { S.jail--; S.m = clamp(S.m - 4); if (!S.jail) { log('You were released from the Under-Gaol, blinking.', 'good'); S.c = clamp(S.c + 10); } else log(`Another year in the Under-Gaol. ${S.jail} to go.`); }

  // people
  for (const p of S.ppl) {
    if (!p.alive) continue; p.a++;
    const x = p.a / spanOf(p.sp);
    if (x > .8 && chance(Math.pow((x - .8) / .4, 2) * .5 + .01)) {
      p.alive = false; const close = p.r > 40 && !/ex|friend/.test(p.role);
      log(`Your ${p.role} ${p.n} died, aged ${p.a}.`, 'bad'); S.m = clamp(S.m - (close ? 16 : 6));
      if (/mother|father|parent/.test(p.role) && S.age >= 18 && chance(.6)) { const g = between(5, 60) * 200; S.gold += g; log(`${p.n} left you ${gold(g)}.`); }
      continue;
    }
    if (S.age > 12 && chance(.5)) p.r = clamp(p.r - (/child|spouse/.test(p.role) ? 1 : 2));
    if (p.role === 'friend' && p.r < 8) { p.gone = 1; log(`You and ${p.n} drifted apart.`); }
    if (p.role === 'child' && p.a === 18) log(`Your child ${p.n} is grown up now.`);
    if (/partner|spouse/.test(p.role) && p.r < 12 && chance(.6)) { p.role = 'ex'; log(`${p.n} left you. ${p.knows ? 'It wasn’t the supernatural part.' : 'They said you were always hiding something.'}`, 'bad'); S.m = clamp(S.m - 18); }
  }
  S.ppl = S.ppl.filter(p => !p.gone);
  if (S.age < 12 && living('mother', 'father').length === 2 && S.ppl.filter(p => p.role === 'sibling').length < 3 && chance(.07)) { const p = person('sibling', S.sp, 0, 50); p.ln = S.ln; S.ppl.push(p); log(`You have a new sibling: ${p.n}.`); }

  if (S.age >= 100) award('old'); if (S.age >= 300) award('ancient'); if (S.gold >= 1e6) award('rich');

  // endings and crises
  const slow = S.items.includes('clock') ? .12 : 0, x = old01 - slow;
  if (x > .85 && chance(Math.pow((x - .85) / .4, 2) * .45)) return die('died of old age, in bed, mid-anecdote');
  if (S.s <= 0) { const [t, e] = D.zero; if (S.age < 18 && e.startsWith('die')) { S.s = 45; log('You almost faded away. Your parents talked about you all night until you came back.', 'bad'); } else { log(t, 'bad'); fx(e); } }
  else if (S.s < 22 && S.age >= 9) log(`Your ${D.stat.toLowerCase()} is running dangerously low.`, 'bad');
  if (S.dead) return;
  if (S.h <= 0) return die(S.ail ? `succumbed to ${S.ail.n}` : 'came to an end after one scrape too many');
  if (S.c <= 0 && !S.jail) {
    if (S.age < 16) { fx('moved'); S.c = 65; S.ppl = S.ppl.filter(p => p.role !== 'friend'); log('People were talking, so your family packed up overnight. You left your friends behind.', 'bad'); S.m = clamp(S.m - 12); }
    else { S.ev = { hunter: 1, n: pick(NAMES.human) + ' ' + pick(['Van der Post', 'Stakeham', 'Purewell', 'Silverton']) }; return; }
  }
  if (quiet || S.jail) return;
  if (chance(.78)) S.ev = drawEvent(); if (!S.ev && !S.log[S.log.length - 1].l.length) log(pick(PASS));
}
function skip() { // up to ten years, stopping if something needs you
  const start = S.age;
  for (let i = 0; i < 10 && !S.dead && !S.ev; i++) { ageUp(true); if (S.h < 22 || S.s < 12 || S.c < 10) { if (i < 9) log('Something needed your attention, so you came back early.'); break; } }
  if (!S.dead && !S.ev && !S.log[S.log.length - 1].l.length) log(`${S.age - start} years went by.`);
  S.log = S.log.filter(g => g.l.length);
}

// saves remember events by a fingerprint of their text, so adding or moving events never mixes up a life in progress
const EVID = {}, evKey = t => { let h = 5381; for (let i = 0; i < t.length; i++) h = (h * 33 ^ t.charCodeAt(i)) >>> 0; return 'e' + h.toString(36); };
EV.forEach((e, i) => { EVID[evKey(e[3])] = i; });
function mend() { // a save from an earlier version
  if (!S) return;
  if (S.ev && !S.ev.hunter) { if (typeof S.ev.i === 'number') S.ev = EV[S.ev.i] ? { ...S.ev, i: evKey(EV[S.ev.i][3]) } : null; else if (!(S.ev.i in EVID)) S.ev = null; }
  S.items = S.items.filter(i => ITEMS.some(x => x[0] === i)); if (S.job && !jobDef(S.job.id)) S.job = null;
}
function drawEvent() {
  const fr = living('friend');
  const pool = [];
  EV.forEach((e, i) => {
    if (e[0] !== '*' && e[0] !== S.sp) return; if (S.age < e[1] || S.age > e[2]) return;
    const seen = S.seen[evKey(e[3])]; if (seen && (S.age < 18 || S.age - seen < 45)) return;
    if (JSON.stringify(e).includes('{friend}') && !fr.length) return;
    const back = e[5] && e[5].if, since = back && S.age - S.flags[back]; if (back && (seen || !(since >= 8) || since > 50 && !e[5].ever)) return; // something you did long ago, once per life
    const w = back ? 6 : (e[0] === '*' ? 1 : 2.2) * (seen ? .2 : 1); for (let n = 0; n < w * 5; n++) pool.push(i);     // new ones first
  });
  if (!pool.length) return null;
  const i = evKey(EV[pick(pool)][3]); S.seen[i] = S.age; const mark = EV[EVID[i]][5]; if (mark) delete S.flags[mark.if];
  const f = fr.length ? pick(fr) : null;
  return { i, f: f && f.id, fn: f && f.n };
}
const fill = (t, ev) => t.replace(/\{friend\}/g, ev.fn || 'a friend').replace(/\{town\}/g, S.town);
function eventView() {
  const ev = S.ev;
  if (ev.hunter) return { t: `Too many people have noticed you. A hunter named ${ev.n} has tracked you to ${S.town}, and is standing in your kitchen.`, c: hunterChoices().map(c => c[0]), danger: 1 };
  const e = EV[EVID[ev.i]]; return { t: fill(e[3], ev), c: e[4].map(c => c[0]) };
}
function hunterChoices() {
  const p = .35 + S.h / 400 + S.s / 400, bribe = Math.max(2000, Math.round(S.gold * .3 / 100) * 100);
  const L = [['Fight', () => chance(p) ? ['It was close, and the kitchen will never be the same. The hunter ran.', 'h-18 cover:45 m+6', 1] : ['You were outmatched.', 'h-70 cover:40']],
    ['Leave everything and run', () => ['You left with one bag. New town, new name on the letterbox.', 'fired moved cover:60 m-12', 1]],
    ['Talk', () => chance(.3 + S.w / 220 + S.k / 400) ? ['You talked until sunrise. They had doubts already. They put the weapon down.', 'cover:55 k+6 m+8', 1] : ['They had heard that speech before.', 'h-55 cover:40']]];
  if (S.gold >= bribe) L.push([`Pay them off (${gold(bribe)})`, () => ['Everyone has a price, and theirs came with a receipt.', `$-${bribe} cover:50`, 1]]);
  return L;
}
function choose(ci) {
  const ev = S.ev; S.ev = null; S.fresh = []; const before = snap(); let text;
  if (ev.hunter) {
    const [t, e, ok] = hunterChoices()[ci][1](); text = t; log(`The hunter ${ev.n} found you.`, 'bad'); log(t);
    fx(e);
    if (S.h <= 0) { if (S.items.includes('amulet')) { S.items = S.items.filter(i => i !== 'amulet'); S.h = 20; log('Your amulet cracked in half, and you didn’t.', 'good'); text += ' Your amulet took the worst of it and broke.'; award('hunter'); } else die('was brought down by the hunter ' + ev.n); }
    else award('hunter');
  } else {
    const e = EV[EVID[ev.i]], [, t, f] = rolled(e[4][ci][1]); text = fill(t, ev);
    log(fill(e[3], ev)); log(text); fx(f, { f: ev.f }); if (S.h <= 0) die('came to an unlikely end');
  }
  return { t: text, d: diff(before) };
}
const KEYS = ['h', 'm', 'w', 'l', 's', 'c'];
const snap = () => Object.fromEntries([...KEYS, 'gold'].map(k => [k, S[k]]));
const diff = b => [...KEYS, 'gold'].map(k => [k, Math.round(S[k] - b[k])]).filter(d => d[1]);

// ---- things you do. Each returns {t, d}; most can be done once a year
function act(key, fn) {
  if (S.dead || S.ev) return null; if (key && S.used[key]) return { t: 'You have already done that this year.', d: [] };
  S.fresh = []; const b = snap(), t = fn(); if (key) S.used[key] = 1; if (t) log(t); if (S.h <= 0 && !S.dead) die('overdid it'); return { t, d: diff(b) };
}
const power = i => act('p' + i, () => { const p = POW[S.sp][i], o = rolled(p[3]); fx(o[2]); return o[1]; });

const canJob = j => { const n = j[4]; return S.w >= (n.w || 0) && S.l >= (n.l || 0) && S.s >= (n.s || 0) && S.h >= (n.h || 0) && (!n.deg || S.deg); };
const jobNeeds = j => { const n = j[4], o = []; if (n.w) o.push('wits ' + n.w); if (n.l) o.push('looks ' + n.l); if (n.h) o.push('health ' + n.h); if (n.s) o.push(SP[S.sp].stat.toLowerCase() + ' ' + n.s); if (n.deg) o.push('a degree'); return o.join(', '); };
const apply = id => act('job' + id, () => {
  const j = jobDef(id); if (!canJob(j)) return `They turned you down as ${j[1][0].toLowerCase()}: you need ${jobNeeds(j)}.`;
  if (chance(.72)) { S.job = { id, lv: 0, y: 0, p: 50, raise: 0 }; return `You started work: ${title()}, on ${gold(pay())} a year.`; }
  return `You interviewed for ${j[1][0].toLowerCase()}. They went with someone “more alive to the opportunity”.`;
});
const workHard = () => act('hard', () => { S.job.p = clamp(S.job.p + 14); fx('m-4'); return 'You put in a hard year. Someone noticed.'; });
const askRaise = () => act('raise', () => { if (S.job.p > 55 && chance(.55)) { S.job.raise += .12; return `You got the raise. You are now on ${gold(pay())} a year.`; } S.job.p = clamp(S.job.p - 6); return 'You asked for a raise. They laughed until you left the room.'; });
const quit = () => act('', () => { const t = title(); S.job = null; return `You resigned as ${t}. You left through the wall, for effect.`; });
const enrol = () => act('uni', () => { if (S.grade < 45 && S.w < 60) return 'The university read your application aloud, to each other.'; S.uni = 4; return 'You enrolled at university. Four years, 1,500 gold a year, one kettle.'; });
const study = () => act('study', () => { S.grade = clamp(S.grade + 9); fx('w+3 m-2'); return 'You studied hard, by whatever light you can stand.'; });
const slack = () => act('study', () => { S.grade = clamp(S.grade - 8); fx('m+7'); return 'You spent the year perfecting the art of the window seat.'; });
const club = () => act('club', () => { if (chance(.5)) { addFriend(); fx('m+5'); } else fx('m+4 l+2'); return pick(['You joined the choir. They have asked you to sing quieter.', 'You joined the chess club and beat the caretaker.', 'You joined drama club. You were already dramatic.']); });

const life = {
  walk: () => act('walk', () => { fx('h+6 m+3'); return 'You took up long night walks. Owls know you by name.'; }),
  read: () => act('read', () => { fx('w+4'); return pick(['You read a shelf of forbidden books. Mostly recipes.', 'You learned chess from a book and beat the book.', 'You learned a new language. It is rude in all the right ways.']); }),
  groom: () => act('groom', () => { S.gold -= 200; fx(chance(.8) ? 'l+5 m+2' : 'l-3 m-4'); return 'You had a full makeover at a salon that asks no questions.'; }),
  heal: () => act('heal', () => { S.gold -= 600; if (S.ail) { const n = S.ail.n; if (chance(.8)) { S.ail = null; fx('h+14'); return `The healer cured your ${n} with something that was still moving.`; } return `The healer tried everything on your ${n}, including shouting.`; } fx('h+9'); return 'The healer says you are in fine shape, considering.'; }),
  trip: () => act('trip', () => { S.gold -= 2500; fx('m+16 c+4'); return pick(['You took a night train to Transylvania. Very touristy now.', 'You spent a week in a haunted hotel. The breakfast screamed.', 'You went to the edge of the map. There was a gift shop.']); }),
  charity: () => act('charity', () => { S.gold -= 1000; fx('k+9 m+4'); return 'You gave 1,000 gold to the Home for Retired Familiars.'; }),
  move: () => act('move', () => { S.gold -= 1500; S.town = pick(TOWNS.filter(t => t !== S.town)); S.c = clamp(S.c + 45); living('friend').forEach(p => p.r = clamp(p.r - 15)); fx('m-4'); return `You moved to ${S.town}, with new curtains and a new life story.`; }),
  low: () => act('low', () => { fx('c+9 m-4'); return 'You kept your head down and talked about the weather all year.'; }),
  friend: () => act('friend', () => { if (chance(.7)) { if (addFriend()) fx('m+4'); return ''; } fx('m-2'); return 'You went out to meet people. You met one pigeon, who was busy.'; }),
  pet: () => act('pet', () => { S.gold -= 300; const p = person('pet', S.sp, 0, 60); p.ln = ''; p.pet = SP[S.sp].pet; p.span = 1; S.ppl.push(p); fx('m+10'); return `You took in a ${p.pet} and named it ${p.n}.`; })
};
function crime(i) {
  return act('crime', () => {
    const [n, , p, lo, hi, yrs, k] = CRIMES[i]; fx(k);
    if (chance(p + (S.w - 50) / 250 + (S.s - 50) / 500)) { const g = between(lo, hi); S.gold += g; fx('c-4 m+5'); if (i === 3) { award('heist'); S.flags.heist = 1; } return `${n}: you got away with ${gold(g)}.`; }
    if (S.age < 18) { fx('m-8 p-14 c-10'); return `${n}: you were caught and marched home by the ear.`; }
    fx('c-8'); log(`${n}: you were caught.`, 'bad'); gaol(Math.max(1, between(Math.ceil(yrs / 2), yrs))); return '';
  });
}
function gaol(y) { S.jail = y; S.flags.gaol = 1; award('gaol'); log(`The Quiet Tribunal sentenced you to ${y} ${y === 1 ? 'year' : 'years'} in the Under-Gaol.`, 'bad'); if (S.job) { log(`You lost your job as ${title()}.`); S.job = null; } fx('m-15'); }
const behave = () => act('jail', () => { if (S.jail > 1 && chance(.6)) { S.jail--; return 'You were a model prisoner. A year came off your sentence.'; } fx('k+2'); return 'You behaved. Nobody wrote it down.'; });
const escape = () => act('jail', () => { if (chance(.22 + S.s / 400 + S.w / 500)) { S.jail = 0; award('escape'); fx('c-20 m+18'); return 'You escaped through a drain, a crypt and a gift shop.'; } S.jail += 2; fx('h-10'); return 'You were caught in the drain. Two more years.'; });

const buyHome = i => act('', () => { const sell = S.home >= 0 ? HOMECOST[S.home] * .8 : 0; S.gold += sell - HOMECOST[i]; S.home = i; fx('m+12'); if (i === 3) award('castle'); return `You moved into your new home: ${SP[S.sp].homes[i].toLowerCase()}.`; });
const buyItem = id => act('', () => { const it = ITEMS.find(x => x[0] === id); S.gold -= it[2]; S.items.push(id); fx(it[4]); return `You bought: ${it[1].toLowerCase()}.`; });

// ---- people. Romance only between adults
const findLove = () => act('love', () => {
  if (chance(.2)) { fx('m-4'); return 'You went on six bad dates. One was with a coat stand.'; }
  const sp = chance(.5) ? 'human' : chance(.4) ? S.sp : pick(Object.keys(SP));
  const x = S.age / spanOf(S.sp), a = Math.max(18, Math.min(Math.round(spanOf(sp) * .7), Math.round(spanOf(sp) * x) + between(-3, 5)));
  const p = person('partner', sp, a, between(45, 65) + Math.round(S.l / 10)); S.ppl.push(p); fx('m+12');
  return `You started seeing ${p.n}, ${art(spName(sp))} aged ${a}.${sp === 'human' ? ' They don’t know what you are.' : ''}`;
});
const rel = (id, what) => {
  const p = S.ppl.find(q => q.id === id), N = p.n;
  return act(what === 'propose' || what === 'split' || what === 'bury' ? what + id : what + id, () => {
    const add = v => p.r = clamp(p.r + v);
    switch (what) {
      case 'time': add(between(7, 14)); fx('m+4'); return p.role === 'pet' ? `You spent time with ${N}. It judged you warmly.` : pick([`You and ${N} talked all night.`, `You took ${N} to see the old bridge. It behaved.`, `You and ${N} cooked. The fire brigade were lovely.`]);
      case 'gift': S.gold -= 250; add(between(8, 18)); return pick([`You gave ${N} a jar of bottled thunder.`, `You gave ${N} a ring that whispers. They love it.`, `You gave ${N} socks. Enchanted, but socks.`]);
      case 'argue': add(-between(10, 22)); fx('m-3'); return `You argued with ${N} about something that happened in ${between(1, 9)}00 BC.`;
      case 'ask': { if (p.r > 55 && chance(.7)) { const g = between(1, 8) * 100; S.gold += g; add(-6); return `${N} slipped you ${gold(g)}.`; } add(-6); return `${N} said gold doesn’t grow on trees. In fact, one of the trees disagrees.`; }
      case 'tell': {
        p.knows = true; fx('m+4');
        if (chance(.3 + p.r / 140)) { add(18); if (/partner|spouse/.test(p.role)) award('truth'); return `You told ${N} what you are. There was a long silence, then: “That explains the ${pick(['curtains', 'cellar', 'howling', 'smell', 'hours you keep'])}.”`; }
        add(-45); fx('c-18'); return `You told ${N} what you are. They remembered they had left the oven on, in another country.`;
      }
      case 'turn': {
        if (p.r > 65 && chance(.7)) { p.sp = S.sp; p.knows = true; add(12); award('turn'); fx('m+14'); return `${N} asked to become ${art(SP[S.sp].n)}, and you said yes. They are taking to it alarmingly well.`; }
        add(-10); return `You offered to make ${N} ${art(SP[S.sp].n)}. They would like to stay as they are.`;
      }
      case 'propose': if (p.r > 60 && chance(.85)) { p.role = 'spouse'; add(12); fx('m+20'); return `You married ${N} at midnight. Half the guests were visible.`; } add(-14); fx('m-12'); return `You proposed to ${N}. They said they needed to think, and then ran.`;
      case 'split': p.role = 'ex'; p.r = 20; fx('m-8'); return `You and ${N} parted ways.`;
      case 'baby': {
        if (!chance(.7)) return `You and ${N} hoped for a child this year. Not this time.`;
        const c = person('child', p.sp !== 'human' && chance(.4) ? p.sp : S.sp, 0, 80); c.ln = S.ln; S.ppl.push(c); fx('m+16');
        if (S.ppl.filter(q => q.role === 'child').length >= 4) award('family');
        return `You and ${N} welcomed a child: ${c.n}, ${art(spName(c.sp))}.`;
      }
    }
  });
};
function relActions(p) {
  if (!p.alive || p.role === 'ex') return [];
  const A = [['time', 'Spend time together']]; const adult = S.age >= 18 && p.a >= 18;
  if (p.role === 'pet') return A;
  A.push(['gift', 'Give a gift (250 gold)', S.gold < 250]);
  if (/mother|father|parent/.test(p.role)) A.push(['ask', 'Ask for money']);
  if (!p.knows && S.age >= 13) A.push(['tell', 'Tell them what you are']);
  if (adult && /partner|spouse/.test(p.role)) {
    if (p.sp === 'human' && p.knows && /vampire|werewolf/.test(S.sp)) A.push(['turn', 'Offer to turn them']);
    if (p.role === 'partner') A.push(['propose', 'Propose']);
    if (p.a < spanOf(p.sp) * .55 && S.age < spanOf(S.sp) * .6 && S.ppl.filter(q => q.role === 'child' && q.alive).length < 6) A.push(['baby', 'Try for a child']);
    A.push(['split', p.role === 'spouse' ? 'Divorce' : 'Break up']);
  }
  A.push(['argue', 'Start an argument']);
  return A;
}

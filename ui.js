{
const $ = i => document.getElementById(i), esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const dlg = $('dlg'), KEY = 'not-quite-mortal';
let newer = false, acts = [], locked = false, artKey = '';

// ---- saving: this browser only
const state = () => ({ S, META });
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state())); } catch (e) {} };
function theme(sp) { const D = SP[sp], r = document.documentElement.style; r.setProperty('--bg', D.bg); r.setProperty('--pale', D.pale); r.setProperty('--ink', D.ink); r.setProperty('--a', D.a); document.querySelector('meta[name=theme-color]')?.setAttribute('content', D.bg); }

// ---- dialogs. Buttons call acts[n]
const opt = (label, fn, o = {}) => { acts.push(fn); return `<button class="opt" data-n="${acts.length - 1}"${o.off ? ' disabled' : ''}><span>${esc(tx(label))}${o.sub ? `<small>${esc(tx(o.sub))}</small>` : ''}${o.bar != null ? `<div class="mini"><i style="width:${o.bar}%"></i></div>` : ''}</span>${o.end ? `<em>${esc(o.end)}</em>` : ''}</button>`; };
function open(title, build, lock) {
  acts = []; locked = !!lock; $('dt').textContent = title; $('db').innerHTML = build(); $('dx').hidden = locked;
  if (!dlg.open) dlg.showModal(); $('db').scrollTop = 0; const f = $('db').querySelector('button:not(:disabled),input'); if (f && lock) f.focus({ preventScroll: true });
}
const close = () => { if (dlg.open) dlg.close(); };
$('db').addEventListener('click', e => { const b = e.target.closest('[data-n]'); if (b && acts[+b.dataset.n]) { Sound.fx('tap'); acts[+b.dataset.n](); } });
$('dx').onclick = close; dlg.addEventListener('cancel', e => { if (locked) e.preventDefault(); });
dlg.addEventListener('click', e => { if (e.target === dlg && !locked) close(); });
dlg.addEventListener('close', () => { if (S && S.ev && !$('game').hidden) next(); });

const label = k => ({ h: 'Health', m: 'Mood', w: 'Wits', l: 'Looks', s: SP[S.sp].stat, s2: S.sp2 && SP[S.sp2].stat, c: 'Cover', gold: 'gold' })[k];
const face = (p, box) => drawScene(p.sp, stageOf(p.a, p.sp, p.sp2), p.look, box, { ...(p.o || {}), sp2: p.sp2 }), mine = box => drawScene(S.sp, stageOf(S.age, S.sp, S.sp2), S.look, box, { ...S.o, sp2: S.sp2, era: era() });
function result(r, back) {
  render(); save(); if (!r) return;
  const last = S.log[S.log.length - 1], t = r.t || (last && last.l.length ? last.l[last.l.length - 1][0] : '');
  const sum = r.d.reduce((n, [k, v]) => n + (k === 'gold' ? Math.sign(v) * 4 : v), 0); Sound.fx(S.fresh.length ? 'win' : sum > 2 ? 'good' : sum < -2 ? 'bad' : 'tap');
  const ach = S.fresh.length ? `<p><b>Achievement: ${S.fresh.map(esc).join(', ')}</b></p>` : ''; S.fresh = [];
  open(S.dead ? 'Oh dear' : 'So', () => `<p>${esc(t)}</p>` + (r.d.length ? `<ul class="del">${r.d.map(([k, v]) => `<li class="${v > 0 ? 'good' : 'bad'}">${esc(label(k))} ${v > 0 ? '+' : '−'}${Math.abs(v).toLocaleString('en-GB')}</li>`).join('')}</ul>` : '') + ach + opt('Carry on', () => { if (S.dead || S.ev) next(); else if (back) back(); else close(); }), true);
}
// a mini-game, or the dice for anyone who would rather not
function byHand(name, label, sub, play, then, back) {
  open(name, () => opt(label, () => { open(name, () => '<div id="play"></div>', true); play($('play'), w => then(w)); }, { sub }) + opt('Leave it to luck', () => then(undefined), { sub: 'The dice decide' }) + opt('Back', back), true);
}
// shows whatever is waiting: an event, a death, or nothing
function next() {
  render(); save();
  if (S.dead) return death();
  if (S.ev) { const v = eventView(); if (S.ev.trip) { const id = S.ev.trip, camp = S.ev.camp; return open(v.title, () => `<div class="pic place">${drawPlace(id)}</div><p>${esc(v.t)}</p>` + v.c.map((c, i) => opt(c, () => { const r = choose(i); camp && !i ? next() : result(r); }, { sub: v.sub ? v.sub[i] : i ? 'Keep what you have found' : `Health ${S.h}. Two bad turns and you limp home` })).join(''), true); }
    return open(v.danger ? 'A hunter' : `Age ${S.age}`, () => `<p>${esc(v.t)}</p>` + v.c.map((c, i) => opt(c, () => v.danger && !i ? byHand('Fight', 'Fight them yourself', 'Best of three, by timing', (el, done) => Games.fight(el, (S.h + (S.sp2 ? Math.max(S.s, S.s2) : S.s)) / 200, S.ev.n.split(' ')[0], done), w => result(choose(0, w)), next) : result(choose(i)))).join(''), true); }
  close();
}
function death() {
  finish(); render(); save(); Sound.fx('end'); const k = heirs();
  open('The end', () => `<div class="pic">${mine()}</div><p><b>${esc(S.n)} ${esc(S.ln)}</b>, ${esc(kindOf(S))}, ${esc(S.dead.why)} in ${year()}, at the age of ${S.age}. ${S.gold > 0 ? `Left behind ${gold(S.gold)}.` : 'Left behind some excellent stories.'}</p><p>Remembered as: <b>${esc(S.dead.ribbon)}</b></p>`
    + (k.length ? '<h3>Carry on as your child</h3>' + k.map(p => opt(`${p.n}, ${p.a}`, () => { playHeir(p.id); artKey = ''; next(); }, { sub: cap(kindOf(p)) })).join('') : '') + '<h3>' + (k.length ? 'Or start again' : 'What now?') + '</h3>' + opt('See the family', () => families(S.line, death)) + opt('Be born as something else', home), true);
}

// ---- main screen
const icon = { work: 'M4 8h16v11H4zM9 8V5h6v3M4 13h16', people: 'M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2 20c0-4 3-6 6-6s6 2 6 6M16 11a3 3 0 1 0-1-5.800M17 14c3 .500 5 2.500 5 6', power: 'M13 2L5 14h6l-1 8 9-13h-6z', life: 'M20 14.500A8.500 8.500 0 1 1 9.500 4a7 7 0 0 0 10.500 10.500z' };
function render() {
  theme(S.sp); Sound.theme(S.sp); $('start').hidden = true; $('game').hidden = false;
  const st = stageOf(S.age, S.sp, S.sp2), ak = [S.sp, S.sp2, st, S.look, era(), JSON.stringify(S.o)].join(); if (ak !== artKey) { $('art').innerHTML = mine(); artKey = ak; }
  $('nm').textContent = `${S.n} ${S.ln}`;
  $('sub').textContent = `${cap(kindOf(S))}, ${S.age}. ${S.jail ? 'In the Under-Gaol' : S.job ? title() : S.uni ? 'At university' : S.age < 6 ? 'Mostly naps' : S.age < 18 ? 'At school' : 'Between jobs'}`;
  $('gold').textContent = gold(S.gold); $('yr').textContent = year(); const c0 = S.chal && chal(S.chal); $('goal').textContent = c0 ? `Challenge: ${c0[2]}` : ''; $('goal').hidden = !c0;
  $('bars').innerHTML = ['h', 'm', 's', ...(S.sp2 ? ['s2'] : []), 'c', 'w', 'l'].map(k => `<div class="${S[k] < 25 && ['h', 's', 's2', 'c'].includes(k) ? 'low' : ''}"><dt><span>${label(k)}</span><span>${S[k]}</span></dt><dd><i style="width:${S[k]}%"></i></dd></div>`).join('');
  $('log').innerHTML = S.log.filter(g => g.l.length).map(g => `<section><h3>${g.a === 0 ? 'Born' : 'Age ' + g.a} <small>${S.y0 + g.a}</small></h3>${g.l.map(([t, c]) => `<p class="${esc(c)}">${esc(t)}</p>`).join('')}</section>`).join('');
  const skipT = SP[S.sp].skip || S.sp2 && SP[S.sp2].skip, canSkip = skipT && S.age >= 30 && !S.jail;
  const b = (id, t) => `<button data-a="${id}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icon[id]}"/></svg>${t}</button>`;
  $('dock').innerHTML = (canSkip ? `<button id="skip" data-a="skip">${skipT}</button>` : '') + b('work', S.jail ? 'Gaol' : S.age < 18 ? 'School' : 'Work') + b('people', 'People') + `<button class="age" data-a="age">Age up<small>to ${S.age + 1}</small></button>` + b('power', 'Powers') + b('life', 'Life');
  $('log').scrollTop = $('log').scrollHeight;
}
$('dock').addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) ({ age: () => { Sound.fx('age'); ageUp(); next(); }, skip: () => { Sound.fx('age'); skip(); next(); }, work, people, power: powers, life: lifeMenu })[b.dataset.a](); });
$('menu').onclick = menu;
function menu() { open('Menu', () => opt('Sound', () => { Sound.toggle(); sounds(); menu(); }, { end: Sound.on ? 'On' : 'Off' }) + (S.chal ? opt('Give up the challenge', () => { log(`You gave up on “${chal(S.chal)[1]}”.`); S.chal = null; render(); save(); menu(); }, { sub: chal(S.chal)[2] }) : '') + opt('Family tree', () => families(S.line)) + opt('Collection', collection, { sub: 'Relics, achievements and past lives' }) + opt('How to play', help) + opt(newer ? 'Start the new version' : 'Download, and move your save', newer ? () => location.reload() : carry, { sub: newer ? 'Your life carries on where it is' : '' }) + opt('Back to the title page', home, { sub: 'This life is kept until you start another' })); }
document.addEventListener('keydown', e => { if (e.key === ' ' && !dlg.open && !$('game').hidden && !e.target.closest('button,input,select')) { e.preventDefault(); Sound.fx('age'); ageUp(); next(); } });

// ---- sheets
const done = k => !!S.used[k];
function work() {
  if (S.jail) return open('The Under-Gaol', () => `<p>${S.jail} ${S.jail === 1 ? 'year' : 'years'} left. The food is grey and so is the warder.</p>` + opt('Behave', () => result(behave()), { sub: 'May shorten the sentence', off: done('jail') }) + opt('Try to escape', () => byHand('The escape', 'Sneak out yourself', 'Get past the warders before the bell', (el, done) => Games.sneak(el, done), w => result(escape(w)), work), { sub: 'Two more years if you’re caught', off: done('jail') }));
  if (S.age < 6) return open('School', () => '<p>You start school at six. For now, your job is napping.</p>');
  if (S.age < 18) return open('School', () => `<p>Your marks are at ${S.grade} out of 100.</p>` + opt('Study hard', () => result(study()), { off: done('study') }) + opt('Slack off', () => result(slack()), { off: done('study') }) + opt('Join a club', () => result(club()), { off: done('club'), sub: 'You may make a friend' }));
  open('Work', () => {
    let h = '';
    if (S.job) h += `<p>${esc(title())}, on ${gold(pay())} a year. Your boss rates you ${S.job.p} out of 100.</p>` + opt('Work harder', () => result(workHard()), { off: done('hard') }) + opt('Ask for a raise', () => result(askRaise()), { off: done('raise') }) + opt('Resign', () => result(quit()));
    if (S.uni) h += `<p>You are at university, with ${S.uni} ${S.uni === 1 ? 'year' : 'years'} to go.</p>`;
    else if (!S.deg) h += '<h3>Study</h3>' + opt('Apply to university', () => result(enrol()), { off: done('uni'), sub: 'Four years. Needed for medicine, law and teaching', end: '1,500 gold a year' });
    const L = JOBS.filter(j => (!j[5] || j[5] === S.sp || j[5] === S.sp2) && jobOpen(j) && !(S.job && S.job.id === j[0])).sort((a, b) => !!b[5] - !!a[5]);
    return h + '<h3>Vacancies</h3>' + L.map(j => { const n = jobNeeds(j); return opt(j[1][0], () => result(apply(j[0])), { off: done('job' + j[0]) || !canJob(j), sub: (n ? 'Needs ' + n : 'No experience needed') + (j[3] >= 3 ? '. Hard on your cover' : ''), end: gold(j[2]) }); }).join('');
  });
}
function powers() {
  const list = (sp, q) => POW[sp].map((p, i) => opt(p[0], () => result(power(i, sp), powers), { off: done(q + i) || S.age < p[2] || S.gold < (p[4] || 0) || S.jail > 0, sub: S.age < p[2] ? `From age ${p[2]}` : done(q + i) ? 'Done this year' : p[1] })).join('');
  open(S.sp2 ? 'Both sets of powers' : `${SP[S.sp].n} powers`, () => S.sp2 ? `<h3>${SP[S.sp].n}: ${SP[S.sp].stat} ${S.s}</h3>` + list(S.sp, 'p') + `<h3>${SP[S.sp2].n}: ${SP[S.sp2].stat} ${S.s2}</h3>` + list(S.sp2, 'q') : `<p>${esc(SP[S.sp].blurb)}</p>` + list(S.sp, 'p'));
}
function people() {
  const order = { spouse: 0, partner: 1, child: 2, grandchild: 2.5, mother: 3, father: 3, parent: 3, grandmother: 3.5, grandfather: 3.5, grandparent: 3.5, sibling: 4, cousin: 4.5, friend: 5, rival: 6, pet: 7, ex: 8 }, L = S.ppl.filter(p => p.alive).sort((a, b) => order[a.role] - order[b.role]);
  open('People', () => (S.age >= 18 && !S.jail ? opt(S.clan ? cap(clanName()) : 'Join a clan', clanScreen, { sub: S.clan ? `Your clan. Your rank: ${clanRank()}` : `${cap(CLAN[S.sp][0])} is taking names` }) : '') + (S.age >= 18 && !partner() && !S.jail ? opt('Look for love', () => result(findLove(), people), { off: done('love') }) : '') + (S.age >= 5 && !S.jail ? opt('Make a new friend', () => result(life.friend(), people), { off: done('friend') }) : '') + (L.length ? '<h3>Your people</h3>' : '<p>There is nobody around just now.</p>')
    + L.map(p => opt(p.n, () => one(p.id), { bar: p.r, sub: `${cap(p.role)}, ${p.pet || kindOf(p)}, ${p.a}${p.job && p.a >= 18 ? `, ${p.job}` : ''}${p.wed ? `. Married ${p.wed} ${p.wed === 1 ? 'year' : 'years'}` : ''}${p.via ? `, ${p.via}’s child` : ''}${p.knows ? '' : '. Doesn’t know what you are'}` })).join(''));
}
function one(id) {
  const p = S.ppl.find(q => q.id === id); if (!p) return people(); const A = relActions(p);
  open(p.n, () => `<p>Your ${esc(p.role)}: ${esc(p.pet || kindOf(p))}, aged ${p.a}. ${p.role === 'rival' ? (p.r > 45 ? 'There is something under the insults these days. It might be respect.' : p.r > 25 ? 'You can be in the same room, if it is a large room.' : 'It has gone on for so long that nobody remembers the start.') + ' Make enough of an effort and you could end up friends.</p><p hidden>' : 'You get on '}${p.r > 80 ? 'wonderfully' : p.r > 55 ? 'well' : p.r > 30 ? 'all right' : 'badly'}.</p>` + (S.jail ? '<p>You can’t see anyone from the Under-Gaol.</p>' : S.age < 3 ? '<p>You are too small to do much but stare.</p>' : A.length ? A.map(([k, t, off]) => opt(t, () => result(rel(id, k), () => one(id)), { off: off || done(k + id) })).join('') : '<p>You don’t speak any more.</p>') + opt('Back to everyone', people));
}
function lifeMenu() {
  if (S.jail) return open('Life', () => '<p>Not a lot on in the Under-Gaol. Try the Gaol button.</p>');
  if (S.age < 5) return open('Life', () => '<p>You are very small. Come back when you can do up a button.</p>');
  const o = (k, t, sub, cost, min) => S.age < (min || 0) ? '' : opt(t, () => result(life[k](), lifeMenu), { off: done(k) || S.gold < (cost || 0), sub: done(k) ? 'Done this year' : sub, end: cost ? gold(cost) : '' });
  open('Life', () => '<h3>Look after yourself</h3>' + opt('Look in the mirror', () => mirror(), { sub: 'Hair, clothes and accessories' }) + o('walk', 'Night walks', 'Health and mood') + o('read', 'Read forbidden books', 'Wits') + o('groom', 'Makeover', 'Looks, usually', 200, 13) + o('heal', 'See a healer', S.ail ? `Treat your ${S.ail.n}` : 'Health', 600)
    + '<h3>Out and about</h3>' + o('low', 'Lie low', 'Improves cover, dull') + o('move', 'Move to another town', 'Big boost to cover, hard on friendships', 1500, 18) + o('trip', 'Take a holiday', 'Mood', 2500, 18) + o('pet', `Adopt a pet`, cap(SP[S.sp].pet), 300) + o('charity', 'Give to charity', 'Good karma', 1000, 16)
    + (living('spouse', 'child', 'grandchild').length ? o('outing', 'Family holiday', 'Everyone gets on better', 1500, 18) : '')
    + (S.age >= 18 ? '<h3>Ventures</h3>' + opt('Go on an expedition', trips, { sub: 'Danger, gold and relics', off: done('trip2') }) + opt('Businesses', shops, { sub: S.biz.length ? `You own ${S.biz.length}` : 'Buy one, build it up, pass it on' }) : '')
    + '<h3>Spend and misbehave</h3>' + (S.age >= 18 ? opt('Homes', homes) : '') + opt('Curiosity shop', shop) + (S.age >= 13 ? opt('Crime', crimes) : ''));
}
const homes = () => open('Homes', () => `<p>${S.home >= 0 ? `You live in: ${esc(tx(SP[S.sp].homes[S.home]).toLowerCase())}.` : 'You don’t own a home yet.'}</p>` + SP[S.sp].homes.map((n, i) => { const c = HOMECOST[i] - (S.home >= 0 ? HOMECOST[S.home] * .8 : 0); return opt(n, () => result(buyHome(i), homes), { off: S.home >= i || S.gold < c, end: S.home === i ? 'Yours' : S.home > i ? '' : gold(c), sub: ['A start', 'A bit happier each year', 'Happier each year', 'Happiest, and the envy of your kind'][i] }); }).join('') + opt('Back', lifeMenu));
const shop = () => open('Curiosity shop', () => ITEMS.map(it => { const own = S.items.includes(it[0]); return opt(it[1], () => result(buyItem(it[0]), shop), { off: own || S.gold < it[2], sub: it[3], end: own ? 'Yours' : gold(it[2]) }); }).join('') + opt('Back', lifeMenu));
const crimes = () => open('Crime', () => '<p>One a year. If you are caught as an adult, the Quiet Tribunal is not lenient.</p>' + CRIMES.map((c, i) => S.age < c[1] ? '' : opt(c[0], () => i === 3 ? byHand('The Bank of Hell', 'Crack the safe yourself', 'Four dials, seven tries', (el, done) => Games.safe(el, done), w => result(crime(3, w)), crimes) : result(crime(i)), { off: done('crime'), sub: ['Low risk', 'Some risk', 'High risk', 'Madness, unless you can crack a safe'][i], end: 'up to ' + gold(c[4]) })).join('') + opt('Back', lifeMenu));
const achievements = () => open('Achievements', () => `<p>${Object.keys(META.ach).length} of ${ACH.length} found.</p>` + ACH.map(a => `<div class="ach ${META.ach[a[0]] ? '' : 'off'}"><b>${META.ach[a[0]] ? 'Found: ' : ''}${a[1]}</b>${a[2]}</div>`).join(''));
// ---- expeditions and businesses
const trips = () => open('Expeditions', () => `<p>One a year. At each place, pick the way that suits your best stat. After each one, go deeper or go home. Two bad turns and it’s over.</p>${S.h < 45 ? '<p class="bad">Your health is low. People have not come back from this.</p>' : ''}` + DEST.filter(destOpen).map(d => { const n = d.relics.filter((_, i) => META.relics[d.id + i]).length; return opt(d.n, () => { setOut(d.id); next(); }, { sub: `${d.d}. ${n} of 3 relics`, end: gold(d.cost), off: S.gold < d.cost || done('trip2') }); }).join('') + opt('Back', lifeMenu));
const stars = n => '★'.repeat(n) + '☆'.repeat(5 - n), bizName = b => tx(bizDef(b.id)[1]);
function shops() {
  open('Businesses', () => (S.biz.length ? S.biz.map(b => opt(bizName(b), () => shopOne(b.id), { sub: `${stars(b.lv)} About ${gold(bizYield(b))} a year`, bar: b.rep })).join('') : '<p>You can own three at a time. Good ones pass down the family.</p>')
    + (S.biz.length < 3 ? '<h3>For sale</h3>' + BIZ.filter(b => year() >= b[3] && !S.biz.some(x => x.id === b[0])).map(b => opt(b[1], () => result(bizNew(b[0]), shops), { sub: b[5], end: gold(b[2]), off: S.gold < b[2] })).join('') : '<p>Three is as many as you can keep an eye on.</p>') + opt('Back', lifeMenu));
}
function shopOne(id) {
  const b = S.biz.find(x => x.id === id); if (!b) return shops(); const back = () => shopOne(id);
  open(bizName(b), () => `<p>${stars(b.lv)}, and about ${gold(bizYield(b))} a year. Its good name fades if you leave it alone.</p><div class="stat"><span>Good name</span><span>${b.rep}</span><div><i style="width:${b.rep}%"></i></div></div>` + opt('Run it yourself this year', () => result(bizTend(id), back), { sub: 'Good name', off: done('biz' + id) })
    + (b.lv < 5 ? opt('Expand', () => result(bizGrow(id), back), { sub: `To ${b.lv + 1} stars. Once a year`, end: gold(upCost(b)), off: S.gold < upCost(b) || done('grow' + id) }) : '') + opt('Sell it', () => result(bizSell(id), shops), { end: gold(bizWorth(b)) }) + opt('Back', shops));
}
// ---- everything kept between lives
function collection() {
  const n = RELICS.filter(r => META.relics[r.id]).length;
  open('Collection', () => opt('Achievements', achievements, { end: `${ACH.filter(a => META.ach[a[0]]).length} of ${ACH.length}` }) + opt('Past lives', yard, { end: String(META.graves.length) }) + `<h3>The cabinet: ${n} of ${RELICS.length} relics</h3><p>Relics come from expeditions, and stay for good. Find all three from one place, and every new life starts a little better.</p>`
    + DEST.map(d => `<div class="shelf"><b>${d.n}</b><small>${setDone(d) ? d.perk[2] : `All three: ${d.perk[2].toLowerCase()}`}</small><ul>${d.relics.map((r, i) => META.relics[d.id + i] ? `<li><i>${drawRelic(d.id + i)}</i>${esc(r)}</li>` : '<li class="gone"><i>?</i>Not found</li>').join('')}</ul></div>`).join(''));
}
// ---- the mirror
function mirror() {
  const set = (k, v) => () => { S.o = { ...S.o, [k]: v }; render(); save(); const t = $('db').scrollTop; mirror(); $('db').scrollTop = t; };
  const dots = (k, L, names) => `<div class="dots">${L.map((c, i) => { acts.push(set(k, i)); return `<button data-n="${acts.length - 1}" style="background:${c}" aria-label="${names} ${i + 1}" aria-pressed="${S.o[k] === i}"></button>`; }).join('')}${(() => { acts.push(set(k, null)); return `<button data-n="${acts.length - 1}" class="own" aria-pressed="${S.o[k] == null}">Natural</button>`; })()}</div>`;
  const tags = (k, L) => `<div class="tags">${L.map((c, i) => { acts.push(set(k, i)); return `<button data-n="${acts.length - 1}" aria-pressed="${(S.o[k] || 0) === i}">${c}</button>`; }).join('')}</div>`;
  open('The mirror', () => `<div class="glass">${mine('60 0 280 280')}</div>` + (S.age < 5 ? '<p>You are in a blanket. The blanket suits you. Come back when you are five.</p>' : (HAIRY.includes(S.sp) ? '<h3>Hair</h3>' + dots('hair', HAIR, 'Hair colour') + tags('cut', CUTS) : '') + '<h3>Clothes</h3>' + dots('wear', WEAR.map(w => w[0]), 'Clothes colour') + '<h3>Something extra</h3>' + tags('acc', ACCS) + '<h3>Complexion</h3>' + tags('tone', ['One', 'Two', 'Three'])));
}
// ---- the clan
function clanScreen() {
  const c = S.clan, go = f => () => result(f(), clanScreen);
  if (!c) return open(cap(CLAN[S.sp][0]), () => `<p>There are dues, dinners and grudges. Rise far enough and you could run it, as ${CLAN[S.sp][1]}.</p>` + opt('Join', go(clanAct.join), { off: done('clan') }));
  const top = c.r > 4, bar = (n, v) => `<div class="stat"><span>${n}</span><span>${v}</span><div><i style="width:${v}%"></i></div></div>`;
  open(cap(clanName()), () => `<p>You are ${c.r > 3 ? 'its ' + (top ? clanRank() : clanRank().toLowerCase()) : art(clanRank().toLowerCase())}.${top ? ' If they tire of you, or it dwindles away, you are out of the chair.' : ''}</p>` + bar(top ? 'Loyalty' : 'Your standing', c.st) + bar('Strength', c.pow)
    + (top ? '<h3>Rule, once a year</h3>' + [['hide', 'A quiet year', 'Good for your cover'], ['grow', 'Open the doors', 'Strength, but people notice'], ['peace', 'Make peace with another clan', 'Karma and cover'], ['war', 'Go to war with another clan', 'Gold and glory, or neither'], ['tax', 'Raise the dues', 'Gold, at the price of loyalty'], ['feast', 'Throw a feast', '4,000 gold. Loyalty and mood', S.gold < 4000]].map(([k, n, s, off]) => opt(n, go(clanAct[k]), { sub: s, off: off || done('clanrule') })).join('')
      : opt('Do it a favour', go(clanAct.favour), { sub: 'Standing', off: done('clan') }) + opt(`Pay tribute`, go(clanAct.tribute), { sub: 'Standing', end: gold(tribute()), off: done('clangold') || S.gold < tribute() }) + opt(c.r < 4 ? 'Ask to rise' : 'Challenge the leader', go(clanAct.rise), { sub: c.st < NEED[c.r] ? `Needs a standing of ${NEED[c.r]}` : c.r < 4 ? `To ${RANKS[c.r + 1].toLowerCase()}` : 'At midnight, with everybody watching', off: c.st < NEED[c.r] || done('clanrise') }))
    + opt('Leave the clan', go(clanAct.leave)) + opt('Back', people));
}
// ---- families
function families(id, back) {
  const L = META.lines, one = id && L[id];
  if (id) return open(`The ${one ? one.ln : S.ln}s`, () => {
    const m = one ? one.m : [], alive = S && !S.dead && S.line === id;
    const row = p => `<li class="stone"><i>${face(p, '110 50 180 180')}</i><div><b>${esc(p.n)}</b><small>${p.b} to ${p.b + p.a}. ${esc(cap(kindOf(p)))}.</small><small>${esc(cap(p.why))}.${p.w ? ` Married ${esc(p.w)}.` : ''}</small>${p.k.length ? `<small>Children: ${esc(p.k.join(', '))}.</small>` : ''}<small>Remembered as: ${esc(p.r)}</small></div></li>`;
    return `<p>The ${esc(one ? one.ln : S.ln)}s are ${repWord(one ? one.rep : 0)}.${one && one.ban.length ? ` Not welcome in ${esc(one.ban.join(', '))}.` : ''}</p><ol class="tree">${m.map(row).join('')}${alive ? `<li class="stone"><i>${mine('110 50 180 180')}</i><div><b>${esc(S.n)}</b><small>Born ${S.y0}. ${esc(cap(kindOf(S)))}.</small><small>Still going, at ${S.age}.</small></div></li>` : ''}</ol>`
      + (alive && S.hl.length ? '<h3>Heirlooms</h3>' + S.hl.map(h => `<div class="ach"><b>${esc(cap(h.n))}</b>${h.k === 'gold' ? gold(h.v) : `${esc(label(h.k))} +${h.v}`} for each new member of the family</div>`).join('') : '') + (!alive && !m.length ? '<p>Nobody yet.</p>' : '') + (back ? opt('Back', back) : Object.keys(L).filter(i => L[i].m.length).length > 1 || !alive ? opt('All families', () => families()) : '');
  }, !!back);
  const ids = Object.keys(L).filter(i => L[i].m.length).sort((a, b) => (L[b].t || 0) - (L[a].t || 0));
  open('Families', () => ids.length ? ids.map(i => opt(`The ${L[i].ln}s`, () => families(i), { sub: `${L[i].m.length} ${L[i].m.length === 1 ? 'life' : 'lives'}, from ${L[i].m[0].b}. ${cap(repWord(L[i].rep))}` })).join('') : '<p>No families yet. When a life ends, it is written down here, and its children carry the name on.</p>');
}
// ---- challenges
const challenges = () => open('Challenges', () => `<p>${Object.keys(META.chal).length} of ${CHAL.length} won. Taking one on starts a new life for it.</p>` + CHAL.map(c => opt(c[1], () => born(c[3].sp || '', c), { sub: c[2], end: META.chal[c[0]] ? 'Won' : '' })).join(''));
const yard = () => open('Graveyard', () => META.graves.length ? META.graves.map(g => `<div class="stone"><i>${face(g, '110 50 180 180')}</i><div><b>${esc(g.n)}</b><small>${esc(cap(kindOf(g)))}, ${g.a}${g.y ? `, born ${g.y}` : ''}. ${esc(cap(g.why))}.</small><small>${esc(g.r)}, ${gold(g.g)}</small></div></div>`).join('') : '<p>Nobody here yet. Give it time.</p>');
const help = () => open('How to play', () => '<p>Press Age up to live another year. Between birthdays, use the other buttons as much as you like; most things work once a year.</p><p><b>Your creature’s own stat</b> drains every year. Top it up under Powers, or bad things happen.</p><p><b>Cover</b> is how well you pass as human. If it runs out, a hunter comes. Lie low, use your powers, or move town.</p><p><b>The years</b> matter. Jobs, events and hunters change as the centuries go by, and you can choose when to be born.</p><p><b>Half-and-halfs</b> have the powers of two creatures, and two stats to look after.</p><p><b>Expeditions</b> and <b>businesses</b> are under Life. Relics are kept for good, even when you are not.</p><p><b>Clans</b> are under People. Do favours, rise through the ranks, and one day you may run it.</p><p>Have children and you can carry on as one of them when you die. They inherit your things, and your reputation.</p>');

// ---- title page
function home() { close(); $('game').hidden = true; $('start').hidden = false; theme('witch'); Sound.theme('witch'); $('resume').hidden = !(S && !S.dead); if (S && !S.dead) $('resume').textContent = `Continue as ${S.n}, ${S.age}`; if (newer) location.reload(); }
$('cards').innerHTML = Object.keys(SP).map(k => `<li><button data-sp="${k}" style="background:${SP[k].bg};--k:${SP[k].a}"><i>${drawScene(k, 3, 0, '80 20 240 240')}</i><span><b>${SP[k].n}</b>${SP[k].blurb}<em>Hexpectancy: ${SP[k].span.toLocaleString('en-GB')} years</em></span></button></li>`).join('');
$('cards').addEventListener('click', e => { const b = e.target.closest('[data-sp]'); if (b) born(b.dataset.sp); });
const begin = (sp, o) => { newLife(sp, o); artKey = ''; next(); };
function born(sp, ch) {
  const need = ch ? ch[3] : {}, all = Object.keys(SP), named = sp || pick(all), opts = (L, on) => L.map(([v, t]) => `<option value="${v}"${v === on ? ' selected' : ''}>${t}</option>`).join('');
  if (sp) theme(sp); const kinds = all.map(k => [k, SP[k].n]);
  open(ch ? ch[1] : SP[sp].n, () => `<p>${ch ? ch[2] : SP[sp].blurb}</p>${sp ? '' : `<label class="lab">Creature<select id="kind">${opts(need.y0 ? kinds.filter(k => SP[k[0]].span > 700) : kinds, named)}</select></label>`}<div class="two"><label class="lab">First name<input id="fn" maxlength="18" autocomplete="off" value="${pick(NAMES.first)}"></label><label class="lab">Family name<input id="lnm" maxlength="18" autocomplete="off" value="${pick(NAMES.last[named].split(' '))}"></label></div><div class="two"><label class="lab">Other half<select id="half">${opts([...(need.half ? [] : [['', 'None']]), ...kinds.filter(k => k[0] !== sp)], need.half ? all.find(k => k !== named) : '')}</select></label><label class="lab">Born in<select id="yy">${opts(STARTS.filter(y => !need.y0 || y === need.y0).map(y => [y, `${y}: ${ERAS[eraOf(y)][1]}`]), need.y0 || 2000)}</select></label></div><label class="lab">Known as<select id="pr"><option>she</option><option>he</option><option>they</option></select></label>`
    + (S && !S.dead ? `<p>This ends your current life as ${esc(S.n)}.</p>` : '') + opt('Be born', () => { const k = sp || $('kind').value; let h = $('half').value; if (h === k) h = need.half ? all.find(x => x !== k) : ''; begin(k, { n: $('fn').value.trim(), ln: $('lnm').value.trim(), pr: $('pr').value, sp2: h, y0: +$('yy').value, chal: ch ? ch[0] : null }); }));
}
$('random').onclick = () => { const sp = pick(Object.keys(SP)); S && !S.dead ? born(sp) : begin(sp, { y0: pick(STARTS), sp2: chance(.15) ? pick(Object.keys(SP)) : '' }); };
$('resume').onclick = next; $('fams').onclick = () => families(); $('chals').onclick = challenges; $('achs').onclick = collection;
function sounds() { for (const b of document.querySelectorAll('.snd')) { b.setAttribute('aria-pressed', Sound.on); b.querySelector('path:last-child').setAttribute('d', Sound.on ? 'M16 9a4 4 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11' : 'M16.500 9.500l5 5M21.500 9.500l-5 5'); } }
for (const b of document.querySelectorAll('.snd')) b.onclick = () => { Sound.toggle(); sounds(); };
sounds();

// ---- taking it along: installing, playing offline, new versions, and a code that carries a save from one copy to another
const HOME = 'https://nejat15.github.io/Hexpectancy/', installable = !!document.querySelector('link[rel=manifest]');
const standalone = () => matchMedia('(display-mode:standalone)').matches || navigator.standalone === true;
let asker = null, part = 0, kept = !installable ? '' : navigator.serviceWorker && window.caches ? (navigator.serviceWorker.controller ? 'yes' : 'wait') : 'no';
addEventListener('beforeinstallprompt', e => { e.preventDefault(); asker = e; });
addEventListener('appinstalled', () => { asker = null; });
const KEEP = { '': () => '', wait: () => `Saving the game on this device${part ? ': ' + part + '%' : ''}. Stay online until it’s done.`, yes: () => 'Saved on this device. Works without internet.', slow: () => 'Not saved on this device yet. It needs internet to finish, and tries again by itself.', no: () => 'This window can’t save the game, so it needs internet. Open the page in Safari or Chrome, and not in a private tab.' };
function keepNow(k) { if (k) kept = k; $('keep').textContent = KEEP[kept](); const n = $('kept'); if (n) n.textContent = KEEP[kept](); }
keepNow();
if (kept === 'wait' || kept === 'yes') {
  const SW = navigator.serviceWorker, mine = document.querySelector('meta[name=version]')?.content; let looking = false;
  const again = () => setTimeout(start, 12e3);
  const start = () => SW.register('sw.js', { updateViaCache: 'none' }).then(r => {
    const watch = w => w && w.addEventListener('statechange', () => { if (w.state === 'activated') keepNow('yes'); else if (w.state === 'redundant' && !r.active) { keepNow('slow'); again(); } });
    if (r.active) keepNow('yes'); watch(r.installing || r.waiting);
    if (looking) return; looking = true; r.addEventListener('updatefound', () => watch(r.installing));
    const look = () => { if (navigator.onLine !== false) r.update().catch(() => {}); };
    setInterval(look, 15 * 60e3); setTimeout(look, 45e3); addEventListener('visibilitychange', look); addEventListener('online', look);
  }).catch(() => { if (!SW.controller) { keepNow('slow'); again(); } });
  start();
  SW.addEventListener('message', e => {
    const m = e.data || {};
    if (m.keeping) { if (kept !== 'yes') { part = Math.round(m.n / m.of * 100); keepNow('wait'); } return; }
    if (!m.hex || m.hex === mine) return;
    newer = true; if ($('game').hidden && !dlg.open) location.reload(); // mid-life it waits, and is offered in the menu
  });
  navigator.storage?.persist?.()?.catch?.(() => {});
}

// the save as text: H1. and then squeezed JSON
const squeeze = async (bytes, S2) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(S2)).arrayBuffer());
async function pack() {
  const life = S && !S.dead ? { ...S, log: [S.log[0], ...S.log.slice(1).slice(-14)] } : null;
  const b = await squeeze(new TextEncoder().encode(JSON.stringify({ S: life, META })), new CompressionStream('deflate-raw'));
  return 'H1.' + btoa(Array.from(b, x => String.fromCharCode(x)).join(''));
}
// a code can come from anywhere, so nothing in it is trusted: no markup, only real numbers, only names the game knows
const tidy = v => typeof v === 'string' ? v.replace(/[<>"&]/g, '').slice(0, 600) : typeof v === 'number' ? (Number.isFinite(v) ? v : 0) : Array.isArray(v) ? v.slice(0, 400).map(tidy) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).filter(([k]) => /^[\w$]{1,24}$/.test(k) && k !== '__proto__').map(([k, x]) => [k, tidy(x)])) : v === true || v === false ? v : null;
const num = (o, ks) => ks.every(k => typeof o[k] === 'number');
function goodLife(L) {
  return !!L && Object.hasOwn(SP, L.sp) && num(L, ['age', 'h', 'm', 'w', 'l', 's', 'c', 'k', 'gold', 'grade', 'home', 'jail', 'uni', 'nid', 'look', 'gen', 'deg']) && !L.dead && ['n', 'ln', 'pr', 'town'].every(k => typeof L[k] === 'string')
    && L.home >= -1 && L.home < 4 && Array.isArray(L.items) && L.items.every(i => ITEMS.some(x => x[0] === i)) && ['used', 'seen', 'flags'].every(k => L[k] && typeof L[k] === 'object') && Array.isArray(L.fresh)
    && Array.isArray(L.ppl) && L.ppl.every(p => p && num(p, ['id', 'a', 'r']) && typeof p.n === 'string' && /^[a-z]+$/.test(p.role) && (p.sp === 'human' || Object.hasOwn(SP, p.sp)))
    && Array.isArray(L.log) && L.log.length && L.log.every(g => g && num(g, ['a']) && Array.isArray(g.l) && g.l.every(x => Array.isArray(x) && typeof x[0] === 'string'))
    && (!L.job || jobDef(L.job.id) && [0, 1, 2, 3].includes(L.job.lv) && num(L.job, ['y', 'p', 'raise'])) && (!L.ail || typeof L.ail.n === 'string' && num(L.ail, ['y'])) && (!L.ev || L.ev.trip && DEST.some(d => d.id === L.ev.trip) && Array.isArray(L.ev.order) && L.ev.order.length === 4 && L.ev.order.every(i => [0, 1, 2, 3].includes(i)) && num(L.ev, ['step', 'got', 'lost', 'gold']) && [0, 1, 2, 3].includes(L.ev.step) || L.ev.hunter && typeof L.ev.n === 'string' || Object.hasOwn(EVID, L.ev.i));
}
// the parts that came with later versions: keep what makes sense, drop the rest
function neat(L) {
  const int = (o, max) => Object.fromEntries(Object.entries(o || {}).filter(([k, v]) => ['tone', 'hair', 'cut', 'wear', 'acc'].includes(k) && Number.isInteger(v) && v >= 0 && v < max)), txt = v => typeof v === 'string' ? v : '';
  L.sp2 = Object.hasOwn(SP, L.sp2 || '') && L.sp2 !== L.sp ? L.sp2 : ''; L.o = int(L.o, 12); if (!Number.isInteger(L.y0)) delete L.y0; if (!Number.isFinite(L.s2)) L.s2 = 75; L.st = L.st && typeof L.st === 'object' ? Object.fromEntries(Object.entries(L.st).filter(([, v]) => Number.isFinite(v))) : {};
  if (!L.clan || !num(L.clan, ['r', 'st', 'pow']) || ![0, 1, 2, 3, 4, 5].includes(L.clan.r)) L.clan = null; L.hl = (Array.isArray(L.hl) ? L.hl : []).filter(h => h && txt(h.n) && ['h', 'm', 'w', 'l', 's', 'c', 'gold'].includes(h.k) && num(h, ['v'])).slice(0, 6); L.biz = (Array.isArray(L.biz) ? L.biz : []).filter((b, i, A) => b && BIZ.some(x => x[0] === b.id) && num(b, ['rep', 'y']) && [1, 2, 3, 4, 5].includes(b.lv) && A.findIndex(x => x && x.id === b.id) === i).slice(0, 3); L.line = txt(L.line); L.chal = txt(L.chal); for (const p of L.ppl) if (!Object.hasOwn(SP, p.sp2 || '')) p.sp2 = ''; return L;
}
function neatLines(M) {
  const out = {}; for (const [id, L] of Object.entries(M && typeof M === 'object' ? M : {}).slice(0, 12)) if (/^\w{2,24}$/.test(id) && L && typeof L.ln === 'string' && Number.isFinite(L.rep) && Array.isArray(L.m)) out[id] = { ln: L.ln, rep: L.rep, t: +L.t || 0, ban: (Array.isArray(L.ban) ? L.ban : []).filter(t => TOWNS.includes(t)), m: L.m.filter(p => p && Object.hasOwn(SP, p.sp) && num(p, ['b', 'a', 'look']) && ['n', 'why', 'r'].every(k => typeof p[k] === 'string')).map(p => neat({ ...p, ppl: [], w: typeof p.w === 'string' ? p.w : '', k: (Array.isArray(p.k) ? p.k : []).filter(x => typeof x === 'string') })) }; return out;
}
async function unpack(t) {
  const m = /H1\.([A-Za-z0-9+/=]+)/.exec(t.replace(/\s+/g, '')); if (!m) return null;
  try {
    const raw = await squeeze(Uint8Array.from(atob(m[1]), c => c.charCodeAt(0)), new DecompressionStream('deflate-raw')); if (raw.length > 4e6) return null;
    const o = tidy(JSON.parse(new TextDecoder().decode(raw))), M = o.META; if (!M || typeof M !== 'object') return null;
    return { S: goodLife(o.S) ? neat(o.S) : null, META: { ach: M.ach || {}, done: M.done || {}, chal: M.chal || {}, relics: M.relics || {}, lines: neatLines(M.lines), graves: (Array.isArray(M.graves) ? M.graves : []).filter(g => g && Object.hasOwn(SP, g.sp) && num(g, ['a', 'g', 'look']) && ['n', 'why', 'r'].every(k => typeof g[k] === 'string')) } };
  } catch (e) { return null; }
}
// graves and achievements from both copies are kept. The life in the code replaces the one here only if the player says so
function join(o, life) {
  for (const a of ACH) if (o.META.ach[a[0]]) META.ach[a[0]] = 1;
  for (const k in SP) if (o.META.done[k]) META.done[k] = 1;
  for (const c of CHAL) if (o.META.chal[c[0]]) META.chal[c[0]] = 1;
  for (const r of RELICS) if (o.META.relics[r.id]) META.relics[r.id] = 1;
  for (const i in o.META.lines) if (!META.lines[i] || META.lines[i].m.length < o.META.lines[i].m.length) META.lines[i] = o.META.lines[i];
  const id = g => [g.n, g.sp, g.a, g.look].join(), have = new Set(META.graves.map(id));
  META.graves = [...META.graves, ...o.META.graves.filter(g => !have.has(id(g)))].slice(0, 40);
  if (life && o.S) { S = o.S; mend(); artKey = ''; } save();
}
function carry() {
  const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1, after = 'After that it works without internet, and gets every new version by itself whenever you’re online.';
  open('Take it with you', () => (!installable ? `<p>The version you can install is on its own page: <a href="${HOME}" target="_blank" rel="noopener">nejat15.github.io/Hexpectancy</a>. Bring your save along with the code below.</p>`
    : standalone() ? '<p>You’re playing the installed game. It gets every new version by itself whenever you’re online.</p>'
    : asker ? `<p>Install it like any other app. ${after}</p>` + opt('Install', async () => { const q = asker; asker = null; q.prompt(); await q.userChoice; carry(); })
    : `<p>${ios ? 'Tap the Share button in Safari, then Add to Home Screen. Open it from there once while you’re online, so it can save itself.' : 'Open your browser’s menu and pick Install, or Add to Home screen.'} ${after}</p>`)
    + (installable ? `<p id="kept" role="status">${KEEP[kept]()}</p>` : '')
    + '<h3>Your save</h3><p>Every copy of the game keeps its own save. Copy yours as a code here, and paste it there.</p><textarea id="code" rows="3" spellcheck="false" placeholder="Paste a code here" aria-label="Save code"></textarea><p id="note" role="status"></p>'
    + opt('Copy my save', async () => { const box = $('code'), t = await pack(); box.value = t; box.select(); let ok = false; try { await navigator.clipboard.writeText(t); ok = true; } catch (e) { try { ok = document.execCommand('copy'); } catch (x) {} } $('note').textContent = ok ? 'Copied. Paste it into the other copy of the game.' : 'Copy the code from the box, all of it.'; })
    + opt('Load this code', async () => {
      const o = await unpack($('code').value); if (!o) { $('note').textContent = 'That code doesn’t work. Copy it again, all of it.'; return; }
      const ok = life => { join(o, life); home(); if (life && o.S) next(); };
      if (o.S && S && !S.dead) open('Two lives', () => `<p>The code holds the life of ${esc(o.S.n)} ${esc(o.S.ln)}, ${o.S.age}. You are in the middle of being ${esc(S.n)} ${esc(S.ln)}, ${S.age}. Only one can carry on.</p>` + opt(`Carry on as ${o.S.n}`, () => ok(true)) + opt(`Stay ${S.n}`, () => ok(false), { sub: 'Graves and achievements from the code are still added' }));
      else ok(true);
    }));
}
$('get').onclick = carry;

function boot(d) {
  if (!d || !d.META) { try { d = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { d = null; } }
  if (d && d.META) { META = d.META; S = d.S; mend(); }
  home(); if (d && d.playing && S && !S.dead) next();
}
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => ({ ...state(), playing: !$('game').hidden }));
if (hot && hot.ready) hot.ready(boot); else boot(hot && hot.data);
window.started = true; if (/[?&]again=/.test(location.search)) try { history.replaceState(null, '', location.pathname); } catch (e) {}
}

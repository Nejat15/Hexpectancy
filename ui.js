{
const $ = i => document.getElementById(i), esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const dlg = $('dlg'), KEY = 'not-quite-mortal';
let newer = false, acts = [], locked = false, artKey = '';

// ---- saving: this browser only
const state = () => ({ S, META });
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state())); } catch (e) {} };
function theme(sp) { const D = SP[sp], r = document.documentElement.style; r.setProperty('--bg', D.bg); r.setProperty('--pale', D.pale); r.setProperty('--ink', D.ink); r.setProperty('--a', D.a); document.querySelector('meta[name=theme-color]')?.setAttribute('content', D.bg); }

// ---- dialogs. Buttons call acts[n]
const opt = (label, fn, o = {}) => { acts.push(fn); return `<button class="opt" data-n="${acts.length - 1}"${o.off ? ' disabled' : ''}><span>${esc(label)}${o.sub ? `<small>${esc(o.sub)}</small>` : ''}${o.bar != null ? `<div class="mini"><i style="width:${o.bar}%"></i></div>` : ''}</span>${o.end ? `<em>${esc(o.end)}</em>` : ''}</button>`; };
function open(title, build, lock) {
  acts = []; locked = !!lock; $('dt').textContent = title; $('db').innerHTML = build(); $('dx').hidden = locked;
  if (!dlg.open) dlg.showModal(); $('db').scrollTop = 0; const f = $('db').querySelector('button:not(:disabled),input'); if (f && lock) f.focus({ preventScroll: true });
}
const close = () => { if (dlg.open) dlg.close(); };
$('db').addEventListener('click', e => { const b = e.target.closest('[data-n]'); if (b) acts[+b.dataset.n](); });
$('dx').onclick = close; dlg.addEventListener('cancel', e => { if (locked) e.preventDefault(); });
dlg.addEventListener('click', e => { if (e.target === dlg && !locked) close(); });
dlg.addEventListener('close', () => { if (S && S.ev && !$('game').hidden) next(); });

const label = k => ({ h: 'Health', m: 'Mood', w: 'Wits', l: 'Looks', s: SP[S.sp].stat, c: 'Cover', gold: 'gold' })[k];
function result(r, back) {
  render(); save(); if (!r) return;
  const last = S.log[S.log.length - 1], t = r.t || (last && last.l.length ? last.l[last.l.length - 1][0] : '');
  const ach = S.fresh.length ? `<p><b>Achievement: ${S.fresh.map(esc).join(', ')}</b></p>` : ''; S.fresh = [];
  open(S.dead ? 'Oh dear' : 'So', () => `<p>${esc(t)}</p>` + (r.d.length ? `<ul class="del">${r.d.map(([k, v]) => `<li class="${v > 0 ? 'good' : 'bad'}">${esc(label(k))} ${v > 0 ? '+' : '−'}${Math.abs(v).toLocaleString('en-GB')}</li>`).join('')}</ul>` : '') + ach + opt('Carry on', () => { if (S.dead || S.ev) next(); else if (back) back(); else close(); }), true);
}
// shows whatever is waiting: an event, a death, or nothing
function next() {
  render(); save();
  if (S.dead) return death();
  if (S.ev) { const v = eventView(); return open(v.danger ? 'A hunter' : `Age ${S.age}`, () => `<p>${esc(v.t)}</p>` + v.c.map((c, i) => opt(c, () => result(choose(i)))).join(''), true); }
  close();
}
function death() {
  finish(); render(); save(); const k = heirs();
  open('The end', () => `<div class="pic">${drawScene(S.sp, stageOf(S.age, S.sp), S.look)}</div><p><b>${esc(S.n)} ${esc(S.ln)}</b>, ${esc(spName(S.sp).toLowerCase())}, ${esc(S.dead.why)} at the age of ${S.age}. ${S.gold > 0 ? `Left behind ${gold(S.gold)}.` : 'Left behind some excellent stories.'}</p><p>Remembered as: <b>${esc(S.dead.ribbon)}</b></p>`
    + (k.length ? '<h3>Carry on as your child</h3>' + k.map(p => opt(`${p.n}, ${p.a}`, () => { playHeir(p.id); artKey = ''; next(); }, { sub: spName(p.sp) })).join('') : '') + '<h3>Or start again</h3>' + opt('Be born as something else', home), true);
}

// ---- main screen
const icon = { work: 'M4 8h16v11H4zM9 8V5h6v3M4 13h16', people: 'M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2 20c0-4 3-6 6-6s6 2 6 6M16 11a3 3 0 1 0-1-5.800M17 14c3 .500 5 2.500 5 6', power: 'M13 2L5 14h6l-1 8 9-13h-6z', life: 'M20 14.500A8.500 8.500 0 1 1 9.500 4a7 7 0 0 0 10.500 10.500z' };
function render() {
  theme(S.sp); $('start').hidden = true; $('game').hidden = false;
  const st = stageOf(S.age, S.sp), ak = [S.sp, st, S.look].join(); if (ak !== artKey) { $('art').innerHTML = drawScene(S.sp, st, S.look); artKey = ak; }
  $('nm').textContent = `${S.n} ${S.ln}`;
  $('sub').textContent = `${spName(S.sp)}, ${S.age}. ${S.jail ? 'In the Under-Gaol' : S.job ? title() : S.uni ? 'At university' : S.age < 6 ? 'Mostly naps' : S.age < 18 ? 'At school' : 'Between jobs'}`;
  $('gold').textContent = gold(S.gold);
  $('bars').innerHTML = ['h', 'm', 's', 'c', 'w', 'l'].map(k => `<div class="${S[k] < 25 && 'hsc'.includes(k) ? 'low' : ''}"><dt><span>${label(k)}</span><span>${S[k]}</span></dt><dd><i style="width:${S[k]}%"></i></dd></div>`).join('');
  $('log').innerHTML = S.log.filter(g => g.l.length).map(g => `<section><h3>${g.a === 0 ? 'Born' : 'Age ' + g.a}</h3>${g.l.map(([t, c]) => `<p class="${esc(c)}">${esc(t)}</p>`).join('')}</section>`).join('');
  const D = SP[S.sp], canSkip = D.skip && S.age >= 30 && !S.jail;
  const b = (id, t) => `<button data-a="${id}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icon[id]}"/></svg>${t}</button>`;
  $('dock').innerHTML = (canSkip ? `<button id="skip" data-a="skip">${D.skip}</button>` : '') + b('work', S.jail ? 'Gaol' : S.age < 18 ? 'School' : 'Work') + b('people', 'People') + `<button class="age" data-a="age">Age up<small>to ${S.age + 1}</small></button>` + b('power', 'Powers') + b('life', 'Life');
  $('log').scrollTop = $('log').scrollHeight;
}
$('dock').addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) ({ age: () => { ageUp(); next(); }, skip: () => { skip(); next(); }, work, people, power: powers, life: lifeMenu })[b.dataset.a](); });
$('menu').onclick = () => open('Menu', () => opt('Achievements', achievements) + opt('Graveyard', yard) + opt('How to play', help) + opt(newer ? 'Start the new version' : 'Download, and move your save', newer ? () => location.reload() : carry, { sub: newer ? 'Your life carries on where it is' : '' }) + opt('Back to the title page', home, { sub: 'This life is kept until you start another' }));
document.addEventListener('keydown', e => { if (e.key === ' ' && !dlg.open && !$('game').hidden && !e.target.closest('button,input,select')) { e.preventDefault(); ageUp(); next(); } });

// ---- sheets
const done = k => !!S.used[k];
function work() {
  if (S.jail) return open('The Under-Gaol', () => `<p>${S.jail} ${S.jail === 1 ? 'year' : 'years'} left. The food is grey and so is the warder.</p>` + opt('Behave', () => result(behave()), { sub: 'May shorten the sentence', off: done('jail') }) + opt('Try to escape', () => result(escape()), { sub: 'Two more years if you’re caught', off: done('jail') }));
  if (S.age < 6) return open('School', () => '<p>You start school at six. For now, your job is napping.</p>');
  if (S.age < 18) return open('School', () => `<p>Your marks are at ${S.grade} out of 100.</p>` + opt('Study hard', () => result(study()), { off: done('study') }) + opt('Slack off', () => result(slack()), { off: done('study') }) + opt('Join a club', () => result(club()), { off: done('club'), sub: 'You may make a friend' }));
  open('Work', () => {
    let h = '';
    if (S.job) h += `<p>${esc(title())}, on ${gold(pay())} a year. Your boss rates you ${S.job.p} out of 100.</p>` + opt('Work harder', () => result(workHard()), { off: done('hard') }) + opt('Ask for a raise', () => result(askRaise()), { off: done('raise') }) + opt('Resign', () => result(quit()));
    if (S.uni) h += `<p>You are at university, with ${S.uni} ${S.uni === 1 ? 'year' : 'years'} to go.</p>`;
    else if (!S.deg) h += '<h3>Study</h3>' + opt('Apply to university', () => result(enrol()), { off: done('uni'), sub: 'Four years. Needed for medicine, law and teaching', end: '1,500 gold a year' });
    const L = JOBS.filter(j => (!j[5] || j[5] === S.sp) && !(S.job && S.job.id === j[0])).sort((a, b) => !!b[5] - !!a[5]);
    return h + '<h3>Vacancies</h3>' + L.map(j => { const n = jobNeeds(j); return opt(j[1][0], () => result(apply(j[0])), { off: done('job' + j[0]) || !canJob(j), sub: (n ? 'Needs ' + n : 'No experience needed') + (j[3] >= 3 ? '. Hard on your cover' : ''), end: gold(j[2]) }); }).join('');
  });
}
function powers() {
  open(`${SP[S.sp].n} powers`, () => `<p>${esc(SP[S.sp].blurb)}</p>` + POW[S.sp].map((p, i) => opt(p[0], () => result(power(i), powers), { off: done('p' + i) || S.age < p[2] || S.gold < (p[4] || 0) || S.jail > 0, sub: S.age < p[2] ? `From age ${p[2]}` : done('p' + i) ? 'Done this year' : p[1] })).join(''));
}
function people() {
  const order = { spouse: 0, partner: 1, child: 2, mother: 3, father: 3, parent: 3, sibling: 4, friend: 5, pet: 6, ex: 7 }, L = S.ppl.filter(p => p.alive).sort((a, b) => order[a.role] - order[b.role]);
  open('People', () => (S.age >= 18 && !partner() && !S.jail ? opt('Look for love', () => result(findLove(), people), { off: done('love') }) : '') + (S.age >= 5 && !S.jail ? opt('Make a new friend', () => result(life.friend(), people), { off: done('friend') }) : '') + (L.length ? '<h3>Your people</h3>' : '<p>There is nobody around just now.</p>')
    + L.map(p => opt(p.n, () => one(p.id), { bar: p.r, sub: `${cap(p.role)}, ${p.pet || spName(p.sp).toLowerCase()}, ${p.a}${p.knows ? '' : '. Doesn’t know what you are'}` })).join(''));
}
function one(id) {
  const p = S.ppl.find(q => q.id === id); if (!p) return people(); const A = relActions(p);
  open(p.n, () => `<p>Your ${esc(p.role)}: ${esc(p.pet || spName(p.sp).toLowerCase())}, aged ${p.a}. You get on ${p.r > 80 ? 'wonderfully' : p.r > 55 ? 'well' : p.r > 30 ? 'all right' : 'badly'}.</p>` + (S.jail ? '<p>You can’t see anyone from the Under-Gaol.</p>' : S.age < 3 ? '<p>You are too small to do much but stare.</p>' : A.length ? A.map(([k, t, off]) => opt(t, () => result(rel(id, k), () => one(id)), { off: off || done(k + id) })).join('') : '<p>You don’t speak any more.</p>') + opt('Back to everyone', people));
}
function lifeMenu() {
  if (S.jail) return open('Life', () => '<p>Not a lot on in the Under-Gaol. Try the Gaol button.</p>');
  if (S.age < 5) return open('Life', () => '<p>You are very small. Come back when you can do up a button.</p>');
  const o = (k, t, sub, cost, min) => S.age < (min || 0) ? '' : opt(t, () => result(life[k](), lifeMenu), { off: done(k) || S.gold < (cost || 0), sub: done(k) ? 'Done this year' : sub, end: cost ? gold(cost) : '' });
  open('Life', () => '<h3>Look after yourself</h3>' + o('walk', 'Night walks', 'Health and mood') + o('read', 'Read forbidden books', 'Wits') + o('groom', 'Makeover', 'Looks, usually', 200, 13) + o('heal', 'See a healer', S.ail ? `Treat your ${S.ail.n}` : 'Health', 600)
    + '<h3>Out and about</h3>' + o('low', 'Lie low', 'Improves cover, dull') + o('move', 'Move to another town', 'Big boost to cover, hard on friendships', 1500, 18) + o('trip', 'Take a holiday', 'Mood', 2500, 18) + o('pet', `Adopt a pet`, cap(SP[S.sp].pet), 300) + o('charity', 'Give to charity', 'Good karma', 1000, 16)
    + '<h3>Spend and misbehave</h3>' + (S.age >= 18 ? opt('Homes', homes) : '') + opt('Curiosity shop', shop) + (S.age >= 13 ? opt('Crime', crimes) : ''));
}
const homes = () => open('Homes', () => `<p>${S.home >= 0 ? `You live in: ${esc(SP[S.sp].homes[S.home].toLowerCase())}.` : 'You don’t own a home yet.'}</p>` + SP[S.sp].homes.map((n, i) => { const c = HOMECOST[i] - (S.home >= 0 ? HOMECOST[S.home] * .8 : 0); return opt(n, () => result(buyHome(i), homes), { off: S.home >= i || S.gold < c, end: S.home === i ? 'Yours' : S.home > i ? '' : gold(c), sub: ['A start', 'A bit happier each year', 'Happier each year', 'Happiest, and the envy of your kind'][i] }); }).join('') + opt('Back', lifeMenu));
const shop = () => open('Curiosity shop', () => ITEMS.map(it => { const own = S.items.includes(it[0]); return opt(it[1], () => result(buyItem(it[0]), shop), { off: own || S.gold < it[2], sub: it[3], end: own ? 'Yours' : gold(it[2]) }); }).join('') + opt('Back', lifeMenu));
const crimes = () => open('Crime', () => '<p>One a year. If you are caught as an adult, the Quiet Tribunal is not lenient.</p>' + CRIMES.map((c, i) => S.age < c[1] ? '' : opt(c[0], () => result(crime(i)), { off: done('crime'), sub: ['Low risk', 'Some risk', 'High risk', 'Madness'][i], end: 'up to ' + gold(c[4]) })).join('') + opt('Back', lifeMenu));
const achievements = () => open('Achievements', () => `<p>${Object.keys(META.ach).length} of ${ACH.length} found.</p>` + ACH.map(a => `<div class="ach ${META.ach[a[0]] ? '' : 'off'}"><b>${META.ach[a[0]] ? 'Found: ' : ''}${a[1]}</b>${a[2]}</div>`).join(''));
const yard = () => open('Graveyard', () => META.graves.length ? META.graves.map(g => `<div class="stone"><i>${drawScene(g.sp, stageOf(g.a, g.sp), g.look, '110 50 180 180')}</i><div><b>${esc(g.n)}</b><small>${esc(spName(g.sp))}, ${g.a}. ${esc(cap(g.why))}.</small><small>${esc(g.r)}, ${gold(g.g)}</small></div></div>`).join('') : '<p>Nobody here yet. Give it time.</p>');
const help = () => open('How to play', () => '<p>Press Age up to live another year. Between birthdays, use the other buttons as much as you like; most things work once a year.</p><p><b>Your creature’s own stat</b> drains every year. Top it up under Powers, or bad things happen.</p><p><b>Cover</b> is how well you pass as human. If it runs out, a hunter comes. Lie low, use your powers, or move town.</p><p>Have children and you can carry on as one of them when you die.</p>');

// ---- title page
function home() { close(); $('game').hidden = true; $('start').hidden = false; theme('witch'); $('resume').hidden = !(S && !S.dead); if (S && !S.dead) $('resume').textContent = `Continue as ${S.n}, ${S.age}`; if (newer) location.reload(); }
$('cards').innerHTML = Object.keys(SP).map((k, i) => `<li><button data-sp="${k}" style="background:${SP[k].bg};--k:${SP[k].a}"><i>${drawScene(k, 3, [0, 0, 0, 0, 0, 0, 0, 0][i], '80 20 240 240')}</i><span><b>${SP[k].n}</b>${SP[k].blurb}<em>Hexpectancy: ${SP[k].span} years</em></span></button></li>`).join('');
$('cards').addEventListener('click', e => { const b = e.target.closest('[data-sp]'); if (b) born(b.dataset.sp); });
const begin = (sp, o) => { newLife(sp, o); artKey = ''; next(); };
function born(sp) {
  theme(sp);
  open(SP[sp].n, () => `<p>${SP[sp].blurb}</p><div class="two"><label class="lab">First name<input id="fn" maxlength="18" autocomplete="off" value="${pick(NAMES.first)}"></label><label class="lab">Family name<input id="lnm" maxlength="18" autocomplete="off" value="${pick(NAMES.last[sp].split(' '))}"></label></div><label class="lab">Known as<select id="pr"><option>she</option><option>he</option><option>they</option></select></label>`
    + (S && !S.dead ? `<p>This ends your current life as ${esc(S.n)}.</p>` : '') + opt('Be born', () => begin(sp, { n: $('fn').value.trim(), ln: $('lnm').value.trim(), pr: $('pr').value })));
}
$('random').onclick = () => { const sp = pick(Object.keys(SP)); S && !S.dead ? born(sp) : begin(sp); };
$('resume').onclick = next; $('yard1').onclick = yard;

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
    && (!L.job || jobDef(L.job.id) && [0, 1, 2, 3].includes(L.job.lv) && num(L.job, ['y', 'p', 'raise'])) && (!L.ail || typeof L.ail.n === 'string' && num(L.ail, ['y'])) && (!L.ev || L.ev.hunter && typeof L.ev.n === 'string' || L.ev.i in EVID);
}
async function unpack(t) {
  const m = /H1\.([A-Za-z0-9+/=]+)/.exec(t.replace(/\s+/g, '')); if (!m) return null;
  try {
    const raw = await squeeze(Uint8Array.from(atob(m[1]), c => c.charCodeAt(0)), new DecompressionStream('deflate-raw')); if (raw.length > 4e6) return null;
    const o = tidy(JSON.parse(new TextDecoder().decode(raw))), M = o.META; if (!M || typeof M !== 'object') return null;
    return { S: goodLife(o.S) ? o.S : null, META: { ach: M.ach || {}, done: M.done || {}, graves: (Array.isArray(M.graves) ? M.graves : []).filter(g => g && Object.hasOwn(SP, g.sp) && num(g, ['a', 'g', 'look']) && ['n', 'why', 'r'].every(k => typeof g[k] === 'string')) } };
  } catch (e) { return null; }
}
// graves and achievements from both copies are kept. The life in the code replaces the one here only if the player says so
function join(o, life) {
  for (const a of ACH) if (o.META.ach[a[0]]) META.ach[a[0]] = 1;
  for (const k in SP) if (o.META.done[k]) META.done[k] = 1;
  const id = g => [g.n, g.sp, g.a, g.look].join(), have = new Set(META.graves.map(id));
  META.graves = [...META.graves, ...o.META.graves.filter(g => !have.has(id(g)))].slice(0, 40);
  if (life && o.S) { S = o.S; artKey = ''; } save();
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
}

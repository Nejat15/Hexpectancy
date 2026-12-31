{
const $ = i => document.getElementById(i), esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const dlg = $('dlg'), KEY = 'not-quite-mortal';
let newer = false, acts = [], locked = false, artKey = '';

// ---- saving: this browser only
const state = () => ({ S, META });
const save = () => { const t = () => localStorage.setItem(KEY, JSON.stringify(state())); try { t(); } catch (e) { try { localStorage.removeItem(YEARS); snaps = []; t(); } catch (e2) {} } };   // the life matters more than its old years
// the years that the clock can be turned back to, for this life only
const YEARS = KEY + '-years', lifeId = () => [S.n, S.ln, S.y0, S.look, S.gen].join('/'); let snaps = null;
const kept4 = () => { if (!snaps) { try { snaps = JSON.parse(localStorage.getItem(YEARS) || '[]'); } catch (e) {} if (!Array.isArray(snaps)) snaps = []; snaps = snaps.filter(x => x && typeof x.j === 'string' && Number.isFinite(x.a)); } return S ? snaps.filter(x => x.id === lifeId()) : []; };
function keepYear() { if (!canRewind() || S.dead || S.ev) return; let L = keepSnaps([...kept4().filter(x => x.a < S.age), { id: lifeId(), a: S.age, y: year(), j: JSON.stringify(S) }]); while (L.length > 1 && L.reduce((n, x) => n + x.j.length, 0) > 1e6) L.shift(); snaps = L; try { localStorage.setItem(YEARS, JSON.stringify(L)); } catch (e) { snaps = L.slice(-2); try { localStorage.setItem(YEARS, JSON.stringify(snaps)); } catch (e2) { localStorage.removeItem(YEARS); } } }
const canTurn = () => canRewind() && kept4().some(x => x.a < S.age || S.dead);
function clock(back) {
  open('Turn back the clock', () => '<p>Pick a year. Everything since then won’t have happened, and nobody will remember it, except perhaps the cat. A life that has been turned back can’t win a challenge.</p>' + kept4().filter(x => x.a < S.age || S.dead).reverse().map(x => opt(`Age ${x.a}`, () => { let ok = false; try { ok = goodLife(JSON.parse(x.j)); } catch (e) {} if (!ok) return back(); rewind(x.j); snaps = kept4().filter(q => q.a < x.a); artKey = ''; next(); }, { end: String(x.y) })).join('') + opt('Back', back), !!S.dead);
}
function theme(sp) { const D = typeof sp === 'string' ? SP[sp] : sp, r = document.documentElement.style; r.setProperty('--bg', D.bg); r.setProperty('--pale', D.pale); r.setProperty('--ink', D.ink); r.setProperty('--a', D.a); document.querySelector('meta[name=theme-color]')?.setAttribute('content', D.bg); }

// ---- dialogs. Buttons call acts[n]
const opt = (label, fn, o = {}) => { acts.push(fn); return `<button class="opt${o.quiet ? ' quiet' : ''}" data-n="${acts.length - 1}"${o.off ? ' disabled' : ''}><span>${esc(tx(label))}${o.sub ? `<small>${esc(tx(o.sub))}</small>` : ''}${o.bar != null ? `<div class="mini"><i style="width:${o.bar}%"></i></div>` : ''}</span>${o.end ? `<em>${esc(o.end)}</em>` : ''}</button>`; };
function open(title, build, lock, wide) {
  dlg.classList.toggle('wide', !!wide);
  acts = []; locked = !!lock; $('dt').textContent = title; $('db').innerHTML = build(); $('dx').hidden = locked;
  if (!dlg.open) dlg.showModal(); $('db').scrollTop = 0; const f = $('db').querySelector('button:not(:disabled),input'); if (f && lock) f.focus({ preventScroll: true });
}
const note = () => $('note') || document.createElement('p');   // the window may have closed while we waited
const close = () => { if (dlg.open) dlg.close(); };
$('db').addEventListener('click', e => { const b = e.target.closest('[data-n]'); if (b && acts[+b.dataset.n]) { Sound.fx('tap'); acts[+b.dataset.n](); } });
$('dx').onclick = close; dlg.addEventListener('cancel', e => { if (locked) e.preventDefault(); });
dlg.addEventListener('click', e => { if (e.target === dlg && !locked) close(); });
dlg.addEventListener('close', () => { if (S && S.ev && !$('game').hidden) next(); });

const label = k => ({ h: 'Health', m: 'Mood', w: 'Wits', l: 'Looks', s: SP[S.sp].stat, s2: S.sp2 && SP[S.sp2].stat, c: 'Cover', gold: 'Money', fav: 'Favour', pc: 'Peace', rs: 'Your name', wd: 'The warder’s opinion' })[k] || SHOW[k] && SHOW[k][0];
const face = (p, box) => drawScene(p.sp, stageOf(p.a, p.sp, p.sp2), p.look, box, { ...(p.o || {}), sp2: p.sp2 }), mine = (box, mask) => drawScene(mask ? 'human' : S.sp, stageNow(), S.look, box, { ...S.o, sp2: mask ? '' : S.sp2, era: S.af || S.jail ? null : era(), land: S.af ? S.af.at : S.jail ? 'gaol' : '' });
function result(r, back) {
  render(); save(); if (!r) return;
  const last = S.log[S.log.length - 1], t = r.t || (last && last.l.length ? last.l[last.l.length - 1][0] : '');
  const sum = r.d.reduce((n, [k, v]) => n + (k === 'gold' ? Math.sign(v) * 4 : v), 0); Sound.fx(S.fresh.length ? 'win' : sum > 2 ? 'good' : sum < -2 ? 'bad' : 'tap');
  const ach = S.fresh.length ? `<p><b>Achievement: ${S.fresh.map(esc).join(', ')}</b></p>` : ''; S.fresh = [];
  open(S.dead && !S.af ? 'Oh dear' : 'So', () => `<p>${esc(t)}</p>` + (r.d.length ? `<ul class="del">${r.d.map(([k, v]) => `<li class="${v > 0 ? 'good' : 'bad'}">${k === 'gold' ? `${v > 0 ? '+' : '−'}${esc(gold(Math.abs(v)))}` : `${esc(label(k))} ${v > 0 ? '+' : '−'}${Math.abs(v).toLocaleString('en-GB')}`}</li>`).join('')}</ul>` : '') + ach + opt('Carry on', () => { if (S.dead || S.ev) next(); else if (back) back(); else close(); }), true);
}
// a mini-game, or the dice for anyone who would rather not
function byHand(name, label, sub, play, then, back) {
  open(name, () => opt(label, () => { open(name, () => '<div id="play"></div>', true); play($('play'), w => then(w)); }, { sub }) + opt('Leave it to luck', () => then(undefined), { sub: 'The dice decide' }) + opt('Back', back), true);
}
// shows whatever is waiting: an event, a death, or nothing
function next() {
  render(); save();
  if (S.dead && !going()) return death();
  if (S.ev) { const v = eventView(); if (S.ev.trip) { const id = S.ev.trip, camp = S.ev.camp; return open(v.title, () => `<div class="pic place">${drawPlace(id)}</div><p>${esc(v.t)}</p>` + v.c.map((c, i) => opt(c, () => { const r = choose(i); camp && !i ? next() : result(r); }, { sub: v.sub ? v.sub[i] : i ? 'Keep what you have found' : `Health ${S.h}. Two bad turns and you limp home` })).join(''), true); }
    return open(v.danger ? (isHuman() ? 'A visitor' : 'A hunter') : v.close ? 'A close call' : v.q && QEV[S.ev.q].n ? QEV[S.ev.q].n : S.af ? AFTER[S.af.at].n : S.jail ? 'The Under-Gaol' : `Age ${S.age}`, () => `<p>${esc(v.t)}</p>` + v.c.map((c, i) => opt(c, () => v.danger && !i ? byHand('Fight', 'Fight them yourself', 'Best of three, by timing', (el, done) => Games.fight(el, (S.h + (S.sp2 ? Math.max(S.s, S.s2) : S.s)) / 200, S.ev.n.split(' ')[0], done), w => result(choose(0, w)), next) : result(choose(i)), { sub: v.sub ? v.sub[i] : '' })).join(''), true); }
  close();
}
function death() {
  finish(); render(); save(); Sound.fx('end'); if (S.daily) return dailyEnd(); const k = heirs();
  open('The end', () => `<div class="pic">${mine()}</div><p><b>${esc(S.n)} ${esc(S.ln)}</b>, ${esc(kindOf(S))}, ${esc(S.dead.why)} in ${year()}, at the age of ${S.age}. ${S.gold > 0 ? `Left behind ${gold(S.gold)}.` : 'Left behind some excellent stories.'}</p><p>Remembered as: <b>${esc(S.dead.ribbon)}</b></p>`
    + (k.length ? '<h3>Carry on as your child</h3>' + k.map(p => opt(`${p.n}, ${p.a}`, () => { playHeir(p.id); artKey = ''; next(); }, { sub: cap(kindOf(p)) })).join('') : '') + '<h3>' + (k.length ? 'Or' : 'What now?') + '</h3>' + opt('See what comes next', () => { beyond(); artKey = ''; next(); }, { sub: k.length ? 'Find out who’s there. You can still carry on as your child afterwards' : 'Find out who’s there, and maybe come back' }) + (canTurn() ? opt('Turn back the clock', () => clock(death), { sub: 'Go back to before it went wrong' }) : '') + opt('See the family', () => families(S.line, death)) + opt('Be born as something else', home), true);
}

// ---- main screen. The portrait shows what you are, or what everybody else sees
let masked = false; $('mask').onclick = () => { masked = !masked; Sound.fx('tap'); render(); };
const icon = { cell: 'M4 4h16v16H4zM9 4v16M14.5 4v16M4 12h16', plan: 'M14 4h6v16h-6M3 12h11M10 8l4 4-4 4', todo: 'M4 21l9-9M12 7l5 5M10 9l5-5 5 5-5 5z', folk: 'M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2 20c0-4 3-6 6-6s6 2 6 6M16 11a3 3 0 1 0-1-5.800M17 14c3 .500 5 2.500 5 6', living: 'M3 12l9-8 9 8M6 10v10h12V10M10 20v-6h4v6', desk: 'M3 10h18M5 10v10M19 10v10M12 10v5h7M9 6a3 3 0 0 1 6 0v1H9z', town: 'M3 20V11l5-4 5 4v9M13 20v-6h8v6M2 20h20M7 20v-4h2v4M16 10V5l3-2 3 2v5', work: 'M4 8h16v11H4zM9 8V5h6v3M4 13h16', people: 'M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2 20c0-4 3-6 6-6s6 2 6 6M16 11a3 3 0 1 0-1-5.800M17 14c3 .500 5 2.500 5 6', power: 'M13 2L5 14h6l-1 8 9-13h-6z', life: 'M20 14.500A8.500 8.500 0 1 1 9.500 4a7 7 0 0 0 10.500 10.500z' };
function render() {
  const A = S.af, D = A && AFTER[A.at]; theme(D || S.sp); Sound.theme(A ? A.at : S.jail ? 'gaol' : S.sp); $('start').hidden = true; $('game').hidden = false;
  const st = stageNow(), ak = [S.sp, S.sp2, st, S.look, era(), JSON.stringify(S.o), A ? A.at : S.jail > 0, masked].join(); if (ak !== artKey) { $('art').innerHTML = mine(undefined, masked && !A && !isHuman()); artKey = ak; }
  { const m = $('mask'), on = masked && !A; m.hidden = !!A || isHuman() || S.age < 3; m.setAttribute('aria-pressed', on); m.textContent = on ? 'What they see' : 'What you are'; }
  $('nm').textContent = `${S.n} ${S.ln}`;
  $('sub').textContent = A ? `${D.n}. ${A.y ? `${A.y} ${A.y === 1 ? 'year' : 'years'} since the funeral` : 'Just arrived'}` : `${cap(kindOf(S))}, ${S.age}. ${S.jail ? 'In the Under-Gaol' : S.mayor ? `Mayor of ${S.mayor}` : S.cr && S.cr.r ? crownName() : S.cl.id ? callTitle() : S.po.r > 1 ? postName() : S.job ? title() : S.uni ? 'At university' : S.age < 6 ? 'Mostly naps' : S.age < 18 ? 'At school' : 'Between jobs'}`;
  $('gold').textContent = A ? (A.called ? 'Your number is up' : `Number ${A.tk}`) : gold(S.gold); $('yr').textContent = year(); const c0 = S.chal && chal(S.chal); $('goal').textContent = S.daily ? `Today’s life: ${GOALS[S.goal][0].toLowerCase()}` : c0 ? `Challenge: ${c0[2]}` : ''; $('goal').hidden = !c0 && !S.daily;
  $('bars').innerHTML = A ? [['Favour', A.fav], ['Peace', A.pc], ['Karma', S.k, (S.k + 100) / 2]].map(([n, v, w]) => `<div><dt><span>${n}</span><span>${v}</span></dt><dd><i style="width:${w == null ? v : w}%"></i></dd></div>`).join('') : ['h', 'm', 's', ...(S.sp2 ? ['s2'] : []), 'c', 'w', 'l'].map(k => `<div class="${S[k] < 25 && ['h', 's', 's2', 'c'].includes(k) ? 'low' : ''}"><dt><span>${label(k)}</span><span>${S[k]}</span></dt><dd><i style="width:${S[k]}%"></i></dd></div>`).join('');
  $('log').innerHTML = S.log.filter(g => g.l.length).map(g => `<section><h3>${g.a === 0 ? 'Born' : A && g.a > S.age ? `Year ${g.a - S.age}` : 'Age ' + g.a} <small>${S.y0 + g.a}</small></h3>${g.l.map(([t, c]) => `<p class="${esc(c)}">${esc(t)}</p>`).join('')}</section>`).join('');
  const skipT = SP[S.sp].skip || S.sp2 && SP[S.sp2].skip, canSkip = skipT && S.age >= 30 && !S.jail && !A, tip = tipNow();
  const b = (id, t) => `<button data-a="${id}"${tip && tip[2] === id ? ' class="new"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icon[id]}"/></svg>${t}</button>`, age = (t, s) => `<button class="age" data-a="age">${t}<small>${s}</small></button>`;
  $('dock').innerHTML = A ? b('todo', 'Get busy') + b('folk', 'Who’s here') + age('Next year', 'pass the time') + b('living', 'Back home') + b('desk', 'The desk')
    : S.jail ? b('cell', 'Your days') + b('plan', 'Way out') + age('Serve a year', `${S.jail} to go`) + b('people', 'People')
    : (canSkip ? `<button id="skip" data-a="skip">${skipT}</button>` : '') + (opened('town') ? b('town', 'Town') : '') + (opened('work') ? b('work', S.age < 18 ? 'School' : 'Work') : '') + age('Age up', `to ${S.age + 1}`) + (opened('people') ? b('people', 'People') : '') + (opened('power') ? b('power', isHuman() ? 'Tricks' : 'Secret') : '') + (opened('life') ? b('life', 'Life') : '');
  $('tip').hidden = !tip; if (tip) $('tip').innerHTML = `<div><b>${tip[3]}</b> ${tip[4]}</div><button data-t="${tip[0]}">Got it</button>`;
  $('log').scrollTop = $('log').scrollHeight;
}
$('tip').addEventListener('click', e => { const t = e.target.closest('[data-t]'); if (t) { told(t.dataset.t); render(); save(); } });
$('dock').addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; const t = tipNow(); if (t && t[2] === b.dataset.a) { told(t[0]); save(); }
  ({ age: () => { looking = moreJobs = false; Sound.fx('age'); keepYear(); ageUp(); next(); }, skip: () => { Sound.fx('age'); keepYear(); skip(); next(); }, town: townScreen, work, people, power: powers, life: lifeMenu, cell, plan, todo, folk: afterFolk, living: backHome, desk })[b.dataset.a](); });
$('menu').onclick = menu;
function menu() { open('Menu', () => opt('Sound', () => { Sound.toggle(); sounds(); menu(); }, { end: Sound.on ? 'On' : 'Off' }) + (S.chal ? opt('Give up the challenge', () => { log(`You gave up on “${chal(S.chal)[1]}”.`); S.chal = null; render(); save(); menu(); }, { sub: chal(S.chal)[2] }) : '') + (canTurn() ? opt('Turn back the clock', () => clock(menu), { sub: 'Go back to an earlier year of this life' }) : '') + opt('Your life in numbers', () => show('tally')) + opt('Family tree', () => families(S.line)) + opt('Collection', collection, { sub: 'Relics, achievements and past lives' }) + (META.intro ? opt('Show me everything now', () => { META.intro = 0; render(); save(); close(); }, { sub: 'Stop opening things one at a time' }) : '') + opt('How to play', help) + opt(newer ? 'Start the new version' : 'Download, and move your save', newer ? () => location.reload() : carry, { sub: newer ? 'Your life carries on where it is' : '' }) + opt('Back to the title page', home, { sub: 'This life is kept until you start another' })); }
document.addEventListener('keydown', e => { if (e.key === ' ' && !dlg.open && !$('game').hidden && !e.target.closest('button,input,select')) { e.preventDefault(); Sound.fx('age'); keepYear(); ageUp(); next(); } });

// ---- sheets
const done = k => !!S.used[k];
let looking = false, moreJobs = false, workTab = 'job';
function work() {
  if (S.jail) return cell();
  if (S.age < 6) return open('School', () => '<p>You start school at six. For now, your job is napping.</p>');
  if (S.age < 18) return show('school');
  const tabs = `<div class="tags tabs">${[['job', 'Jobs'], ['own', 'For yourself']].map(([k, t]) => `<button data-wt="${k}" aria-pressed="${k === workTab}">${t}</button>`).join('')}</div>`, wire = () => { for (const b of $('db').querySelectorAll('[data-wt]')) b.onclick = () => { Sound.fx('tap'); workTab = b.dataset.wt; work(); }; };
  if (workTab === 'own') { open('Work', () => tabs + (opened('calling') ? opt(S.cl.id ? callTitle() : 'Callings', () => show('callings'), S.cl.id ? { sub: `${tx(callOf(S.cl.id).n)}. ${gold(callPay())} a year`, bar: Math.max(0, S.cl.pr) } : { sub: 'Acting, football, space, crime. Twelve lives that aren’t quite jobs' }) : '') + opt('Your work', () => show('works'), { sub: S.pf.L.length ? `${S.pf.L[S.pf.L.length - 1].t}${S.pf.L.length > 1 ? `, and ${S.pf.L.length - 1} more` : ''}` : 'Write a book, record an album, make a film' })
    + (opened('calling') ? opt(S.po.r ? postName() : 'Politics', () => show('politics'), S.po.r ? { sub: 'What people think of you:', bar: S.po.ap } : { sub: S.po.p < 0 ? 'Five parties, all with badges' : `${PARTY[S.po.p][0]}. The next election is in ${nextVote()}` }) : '')
    + (opened('biz') ? opt(S.fi ? S.fi.t : 'Start a company', () => show('firm'), { sub: S.fi ? `${S.fi.n.toLocaleString('en-GB')} people. ${gold(S.fi.last)} last year` : 'Make something, and a great many people to make it' }) + opt(S.re ? S.re.t : 'A restaurant', () => show('table'), S.re ? { sub: `${S.re.hat ? '★'.repeat(S.re.hat) + '. ' : ''}What people say about it:`, bar: S.re.rv } : { sub: 'Learn some recipes, and open the doors' }) : '')
    + opt('On the street', () => show('street'), { sub: did('street') ? 'Done this year' : 'A song, a card trick or a coat of silver paint', off: did('street') }) + opt('Odd jobs', () => show('gigs'), { sub: 'Three cards in the window' })); return wire(); }
  open('Work', () => {
    let h = tabs;
    if (S.job) h += opt(title(), () => show('job'), { sub: `${gold(pay())} a year. The boss, the hours, and the way up`, bar: S.job.p }); else if (S.wk.pen) h += `<p>You are retired, on ${gold(S.wk.pen)} a year.</p>`; else if (S.cl.id) h += `<p>You are ${esc(art(callTitle().toLowerCase()))}, so you haven’t got time for a job.</p>`;
    h += opt('University', () => show('uni'), { sub: S.uni ? `${facName() || 'A degree'}. ${S.uni} ${S.uni === 1 ? 'year' : 'years'} to go` : S.deg ? `You have ${S.sch.doc ? 'a doctorate' : 'a degree'}${facName() ? ` in ${facName().toLowerCase()}` : ''}` : 'Eight subjects, for better jobs' }) + (!opened('homes') ? '' : opt('Part-time work', () => show('parttime'), { sub: S.wk.pt ? tx(PARTS.find(p => p[0] === S.wk.pt)[1]) : 'Something on the side' }) + opt('The Crow', () => show('crow'), { sub: 'It finds people better jobs' }));
    const L = JOBS.filter(j => (!j[5] || j[5] === S.sp || j[5] === S.sp2) && jobOpen(j) && !(S.job && S.job.id === j[0])).sort((a, b) => !!b[5] - !!a[5]);
    const row = j => { const n = jobNeeds(j); return opt(j[1][0], () => show('interview', j[0]), { off: done('job' + j[0]) || !canJob(j), sub: (n ? 'Needs ' + n : 'No experience needed') + (j[3] >= 3 ? '. Hard on your cover' : ''), end: gold(j[2]) }); }, own = L.filter(j => j[5] && canJob(j)).sort((a, b) => b[2] - a[2]), can = L.filter(j => !j[5] && canJob(j)).sort((a, b) => b[2] - a[2]), not = L.filter(j => !canJob(j)).sort((a, b) => a[2] - b[2]), keep = f => () => { const t = $('db').scrollTop; f(); work(); $('db').scrollTop = t; };
    if (S.job && !looking) return h + opt('Look for another job', keep(() => { looking = true; }), { sub: `${can.length} would have you` });
    return h + (own.length ? `<h3>Among your own kind</h3><p class="tiny">Nobody human knows that these exist.</p>` + own.map(row).join('') : '') + '<h3>Vacancies</h3>' + (can.length ? can.map(row).join('') : '<p>Nobody will have you just now. Read, or top yourself up, and look again.</p>') + (not.length ? moreJobs ? '<h3>Not yet</h3>' + not.map(row).join('') : opt(`${not.length} more you can’t get yet`, keep(() => { moreJobs = true; }), { sub: 'See what they ask for' }) : '');
  });
  wire();
}
let secTab = 'hide';
function powers() {
  const list = (sp, q) => { const n = POW[sp].findIndex((_, i) => !powFound(i, sp)); return POW[sp].map((p, i) => !powFound(i, sp) ? '' : opt(p[0], () => result(power(i, sp), powers), { off: done(q + i) || S.age < p[2] || S.gold < (p[4] || 0) || S.jail > 0, end: usesOf(i, sp) ? stars(plv(i, sp)) : '', sub: S.age < p[2] ? `From age ${p[2]}` : done(q + i) ? 'Done this year' : p[1] })).join('') + (n > 0 && S.age >= 10 ? opt('Something else', null, { off: true, sub: `You can feel it, but you can’t do it yet. Practise ${POW[sp][n][5] - practice(sp) === 1 ? "once more" : `${POW[sp][n][5] - practice(sp)} more times`}`, bar: practice(sp) / POW[sp][n][5] * 100 }) : ''); };
  const hides = !isHuman() && opened('hide') && S.age >= 10; const tab = hides && !S.jail ? secTab : 'pow', tabs = hides && !S.jail ? `<div class="tags tabs">${[['hide', 'Hiding'], ['pow', 'Powers']].map(([k, t]) => { return `<button data-tab="${k}" aria-pressed="${k === tab}">${t}</button>`; }).join('')}</div>` : '';
  const wire = () => { for (const b of $('db').querySelectorAll('[data-tab]')) b.onclick = () => { Sound.fx('tap'); secTab = b.dataset.tab; powers(); }; };
  if (tab === 'hide') { open('Your secret', () => tabs + rows(SC.hide(), powers)); return wire(); }
  open(S.sp2 ? 'Both sets of powers' : isHuman() ? 'What you can do' : `${SP[S.sp].n} powers`, () => tabs + (S.sp2 ? `<h3>${SP[S.sp].n}: ${SP[S.sp].stat} ${S.s}</h3>` + list(S.sp, 'p') + `<h3>${SP[S.sp2].n}: ${SP[S.sp2].stat} ${S.s2}</h3>` + list(S.sp2, 'q') : `<p>${esc(SP[S.sp].blurb)}${S.pw.way ? ` You do it ${{ loud: 'properly', soft: 'quietly', kind: 'kindly' }[S.pw.way]}.` : ''}</p>` + list(S.sp, 'p'))); wire();
}
let folkTab = 'yours';
function people() {
  const order = { spouse: 0, partner: 1, child: 2, grandchild: 2.5, mother: 3, father: 3, parent: 3, grandmother: 3.5, grandfather: 3.5, grandparent: 3.5, sibling: 4, cousin: 4.5, inlaw: 4.6, friend: 5, rival: 6, pet: 7, estranged: 7.5, ex: 8 }, L = S.ppl.filter(p => p.alive).sort((a, b) => (order[a.role] - (a.best ? .5 : 0)) - (order[b.role] - (b.best ? .5 : 0))), adult = S.age >= 18;
  const T = { yours: ['Yours', () => (L.length ? '' : '<p>There is nobody around just now.</p>') + L.map(p => opt(p.n, () => one(p.id), { bar: p.r, sub: `${cap(roleName(p))}, ${p.role === 'pet' ? petName(p) : kindOf(p)}, ${p.a}${p.job && p.a >= 18 ? `, ${p.job}` : ''}${p.wed ? `. Married ${p.wed} ${p.wed === 1 ? 'year' : 'years'}` : ''}${p.via ? `, ${p.via}’s child` : ''}${p.knows ? '' : '. Doesn’t know what you are'}` })).join('')],
    meet: ['Meet', () => opt('Make a new friend', () => result(life.friend(), people), { off: done('friend'), sub: done('friend') ? 'Done this year' : 'Go out, and see who’s there' }) + (adult && !partner() ? opt('Look for love', () => result(findLove(), people), { off: done('love'), sub: done('love') ? 'Done this year' : 'For nothing, and by yourself' }) + opt('The matchmaker', () => show('match'), { sub: 'She has a box of cards' }) : '') + (adult ? opt('Who you like', () => show('likes'), { sub: LIKES.find(l => l[0] === S.like)[1] }) : '') + (adult ? opt('More family', () => show('grow'), { sub: 'Adoption, and the Stork Office' }) : ''), S.age >= 5 && !S.jail],
    name: ['Your name', () => (adult && (S.clan || opened('clan')) ? opt(S.clan ? cap(clanName()) : 'Join a clan', clanScreen, { sub: S.clan ? `Your clan. Your rank: ${clanRank()}` : `${cap(CLAN[S.sp][0])} is taking names` }) : '') + (S.cr.r || adult && opened('clan') ? opt(S.cr.r ? cap(COURTS[S.sp]) : 'The crown', () => show('crown'), S.cr.r ? { sub: `${crownName()}. What your people think:`, bar: S.cr.res } : { sub: 'Somebody else is sitting on it' }) : '') + (missionOf() === 'council' && !isHuman() ? opt(MISSION.council.n, () => show('mission'), { sub: did('mission') ? 'Done this year' : MISSION.council.d, off: did('mission') }) : '') + (opened('vine') ? opt('The Grapevine', () => show('vine'), { sub: S.gv.on ? `${S.gv.f.toLocaleString('en-GB')} followers` : 'Tell it something, and everybody knows' }) : '') + (S.fm >= 10 ? opt('Fame', () => show('fame'), { sub: S.fm < 25 ? 'A few people have looked twice' : S.fm < 60 ? 'You are known' : 'You can’t buy cheese', bar: S.fm }) : ''), !S.jail && (S.cr.r > 0 && S.age >= 5 || S.age >= 13 && (opened('vine') || S.fm >= 10))] };
  const keys = Object.keys(T).filter(k => T[k][2] !== false); if (!keys.includes(folkTab)) folkTab = 'yours';
  open('People', () => (keys.length > 1 ? `<div class="tags tabs">${keys.map(k => { acts.push(() => { folkTab = k; people(); }); return `<button data-n="${acts.length - 1}" aria-pressed="${k === folkTab}">${T[k][0]}</button>`; }).join('')}</div>` : '') + T[folkTab][1]());
}
function one(id, more) {
  const p = S.ppl.find(q => q.id === id); if (!p) return people(); const B = relActions(p), M = moreActions(p), A = more || !B.length ? M : B, back = () => one(id, more);
  open(p.n, () => (p.role === 'pet' ? `<div class="beast">${drawBeast(p)}</div><div class="stat"><span>Training</span><span>${p.tr || 0}</span><div><i style="width:${p.tr || 0}%"></i></div></div><p>${esc(good(p).map(g => PERK[g]).join('. ') || PERK.mood)}${grown(p) ? '' : ', once it’s grown'}.</p>` : '') + `<p>Your ${esc(roleName(p))}: ${esc(p.role === 'pet' ? petName(p) : kindOf(p))}, aged ${p.a}. ${p.role === 'rival' ? (p.r > 45 ? 'There is something under the insults these days. It might be respect.' : p.r > 25 ? 'You can be in the same room, if it is a large room.' : 'It has gone on for so long that nobody remembers the start.') + ' Make enough of an effort and you could end up friends.</p><p hidden>' : 'You get on '}${p.r > 80 ? 'wonderfully' : p.r > 55 ? 'well' : p.r > 30 ? 'all right' : 'badly'}.</p>` + (S.jail ? '<p>They can’t get in, and you can’t get out. You can write, under Your days.</p>' : S.age < 3 ? '<p>You are too small to do much but stare.</p>' : A.length ? A.map(([k, t, off]) => opt(t, () => result(rel(id, k), back), { off: off || done(k + id) })).join('') : '<p>You don’t speak any more.</p>') + (p.role === 'child' && p.a < 2 && !more ? opt('Change the name', () => open('A name', () => `<label class="lab">First name<input id="cn" maxlength="24" autocomplete="off" value="${esc(p.n)}"></label>` + opt('That’s it', () => { renameChild(p, $('cn').value); save(); render(); one(id); }))) : '') + (!S.jail && S.age >= 3 && !more && B.length && M.length ? opt('More', () => one(id, 1), { sub: M.slice(0, 3).map(a => a[1].replace(/ \(.*/, '')).join(', ') }) : '') + (more ? opt('Back', () => one(id)) : opt('Back to everyone', people)));
}
let lifeTab = 'self';
function lifeMenu() {
  if (S.jail) return cell();
  if (S.age < 5) return open('Life', () => '<p>You are very small. Come back when you can do up a button.</p>');
  const o = (k, t, sub, cost, min) => S.age < (min || 0) ? '' : opt(t, () => result(life[k](), lifeMenu), { off: done(k) || S.gold < (cost || 0), sub: done(k) ? 'Done this year' : sub, end: cost ? gold(cost) : '' }), adult = S.age >= 18;
  const T = { self: ['Yourself', () => opt('Look in the mirror', () => mirror(), { sub: 'Hair, clothes and accessories' }) + opt('Mind and body', () => show('mind'), { sub: 'Lessons, books, the gym and the garden' }) + opt('Healers', () => show('healers'), { sub: S.ail ? `You have ${S.ail.n}` : 'Five of them. Some have certificates' }) + (S.age >= 13 ? opt('The salon', () => show('salon'), { sub: adult ? 'Hair, claws, tattoos and new noses' : 'Hair, claws and mud' }) : '') + o('walk', 'Night walks', 'Health and mood') + o('read', 'Read forbidden books', 'Wits') + (isHuman() ? o('low', 'Lie low', 'Improves cover, dull') : '')],
    out: ['Out', () => opt('The outdoors', () => show('outdoors'), { sub: `Fishing, camping, climbing. ${seenN()} things in your notebook` }) + opt('A day out', () => show('daysout'), { sub: did('dayout') ? 'Done this year' : 'The fair, the zoo, a match or a museum', off: did('dayout') }) + (adult && opened('trips') ? opt('Go on an expedition', trips, { sub: 'Danger, money and relics', off: done('trip2') }) : '') + (adult ? opt('Holidays', () => show('holiday'), { sub: did('trip') ? 'Done this year' : 'Ten places. One a year', off: did('trip') }) + opt('A night out', () => show('night'), { sub: did('night') ? 'Done this year' : 'Down some steps, behind a wall', off: did('night') }) : '') + (adult ? opt('The Bone Room', () => show('cards'), { sub: hands() > 5 ? 'They have turned out the lamp' : 'Cards, bones and snails', off: hands() > 5 }) : '') + (S.age < 12 ? '' : opt('The theatre', () => show('theatre'), { sub: did('show') ? 'Done this year' : 'Three shows a year', off: did('show') })) + (living('spouse', 'child', 'grandchild').length ? o('outing', 'Family holiday', 'Everyone gets on better', 1500, 18) : '') + o('charity', 'Give to charity', 'Good karma', 1000, 16) + (adult && opened('trips') ? opt('Another country', () => show('lands'), { sub: `You live in ${inThe(S.ct)}` }) : '') + o('move', 'Move to another town', 'Big boost to cover, hard on friendships', 1500, 18), S.age >= 8],
    magic: ['Magic', () => (opened('cauldron') ? opt('The cauldron', cauldron, { sub: `${Object.values(S.pot).reduce((a, b) => a + b, 0) || 'No'} potions on the shelf. Gather, brew, drink` }) : '') + (opened('beasts') ? opt('Beasts', beasts, { sub: pets().length ? `You have ${pets().length}` : 'Raise one, train it, take it along' }) : ''), opened('cauldron') || opened('beasts')],
    money: ['Money', () => (adult && opened('bank') ? opt('The Bank of Hell', () => show('bank'), { sub: S.bk.loan ? `You owe ${gold(S.bk.loan)}` : S.bk.dep ? `${gold(S.bk.dep)} in the bank` : 'Savings, loans and your will' }) + opt('The Exchange of Omens', () => show('omens'), { sub: held() ? `You hold ${gold(held())} worth` : 'Buy cheap, sell dear' }) : '') + (S.age >= 16 && opened('things') ? opt('Things you own', () => show('things'), { sub: S.th.own.length ? `${S.th.own.length}, worth ${gold(stuff())}` : 'Rides, boats, jewels and oddities' }) : '') + (adult && opened('things') ? opt('The goblin auction', () => show('auction'), { sub: 'Four lots a year. Some are real' }) : '') + (adult && opened('biz') ? opt('Businesses', shops, { sub: S.biz.length ? `You own ${S.biz.length}` : 'Buy one, build it up, pass it on' }) : '') + (adult && opened('homes') ? opt('Homes', homes, { sub: S.home >= 0 ? `You live in: ${tx(SP[S.sp].homes[S.home]).toLowerCase()}` : 'You don’t own one yet' }) : '') + (adult && opened('things') ? opt(S.mu ? 'The museum' : 'A museum', () => show('museum'), S.mu ? { sub: `${S.mu.ex.length} ${S.mu.ex.length === 1 ? 'thing' : 'things'} on show. Its good name:`, bar: S.mu.rep } : { sub: 'For relics, finds and things you own' }) + opt(S.em.zoo ? 'The menagerie' : 'A menagerie', () => show('zoo'), S.em.zoo ? { sub: `${S.em.zoo.an.length} ${S.em.zoo.an.length === 1 ? 'beast' : 'beasts'}. Its good name:`, bar: S.em.zoo.rep } : { sub: 'A field, a fence and a sign' }) : '') + opt('Curiosity shop', shop, { sub: 'Odd things that help' })],
    bad: ['Trouble', () => (adult && opened('trips') && !isHuman() ? opt('The Pit', () => show('pit'), { sub: S.lg.f > 7 ? 'You’re the Champion of Everything' : `Under the car park. Next: ${PITS[S.lg.f][0]}` }) : '') + (adult && opened('things') ? opt(S.em.fol ? `The Way of ${FAITHS[S.em.fol.g][0]}` : 'Start a following', () => show('fol'), S.em.fol ? { sub: `${S.em.fol.m.toLocaleString('en-GB')} of them. Zeal:`, bar: S.em.fol.z } : { sub: 'Stand on a box. See who comes' }) : '') + rows(SC.crimes(), lifeMenu), S.age >= 10] };
  const keys = Object.keys(T).filter(k => T[k][2] !== false); if (!keys.includes(lifeTab)) lifeTab = 'self';
  open('Life', () => `<div class="tags tabs">${keys.map(k => { acts.push(() => { lifeTab = k; lifeMenu(); }); return `<button data-n="${acts.length - 1}" aria-pressed="${k === lifeTab}">${T[k][0]}</button>`; }).join('')}</div>` + T[lifeTab][1]());
}
const homes = () => open('Homes', () => `<p>${S.home >= 0 ? `You live in: ${esc(tx(SP[S.sp].homes[S.home]).toLowerCase())}.` : 'You don’t own a home yet.'}</p>` + SP[S.sp].homes.map((n, i) => { const c = HOMECOST[i] - homeWorth(); return opt(n, () => result(buyHome(i), homes), { off: S.home >= i || S.gold < c, end: S.home === i ? 'Yours' : S.home > i ? '' : gold(Math.max(0, c)), sub: ['A start', 'A bit happier each year', 'Happier each year', 'Happiest, and the envy of your kind'][i] }) + (S.home < i && S.gold < c && canMort(i) ? opt('Ask the bank for the rest of it', () => result(mortgage(i), homes), { sub: 'A fifth down, and a bit every year', end: gold(HOMECOST[i] * .2) }) : ''); }).join('') + (S.home >= 0 ? opt('Look after the house', () => show('house'), { sub: S.th.mort ? `${gold(S.th.mort)} left on the mortgage` : 'Do it up, or have people round' }) : '') + opt('Houses to let', () => show('lets'), { sub: S.th.lets.length ? `You own ${S.th.lets.length}` : 'Be a landlord. Try to be a nice one' }) + opt('Back', lifeMenu));
const shop = () => open('Curiosity shop', () => ITEMS.map(it => { const own = S.items.includes(it[0]); return opt(it[1], () => result(buyItem(it[0]), shop), { off: own || S.gold < it[2], sub: it[3], end: own ? 'Yours' : gold(it[2]) }); }).join('') + opt('Back', lifeMenu));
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
// ---- the town
const PLACES = { woods: 'Woods', church: 'Church', hall: '{City|Town} hall', graves: 'Graveyard', home: 'Home', work: 'Work', tavern: '{Café|Tavern}', market: 'Market', folk: 'Neighbours' }, oldHall = () => landHere().clergy === 'caretaker', placeName = k => k === 'church' && oldHall() ? 'Old hall' : tx(PLACES[k]);
function townScreen() {
  const T = town(), K = KIND[kindTown()], age = n => S.age < n, no = t => () => open(S.town, () => `<p>${t}</p>` + opt('Back to town', townScreen));
  const go = { woods: age(8) ? no('You have been told not to go in the woods. You have been told twice.') : woods, church: () => placeChurch(), hall: age(18) ? no('It is full of large people talking about drains.') : placeHall, graves: placeGraves, home: age(18) ? no('It is where your bed is. That will do, for now.') : homes, work, tavern: age(18) ? no('“Come back when you can see over the bar,” says somebody.') : placeTavern, market: age(6) ? no('You are too small for the market. You would be mistaken for a cabbage.') : placeMarket, folk: age(4) ? no('They have pinched your cheeks. All of them.') : neighbours };
  if (S.jail) return cell();
  open(S.town, () => { acts = []; const pins = Object.keys(PLACES).map(k => { acts.push(go[k]); const [x, y] = SPOT[k]; return `<button data-n="${acts.length - 1}" style="left:${x / 5.2}%;top:${y / 3.4}%">${k === 'work' && age(18) ? 'School' : placeName(k)}</button>`; }).join('');
    return `<div class="map">${drawTown(kindTown(), era(), T.g, 0, oldHall())}${pins}</div><p><b>${tx(K[0])} in ${inThe(S.ct)}, ${year()}.</b> ${tx(K[1])}</p>` + `<div class="stat"><span>You are ${meWord(T.me)} here${S.mayor ? ', and you are the mayor' : ''}</span><span>${T.me}</span><div><i style="width:${(T.me + 100) / 2}%"></i></div></div>` + `<p class="tiny">${T.g < 35 ? 'A small place.' : T.g < 65 ? 'A fair size.' : 'Enormous, and still growing.'} It changes as the years go by. ${K[3].some(j => S.job && S.job.id === j) ? 'Your trade pays a quarter more here.' : ''}</p>`; }, false, true);
}
const toTown = () => opt('Back to town', townScreen);
const nbRow = p => opt(`${p.n}, the ${tx(NB[p.k][0])}`, () => neighbour(p.k), { sub: `${p.a}. ${p.ally ? (p.odd ? `Knows about you, and is ${art(spName(p.odd))}` : 'Knows about you, and is on your side') : tx(NB[p.k][1])}`, bar: p.r });
function neighbours() { open('Neighbours', () => `<p>They will be here year after year, and so will what you do to them. When one goes, a son or daughter takes over.</p>` + town().nb.map(nbRow).join('') + toTown()); }
function neighbour(k) {
  const p = nbOf(k), back = () => neighbour(k), used = done('nb' + k), G = { widow: 'talks people out of talking', constable: 'looks the other way', baker: 'keeps your spirits up', priest: 'keeps you honest', landlord: 'sends people to your businesses' }[k];
  open(p.n, () => `<p>The ${tx(NB[k][0])} of ${esc(S.town)}, aged ${p.a}.${p.kin ? ` Took over from ${esc(p.kin)}.` : ''} ${p.r >= 60 ? `As a friend, ${esc(p.n)} ${G}.` : `Get closer, and ${esc(p.n)} ${G}.`}</p>` + opt('Stop for a chat', () => result(nbAct.chat(k), back), { off: used }) + opt('Lend a hand', () => result(nbAct.help(k), back), { off: used, sub: 'The town notices' }) + (isHuman() || S.age < 13 ? '' : opt('Frighten them', () => result(nbAct.scare(k), back), { off: used, sub: `${SP[S.sp].stat}, at a price` }))
    + (p.ally || S.age < 13 ? '' : opt(isHuman() ? 'Tell them what you’ve seen' : 'Tell them what you are', () => result(nbAct.trust(k), back), { off: used || p.r < 50, sub: p.r < 50 ? 'You don’t know them well enough' : 'It could go very wrong' })) + opt('Back to the neighbours', neighbours) + toTown());
}
const quick = (k, t, sub, cost, back) => opt(t, () => result(life[k](), back), { off: done(k) || S.gold < (cost || 0), sub: done(k) ? 'Done this year' : sub, end: cost ? gold(cost) : '' });
function placeChurch() { open(placeName('church'), () => nbRow(nbOf('priest')) + (S.age >= 16 ? quick('charity', 'Put something in the box', 'Good karma', 1000, placeChurch) : '') + quick('heal', 'See the healer next door', S.ail ? `Treat your ${S.ail.n}` : 'Health', 600, placeChurch) + toTown()); }
function placeTavern() { open(placeName('tavern'), () => nbRow(nbOf('landlord')) + (!partner() ? opt('Look for love', () => result(findLove(), placeTavern), { off: done('love') }) : '') + opt('Make a new friend', () => result(life.friend(), placeTavern), { off: done('friend') }) + (S.clan ? opt(cap(clanName()), clanScreen, { sub: 'They meet upstairs' }) : opened('clan') ? opt('Ask about a clan', clanScreen) : '') + toTown()); }
function placeMarket() {
  open('Market', () => nbRow(nbOf('baker')) + (S.age >= 18 && opened('biz') ? opt('Businesses', shops, { sub: 'Buy one, build it up' }) : '') + opt('Curiosity shop', shop) + (opened('beasts') ? opt('Beasts and eggs', beasts) : '') + (!opened('cauldron') ? '' : `<h3>Ingredients</h3><p>For the cauldron. You can gather them in the woods for nothing.</p>` + Object.keys(ING).map(k => opt(ING[k][0], () => { craftAct.buy(k); render(); save(); const t = $('db').scrollTop; placeMarket(); $('db').scrollTop = t; }, { sub: `You have ${bagN(k)}`, end: gold(ING[k][1]), off: S.gold < ING[k][1] })).join('')) + toTown());
}
function woods() { open('Woods', () => (!opened('cauldron') ? '' : opt('Gather ingredients', () => result(craftAct.gather(), woods), { off: done('gather'), sub: 'Roots, feathers and whatever is glowing' }) + opt('The cauldron', cauldron, { sub: 'Yours is behind the big oak' })) + (S.age >= 18 && opened('trips') ? opt('Go on an expedition', trips, { off: done('trip2'), sub: 'Further in, and further out' }) : '') + quick('walk', 'Night walks', 'Health and mood', 0, woods) + toTown()); }
function placeGraves() { open('Graveyard', () => opt('The family plot', () => families(S.line)) + opt('Past lives', yard) + (canSit() ? opt('The Night Council', nightCouncil, { sub: 'Under the big tomb. Mind the step' }) : `<p>There is a light under the big tomb some nights, and voices, and chairs being moved. ${isHuman() ? 'It isn’t for the likes of you.' : 'They only let in elders of the clans.'}</p>`) + toTown()); }
function placeHall() {
  const T = town(), go = f => () => result(f(), placeHall);
  open(placeName('hall'), () => `<p>You are ${meWord(T.me)} in ${esc(S.town)}.</p>` + nbRow(nbOf('constable')) + (S.mayor ? '<h3>As mayor, once a year</h3>' + opt('Build something', go(hall.build), { sub: 'The town grows, and likes you for it', end: gold(4000), off: done('mayor') || S.gold < 4000 }) + opt('Hold a fête', go(hall.fete), { sub: 'Standing and mood', end: gold(2000), off: done('mayor') || S.gold < 2000 }) + opt(isHuman() ? 'Light every lamp' : 'Put out the street lamps', go(hall.blind), { sub: 'Cover', off: done('mayor') }) + opt('Raise a tax', go(hall.tax), { sub: 'Money, and grumbling', off: done('mayor') })
    : opt('Stand for mayor', go(hall.stand), { sub: S.age < 25 ? 'From age 25' : T.me < 40 ? 'Needs a standing of 40' : 'You might just do it', off: S.age < 25 || T.me < 40 || done('stand') })) + '<h3>What they say about you</h3>' + (isHuman() ? '' : opt('Go bump in the night', go(hall.bump), { sub: `${SP[S.sp].stat} and dread. Below −50, they pay you to stay in`, off: done('bump') })) + opt('Make amends', go(hall.sorry), { sub: 'Standing', end: gold(1500), off: done('bump') || S.gold < 1500 }) + opt('Your papers', () => show('papers'), { sub: 'A new name, or what people call you' }) + quick('move', 'Leave for another town', 'Cover. You can always come back', 1500, townScreen) + toTown());
}
// ---- the Night Council
function nightCouncil() {
  const C = council(), m = motionOf(C.m), go = f => () => result(f(), nightCouncil), n = L => L.map(k => plural(k)).join(', '), voted = done('cvote');
  open('The Night Council', () => (C.high ? '<p><b>You hold the High Seat.</b> If five clans turn hostile, they’ll walk out and take it with them.</p>' : `<p>${KINDS.length} chairs, ${KINDS.length} grudges. More than half have to agree.</p>`)
    + `<h3>Tonight: ${m[1]}</h3><p>${m[2]} ${voted ? 'The vote is over for this year.' : ''}</p><p class="tiny">For: ${n(m[4])}. Against: ${n(m[5])}.</p>` + (voted ? '' : opt('Vote for it', go(() => seat.vote(1)), { sub: 'Its friends will like you' }) + opt('Vote against it', go(() => seat.vote(-1)), { sub: 'Its enemies will like you' }) + opt('Keep your hand down', go(() => seat.vote(0))))
    + (C.laws.length ? '<h3>The law of the night</h3>' + C.laws.map(id => `<div class="ach"><b>${motionOf(id)[1]}</b>${motionOf(id)[2]}</div>`).join('') : '')
    + (C.high ? '<h3>Decree, once a year</h3>' + ['A quiet year', 'A tribute', 'A truce night'].map((t, i) => opt(t, go(() => seat.decree(i)), { sub: ['Cover', 'Money, and grudges', 'Every clan warms to you'][i], end: i === 2 ? gold(6000) : '', off: done('cdecree') || i === 2 && S.gold < 6000 })).join('') : opt('Stand for the High Seat', go(seat.high), { sub: S.clan.r < 5 ? 'Only the leader of a clan can stand' : `${KINDS.filter(k => C.rel[k] >= 25).length} of ${KINDS.length} clans are with you. You need ${Math.floor(KINDS.length / 2) + 1}`, off: S.clan.r < 5 || done('chigh') }))
    + '<h3>The clans</h3><p>One favour or insult a year.</p>' + KINDS.filter(k => k !== S.sp).sort((a, b) => C.rel[b] - C.rel[a]).map(k => opt(cap(CLAN[k][0]), () => clanTalk(k), { sub: `${cap(plural(k))}. ${cap(liked(C.rel[k]))}`, bar: (C.rel[k] + 100) / 2 })).join('') + opt('Back to your clan', clanScreen));
}
function clanTalk(k) { open(cap(CLAN[k][0]), () => `<p>The ${plural(k)}. ${cap(liked(council().rel[k]))}, at ${council().rel[k]}.</p>` + opt('Do them a favour', () => result(seat.court(k), nightCouncil), { end: gold(1500), off: done('ccourt') || S.gold < 1500 }) + opt('Insult them beautifully', () => result(seat.snub(k), nightCouncil), { sub: 'Their enemies will enjoy it', off: done('ccourt') }) + opt('Back', nightCouncil)); }
// ---- every menu that is written as data: see frame.js
const PLAY = { fight: ['Do it yourself', 'Best of three, by timing', (el, done) => Games.fight(el, (S.h + S.s) / 200, 'He', done)], sneak: ['Creep in yourself', 'Get past them before the bell', (el, done) => Games.sneak(el, done)], safe: ['Crack the safe yourself', 'Four dials, seven tries', (el, done) => Games.safe(el, done)], bog: ['Lead them across yourself', 'Find the safe ground', (el, done) => Games.bog(el, done)], memo: ['Say it back yourself', 'Watch, then repeat', (el, done) => Games.memo(el, done)], cards: ['Play the hand yourself', 'Closer to twenty-one', (el, done) => Games.cards(el, done)], fish: ['Bring it in yourself', 'Keep the hook on the fish', (el, done) => Games.fish(el, done)], race: ['Drive it yourself', 'Hold on, but not too long', (el, done, hard) => Games.race(el, done, hard)], spar: ['Fight it yourself', 'Read them, and pick the right move', (el, done, hard) => Games.spar(el, done, hard, S.lg.eq.map(k => MOVES[k]), S.h)] };
const BACK = { menu: () => menu(), power: () => powers(), hall: () => placeHall(), life: () => lifeMenu(), people: () => people(), work: () => work(), homes: () => homes(), '': () => close() };
function show(id, arg) {
  if (S.jail) return cell(); if (S.dead || S.ev) return next();
  const D = SC[id](arg); open(tx(D.title), () => rows(D, () => show(id, arg)) + opt('Back', BACK[D.back] || (() => show(D.back))));
}
function rows(D, here) { // the lines of a menu, for a window that is being built
  const D2 = D.items.map(x => (x.h ? `<h3>${esc(x.h)}</h3>` : '') + (x.p ? `<p>${esc(tx(x.p))}</p>` : x.b ? bar1(esc(tx(x.b[0])), Math.round(x.b[1])) : x.l ? `<ul class="led">${x.l.map(r => `<li><span>${esc(r[0])}</span><b class="${r[2] ? 'good' : 'bad'}">${esc(r[1])}</b></li>`).join('')}</ul>` : '\0'));
  return D.items.map((x, i) => !x.t ? D2[i] : D2[i].replace('\0', '') + opt(x.t, x.go ? () => show(x.go, x.arg) : x.quiet ? () => { x.run(); save(); const y = $('db').scrollTop; here(); $('db').scrollTop = y; } : x.game ? () => byHand(tx(x.t), PLAY[x.game][0], PLAY[x.game][1], (el, done) => PLAY[x.game][2](el, done, x.hard), w => result(x.run(w), here), here) : () => result(x.run(), here), { sub: x.s, off: x.off, end: x.end, bar: x.bar })).join('');
}
// ---- the Under-Gaol
const bar1 = (n, v) => `<div class="stat"><span>${n}</span><span>${v}</span><div><i style="width:${v}%"></i></div></div>`;
function cell() {
  if (!S.jail) return next(); const P = pen(), m = P.mate, D = f => () => result(f(), cell), off = done('day');
  open('The Under-Gaol', () => `<div class="pic place">${drawPlace('gaol')}</div><p>${S.jail} ${S.jail === 1 ? 'year' : 'years'} left. You share with ${esc(m.n)}, ${MATES[m.i][0]}, who is also ${art(spName(m.sp))}. ${esc(P.w)} has the keys.</p>` + bar1('The name you have in here', P.rs) + bar1('What the warder thinks of you', P.wd) + `<h3>How to spend the year</h3>${off ? '<p>That’s this year taken care of.</p>' : ''}`
    + opt('Behave', D(gaolDay.behave), { sub: 'The warder, and maybe a year off', off }) + opt(`Talk to ${m.n}`, D(gaolDay.mate), { sub: m.r >= 60 ? 'A real friend. They’ll come and find you after' : m.r >= 45 ? 'You get on. Their company does you good' : 'You’re still getting used to each other', bar: m.r, off }) + opt('Walk round the yard', D(gaolDay.yard), { sub: 'Health, and a bit of a name', off }) + opt('Read', D(gaolDay.read), { sub: 'Wits', off }) + opt('Work in the laundry', D(gaolDay.laundry), { sub: 'A little money, and the warder', off }) + opt('Run the card game', D(gaolDay.cards), { sub: 'Money and a name, or neither', off }) + opt('Start something', D(gaolDay.trouble), { sub: 'A name, at a price', off })
    + '<h3>And also</h3>' + opt('Write home', D(gaolDay.letters), { sub: done('letters') ? 'Done this year' : 'Stops people forgetting you', off: done('letters') }) + opt('Ways out', plan));
}
function plan() {
  if (!S.jail) return next(); const P = pen(), D = f => () => result(f(), plan), off = done('plan');
  open('Ways out', () => `<p>${off ? 'You’ve tried once this year. They’re watching you.' : 'One try a year.'}</p>` + (P.dig ? bar1('The tunnel', P.dig) : '') + opt(P.dig ? 'Keep digging' : 'Start a tunnel', D(wayOut.dig), { sub: 'Slow. They may find it, less likely if the warder likes you', off }) + opt('Sneak out', () => byHand('The escape', 'Sneak out yourself', 'Get past the warders before the bell', (el, done) => Games.sneak(el, done), w => result(escape(w), plan), plan), { sub: slipP() ? 'Your kind has a knack for it. Two more years if you’re caught' : 'Two more years if you’re caught', off })
    + opt(`Bribe ${P.w}`, D(wayOut.bribe), { sub: P.wd >= 60 ? 'They like you. It may well work' : P.wd >= 30 ? 'Works better if they like you' : 'They don’t like you much', end: gold(bribeCost()), off: off || S.gold < bribeCost() }) + opt('Appeal', D(wayOut.appeal), { sub: P.app ? 'You’ve had your one appeal' : 'Once. Wits and good karma help', end: gold(800), off: off || P.app || S.gold < 800 }) + opt('Start a riot', D(wayOut.riot), { sub: P.rs < 50 ? 'Needs a name of 50' : 'All of you, or three more years', off: off || P.rs < 50 }) + opt('Back to your cell', cell));
}
// ---- what comes next
const inAfter = f => (...a) => S.af ? f(...a) : next();
const todo = inAfter(() => { const A = S.af, D = AFTER[A.at], go = f => () => result(f(), todo);
  open(D.n, () => `<div class="pic place">${drawPlace(A.at)}</div><p>${D.d}</p><h3>To pass the time</h3>` + AJOBS[A.at].map((j, i) => opt(j[0], go(() => afterAct.job(i)), { sub: done('ajob') ? 'One of these a year' : j[1], off: done('ajob') })).join('')
    + (A.called ? '' : `<h3>The queue</h3><p>You’re number ${A.tk}.</p>` + opt('Let somebody go first', go(afterAct.wait), { sub: 'Favour, karma, and a longer wait', off: done('aq') }) + opt('Push in', go(afterAct.push), { sub: 'If nobody notices', off: done('aq') }))
    + '<h3>Somewhere else</h3>' + ['up', 'mid', 'down'].filter(k => k !== A.at).map(k => opt(`Ask to be moved to ${AFTER[k].n.replace('The ', 'the ')}`, go(() => afterAct.move(k)), { sub: A.fav < 25 ? 'Costs 25 favour' : k === 'up' || A.at === 'down' ? '25 favour. They’ll look at your karma' : '25 favour. They’ll think you’re joking', off: A.fav < 25 || done('amove') })).join('')); });
const afterFolk = inAfter(() => { const L = here();
  open('Who’s here', () => `<p>${L.length ? 'Everybody who got here first. One long talk a year.' : 'Nobody that you know, yet. They’ll come. Everybody does.'}</p>` + L.map(p => opt(p.n, () => result(afterAct.sit(p.id), afterFolk), { sub: `${p.role === 'ancestor' ? `Had the name before you. ${cap(kindOf(p))}` : `Your ${roleName(p)}. ${cap(p.role === 'pet' ? petName(p) : kindOf(p))}`}, died at ${p.a}`, off: done('acom') })).join('')); });
const backHome = inAfter(() => { const L = S.ppl.filter(p => p.alive && p.role !== 'ex');
  open('Back home', () => `<p>${L.length ? 'They’re getting on with it. Pick somebody to look in on, once a year.' : 'There’s nobody left back there. They’re all here, somewhere.'}</p>` + L.map(p => opt(p.n, () => lookIn(p.id), { bar: p.r, sub: `Your ${roleName(p)}, ${p.a}` })).join('') + '<h3>Pull a few strings</h3>' + opt('Leave something to be found', () => result(afterAct.gift(), backHome), { sub: '20 favour. 5,000 gold for whoever carries on', off: S.af.fav < 20 || S.af.gift >= 3 || done('agift') }) + opt('Put in a word for the family', () => result(afterAct.word(), backHome), { sub: `20 favour. The ${S.ln}s are ${repWord(line().rep)}`, off: S.af.fav < 20 || done('aword') })); });
function lookIn(id) { const p = S.ppl.find(q => q.id === id), off = done('aliv'), go = f => () => result(f(id), backHome); open(p.n, () => (off ? '<p>You’ve been back once this year. It takes it out of you.</p>' : '') + opt(`Keep ${p.n} company`, go(afterAct.watch), { sub: 'Peace. They won’t know, exactly', off }) + opt('Send a sign', go(afterAct.sign), { sub: 'Works better when you’re at peace', off }) + opt('Be a nuisance', go(afterAct.haunt), { sub: 'Peace, at the cost of favour', off }) + opt('Back', backHome)); }
const desk = inAfter(() => { const A = S.af, k = heirs(), ok = canGo(), why = ok ? '' : `When your number is called, or with ${PASSON} favour`;
  open('The desk', () => `<p>${A.called ? 'It’s your turn. “Where to?” says the desk.' : ok ? 'You aren’t next, but the desk likes you. “Go on, then,” it says. “Where to?”' : `“Number ${A.tk}?” says the desk. “Take a seat.”`}</p>` + (k.length ? '<h3>Carry on as your child</h3>' + k.map(p => opt(`${p.n}, ${p.a}`, () => { playHeir(p.id); artKey = ''; next(); }, { sub: cap(kindOf(p)) + (A.gift ? `. There’s ${gold(A.gift * 5000)} waiting to be found` : '') })).join('') : '')
    + '<h3>Or</h3>' + (S.sp === 'ghost' || S.sp2 === 'ghost' ? '' : opt('Go back as a ghost', () => { comeBack(); artKey = ''; next(); }, { sub: why || 'The same house, the same people, a different sort of door', off: !ok })) + opt('Be born again', again, { sub: why || 'A new life, a bit wiser and a bit calmer than most', off: !ok }) + opt('Stay for good', () => { const t = restHere(); save(); open('Settled', () => `<div class="pic place">${drawPlace(A.at)}</div><p>${t}</p>` + opt('Start a new life', home), true); }, { sub: A.y < 5 ? 'Give it five years first' : 'Settle down. This closes the book on this life', off: A.y < 5 }) + opt('Back to the title page', home, { sub: 'This is kept until you start another life' })); });
const again = inAfter(() => open('Be born again', () => '<p>What will it be this time?</p>' + [...KINDS, 'human'].map(k => opt(spName(k), () => { bornAgain(k); artKey = ''; next(); }, { sub: `Hexpectancy: ${spanOf(k).toLocaleString('en-GB')} years` })).join('') + opt('Back', desk)));
// ---- the cauldron
let mixing = [];
function cauldron() {
  mixing = mixing.filter((k, i) => mixing.slice(0, i + 1).filter(x => x === k).length <= bagN(k)); const redraw = () => { const t = $('db').scrollTop; cauldron(); $('db').scrollTop = t; }, have = Object.keys(ING).filter(k => bagN(k)), pots = Object.keys(S.pot);
  open('The cauldron', () => `<p>Three things go in. ${REC.length} combinations do something. One brew a year.</p><div class="pot">${[0, 1, 2].map(i => { acts.push(() => { mixing.splice(i, 1); redraw(); }); return `<button data-n="${acts.length - 1}"${mixing[i] ? '' : ' disabled'}>${mixing[i] ? ING[mixing[i]][0] : 'Empty'}</button>`; }).join('')}</div>` + opt('Brew it', () => { const L = mixing; mixing = []; result(craftAct.brew(L), cauldron); }, { off: mixing.length < 3 || done('brew'), sub: done('brew') ? 'The pot is still cooling. Next year' : mixing.length < 3 ? 'Pick three below' : 'Stand back a bit' })
    + '<h3>Your bag</h3>' + (have.length ? '<div class="tags">' + have.map(k => { const left = bagN(k) - mixing.filter(x => x === k).length; acts.push(() => { if (mixing.length < 3 && left > 0) mixing.push(k); redraw(); }); return `<button data-n="${acts.length - 1}"${left > 0 && mixing.length < 3 ? '' : ' disabled'}>${ING[k][0]} × ${left}</button>`; }).join('') + '</div>' : '<p>Empty. Gather in the woods, or buy at the market.</p>') + opt('Gather in the woods', () => result(craftAct.gather(), cauldron), { off: done('gather') || S.age < 8, sub: S.age < 8 ? 'From age 8' : 'Once a year' })
    + (pots.length ? '<h3>On the shelf</h3>' + pots.map(id => opt(`${recOf(id)[1]} × ${S.pot[id]}`, () => result(craftAct.drink(id), cauldron), { sub: recOf(id)[3], off: done('pot' + id) || ADULT.includes(id) && S.age < 18 })).join('') : '')
    + `<h3>Book of recipes: ${REC.filter(x => META.rec[x[0]]).length} of ${REC.length}</h3><p>It’s kept between lives.</p>` + REC.map(x => `<div class="ach ${META.rec[x[0]] ? '' : 'off'}"><b>${META.rec[x[0]] ? x[1] : '?'}</b>${META.rec[x[0]] ? `${bagText(x[2]).replace(/^./, c => c.toUpperCase())}. ${x[3]}` : `“${x[4]}”`}</div>`).join('') + opt('Back', lifeMenu));
}
// ---- beasts
function beasts() {
  const full = pets().length >= 5;
  open('Beasts', () => (pets().length ? pets().map(p => opt(p.n, () => one(p.id), { sub: `${cap(petName(p))}, ${p.a}. Training ${p.tr || 0}. ${good(p).map(g => PERK[g]).join('. ')}`, bar: p.r })).join('') : '<p>Raise one from an egg, train it, show it, and let it help. Two grown ones that like you might have young, and nobody can say what.</p>')
    + '<h3>At the market</h3>' + (full ? '<p>Five is plenty. The neighbours have said so.</p>' : S.age < 5 ? '<p>You are too young to be trusted with an egg.</p>' : Object.keys(BEAST).filter(k => BEAST[k][1]).map(k => `<div class="row1"><i>${drawBeast({ kind: k })}</i>${opt(k === 'own' ? cap(SP[S.sp].pet) : BEAST[k][0], () => result(petAct.get(k), beasts), { sub: `${PERK[BEAST[k][3]]}. ${BEAST[k][4]}`, end: gold(BEAST[k][1]), off: S.gold < BEAST[k][1] })}</div>`).join('')) + opt('Back', lifeMenu));
}
// ---- the daily life
function dailyScreen() {
  const key = dayKey(), d = dayOf(key), R = META.daily[key], on = S && S.daily === key && !S.dead, n = streak(), g = GOALS[d.g], stars5 = g[3](d);
  open('Today’s life', () => `<div class="pic">${drawScene(d.sp, 3, 0, '0 30 400 200')}</div><p><b>${dayTitle(key)}.</b> Everybody who plays today is born as the same person: ${esc(d.n)}, ${art(spName(d.sp))}, in ${d.ct ? `${COUNTRY[d.ct].n}, in ` : ''}${d.y0}.</p><p>The goal: <b>${g[0].toLowerCase()}</b>.${d.g === 1 ? '' : ''}</p>` + (R && R.a ? `<p>You scored ${'★'.repeat(R.st)}${'☆'.repeat(5 - R.st)}, with ${g[2](R.s)}. There’s a new one at midnight.</p>` + shareButton(key) : `<p class="tiny">Stars at ${stars5.map(x => d.g === 1 ? x.toLocaleString('en-GB') : x).join(', ')}. One finished life a day, no heirs. ${going() && !S.daily ? `${esc(S.n)} will be kept safe, exactly as you left things.` : ''}</p>` + opt(on ? 'Carry on' : 'Begin', () => { if (!on) { startDaily(key); artKey = ''; } next(); }))
    + (n > 1 ? `<p>You’ve finished ${n} days in a row.</p>` : '') + '<p id="note" role="status"></p>');
}
const shareButton = key => opt('Copy the result to share', async () => { const t = dayShare(key); let ok = false; try { await navigator.clipboard.writeText(t); ok = true; } catch (e) {} note().innerHTML = ok ? 'Copied.' : `Copy this:<br>${esc(t).replace(/\n/g, '<br>')}`; });
function dailyEnd() {
  const key = S.daily, d = dayOf(key), R = META.daily[key];
  open('The end of the day', () => `<div class="pic">${mine()}</div><p><b>${esc(S.n)} ${esc(S.ln)}</b> ${esc(S.dead.why)}, aged ${S.age}.</p><p>The goal was to ${GOALS[d.g][0].toLowerCase()}. You finished with ${GOALS[d.g][2](R.s)}.</p><p class="stars" aria-label="${R.st} stars out of 5">${'★'.repeat(R.st)}${'☆'.repeat(5 - R.st)}</p>` + shareButton(key) + '<p id="note" role="status"></p>' + opt(META.park ? `Go back to being ${META.park.n}` : 'Back to the title page', () => { unpark(); artKey = ''; save(); if (going()) next(); else home(); }), true);
}
// ---- everything kept between lives
function collection() {
  const n = RELICS.filter(r => META.relics[r.id]).length;
  open('Collection', () => opt('Book of recipes', () => open('Book of recipes', () => REC.map(x => `<div class="ach ${META.rec[x[0]] ? '' : 'off'}"><b>${META.rec[x[0]] ? x[1] : '?'}</b>${META.rec[x[0]] ? `${bagText(x[2])}. ${x[3]}` : `“${x[4]}”`}</div>`).join('') + opt('Back', collection)), { end: `${REC.filter(x => META.rec[x[0]]).length} of ${REC.length}` }) + opt('Achievements', achievements, { end: `${ACH.filter(a => META.ach[a[0]]).length} of ${ACH.length}` }) + opt('Past lives', yard, { end: String(META.graves.length) }) + `<h3>The cabinet: ${n} of ${RELICS.length} relics</h3><p>Relics come from expeditions, and stay for good. Find all three from one place, and every new life starts a little better.</p>`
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
    + (top ? '<h3>Rule, once a year</h3>' + [['hide', 'A quiet year', 'Good for your cover'], ['grow', 'Open the doors', 'Strength, but people notice'], ['peace', 'Make peace with another clan', 'Karma and cover'], ['war', 'Go to war with another clan', 'Money and glory, or neither'], ['tax', 'Raise the dues', 'Money, at the price of loyalty'], ['feast', 'Throw a feast', '4,000 gold. Loyalty and mood', S.gold < 4000]].map(([k, n, s, off]) => opt(n, go(clanAct[k]), { sub: s, off: off || done('clanrule') })).join('')
      : opt('Do it a favour', go(clanAct.favour), { sub: 'Standing', off: done('clan') }) + opt(`Pay tribute`, go(clanAct.tribute), { sub: 'Standing', end: gold(tribute()), off: done('clangold') || S.gold < tribute() }) + opt(c.r < 4 ? 'Ask to rise' : 'Challenge the leader', go(clanAct.rise), { sub: c.st < NEED[c.r] ? `Needs a standing of ${NEED[c.r]}` : c.r < 4 ? `To ${RANKS[c.r + 1].toLowerCase()}` : 'At midnight, with everybody watching', off: c.st < NEED[c.r] || done('clanrise') }))
    + (canSit() ? opt('The Night Council', nightCouncil, { sub: S.cn && S.cn.high ? 'You hold the High Seat' : 'Your chair is waiting' }) : `<p>Elders of the clan get a chair on the Night Council${isHuman() ? ', though not human ones' : ''}.</p>`) + opt('Leave the clan', go(clanAct.leave)) + opt('Back', people));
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
const yard = () => open('Graveyard', () => META.graves.length ? META.graves.map(g => `<div class="stone"><i>${face(g, '110 50 180 180')}</i><div><b>${esc(g.n)}</b><small>${esc(cap(kindOf(g)))}, ${g.a}${g.y ? `, born ${g.y}` : ''}. ${esc(cap(g.why))}.</small><small>${esc(g.r)}, ${gold(g.g)}${g.e && AFTER[g.e] ? `. Settled in ${AFTER[g.e].n.replace('The ', 'the ')}`.replace('in Up', 'Up').replace('in Down', 'Down') : ''}</small></div></div>`).join('') : '<p>Nobody here yet. Give it time.</p>');
const help = () => open('How to play', () => '<p>You live on Earth, in an ordinary country, among people who have no idea that you exist. Have a life, and don’t get found out.</p><p>Press <b>Age up</b> to live another year. Between birthdays, use the other buttons as much as you like; most things work once a year.</p><p><b>Your creature’s own stat</b> drains every year. Top it up under Secret, then Powers, or bad things happen.</p><p><b>Cover</b> is how well you pass as human. When it runs low, a hunter may come, and when it runs out, one will.</p><p><b>Staying hidden</b> is under Secret. A slip leaves a loose end, and enough of them will set somebody asking questions. Tidy up, put them off the scent, live carefully, or move. If you age slowly, your papers will stop adding up, and you’ll need new ones.</p><p>Tap <b>What you are</b> on the portrait to see what everybody else sees.</p><p><b>Town</b> opens the map. Neighbours remember what you do. You can move to another city, or another country, under Life.</p><p><b>People</b> has everybody you know, and most of them don’t know about you. You can tell them. It may go well.</p><p><b>Work</b> has ordinary jobs, jobs among your own kind, and callings like acting or football. Being famous makes it harder to hide.</p><p><b>Your own kind</b> have clans, courts, a Night Council, a bank and a prison, and they keep all of it out of sight. Clans are under People.</p><p><b>Close calls</b> come along now and then, and they can kill you. Each way out leans on one of your bars, and says how risky it looks.</p><p><b>When you die</b>, you can carry on as one of your children, or see what comes next.</p><p>You can also be <b>human</b>, from the start or partway through, if you find the right recipe.</p>');

// ---- title page
function home() { close(); $('game').hidden = true; $('start').hidden = false; theme('witch'); Sound.theme('witch'); document.body.classList.toggle('first', !!META.intro && !going() && !META.graves.length); $('random').textContent = META.intro && !META.graves.length ? 'Be born' : 'Be born at random'; $('resume').hidden = !going(); if (going()) $('resume').textContent = S.af ? `Back to the late ${S.n}` : S.daily ? `Carry on with today’s life, ${S.age}` : `Continue as ${S.n}, ${S.age}`; const T0 = META.daily[dayKey()]; $('day').textContent = T0 && T0.a ? `Today’s life ${'★'.repeat(T0.st)}${'☆'.repeat(5 - T0.st)}` : 'Today’s life'; if (newer) location.reload(); }
$('cards').innerHTML = [...KINDS, 'human'].map(k => `<li${k === 'human' ? ' class="hum"' : ''}><button data-sp="${k}" style="background:${SP[k].bg};--k:${SP[k].a}"><i>${drawScene(k, 3, 0, k === 'human' ? '10 40 380 215' : '80 20 240 240')}</i><span>${['werewolf', 'witch', 'zombie'].includes(k) ? '<b class="tag">Good first life</b>' : ''}<b>${SP[k].n}</b>${SP[k].blurb}<em>Hexpectancy: ${SP[k].span.toLocaleString('en-GB')} years</em></span></button></li>`).join('');
$('cards').addEventListener('click', e => { const b = e.target.closest('[data-sp]'); if (b) born(b.dataset.sp); });
const begin = (sp, o) => { newLife(sp, o); artKey = ''; next(); };
// everything about a birth is rolled first, and then any of it can be changed
function born(sp, ch) {
  if (S && S.daily) unpark();
  const need = ch ? ch[3] : {}, kinds = need.y0 ? KINDS.filter(k => SP[k].span > 700) : need.half ? KINDS : [...KINDS, 'human'], d = {}, typed = {}, few = META.intro && !ch, all = Object.values(COUNTRY), plain = c => c.n.replace('the ', '');
  const opts = (L, on) => L.map(([v, t]) => `<option value="${v}"${String(v) === String(on) ? ' selected' : ''}>${esc(t)}</option>`).join(''), was = S, half = () => [...(need.half ? [] : [['', 'None']]), ...KINDS.filter(k => k !== d.sp).map(k => [k, SP[k].n])];
  const names = () => { S = null; if (!typed.n) d.n = firstName(d.pr, COUNTRY[d.ct]); if (!typed.ln) d.ln = lastName(d.pr, COUNTRY[d.ct]); S = was; };
  const roll = () => { delete typed.n; delete typed.ln; d.sp = sp || pick(kinds); d.pr = chance(.06) ? 'they' : pick(['she', 'he']); d.ct = someLand(d.sp); d.town = someCity(d.ct); d.y0 = need.y0 || someYear(); d.sp2 = need.half ? pick(KINDS.filter(k => k !== d.sp)) : ''; d.look = rnd(1e6); names(); };
  const years = need.y0 ? [[need.y0, need.y0]] : Array.from({ length: NOW - 1949 }, (_, i) => [NOW - i, NOW - i]);
  const draw = () => { // puts what's in d into the form
    if (!$('kind')) return; theme(d.sp); $('dt').textContent = ch ? ch[1] : SP[d.sp].n; $('blurb').textContent = ch ? ch[2] : SP[d.sp].blurb; $('bp').innerHTML = drawScene(d.sp, 3, d.look, '30 20 340 200', { sp2: d.sp2 }); $('kind').value = d.sp; $('pr').value = d.pr; $('fn').value = d.n; $('lnm').value = d.ln; $('ct').value = d.ct; $('cty').innerHTML = opts(COUNTRY[d.ct].c.map(t => [t, t]), d.town); $('yy').value = d.y0;
    $('half').innerHTML = opts(half(), d.sp2); $('half').closest('label').hidden = d.sp === 'human'; const f = $('fsn'); if (f) f.textContent = SP[d.sp].stat; const H = COUNTRY[d.ct].old.includes(d.sp); $('oldst').textContent = H ? `They have old stories about ${plural(d.sp)} in ${COUNTRY[d.ct].n}.` : '';
  };
  roll(); open(ch ? ch[1] : SP[d.sp].n, () => `<div class="pic" id="bp"></div><p id="blurb"></p>`
    + `<label class="lab"${sp || need.sp ? ' hidden' : ''}>Creature<select id="kind">${opts(kinds.map(k => [k, SP[k].n]), d.sp)}</select></label><label class="lab">Gender<select id="pr"><option value="she">Female</option><option value="he">Male</option><option value="they">Non-binary</option></select></label><div class="two"><label class="lab">First name<input id="fn" maxlength="24" autocomplete="off"></label><label class="lab">Family name<input id="lnm" maxlength="24" autocomplete="off"></label></div>`
    + `<div class="two"><label class="lab">Country<select id="ct">${PARTS2.map(p => `<optgroup label="${p}">${opts(all.filter(c => c.part === p).sort((a, b) => plain(a).localeCompare(plain(b))).map(c => [c.id, plain(c)]), d.ct)}</optgroup>`).join('')}</select></label><label class="lab">City<select id="cty"></select></label></div><p class="tiny" id="oldst"></p>`
    + (few ? opt('More choices', () => { $('more').hidden = false; $('db').querySelector('.mo').hidden = true; }, { sub: 'The year, or being half of something else', quiet: 1 }).replace('class="opt', 'class="mo opt') : '')
    + `<div id="more"${few ? ' hidden' : ''}><div class="two"><label class="lab">Year of birth<select id="yy">${opts(years, d.y0)}${need.y0 ? '' : `<optgroup label="Long ago">${opts(STARTS.filter(y => y < 1950).reverse().map(y => [y, `${y}: ${ERAS[eraOf(y)][1]}`]), d.y0)}</optgroup>`}</select></label><label class="lab">Other half<select id="half"></select></label></div>`
    + (ch ? '' : `${opt('Ask Fate a favour', () => { $('fate').hidden = false; $('db').querySelector('.fav').hidden = true; }, { sub: 'Choose what you’re born with', quiet: 1 }).replace('class="opt', 'class="fav opt')}<div id="fate" hidden><p>Fate has put the kettle on, and moved some papers. You can’t win challenges with a life that you shaped yourself.</p>${[['h', 'Health'], ['w', 'Wits'], ['l', 'Looks'], ['s', '<span id="fsn"></span>']].map(([k, t]) => `<label class="lab rng">${t}<input type="range" min="0" max="100" value="70" id="f${k}"></label>`).join('')}<label class="tick"><input type="checkbox" id="froy">Next in line to a hidden throne</label><label class="tick"><input type="checkbox" id="fgold">A small fortune, in the cot</label></div>`) + '</div>'
    + (going() ? `<p>${S.af ? `This leaves the late ${esc(S.n)} where they are, for good.` : `This ends your current life as ${esc(S.n)}.`}</p>` : '') + '<div class="two foot">' + opt('Shuffle', () => { roll(); draw(); }, { quiet: 1 }) + opt('Be born', () => begin(d.sp, { n: d.n.trim(), ln: d.ln.trim(), pr: d.pr, ct: d.ct, town: d.town, look: d.look, sp2: d.sp2, y0: d.y0, chal: ch ? ch[0] : null, weave: $('fate') && !$('fate').hidden ? { h: +$('fh').value, w: +$('fw').value, l: +$('fl').value, s: +$('fs').value, royal: $('froy').checked, gold: $('fgold').checked } : null })) + '</div>');
  draw(); const on = (id, f) => { $(id).onchange = e => { f(e.target.value); draw(); }; };
  on('kind', v => { d.sp = v; if (d.sp2 === v || v === 'human') d.sp2 = need.half ? pick(KINDS.filter(k => k !== v)) : ''; }); on('pr', v => { d.pr = v; if (typed.ln) d.ln = lnFor(d.ln, v); names(); }); on('ct', v => { d.ct = v; d.town = someCity(v); names(); }); on('cty', v => d.town = v); on('yy', v => d.y0 = +v); on('half', v => d.sp2 = v);
  $('fn').oninput = e => { d.n = e.target.value; typed.n = !!d.n.trim(); }; $('lnm').oninput = e => { d.ln = e.target.value; typed.ln = !!d.ln.trim(); };
}
$('day').onclick = dailyScreen;
$('random').onclick = () => { const sp = chance(.08) ? 'human' : pick(KINDS); if (S && S.daily) unpark(); if (META.intro && !META.graves.length && !going()) return begin(pick(['vampire', 'werewolf', 'witch', 'ghost', 'zombie']), { y0: between(1985, 2010) }); going() ? born() : begin(sp, { sp2: chance(.12) ? pick(KINDS) : '' }); };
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
  const own = S && S.daily ? META.park : S, life = own && (!own.dead || own.af && !own.af.gone) ? { ...own, log: [own.log[0], ...own.log.slice(1).slice(-14)] } : null;
  const b = await squeeze(new TextEncoder().encode(JSON.stringify({ S: life, META: { ...META, park: null, seen: {}, told: {} } })), new CompressionStream('deflate-raw'));
  return 'H1.' + btoa(Array.from(b, x => String.fromCharCode(x)).join(''));
}
// a code can come from anywhere, so nothing in it is trusted: no markup, only real numbers, only names the game knows
const tidy = v => typeof v === 'string' ? v.replace(/[<>"&]/g, '').slice(0, 600) : typeof v === 'number' ? (Number.isFinite(v) ? v : 0) : Array.isArray(v) ? v.slice(0, 400).map(tidy) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).filter(([k]) => /^[\w$ ’-]{1,24}$/.test(k) && k !== '__proto__').map(([k, x]) => [k, tidy(x)])) : v === true || v === false ? v : null;
const num = (o, ks) => ks.every(k => typeof o[k] === 'number');
function goodAfter(L) { // a life that has ended, and carried on
  const A = L.af, D = L.dead; if (!A || !Object.hasOwn(AFTER, A.at) || !num(A, ['y', 'fav', 'pc', 'tk', 'called', 'gift', 'moved']) || !Array.isArray(A.met) || typeof D.why !== 'string') return false; A.gone = 0; A.gift = Math.max(0, Math.min(3, A.gift)); D.done = 1; if (!Object.hasOwn(HEIRLOOM, D.ribbon)) D.ribbon = 'Quietly odd'; return true;
}
function goodLife(L) {
  return !!L && Object.hasOwn(SP, L.sp) && num(L, ['age', 'h', 'm', 'w', 'l', 's', 'c', 'k', 'gold', 'grade', 'home', 'jail', 'uni', 'nid', 'look', 'gen', 'deg']) && (!L.dead || goodAfter(L)) && ['n', 'ln', 'pr', 'town'].every(k => typeof L[k] === 'string')
    && L.home >= -1 && L.home < 4 && Array.isArray(L.items) && L.items.every(i => ITEMS.some(x => x[0] === i)) && ['used', 'seen', 'flags'].every(k => L[k] && typeof L[k] === 'object') && Array.isArray(L.fresh)
    && Array.isArray(L.ppl) && L.ppl.every(p => p && num(p, ['id', 'a', 'r']) && typeof p.n === 'string' && /^[a-z]+$/.test(p.role) && (p.sp === 'human' || Object.hasOwn(SP, p.sp)))
    && Array.isArray(L.log) && L.log.length && L.log.every(g => g && num(g, ['a']) && Array.isArray(g.l) && g.l.every(x => Array.isArray(x) && typeof x[0] === 'string'))
    && (!L.job || jobDef(L.job.id) && [0, 1, 2, 3].includes(L.job.lv) && num(L.job, ['y', 'p', 'raise'])) && (!L.ail || typeof L.ail.n === 'string' && num(L.ail, ['y'])) && (!L.ev || L.ev.q && goodQ(L.ev) || L.ev.peril && !!perilOf(L.ev.peril) || L.ev.trip && DEST.some(d => d.id === L.ev.trip) && Array.isArray(L.ev.order) && L.ev.order.length === 4 && L.ev.order.every(i => [0, 1, 2, 3].includes(i)) && num(L.ev, ['step', 'got', 'lost', 'gold']) && [0, 1, 2, 3].includes(L.ev.step) || L.ev.hunter && typeof L.ev.n === 'string' || Object.hasOwn(EVID, L.ev.i));
}
// the parts that came with later versions: keep what makes sense, drop the rest
function neat(L) {
  const int = (o, max) => Object.fromEntries(Object.entries(o || {}).filter(([k, v]) => ['tone', 'hair', 'cut', 'wear', 'acc'].includes(k) && Number.isInteger(v) && v >= 0 && v < max)), txt = v => typeof v === 'string' ? v : '';
  L.sp2 = Object.hasOwn(SP, L.sp2 || '') && L.sp2 !== L.sp ? L.sp2 : ''; L.o = int(L.o, 12); if (!Number.isInteger(L.y0)) delete L.y0; if (!Number.isFinite(L.s2)) L.s2 = 75; L.st = L.st && typeof L.st === 'object' ? Object.fromEntries(Object.entries(L.st).filter(([, v]) => Number.isFinite(v))) : {};
  if (!L.clan || !num(L.clan, ['r', 'st', 'pow']) || ![0, 1, 2, 3, 4, 5].includes(L.clan.r)) L.clan = null; L.hl = (Array.isArray(L.hl) ? L.hl : []).filter(h => h && txt(h.n) && ['h', 'm', 'w', 'l', 's', 'c', 'gold'].includes(h.k) && num(h, ['v'])).slice(0, 6); L.biz = (Array.isArray(L.biz) ? L.biz : []).filter((b, i, A) => b && BIZ.some(x => x[0] === b.id) && num(b, ['rep', 'y']) && [1, 2, 3, 4, 5].includes(b.lv) && A.findIndex(x => x && x.id === b.id) === i).slice(0, 3); { const obj = o => o && typeof o === 'object' && !Array.isArray(o) ? o : {}, only = (o, ok) => Object.fromEntries(Object.entries(obj(o)).filter(([k, v]) => ok(k) && Number.isFinite(v) && v > 0));
    L.bag = only(L.bag, k => Object.hasOwn(ING, k)); L.pot = only(L.pot, k => REC.some(x => x[0] === k)); if (!Number.isFinite(L.off)) L.off = 0; if (L.age >= 18 && L.age - L.off < 18) L.off = L.age - 18; const city = t => typeof t === 'string' && (Object.hasOwn(CITYK, t) || Object.hasOwn(WASTOWN, t)); if (!Object.hasOwn(COUNTRY, txt(L.ct))) delete L.ct; if (!city(L.mayor)) L.mayor = null; if (!city(L.town)) L.town = 'London'; delete L.daily; delete L.goal;
    L.tw = Object.fromEntries(Object.entries(obj(L.tw)).filter(([t, T]) => city(t) && T && num(T, ['g', 'me', 'y']) && Array.isArray(T.nb) && T.nb.length === 5 && Object.keys(NB).every((k, i) => { const p = T.nb[i]; return p && p.k === k && typeof p.n === 'string' && num(p, ['a', 'r']) && (!p.odd || KINDS.includes(p.odd)); })));
    const C = L.cn; if (C && obj(C.rel) === C.rel) { for (const k of KINDS) if (!Number.isFinite(C.rel[k])) C.rel[k] = 0; if (!Array.isArray(C.my)) delete C.my; } if (!C || !KINDS.every(k => Number.isFinite(obj(C.rel)[k])) || !Array.isArray(C.laws) || !C.laws.every(motionOf) || C.m && !motionOf(C.m)) L.cn = null; for (const p of L.ppl || []) if (p.role === 'pet') { if (!Object.hasOwn(BEAST, p.kind || '')) p.kind = 'own'; if (p.kind2 && !Object.hasOwn(BEAST, p.kind2)) delete p.kind2; if (!Number.isFinite(p.tr)) p.tr = 0; } }
  { const P = L.pen, m = P && P.mate; if (!L.jail || !P || !num(P, ['y', 'rs', 'wd', 'dig', 'app']) || typeof P.w !== 'string' || !m || !num(m, ['a', 'r']) || !MATES[m.i] || typeof m.n !== 'string' || !Object.hasOwn(SP, m.sp)) L.pen = null; if (!L.dead || !L.af) L.af = null; }
  L.line = txt(L.line); L.chal = txt(L.chal); for (const p of L.ppl) if (!Object.hasOwn(SP, p.sp2 || '')) p.sp2 = ''; return L;
}
function neatLines(M) {
  const out = {}; for (const [id, L] of Object.entries(M && typeof M === 'object' ? M : {}).slice(0, 12)) if (/^\w{2,24}$/.test(id) && L && typeof L.ln === 'string' && Number.isFinite(L.rep) && Array.isArray(L.m)) out[id] = { ln: L.ln, rep: L.rep, t: +L.t || 0, ban: (Array.isArray(L.ban) ? L.ban : []).filter(t => TOWNS.includes(t)), m: L.m.filter(p => p && Object.hasOwn(SP, p.sp) && num(p, ['b', 'a', 'look']) && ['n', 'why', 'r'].every(k => typeof p[k] === 'string')).map(p => neat({ ...p, ppl: [], w: typeof p.w === 'string' ? p.w : '', k: (Array.isArray(p.k) ? p.k : []).filter(x => typeof x === 'string') })) }; return out;
}
async function unpack(t) {
  const m = /H1\.([A-Za-z0-9+/=]+)/.exec(t.replace(/\s+/g, '')); if (!m) return null;
  try {
    const raw = await squeeze(Uint8Array.from(atob(m[1]), c => c.charCodeAt(0)), new DecompressionStream('deflate-raw')); if (raw.length > 4e6) return null;
    const o = tidy(JSON.parse(new TextDecoder().decode(raw))), M = o.META; if (!M || typeof M !== 'object') return null;
    return { S: goodLife(o.S) ? neat(o.S) : null, META: { ach: M.ach || {}, done: M.done || {}, chal: M.chal || {}, relics: M.relics || {}, rec: M.rec || {}, daily: Object.fromEntries(Object.entries(M.daily || {}).filter(([k, v]) => /^\d{4}-\d\d-\d\d$/.test(k) && v && num(v, ['st', 'a', 's']) && v.st >= 0 && v.st <= 5)), lines: neatLines(M.lines), graves: (Array.isArray(M.graves) ? M.graves : []).filter(g => g && Object.hasOwn(SP, g.sp) && num(g, ['a', 'g', 'look']) && ['n', 'why', 'r'].every(k => typeof g[k] === 'string')) } };
  } catch (e) { return null; }
}
// graves and achievements from both copies are kept. The life in the code replaces the one here only if the player says so
function join(o, life) {
  for (const a of ACH) if (o.META.ach[a[0]]) META.ach[a[0]] = 1;
  for (const k in SP) if (o.META.done[k]) META.done[k] = 1;
  for (const c of CHAL) if (o.META.chal[c[0]]) META.chal[c[0]] = 1;
  for (const r of RELICS) if (o.META.relics[r.id]) META.relics[r.id] = 1;
  for (const x of REC) if (o.META.rec[x[0]]) META.rec[x[0]] = 1;
  for (const k in o.META.daily) if (!(META.daily[k] || {}).a) META.daily[k] = o.META.daily[k];
  for (const i in o.META.lines) if (!META.lines[i] || META.lines[i].m.length < o.META.lines[i].m.length) META.lines[i] = o.META.lines[i];
  const id = g => [g.n, g.sp, g.a, g.look].join(), have = new Set(META.graves.map(id));
  META.graves = [...META.graves, ...o.META.graves.filter(g => !have.has(id(g)))].slice(0, 40);
  META.intro = 0; if (life && o.S) { if (S && S.daily) unpark(); S = o.S; mend(); artKey = ''; } save();
}
function carry() {
  const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1, after = 'After that it works without internet, and gets every new version by itself whenever you’re online.';
  open('Take it with you', () => (!installable ? `<p>The version you can install is on its own page: <a href="${HOME}" target="_blank" rel="noopener">nejat15.github.io/Hexpectancy</a>. Bring your save along with the code below.</p>`
    : standalone() ? '<p>You’re playing the installed game. It gets every new version by itself whenever you’re online.</p>'
    : asker ? `<p>Install it like any other app. ${after}</p>` + opt('Install', async () => { const q = asker; asker = null; q.prompt(); await q.userChoice; carry(); })
    : `<p>${ios ? 'Tap the Share button in Safari, then Add to Home Screen. Open it from there once while you’re online, so it can save itself.' : 'Open your browser’s menu and pick Install, or Add to Home screen.'} ${after}</p>`)
    + (installable ? `<p id="kept" role="status">${KEEP[kept]()}</p>` : '')
    + '<h3>Your save</h3><p>Every copy of the game keeps its own save. Copy yours as a code here, and paste it there.</p><textarea id="code" rows="3" spellcheck="false" placeholder="Paste a code here" aria-label="Save code"></textarea><p id="note" role="status"></p>'
    + opt('Copy my save', async () => { const box = $('code'), t = await pack(); box.value = t; box.select(); let ok = false; try { await navigator.clipboard.writeText(t); ok = true; } catch (e) { try { ok = document.execCommand('copy'); } catch (x) {} } note().textContent = ok ? 'Copied. Paste it into the other copy of the game.' : 'Copy the code from the box, all of it.'; })
    + opt('Load this code', async () => {
      const o = await unpack($('code').value); if (!o) { note().textContent = 'That code doesn’t work. Copy it again, all of it.'; return; }
      const ok = life => { join(o, life); home(); if (life && o.S) next(); };
      if (S && S.daily) unpark(); if (o.S && going()) open('Two lives', () => `<p>The code holds the life of ${esc(o.S.n)} ${esc(o.S.ln)}, ${o.S.age}. You are in the middle of being ${esc(S.n)} ${esc(S.ln)}, ${S.age}. Only one can carry on.</p>` + opt(`Carry on as ${o.S.n}`, () => ok(true)) + opt(`Stay ${S.n}`, () => ok(false), { sub: 'Graves and achievements from the code are still added' }));
      else ok(true);
    }));
}
$('get').onclick = carry;

function boot(d) {
  if (!d || !d.META) { try { d = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { d = null; } }
  if (d && d.META) { META = d.META; S = d.S; mend(); mendMeta(); if (META.park && !(S && S.daily)) META.park = null; }
  else { META.intro = 1; mendMeta(); }
  home(); if (d && d.playing && going()) next();
}
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => ({ ...state(), playing: !$('game').hidden }));
if (hot && hot.ready) hot.ready(boot); else boot(hot && hot.data);
window.started = true; if (/[?&]again=/.test(location.search)) try { history.replaceState(null, '', location.pathname); } catch (e) {}
}

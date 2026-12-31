// Small games: a fight, an escape, a safe, a bog, runes, cards and a race. Each draws into el and calls done(true or false) once
const Games = {
  // stop the marker in the light part, twice out of three
  fight(el, skill, foe, done) {
    const wide = Math.max(16, Math.min(36, 14 + skill * 22)); let round = 1, hits = 0, pos = 0, dir = 1, last = 0, raf = 0, wait = false, over = false, zone = 0;
    el.innerHTML = `<p id="gt"></p><div class="track"><b></b><i></i></div><div class="pips"></div><button class="opt mid" id="gs">Strike</button><p class="tiny">Press when the marker is in the light. Space works too. Best of three.</p>`;
    const mark = el.querySelector('.track i'), box = el.querySelector('.track b'), say = el.querySelector('#gt'), pips = el.querySelector('.pips'), res = [];
    const place = () => { zone = 8 + Math.random() * (84 - wide); box.style.left = zone + '%'; box.style.width = wide + '%'; pips.innerHTML = [0, 1, 2].map(i => `<span class="${res[i] == null ? '' : res[i] ? 'hit' : 'miss'}"></span>`).join(''); };
    const go = t => { if (over || !el.isConnected || !mark.isConnected) return; if (!wait) { const dt = Math.min(50, t - (last || t)); pos += dir * dt * (.055 + round * .018); if (pos > 100) { pos = 100; dir = -1; } if (pos < 0) { pos = 0; dir = 1; } mark.style.left = pos + '%'; } last = t; raf = requestAnimationFrame(go); };
    const strike = () => {
      if (wait || over) return; wait = true; const hit = pos >= zone - 1 && pos <= zone + wide + 1; res.push(hit); if (hit) hits++; Sound.fx(hit ? 'hit' : 'miss');
      say.textContent = hit ? ['A good clean hit.', `${foe} has lost a hat.`, 'Right on the nose.'][round - 1] : ['You hit the dresser.', 'A swing and a draught.', `${foe} has done this before.`][round - 1]; const z = zone; place(); box.style.left = z + '%';
      const lost = round - hits; round++;
      setTimeout(() => { if (hits > 1 || lost > 1) { over = true; cancelAnimationFrame(raf); removeEventListener('keydown', key, true); done(hits > 1); } else { wait = false; place(); say.textContent = `Round ${round}.`; } }, 900);
    };
    const key = e => { if (!el.isConnected || !mark.isConnected) return removeEventListener('keydown', key, true); if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); if (!e.repeat) strike(); } };
    addEventListener('keydown', key, true); el.querySelector('#gs').onclick = strike; say.textContent = `Round 1. ${foe} squares up to you.`; place(); raf = requestAnimationFrame(go);
  },
  // sneak across the gaol. You move, then the warders move
  sneak(el, done) {
    const W = 6, H = 6, goal = [5, 0], same = (a, b) => a[0] === b[0] && a[1] === b[1]; let wall, guards, me, left, over = false;
    const at = (g, t) => { const L = g.path, n = L.length * 2 - 2, k = (t + g.o) % n; return L[k < L.length ? k : n - k]; }, blocked = (x, y) => x < 0 || y < 0 || x >= W || y >= H || wall.some(w => w[0] === x && w[1] === y);
    const caught = (a, b, t) => guards.some(g => same(at(g, t + 1), b) || same(at(g, t), b) && same(at(g, t + 1), a));
    function shortest() { let L = [[[0, 5], 0, []]]; const seen = new Set(['0,5,0']); while (L.length) { const N = []; for (const [p, t, way] of L) { if (same(p, goal)) return way; if (t > 22) continue; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [0, 0]]) { const q = [p[0] + dx, p[1] + dy], k = q + ',' + (t + 1); if (blocked(...q) || seen.has(k) || caught(p, q, t)) continue; seen.add(k); N.push([q, t + 1, [...way, [dx, dy]]]); } } L = N; } return []; }
    let t = 0, best = 0; do {
      wall = []; for (let i = 0; i < 7; i++) wall.push([rnd(W), rnd(H)]); wall = wall.filter(w => !same(w, [0, 5]) && !same(w, goal));
      guards = [1, 3].map(row => { const y = row + rnd(2), free = []; for (let x = 0; x < W; x++) free.push(blocked(x, y) ? 0 : 1); let a = 0, b = -1, s = 0; for (let x = 0; x <= W; x++) if (!free[x]) { if (x - s > b - a + 1) { a = s; b = x - 1; } s = x + 1; } const path = []; for (let x = a; x <= b; x++) path.push([x, y]); return { path, o: rnd(8) }; }).filter(g => g.path.length > 2);
      el.way = guards.length === 2 && !guards.some(g => same(at(g, 0), [0, 5])) ? shortest() : []; best = el.way.length;   // there's always a way through
    } while (best < 11 || best > 18);
    me = [0, 5]; left = best + 7;
    el.innerHTML = `<p id="gt">Get to the drain. You move first, then the warders do.</p><div class="yard"></div><div class="pad"><button data-m="0,-1" aria-label="Up">↑</button><button data-m="-1,0" aria-label="Left">←</button><button data-m="0,0">Wait</button><button data-m="1,0" aria-label="Right">→</button><button data-m="0,1" aria-label="Down">↓</button></div>`;
    const yard = el.querySelector('.yard'), say = el.querySelector('#gt');
    const draw = () => { let h = ''; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const g = guards.find(g => same(at(g, t), [x, y])), n = g && at(g, t + 1); h += `<button data-c="${x},${y}" tabindex="-1" class="${wall.some(w => same(w, [x, y])) ? 'wall' : ''}${same([x, y], goal) ? ' goal' : ''}">${same(me, [x, y]) ? '<b class="you">You</b>' : g ? `<b class="ward">${n[0] > x ? '→' : n[0] < x ? '←' : '•'}</b>` : same([x, y], goal) ? 'Drain' : ''}</button>`; } yard.innerHTML = h; };
    const end = w => { over = true; removeEventListener('keydown', key, true); Sound.fx(w ? 'hit' : 'miss'); setTimeout(() => done(w), 900); };
    const move = (dx, dy) => {
      if (over) return; const q = [me[0] + dx, me[1] + dy]; if (blocked(...q)) return; const hit = caught(me, q, t); me = q; t++; left--; draw(); Sound.fx('tap');
      if (hit) { say.textContent = 'A hand on your collar.'; return end(false); } if (same(me, goal)) { say.textContent = 'Down you go.'; return end(true); } if (left <= 0) { say.textContent = 'The bell has rung. They are counting heads, and are one short.'; return end(false); }
      say.textContent = `${left} ${left === 1 ? 'move' : 'moves'} until the bell.`;
    };
    const key = e => { if (!el.isConnected || !yard.isConnected) return removeEventListener('keydown', key, true); const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key]; if (d) { e.preventDefault(); move(...d); } };
    addEventListener('keydown', key, true); el.querySelector('.pad').onclick = e => { const b = e.target.closest('[data-m]'); if (b) move(...b.dataset.m.split(',').map(Number)); };
    yard.onclick = e => { const b = e.target.closest('[data-c]'); if (!b) return; const [x, y] = b.dataset.c.split(',').map(Number), dx = x - me[0], dy = y - me[1]; if (Math.abs(dx) + Math.abs(dy) <= 1) move(dx, dy); }; draw();
  },
  // four dials, seven tries
  spar(el, done, hard = .2, mine = [], health = 80) { // grab beats hit, hit beats trick, trick beats grab. They give away what they're about to do, mostly
    const TELL = { grab: ['Their arms have gone wide.', 'They’re looking at your collar.', 'They’ve taken off their rings.'], hit: ['A shoulder’s gone back.', 'They’ve made a fist, and looked at it.', 'They’re breathing in.'], trick: ['They’re smiling. They shouldn’t be smiling.', 'They’ve looked at something behind you.', 'One hand’s gone behind their back.'] }, T = ['grab', 'hit', 'trick'], beats = { grab: 'hit', hit: 'trick', trick: 'grab' };
    let me = 40 + health * .35, foe = 50 + hard * 115, next = '', over = false; const top = [me, foe], honest = .82 - hard * .72, strong = 12 + hard * 24;
    el.innerHTML = `<p id="gt">Grabs stop hits. Hits stop tricks. Tricks stop grabs. Watch what they do.</p><div class="stat"><span>You</span><span id="g1"></span><div><i id="ga"></i></div></div><div class="stat"><span>Them</span><span id="g2"></span><div><i id="gb"></i></div></div><p class="tell" id="gq"></p><div class="moves"></div>`;
    const $e = q => el.querySelector(q), say = $e('#gt'), draw = () => { $e('#g1').textContent = Math.max(0, Math.round(me)); $e('#g2').textContent = Math.max(0, Math.round(foe)); $e('#ga').style.width = Math.max(0, me / top[0] * 100) + '%'; $e('#gb').style.width = Math.max(0, foe / top[1] * 100) + '%'; };
    const plan = () => { next = T[rnd(3)]; const show = Math.random() < honest ? next : T[rnd(3)]; $e('#gq').textContent = TELL[show][rnd(3)]; };
    $e('.moves').innerHTML = mine.map((m, i) => `<button class="opt" data-m="${i}"><span>${m[0]}<small>${m[1][0].toUpperCase() + m[1].slice(1)}: stops ${beats[m[1]]}s. Power ${m[2]}</small></span></button>`).join('');
    const end = w => { over = true; $e('#gq').textContent = ''; say.textContent = w ? 'They’re down. They’re smiling. It was a good one.' : 'You’re down. It’s quite comfortable.'; el.querySelectorAll('.opt').forEach(b => b.disabled = true); Sound.fx(w ? 'win' : 'miss'); setTimeout(() => done(w), 1300); };
    $e('.moves').onclick = e => { const b = e.target.closest('[data-m]'); if (!b || over) return; const m = mine[+b.dataset.m], was = next; if (m[1] === was) { me -= strong * .4; foe -= m[2] * .5; say.textContent = 'You both did the same thing. It hurt both of you, and looked very silly.'; Sound.fx('tap'); } else if (beats[m[1]] === was) { foe -= m[2] * (1 + Math.random() * .5); say.textContent = `${m[0]}! They’d gone for a ${was}. It worked perfectly.`; Sound.fx('hit'); } else { me -= strong * (.85 + Math.random() * .4); say.textContent = `They’d gone for a ${was}. You’d gone for a ${m[1]}. They were right.`; Sound.fx('bad'); } draw(); if (foe <= 0) return end(true); if (me <= 0) return end(false); plan(); };
    draw(); plan();
  },
  fish(el, done) { // hold to pull the float along, and stay on the fish
    let me = 20, v = 0, fish = 50, aim = 50, got = 30, hold = false, raf = 0, last = 0, turn = 0, over = false;
    el.innerHTML = '<p id="gt">Hold the button to pull, and let go to drift. Keep your hook on the fish until it’s yours.</p><div class="lane water"><i id="gb" class="fishy">🐟</i><i id="ga" class="hook"></i></div><div class="stat"><span>On the line</span><span></span><div><i id="gh"></i></div></div><button class="opt mid" id="gs">Pull</button>';
    const $e = q => el.querySelector(q), off = () => { removeEventListener('keydown', down, true); removeEventListener('keyup', up, true); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); }, end = w => { if (over) return; over = true; cancelAnimationFrame(raf); off(); $e('#gt').textContent = w ? 'It’s yours. It’s furious.' : 'It’s gone, and it’s laughing.'; Sound.fx(w ? 'win' : 'miss'); setTimeout(() => done(w), 1100); };
    const down = e => { if (e.type === 'keydown') { if (e.key !== ' ') return; e.preventDefault(); e.stopPropagation(); } hold = true; }, up = e => { if (e.type === 'keyup' && e.key !== ' ') return; hold = false; };
    const go = t => { if (over) return; if (!el.isConnected || !$e('#ga')) return off(); const dt = Math.min(.05, (t - (last || t)) / 1000); last = t; turn -= dt; if (turn <= 0) { aim = 8 + Math.random() * 78; turn = .7 + Math.random() * 1.1; } fish += (aim - fish) * dt * 1.5; v += (hold ? 150 : -120) * dt; v *= 1 - 1.6 * dt; me += v * dt; if (me < 0) { me = 0; v = 0; } if (me > 84) { me = 84; v = 0; } const on = fish + 5 > me && fish + 5 < me + 24; got += dt * (on ? 17 : -11); $e('#ga').style.left = me + '%'; $e('#gb').style.left = fish + '%'; $e('#gh').style.width = Math.max(0, Math.min(100, got)) + '%'; $e('#ga').classList.toggle('on', on); if (got >= 100) return end(true); if (got <= 0) return end(false); raf = requestAnimationFrame(go); };
    $e('#gs').addEventListener('pointerdown', down); $e('#gs').addEventListener('contextmenu', e => e.preventDefault()); addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('keydown', down, true); addEventListener('keyup', up, true); raf = requestAnimationFrame(go);
  },
  safe(el, done) {
    const code = [0, 0, 0, 0].map(() => 1 + rnd(6)), dial = [1, 1, 2, 2]; let tries = 7, over = false; const past = [];
    el.innerHTML = '<p id="gt">Four dials, numbers one to six. Listen to the clicks: a <b>clunk</b> is the right number in the right place, a <b>click</b> is the right number in the wrong place.</p><div class="dials"></div><button class="opt mid" id="gs">Try it</button><ol class="tries"></ol>';
    const D = el.querySelector('.dials'), say = el.querySelector('#gt'), L = el.querySelector('.tries');
    const draw = () => { D.innerHTML = dial.map((n, i) => `<div><button data-d="${i},1" aria-label="Dial ${i + 1} up">+</button><b aria-label="Dial ${i + 1}: ${n}">${n}</b><button data-d="${i},-1" aria-label="Dial ${i + 1} down">−</button></div>`).join(''); L.innerHTML = past.map(p => `<li><b>${p[0].join(' ')}</b><span>${p[1]} ${p[1] === 1 ? 'clunk' : 'clunks'}, ${p[2]} ${p[2] === 1 ? 'click' : 'clicks'}</span></li>`).join(''); };
    D.onclick = e => { const b = e.target.closest('[data-d]'); if (!b || over) return; const [i, v] = b.dataset.d.split(',').map(Number); dial[i] = (dial[i] - 1 + v + 6) % 6 + 1; Sound.fx('tap'); draw(); D.querySelector(`[data-d="${i},${v}"]`).focus({ preventScroll: true }); };
    el.querySelector('#gs').onclick = () => {
      if (over) return; let a = 0, b = 0; for (let n = 1; n < 7; n++) b += Math.min(code.filter(x => x === n).length, dial.filter(x => x === n).length); code.forEach((x, i) => { if (x === dial[i]) a++; }); b -= a; past.unshift([[...dial], a, b]); tries--; draw(); Sound.fx(a === 4 ? 'win' : a ? 'hit' : 'miss');
      if (a === 4 || !tries) { over = true; say.textContent = a === 4 ? 'The door swings open, and sighs.' : `The alarm is a scream. It was ${code.join(' ')}.`; setTimeout(() => done(a === 4), 1200); } else say.textContent = `${tries} ${tries === 1 ? 'try' : 'tries'} before the night porter comes back.`;
    }; draw();
  },
  // a bog with buried bells: open every square that hasn't got one under it
  bog(el, done) {
    const W = 7, H = 7, N = 8; let bells = null, over = false, flag = false; const seen = new Set(), marks = new Set(), key = (x, y) => y * W + x, near = k => { const x = k % W, y = (k - x) / W, L = []; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if ((a || b) && x + a >= 0 && x + a < W && y + b >= 0 && y + b < H) L.push(key(x + a, y + b)); return L; };
    el.innerHTML = '<p id="gt">There are eight cursed bells under the bog. A number says how many are next to it. Step on all the rest.</p><div class="bog"></div><button class="opt mid" id="gs">Mark a bell instead</button>';
    const box = el.querySelector('.bog'), say = el.querySelector('#gt'), sw = el.querySelector('#gs'), count = k => near(k).filter(n => bells.has(n)).length;
    const draw = show => { box.innerHTML = Array.from({ length: W * H }, (_, k) => { const o = seen.has(k), b = show && bells && bells.has(k), n = o && bells ? count(k) : 0; return `<button data-k="${k}" class="${o ? 'open n' + n : ''}${b ? ' bell' : ''}" aria-label="${o ? n + ' near' : marks.has(k) ? 'Marked' : 'Unknown'}">${b ? '♪' : o ? n || '' : marks.has(k) ? '!' : ''}</button>`; }).join(''); };
    const step = k => { if (seen.has(k)) return; seen.add(k); if (!count(k)) near(k).forEach(step); };
    const end = w => { over = true; draw(true); Sound.fx(w ? 'win' : 'miss'); say.textContent = w ? 'You’re across, and so is everybody else.' : 'Bong.'; setTimeout(() => done(w), 1300); };
    box.onclick = e => { const b = e.target.closest('[data-k]'); if (!b || over) return; const k = +b.dataset.k; if (seen.has(k)) return; if (flag) { marks.has(k) ? marks.delete(k) : marks.add(k); Sound.fx('tap'); return draw(); } if (marks.has(k)) return;
      if (!bells) { const safe = new Set([k, ...near(k)]), all = []; for (let i = 0; i < W * H; i++) if (!safe.has(i)) all.push(i); bells = new Set(); while (bells.size < N) bells.add(all[rnd(all.length)]); }   // the first step is always safe
      if (bells.has(k)) return end(false); step(k); Sound.fx('tap'); draw(); if (seen.size === W * H - N) end(true); };
    sw.onclick = () => { flag = !flag; sw.textContent = flag ? 'Go back to stepping' : 'Mark a bell instead'; }; draw();
  },
  // four signs: watch, then say it back. Five rounds
  memo(el, done) {
    const R = ['☾', '★', '♣', '☂'], seq = [rnd(4), rnd(4)]; let at = 0, busy = true, over = false;
    el.innerHTML = `<p id="gt">Watch the signs, and then say it back.</p><div class="runes">${R.map((r, i) => `<button data-r="${i}" aria-label="Sign ${i + 1}">${r}</button>`).join('')}</div>`;
    const say = el.querySelector('#gt'), B = [...el.querySelectorAll('[data-r]')], lit = (i, ms) => { B[i].classList.add('lit'); Sound.fx('tap'); setTimeout(() => B[i].classList.remove('lit'), ms); };
    const show = () => { busy = true; at = 0; say.textContent = `Watch. ${seq.length} of them.`; seq.forEach((r, i) => setTimeout(() => { if (el.isConnected) lit(r, 380); }, 600 + i * 620)); setTimeout(() => { busy = false; say.textContent = 'Now you.'; }, 700 + seq.length * 620); };
    el.querySelector('.runes').onclick = e => { const b = e.target.closest('[data-r]'); if (!b || busy || over) return; const i = +b.dataset.r; lit(i, 180); if (i !== seq[at]) { over = true; say.textContent = 'Something in the corner has turned into a spoon.'; Sound.fx('miss'); return setTimeout(() => done(false), 1100); } if (++at === seq.length) { if (seq.length === 6) { over = true; say.textContent = 'Word perfect.'; Sound.fx('win'); return setTimeout(() => done(true), 900); } seq.push(rnd(4)); busy = true; setTimeout(show, 500); } };
    show();
  },
  // twenty-one, against a dealer who stops at seventeen
  cards(el, done) {
    const draw1 = () => Math.min(10, 1 + rnd(13)), me = [draw1(), draw1()], them = [draw1(), draw1()]; let over = false; const sum = h => { const n = h.reduce((a, b) => a + b, 0); return h.includes(1) && n + 10 <= 21 ? n + 10 : n; }, card = (n, hide) => `<b class="card${hide ? ' back' : ''}">${hide ? '?' : n === 1 ? 'A' : n}</b>`;
    el.innerHTML = '<p id="gt"></p><h3>The dealer</h3><div class="hand" id="g1"></div><h3>You</h3><div class="hand" id="g2"></div><div class="two"><button class="opt mid" id="gs">Another card</button><button class="opt mid" id="gq">Stop there</button></div>';
    const say = el.querySelector('#gt'), show = all => { el.querySelector('#g1').innerHTML = them.map((c, i) => card(c, i && !all)).join('') + (all ? `<span>${sum(them)}</span>` : ''); el.querySelector('#g2').innerHTML = me.map(c => card(c)).join('') + `<span>${sum(me)}</span>`; };
    const end = (w, t) => { over = true; show(true); say.textContent = t; Sound.fx(w === true ? 'win' : w ? 'tap' : 'miss'); el.querySelectorAll('.opt').forEach(b => b.disabled = true); setTimeout(() => done(w), 1500); };
    const stand = () => { if (over) return; while (sum(them) < 17) them.push(draw1()); const a = sum(me), b = sum(them); b > 21 ? end(true, `The dealer has ${b}, and has eaten a card.`) : a > b ? end(true, `${a} beats ${b}.`) : a === b ? end('push', `${a} each. Nobody wins.`) : end(false, `${b} beats ${a}.`); };
    el.querySelector('#gs').onclick = () => { if (over) return; me.push(draw1()); Sound.fx('tap'); show(); if (sum(me) > 21) end(false, `${sum(me)}. That’s too many.`); else if (sum(me) === 21) stand(); }; el.querySelector('#gq').onclick = stand; say.textContent = 'Closer to twenty-one than the dealer, without going over.'; show(); if (sum(me) === 21) setTimeout(stand, 700);
  },
  // a race: hold on to go faster, let go before you boil over
  race(el, done, hard = .25) {
    let me = 0, foe = 0, heat = 0, hold = false, raf = 0, last = 0, over = false; const pace = 4.8 + hard * 1.7 + Math.random() * .45;
    el.innerHTML = '<p id="gt">Hold the button to go faster. Let go before it boils over. First to the churchyard.</p><div class="lane"><i id="ga">You</i></div><div class="lane foe"><i id="gb">Them</i></div><div class="stat"><span>Heat</span><span></span><div><i id="gh"></i></div></div><button class="opt mid" id="gs">Hold on</button>';
    const $e = q => el.querySelector(q), end = w => { if (over) return; over = true; cancelAnimationFrame(raf); off(); $e('#gt').textContent = w ? 'You’re there first. By a nose.' : 'They’re there first, and are eating an apple.'; Sound.fx(w ? 'win' : 'miss'); setTimeout(() => done(w), 1200); };
    let stall = 0; const go = t => { if (over) return; if (!el.isConnected || !$e('#ga')) return off(); const dt = Math.min(.05, (t - (last || t)) / 1000); last = t; if (stall > 0) stall -= dt; else { me += dt * (hold ? 9.2 : 3.4); heat += dt * (hold ? 46 : -34); if (heat >= 100) { stall = 2; heat = 55; Sound.fx('miss'); $e('#gt').textContent = 'It has boiled over. Get out, and kick it.'; } if (heat < 0) heat = 0; } foe += dt * (pace + Math.sin(t / 700) * 1.6); $e('#ga').style.left = Math.min(88, me * .88) + '%'; $e('#gb').style.left = Math.min(88, foe * .88) + '%'; $e('#gh').style.width = heat + '%'; if (me >= 100) return end(true); if (foe >= 100) return end(false); raf = requestAnimationFrame(go); };
    const down = e => { if (e.type === 'keydown') { if (e.key !== ' ') return; e.preventDefault(); e.stopPropagation(); } hold = true; }, up = e => { if (e.type === 'keyup' && e.key !== ' ') return; hold = false; }, off = () => { removeEventListener('keydown', down, true); removeEventListener('keyup', up, true); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
    $e('#gs').addEventListener('pointerdown', down); $e('#gs').addEventListener('contextmenu', e => e.preventDefault()); addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('keydown', down, true); addEventListener('keyup', up, true); raf = requestAnimationFrame(go);
  }
};

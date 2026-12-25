// Three small games: a fight, an escape and a safe. Each draws into el and calls done(true or false) once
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
  }
};

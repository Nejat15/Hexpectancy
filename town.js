// Towns: what kind they are, who lives in them, how they grow, and what they think of you
const KIND = { // [label, what it's like, yearly change, jobs that pay a quarter more]
  port: ['Harbour town', 'Strangers come and go here, and one more is no trouble.', 'c+1', ['sail', 'm1', 'm2', 's1', 'ww2']], minster: ['Cathedral city', 'Bells, bishops and a great many eyes. The roofs are excellent.', 'c-1', ['law', 'ga1', 'prof', 'mu1']], pit: ['Mining village', 'Hard work, dark evenings, and nobody asks why you are dirty.', 'c+1 m-1', ['smith', 'mill', 'd1', 'z1']],
  college: ['University town', 'Everyone here is odd already.', 'w+1', ['prof', 'library', 'doctor', 'code', 'h2']], spa: ['Spa town', 'The water tastes of eggs, and does you a world of good.', 'h+2 $-300', ['doctor', 'nurse', 'music', 'court']], marsh: ['Marsh village', 'Fog, reeds and very few questions.', 'c+2 h-1', ['farm', 'wi1', 'wi2', 'g1']], market: ['Market town', 'You can buy anything on a Thursday, and hear about it on a Friday.', '$+300', ['baker', 'tailor', 'estate', 'f2', 'clerk']]
};
const TOWNK = { 'Grimsby-under-Mist': 'port', 'Lower Hexton': 'market', Ravensmere: 'minster', 'Little Dread': 'pit', 'Saint Olave’s Bay': 'port', 'Mortlake Hollow': 'marsh', 'Upper Wailing': 'pit', 'Black Heron Quay': 'port', Thornby: 'market', Fogwick: 'marsh', 'Nether Shiver': 'spa', Eldergate: 'minster', 'Candle Cross': 'college', 'Old Mossbridge': 'college' };
const kindTown = (t = S.town) => TOWNK[t] || 'market';
const NB = { baker: ['baker', 'Gives you the end of the loaf'], priest: ['{vicar|parish priest}', 'Has seen things, and prays anyway'], widow: ['nosy neighbour', 'Knows. Always knows'], landlord: ['{landlord|innkeeper}', 'Hears everything, waters some of it'], constable: ['{constable|watchman}', 'Slow, fair and awake at night'] };
const newNb = (k, age) => ({ k, n: pick(NAMES.human), a: age || between(28, 55), r: between(30, 50), odd: chance(.22) ? pick(KINDS) : '', ally: 0 });
function town() {
  S.tw = S.tw || {}; const T = S.tw[S.town] || (S.tw[S.town] = { g: between(14, 34) + era() * 9, me: 0, nb: Object.keys(NB).map(k => newNb(k)), y: year() });
  const gone = year() - T.y; if (gone > 0) { T.y = year(); T.g = Math.min(100, T.g + gone * .22); for (let i = 0; i < T.nb.length; i++) { const p = T.nb[i]; p.a += gone; const end = p.odd ? 240 : 78; if (p.a > end || !p.odd && p.a > 62 && chance(.07 * gone)) { T.nb[i] = { ...newNb(p.k, between(24, 38)), r: Math.round(30 + (p.r - 30) * .5), kin: p.n }; if (gone < 3 && S.age > 5) log(`${p.n} the ${tx(NB[p.k][0])} has died. All of ${S.town} came. ${T.nb[i].n} has taken over, and has the same eyebrows.`, p.r > 55 ? 'bad' : ''); } } }
  return T;
}
const nbOf = k => town().nb.find(p => p.k === k), meWord = v => v >= 60 ? 'loved' : v >= 25 ? 'liked' : v > -25 ? 'known by sight' : v > -50 ? 'avoided' : 'feared';
const standWith = v => { const T = town(); T.me = Math.max(-100, Math.min(100, T.me + v)); };
function townYear(quiet) {
  const T = town(), K = KIND[kindTown()]; if (chance(.5)) fx(K[2]);
  if (T.me && chance(.35)) T.me -= Math.sign(T.me);
  for (const p of T.nb) { if (chance(.4)) p.r = clamp(p.r - 1); if (p.r < 60 || quiet) continue; if (p.k === 'widow' && chance(.6)) S.c = clamp(S.c + 2); if (p.k === 'constable' && chance(.4)) S.c = clamp(S.c + 2); if (p.k === 'baker' && chance(.5)) S.m = clamp(S.m + 2); if (p.k === 'priest' && chance(.3)) S.k = Math.min(100, S.k + 1); if (p.k === 'landlord') for (const b of S.biz) if (chance(.4)) b.rep = clamp(b.rep + 1); }
  if (S.mayor && S.mayor !== S.town) { S.mayor = null; log('They have elected somebody who lives there.'); }
  if (S.mayor) { S.gold += 2500; S.c = clamp(S.c + 1); S.st.mayor = (S.st.mayor || 0) + 1; if (T.me < 12 && chance(.5)) { S.mayor = null; log(`${S.town} has voted you out. The chain of office left a mark.`, 'bad'); fx('m-12'); } }
  if (T.me <= -50) { S.gold += 1200; if (chance(.25)) log(pick([`Nobody in ${S.town} goes out after dark. A purse was left on your step again.`, `${S.town} has written a song about you. It is sung quietly, with the shutters closed.`, `Children in ${S.town} dare each other to touch your gate.`])); award('terror'); }
}
const nbAct = {
  chat: k => act('nb' + k, () => { const p = nbOf(k); p.r = clamp(p.r + between(7, 13)); standWith(1); fx('m+3'); return pick([`You and ${p.n} put the world to rights. It took until closing time.`, `${p.n} told you who is not speaking to whom, and why, and since when.`, `You asked ${p.n} one question, and left two hours later with a jar of something.`, `${p.n} showed you a photograph of a grandchild, and then a drawing of the same grandchild.`.replace('a photograph', '{a photograph|a lock of hair}')]); }),
  help: k => act('nb' + k, () => { const p = nbOf(k); p.r = clamp(p.r + between(12, 20)); standWith(5); fx('k+4 h-2'); return pick([`You carried things for ${p.n} all year. Heavy things. You made it look hard.`, `You mended ${p.n}’s roof, and pretended to need a ladder.`, `You sat with ${p.n} when they were ill. They said you had cool hands.`, `You found ${p.n}’s ring down the well, where you had no business being able to see it.`]); }),
  scare: k => act('nb' + k, () => { const p = nbOf(k); p.r = clamp(p.r - between(25, 40)); standWith(-8); fx('s+10 m+7 c-7 k-5'); return pick([`You stood at the end of ${p.n}’s bed for a while. That was all. It was plenty.`, `You let ${p.n} see your real shadow.`, `You knew ${p.n}’s name, and their mother’s name, and said both, slowly, from the ceiling.`]); }),
  trust: k => act('nb' + k, () => {
    const p = nbOf(k); if (p.odd) { p.ally = 1; p.r = clamp(p.r + 15); award('ally'); fx('m+14'); return isHuman() ? `You told ${p.n} what you think is out there. “Yes,” they said. “I’m ${art(spName(p.odd))}. More tea?”` : `You told ${p.n} what you are. They laughed until they cried. They are ${art(spName(p.odd))}, and had thought it was only them.`; }
    if (chance(.45 + p.r / 220)) { p.ally = 1; p.r = clamp(p.r + 10); award('ally'); fx('m+10 c+6'); return isHuman() ? `You told ${p.n} what you have seen. They believed every word, and lent you a poker.` : `You told ${p.n} what you are. They thought about it. “Well,” they said, “you’ve always been on time.”`; }
    p.r = clamp(p.r - 45); standWith(-10); fx('c-18 m-10'); return `You told ${p.n} the truth. By morning, so had they, to everyone.`;
  })
};
const hall = {
  stand: () => act('stand', () => { if (chance(.3 + town().me / 170 + S.w / 600)) { S.mayor = S.town; award('mayor'); fx('m+18'); return `You have been elected mayor of ${S.town}. There is a chain, a chair and a drain that everybody has opinions about.`; } fx('m-8'); standWith(-4); return `You lost to a man who promised a second pond.`; }),
  build: () => act('mayor', () => { S.gold -= 4000; const T = town(); T.g = Math.min(100, T.g + 7); standWith(5); return pick(['You built a row of houses, and a bench. The bench is what people mention.', 'You mended the bridge. It had been like that since before you were born, which is saying something.', 'You put up a clock. It is right nearly all the time.']); }),
  fete: () => act('mayor', () => { S.gold -= 2000; standWith(9); fx('m+10'); return pick(['You held a fête. There was a pig, a tombola and only one incident.', 'You held a lantern night. Some of the lanterns were not lanterns. Everyone was very good about it.']); }),
  blind: () => act('mayor', () => { standWith(-5); fx('c+18'); return isHuman() ? 'You had the lamps lit all night, every night. Something moved out.' : 'You had the street lamps taken away “for cleaning”.'; }),
  tax: () => act('mayor', () => { const g = 4000 + Math.round(town().g * 130); S.gold += g; standWith(-15); fx('k-5'); return `You put a tax on windows, and took ${gold(g)}. People are bricking up their windows. It suits some of you.`; }),
  bump: () => act('bump', () => { standWith(-14); fx('s+13 m+6 c-8 k-6'); return pick([`You walked through ${S.town} at midnight, and let every dog see you.`, 'You rang the church bell from the inside.', 'You stood on the bridge in the fog until somebody had to be the first to turn round.']); }),
  sorry: () => act('bump', () => { S.gold -= 1500; standWith(12); fx('k+5'); return `You paid for the school roof, and left a note. It said “Sorry about the bell”.`; })
};
ACH.push(['mayor', 'Your worship', 'Become mayor'], ['terror', 'Nobody goes out after dark', 'Be feared by a whole town'], ['ally', 'You’ve always been on time', 'Trust a neighbour with the truth, and be right']);

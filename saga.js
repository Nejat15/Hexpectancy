// The long game: clans, rivals, families and challenges. Uses the helpers in engine.js

// ---- clans. Each creature has one: name, and what its leader is called
const CLAN = {
  vampire: ['the Crimson Parlour', 'Regent'], werewolf: ['the Long Howl', 'Moonspeaker'], witch: ['the Ninth Coven', 'Grand Witch'], ghost: ['the Cold Company', 'First Shade'], fae: ['the Thorn Table', 'Monarch of Thorns'], mer: ['the Undertow', 'Tidemaster'],
  demon: ['the Lower Committee', 'Chair for Eternity'], dragon: ['the Old Heat', 'Eldest'], zombie: ['the Slow March', 'Front of the Queue'], gargoyle: ['the High Ledge', 'Keystone'], siren: ['the Salt Choir', 'Prima Donna'], mummy: ['the House of Linen', 'Pharaoh of the House']
};
const RANKS = ['Newcomer', 'Member', 'Trusted member', 'Elder', 'Right hand'], NEED = [20, 35, 50, 65, 80];
const clanName = () => CLAN[S.sp][0], clanRank = () => S.clan.r > 4 ? CLAN[S.sp][1] : RANKS[S.clan.r];
const FAVOURS = [['You ran messages all winter. You read none of them, or said so.', 12, 'h-2'], ['You hid a cousin in the attic until the fuss died down.', 14, 'c-4 k+2'], ['You took the blame for something with feathers in it.', 16, 'c-7'], ['You did the catering. Nobody died who hadn’t already.', 13, '$-200 m+3'], ['You settled an argument about a hat that began before you were born.', 14, 'w+2'], ['You stood guard for a month, against nothing, very well.', 12, 's-3'], ['You found the old banner, and washed it. It was blue!', 13, 'm+3'], ['You talked a frightened newcomer down from the roof.', 15, 'k+5']];
const standing = v => { S.clan.st = clamp(S.clan.st + v); };
const clanAct = {
  join: () => act('clan', () => { S.clan = { r: 0, st: 15, pow: 50 }; fx('m+6'); return `You joined ${clanName()}. There was a robe, an oath and a sign-up sheet for the washing-up.`; }),
  favour: () => act('clan', () => { const f = pick(FAVOURS); standing(f[1] + (S.w > 65 ? 3 : 0)); fx(f[2]); return f[0]; }),
  tribute: () => act('clangold', () => { const g = tribute(); S.gold -= g; standing(10); S.clan.pow = clamp(S.clan.pow + 2); return `You gave ${gold(g)} to ${clanName()}. Your name is on a small brass plate.`; }),
  rise: () => act('clanrise', () => {
    const c = S.clan;
    if (c.r < 4) { if (chance(.65 + S.w / 500)) { c.r++; standing(-12); fx('m+9'); return `You have risen in ${clanName()}: ${clanRank()}. You get a better chair.`; } standing(-8); fx('m-6'); return `${cap(clanName())} thanked you for your interest. The better chair went to someone’s nephew.`; }
    if (chance(.3 + S.s / 400 + S.h / 500 + S.w / 600)) { c.r = 5; c.pow = clamp(c.pow + 5); fx('m+22'); award('leader'); return `You challenged the old leader at midnight and won. You are now ${clanRank()} of ${clanName()}. The robe is heavier than it looks.`; }
    c.r = 3; standing(-25); fx('h-22 m-12'); return 'You challenged the old leader at midnight, and by half past twelve you had stopped. You have been moved down a rank, and across the room.';
  }),
  hide: () => act('clanrule', () => { standing(3); S.clan.pow = clamp(S.clan.pow - 3); fx('c+18'); return `You ordered a quiet year. ${cap(clanName())} kept its curtains shut, and grumbled.`; }),
  grow: () => act('clanrule', () => { S.clan.pow = clamp(S.clan.pow + 11); standing(4); fx('c-8'); return `You opened the doors, and ${clanName()} grew. You have had to buy more mugs.`; }),
  tax: () => act('clanrule', () => { const g = 2000 + S.clan.pow * 120; S.gold += g; standing(-13); fx('k-4'); return `You raised the dues, and took in ${gold(g)}. People have stopped talking when you come in.`; }),
  feast: () => act('clanrule', () => { S.gold -= 4000; standing(16); fx('m+12 k+2'); return 'You threw a feast that lasted nine days. There is a dent in the ceiling that nobody will explain.'; }),
  war: () => act('clanrule', () => {
    const o = pick(Object.keys(CLAN).filter(k => k !== S.sp)), n = CLAN[o][0];
    if (chance(S.clan.pow / 130 + S.w / 600)) { const g = between(8, 24) * 1000; S.gold += g; S.clan.pow = clamp(S.clan.pow + 12); standing(9); fx('h-7 m+12 k-5 c-8'); return `You went to war with ${n}, and won. Spoils: ${gold(g)}, and their good curtains.`; }
    S.clan.pow = clamp(S.clan.pow - 22); standing(-16); fx('h-18 m-12 k-5 c-8'); return `You went to war with ${n}. It did not go well, and then it rained.`;
  }),
  peace: () => act('clanrule', () => { const o = pick(Object.keys(CLAN).filter(k => k !== S.sp)); S.clan.pow = clamp(S.clan.pow + 5); standing(5); fx('k+7 c+5'); return `You signed a peace with ${CLAN[o][0]}. There was a long table, and nobody was bitten.`; }),
  leave: () => act('', () => { const n = clanName(); S.clan = null; fx('m-5'); return `You left ${n}. They want the robe back.`; })
};
const tribute = () => 500 * (S.clan.r + 1);
function clanYear() {
  const c = S.clan; if (!c) return;
  if (chance(.6)) c.st = clamp(c.st - (c.r > 4 ? 3 : 1));
  c.pow = clamp(c.pow + between(-2, 2)); S.gold += c.r * 300; if (c.r > 1 && chance(.4)) S.c = clamp(S.c + 1);
  if (c.r > 4 && c.st < 16 && chance(.45)) { c.r = 3; c.st = 30; log(`${cap(clanName())} has had enough of you. There was a vote, at midnight, and you were not told about it until breakfast.`, 'bad'); fx('m-18'); }
  else if (c.r > 4 && c.pow < 8) { log(`${cap(clanName())} has dwindled to you and a man called Colin. You are both very tired. It has been wound up.`, 'bad'); S.clan = null; fx('m-14'); }
}

// ---- the rival, who grows old alongside you
const rival = () => living('rival')[0];
function meetRival() {
  const p = person('rival', S.sp, Math.max(1, S.age + between(-1, 1)), between(8, 22)); p.knows = true; S.ppl.push(p); S.flags.riv = S.age;
  log(pick([`${p.n} ${p.ln} beat you by one mark, and has mentioned it every day since. You have a rival.`, `${p.n} ${p.ln} has taken your seat, your peg and your best insult. You have a rival.`, `You and ${p.n} ${p.ln} reached for the same prize at the same time. Neither of you has let go. You have a rival.`]), 'bad');
}
const DEEDS = [ // while you're on bad terms
  ['{rival} told a very funny story about you. It was not even true. It was better than the truth.', 'm-7 c-4'], ['{rival} bought the house opposite, painted it nicer than yours, and waves.', 'm-6'], ['{rival} has written to the authorities about your curtains.', 'c-13'],
  ['{rival} got there first. It hardly matters where.', 'm-5'], ['You found a frog in your bed, with {rival}’s compliments. You kept the frog.', 'm-2 h-1'], ['{rival} has been given an award for modesty, and has brought it round to show you.', 'm-8'],
  ['{rival} turned up at your birthday, uninvited, with a better cake.', 'm+2'], ['{rival} spread it about that you are “doing so well, considering”.', 'm-6 c-2'], ['{rival} sold you a horse, through a cousin. It was two men.', '$-600 m-4']
];
const THAW = ['{rival} sent soup when you were ill. There was a note: “This changes nothing.”', '{rival} heard somebody else insult you, and was furious. “That’s my job,” they said.', 'You and {rival} got stuck in a doorway, both being polite. It was terrible.', '{rival} left your favourite chair free, and denied it.'];
function rivalYear(quiet) {
  const p = rival();
  if (!p) { if (!S.flags.riv && S.age >= 9 && body() < spanS() * .5 && !quiet && chance(.25)) meetRival(); return; }
  if (S.age < 9 || quiet || !chance(.2)) return;
  if (p.r > 45) { log(fillIn(pick(THAW))); p.r = clamp(p.r + 5); } else { const d = pick(DEEDS); log(fillIn(d[0])); fx(d[1]); }
}
const rivalAct = {
  tease: p => { if (chance(.6)) { p.r = clamp(p.r - 6); fx('m+7'); return pick([`You sent ${p.n} a mirror, with a note saying “sorry for your loss”.`, `You learned ${p.n}’s song, and sang it better, outside.`, `You bowed to ${p.n} so deeply that it was clearly rude.`]); } p.r = clamp(p.r - 6); fx('m-6'); return `You tried to be cutting to ${p.n}. They helped you finish the sentence.`; },
  trip: p => { p.r = clamp(p.r - 12); if (chance(.55)) { fx('m+10 k-4'); return pick([`You moved everything in ${p.n}’s house two inches to the left.`, `You entered ${p.n} for a pie-eating contest, and told them it was a duel.`, `You had ${p.n}’s statue delivered facing the wall.`]); } fx('m-7 c-6 k-4'); return `Your plan to ruin ${p.n}’s evening ended with you in the pond.`; },
  duel: p => { if (chance(.32 + S.h / 400 + S.s / 500)) { p.r = clamp(p.r + between(-6, 16)); fx('m+15 h-7'); S.st.duels = (S.st.duels || 0) + 1; return `You and ${p.n} duelled at dawn. You won. They shook your hand a bit too hard.`; } p.r = clamp(p.r + between(-4, 12)); fx('m-9 h-16'); return `You and ${p.n} duelled at dawn. They won, and were gracious about it, which was the worst part.`; },
  peace: p => {
    if (chance(.35 + p.r / 160 + S.k / 500)) { p.r = clamp(p.r + between(12, 20)); fx('m+5 k+3');
      if (p.r >= 62) { p.role = 'friend'; p.old = 1; award('truce'); S.flags.truce = 1; fx('m+14'); return `You and ${p.n} have run out of reasons. You are friends now. Neither of you is to tell anyone.`; }
      return pick([`You asked ${p.n} how they were. They checked behind them, then told you.`, `You and ${p.n} shared a bench for an hour, in silence. It was progress.`, `You sent ${p.n} a pie. They sent back the dish, washed.`]); }
    p.r = clamp(p.r - 3); fx('m-3'); return `You held out a hand to ${p.n}. They looked for the trick in it.`;
  }
};

// ---- the family: everyone you have been in one line, kept between lives in META.lines
const HEIRLOOM = { 'Master thief': ['lockpicks', 'w', 8], 'Suspiciously kind': ['mended coat', 'm', 10], 'Thoroughly rotten': ['ring that hisses', 's', 9], Hoarder: ['lucky first coin', 'gold', 5000], 'Top of the ladder': ['good pen', 'w', 7], 'Big family': ['enormous teapot', 'm', 9], 'Repeat offender': ['spoon, sharpened', 'h', 8], 'Outlasted everyone': ['walking stick', 'h', 10], 'Brief but vivid': ['portrait, laughing', 'l', 8], Content: ['chair by the fire', 'm', 10], 'Badly kept secret': ['false moustache', 'c', 12], 'Clan leader': ['heavy robe', 's', 10] };
const line = () => { const L = META.lines; if (!L[S.line]) L[S.line] = { ln: S.ln, rep: 0, ban: [], m: [] }; return L[S.line]; };
function enterLine() { // called once, when a life ends
  const L = line(); L.t = Date.now(); L.rep = Math.round(Math.max(-100, Math.min(100, L.rep * .6 + S.k * .6)));
  const names = r => S.ppl.filter(p => p.role === r).map(p => p.n);
  L.m.push({ n: S.n, sp: S.sp, sp2: S.sp2 || '', b: S.y0, a: S.age, why: S.dead.why, r: S.dead.ribbon, look: S.look, o: S.o || {}, w: names('spouse').join(' and '), k: names('child').slice(0, 8), g: S.gen });
  if (L.m.length > 60) L.m.shift();
  const ids = Object.keys(META.lines).filter(i => i !== S.line).sort((a, b) => (META.lines[a].t || 0) - (META.lines[b].t || 0)); while (ids.length > 11) delete META.lines[ids.shift()];
}
const repWord = r => r >= 45 ? 'beloved' : r >= 15 ? 'well thought of' : r > -15 ? 'not much talked about' : r > -45 ? 'whispered about' : 'infamous';
function inherit(old) { // what a family leaves its next member, apart from the gold
  for (const r of RIB) HEIRLOOM[r[0]] = r[2];
  S.line = old.line; S.items = [...old.items]; S.hl = [...(old.hl || [])]; const h = HEIRLOOM[old.dead.ribbon];
  if (h) { S.hl.push({ n: `${old.n}’s ${h[0]}`, k: h[1], v: h[2] }); if (S.hl.length > 6) S.hl.shift(); log(`${old.n} left you something: ${h[0]}. It feels lucky.`, 'good'); }
  for (const x of S.hl) if (x.k === 'gold') S.gold += x.v; else S[x.k] = clamp(S[x.k] + x.v);
  const L = line(), r = L.rep; S.k = Math.round(r / 4);
  if (r >= 15) { S.c = clamp(S.c + 8); log(`The ${S.ln}s are ${repWord(r)}. People smile at you before you have done anything.`); }
  else if (r <= -15) { S.c = clamp(S.c - 10); log(`The ${S.ln}s are ${repWord(r)}. People cross the road before you have done anything.`, 'bad'); }
  if (old.clan && old.clan.r > 1 && old.sp === S.sp && S.age >= 18) { S.clan = { r: Math.min(2, old.clan.r - 1), st: 40, pow: old.clan.pow }; log(`${cap(clanName())} has kept ${old.n}’s place for you, two seats further down.`); }
  modRun('heir', old);
}
const newTown = () => { const C = landHere().c; let T = C.filter(t => t !== S.town && !line().ban.includes(t)); if (!T.length) { line().ban = []; T = C.filter(t => t !== S.town); } return pick(T); };

// ---- challenges: id, name, what to do, how to be born for it, won?, lost?
const lvl = (id, n) => !!S.job && S.job.id === id && S.job.lv >= n;
const CHAL = [
  ['home', 'Home bird', 'Reach 300 as a vampire without ever moving town.', { sp: 'vampire' }, () => S.age >= 300, () => S.st.moves],
  ['nice', 'Nice work', 'Become Archduke as a demon, with very good karma.', { sp: 'demon' }, () => lvl('d1', 3) && S.k >= 50],
  ['quiet', 'Good dog', 'Reach 84 as a werewolf without a hunter ever finding you.', { sp: 'werewolf' }, () => S.age >= 84, () => S.st.hunters],
  ['pile', 'The big pile', 'Hold 5,000,000 gold as a dragon.', { sp: 'dragon' }, () => S.gold >= 5e6],
  ['idle', 'Never worked a day', 'Reach 100 as a witch without ever having a job.', { sp: 'witch' }, () => S.age >= 100, () => S.st.jobs],
  ['hold', 'Hold on', 'Reach 400 as a ghost.', { sp: 'ghost' }, () => S.age >= 400],
  ['court', 'Popular vote', 'Have five friends who adore you, all at once, as a faerie.', { sp: 'fae' }, () => living('friend').filter(p => p.r >= 80).length >= 5],
  ['reef', 'Deep pockets', 'Own the drowned cathedral by 80, as merfolk.', { sp: 'mer' }, () => S.home === 3, () => S.age > 80],
  ['heart', 'Till death, and after', 'Marry a human who knows what you are, as a zombie.', { sp: 'zombie' }, () => S.ppl.some(p => p.alive && p.role === 'spouse' && p.sp === 'human' && p.knows)],
  ['ledge', 'Same old ledge', 'Spend 500 years in one town, as a gargoyle.', { sp: 'gargoyle' }, () => S.age >= 500, () => S.st.moves],
  ['diva', 'Diva', 'Reach the top of a career as a siren, with looks of 85.', { sp: 'siren' }, () => S.job && S.job.lv === 3 && S.l >= 85],
  ['dynasty', 'Dynasty', 'Lead the House of Linen for 50 years, as a mummy.', { sp: 'mummy' }, () => S.st.led >= 50],
  ['long', 'The long way round', 'Be born in 1400 and live to see 2030. Pick something that lasts.', { y0: 1400 }, () => year() >= 2030, () => S.y0 !== 1400],
  ['half', 'Best of both', 'Reach 150 as a half-and-half.', { half: 1 }, () => S.age >= 150, () => !S.sp2],
  ['bank', 'The perfect job', 'Rob the Bank of Hell without ever having been to gaol.', {}, () => S.flags.heist, () => S.flags.gaol],
  ['truce', 'Old enemies', 'Make friends with your rival.', {}, () => S.flags.truce],
  ['lead', 'Heavy robe', 'Become the leader of any clan.', {}, () => S.clan && S.clan.r > 4],
  ['four', 'Four generations', 'Carry one family on to its fourth generation.', {}, () => S.gen >= 4]
];
const chal = id => CHAL.find(c => c[0] === id);
function checkChal() {
  if (!S.chal || S.wound) return; const c = chal(S.chal); if (!c) { S.chal = null; return; }
  if (c[4]()) { META.chal[c[0]] = 1; S.fresh.push('challenge won, ' + c[1]); log(`Challenge won: ${c[1]}.`, 'good'); S.chal = null; if (Object.keys(META.chal).length >= 6) award('chal'); }
  else if (c[5] && c[5]()) { log(`Challenge lost: ${c[1]}. Your life goes on, though.`, 'bad'); S.chal = null; }
}

ACH.push(['leader', 'All rise', 'Lead a clan'], ['truce', 'Old enemies', 'Make friends with your rival'], ['outlive', 'The last word', 'Outlive your rival'], ['eras', 'I was there', 'See three different ages in one life'], ['mix', 'Neither nor', 'Finish a life as a half-and-half'], ['line', 'Old family', 'Reach the fourth generation of one family'], ['chal', 'Overachiever', 'Win six challenges'], ['skill', 'Steady hands', 'Win a fight, an escape or a heist by your own hand']);

EV.push(
  // --- events that need a clan ({ clan: lowest rank }) or a rival (any text with {rival} in it)
  ['*', 18, 999, 'Your clan wants somebody to give the toast at the winter dinner.', [['Make them laugh', [[2, 'Even the portraits were wheezing.', 'm+12 clan+9'], [1, 'You told the one about the founder. The founder was there.', 'm-6 clan-8']]], ['Make them cry', [[1, 'You read out the names of everyone who ought to have been there.', 'k+6 m+5 clan+10']]], ['Be brief', [[1, '“Soup,” you said. They still talk about it.', 'm+7 clan+5']]]], { clan: 0 }],
  ['*', 18, 999, 'You have been asked to keep a secret from the rest of the clan.', [['Keep it', [[1, 'It is a surprise party. For you.', 'm+16 clan+4']]], ['Tell one person', [[1, 'Everybody knew by supper. The party was a bit flat.', 'm-4 clan-7']]], ['Ask what it is worth', [[1, 'Quite a lot, it turned out.', '$+2500 k-5 clan-3']]]], { clan: 1 }],
  ['*', 20, 999, 'Two of the clan’s oldest members are no longer speaking. You sit between them.', [['Pass messages', [[1, 'After a year you started improving them. They are getting married.', 'k+10 m+10 clan+12']]], ['Swap seats', [[1, 'Now you sit between two others who are no longer speaking.', 'm-3']]], ['Lose your temper', [[1, 'Everyone went very quiet. Then somebody clapped.', 'clan+7 m+5 k-1']]]], { clan: 1 }],
  ['*', 25, 999, 'A young one in the clan has broken the oldest rule.', [['Speak up for them', [[1, 'They were let off with the washing-up. They would walk through a wall for you.', 'friend k+11 clan+3']]], ['Say nothing', [[1, 'They were sent away. You think about it more than you expected.', 'm-9 k-5 clan+4']]], ['Ask why it is a rule', [[1, 'Nobody could remember. It is not a rule any more.', 'w+4 m+9 clan+6']]]], { clan: 2 }],
  ['*', 25, 999, 'There is a hole in the clan’s accounts, exactly the size of your chair.', [['Fill it quietly', [[1, 'It balances. Nobody will ever know. You will, though, and it is quite a nice feeling.', '$-2000 k+7 clan+6']]], ['Report it', [[1, 'It was the treasurer. It is always the treasurer.', 'w+2 clan+11']]], ['Make it bigger', [[1, 'If they are going to blame your chair anyway.', '$+6000 k-9 clan-9']]]], { clan: 2 }],
  ['*', 30, 999, 'As leader, you are asked to judge who owns the good cauldron.', [['Cut it in half', [[1, 'Nobody owns the good cauldron now. They are united against you, but united.', 'clan-4 w+2']]], ['Keep it yourself', [[1, 'It is a very good cauldron.', 'm+8 clan-9 $+800']]], ['Make them share', [[1, 'Alternate Tuesdays. Your picture is on it.', 'k+7 clan+10']]]], { clan: 5 }],
  ['*', 30, 999, 'There are whispers of a plot against you. As leader, you had been hoping for one.', [['Sit at the head of the plot', [[1, 'You turned up early and took the minutes. It fizzled out.', 'm+13 clan+8']]], ['Banish the ringleader', [[1, 'It was your favourite, too.', 'clan+4 m-7 k-4']]], ['Ask what they want', [[1, 'Better chairs. It was only ever about the chairs.', '$-1500 clan+15 k+6']]]], { clan: 5 }],
  ['*', 13, 17, 'You and {rival} have been made to work together on a school project.', [['Do it all yourself', [[1, 'Full marks. They got them as well.', 'w+5 m-3 riv-4']]], ['Actually work together', [[1, 'It was unsettlingly good. Neither of you has mentioned it.', 'w+4 m+5 riv+10']]], ['Sabotage it', [[1, 'You both failed. It was worth it.', 'm+7 w-1 riv-8']]]]],
  ['*', 18, 999, '{rival} has gone missing. People keep asking you, in a certain tone.', [['Go and look for them', [[1, 'They were down a well. “Took you long enough,” they said.', 'k+9 m+6 riv+20']]], ['Say “good riddance”', [[1, 'They were behind you. They had been there for some time.', 'm+3 riv-6']]], ['Print posters', [[1, 'You used the worst drawing of them you had.', 'm+11 c+4 riv-2']]]]],
  ['*', 18, 999, 'You and {rival} have both been nominated for the same prize.', [['Campaign', [[1, 'You won by a single vote. It was yours.', 'm+13 riv-7'], [1, 'They won by a single vote. It was yours. You ticked the wrong box.', 'm-10 riv+3']]], ['Vote for them', [[1, 'They voted for you. It was a tie. You had to share a stage.', 'k+7 m+8 riv+15']]], ['Withdraw nobly', [[1, 'They have asked you to do it again, on a better night, so that people notice.', 'k+3 riv-2']]]]],
  ['*', 20, 999, 'You overhear a hunter asking the way to {rival}’s door.', [['Send the hunter the wrong way', [[1, 'Four hundred miles the wrong way. {rival} found out, and has gone rather quiet.', 'k+13 m+7 riv+24']]], ['Warn {rival}', [[1, 'They did not believe you, right up until the crossbow.', 'k+9 h-6 riv+18']]], ['Give excellent directions', [[1, 'They got away. They know that it was you.', 'k-16 riv-25 m-4']]]]],
  ['*', 60, 999, 'You run into {rival} at a party. You are the only two who remember the old songs.', [['Sing', [[1, 'You did the harmonies. You always did the harmonies.', 'm+17 riv+16']]], ['Argue about the words', [[1, 'It was the best evening you have had in years.', 'm+13 riv+5']]], ['Leave first, to win', [[1, 'You won. You sat outside for a bit.', 'm-5 riv-3']]]]],
  ['*', 90, 999, '{rival} has written an autobiography. You are in every chapter.', [['Read it', [[1, 'The last line was: “I would not have bothered, without them.”', 'm+18 riv+18']]], ['Write yours', [[1, 'They are in every chapter too. The books are sold as a set.', '$+6000 m+11 riv+8']]], ['Sue', [[1, 'You both enjoyed the trial enormously.', '$-1500 m+13 riv+4']]]]]
);

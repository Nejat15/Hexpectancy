// The Night Council: twelve creatures round one table. You get a chair once you're an elder of your clan
// Motions: name, what's proposed, what it does each year as a law, who's for it, who's against
const MOTIONS = [
  ['dusk', 'The Dusk Rule', 'Nobody is to be seen before the lamps are lit.', 'c+2 m-1', ['vampire', 'ghost', 'gargoyle', 'mummy'], ['werewolf', 'siren', 'fae']], ['howl', 'Open Howling', 'All noise is allowed, all night, in all weathers.', 'm+2 c-1', ['werewolf', 'siren', 'ghost', 'demon'], ['gargoyle', 'mummy', 'vampire']], ['tithe', 'The Common Purse', 'Every house pays in. Every house is paid.', '$+900', ['zombie', 'witch', 'mer', 'ghost'], ['dragon', 'demon', 'vampire']],
  ['graves', 'Peace of the Graves', 'No digging, no waking and no picnics.', 'k+1 m+1', ['zombie', 'mummy', 'ghost', 'vampire'], ['witch', 'demon']], ['bargain', 'The Honest Bargain Act', 'Small print must be large.', 'k+1', ['witch', 'mer', 'gargoyle', 'zombie'], ['demon', 'fae', 'dragon']], ['wells', 'Clean Wells and Rivers', 'Whoever lives in it, looks after it.', 'h+2', ['mer', 'fae', 'witch', 'siren'], ['dragon', 'demon']],
  ['hoard', 'The Hoard Exemption', 'Anything you are sitting on is not income.', '$+600 k-1', ['dragon', 'mummy', 'demon', 'vampire'], ['zombie', 'mer', 'werewolf']], ['schools', 'Night Schools', 'Every young creature is to learn to read, count and queue.', 'w+1', ['witch', 'gargoyle', 'mummy', 'fae'], ['werewolf', 'demon']], ['hunters', 'The Hunter Truce', 'We leave them alone, if they leave us alone.', 'c+2', ['ghost', 'zombie', 'gargoyle', 'witch', 'mer'], ['dragon', 'werewolf', 'demon']],
  ['feast', 'The Long Feast', 'One night a year, everybody eats together.', 'm+3 $-200', ['werewolf', 'fae', 'siren', 'zombie', 'dragon'], ['vampire', 'mummy']], ['masks', 'The Mask Law', 'Human shapes must be kept clean, buttoned and up to date.', 'c+2 l+1', ['vampire', 'fae', 'siren', 'demon'], ['zombie', 'dragon', 'gargoyle']], ['wild', 'The Wild Places Act', 'No roads, no lamps and no opinions north of the river.', 's+3', ['werewolf', 'fae', 'mer', 'dragon'], ['demon', 'mummy']],
  ['ink', 'The Infernal Paperwork Act', 'Everything in triplicate, including this.', 'w+1 m-2', ['demon', 'mummy', 'gargoyle'], ['werewolf', 'ghost', 'siren', 'fae']], ['song', 'Free Song', 'Nobody may be asked to mime.', 'l+1 m+1', ['siren', 'mer', 'fae', 'ghost'], ['gargoyle', 'zombie']]
];
const motionOf = id => MOTIONS.find(m => m[0] === id), canSit = () => !!S.clan && S.clan.r >= 3 && !isHuman();
function council() { if (!S.cn) { const rel = {}; for (const k of KINDS) rel[k] = k === S.sp ? 60 : between(-15, 25); S.cn = { rel, laws: [], high: 0, m: null, y: 0 }; } if (!S.cn.m || S.cn.y !== year()) { S.cn.y = year(); S.cn.m = pick(MOTIONS.filter(m => !S.cn.laws.includes(m[0])))[0]; } return S.cn; }
const liked = v => v >= 50 ? 'ally' : v >= 20 ? 'friendly' : v > -20 ? 'cool' : v > -50 ? 'hostile' : 'at your throat';
function likely(m, mine) { // each clan's vote: its own mind, bent by how it feels about you
  return KINDS.map(k => { if (k === S.sp) return [k, mine]; const own = m[4].includes(k) ? 1 : m[5].includes(k) ? -1 : 0, pull = (S.cn.rel[k] / 55) * mine; return [k, own * .9 + pull + (Math.random() - .5) * .9 > 0 ? 1 : -1]; });
}
const seat = {
  vote: mine => act('cvote', () => {
    const C = council(), m = motionOf(C.m), V = likely(m, mine || (chance(.5) ? 1 : -1)), yes = V.filter(v => v[1] > 0).length + (S.cn.high ? (mine > 0 ? 1 : 0) : 0), won = yes > 6;
    for (const k of KINDS) if (k !== S.sp && mine) C.rel[k] = Math.max(-100, Math.min(100, C.rel[k] + (m[4].includes(k) ? 6 * mine : m[5].includes(k) ? -6 * mine : 0)));
    if (won) { C.laws.push(m[0]); if (C.laws.length > 3) C.laws.shift(); } S.st.votes = (S.st.votes || 0) + 1; if (mine && (won === mine > 0)) { fx('m+6'); standing(5); S.st.votew = (S.st.votew || 0) + 1; if (S.st.votew >= 10) award('whip'); }
    return `${m[1]} was ${won ? 'passed' : 'thrown out'}, ${yes} to ${12 - Math.min(12, yes)}. ${!mine ? 'You kept your hand down, and three clans noticed.' : won === mine > 0 ? 'It went your way.' : 'It did not go your way. You smiled so hard that something cracked.'}`; }),
  court: k => act('ccourt', () => { S.gold -= 1500; const C = council(); C.rel[k] = Math.min(100, C.rel[k] + between(12, 20)); return pick([`You sent ${CLAN[k][0]} a hamper. It was opened by something careful.`, `You had supper with ${CLAN[k][0]}. You ate what you were given, and asked for the recipe.`, `You did ${CLAN[k][0]} a small favour that nobody is to talk about.`]); }),
  snub: k => act('ccourt', () => { const C = council(), foes = KINDS.filter(o => o !== k && o !== S.sp).sort(() => Math.random() - .5).slice(0, 3); C.rel[k] = Math.max(-100, C.rel[k] - 25); foes.forEach(o => C.rel[o] = Math.min(100, C.rel[o] + 9)); fx('m+6'); return `You insulted ${CLAN[k][0]} in front of everyone, and beautifully. ${foes.map(o => cap(CLAN[o][0])).join(', ')} enjoyed it very much.`; }),
  high: () => act('chigh', () => {
    const C = council(), yes = KINDS.filter(k => k === S.sp || C.rel[k] + between(-20, 20) >= 25).length; if (yes > 6) { C.high = 1; award('high'); S.st.high = 1; fx('m+25'); return `The Night Council has voted, ${yes} to ${12 - yes}. You have the High Seat. It is cold, it is too tall, and everything after dark is now your problem.`; }
    for (const k of KINDS) if (k !== S.sp) C.rel[k] = Math.max(-100, C.rel[k] - 4); fx('m-14'); return `You stood for the High Seat, and ${yes} of the twelve stood with you. It was a long walk back to your chair.`; }),
  decree: i => act('cdecree', () => { const C = council(); if (i === 0) { fx('c+16'); for (const k of KINDS) C.rel[k] = Math.max(-100, C.rel[k] - 2); return 'You decreed a quiet year. For once, all twelve of them did as they were told.'; }
    if (i === 1) { const g = 15000 + between(0, 10) * 1000; S.gold += g; for (const k of KINDS) if (k !== S.sp) C.rel[k] = Math.max(-100, C.rel[k] - 9); fx('k-6'); return `You decreed a tribute, and took ${gold(g)}. It came with twelve very similar notes.`; }
    S.gold -= 6000; for (const k of KINDS) C.rel[k] = Math.min(100, C.rel[k] + 7); fx('m+12 k+4'); return 'You decreed a truce night. The dragons did the lamps. A mummy danced with a werewolf, and nobody has been the same since.'; })
};
function councilYear() {
  const C = S.cn; if (!C) return; if (!canSit()) { if (C.high) { C.high = 0; log('You have lost your chair on the Night Council, and the High Seat with it.', 'bad'); } return; }
  for (const id of C.laws) if (chance(.6) && motionOf(id)) fx(motionOf(id)[3]);
  for (const k of KINDS) if (k !== S.sp && chance(.3)) C.rel[k] -= Math.sign(C.rel[k]);
  if (C.high && KINDS.filter(k => C.rel[k] < -30).length >= 5 && chance(.4)) { C.high = 0; log('Five clans walked out of the Night Council together, and took the High Seat with them. It was very heavy. It made their point.', 'bad'); fx('m-20'); }
  if (chance(.12)) { const [a, b] = [...KINDS].sort(() => Math.random() - .5); log(`${cap(CLAN[a][0])} and ${CLAN[b][0]} have fallen out over ${pick(['a bridge', 'a borrowed ladder', 'the seating plan', 'a ham', 'what was said about somebody’s aunt'])}. The Night Council has had to buy a longer table.`); }
}
ACH.push(['high', 'The High Seat', 'Rule the Night Council'], ['whip', 'Counting heads', 'Be on the winning side of ten votes in one life']);

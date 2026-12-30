// A player's first life: things open up one at a time, each with a line to say what it is. From the second life on, everything is there at its usual age
// id, age it opens, the button it's under, title, what to say
const FIRST = [
  ['age', 0, 'age', 'Welcome', 'Press Age up to live another year. New things open up as you grow, one at a time.'],
  ['people', 3, 'people', 'People', 'Everyone you know is in here. Spend time with them once a year, and they’ll like you more.'],
  ['life', 5, 'life', 'Life', 'Things to do between birthdays. Most work once a year, and none of them use up time.'],
  ['work', 6, 'work', 'School', 'Study hard for better jobs later, or join a club and make a friend.'],
  ['power', 7, 'power', 'What you are', 'You have a bar of your own, and it drains every year. Top it up under Secret when it gets low.'],
  ['mind', 9, 'life', 'Mind and body', 'Take a lesson every year. Skills last for life, and the best work asks for them. It’s under Life.'],
  ['town', 10, 'town', 'Your town', 'Tap a place on the map to go there. The neighbours remember what you do.'],
  ['hide', 12, 'power', 'Staying hidden', 'Nobody knows what you are, and they mustn’t. Loose ends, and people asking questions, are under Secret.'],
  ['cover', 13, '', 'Cover', 'This bar is how well you pass for ordinary. When it’s low, somebody may come for you. Lie low, or move town.'],
  ['beasts', 14, 'life', 'Beasts', 'You’re old enough to raise one. Look under Life, then Magic.'],
  ['vine', 16, 'people', 'The Grapevine', 'Tell it things, and gather followers. Look under People, then Your name. It can make you famous.'],
  ['job', 18, 'work', 'Grown up', 'School is over. Find a job under Work, or apply to university first.'],
  ['bank', 19, 'life', 'The Bank of Hell', 'Money under the bed melts away, and gets stolen. Put some in the bank. It’s under Life, then Money.'],
  ['homes', 20, 'life', 'A place of your own', 'Homes are under Life, then Money. A good one makes every year happier.'],
  ['calling', 21, 'work', 'Callings', 'The stage, the Moon, the Nightwatch and more. They’re under Work, and they ask for skills.'],
  ['clan', 22, 'people', 'Clans', 'Your kind has a clan, and it has noticed you. Look under People, then Your name.'],
  ['things', 23, 'life', 'Things', 'Brooms, boats, jewels and a goblin auction. Look under Life, then Money.'],
  ['trips', 24, 'life', 'Expeditions', 'Go somewhere dangerous for money and relics. Look under Life, then Out. Relics are kept for good.'],
  ['cauldron', 26, 'life', 'The cauldron', 'Gather three things, put them in, and see. Look under Life, then Magic.'],
  ['biz', 28, 'life', 'Businesses', 'Buy one, build it up, and leave it to your children. Look under Life, then Money.'],
  ['all', 30, '', 'That’s everything', 'You have the whole game now. Next time, it all opens at its usual age.']
];
const firstOf = id => FIRST.find(f => f[0] === id);
const opened = id => !META.intro || !S || S.gen > 1 || !!S.af || !!S.daily || !!S.chal || S.age >= firstOf(id)[1];
function tipNow() { // the newest one you haven't put away yet
  if (!META.intro || !S || S.dead || S.gen > 1 || S.daily || S.chal || S.jail) return null; const T = META.told = META.told || {};
  const L = FIRST.filter(f => S.age >= f[1] && !T[f[0]]); if (!L.length) return null; const f = L[L.length - 1]; for (const x of L) if (x !== f) T[x[0]] = 1;   // a birthday or two went by: only the latest
  return f;
}
const told = id => { (META.told = META.told || {})[id] = 1; if (id === 'all') META.intro = 0; };

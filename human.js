// Being human, in a world that isn't. Same layout as the creatures in data.js
SP.human = { n: 'Human', stat: 'Nerve', drain: 7, span: 82, bg: '#2f5d8a', pale: '#eaf2fa', ink: '#0c2338', a: '#ffd9a8',
  blurb: 'No fangs, no wings, no idea. You live among monsters, and you have started to notice.',
  born: ['You were born in the usual way, on a Tuesday, and nothing flickered.', 'You were born human. The midwife checked twice, and looked relieved.'],
  adult: 'You are grown up. Your parents have told you about taxes, and about not whistling after dark.',
  zero: ['Your nerve went. You slept with the lamp lit and a chair against the door until spring.', 'h-8 m-20 special:40'],
  ails: ['a proper cold', 'a bad back', 'nightmares (accurate)', 'a bite you cannot explain'], homes: ['Rented room', 'Terraced house', 'Old rectory', 'Manor with a locked wing'], pet: 'dog who growls at the right people' };
NAMES.last.human = 'Clarke Patel Jones Okafor Silva Baker Lee Novak Murphy Khan Demir Rossi Berg Osei';
const KINDS = Object.keys(SP).filter(k => k !== 'human');   // the twelve creatures
POW.human = [
  ['Whistle past the graveyard', 'Builds nerve', 6, [[4, 'Something whistled the second verse. You finished the song.', 's+20'], [1, 'Something joined in with words.', 's+8 m-4']]],
  ['Read up on them', 'Know what you are up against', 9, [[3, 'You know eleven ways to tell, and four to run.', 'w+5 s+8'], [1, 'The book was written by one of them. It was very fair.', 'w+3 m+3']]],
  ['Salt the doorstep', 'Keeps you unnoticed', 12, [[4, 'Something stopped at the line, sighed, and went next door.', 'c+18 s+3'], [1, 'You have attracted deer.', 'm+6 c-2']]],
  ['Keep watch in the churchyard', 'Dangerous, instructive', 16, [[3, 'You saw one, and it saw you, and you both nodded.', 's+24 m+5 c-6'], [1, 'It ran at you. It only wanted to ask the time.', 's+8 h-7 c-8']]],
  ['Go to the pub and say nothing', 'A very human power', 18, [[3, 'You listened for five hours. Everybody told you everything.', 'm+12 w+2 f+4'], [1, 'You said something.', 'm+5 c-9']]]
];
JOBS.push(
  ['h1', ['Lantern carrier', 'Hunter', 'Senior hunter', 'The one they send for'], 29000, 4, { s: 40 }, 'human'], ['h2', ['Clerk of odd reports', 'Investigator', 'Expert witness', 'Author of the standard work'], 34000, 2, { w: 50 }, 'human'],
  ['clerk', ['Office junior', 'Clerk', 'Head clerk', 'Company director'], 27000, 0, { w: 35 }, 0, [1750]], ['nurse', ['Orderly', 'Nurse', 'Ward sister', 'Matron'], 28000, 0, { w: 40 }, 0, [1850]], ['tailor', ['Pin holder', 'Tailor', 'Master tailor', 'Tailor to the crown'], 23000, 0, { l: 35 }, 0]
);
CLAN.human = ['the Lamplighters', 'Keeper of the Lamp'];
const FOES = ['a vampire older than the parish', 'something with too many elbows', 'a very polite gentleman with no reflection', 'a woman whose feet point the wrong way', 'a thing in a borrowed face'];
const isHuman = () => S.sp === 'human';
// the body's age can differ from the years lived, for anyone who has changed sides
const body = () => S.age - (S.off || 0), stageNow = () => stageOf(body(), S.sp, S.sp2);
function become(sp, part) { // part: how far through its new span the body is
  const was = S.clan && clanName(); S.sp = sp; S.sp2 = ''; S.off = S.age - Math.max(18, Math.round(spanOf(sp) * part)); S.s = 70; S.c = clamp(S.c + 10); S.used = { ...S.used }; for (const k in S.used) if (/^[pq]\d/.test(k)) delete S.used[k];
  if (S.clan) { log(`${cap(was)} has asked for the robe back. They were nice about it.`); S.clan = null; } if (S.cn) S.cn = null; if (S.job && jobDef(S.job.id)[5] && jobDef(S.job.id)[5] !== sp) { log(`You can’t very well go on as ${art(title().toLowerCase())}.`); S.job = null; }
  S.st.turned = 1; award(sp === 'human' ? 'mortal' : 'joined');
}
ACH.push(['mortal', 'One of them', 'Become human'], ['joined', 'One of us', 'Stop being human'], ['plain', 'Just people', 'Finish a life as a human, start to finish']);

// Game content. Effects: h health, m mood, w wits, l looks, s special stat, c cover, $ gold,
// k karma, p parents, f friends, v partner. Others: friend, jail:N, die:reason_words, ail, flag:name, special:N, cover:N, fired, moved, kid
const SP = {
  vampire: { n: 'Vampire', stat: 'Blood', drain: 9, span: 340, bg: '#7a1228', pale: '#fbe8ea', ink: '#33060f', a: '#ffd0c2',
    blurb: 'Nearly ageless and always peckish. Keep your blood up and your curtains shut.',
    born: ['You were born in a drawing room with no mirrors. The midwife kept her scarf on.', 'You arrived at midnight, in a very small cape.'],
    adult: 'Your adult fangs are in. The family portrait painter asks you to stop smiling.',
    zero: ['You ran dry and collapsed in the pantry. The family doctor used a funnel.', 'h-28 m-10 special:35'],
    ails: ['garlic rash', 'coffin back', 'anaemia', 'a splinter (wooden, serious)'],
    homes: ['Damp crypt', 'Attic with blackout blinds', 'Gothic townhouse', 'Castle on a crag'],
    pet: 'bat', skip: 'Sleep in the coffin for a decade' },
  werewolf: { n: 'Werewolf', stat: 'Control', drain: 9, span: 84, bg: '#5a3820', pale: '#f7ebdf', ink: '#2a1609', a: '#ffc870',
    blurb: 'A short, loud life. One night a month, somebody else has your keys.',
    born: ['You were born in a den behind a petrol station, third of a litter, loudest of the lot.', 'You were born howling. So was everyone else in the room.'],
    adult: 'You can finally hold a form for more than an hour. The pack buys you trousers with spare knees.',
    zero: ['The wolf took the wheel for three nights. You woke up in a paddling pool, in another county.', 'h-12 m-12 c-28 special:40'],
    ails: ['mange', 'a tick in a bad place', 'silver burns', 'a cone (six weeks)'],
    homes: ['Shared den', 'Cabin with claw marks', 'Farmhouse with a big fence', 'Private forest'],
    pet: 'very nervous cat' },
  witch: { n: 'Witch', stat: 'Magic', drain: 7, span: 128, bg: '#4a2366', pale: '#f3eaf9', ink: '#210c33', a: '#cdf070',
    blurb: 'Clever and well connected, one mispronounced word from being a newt.',
    born: ['You were born during a thunderstorm your grandmother insists was a coincidence.', 'You were born with one green eye and an invoice from the coven.'],
    adult: 'You are given your own hat. It does not fit. They never fit.',
    zero: ['Your magic guttered out mid-spell and left you as a toad for a week.', 'h-10 m-15 l-4 special:30'],
    ails: ['hexpox', 'wand elbow', 'cauldron cough', 'a rhyming curse'],
    homes: ['Room above a chemist', 'Crooked cottage', 'House on chicken legs', 'Tower that comes and goes'],
    pet: 'cat who outranks you' },
  ghost: { n: 'Ghost', stat: 'Tether', drain: 6, span: 420, bg: '#23616c', pale: '#e6f5f4', ink: '#08272d', a: '#fff3b8',
    blurb: 'You already know how it ends. Stay remembered, or fade out.',
    born: ['You condensed out of an unfinished argument in a stairwell. Two ghosts agreed to raise you.', 'You came into being as a cold spot on a landing. Your parents were so proud they flickered.'],
    adult: 'You are now licensed to rattle chains unsupervised.',
    zero: ['There was nobody left thinking about you. You came loose from the world, quite gently.', 'die:faded_away_in_peace'],
    ails: ['ectoplasm leak', 'translucency', 'a possession you can’t shake off', 'chills (yours)'],
    homes: ['Draughty stairwell', 'Closed-down cinema', 'Theatre with a cursed box', 'Stately home with tours'],
    pet: 'ghost greyhound', skip: 'Drift for a decade' },
  fae: { n: 'Faerie', stat: 'Glamour', drain: 9, span: 380, bg: '#1d6a40', pale: '#e8f6ea', ink: '#07291a', a: '#ffb9d6',
    blurb: 'Beautiful, petty and bound by your word. Read the small print, then write it.',
    born: ['You hatched from a foxglove at the exact moment someone broke a promise.', 'You were left in a human cot by mistake, and returned with a note.'],
    adult: 'Your wings harden and you are bound by your word. You regret a number of recent words.',
    zero: ['Your glamour failed at a garden party. Everyone saw the real you, and the real you is mostly twigs.', 'l-12 m-15 c-15 special:35'],
    ails: ['iron poisoning', 'wing rot', 'moss', 'hay fever, ironically'],
    homes: ['Hollow log', 'Toadstool semi', 'Hawthorn manor', 'A hill that is bigger inside'],
    pet: 'snail with a saddle', skip: 'Dance in the ring for a decade' },
  mer: { n: 'Merfolk', stat: 'Tide', drain: 8, span: 170, bg: '#0c5a86', pale: '#e4f2f9', ink: '#04263a', a: '#ffb08f',
    blurb: 'Graceful at sea and damp on land. Stay in the water, or at least near a bath.',
    born: ['You were born in a kelp nursery, one of four hundred eggs. The others are fine. Probably.', 'You were born at high tide in the captain’s cabin of a wreck.'],
    adult: 'Your tail comes into full colour, and you learn the walking spell. Stairs remain a mystery.',
    zero: ['You dried out on a park bench. Someone kind put you in a fountain.', 'h-25 l-5 c-12 special:35'],
    ails: ['fin rot', 'barnacles', 'the bends', 'a hook in the lip'],
    homes: ['Rock pool', 'Sunken caravan', 'Coral terrace', 'Drowned cathedral'],
    pet: 'opinionated crab', skip: 'Follow the currents for a decade' },
  demon: { n: 'Demon', stat: 'Infamy', drain: 8, span: 620, bg: '#a62c0e', pale: '#fdeae2', ink: '#380d02', a: '#ffe28a',
    blurb: 'Hell is mostly paperwork. Climb the ladder, collect signatures, mind the quota.',
    born: ['You were issued on a Tuesday, in triplicate, from Pit 9.', 'You clawed your way out of a filing cabinet. HR gave you a name badge.'],
    adult: 'You receive your horns certificate and your first quota.',
    zero: ['Nobody fears you. You have been reassigned to the complaints desk.', 'm-20 $-2000 special:30'],
    ails: ['holy water scald', 'horn ache', 'chronic politeness', 'a summoning hangover'],
    homes: ['Pit bunk', 'Flat above a casino', 'Penthouse, 66th floor', 'Private circle of Hell'],
    pet: 'three-headed puppy', skip: 'Take a decade of annual leave' },
  dragon: { n: 'Dragon', stat: 'Fire', drain: 7, span: 800, bg: '#7b5200', pale: '#faf0d8', ink: '#2c1c00', a: '#a9ecd2',
    blurb: 'Slow, grand and terrible at sharing. The world is a list of things you don’t own yet.',
    born: ['You hatched on a pile of coins and immediately tried to eat one.', 'You hatched after ninety years in the egg. You had been enjoying the quiet.'],
    adult: 'Your fire comes in. So does the bill for the barn.',
    zero: ['Your fire went out. You spent a month coughing smoke rings and being pitied.', 'h-15 m-15 special:35'],
    ails: ['scale rot', 'heartburn (structural)', 'a knight stuck in the teeth', 'wing cramp'],
    homes: ['Leaky cave', 'Disused quarry', 'Mountain hall', 'Hollow volcano'],
    pet: 'goat you were meant to eat', skip: 'Nap on the hoard for a decade' }
};

const HOMECOST = [6000, 45000, 220000, 900000];

const POW = {
  vampire: [
    ['Drink from the fridge', 'Sensible, chilled, a bit sad', 5, [[1, 'You drank a carton of beef blood over the sink.', 's+22 m-1']]],
    ['Visit a willing donor', 'More filling, more gossip', 18, [[4, 'The donor chatted about her holiday the whole time. Delicious.', 's+38 m+4'], [1, 'The donor posted about it online.', 's+38 c-14']]],
    ['Turn into a bat', 'Fun, if you can turn back', 12, [[4, 'You looped the church tower twice.', 'm+10 s-6'], [1, 'You got tangled in a badminton net.', 'h-7 m-4 c-4']]],
    ['Hypnotise a witness', 'Protects your cover', 16, [[4, 'They now remember a very polite owl.', 'c+20 s-8'], [1, 'It bounced off their glasses. You clucked for an hour.', 'm-6 s-8']]],
    ['Host a midnight ball', 'Costs 3,000 gold', 25, [[3, 'Three centuries of guests, one working toilet. A triumph.', 'm+16 l+3 f+8 $-3000'], [1, 'Someone opened the curtains at six.', 'h-14 m-6 $-3000']], 3000]
  ],
  werewolf: [
    ['Meditate on the moon', 'Builds control', 6, [[4, 'You breathed in for four and growled out for six.', 's+22'], [1, 'You fell asleep and chased something in a dream. The sofa is gone.', 's+8 $-200']]],
    ['Run with the pack', 'Friendship, mud', 8, [[1, 'Twelve miles, two streams and one confused jogger.', 's+10 h+6 m+8 f+4 c-3']]],
    ['Chain yourself in the cellar', 'Safe and undignified', 13, [[4, 'A long night, but the door held.', 's+30 m-5 c+4'], [1, 'You ate the key.', 's+20 h-4 m-6']]],
    ['Go full wolf downtown', 'You know you shouldn’t', 16, [[2, 'You won a dog show. You are not proud. You are a little proud.', 'm+16 $+800 s-12 c-8'], [2, 'You were chased by the council with a net.', 'm+4 s-14 c-20']]],
    ['Challenge a rival', 'For standing in the pack', 18, [[1, 'They rolled over first. Good.', 's+6 m+12 flag:champ'], [1, 'You lost a piece of ear and a lot of face.', 'h-18 l-3 m-6']]]
  ],
  witch: [
    ['Gather herbs by moonlight', 'Restores magic', 5, [[1, 'You filled a basket and only got one tick.', 's+20 m+2']]],
    ['Brew a glow-up potion', 'Results may vary', 13, [[3, 'Your hair has never looked so alive. It may be alive.', 'l+9 s-8'], [1, 'You were turquoise until Thursday.', 'l-6 s-8 c-6']]],
    ['Cast forget-me-now', 'Protects your cover', 15, [[4, 'The whole street forgot. So did the postman, sadly.', 'c+22 s-10'], [1, 'You forgot why you came in here.', 'w-3 s-10']]],
    ['Dance at the sabbath', 'Coven night out', 18, [[4, 'You danced till the fire went blue.', 's+26 m+10 f+5'], [1, 'It rained. Nobody could agree which of you did it.', 's+10 m-3']]],
    ['Hex someone rude', 'Bad for the soul, good for the mood', 14, [[3, 'Every one of their socks is now slightly wet, for ever.', 'm+12 s-8 k-6'], [1, 'The hex came back with a covering letter.', 'h-12 s-8 k-6']]]
  ],
  ghost: [
    ['Rattle something', 'Being noticed keeps you here', 5, [[1, 'You rattled a drawer of spoons. Someone said “the wind”. It wasn’t.', 's+16 c-2']]],
    ['Haunt a family', 'Strong tether, some risk', 13, [[3, 'They have started leaving a chair out for you.', 's+30 m+6 c-6'], [1, 'They called a priest, a plumber and a podcaster.', 's+24 c-18']]],
    ['Appear in a photograph', 'Vanity haunting', 10, [[3, 'You look wonderful. Blurry, but wonderful.', 's+18 l+4 c-6'], [1, 'You blinked.', 's+8 m-3']]],
    ['Whisper kind words', 'Quiet good deeds', 12, [[1, 'Someone slept properly for the first time in months. They thanked the radiator.', 's+14 m+7 k+8 c+3']]],
    ['Possess a mannequin', 'A day with hands', 18, [[3, 'You tried on nineteen hats.', 'm+14 l+2 s-4'], [1, 'You were sold. It took four days to get out.', 'm-6 s-10 c-6']]]
  ],
  fae: [
    ['Bathe in dew', 'Restores glamour', 5, [[1, 'You used four thousand dewdrops and left a ring.', 's+22 l+2']]],
    ['Strike a bargain', 'You never lie. You just phrase.', 14, [[3, 'They wanted good luck. You wanted their left shoes. Everyone signed.', '$+1500 s+8 k-4'], [1, 'They read the small print. You now owe them a horse.', '$-900 m-6']]],
    ['Lead travellers astray', 'A classic', 10, [[4, 'They walked round the same oak six times. You did the voices.', 'm+11 s+4 k-3 c-3'], [1, 'They had a satnav.', 'm-6']]],
    ['Bless a garden', 'It is allowed to be nice', 8, [[1, 'The marrows came up the size of canoes.', 'k+8 m+6 s-5 c-2']]],
    ['Go in disguise to a human party', 'Protects your cover if it works', 18, [[3, 'You passed as somebody’s cousin all night.', 'c+14 m+10 s-10'], [1, 'You were asked your name and turned into leaves.', 'c-16 s-10']]]
  ],
  mer: [
    ['Soak properly', 'Restores tide', 5, [[1, 'Four hours, no bubbles, pure salt.', 's+24 m+2']]],
    ['Sing on the rocks', 'Sailors love it, briefly', 13, [[3, 'Three boats changed course and one man proposed to a buoy.', 'm+12 l+2 c-5 s+6'], [1, 'You were asked to keep it down by a lighthouse.', 'm-7']]],
    ['Dive the deep trench', 'Dark, cold, full of treasure', 16, [[3, 'You came up with a crate of somebody’s silver.', '$+2600 s+10 h-4'], [1, 'Something down there said your name.', 'h-18 m-6 s+10']]],
    ['Raise a sea fog', 'Protects your cover', 14, [[4, 'The coast vanished until lunch. So did the coastguard’s photographs.', 'c+20 s-8'], [1, 'You got lost in your own fog.', 'm-4 s-8']]],
    ['Free a tangled whale', 'A good deed, very wet', 12, [[1, 'She sang you something four hours long. You understood most of it.', 'k+12 m+9 h-3 s+8']]]
  ],
  demon: [
    ['Practise looming', 'Builds infamy', 5, [[1, 'You loomed at a bus queue. One person let you go first.', 's+18']]],
    ['Collect a signature', 'Souls, in instalments', 18, [[3, 'They signed for a better parking space.', '$+3000 s+14 k-8'], [1, 'They were a solicitor. You now work weekends.', '$-1000 m-8']]],
    ['Tempt someone mildly', 'Just one more biscuit', 8, [[4, 'They had the biscuit. They had all the biscuits.', 's+14 m+7 k-3'], [1, 'They offered you one. You had a nice chat. Appalling.', 'm+5 s-4 k+4']]],
    ['Answer a summoning', 'Students, usually', 16, [[3, 'You did the voice, the smoke, the lot. They fainted beautifully.', 's+24 m+8 c-6'], [1, 'They had drawn the circle properly. You did their coursework.', 's-6 w+4 m-8']]],
    ['Secretly do a good deed', 'Tell nobody', 13, [[3, 'You returned a wallet. You felt sick, then warm.', 'k+14 m+6 s-8'], [1, 'It was in the newsletter by Monday.', 'k+14 s-22']]]
  ],
  dragon: [
    ['Eat a sack of coal', 'Restores fire', 5, [[1, 'Smoky, with notes of railway.', 's+24']]],
    ['Count the hoard', 'Soothing', 6, [[1, 'All present. You counted it again, for the feeling.', 'm+10 w+1']]],
    ['Fly over the valley', 'Glorious and very visible', 14, [[3, 'You cast a shadow the size of a football pitch.', 'm+14 h+4 s+4 c-10'], [1, 'You met a weather balloon, at speed.', 'h-12 c-8']]],
    ['Raid a bank', 'Traditional', 25, [[2, 'You took the vault, whole, like an egg.', '$+24000 c-24 s-8 k-8'], [1, 'It was a museum of banking. You own forty leaflets.', 'c-20 m-8']]],
    ['Wear your human shape', 'Protects your cover', 16, [[4, 'You queued, you nodded, you said “typical”. Flawless.', 'c+20 s-6'], [1, 'You sneezed in a paper shop.', 'c-15 s-6 $-1500']]]
  ]
};

// id, ladder, pay, risk to cover, needs {w,l,s,deg}, species
const JOBS = [
  ['baker', ['Night baker', 'Dough lead', 'Head baker', 'Bakery owner'], 19000, 1, {}],
  ['library', ['Shelver', 'Librarian', 'Keeper of rare books', 'Chief librarian'], 21000, 0, { w: 45 }],
  ['estate', ['Letting agent', 'Seller of odd houses', 'Senior agent', 'Property baron'], 26000, 2, { l: 45 }],
  ['music', ['Busker', 'Support act', 'Cult favourite', 'Legend'], 14000, 5, { l: 50 }],
  ['detective', ['Night constable', 'Detective', 'Inspector', 'Chief of the odd cases unit'], 30000, 3, { w: 60 }],
  ['doctor', ['Junior doctor', 'Registrar', 'Consultant', 'Head of medicine'], 52000, 4, { w: 65, deg: 1 }],
  ['law', ['Pupil barrister', 'Barrister', 'Senior counsel', 'Judge'], 56000, 2, { w: 65, deg: 1 }],
  ['prof', ['Assistant lecturer', 'Lecturer', 'Professor of folklore', 'Dean'], 38000, 1, { w: 60, deg: 1 }],
  ['v1', ['Thrall’s clerk', 'Court envoy', 'Baron of the Night Court', 'Count'], 34000, -1, { s: 40 }, 'vampire'],
  ['v2', ['Cellar hand', 'Blood sommelier', 'Master of vintages', 'Owner of a very old cellar'], 40000, 1, { w: 50 }, 'vampire'],
  ['ww1', ['Omega', 'Scout', 'Beta', 'Alpha'], 18000, 1, { h: 45 }, 'werewolf'],
  ['ww2', ['Lifter, Moonlight Removals', 'Crew lead', 'Depot boss', 'Owner, Moonlight Removals'], 29000, 2, {}, 'werewolf'],
  ['wi1', ['Broom cadet', 'Coven sister', 'High witch', 'Archwitch'], 31000, 0, { s: 40 }, 'witch'],
  ['wi2', ['Potion bottler', 'Brewer', 'Master brewer', 'Potion magnate'], 42000, 2, { w: 55 }, 'witch'],
  ['g1', ['Draught', 'Cold spot', 'Poltergeist', 'Headline haunting'], 24000, 4, { s: 35 }, 'ghost'],
  ['g2', ['Voice on the line', 'Spirit guide', 'Senior spirit', 'Star of the séance circuit'], 36000, 2, { l: 45 }, 'ghost'],
  ['f1', ['Dew polisher', 'Page of the Green Court', 'Thorn knight', 'Regent of the Green Court'], 28000, -1, { l: 50 }, 'fae'],
  ['f2', ['Molar runner', 'Night collector', 'Regional tooth manager', 'Head of teeth'], 33000, 2, {}, 'fae'],
  ['m1', ['Siren understudy', 'Second siren', 'Soloist', 'Voice of the Seven Seas'], 32000, 3, { l: 50 }, 'mer'],
  ['m2', ['Wreck diver', 'Salvage lead', 'Wreck master', 'Salvage tycoon'], 39000, 1, { h: 45 }, 'mer'],
  ['d1', ['Intern, Pit 9', 'Tormentor (part-time)', 'Duke of Middle Management', 'Archduke'], 37000, -1, { s: 35 }, 'demon'],
  ['d2', ['Clause checker', 'Contract drafter', 'Partner in Souls', 'Devil’s advocate'], 60000, 1, { w: 60 }, 'demon'],
  ['dr1', ['Bridge guardian', 'Tower guardian', 'Castle guardian', 'Terror of the realm'], 35000, 4, { h: 45 }, 'dragon'],
  ['dr2', ['Coin sorter', 'Hoard analyst', 'Hoard manager', 'Chair of the Hoard Bank'], 64000, 0, { w: 60 }, 'dragon']
];

const ITEMS = [
  ['cloak', 'Moth-eaten cloak of not-being-seen', 9000, 'Your cover recovers faster'],
  ['mirror', 'Flattering mirror', 4000, 'Looks +10. It lies, but nicely.', 'l+10'],
  ['grimoire', 'Annotated grimoire', 6000, 'Wits +10', 'w+10'],
  ['amulet', 'Hunter’s amulet', 15000, 'Survive one hunter you otherwise wouldn’t'],
  ['clock', 'Clock that runs backwards', 60000, 'Slows old age'],
  ['throne', 'Unnecessary throne', 25000, 'Mood +15', 'm+15']
];

const CRIMES = [
  ['Pickpocket on the night bus', 13, .72, 60, 400, 1, 'k-3'],
  ['Sell fake relics to tourists', 16, .62, 500, 3000, 1, 'k-5'],
  ['Break into a museum of the occult', 18, .45, 6000, 26000, 4, 'k-8'],
  ['Rob the Bank of Hell', 25, .2, 80000, 300000, 12, 'k-12']
];

// species or '*', min, max, text, choices [label, [[weight,text,fx]...]]
const EV = [
  // --- early years
  ['*', 1, 4, 'Your parents have hung a mobile over your cot. It is made of teeth.', [['Reach for it', [[1, 'You got one. It is yours now.', 'm+5 w+2']]], ['Scream', [[1, 'Several windows and one ancestor woke up.', 'm-2 p-3']]], ['Stare until it stops', [[1, 'It stopped. Your parents exchanged a look.', 'w+4 s+3']]]]],
  ['*', 2, 5, 'You are about to say your first word.', [['“No”', [[1, 'You said “no”, and meant it.', 'w+3 p-2']]], ['“More”', [[1, 'You said “more”. It has been your position ever since.', 'm+4']]], ['A dead language', [[1, 'Nobody in the room spoke it. The dog left.', 'w+6 c-3']]]]],
  ['*', 2, 6, 'A human health visitor is at the door, asking to see the baby.', [['Act normal', [[2, 'You gurgled convincingly.', 'c+8'], [1, 'You gurgled in Latin.', 'c-10']]], ['Hide in the ceiling', [[1, 'She ticked a box marked “shy”.', 'c-4 m+4']]]]],
  ['*', 3, 7, 'You have an imaginary friend. Your imaginary friend has a landline.', [['Answer the phone', [[1, 'It was for you. You talked for an hour.', 'm+8 w+2']]], ['Tell your parents', [[1, 'They took the phone away, and some of the wallpaper.', 'p+4 m-3']]]]],
  ['*', 4, 8, 'You have found something small, wet and glowing in the garden.', [['Keep it in a jar', [[2, 'It lives on your windowsill and hums.', 'm+7'], [1, 'It ate the jar.', 'm+2 h-3']]], ['Let it go', [[1, 'It nodded at you. You will remember that.', 'k+5']]], ['Eat it', [[1, 'It tasted purple.', 'h-5 s+8']], ]]],
  ['*', 5, 9, 'First day at the human school. The form asks for your “medical conditions”.', [['Write “none”', [[1, 'A clean lie in crayon.', 'c+7']]], ['Write the truth', [[1, 'The nurse laughed, then checked, then stopped laughing.', 'c-12 k+3']]], ['Draw a horse', [[1, 'It is a very good horse.', 'm+5']]]]],
  ['*', 6, 11, 'It is show and tell.', [['Bring a normal rock', [[1, 'Nobody was moved, which was the idea.', 'c+6']]], ['Bring a skull', [[1, 'You are popular with exactly three children.', 'friend c-5 m+5']]], ['Bring your grandmother', [[1, 'She spoke for forty minutes. Two children now walk with a limp for fun.', 'm+6 c-9 p+4']]]]],
  ['*', 6, 12, 'A classmate says there is something strange about you.', [['Deny it', [[2, 'You shrugged. They got bored.', 'c+5'], [1, 'Your shadow shook its head.', 'c-8']]], ['Ask what they mean', [[1, 'They had a list. You made a friend, oddly.', 'friend w+2 c-3']]], ['Agree', [[1, '“Cool,” they said. “Want a crisp?”', 'friend m+6 c-5']]]]],
  ['*', 7, 12, 'You are cast as a tree in the school play.', [['Be the best tree', [[1, 'A bird nested on you. The review was glowing.', 'm+8 l+2']]], ['Upstage the prince', [[1, 'Nobody remembers the prince.', 'm+6 l+4 c-4']]], ['Pretend to be ill', [[1, 'You watched from the back. The replacement tree was wooden.', 'm-2']]]]],
  ['*', 8, 13, 'You could copy {friend}’s homework.', [['Copy it', [[2, 'Full marks for both of you.', 'w-1 m+4 k-2'], [1, 'You copied the name too.', 'm-6 p-5']]], ['Do your own', [[1, 'It took all night. You own that long division.', 'w+5']]], ['Swap: homework for a secret', [[1, 'A fair trade. You both feel older.', 'f+10 w+1']]]]],
  ['*', 9, 15, 'Your parents want you to spend the summer with a great-aunt who has “opinions”.', [['Go', [[2, 'She taught you cards, poisons and posture.', 'w+5 s+6 p+6'], [1, 'She taught you posture.', 'l+3 m-5 p+6']]], ['Refuse', [[1, 'You spent the summer hiding from her letters.', 'p-8 m+3']]]]],
  ['*', 13, 17, 'You are being picked on by an older human pupil.', [['Walk away', [[1, 'You were the bigger creature. Literally.', 'k+5 m-3 c+3']]], ['Show them a glimpse', [[2, 'They have been unfailingly polite since.', 'm+9 c-9'], [1, 'They filmed it.', 'm+3 c-18']]], ['Tell a teacher', [[1, 'It was dealt with. You didn’t have to do anything alone.', 'm+5 w+1']]]]],
  ['*', 13, 17, 'Everyone in your year is getting the same terrible haircut.', [['Get it', [[1, 'You look like a mushroom among mushrooms.', 'l-3 f+6 m+3']]], ['Start your own trend', [[1, 'Next term, everyone had yours.', 'l+6 m+5'], [1, 'Nobody followed. History will.', 'l+1 m-3']]], ['Leave your hair alone', [[1, 'It appreciated that.', 'w+1']]]]],
  ['*', 14, 18, 'Exams. {friend} suggests a small charm to help you both.', [['Use the charm', [[2, 'The answers wrote themselves, in slightly the wrong century.', 'w+2 k-3 m+5'], [1, 'The answers wrote themselves on your forehead.', 'w-2 c-8 m-8']]], ['Revise together', [[1, 'You learned the whole syllabus and {friend}’s life story.', 'w+7 f+8']]], ['Wing it', [[1, 'You wrote with great confidence about the wrong war.', 'm+2 w-1']]]]],
  // --- adult, everyone
  ['*', 18, 999, 'Your neighbour asks why you “never seem to change”.', [['Good moisturiser', [[1, 'They bought six jars of it.', 'c+4 m+3']]], ['Change the subject', [[1, 'You now know everything about their boiler.', 'c+3 m-2']]], ['Tell them the truth', [[1, 'They laughed for a very long time, then moved house.', 'c-14 m+4'], [1, 'They told you theirs. It was worse.', 'friend m+8 c-3']]]]],
  ['*', 18, 999, 'A documentary crew is filming in your street. Series title: “Are They Among Us?”', [['Stay indoors', [[1, 'You watched yourself not appear.', 'c+6 m-2']]], ['Give a decoy interview', [[2, 'You blamed the vicar. Ratings were superb.', 'c+14 m+6 k-4'], [1, 'You blinked sideways on national television.', 'c-22']]], ['Sabotage the van', [[1, 'It was swans, officially.', 'c+8 k-3']]]]],
  ['*', 18, 999, 'You find a wallet with 600 gold in it.', [['Return it', [[1, 'The owner cried, then gave you a cake.', 'k+10 m+5']]], ['Keep it', [[1, 'Finders keepers. It does feel heavy.', '$+600 k-6']]], ['Return it empty', [[1, '“How odd,” you said. “How very odd.”', '$+600 k-10 m-2']]]]],
  ['*', 18, 999, 'The council has sent a parking fine to your lair.', [['Pay it', [[1, 'You paid. It hurt more than silver.', '$-120 m-3']]], ['Contest it in person', [[1, 'You argued for nine hours. They surrendered.', 'm+9 w+2'], [1, 'They argued for nine hours. You surrendered.', '$-240 m-8']]], ['Frighten the clerk', [[1, 'The fine has been cancelled, and so has Tuesday.', 'm+6 c-9 k-4']]]]],
  ['*', 18, 999, 'A stranger at a crossroads offers you a coin that always lands on its edge.', [['Take it', [[1, 'You have been strangely lucky since.', '$+2500 m+5'], [1, 'You have been strangely unlucky since.', 'h-8 m-5']]], ['Refuse politely', [[1, '“Wise,” said the stranger, and was a signpost.', 'w+4']]], ['Offer them one', [[1, 'Nobody ever had. They gave you some advice about a horse, and it won.', '$+4000 k+5']]]]],
  ['*', 18, 999, 'You are asked to be the villain at a children’s birthday party.', [['Do it for free', [[1, 'You were defeated by a six-year-old with a balloon sword. Wonderful.', 'm+12 k+7']]], ['Charge a fee', [[1, 'Professional, menacing, invoiced.', '$+350 m+4']]], ['Decline', [[1, 'They hired a man in a bin bag. You heard he was good.', 'm-3']]]]],
  ['*', 20, 999, 'A cousin you have never met wants to invest your gold in “moon property”.', [['Invest 2,000', [[1, 'It turns out he really did own some of the moon.', '$+9000 m+8'], [2, 'The office was a photograph of an office.', '$-2000 m-8']]], ['Ask for the paperwork', [[1, 'He remembered another appointment.', 'w+3']]], ['Invest nothing, ask about his mother', [[1, 'He cried a bit. You are closer now.', 'k+4 m+3']]]]],
  ['*', 20, 999, '{friend} needs somewhere to stay “for a few days”.', [['Of course', [[1, 'It was eleven months. You miss them already.', 'f+16 m+4 $-900'], [1, 'It was eleven months. You counted.', 'f+8 m-8 $-900']]], ['Just the weekend', [[1, 'They were gone by Monday, along with the good towels.', 'f+3']]], ['Say no', [[1, 'They said it was fine, in the voice.', 'f-14']]]]],
  ['*', 25, 999, 'You catch sight of an old photograph of yourself in an antique shop. Someone has circled your face.', [['Buy it and burn it', [[1, 'Gone. The shopkeeper was not surprised enough.', '$-80 c+6']]], ['Ask who circled it', [[1, 'A retired hunter. You had tea. She has decided to stay retired.', 'c+14 k+3'], [1, 'The person behind you, it turns out.', 'c-20 m-5']]], ['Sign it', [[1, 'It is worth more now. So is the rumour.', '$+400 c-10 m+6']]]]],
  ['*', 25, 999, 'A support group for “the unusual” meets on Thursdays in the church hall.', [['Go along', [[1, 'There were biscuits, and a man who is sometimes a lake.', 'friend m+12']]], ['Bring a cake', [[1, 'You are now treasurer.', 'friend m+8 k+4 $-20']]], ['Walk past, slowly', [[1, 'Maybe next Thursday.', 'm-3']]]]],
  ['*', 30, 999, 'A young creature turns up asking you to teach them how to live among humans.', [['Take them on', [[1, 'They can now queue. You are prouder than expected.', 'friend k+10 m+9 c-3']]], ['Give them a leaflet', [[1, 'You wrote it yourself. It is mostly about bins.', 'k+3']]], ['Pretend you are human', [[1, 'They could smell it. Awkward for you both.', 'm-5']]]]],
  ['*', 30, 999, 'A local historian has worked out what you are, and would rather have your stories than a scandal.', [['Talk to her', [[1, 'Her book is filed under fiction, and is magnificent.', 'm+12 k+4 w+2'], [1, 'Her publisher moved it to non-fiction.', 'c-22 m+4']]], ['Make up better ones', [[1, 'You are now also responsible for two bridges.', 'm+8 c+4']]], ['Move the family plot', [[1, 'She found only turnips.', 'c+9 $-500']]]]],
  ['*', 18, 999, 'You have been invited to a costume party. Everyone will be dressed as creatures.', [['Go as yourself', [[2, 'Second prize. “Good, but unrealistic.”', 'm+12 c+3'], [1, 'First prize, and several photographs.', 'm+14 c-10 $+100']]], ['Go as an accountant', [[1, 'Nobody has ever been so frightened.', 'm+8 c+6']]], ['Stay in', [[1, 'You could hear them doing the howl wrong.', 'm-3']]]]],
  ['*', 40, 999, 'A letter: you are named in the will of someone you cannot remember.', [['Claim it', [[1, 'A trunk of gold and a photo of you both, laughing.', '$+12000 m+4'], [1, 'A trunk. In the trunk, a smaller you. You closed the trunk.', 'm-6 s+10']]], ['Go to the funeral instead', [[1, 'You were asked to say a few words. You found some.', 'k+8 m+3']]]]],
  // --- vampire
  ['vampire', 4, 10, 'Your first fang is loose.', [['Pull it out', [[1, 'It is under the pillow. So, soon, is the tooth fairy’s hat.', 'm+6 $+5']]], ['Leave it alone', [[1, 'It came out in a school apple. Someone else’s.', 'c-6']]]]],
  ['vampire', 8, 17, 'School trip: a sunny beach.', [['Forge a sick note', [[1, 'Signed by a doctor who died in 1802.', 'c+4 m-2']]], ['Go, under four umbrellas', [[2, 'You were taken for a famous actress.', 'm+7 l+3 h-4'], [1, 'It was windy.', 'h-18 c-8']]]]],
  ['vampire', 18, 999, 'The restaurant has put garlic in everything, including the water.', [['Eat it to be polite', [[1, 'You spent the night as a rash.', 'h-14 c+6']]], ['Send it back', [[1, 'The chef came out. The chef is also a vampire. You laughed until dawn.', 'friend m+10'], [1, 'The chef came out with a mirror.', 'c-12']]], ['Turn to mist', [[1, 'You left no tip and no trace.', 'c-6 m+4']]]]],
  ['vampire', 18, 999, 'Your alarm failed. It is noon, and the curtains are open.', [['Dive under the bed', [[1, 'Singed, dusty, alive in a manner of speaking.', 'h-8']]], ['Run for the curtains', [[1, 'You made it, dramatically.', 'h-4 m+3'], [1, 'You did not make it for quite some time.', 'h-24']]], ['Call for help', [[1, 'A neighbour closed them, and asked nothing.', 'h-6 c-6 k+1']]]]],
  ['vampire', 21, 999, 'You cannot enter {friend}’s new flat until you are invited in. They have forgotten.', [['Hint', [[1, '“Lovely doorway,” you said, for two hours.', 'm-4 f-2']]], ['Explain', [[1, 'They invited you in, out, and in again, for fun.', 'f+10 m+6 c-3']]], ['Go home', [[1, 'You sent flowers and an apology.', 'f-6']]]]],
  ['vampire', 60, 999, 'The Night Court accuses you of dressing “for the wrong century”.', [['Update your wardrobe', [[1, 'You now own a gilet. History will judge.', '$-1500 l+6 c+6']]], ['Defend the ruff', [[1, 'Your speech on ruffs is now law.', 'm+12 l+2'], [1, 'You have been fined one ruff.', '$-800 m-6']]]]],
  ['vampire', 100, 999, 'A descendant of an old enemy turns up with a stake and a shaking hand.', [['Offer them tea', [[2, 'They wanted an apology. You gave a real one.', 'k+12 m+6'], [1, 'They drank the tea, then used the stake.', 'h-32']]], ['Disarm them', [[3, 'You kept the stake. It has your name on it, spelled wrong.', 'm+5'], [1, 'They had a second one.', 'h-28']]], ['Leave by the window', [[1, 'It was the third floor. You are a bat. Fine.', 'moved']]]]],
  ['vampire', 150, 999, 'You realise you have outlived a language you used to dream in.', [['Teach it to someone', [[1, 'One student. One is enough to keep it.', 'k+10 m+10 friend']]], ['Write it down', [[1, 'Nine volumes and a rude index.', 'w+6 m+5']]], ['Keep it for yourself', [[1, 'You hum it to the bats.', 'm-3 s+5']]]]],
  // --- werewolf
  ['werewolf', 4, 10, 'You chased the postman. You caught the postman.', [['Let go', [[1, 'He gave you a biscuit and his resignation.', 'm+6 c-7']]], ['Lick him', [[1, 'He thinks you are a very odd child, and he is right.', 'c-3 m+5']]]]],
  ['werewolf', 7, 15, 'There is a squirrel on the school field during assembly.', [['Do not look at it', [[1, 'You wept a little. Nobody knew why.', 's+10 m-4']]], ['Go', [[1, 'You went.', 'm+12 s-8 c-9']]]]],
  ['werewolf', 13, 17, 'Your first full change is tonight. Your parents are being weird about it.', [['Do it with them', [[1, 'They howled beside you until morning. You weren’t scared after that.', 'p+14 s+12 m+8']]], ['Face it alone', [[1, 'You managed. You also ate a tent.', 's+18 $-60'], [1, 'You woke up on a roundabout.', 'c-14 h-6 s+8']]]]],
  ['werewolf', 18, 999, 'The full moon falls on the most important meeting of your year.', [['Reschedule', [[1, '“Family matter,” you said, and it was.', 'c+4 m-2']]], ['Sit very still', [[1, 'You got through it on breath mints and willpower.', 's+12 $+1500'], [1, 'You ate the projector.', 'c-20 fired']]], ['Join by phone', [[1, 'Your growling was taken as strong agreement.', 'm+7 $+500']]]]],
  ['werewolf', 18, 999, 'Someone at the park throws a ball.', [['Stay human', [[1, 'It took everything you had.', 's+8 m-3']]], ['Fetch', [[1, 'Honestly? Best afternoon in years.', 'm+15 s-6 c-6']]]]],
  ['werewolf', 18, 999, 'A date night turns sour: the cutlery is real silver.', [['Eat with your hands', [[1, '“Rustic,” said the waiter.', 'm+3 l-1 c-2']]], ['Tough it out', [[1, 'You blistered through three courses.', 'h-10 c+5']]], ['Pocket the lot and sell it', [[1, 'You wore oven gloves. Nobody asked.', '$+1200 k-6 m+5']]]]],
  ['werewolf', 25, 999, 'A new pack has marked your side of the bypass.', [['Negotiate', [[1, 'You get weekdays. They get the good bins.', 'k+5 w+3']]], ['Mark it back', [[1, 'It escalated. The bypass is closed.', 'm+6 c-9']]], ['Fight their alpha', [[1, 'You won, and they bake for you now.', 'h-12 m+12 flag:champ'], [1, 'You lost. You bake for them now.', 'h-24 m-8']]]]],
  ['werewolf', 45, 999, 'Your knees click when you change now. The young ones have noticed.', [['Laugh about it', [[1, 'You do an impression of your own hips. It kills.', 'm+10 f+5']]], ['See the bonesetter', [[1, 'She clicked you back. All of you.', 'h+12 $-800']]], ['Show them who’s old', [[1, 'You outran them all, then lay down for a week.', 'm+9 h-9']]]]],
  // --- witch
  ['witch', 4, 10, 'You sneezed and turned the cat into a teapot.', [['Sneeze again', [[1, 'It is a cat again, but holds two cups.', 'm+7 s+4']]], ['Tell someone', [[1, 'Your parents laughed until they saw the spout.', 'p+5']]], ['Make tea', [[1, 'It was surprisingly good. The cat disagrees.', 'm+5 k-3']]]]],
  ['witch', 9, 16, 'Your first broom is a hand-me-down with a wobble.', [['Fly it anyway', [[2, 'You kept to rooftops and grinned all night.', 'm+13 s+5'], [1, 'You met a chimney.', 'h-12 m+3']]], ['Fix the wobble first', [[1, 'It now flies straight, and slightly smug.', 'w+6 s+4']]]]],
  ['witch', 13, 17, 'The coven youth group wants you to summon something for charity.', [['Something small', [[1, 'A very polite newt. You raised 40 gold.', 'k+6 m+5']]], ['Something big', [[1, 'It did the raffle. People still talk about the raffle.', 'm+10 s+10 c-6'], [1, 'It is still in the scout hut.', 's-10 c-14']]]]],
  ['witch', 18, 999, 'A customer wants a love potion for someone who has said no.', [['Refuse', [[1, 'You sold them a mirror and some advice.', 'k+9 m+4']]], ['Sell them mint tea', [[1, 'They were very satisfied. Nobody was harmed.', '$+300 k+4 m+4']]], ['Report them to the coven', [[1, 'They have been banned from every apothecary in the county.', 'k+8 w+1']]]]],
  ['witch', 18, 999, 'Your familiar has handed in its notice.', [['Offer more fish', [[1, 'Negotiations lasted two days. You lost.', '$-300 m+5 s+6']]], ['Write a reference', [[1, 'It read the reference, and stayed.', 'm+10 k+3'], [1, 'It is now with a wizard. A wizard.', 'm-12 s-6']]]]],
  ['witch', 20, 999, 'A spell calls for “the tears of an honest estate agent”.', [['Search', [[1, 'You found one. He cried because you asked how he was.', 's+22 k+3']]], ['Use onion', [[1, 'The spell was fine. A bit oniony.', 's+8'], [1, 'You have no eyebrows.', 'l-6 h-6']]]]],
  ['witch', 30, 999, 'The villagers have come up the hill with torches. It turns out there is a power cut.', [['Fix the lights', [[1, 'They clapped. They brought pie. Nobody asked how.', 'k+10 c-4 m+9']]], ['Sell them candles', [[1, 'Black ones, at a mark-up.', '$+900 m+4']]], ['Vanish theatrically', [[1, 'It was very good, and completely unnecessary.', 'm+8 c-10']]]]],
  ['witch', 70, 999, 'The coven asks you to name the witch who will have your books.', [['The hardest worker', [[1, 'She wept, then corrected your index.', 'k+8 m+7']]], ['The most talented', [[1, 'She has already set fire to volume two.', 'm+4 s+10']]], ['Nobody. You are not finished.', [[1, 'You turned the page, loudly.', 's+14 h+5']]]]],
  // --- ghost
  ['ghost', 4, 11, 'You have fallen through the floor again.', [['Enjoy the flat below', [[1, 'They have better television.', 'm+7']]], ['Climb back up', [[1, 'It is good practice. You only got one leg stuck.', 's+8 w+2']]]]],
  ['ghost', 8, 17, 'Hide and seek. You are winning by eleven days.', [['Stay hidden', [[1, 'A record. A slightly lonely record.', 'm-3 s+6']]], ['Come out', [[1, 'They screamed, then laughed, then made you “it”.', 'friend m+10']]]]],
  ['ghost', 13, 999, 'Ghost hunters have arrived with a machine that goes “bip”.', [['Hold very still', [[1, 'Bip. … Bip. … They left.', 'c+9']]], ['Say “bip” back', [[1, 'You could hear them quitting on the stairs.', 'm+14 s+12 c-9']]], ['Drain the batteries', [[1, 'Delicious. Slightly tinny.', 's+16 c-3']]]]],
  ['ghost', 18, 999, 'New owners are renovating your stairwell. Open plan.', [['Haunt the architect', [[1, 'The stairs are staying. So are you.', 's+18 c-7']]], ['Move the plans nightly', [[1, 'The house now has a secret room. It is yours.', 'm+12 s+10']]], ['Accept change', [[1, 'The new light is lovely, actually.', 'm+3 s-10 k+4']]]]],
  ['ghost', 18, 999, 'A child in the house can see you and would like you to do voices.', [['Do all the voices', [[1, 'You are the best bedtime story in the county.', 's+22 m+13 k+8']]], ['Pretend to be a coat', [[1, '“You’re not a coat,” said the child, kindly.', 'm+4 c-2']]]]],
  ['ghost', 30, 999, 'A medium has you on the line, but she is asking for “Gerald”.', [['Be Gerald', [[1, 'Gerald is doing well and says sell the caravan.', 'm+7 s+8 k-3']]], ['Go and find Gerald', [[1, 'It took a week. They both cried.', 'k+14 m+8 s+6']]], ['Hang up', [[1, 'You didn’t know you could do that.', 'w+2']]]]],
  ['ghost', 60, 999, 'The plaque with your name on it has been taken down for cleaning.', [['Follow it', [[1, 'You guarded it in a van for three weeks.', 's+10 m-2']]], ['Start a new rumour', [[1, 'You are now said to be headless. Whatever works.', 's+20 c-6']]], ['Write your name in the dust', [[1, 'The cleaner left it there. She is one of the good ones.', 's+14 m+7']]]]],
  ['ghost', 120, 999, 'A door of light has opened in the hallway. It hums your favourite song.', [['Look, but stay', [[1, 'It was warm. Not yet, though. You closed it gently.', 's+12 m+8']]], ['Post a letter through', [[1, 'You got a reply, in handwriting you know.', 'm+18 k+5']]]]],
  // --- fae
  ['fae', 4, 11, 'You made a promise by accident, and it is glowing.', [['Keep it', [[1, 'You must now attend Kevin’s birthday for ever.', 'friend k+5 s+6']]], ['Find a loophole', [[1, 'You were very proud of the word “technically”.', 'w+7 s+3']]]]],
  ['fae', 6, 14, 'The school climbing frame is iron.', [['Climb it anyway', [[1, 'You got to the top. You smell of toast.', 'h-11 m+6 c+4']]], ['Sit it out', [[1, 'You and the asthmatic boy run a very good card game.', 'friend m+4']]], ['Persuade ivy to eat it', [[1, 'Three days. Not a bolt left.', 's+6 c-9 m+7']]]]],
  ['fae', 13, 999, 'A human has thanked you. You both know what that means. They don’t.', [['Let it go, just once', [[1, 'It itched for a week.', 'k+8 s-4']]], ['Collect', [[1, 'You took their middle name. They hadn’t been using it.', 's+16 m+5 k-6']]], ['Say “you’re welcome” and watch', [[1, 'Their houseplants have never been so well.', 's+5 m+4 k+2']]]]],
  ['fae', 18, 999, 'The Green Court has summoned you to settle a feud over a hedge.', [['Side with the hedge', [[1, 'It was moved. It is a knight now.', 'm+10 k+3 l+2']]], ['Take bribes from both', [[1, 'Two pots of honey and nobody any wiser.', '$+3500 k-9'], [1, 'They compared honey.', '$-1500 m-9']]], ['Rule by dance-off', [[1, 'Precedent is set. The law is now mostly footwork.', 'm+12 s+6']]]]],
  ['fae', 18, 999, 'Someone has asked for your true name.', [['Give a false one', [[1, 'You can’t lie. You gave a “working title”.', 'w+4 c+3']]], ['Swap for theirs', [[1, 'You are each other’s now, a little.', 'friend s+10 m+5']]], ['Turn into a wren', [[1, 'The wren also refused to comment.', 'c-6 m+5']]]]],
  ['fae', 25, 999, 'A developer wants to build a car park on your ring.', [['Curse the concrete', [[1, 'It has not set. It is not going to set.', 's-8 m+9 c-7']]], ['Buy the land', [[1, 'You paid in leaves that will look like gold till Friday.', 'k-6 c-6 m+8']]], ['Win the planning meeting', [[1, 'You spoke for the bats. The bats came too.', 'k+9 m+12 w+2']]]]],
  ['fae', 50, 999, 'You left a party after one dance. Outside, seven years have gone by.', [['Go back in', [[1, 'One more dance. What’s another seven?', 'm+14 f-10 s+10']]], ['Catch up with everyone', [[1, 'You apologised to nineteen people and one tree.', 'f+10 k+5 m-3']]]]],
  // --- mer
  ['mer', 4, 11, 'You have been caught in a small boy’s fishing net.', [['Grant him a wish', [[1, 'He wished for you to be free. What a nice boy.', 'k+5 m+8']]], ['Splash him', [[1, 'He went home soaked and unbelieved.', 'm+7 c-4']]], ['Play dead', [[1, 'He held you a funeral. It was touching.', 'w+4 c+3']]]]],
  ['mer', 7, 16, 'Swimming gala at the human school.', [['Come second on purpose', [[1, 'Acting. That was acting.', 'c+9 w+2']]], ['Win', [[1, 'By four lengths. They checked the clock, then the pool.', 'm+12 c-12']]], ['Forget your costume', [[1, 'You watched from the side, dripping for no reason.', 'm-4 c+3']]]]],
  ['mer', 13, 999, 'A plastic bag has moved into your cove and won’t leave.', [['Clean the whole bay', [[1, 'It took a month. The seals held a vote and made you mayor.', 'k+13 m+9 h+3']]], ['Wear it', [[1, 'It is a look.', 'l+2 m+4']]]]],
  ['mer', 18, 999, 'You surface next to a hen party on a pedalo.', [['Join in', [[1, 'You are in every photo. Everyone assumes you were hired.', 'm+15 c-4']]], ['Dive', [[1, 'One of them saw. One of them has given up gin.', 'c-5']]], ['Tow them home', [[1, 'They had drifted a mile. They never noticed.', 'k+9 c+2']]]]],
  ['mer', 18, 999, 'The sea witch offers you legs for a month in exchange for your singing voice.', [['Accept', [[1, 'You discovered escalators.', 'm+13 l-2 s-12 c+8'], [1, 'She extended the loan without asking.', 'm-9 s-14']]], ['Haggle', [[1, 'You got the legs for a recipe.', 'w+4 m+9']]], ['Decline', [[1, 'You sang all the way home, to be clear about it.', 's+10']]]]],
  ['mer', 25, 999, 'An aquarium has a vacancy, and a tank, and a man with a clipboard.', [['Infiltrate and free everyone', [[1, 'Forty-one fish, two otters and a very old turtle.', 'k+15 m+14 c-10'], [1, 'You got out. Eventually. Do not ask about the 2 pm show.', 'h-14 m-9 c-12']]], ['Send an octopus', [[1, 'It was back by dawn with everyone and the keys.', 'k+10 m+10']]]]],
  ['mer', 40, 999, 'The tide has brought a message in a bottle, in your own handwriting.', [['Read it', [[1, '“Buy the lighthouse.” You did. It has doubled.', '$+9000 m+4'], [1, '“Ignore the last one.” You never got the last one.', 'm-3 w+3']]], ['Throw it back', [[1, 'You’ll get it when you’re ready.', 's+9 m+4']]]]],
  // --- demon
  ['demon', 4, 11, 'You were sent home from nursery for sharing.', [['Apologise to your parents', [[1, 'They were not angry. They were disappointed.', 'p-5 m-3']]], ['Blame another child', [[1, 'Your father wiped away a small, hot tear of pride.', 'p+9 k-4 s+8']]], ['Share again', [[1, 'It felt good. You kept that quiet.', 'k+7 m+6 s-4']]]]],
  ['demon', 8, 16, 'Career day. Your mother has come to speak to the class.', [['Introduce her', [[1, 'Six children asked for application forms.', 'p+8 s+8 c-7']]], ['Hide', [[1, 'She introduced you anyway, by your full name, which took nine minutes.', 'm-6 s+4']]]]],
  ['demon', 18, 999, 'Annual review. You are eleven souls short.', [['Blame the economy', [[1, 'Accepted. They invented the economy.', 's+8 m+4']]], ['Pad the numbers', [[1, 'Nobody checks hamsters.', 's+14 k-3'], [1, 'Somebody checks hamsters.', 's-18 $-1500']]], ['Ask for lower targets', [[1, 'You were given a stress ball. It screams.', 'm-3']]]]],
  ['demon', 18, 999, 'A grandmother has summoned you to open a jar.', [['Open the jar', [[1, 'She gave you soup. You have thought about it every day since.', 'm+14 k+6 s-5']]], ['Demand her soul', [[1, '“You’ll have some soup first,” she said. You did.', 'm+9 s-3']]], ['Offer a contract', [[1, 'She amended it. You now visit on Sundays.', 'friend k+5 w+2']]]]],
  ['demon', 18, 999, 'An angel has moved in next door. She has wind chimes.', [['Complain', [[1, 'She apologised so nicely you had to lie down.', 'm-4']]], ['Get louder wind chimes', [[1, 'The war lasted a year. You miss it.', 'm+9 s+8']]], ['Bring a casserole', [[1, 'Forbidden, delicious, and the start of something neighbourly.', 'friend k+8 m+9 s-8']]]]],
  ['demon', 30, 999, 'You have been put in charge of the queue in the lobby of Hell.', [['Make it longer', [[1, 'It now passes itself. There is an award.', 's+22 m+8 k-6']]], ['Add chairs', [[1, 'A scandal. A comfortable scandal.', 'k+11 s-12 m+5']]], ['Add one chair', [[1, 'Evil. Pure evil. Promotion material.', 's+28 k-8 $+2000']]]]],
  ['demon', 80, 999, 'Someone you tempted long ago has written to say they turned out fine.', [['Write back', [[1, 'You have a pen pal and an unfamiliar feeling in the chest.', 'k+10 m+12 s-5']]], ['File it under “failures”', [[1, 'You read it again first.', 's+6 m+2']]]]],
  // --- dragon
  ['dragon', 4, 12, 'You have been asked to share your toys.', [['Share one', [[1, 'You watched it the entire time.', 'k+6 friend m-3']]], ['Sit on them', [[1, 'Technically nobody could prove there were toys.', 'm+7 w+1']]], ['Set fire to them', [[1, 'If not you, no one.', 's+9 c-5 m+2']]]]],
  ['dragon', 7, 16, 'You burped in assembly and lit the curtains.', [['Blame the wiring', [[1, 'The electrician resigned, confused.', 'c+3 w+2 k-3']]], ['Put them out with your wings', [[1, 'Heroic! And very hard to explain.', 'k+6 c-12 m+6']]], ['Applaud', [[1, 'Everyone joined in. It was a good assembly.', 'm+10 c-5']]]]],
  ['dragon', 18, 999, 'A knight has turned up. He is nineteen and his armour is hired.', [['Give him lunch', [[1, 'He told you all about his course. He’s doing hospitality now.', 'k+11 m+9 friend']]], ['Duel him gently', [[1, 'You let him keep the helmet.', 'm+11 c-3'], [1, 'It turned out the sword was not hired.', 'h-22']]], ['Roar', [[1, 'He’s still running. You can see him from here.', 's+6 m+6 c-7']]]]],
  ['dragon', 18, 999, 'One coin is missing.', [['Search everything', [[1, 'It was under you. It was always under you.', 'm+8 h-2']]], ['Burn a village', [[1, 'It was an empty model village, but the point was made.', 's+6 c-9 k-6 m+4']]], ['Learn to live with it', [[1, 'You are not living with it.', 'm-12 w+3']]]]],
  ['dragon', 30, 999, 'The tax office has assessed your hoard.', [['Pay up', [[1, 'You wept molten tears. They charged for the carpet.', '$-6000 m-12 k+3']]], ['Declare it as bedding', [[1, 'Accepted. It is a legal first.', 'm+13 w+3'], [1, 'They sat on it to check.', '$-9000 m-14']]], ['Eat the letter', [[1, 'They have sent another. It is laminated.', 'm+4']]]]],
  ['dragon', 60, 999, 'A village has started leaving you a goat each spring.', [['Thank them', [[1, 'You guard them now. It was barely a decision.', 'k+13 m+10 c-4']]], ['Ask for cheese instead', [[1, 'Everyone is happier, above all the goat.', 'k+8 m+11']]], ['Ask for gold instead', [[1, 'They sent gold, but no card.', '$+5000 m-2 k-4']]]]],
  ['dragon', 150, 999, 'You wake to find a town has been built on your back.', [['Lie very still', [[1, 'They have a school. You can feel the bell.', 'k+16 m+12 h-3']]], ['Stand up slowly', [[1, 'Nobody was hurt. The church is at an angle, and draws visitors.', 'c-18 m+6']]], ['Charge rent', [[1, 'Reasonable rates, excellent views.', '$+16000 m+7']]]]]
];

const PASS = [
  'A quiet year. The good kind.', 'You reorganised the attic. The attic reorganised you back.', 'It rained frogs once. Otherwise unremarkable.',
  'You learned to make soup.', 'You had the same dream eleven times. It was about a lift.', 'You found a favourite bench.', 'Somebody waved at you all year. You never learned who.',
  'You read a very long book and disagreed with the ending.', 'You tried a new hat. It has been retired.', 'You kept a houseplant alive. It seemed surprised.'
];

const NAMES = {
  first: 'Morwenna Alaric Isolde Cassius Wilhelmina Orsino Petronella Lucan Ottoline Bram Seraphine Corvin Nerissa Thaddeus Briony Ignatius Sabine Leopold Marigold Osric Tansy Ambrose Ondine Fenwick Lilith Rufus Hester Magnus Odette Silas Perpetua Barnaby Elspeth Dmitri Rosalind Gideon Vesper Quill Rowan Ash Sorrel Wren Linden Onyx'.split(' '),
  human: 'Susan Kevin Priya Marcus Janet Tom Aisha Derek Emma Luis Karen Yusuf Chloe Ben Fatima Gary Mei Olu Hannah Rob Elena Joe Zara Phil'.split(' '),
  last: {
    vampire: 'Nachtwell Sangster Crypton Vantongeren Duskmoor', werewolf: 'Fangley Greymuzzle Barkstead Lowhowl Thornpaw', witch: 'Cauldwell Hexham Broomfield Nightshade Toadsworth',
    ghost: 'Chillingham Vapourly Rattlebone Fadesworth Creakley', fae: 'Foxglove Thistlewick Dewbright Brackenfae Mothwing', mer: 'Saltmarsh Kelpington Brineworth Undertow Pearlman',
    demon: 'Brimley Ashworth-Pit Cinderford Scorchley Malfeas', dragon: 'Emberhoard Scaldwing Goldfang Cragmaw Smoulderton', human: 'Clarke Patel Jones Okafor Silva Baker Lee Novak Murphy Khan'
  }
};
const TOWNS = ['Grimsby-under-Mist', 'Lower Hexton', 'Ravensmere', 'Little Dread', 'Saint Olave’s Bay', 'Mortlake Hollow', 'Upper Wailing', 'Black Heron Quay'];

// id, title, how
const ACH = [
  ['old', 'Centenarian', 'Reach 100'], ['ancient', 'Older than the pub', 'Reach 300'], ['rich', 'Proper hoard', 'Hold 1,000,000 gold'],
  ['top', 'Top of the ladder', 'Reach the last rung of any career'], ['saint', 'Suspiciously kind', 'Finish a life with very good karma'], ['wicked', 'Rotten', 'Finish a life with very bad karma'],
  ['hunter', 'Not today', 'Survive a hunter'], ['truth', 'I have something to tell you', 'Tell a human partner the truth, and keep them'], ['turn', 'For ever and ever', 'Turn a human partner'],
  ['heir', 'The next one', 'Carry on as your child'], ['gaol', 'Doing time', 'Go to the Under-Gaol'], ['escape', 'Undoing time', 'Escape the Under-Gaol'],
  ['heist', 'Hell of a job', 'Rob the Bank of Hell and get away'], ['family', 'Full house', 'Have four children in one life'], ['castle', 'Room to brood', 'Own your creature’s grandest home'],
  ['all', 'One of each', 'Finish a life as all eight creatures']
];

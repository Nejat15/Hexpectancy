// Four more creatures. Same layout as in data.js
Object.assign(SP, {
  zombie: { n: 'Zombie', stat: 'Freshness', drain: 10, span: 160, bg: '#59602a', pale: '#f2f3df', ink: '#21240c', a: '#ffc2a8',
    blurb: 'Slow, loyal and coming apart slightly. Keep things chilled and count your fingers.',
    born: ['You were born in a churchyard, feet first, holding on to the lid.', 'You were born grey, calm and slightly early. Your parents said you had your grandfather’s ear. They meant it literally.'],
    adult: 'You are fully grown, and have been issued with your own needle and thread.',
    zero: ['You went off. It took a bath of vinegar and a very brave aunt to bring you round.', 'h-20 l-10 c-12 special:35'],
    ails: ['bits falling off', 'moths', 'rigor on Mondays', 'a wasp nest (internal)'],
    homes: ['Shared plot', 'Shed with a chest freezer', 'Converted chapel', 'Private cemetery'], pet: 'crow who is waiting', skip: 'Lie down for a decade' },
  gargoyle: { n: 'Gargoyle', stat: 'Stone', drain: 6, span: 900, bg: '#47505f', pale: '#e9ecf1', ink: '#171c26', a: '#ffd98a',
    blurb: 'Patient, heavy and very good at sitting still. The pigeons are the main problem.',
    born: ['You were carved on a Friday, by a man in a hurry. It shows a bit round the ears.', 'You came out of the rock during a thunderstorm, already frowning.'],
    adult: 'You are given a ledge of your own. The view is of another ledge.',
    zero: ['You wore thin. A piece of you came off in the rain, and a tourist took it home.', 'h-22 l-6 special:40'],
    ails: ['lichen', 'pigeons', 'hairline cracks', 'acid rain'],
    homes: ['Windy ledge', 'Church tower', 'Cathedral roof', 'Cathedral, all of it'], pet: 'pigeon you have given up fighting', skip: 'Turn to stone for a decade' },
  siren: { n: 'Siren', stat: 'Voice', drain: 9, span: 260, bg: '#a0265c', pale: '#fce8f0', ink: '#3a081f', a: '#ffe3a0',
    blurb: 'Half bird, all drama. People will follow you anywhere, which is mostly their problem.',
    born: ['You hatched on a cliff and hit a high C. Two boats turned round.', 'You were born singing. The midwife walked happily into the sea, and had to be fetched.'],
    adult: 'Your feathers come in, and your voice drops half an octave. A lighthouse keeper proposes.',
    zero: ['You lost your voice completely. For a month you had to be persuasive in writing.', 'm-22 l-4 special:35'],
    ails: ['a frog in the throat (an actual frog)', 'moulting', 'stage fright', 'nodules'],
    homes: ['Nest on a rock', 'Rooms over a theatre', 'Clifftop villa', 'Opera house'], pet: 'parrot who knows too much', skip: 'Hold one note for a decade' },
  mummy: { n: 'Mummy', stat: 'Wrapping', drain: 6, span: 1000, bg: '#2f3f9e', pale: '#f3eedd', ink: '#141b48', a: '#ffd766',
    blurb: 'Royal, dusty and easily unravelled. Four thousand years of etiquette and one loose end.',
    born: ['You were unveiled at sunset, to trumpets, as the seventh of that name. The first six came to look.', 'You were born in a very small sarcophagus with your name already on it. Your parents like to plan.'],
    adult: 'You receive your grown-up bandages and your first curse. It is a beginner’s curse. It is about sandals.',
    zero: ['You came undone on a staircase. It took nine cousins and a spindle to put you back.', 'h-16 c-18 special:40'],
    ails: ['a loose end', 'damp', 'beetles', 'sand (everywhere)'],
    homes: ['Shared tomb', 'Museum basement', 'Private pyramid', 'Pyramid with a view of the other pyramids'], pet: 'cat, worshipped', skip: 'Lie in the sarcophagus for a decade' }
});
Object.assign(NAMES.last, { zombie: 'Gravesend Mouldgrove Shamblewick Rotherham-Dee Underhill', gargoyle: 'Ledgerton Greystone Buttress Weatherall Spoutwell', siren: 'Highcliff Larksong Aria-Bell Tempestine Rockwell', mummy: 'Khepri Amenhotel Nefer-Smythe Linenfold Papyrus' });
Object.assign(POW, {
  zombie: [
    ['Sit in the {freezer|ice house}', 'Restores freshness', 5, [[1, 'You came out crisp, and smelling faintly of peas.', 's+24 m+1']]],
    ['Stitch yourself up', 'Health, and a bit of dignity', 8, [[4, 'Neat little stitches. You are nearly symmetrical.', 'h+12 l+2'], [1, 'You have sewn yourself to a cushion.', 'h+4 m-3']]],
    ['Eat brains (cauliflower)', 'You read that it was better for you', 12, [[3, 'It is all in the seasoning.', 's+12 w+4 m+3'], [1, 'It is not the same. It is not the same at all.', 's+8 m-5']]],
    ['Join the shuffle', 'Hundreds of you, one direction', 16, [[2, 'Nobody knew where you were going. It was lovely to be asked.', 'm+14 f+6 c-9'], [1, 'It was a charity walk. You raised a fortune.', 'm+12 k+8 $+600 c+4']]],
    ['Wear perfume and a big scarf', 'Protects your cover', 13, [[4, 'You smelled of lilac, and only lilac.', 'c+20 s-3'], [1, 'Bees. So many bees.', 'c-6 m-5']]]
  ],
  gargoyle: [
    ['Sit on the roof', 'Restores stone', 5, [[1, 'Four months. You moved once, to scratch.', 's+24 m+2']]],
    ['Spit rainwater at people', 'What you were built for', 8, [[4, 'A direct hit on a bishop.', 'm+13 s+4 c-4'], [1, 'It was a dry spring.', 'm-4']]],
    ['Stand very still in a crowd', 'Protects your cover', 13, [[4, 'Someone hung a coat on you. You kept the coat.', 'c+20 s-4'], [1, 'You sneezed. A tour group will need counselling.', 'c-13 m+2']]],
    ['Guard the building', 'The old promise', 14, [[3, 'A thief looked up, and chose another career.', 'k+9 m+7 s+4'], [1, 'You fell on him. He is all right. You are chipped.', 'k+5 h-9']]],
    ['Glide over the town', 'Heavier than it looks', 16, [[3, 'You went over the square like a thrown wardrobe.', 'm+15 s-5 c-7'], [1, 'You came down through a greenhouse.', 'h-12 $-300 c-7']]]
  ],
  siren: [
    ['Rest your voice', 'Honey, scarves, silence', 5, [[1, 'You communicated by eyebrow for a season.', 's+24 m-1']]],
    ['Sing at the harbour', 'Coins and shipwrecks', 13, [[3, 'They threw flowers. One man threw his boat.', '$+900 m+9 s-5 c-5'], [1, 'Out-sung by a seagull.', 'm-8 s-4']]],
    ['Sing somebody calm', 'The quiet use of it', 10, [[1, 'The baby slept. So did the street, and most of a cavalry.', 'k+11 m+6 s-3']]],
    ['Sing them something forgettable', 'Protects your cover', 15, [[4, 'They left humming, with no idea why, or who you were.', 'c+21 s-7'], [1, 'It was too catchy. It is everywhere now.', 'c-11 m+5 $+400']]],
    ['Preen on the cliffs', 'Feathers, sun, admirers', 14, [[4, 'You caught the light from every side.', 'l+7 m+6'], [1, 'You were painted, badly, by eleven amateurs.', 'l-1 m-3 c-5']]]
  ],
  mummy: [
    ['Re-wrap', 'Fresh linen, tight corners', 5, [[1, 'Two hundred yards, and only one thumb left out.', 's+24 l+1']]],
    ['Lay a curse', 'Slow, traditional', 13, [[3, 'Whoever moved your jar will never again find matching sandals.', 'm+11 s-4 k-5'], [1, 'You cursed the wrong tomb. They have cursed you back. It is mostly sand.', 'h-8 m-4']]],
    ['Count the grave goods', 'It is good to be prepared', 8, [[3, 'All there: the boats, the beer, the four hundred little servants.', 'm+8 w+2'], [1, 'You found a jar of gold behind the cat.', '$+2000 m+7']]],
    ['Pose as a museum exhibit', 'Protects your cover', 15, [[4, 'You were dusted, labelled, and left alone.', 'c+20 m+3'], [1, 'A school party. One of them poked you.', 'c-9 m-5']]],
    ['Hold court', 'They may kneel', 20, [[3, 'They brought figs, disputes and a very small crocodile.', 'm+13 f+5 $+700'], [1, 'Nobody came. The cat came.', 'm-4 k+1']]]
  ]
});
JOBS.push(
  ['z1', ['Grave tidier', 'Digger', 'Sexton', 'Head of the whole cemetery'], 22000, 0, {}, 'zombie'], ['z2', ['Night shuffler', 'Horde steward', 'Horde marshal', 'Voice of the horde'], 30000, 2, { h: 40 }, 'zombie'],
  ['ga1', ['Rain spout', 'Roof guard', 'Tower warden', 'Guardian of the cathedral'], 27000, 0, { s: 40 }, 'gargoyle'], ['ga2', ['Doorstop', 'Bank lion (stand-in)', 'Bank lion', 'Both bank lions'], 41000, 1, { h: 50 }, 'gargoyle'],
  ['s1', ['Fog warning', 'Chorus', 'Soloist', 'Diva of the deep and shallow'], 35000, 3, { s: 45 }, 'siren'], ['s2', ['Jingle writer', 'Persuader', 'Voice of reason', 'The voice in everyone’s head'], 47000, 1, { w: 50 }, 'siren'],
  ['mu1', ['Fan bearer', 'Scribe', 'Vizier', 'Pharaoh (acting)'], 38000, -1, { w: 45 }, 'mummy'], ['mu2', ['Exhibit C', 'Main exhibit', 'Exhibit with its own room', 'The reason people buy tickets'], 36000, 2, { l: 45 }, 'mummy']
);
EV.push(
  // --- zombie
  ['zombie', 4, 10, 'Your finger has come off in the biscuit tin.', [['Put it back on', [[1, 'It is on the other hand now. You prefer it.', 'm+5 h+2']]], ['Leave it for somebody', [[1, 'Your father found it. He laughed so hard his own came off.', 'p+9 m+7']]], ['Eat the biscuit first', [[1, 'Priorities.', 'm+6']]]]],
  ['zombie', 6, 14, 'Sports day. You have been entered for the hundred yards.', [['Shuffle it', [[1, 'You finished on Thursday, to applause.', 'm+10 friend']]], ['Send your leg ahead', [[1, 'Your leg won. There was an inquiry.', 'c-10 m+11']]], ['Hand out the oranges', [[1, 'Everybody likes the orange person.', 'k+5 c+4']]]]],
  ['zombie', 13, 17, 'Somebody at school has written “SMELLS” on your desk.', [['Leave lilac on theirs', [[1, 'They came to say sorry. They smelled of lilac.', 'k+8 m+7 friend']]], ['Add “AMAZING”', [[1, 'Everyone has one now. “SMELLS AMAZING.” It is a movement.', 'm+11 w+2']]], ['Tell someone', [[1, 'It was scrubbed off by lunch, by them, with a small brush.', 'm+6']]]]],
  ['zombie', 18, 999, 'You reached out of a grave and caught an ankle. It was a florist.', [['Help her up', [[1, 'You buy your lilies there now, at a discount.', 'k+5 m+6 friend']]], ['Groan, for form', [[1, 'She groaned back. It had been a long day for her as well.', 'm+9 c-3']]], ['Pretend to be a root', [[1, 'She has pruned you.', 'h-4 c+6']]]]],
  ['zombie', 18, 999, 'There is a heatwave.', [['Move into the butcher’s cold room', [[1, 'You were nearly sold twice.', 's+14 m+3']]], ['Sit in the river', [[1, 'The fish were very interested. Too interested.', 's+8 h-6']]], ['Tough it out', [[1, 'You ripened.', 's-16 l-6 c-9']]]]],
  ['zombie', 20, 999, 'A film, a play and a pamphlet all say that your kind can only be stopped by a blow to the head.', [['Write in', [[1, 'You said that this is true of most people.', 'w+4 m+6']]], ['Buy a helmet', [[1, 'It is a good helmet. It has a feather.', '$-200 h+5 l+2']]], ['Audition for the next one', [[1, '“Too subtle,” they said.', 'm+5 $+300']]]]],
  ['zombie', 30, 999, 'The horde is crossing the {motorway|high road} tonight, and there are ducklings.', [['Stop the traffic', [[1, 'Four hundred of you, arms out, very slow. All nine ducklings made it.', 'k+15 m+13 c-7']]], ['Carry them over', [[1, 'One has stayed in your pocket. She is called Pocket.', 'k+10 m+12']]]]],
  ['zombie', 60, 999, 'You find a gravestone with your own name on it, and fresh flowers.', [['Wait to see who brings them', [[1, 'A very old man. “I knew you’d be up,” he said.', 'friend m+14 k+3']]], ['Leave flowers back', [[1, 'It has gone on for years now. You have never met. It is a great friendship.', 'm+12 k+5']]], ['Correct the dates', [[1, 'You left the second one blank.', 'm+7']]]]],
  // --- gargoyle
  ['gargoyle', 4, 10, 'A pigeon has landed on your head.', [['Hold still', [[1, 'It has told the others.', 'm-3 s+7']]], ['Shoo it', [[1, 'It came back with a twig. It has plans.', 'm-2']]], ['Name it', [[1, 'Bernard. He has excellent balance.', 'm+9 friend']]]]],
  ['gargoyle', 6, 14, 'You broke the seesaw. And the bench. And the floor.', [['Apologise', [[1, 'They have given you your own floor.', 'k+3 m+4']]], ['Be the climbing frame', [[1, 'There is a queue. You have never been so popular.', 'm+13 friend c-4']]], ['Learn to sit lightly', [[1, 'It is all in the breath. You only cracked one tile.', 's+7 w+3']]]]],
  ['gargoyle', 18, 999, 'The cathedral is being cleaned, and you are next.', [['Submit', [[1, 'You are four shades lighter, and feel naked.', 'l+7 m-3']]], ['Bite the brush', [[1, 'They have put up a sign about you.', 'm+8 c-8']]], ['Ask them to leave the moss', [[1, 'They did your ears and left the moss. Very professional.', 'l+4 m+7']]]]],
  ['gargoyle', 18, 999, 'A stonemason wants to “fix” your face.', [['Let him try', [[1, 'You have a chin!', 'l+9 m+8 $-300'], [1, 'You look surprised now, permanently.', 'l-5 m-2']]], ['Show him the plans', [[1, 'It was always meant to be like that. He apologised to your nose.', 'm+9 w+2']]], ['Fix his', [[1, 'It was only a suggestion. He has grown a beard.', 'm+6 k-3']]]]],
  ['gargoyle', 18, 999, 'A young couple meet under your ledge every evening. It is starting to rain.', [['Spread your wings over them', [[1, 'They never looked up. They named their daughter after the cathedral.', 'k+12 m+13 h-2']]], ['Rain on them more', [[1, 'It is the most romantic thing that has ever happened to them, apparently.', 'm+7 k+3']]]]],
  ['gargoyle', 40, 999, 'You have heard every confession under this roof for forty years.', [['Keep them all', [[1, 'Stone is good at that.', 's+13 k+7']]], ['Act on one', [[1, 'A bag of gold was found on a widow’s step. The baker looks at the roof differently now.', 'k+14 m+9 c-4']]], ['Write them down', [[1, 'It would be a bestseller. You have buried it.', 'w+5 m+3']]]]],
  ['gargoyle', 100, 999, 'The man who carved you is long dead. Someone has found his notebook.', [['Read your page', [[1, '“Turned out better than I hoped,” it says.', 'm+20 s+12']]], ['Have it read aloud', [[1, 'Everyone on the roof got a page. Nobody spoke till morning.', 'k+9 m+14 friend']]]]],
  ['gargoyle', 250, 999, 'They are pulling down the building you have guarded for centuries.', [['Stand in the way', [[1, 'You stood there for a year. It is listed now. So are you.', 'k+12 m+15 h-10 c-9']]], ['Take the cornerstone and go', [[1, 'You built something small around it. It feels like the same place.', 'moved m+5 s+10']]]]],
  // --- siren
  ['siren', 4, 10, 'You hummed at breakfast and your father walked into the pantry and would not come out.', [['Hum him back', [[1, 'He brought jam.', 'm+8 s+4 p+3']]], ['Stop at once', [[1, 'He says it was the happiest he has ever been, and he is a little cross.', 'p+4']]], ['Hum louder', [[1, 'Now the neighbours are in the pantry.', 'm+7 c-7 s+7']]]]],
  ['siren', 6, 14, 'You have been put at the back of the school choir and asked to mime.', [['Mime', [[1, 'The concert was fine. It was only fine.', 'c+7 m-5']]], ['Sing one note', [[1, 'Four hundred people stood up and moved to the seaside.', 'm+14 c-13 s+6']]], ['Conduct', [[1, 'You found that you could lead people without a sound.', 'w+5 m+9']]]]],
  ['siren', 13, 999, 'Sailors have started putting wax in their ears.', [['Use signs', [[1, '“HELLO,” said the sign. They waved. It was quite nice.', 'm+7 k+3']]], ['Sing better', [[1, 'It went straight through the wax.', 's+7 m+9 c-6']]], ['Sell them the wax', [[1, 'A thriving little business.', '$+1400 w+2']]]]],
  ['siren', 18, 999, 'A man has tied himself to his own mast to hear you sing. He keeps shouting requests.', [['Take requests', [[1, 'He knew all the old ones. He cried at the third.', 'm+13 s+4']]], ['Sing out of tune on purpose', [[1, 'He untied himself, and rowed.', 'm+8 k-1']]], ['Untie him and talk', [[1, 'He was on his way home. You gave him a push in the right direction.', 'k+10 m+6']]]]],
  ['siren', 18, 999, 'An opera company has lost its leading lady an hour before the curtain.', [['Step in', [[2, 'Nine encores. The chandelier will never be the same.', 'm+18 $+2500 c-8 l+3'], [1, 'You forgot the words, and made up better ones about fish.', 'm+7 c-3']]], ['Coach the understudy', [[1, 'She was wonderful. She thanked you from the stage, by name.', 'k+11 m+10 c-3 friend']]]]],
  ['siren', 30, 999, 'You have not been able to get one particular song out of your head for eleven years.', [['Follow it', [[1, 'It was coming from an island. Your grandmother was on it.', 'm+16 s+12']]], ['Finish it', [[1, 'It wanted a last verse. It left you alone after that, and you miss it.', 'w+3 m+6 s+7']]], ['Give it to {friend}', [[1, 'They have it now. They are not speaking to you.', 'f-10 m+9']]]]],
  ['siren', 80, 999, 'Somebody has recorded your voice, or written it down, or learned it from their grandmother. You hear it from an open window.', [['Join in', [[1, 'The window opened wider.', 'm+17 s+8 friend']]], ['Listen to the end', [[1, 'They had one note wrong. You like it better their way.', 'm+13 s+5']]]]],
  // --- mummy
  ['mummy', 4, 10, 'You have a loose end, and your cousin is holding it.', [['Run', [[1, 'You were three rooms away before you noticed the draught.', 'm+5 s-8']]], ['Spin round and round', [[1, 'Best game ever invented.', 'm+12 s-4 friend']]], ['Give a royal command', [[1, 'It worked. You have been unbearable since.', 's+5 w+2 m+4']]]]],
  ['mummy', 6, 14, 'The school nativity needs a shepherd, and you came in your own costume.', [['Be the shepherd', [[1, 'You corrected the wise men on the route.', 'm+8 c+3 w+1']]], ['Insist on being the king', [[1, 'You brought your own throne. It took six people.', 'm+9 c-7']]], ['Do the props', [[1, 'Real gold. Real frankincense. The caretaker is worried.', 'c-5 m+7']]]]],
  ['mummy', 18, 999, 'An archaeologist has opened your front door with a crowbar.', [['Shout', [[1, 'He fainted into the good urn.', 'm+8 c-6']]], ['Offer refreshments', [[1, 'The beer was three thousand years old. He said it was “complex”.', 'friend m+10 c-3']]], ['Lie down and play dead', [[1, 'You are very good at it. You are on loan to Vienna.', 'moved c+8 $+500']]]], { from: 1800 }],
  ['mummy', 18, 999, 'Moths.', [['Fight them', [[1, 'You won, but at what cost? About four yards.', 's-7 m+5']]], ['Cedar and lavender', [[1, 'You smell like a very expensive drawer.', 's+7 l+3 $-80']]], ['Negotiate', [[1, 'They get the left sleeve. It is in writing.', 's-3 w+3 friend']]]]],
  ['mummy', 18, 999, 'A cousin claims that he is the rightful heir, and has drawn a family tree to prove it.', [['Draw a better one', [[1, 'Yours goes back to a crocodile.', 'w+3 m+9']]], ['Let him have the title', [[1, 'It came with the debts. He has gone quiet.', '$+4000 k-1 m+7']]], ['Settle it by board game', [[1, 'Forty nights of senet. You won on the last throw.', 'm+13 w+2'], [1, 'He has the title. You have the good chair.', 'm-3']]]]],
  ['mummy', 30, 999, 'You can read an inscription that has puzzled scholars for a century. It is a shopping list.', [['Tell them', [[1, '“Onions,” you said. A professor sat down heavily.', 'm+10 c-6 w+2']]], ['Make something up', [[1, 'There is a new religion now. It is mostly about kindness. And onions.', 'm+11 k+4']]], ['Add to it', [[1, 'You were out of candles.', 'm+8']]]]],
  ['mummy', 120, 999, 'The museum wants to send you home, with a band, and an apology.', [['Go home', [[1, 'The sand was warm. Somebody had kept your place.', 'moved m+20 h+10 s+12']]], ['Ask for the others too', [[1, 'It took years. Four hundred of you went, first class.', 'k+20 m+15']]]], { from: 1950 }]
);

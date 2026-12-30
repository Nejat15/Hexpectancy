// Trolls, skeletons, djinn and yetis. Same layout as in data.js, with their clans and their views on the law
Object.assign(SP, {
  troll: { n: 'Troll', stat: 'Grit', drain: 7, span: 420, bg: '#6f4a63', pale: '#f6ebf2', ink: '#29121f', a: '#d3ec8c',
    blurb: 'Enormous, literal and very attached to a bridge. Daylight does not agree with you.',
    born: ['You were born under a bridge, during a cart. Your first word was “toll”.', 'You were dug up on a Thursday, washed, and found to be a boy, a girl or a boulder. Your parents were thrilled with all three.'],
    adult: 'You are full-grown. You have been given a club, a bridge and a small book of riddles.',
    zero: ['You crumbled. Two masons and a cousin put you back together, with one piece left over.', 'h-20 l-4 special:40'],
    ails: ['moss in the ears', 'a touch of sunlight', 'gravel', 'goats'], homes: ['Under a footbridge', 'Under a proper bridge', 'Toll house', '{Suspension bridge|Bridge with towers}'], pet: 'goat, after a long talk', skip: 'Be a hill for a decade' },
  skeleton: { n: 'Skeleton', stat: 'Marrow', drain: 6, span: 700, bg: '#33323d', pale: '#efeef4', ink: '#17161d', a: '#ffe3a3',
    blurb: 'All bones, no secrets. Light on your feet, and easily borrowed by dogs.',
    born: ['You were assembled on a kitchen table by two people who loved you, and a diagram.', 'You climbed out of a cupboard, fully formed and very small. The family said “at last”.'],
    adult: 'Your last bone has come in. It is a spare. Nobody can say what it is for.',
    zero: ['You fell apart in the hall. It took your friends a fortnight, and one of your arms is on backwards.', 'h-18 c-10 special:40'],
    ails: ['a loose knee', 'dog', 'woodworm (unfair)', 'a rattle nobody can place'], homes: ['Anatomy cupboard', 'Draughty crypt', 'Ossuary', 'Cathedral made of bones'], pet: 'dog you do not entirely trust', skip: 'Lie in a drawer for a decade' },
  djinn: { n: 'Djinn', stat: 'Smoke', drain: 7, span: 950, bg: '#04705f', pale: '#e3f5f0', ink: '#03291f', a: '#ffd27a',
    blurb: 'Vast, ancient and kept in something small. Three wishes, and you choose how to hear them.',
    born: ['You were poured out of a teapot, and the room was suddenly full.', 'You were born in a desert, in a jug, in a very bad mood.'],
    adult: 'You have been assigned a lamp. It has one window, and it does not open.',
    zero: ['You thinned out until you were only a smell of oranges. A cousin fanned you back.', 'h-14 m-14 special:40'],
    ails: ['a draught', 'cork burn', 'tarnish', 'being taken literally'], homes: ['Chipped oil lamp', 'Brass lamp', 'Silver lamp with a balcony', 'Palace inside a thimble'], pet: 'magpie who likes the lamp', skip: 'Go back in the lamp for a decade' },
  yeti: { n: 'Yeti', stat: 'Frost', drain: 8, span: 240, bg: '#3a6a8c', pale: '#e8f3fa', ink: '#0b2536', a: '#ffcbb8',
    blurb: 'Huge, shy and badly photographed. You only want some peace, and the good snow.',
    born: ['You were born in a blizzard. It was some time before anybody noticed.', 'You were found in a snowdrift, which turned out to be your mother.'],
    adult: 'Your winter coat has come in. It has four pockets, and you do not know how.',
    zero: ['You melted a bit. You spent a month in a bucket in the shade, being talked to kindly.', 'h-22 m-8 special:35'],
    ails: ['knots', 'a slow thaw', 'snow blindness', 'a skier'], homes: ['Snow hole', 'Ice cave', 'Mountain hut', 'The whole north face'], pet: 'snow hare', skip: 'Hibernate for a decade' }
});
Object.assign(NAMES.last, { troll: 'Boulderby Underbridge Mossback Cragg-Hewitt Tollworthy', skeleton: 'Ribson Marrowby Femurton Clatterley Bonham', djinn: 'Al-Sirocco Emberwish Lampwright Zephyrine Mirage', yeti: 'Snowdon-Ffoulkes Driftwood Glacier Whitlock Avalanche-Jones' });
Object.assign(POW, {
  troll: [
    ['Sit under the bridge', 'Restores grit', 5, [[1, 'You sat. Water went by. It was all very satisfactory.', 's+24 m+2']]],
    ['Charge a toll', 'Money, or a goat', 10, [[4, 'They paid. One of them said “thank you”.', '$+450 s+3 me-1'], [1, 'It was three goats, of increasing size. You know how that one ends.', 'h-9 m-3']]],
    ['Eat a boulder', 'Health', 8, [[3, 'It wanted salt.', 'h+13 s+4'], [1, 'It was somebody’s uncle. He has been very nice about it.', 'h+6 k-4']]],
    ['Pass as a hill', 'Protects your cover', 13, [[4, 'A family had a picnic on you. They left the good end of the pie.', 'c+21 m+4'], [1, 'You were marked for quarrying.', 'c-6 h-5']]],
    ['Ask travellers a riddle', 'You mostly want the answer', 15, [[3, 'Nobody got it. Nor have you, yet.', 'w+3 m+9 s+4'], [1, 'A small girl got it at once. You let her ride on your shoulders.', 'k+8 m+10 c-5']]]
  ],
  skeleton: [
    ['Drink some milk', 'Restores marrow. It goes everywhere', 5, [[1, 'You stood in a bath to do it. It helped.', 's+24 h+3']]],
    ['Play your ribs', 'You are the instrument', 9, [[4, 'Three octaves and a novelty finish.', 'm+13 l+2 s-3'], [1, 'You are in the wrong key. You are missing the right key.', 'm-4']]],
    ['Wear a big coat and a hat', 'Protects your cover', 13, [[4, 'Somebody told you that you should eat more.', 'c+21 s-4'], [1, 'It was windy.', 'c-14 m+3']]],
    ['Rearrange yourself', 'Looks, probably', 14, [[3, 'You are two inches taller, and better at jars.', 'l+8 m+5'], [1, 'You have two left hands, and one of them is a foot.', 'l-5 h-4']]],
    ['Dance at midnight', 'All of you must be there', 16, [[1, 'You clattered till dawn, and went home with most of your own bones.', 'm+14 f+7 s+5 c-5']]]
  ],
  djinn: [
    ['Rest in the lamp', 'Restores smoke', 5, [[1, 'It is roomier than it looks, and smells of old dinners.', 's+24 m-1']]],
    ['Grant a wish', 'The trick is in the wording', 14, [[3, 'He wished to be rich. He is called Rich now. He has taken it very well.', 's+6 m+10 k-4 $+500'], [2, 'She wished for her sister to be well. You did it exactly as she meant it.', 'k+13 m+9 s-6'], [1, 'He wished for you to be polite. It lasted a month.', 'm-7 k+3']]],
    ['Become the weather', 'Large, grey and hard to describe', 13, [[4, 'You rained on a wedding, gently, and only for the photograph.', 'm+12 s-4'], [1, 'You were forecast.', 'c-12 m+4']]],
    ['Appear to be a person', 'Protects your cover', 15, [[4, 'Two legs, one hat, no smoke. Nobody looked twice.', 'c+20 s-7'], [1, 'You got the number of elbows wrong.', 'c-11 s-5']]],
    ['Wish something for yourself', 'It isn’t allowed. It isn’t exactly forbidden', 20, [[2, 'You asked for money. It came in very small coins.', '$+3500 k-2'], [2, 'You asked for company, and there was a knock.', 'friend m+8'], [1, 'You asked to know why. You have been lying down since.', 'w+6 m-10']]]
  ],
  yeti: [
    ['Roll in fresh snow', 'Restores frost', 5, [[1, 'Both sides, twice, and once more for luck.', 's+25 m+4']]],
    ['Leave a footprint', 'They do love a footprint', 9, [[3, 'Four expeditions, two books and a biscuit named after you.', 'm+12 c-7 $+200'], [1, 'You left it in wet cement. It has a fence round it.', 'c-15 m+6']]],
    ['Stand still in a blizzard', 'Protects your cover', 12, [[4, 'A man hung his skis on you.', 'c+21 s+3'], [1, 'It stopped snowing.', 'c-12']]],
    ['Dig someone out', 'You always do', 13, [[4, 'He woke up in the village with a blanket round him, and hair on it that nobody could name.', 'k+12 m+8 c-4'], [1, 'He screamed so loudly that you had to dig out both of you.', 'k+7 h-7 c-7']]],
    ['Start a snowball fight', 'With whoever is there', 8, [[1, 'You held back. The snowballs were still the size of sheep.', 'm+14 f+6 c-4']]]
  ]
});
JOBS.push(
  ['t1', ['Footbridge assistant', 'Bridge keeper', 'Riddler in residence', 'Bridge troll to the crown'], 26000, 1, { s: 40 }, 'troll'], ['t2', ['Rock mover', 'Foundation stone', 'Load-bearing colleague', 'The reason it stands up'], 39000, 0, { h: 50 }, 'troll'],
  ['sk1', ['Classroom skeleton', 'Hospital skeleton', 'Museum skeleton', 'The famous one'], 25000, 1, {}, 'skeleton'], ['sk2', ['Rattler', 'Xylophone', 'Soloist', 'Danse Macabre, in person'], 37000, 3, { l: 45 }, 'skeleton'],
  ['dj1', ['Wish clerk', 'Granter, second class', 'Granter, first class', 'Marid of the great lamp'], 40000, 2, { s: 45 }, 'djinn'], ['dj2', ['Draught', 'Desert wind', 'Named storm', 'Climate'], 45000, 2, { w: 50 }, 'djinn'],
  ['y1', ['Footprint artist', 'Sighting', 'Confirmed sighting', 'The legend himself, herself or itself'], 30000, 5, {}, 'yeti'], ['y2', ['Snow shoveller', 'Mountain rescuer', 'Head of mountain rescue', 'Spirit of the pass'], 33000, 2, { h: 50 }, 'yeti']
);
Object.assign(CLAN, { troll: ['the Toll and Stone', 'Head of the Bridge'], skeleton: ['the Rattling Order', 'Grand Old Bones'], djinn: ['the Court of Smoke', 'Keeper of the First Lamp'], yeti: ['the White Quiet', 'High Drift'] });

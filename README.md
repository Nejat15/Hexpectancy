# Hexpectancy

A life sim where you are born, grow up and make poor decisions. You're also a monster, and nobody must find out.

Be a vampire, werewolf, witch, ghost, faerie, merfolk, demon, dragon, zombie, gargoyle, siren, mummy, troll, skeleton, djinn or yeti, or half of two, or plain human, and live one year at a time. It's Earth, in an ordinary country, and nobody there knows that your kind exist. Go to school, find work, make friends, fall in love, commit the odd crime, and don't get found out.

- **Being born.** Creature, gender, name, country, city, year and looks are all rolled for you, and you can change any of them. There are 63 countries and about 550 cities, with local names and money.
- **Staying hidden.** A slip leaves a loose end: a video, a witness, claw marks on a car. Enough of them, and somebody starts asking questions. Tidy up, put them off, live carefully, buy new papers when your age stops adding up, or fake your own death.
- **Your own stat.** Every creature has one that drains each year: Blood for vampires, Fire for dragons, Freshness for zombies. Top it up with that creature's powers. Half-and-halfs have two. Powers get better with use, and every creature has three more to discover.
- **Cover.** This is how well you pass as human. When it runs low, a hunter may come.
- **Close calls.** A handful of times in a life, something could really end you. Each way out leans on a stat, and shows how risky it is.
- **The centuries.** Most lives start between 1950 and now. You can also choose to be born as early as 1400, and live through what follows. Jobs, events and hunters change with the times.
- **Lifespans.** A werewolf gets about 84 years, a mummy about 1,000.
- **Families.** Have children and you can carry on as one of them when you die. Heirlooms, grudges and reputations are passed down, and the whole family is kept in a tree.
- **Living towns.** Cities of seven kinds, drawn as maps you can walk around. Neighbours remember you, and the place changes with the centuries. You can end up mayor, or the reason nobody goes out after dark.
- **The Night Council.** Sixteen clans, one table. Vote on the law, make allies, and take the High Seat.
- **The Under-Gaol.** Get caught and you serve your time: a cellmate, a warder, a name to make, and five ways out.
- **What comes next.** After a life ends you can carry on in one of three departments, find the people you lost, look in on the family, and come back as your child, a ghost or somebody new.
- **Magic and beasts.** Discover 24 recipes, and raise, train and breed 20 kinds of beast.
- **Changing sides.** A creature can become human, and a human can become a creature.
- **Today's life.** The same creature, year and goal for everybody, once a day, with a result to share.
- **This week's list.** Four things to do each week, counted across all of your lives, for one of twelve things to wear for good.
- **Family life.** A matchmaker, weddings, mothers-in-law, adoption, best friends, old flames and funerals. Raise children, teach them what you know, and spoil the grandchildren.
- **Expeditions.** Go deeper or go home. Twelve places and 36 relics, and the relics you find are kept for good.
- **Businesses.** Open a bar, a theatre or a bank, build it up to five stars, and pass it on.
- **A company and a restaurant.** Invent things, set prices, face strikes and sell shares. Or learn 17 recipes, survive critics and inspectors, win three stars, and open a back room for your own kind.
- **Your work.** Write books, record albums, make films and games, audition for parts, and win awards.
- **Missions.** The army, spies, space and organised crime all send you out, and the Night Council has errands.
- **Politics.** Join a party, stand for election, pass laws, and rise from local councillor to leader of the country.
- **Outdoors and a museum.** Fish, camp and climb, fill a notebook with what you find, and put things on show.
- **The garage and the Pit.** Tune a ride for the Midnight League, or learn twelve moves and climb the ladder under the car park.
- **Clans and rivals.** Rise through a clan until you run it. Fall out with a rival for life, or make it up.
- **School and work.** Subjects, exams, cliques, a head teacher, eight degrees, interviews, bosses, part-time jobs and a pension.
- **Callings.** Twelve lives that aren't quite jobs, from acting and football to the space agency and organised crime. They lead to fame, and followers on the Grapevine.
- **Mind and body.** Lessons in nine skills, a library, a garden, habits, healers, the salon, holidays and nights out.
- **Money and things.** A bank, loans, the Exchange of Omens, card tables, a will, mortgages, houses to let, rides, boats, jewels and a goblin auction.
- **Crime and the law.** Twelve ways to go wrong, a Tribunal to face, and lawsuits of your own to bring.
- **The dark side.** For grown-up characters only: silly murders that cost you your sleep and bring an inspector to the door, flings where the door always closes, and a night trade in made-up things like moon dust. Nobody under 18 can be part of any of it, and the tests check that.
- **The crown.** Every kind has a hidden court. Be born to it, marry it or take it, and try to keep it.
- **Empires.** Run a menagerie, or start a following on a box in the market.
- **Fate.** Move to another country, shape your own birth, or turn back the clock.
- **Challenges.** Forty-seven goals, from never leaving town to living from 1400 to 2030.
- **Mini-games.** Fight, sneak, crack a safe, cross a bog, repeat a spell, play a hand, land a fish, drive a race or fight in the Pit yourself, or leave it to luck.

The first life opens up one thing at a time, so nobody has to learn it all at once.

Works with touch, mouse or keyboard (`Space` ages you up), on phones and computers.

## Play

**https://nejat15.github.io/Hexpectancy/**

It's hosted on GitHub Pages straight from the `main` branch, with no server behind it. Your save stays in the browser you play in.

### Install it and play offline

Press Download on the title page. On phones and computers the game installs like an app, starts without internet, and picks up every new version by itself the next time it's online. On an iPhone or iPad, use Share, then Add to Home Screen, in Safari.

The same page gives you your save as a code, to carry it from one copy of the game to another.

## Work on it

You need [Node.js](https://nodejs.org). There is nothing to install.

```
npm run build    # run this before you commit, or installed copies won't see the change
npm test         # plays thousands of whole lives, wins every challenge, opens old saves, and checks the build
npm start        # optional, tries your changes at http://localhost:8000
```

| Where | What |
|---|---|
| `data.js` | The writing and numbers: creatures, events, powers, jobs, homes, items, names |
| `eras.js` | The centuries: headlines, hunters, and the events and jobs that belong to one age |
| `countries.js` | Countries, cities, names and money, one country to a line |
| `more.js` | Zombies, gargoyles, sirens and mummies, laid out as in `data.js` |
| `saga.js` | Clans, rivals, families, heirlooms and challenges |
| `ventures.js` | Expeditions, relics, businesses and family life |
| `kin.js` | Trolls, skeletons, djinn and yetis |
| `human.js` | Being human, and changing sides |
| `town.js`, `council.js` | Towns, neighbours, the mayor's chair, the Night Council |
| `craft.js` | Ingredients, recipes and beasts |
| `daily.js` | Today's life |
| `trove.js` | More places, recipes, beasts, businesses, jobs, laws and challenges |
| `events.js`, `events2.js`, `events3.js` | The big packs of events, one to a line |
| `peril.js`, `gaol.js`, `after.js` | Close calls, prison, and what comes after a life |
| `frame.js` | What every bigger system hangs on: menus as data, skills, and questions that wait for an answer |
| `school.js`, `work.js`, `law.js` | School and university, jobs, crime and lawsuits |
| `callings.js` | Callings, fame and the Grapevine |
| `body.js`, `things.js`, `money.js` | Mind and body, things and houses, the bank and the tables |
| `social.js`, `crown.js` | People, and thrones |
| `empire.js`, `fate.js` | The menagerie, a following, moving abroad and the clock |
| `grow.js` | Naming children, coming of age, days out, street work and life in numbers |
| `outdoors.js`, `works.js` | The outdoors and a museum, and things you make |
| `missions.js`, `politics.js` | Missions, and running for office |
| `company.js`, `circuit.js` | A company and a restaurant, and the garage, the league and the Pit |
| `mastery.js`, `weekly.js` | Powers that grow, and the week's list |
| `dark.js` | The dark side |
| `hidden.js` | Staying hidden: loose ends, people who ask, papers. `S.hd.w` is how much proof a family has let out into the world. It's shown but has no effect yet |
| `first.js` | What opens when in a player's first life |
| `engine.js` | The rules, without any drawing |
| `art.js` | The portraits and scenes, drawn as SVG |
| `places.js` | Pictures of expeditions, relics, towns and beasts |
| `sound.js` | A tune for each creature, written as notes and played by small synths |
| `games.js` | The mini-games |
| `ui.js` | Screens, saving, installing and save codes |
| `tools/sw.src.js` | Keeps the game on the device for playing offline, and swaps in new versions |
| `test/names.js` | Checks that no two files use the same name |
| `test/lives.js` | Simulated lives, for checking events and balance |
| `test/challenges.js` | Wins every challenge, to show that it can be done |
| `test/old-saves.json` | Saves from earlier versions, which must always open |

`sw.js` and the version numbers in `index.html` are written by the build, so don't change them by hand.

### Adding an event

The quickest way is a new line in `events3.js`; the layout is explained at the top of `events.js`. Older events are in the list called `EV` in `data.js`, where each one has a creature (or `'*'` for everyone), the youngest and oldest age it can happen, the text, and the choices. Every choice has one or more outcomes: how likely it is, what happens, and what it changes. The short codes for changes are explained at the top of the file.

A choice can also come back years later: give its outcome a mark such as `flag:glow`, then end the later event with `{ if: 'glow' }`.

To keep an event to certain years, end it with `{ from: 1900, to: 1950 }`. `{ kid: [3, 9] }` needs a child of that age, and `{love}`, `{child}`, `{friend}` and `{rival}` stand for the people in this life. In any text, `{bus|cart}` gives the first word from 1900 on and the second before that.

### Adding a system

Make a file with a `mod({ k, init, ok, year, heir })`: where it lives in the save, a fresh one, a check that a saved one is sound, what happens each year, and what an heir gets. Its menus go in `SC` as lists of lines, so the page can draw them and the tests can press every button in them.

## Made with

The fonts Grenze Gotisch and Alegreya Sans (SIL Open Font License). Their licences are in `licenses/`.

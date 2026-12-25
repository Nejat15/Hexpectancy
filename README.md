# Hexpectancy

A life sim where you are born, grow up and make poor decisions. You just happen to be a monster while you do it.

Be a vampire, werewolf, witch, ghost, faerie, merfolk, demon or dragon, and live one year at a time. Go to school, find work, make friends, fall in love, commit the odd crime, and try to pass as human.

- **Your own stat.** Every creature has one that drains each year: Blood, Control, Magic, Tether, Glamour, Tide, Infamy or Fire. Top it up with that creature's powers.
- **Cover.** This is how well you pass as human. If it runs out, a hunter comes.
- **Lifespans.** A werewolf gets about 84 years, a dragon about 800.
- **Heirs.** Have children and you can carry on as one of them when you die.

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
npm test         # plays 4,000 whole lives and checks that the build is up to date
npm start        # optional, tries your changes at http://localhost:8000
```

| Where | What |
|---|---|
| `data.js` | All the writing and numbers: creatures, events, powers, jobs, homes, items, names |
| `engine.js` | The rules, without any drawing |
| `art.js` | The portraits and scenes, drawn as SVG |
| `ui.js` | Screens, saving, installing and save codes |
| `tools/sw.src.js` | Keeps the game on the device for playing offline, and swaps in new versions |
| `test/lives.js` | Simulated lives, for checking events and balance |

`sw.js` and the version numbers in `index.html` are written by the build, so don't change them by hand.

### Adding an event

Events are the list called `EV` in `data.js`. Each one has a creature (or `'*'` for everyone), the youngest and oldest age it can happen, the text, and the choices. Every choice has one or more outcomes: how likely it is, what happens, and what it changes. The short codes for changes are explained at the top of the file.

A choice can also come back years later: give its outcome a mark such as `flag:glow`, then end the later event with `{ if: 'glow' }`.

## Made with

The fonts Grenze Gotisch and Alegreya Sans (SIL Open Font License). Their licences are in `licenses/`.

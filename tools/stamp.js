// Run after every change: npm run build
// Gives every file a version in its address (ui.js?v=1a2b3c4d), so a browser never mixes a new page with old files it still remembers.
// Then writes sw.js, which keeps exactly these files on the device for playing offline. With --check it only says whether that was done.
const fs = require('fs'), crypto = require('crypto'), root = __dirname + '/../', hash = b => crypto.createHash('sha256').update(b).digest('hex').slice(0, 8);
const read = f => fs.readFileSync(root + f, 'utf8'), before = read('index.html'), files = [];
let html = before;
for (const f of ['data.js', 'eras.js', 'countries.js', 'more.js', 'saga.js', 'ventures.js', 'kin.js', 'human.js', 'town.js', 'council.js', 'craft.js', 'daily.js', 'trove.js', 'events.js', 'events2.js', 'peril.js', 'gaol.js', 'after.js', 'frame.js', 'school.js', 'work.js', 'law.js', 'callings.js', 'body.js', 'things.js', 'money.js', 'social.js', 'crown.js', 'empire.js', 'fate.js', 'hidden.js', 'grow.js', 'outdoors.js', 'works.js', 'missions.js', 'politics.js', 'company.js', 'circuit.js', 'mastery.js', 'weekly.js', 'dark.js', 'events3.js', 'engine.js', 'first.js', 'art.js', 'places.js', 'sound.js', 'games.js', 'ui.js', 'icon.png', 'manifest.webmanifest']) {
  const v = hash(fs.readFileSync(root + f)), old = new RegExp('"' + f.replace('.', '\\.') + '(\\?v=\\w+)?"', 'g');
  if (!old.test(html)) throw new Error(f + ' is not used in index.html');
  html = html.replace(old, `"${f}?v=${v}"`); files.push(`${f}?v=${v}`);
}
files.push(...fs.readdirSync(root + 'fonts').sort().map(f => 'fonts/' + f), 'icon512.png', 'icon-mask.png');
const src = read('tools/sw.src.js'), tag = /(<meta name="version" content=")\w*(">)/;
if (!tag.test(html)) throw new Error('index.html has no version tag');
const v = hash(html.replace(tag, '$1$2') + src + files.slice(51).map(f => hash(fs.readFileSync(root + f))));
html = html.replace(tag, `$1${v}$2`);
const sw = src.replace('__V__', v).replace('__FILES__', JSON.stringify(files));
if (process.argv.includes('--check')) {
  if (html !== before || !fs.existsSync(root + 'sw.js') || read('sw.js') !== sw) { console.error('Not built. Run: npm run build'); process.exit(1); }
  console.log('build is up to date');
} else { fs.writeFileSync(root + 'index.html', html); fs.writeFileSync(root + 'sw.js', sw); console.log('version ' + v); }

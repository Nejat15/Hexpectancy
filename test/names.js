// Every script shares one page, so two files can't both declare the same top-level name. The other tests don't load the sound, art or screens, so check it here
const fs = require('fs'), path = require('path'), vm = require('vm'), R = path.join(__dirname, '..');
const files = [...fs.readFileSync(path.join(R, 'index.html'), 'utf8').matchAll(/<script src="([\w.]+\.js)/g)].map(m => m[1]);
if (files.length < 40) throw new Error('only found ' + files.length + ' scripts in index.html');
// parsing them all as one script reports any clash, without running anything
let line = 0; const starts = [], all = files.map(f => { const s = fs.readFileSync(path.join(R, f), 'utf8'); starts.push([f, line]); line += s.split('\n').length; return s; }).join('\n');
try { new vm.Script(all, { filename: 'all' }); } catch (e) { const n = +(/all:(\d+)/.exec(e.stack) || [])[1], at = starts.filter(x => x[1] < n).pop(); console.log('CLASH in ' + at[0] + ':', e.message); process.exit(1); }
console.log(files.length + ' scripts, no clashing names');

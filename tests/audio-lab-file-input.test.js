const assert=require('node:assert/strict');
const fs=require('node:fs');
const html=fs.readFileSync('experiments/audio-lab/index.html','utf8');
// Mixer redesign: file import is now the monoidMix JSON, read explicitly.
assert.match(html,/reader\.readAsText\(file\)/);
assert.match(html,/\$\('mix-status'\)\.textContent='Reading '\+file\.name/);
assert.match(html,/file\.size>20000000/);
assert.match(html,/applyImported\(String\(reader\.result/);
console.log('Audio Lab explicit file import regression passed');

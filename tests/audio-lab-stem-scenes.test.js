const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const folder = path.join(__dirname, '../experiments/audio-lab');
const script = fs.readFileSync(path.join(folder, 'stem-scenes.js'), 'utf8');
const page = fs.readFileSync(path.join(folder, 'stem-mixer.html'), 'utf8');
const landing = fs.readFileSync(path.join(folder, 'index.html'), 'utf8');
assert.match(script, /export const STEMS/);
assert.match(script, /export const SCENES/);
assert.match(script, /export function identifyStem/);
assert.match(script, /export function sceneForTopology/);
assert.match(page, /stem-player\.js/);
assert.match(page, /stem-scenes\.js/);
assert.match(page, /stems-file/);
assert.match(page, /stems-folder/);
assert.match(page, /webkitdirectory/);
assert.match(page, /getSyncStatus/);
assert.match(page, /follow-topology/);
assert.match(landing, /stem-mixer\.html/);
const engine=fs.readFileSync(path.join(folder, 'stem-player.js'), 'utf8');
const pcm=fs.readFileSync(path.join(folder,'pcm-wav-stream.js'),'utf8');
assert.match(engine,/createBufferSource/);
assert.match(engine,/source\.start\(at\)/);
assert.match(engine,/function prepare\(\)/);
assert.match(engine,/lastLateSeconds/);
assert.match(engine,/function suspend\(\)/);
assert.match(engine,/function resume\(\)/);
assert.match(engine,/source\.start\(at,offset/);
assert.match(engine,/readPcmHeader/);
assert.match(pcm,/decodePcmSegment/);
assert.doesNotMatch(engine,/createMediaElementSource/);
assert.doesNotMatch(engine,/Math\.random/);
(async()=>{
 const {identifyStem}=await import(require('url').pathToFileURL(path.join(folder,'stem-scenes.js')).href);
 // Generic private stem names.
 assert.equal(identifyStem('Stem - A - Calm Poly.wav'),'A');
 assert.equal(identifyStem('Stem F Drum.wav'),'F');
 assert.equal(identifyStem('Stem_D.wav'),'D');
 // Legacy private filenames keep importing (internal compatibility only).
 assert.equal(identifyStem('Space Drift - D - Pads.wav'),'D');
 assert.equal(identifyStem('SpaceDrift_F.m4a'),'F');
 // Premixes and unrelated files are not stems.
 assert.equal(identifyStem('Stem - Creepy.wav'),null);
 assert.equal(identifyStem('Stem - No Drums.wav'),null);
 assert.equal(identifyStem('random.wav'),null);
 console.log('Audio Lab sample-locked stem mixer wiring regression passed');
})().catch(error=>{console.error(error);process.exitCode=1});

const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const ui=read('ui.js'),css=read('ui-theme.css');
// 1. START pill wins specificity over .chainNode (white-on-white root cause)
assert.match(css,/\.chainNode\.chainStart\{[^}]*background:var\(--ink/);
assert.match(ui,/START \+ CHAIN ·/);
// 2. No operationFlash chip over mod letters; flip is a true toggle, no 3s timer
assert.match(ui,/tileView\(pp\.tile\)\.modifiers\.length\)return null/);
assert.doesNotMatch(ui,/MOD_FACE_REVEAL_MS|modFaceRevealTimers/);
assert.match(ui,/modFaceRevealedTiles\.has\(tileId\)\)modFaceRevealedTiles\.delete/);
assert.match(ui,/async function animate\(p,trigger,sim[^)]*\)\{\s*clearModFaceReveals\(\);/);
// 3. KNOT QA preset: forced Market with KNOT on a double-loop machine
const E=require('../engine.js'),Game=require('../game.js'),QA=require('../qa-presets.js');
const game=Game.createGame(E,{seed:1});QA.applyPreset(game,E,'knotMarket');
const s=game.state();
assert.equal(s.shopOpen,true);assert.equal(s.shopType,'market');
assert.ok(s.shopOffers.includes('knot'),'KNOT offered');
assert.equal(s.marketModAccess.knot,true);
assert.ok(game.marketTargetCount('knot')>0,'double-loop machine gives KNOT targets: '+game.marketTargetCount('knot'));
console.log('fix-15-three ok');

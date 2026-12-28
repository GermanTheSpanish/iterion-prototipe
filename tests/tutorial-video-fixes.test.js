const assert=require('assert'),fs=require('fs');
const V=require('../presentation.js'),ui=fs.readFileSync('ui.js','utf8'),ux=fs.readFileSync('ux-pass.js','utf8'),css=fs.readFileSync('ui-theme.css','utf8'),tc=fs.readFileSync('tutorial-controller.js','utf8');
// sign trail: +1s early, proportionally shorter as chain accelerates
assert.equal(V.signalPipPlan({entryHalf:0,op:'add'},0).signHoldMs,1000);
assert.ok(V.signalPipPlan({entryHalf:0,op:'add'},12).signHoldMs<V.signalPipPlan({entryHalf:0,op:'add'},2).signHoldMs);
assert.ok(V.signalPipPlan({entryHalf:0,op:'add'},200).signHoldMs>=120);
assert.match(ui,/plan\.tileDurationMs\+plan\.signHoldMs/);
assert.match(css,/\.signalOpSign\{text-shadow:none;filter:none/);
// exits and truthful copy
assert.match(ux,/nextModifiersTutorial/);assert.match(ux,/systems-next-modifiers/);
assert.doesNotMatch(ux,/Place it anywhere/);assert.match(ux,/pips must match/);
assert.match(ui,/Pips must match: connect equal numbers/);
// machine modifiers: coloured lines present, action asked
assert.match(tc,/pieces\[0\]\.tile\.upgrade=1/);assert.match(ux,/coloured lines below are its levels/);
// transitions, rebound, hand, noise
assert.doesNotMatch(css,/\.coachEnter\{animation:coachEnter/);
assert.match(ui,/if\(c\)\{const angle=/);
assert.match(ux,/screen==='tutorial'\)return;\n    const game=currentGame/);
assert.match(css,/tutorialCoachTop \.app #hand\{width:100%;justify-content:center/);
assert.match(ui,/renderMachineModStatus\(view\.longChain\)/,'long chain indicator shows in tutorial as in normal game');
assert.match(ui,/hint\.textContent=tutorial\?'':view\.hint/);
assert.doesNotMatch(ui,/Opening tile \$\{/);
assert.match(ui,/CIRCUIT CLOSED · CHOOSE A TILE/);
// tile shop single action, concepts hidden
assert.match(ui,/tutorialShop/);assert.match(css,/\.tutorialShop \.shopInflation/);
// T-SPLIT enforced by candidate filter
assert.match(ui,/signal-fork/);assert.match(ui,/tutorial\.step===5&&GAME\.state\(\)\.turn>=6/);
console.log('tutorial-video-fixes ok');

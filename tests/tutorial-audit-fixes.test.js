const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const css=read('ui-theme.css'),ux=read('ux-pass.js'),ui=read('ui.js'),controller=read('tutorial-controller.js');
// One coach definition: no stacked fixed-height clipping rules survive.
assert.doesNotMatch(css,/boardCoachCard\{[^}]*max-height:128px/,'no 128px coach cap');
assert.doesNotMatch(css,/tutorialCoachTop #monoidBoardCoach\{height:(128|184)px/,'no fixed coach height');
assert.equal((css.match(/Tutorial coach: ONE definition/g)||[]).length,1,'single coach definition');
assert.match(css,/\.boardCoachLayer\.tutorial \.boardCoachCard\{[^}]*height:auto;max-height:none;overflow:visible/,'card wraps content');
// Hand centred in tutorial: actions column removed, not just hidden.
assert.match(css,/tutorialCoachTop \.app \.bottomBar\{grid-row:6;grid-template-columns:minmax\(0,1fr\)!important\}/);
assert.match(css,/tutorialCoachTop \.app \.railActions\{display:none!important\}/);
// Zero half is marked, not blank.
assert.doesNotMatch(ux,/tutorialZeroMark/,'no zero mark on blank halves');
// Coach waits for the cascade before advancing SYSTEMS phase.
assert.match(ux,/function syncSystemsPhase\(game\)\{[^}]*if\(s\.running\)return;/);
// Systems machine centred, not in the corner.
assert.match(controller,/specs=\[\['d1-2',8,8,0\],\['d2-3',12,8,1\],\['d3-4',12,12,2\]\]/);
// Tile Shop tutorial: RANDOM not rendered, ADAPTER keeps its '?'.
assert.match(ui,/tutorial\?\.step===5\?'':`<div class="shopTileOffer shopCompactOffer randomCompactOffer"/);
assert.match(ui,/adapterQuestion/);
// Inspector: no duplicated title, no internal jargon, no iOS text selection.
assert.doesNotMatch(ui,/removes its physical ID/);
assert.match(css,/\.inspector[^{]*\{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none\}/);
// No unexplained round toast inside tutorials.
assert.match(ui,/!coreEvent&&!window\.__monoidUx\?\.tutorialKind\)toast/);
console.log('tutorial audit fixes tests passed');

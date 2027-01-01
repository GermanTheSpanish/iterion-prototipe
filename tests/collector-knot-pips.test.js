const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const ui=read('ui.js'),theme=read('ui-theme.css'),index=read('index.html'),ux=read('ux-pass.js'),game=read('game.js');
const G=require('../mod-guidance.js');

// 1. Signal Tree root is the placed trigger tile with its own value.
assert.match(ui,/lastChain=\{events:sim\.events\|\|\[\],placedId:p\.id,trigger,finalOutput\}/);
assert.match(ui,/chainStart[\s\S]*tileLabel\(lastChain\.placedId\)[\s\S]*trigger tile · value/);
assert.doesNotMatch(ui,/tileLabel\(firstOp\.piece\)/);

// 2. Pips are circles and scale from each pip centre, cascade included.
assert.match(index,/\.pip,\.spip\{height:auto;transform-origin:center\}/);
assert.match(theme,/\.board \.pip\{\s*width:clamp\(1\.4px,calc\(var\(--board-unit\)\/var\(--board-cols,18\)\*\.23\),4\.6px\);\s*height:clamp\(1\.4px,calc\(var\(--board-unit\)\/var\(--board-cols,18\)\*\.23\),4\.6px\);/,'.27 pip diameter is one CSS calc for width and height: round from the first frame');
assert.doesNotMatch(ui,/--board-pip-size/,'no JS px pip size to go stale across rotation');
assert.match(theme,/\.piece \.cube\.signalPipPulse \.pip\{animation:signalPipDotPulse/);
assert.match(theme,/@keyframes signalPipDotPulse\{0%\{transform:translate\(-50%,-50%\) scale\(1\)\}/);
assert.doesNotMatch(theme,/\.piece \.cube\.signalPipPulse \.pips\{animation/);

// 3. Mod letters pulse in signal order; no +/x sign over a mod.
assert.match(ui,/signalModLetterPulse/);
assert.match(ui,/if\(modLetters\.length\)\{pulseSet\(exit\);pulseLetter\(exit\)\}else\{[^}]*signalOpSign/);
assert.match(theme,/\.tileModMark>span\.signalModLetterPulse\{animation:signalPipPulse/);
assert.match(theme,/\.dgTile \.dgPip,\.dgTile \.dgCode\{transform-box:fill-box;transform-origin:center/);

// 4. COLLECTOR is the only name on user surfaces.
for(const [name,src] of [['ui',ui],['ux',ux],['game',game]])assert.doesNotMatch(src,/LONG CHAIN|Long Chain/,name);
assert.match(ux,/COLLECTOR PAYS EVERY LINE/);
assert.match(ux,/COLLECTOR is active on a long route/);

// 5. KNOT diagram: full mod tile shared by two legal loops.
const knot=G.diagramHtml('knot',true);
assert.match(knot,/data-diagram="knot"/);
assert.equal((knot.match(/dgTile/g)||[]).length,7,'mod plus three tiles per loop');
assert.match(knot,/>K<\/text>/);assert.match(knot,/>N<\/text>/);
assert.doesNotMatch(knot,/dgGhost|dgPulse/);
// Layout legality (two loops, matching pips, no parallel glue) is verified
// against the engine in tests/diagrams-legal.test.js.
console.log('collector-knot-pips ok');

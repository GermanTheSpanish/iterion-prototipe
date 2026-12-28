const assert=require('assert'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const ux=read('ux-pass.js'),ui=read('ui.js'),help=read('help.js'),css=read('ui-theme.css'),tc=read('tutorial-controller.js');

// 1. Shake is the only rotation path taught; no double-tap anywhere.
for(const [name,src] of [['ux-pass',ux],['ui',ui],['help',help]])
  assert.doesNotMatch(src,/double-?tap/i,`${name} must not teach double-tap rotation`);
assert.doesNotMatch(ui,/ondblclick/,'no double-tap handler');
assert.match(ux,/shake left–right to rotate/,'tutorial teaches shake');
assert.match(help,/shake left-right while dragging to rotate it before placing/,'help teaches shake before placing');

// 2. OVERLOAD diagram tiles appear; never ghost-shaded.
assert.doesNotMatch(css,/@keyframes dgStage[23]\{[^}]*opacity:\.12/,'overload stages are not shaded ghosts');
assert.match(css,/@keyframes dgStage2\{0%,30%\{opacity:0\}38%,88%\{opacity:1\}/,'third neighbour appears for x3');
assert.match(css,/@keyframes dgStage3\{0%,58%\{opacity:0\}66%,88%\{opacity:1\}/,'fourth neighbour appears for x4');

// 3. CORNER machine is one chain with exactly two eligible corners.
assert.match(tc,/'market-corner':\{specs:\[\['d2-3',4,10,1\],\['d3-4',4,14,0\],\['d4-5',8,14,0\],\['d5-6',12,14,0\],\['d6-6',14,10,1\]\]/,'single U chain preloaded');
const E=require('../engine.js');
const specs=[['d2-3',2,3,4,10,1],['d3-4',3,4,4,14,0],['d4-5',4,5,8,14,0],['d5-6',5,6,12,14,0],['d6-6',6,6,14,10,1]];
const pieces=specs.map(([id,a,b,x,y,rr],i)=>{const p=E.pieceFrom({a,b},x,y,0,rr,i+1);p.tile.id=id;return p});
const corners=pieces.filter(p=>E.modGeometryFacts(p,pieces).corner).map(p=>p.tile.id);
assert.deepStrictEqual(corners,['d3-4','d5-6'],'exactly the two offered tiles are corners');
// one connected chain: every tile touches the next, no extra contacts
let contacts=0;
for(let i=0;i<pieces.length;i++)for(let j=i+1;j<pieces.length;j++){
  const c=E.contactBetweenPieces(pieces[i],pieces[j]);
  if(c.touch){contacts++;assert.ok(c.ok,`contact ${specs[i][0]}-${specs[j][0]} legal`);assert.strictEqual(j,i+1,'only chain neighbours touch')}
}
assert.strictEqual(contacts,4,'single chain of five');
assert.ok(E.validatePlacement({a:2,b:2},4,6,0,1,pieces).ok,'feeding placement is legal');

// 4. LONG CHAIN indicator renders in tutorial as in the normal game.
assert.match(ui,/renderMachineModStatus\(view\.longChain\)/,'collector indicator not hidden in tutorial');
assert.doesNotMatch(ui,/renderMachineModStatus\(tutorial\?/,'no tutorial suppression of long chain status');
assert.match(css,/tutorialCoachTop \.metaStrip #machineModStatus:not\(\[hidden\]\)\{visibility:visible/,'collector indicator visible in tutorial meta row');
assert.doesNotMatch(css,/tutorialCoachTop \.metaStrip #machineModStatus\{visibility:hidden/,'indicator not CSS-hidden in tutorial');

// 5. Blank halves stay blank: no zero mark.
assert.doesNotMatch(ux,/tutorialZeroMark/,'no zero mark in tutorial hand');
assert.doesNotMatch(css,/tutorialZeroMark/,'no zero mark styles');
assert.match(ux,/function tutorialDots\(n\)\{if\(!n\)return'';/,'zero half renders empty');

console.log('german notes .12 regression tests passed');

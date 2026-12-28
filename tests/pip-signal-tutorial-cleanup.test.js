const assert=require('assert'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const ui=read('ui.js'),ux=read('ux-pass.js'),theme=read('ui-theme.css'),MG=require('../mod-guidance.js'),V=require('../presentation.js');
// Signal by pips: entry set first, half duration, sign replaces non-lead number.
const plan=V.signalPipPlan({entryHalf:0,op:'add'},0);
assert.equal(plan.sign,'+');assert.equal(plan.exitHalf,1);assert.equal(plan.pipDurationMs*2,plan.tileDurationMs);
assert.match(ui,/signalOpSign/);assert.match(theme,/signalSignHalf \.pips\{visibility:hidden\}/);
assert.doesNotMatch(theme,/signalHalfLit|242,193,78/,'no amber half');
// Diagrams: same pip dynamic, OVERLOAD staged x2 -> x3 -> x4, full mod tile.
const ov=MG.diagramHtml('overload',true);
assert(!ov.includes('dgPulse')&&ov.includes('dgStage2')&&ov.includes('dgStage3'));
assert(ov.includes('×2')&&ov.includes('×3')&&ov.includes('×4'));
assert.equal((ov.match(/dgTile dgMod/g)||[]).length,1,'one full two-half mod tile');
assert.match(theme,/\.modDiagramScene\.compact svg\{height:88px/,'bigger diagrams');
// Tutorial HUD/board: tools hidden, fixed rows, no coach overlap animation.
assert.match(theme,/tutorialCoachTop \.app \.railActions/);assert.match(theme,/grid-template-rows:44px 0 28px 172px/);
assert.match(theme,/\.coachEnter\{animation:none/);
// POWER blue from the start in hand visual; game language, no magnitude.
assert.match(ux,/powerTile power\$\{power\}/);assert.doesNotMatch(ux,/magnitude/);
// Market step cannot dead-end: continue locked, only CORNER buyable, reopen action.
assert.match(ui,/BUY CORNER TO CONTINUE/);assert.match(ui,/tutorialMarket&&info\.id!=='corner'/);
assert.match(ux,/modifiers-reopen-market/);
// BUY price explicit; develop explained; labels suppressed in tutorial; no black hand.
assert.match(ui,/data-market-price/);assert.match(ui,/\$\{info\.price\}c/);
assert.match(ux,/gains a rank that amplifies/);
assert.match(ui,/label\.textContent=tutorial\?'':item\.label/);
assert.match(ui,/if\(tutorial\)\{handFx\[i\]='normal'/);
console.log('pip signal + tutorial cleanup ok');

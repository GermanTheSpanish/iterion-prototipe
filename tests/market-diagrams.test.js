const assert=require('assert'),fs=require('fs'),path=require('path');
const MG=require('../mod-guidance.js');
const root=path.join(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
// Every mod has an animated legal-layout diagram; no visible "star" language.
for(const g of MG.all()){
  const html=MG.diagramHtml(g.id,true);
  assert(html.includes('modDiagramScene'),g.id+' diagram scene');
  assert(html.includes('dgPip')&&!html.includes('dgPulse'),g.id+' pip-set animation, no yellow dot');
  assert(html.includes('dgTile'),g.id+' real domino proportions');
  assert(!/\bstars?\b/i.test(html+g.market+g.cardNote),g.id+' must not say star');
}
assert(MG.diagramHtml('corner',true).includes('translate(64.5 43.5) rotate(90)'),'corner layout turns 90 degrees, pip sets pulse in order');
assert(MG.diagramHtml('long-run',true).includes('dgLine'),'collector shows coloured lines');
assert(MG.diagramHtml('zero-port',true).includes('dgPortal'),'zero port teleports');
// Market card: name, diagram, one effect line, state, note, price. No example/verb redundancy.
const ui=read('ui.js');
assert(!ui.includes('marketOfferExample'),'card must not repeat an example');
assert(!ui.includes('marketOfferVerb'),'card must not repeat a verb');
assert(!ui.includes('classicMarketPyramid'),'no pyramid: three full cards, no scroll');
assert(ui.includes("guide?.market||mod.shortDescription"),'one effect line from guidance');
assert(ui.includes('marketOfferMeta'),'state + loss/prereq meta line');
// Tutorial fixes.
const ux=read('ux-pass.js');
assert(ux.includes('between stages — every 3 rounds'),'truthful Market cadence');
assert(ux.includes('market-corner'),'modifiers start in the Market');assert(ux.includes('Same placement:'),'before/after Score comparison');
assert(read('tutorial-controller.js').includes("s.shopOffers=['corner','mint','overload']"),'first tutorial Market offers easy mods, never BROKER');
assert(ux.includes('positionTutorialCoach(game)'),'coach placed away from machine');
assert(ui.includes("targetEl.textContent=tutorial?'—':view.target"),'neutral TARGET in tutorial');
assert(read('ui-extras.js').includes('NEXT · GAME MECHANICS'),'Basics leads to Game Mechanics');
// No visible star text in runtime surfaces.
for(const f of ['ui.js','ux-pass.js','mods.js','mod-guidance.js','help.js','index.html']){
  assert(!/\bstars?\b/i.test(read(f).replace(/starAssist|data-star-assist|starCoins/g,'')),f+' visible star text');
}
console.log('market-diagrams ok');

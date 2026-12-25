const assert=require('node:assert/strict');
const M=require('../mods.js'),G=require('../mod-guidance.js'),D=require('../data.js'),fs=require('fs');
const market=M.all().filter(m=>m.market),cons=M.all().filter(m=>m.kind==='consumable');
assert.equal(market.length,20);assert.equal(cons.length,3);
for(const m of [...market,...cons])assert.ok(m.shortDescription.length>20,m.id+' needs a plain-language card line');
for(const g of G.all()){assert.ok(g.verb&&g.example&&g.warning,g.id);assert.match(G.diagramHtml(g.id,true),/modDiagram/,g.id+' diagram')}
for(const id of ['corner','long-line','overload','bridge','bank','knot'])assert.match(M.get(id).rulesDescription,/Counting ×N/,id+' explains magnitude');
assert.equal(M.get('pair').retired,true,'PAIR retired from offers');
assert.match(fs.readFileSync('game.js','utf8'),/!m\.retired&&modAvailable/,'offers exclude retired mods');
assert.equal(D.MARKET_DOUBLE_DOUBLE_COST,5);
const cat=fs.readFileSync('MOD_CATALOGUE.md','utf8');
assert.match(cat,/20 Market Mods \+ 3 consumables/);assert.doesNotMatch(cat,/\| TERMINAL \| Implemented/);
const ui=fs.readFileSync('ui.js','utf8');
for(const cls of ['marketOfferEffect','marketOfferExample','marketOfferDiagram','marketOfferState','marketOfferWarning','marketOfferVerb'])assert.ok(ui.includes(cls),cls+' on Market card');
assert.match(ui,/MARKETS EVERY 3 ROUNDS/);
console.log('Mods revision regressions passed');

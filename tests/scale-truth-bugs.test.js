const assert=require('node:assert/strict');
const V=require('../presentation.js'),E=require('../engine.js'),G=require('../mod-guidance.js'),C=require('../circuits.js');
// Compact format never grows past 6 glyphs, even at Endless extremes.
for(const n of [37338000000,99999000000,3.8e37,9.99e48,1e100,Number.MAX_VALUE,-37338000000]){
  const text=V.compact(n);assert.ok(text.length<=7,n+' -> '+text+' must fit the Score card');
}
assert.equal(V.compact(37338000000),'37.3B');
assert.equal(V.scoreDisplay(37338000000*31300000000000,31300000000000).score,'×37.3B');
// Shape-mod status agrees with engine geometry facts on a corner machine.
E.setBoardSize(30,40);
function piece(a,b,x,y,rr,id,tileId){const p=E.pieceFrom({a,b},x,y,0,rr,id);p.tile={id:tileId,a,b,upgrade:0,powerMultiplier:1};return p}
const pieces=[piece(2,3,6,8,0,1,'t'),piece(2,2,2,8,0,2,'w'),piece(3,3,8,4,1,3,'n')];
const state={pieces,circuitRanks:{},zeroPortTileIds:[],round:0,coins:0,marketCount:0};
const facts=E.modGeometryFacts(pieces[0],pieces);
assert.equal(G.status('corner',state,'t').state,facts.corner?'active':'inactive');
assert.equal(G.status('overload',state,'t').state,facts.connectionCount>1?'active':'ready');
assert.equal(G.status('long-line',state,'t').state,facts.straightLineLength>=3?'active':'inactive');
assert.equal(G.status('bridge',state,'t').state,facts.bridge?'active':'inactive');
// KNOT status counts the same cycles the engine gate uses.
const graph=C.adjacency(pieces,E.contactBetweenPieces);
const cycles=C.cycleSignaturesThrough(graph,'t',4).length;
assert.equal(G.status('knot',state,'t').state,cycles>=2?'active':'inactive');
console.log('Scale and truth bug regressions passed');

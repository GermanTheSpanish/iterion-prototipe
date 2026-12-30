const assert=require('node:assert/strict');
const E=require('../engine.js');
const C=require('../circuits.js');
const G=require('../mod-guidance.js');

// Every Market diagram is a legal machine state, verified against the engine:
// matching pips at every contact, no overlaps, no parallel long-side glue
// (except PAIR, where the parallel pair is the meaning), everything connected
// (except ZERO PORT's two portal ends and BROKER's ghost skipped offer).
// Diagram tiles are 26x13px; one engine cube is 13px = 2 engine units.
function toPieces(tiles,idPrefix){
  const raw=tiles.map(([a,b,cx,cy,rot,code,line,cls],i)=>{
    let ex,ey,rr;
    if(rot===90){ex=(cx-6.5)/6.5;ey=(cy-13)/6.5;rr=1}
    else if(rot===180){ex=cx/6.5;ey=(cy-6.5)/6.5;rr=2}
    else if(rot===270){ex=(cx-6.5)/6.5;ey=cy/6.5;rr=3}
    else{ex=(cx-13)/6.5;ey=(cy-6.5)/6.5;rr=0}
    return{a,b,ex,ey,rr,code,cls,i};
  });
  const fx=raw[0].ex-Math.round(raw[0].ex),fy=raw[0].ey-Math.round(raw[0].ey);
  return raw.map(t=>{
    const x=Math.round(t.ex-fx)+2,y=Math.round(t.ey-fy)+2;
    assert(Math.abs(t.ex-fx-x+2)<1e-9&&Math.abs(t.ey-fy-y+2)<1e-9,'tile off the half-cube grid');
    const piece=E.pieceFrom({a:t.a,b:t.b},x,y,0,t.rr,t.i+1);
    piece.tile={a:t.a,b:t.b,id:idPrefix+'-'+t.i};
    piece.diagramCode=t.code||null;piece.diagramCls=t.cls||'';
    return piece;
  });
}
function checkLegal(id,pieces,{components=1}={}){
  for(let i=0;i<pieces.length;i++)for(let j=i+1;j<pieces.length;j++){
    const r=E.contactBetweenPieces(pieces[i],pieces[j]);
    assert(!r.touch||r.ok,`${id}: tiles ${i}/${j} touch illegally (${r.reason||'mismatch'})`);
    const A=pieces[i].rect,B=pieces[j].rect;
    const overlap=Math.min(A.maxx,B.maxx)>Math.max(A.minx,B.minx)&&Math.min(A.maxy,B.maxy)>Math.max(A.miny,B.miny);
    assert(!overlap,`${id}: tiles ${i}/${j} overlap`);
    if(id!=='pair'&&r.touch&&pieces[i].axis===pieces[j].axis){
      const longTouch=pieces[i].axis==='H'
        ?(A.maxy===B.miny||B.maxy===A.miny)&&Math.min(A.maxx,B.maxx)-Math.max(A.minx,B.minx)>=4
        :(A.maxx===B.minx||B.maxx===A.minx)&&Math.min(A.maxy,B.maxy)-Math.max(A.miny,B.miny)>=4;
      assert(!longTouch,`${id}: tiles ${i}/${j} glued in parallel without meaning`);
    }
  }
  const graph=C.adjacency(pieces,E.contactBetweenPieces),seen=new Set();let comps=0;
  for(const p of pieces){
    if(seen.has(p.tile.id))continue;comps++;
    const queue=[p.tile.id];seen.add(p.tile.id);
    while(queue.length){const cur=queue.pop();for(const next of graph.get(cur)||[])if(!seen.has(next)){seen.add(next);queue.push(next)}}
  }
  assert.equal(comps,components,`${id}: expected ${components} connected component(s), got ${comps}`);
  return graph;
}

for(const [id,scene] of Object.entries(G.diagramScenes)){
  const tiles=scene.tiles.filter(t=>!(t[7]||'').includes('dgGhost'));
  if(scene.swing){
    // Both HINGE states are legal, connected, and the engine itself offers
    // the mirrored position as a hinge alternate of the starting state.
    const from=toPieces([...tiles,scene.swing.from],id+'-from');
    const to=toPieces([...tiles,scene.swing.to],id+'-to');
    checkLegal(id+' (state A)',from);
    checkLegal(id+' (state B)',to);
    const hingePiece=from[from.length-1];
    const alternates=E.hingeAlternates(hingePiece,from);
    const target=to[to.length-1];
    const cubeSet=piece=>piece.cubes.map(c=>c.x+','+c.y+','+c.v).sort().join('|');
    assert(alternates.some(alt=>cubeSet(E.pieceFrom(hingePiece.tile,alt.placement.x,alt.placement.y,0,alt.placement.rr,hingePiece.id))===cubeSet(target)),
      'hinge: mirrored diagram position must be an engine hinge alternate');
    continue;
  }
  const pieces=toPieces(tiles,id);
  const graph=checkLegal(id,pieces,{components:id==='zero-port'?2:1});
  if(id==='knot'){
    const knotPiece=pieces.find(p=>p.diagramCode==='KN');
    assert(knotPiece,'knot: full mod tile present');
    const cycles=C.cycleSignaturesThrough(graph,knotPiece.tile.id,4);
    assert(cycles.length>=2,`knot: mod tile must sit in 2+ distinct loops, got ${cycles.length}`);
  }
  if(id==='long-run')assert(pieces.length>=10,'collector: route must show 10+ unique tiles');
}
console.log('diagrams-legal ok');

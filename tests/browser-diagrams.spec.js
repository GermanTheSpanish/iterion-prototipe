const {test,expect}=require('@playwright/test');

// Rendered-geometry checks (bounding boxes / hit tests), not source regex:
// every diagram tile inside its SVG, no tile overlaps another, KNOT reads as
// two loops around the full mod tile, HINGE swings to the mirror position
// and stays there.
test('Market diagrams render legal geometry; KNOT loops and HINGE swing read correctly',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.addInitScript(()=>localStorage.setItem('iterion.entryBypass.v1','true'));
  await page.goto('http://127.0.0.1:4173/');
  await expect(page.locator('#board')).toBeVisible();
  const report=await page.evaluate(()=>{
    const host=document.createElement('div');
    host.style.cssText='position:fixed;inset:0;background:#f4f1e8;z-index:9999;overflow:auto;padding:12px';
    host.innerHTML=window.MonoidModGuidance.all().map(g=>
      '<section data-scene="'+g.id+'" style="width:170px;margin:0 auto 10px">'+
      window.MonoidModGuidance.diagramHtml(g.id,true)+'</section>').join('');
    document.body.appendChild(host);
    const out={};
    for(const section of host.querySelectorAll('[data-scene]')){
      const svg=section.querySelector('svg'),sr=svg.getBoundingClientRect();
      const tiles=[...section.querySelectorAll('.dgTile')].map(el=>{
        const r=el.getBoundingClientRect();
        return{left:r.left,top:r.top,right:r.right,bottom:r.bottom,w:r.width,h:r.height,
          mod:el.classList.contains('dgMod'),ghost:el.classList.contains('dgGhost')};
      });
      const overlaps=[];
      for(let i=0;i<tiles.length;i++)for(let j=i+1;j<tiles.length;j++){
        const a=tiles[i],b=tiles[j];
        const ox=Math.min(a.right,b.right)-Math.max(a.left,b.left);
        const oy=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);
        if(ox>1&&oy>1)overlaps.push([i,j,Math.round(ox),Math.round(oy)]);
      }
      out[section.dataset.scene]={
        tiles:tiles.length,overlaps,
        outside:tiles.filter(t=>t.left<sr.left-1||t.right>sr.right+1||t.top<sr.top-1||t.bottom>sr.bottom+1).length,
        modTiles:tiles.filter(t=>t.mod).length,
      };
    }
    // KNOT: the mod tile is horizontal and complete; the centres of the two
    // loop holes hit empty space, not a tile.
    const knot=host.querySelector('[data-scene="knot"]');
    knot.scrollIntoView();
    const knotTiles=[...knot.querySelectorAll('.dgTile')].map(el=>el.getBoundingClientRect());
    const mod=knot.querySelector('.dgMod').getBoundingClientRect();
    const holeHit=(x,y)=>{
      const el=document.elementFromPoint(x,y);
      return el?el.tagName+'.'+(el.getAttribute('class')||''):null;
    };
    out.knotGeometry={
      modW:mod.width,modH:mod.height,
      // Top loop hole: above the mod tile, between its left edge and centre.
      topHole:holeHit(mod.left+mod.width*0.25,mod.top-mod.height*0.9),
      // Bottom loop hole: below the mod tile, right of centre.
      bottomHole:holeHit(mod.left+mod.width*0.75,mod.bottom+mod.height*0.9),
      tileCount:knotTiles.length,
    };
    return out;
  });
  for(const [id,scene] of Object.entries(report)){
    if(id==='knotGeometry')continue;
    expect(scene.tiles,id+' tiles rendered').toBeGreaterThan(1);
    expect(scene.overlaps,id+' tile overlaps').toEqual([]);
    expect(scene.outside,id+' tiles outside svg').toBe(0);
  }
  expect(report.knotGeometry.tileCount).toBe(7);
  expect(report.knotGeometry.modW).toBeGreaterThan(report.knotGeometry.modH*1.8);
  expect(report.knotGeometry.topHole).not.toContain('dgTile');
  expect(report.knotGeometry.bottomHole).not.toContain('dgTile');
  await page.locator('[data-scene="knot"]').screenshot({path:'/tmp/diagram-knot.png'});
  await page.locator('[data-scene="long-run"]').screenshot({path:'/tmp/diagram-collector.png'});

  // HINGE: drive the swing animation deterministically through its phases.
  const hinge=await page.evaluate(async()=>{
    const section=document.querySelector('[data-scene="hinge"]');
    section.scrollIntoView();
    const swing=section.querySelector('.dgHingeSwing');
    const tile=swing.querySelector('.dgTile');
    const ghost=section.querySelector('.dgHingeGhost');
    const anims=section.getAnimations({subtree:true});
    const centre=el=>{const r=el.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height}};
    const at=async(ms)=>{
      for(const a of anims){a.pause();a.currentTime=ms}
      await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
      return{tile:centre(tile),ghost:centre(ghost),
        ghostOpacity:Number(getComputedStyle(ghost).opacity),
        letters:[...tile.querySelectorAll('.dgCode')].map(el=>{
          const r=el.getBoundingClientRect();return{text:el.textContent,x:r.left+r.width/2,w:r.width,h:r.height};
        })};
    };
    return{start:await at(0),swung:await at(3400),stays:await at(4400)};
  });
  // Starts left of the pivot, ghost target to the right and below.
  expect(hinge.start.tile.x).toBeLessThan(hinge.start.ghost.x);
  expect(hinge.start.ghostOpacity).toBeGreaterThan(0.9);
  // After the swing the tile sits on the ghost (mirror) position...
  expect(Math.abs(hinge.swung.tile.x-hinge.swung.ghost.x)).toBeLessThan(2);
  expect(Math.abs(hinge.swung.tile.y-hinge.swung.ghost.y)).toBeLessThan(2);
  expect(hinge.swung.ghostOpacity).toBeLessThan(0.1);
  // ...and stays there.
  expect(Math.abs(hinge.stays.tile.x-hinge.swung.tile.x)).toBeLessThan(1);
  expect(Math.abs(hinge.stays.tile.y-hinge.swung.tile.y)).toBeLessThan(1);
  // Letters end upright, H on the far half (right), G next to the pivot.
  const [h,g]=hinge.stays.letters;
  expect(h.text).toBe('H');expect(g.text).toBe('G');
  expect(h.x).toBeGreaterThan(g.x);
  expect(h.h).toBeLessThan(hinge.stays.tile.h);
  await page.locator('[data-scene="hinge"]').screenshot({path:'/tmp/diagram-hinge-stays.png'});
  await page.evaluate(async()=>{
    const section=document.querySelector('[data-scene="hinge"]');
    for(const a of section.getAnimations({subtree:true})){a.pause();a.currentTime=0}
    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
  });
  await page.locator('[data-scene="hinge"]').screenshot({path:'/tmp/diagram-hinge-start.png'});
  await page.evaluate(async()=>{
    const section=document.querySelector('[data-scene="hinge"]');
    for(const a of section.getAnimations({subtree:true})){a.pause();a.currentTime=2200}
    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
  });
  await page.locator('[data-scene="hinge"]').screenshot({path:'/tmp/diagram-hinge-swing.png'});
});

const{test,expect}=require('@playwright/test');

async function startWithCorner(page){
  await page.addInitScript(()=>{
    localStorage.setItem('monoid.firstRunBriefing.v1','seen');
    let api;Object.defineProperty(window,'IterionGame',{configurable:true,get:()=>api,set:value=>{api={...value,createGame(engine,options){
      const game=value.createGame(engine,{...options,seed:4201}),s=game.state(),specs=[['d2-3',6,8,0],['d2-2',2,8,0],['d3-3',8,4,1]];
      s.pieces=specs.map(([id,x,y,rr],i)=>{const tile=s.set.find(t=>t.id===id),p=engine.pieceFrom(tile,x,y,0,rr,i+1);p.tile={...tile};return p});
      s.placedTileIds=specs.map(v=>v[0]);s.hand=s.hand.map(t=>t&&s.placedTileIds.includes(t.id)?null:t);s.reserve=s.reserve.filter(t=>!s.placedTileIds.includes(t.id));s.cornerTileId='d2-3';return game
    }}}});
  });
  await page.goto('http://127.0.0.1:4173/');await page.locator('#titleCard').click();await page.locator('#startRun').click();
}

test('MODIFIERS tutorial fires each Mod through real placements and ends in the real Market',async({page})=>{
  await page.setViewportSize({width:390,height:844});await page.goto('http://127.0.0.1:4173/');await page.locator('#titleCard').click();await page.locator('#learnMonoid').click();
  await page.locator('#tutorialHub [data-tutorial="modifiers"]').click();
  await expect.poll(()=>page.evaluate(()=>window.__monoidUx?.modifiersPhase)).toBe('reverse');
  await expect(page.locator('#monoidBoardCoach')).toContainText('The letters are on the back of the tile');
  await expect(page.locator('#board .tileModMark span')).toHaveText(['C','R']);
  const modTile=page.locator('#board .piece.modTile'),modBox=await modTile.boundingBox();
  await page.mouse.click(modBox.x+modBox.width/2,modBox.y+modBox.height/2);
  await expect(page.locator('#board .piece.modFaceRevealed')).toHaveCount(1);
  await expect(page.locator('#monoidBoardCoach')).toContainText('[3|4]');
  await page.locator('[data-ux-action="modifiers-next"]').click();
  await expect.poll(()=>page.evaluate(()=>window.__monoidUx?.modifiersPhase)).toBe('purpose');
  await expect(page.locator('#monoidBoardCoach')).toContainText('You buy Mods in the Market, between stages');
  await expect(page.locator('#monoidBoardCoach')).toContainText('Some are lost if you break their shape');
  await page.locator('[data-ux-action="modifiers-next"]').click();
  await expect.poll(()=>page.evaluate(()=>window.__monoidUx?.modifiersPhase)).toBe('corner');
  const place=async()=>{const tile=page.locator('#hand .tile').first(),box=await tile.boundingBox();
    const target=await page.evaluate(()=>{const g=window.__monoidGame,E=window.IterionEngine,D=window.IterionData,t=g.state().hand[0],c=g.candidatesForIndex(0)[0],r=document.querySelector('#board').getBoundingClientRect();const p=E.pieceFrom(t,c.x,c.y,0,c.rr,-1);return{x:r.left+((p.rect.minx+p.rect.maxx)/2/E.G)*r.width,y:r.top+((p.rect.miny+p.rect.maxy)/2/E.H)*r.height+(D.DRAG_Y_OFFSET||0)}});
    const sx=box.x+box.width/2,sy=box.y+box.height/2;await page.mouse.move(sx,sy);await page.mouse.down();await page.mouse.move(sx+18,sy,{steps:2});await page.mouse.move(target.x,target.y,{steps:8});await page.mouse.up();
    await expect.poll(()=>page.evaluate(()=>window.__monoidGame.state().running),{timeout:15000}).toBe(false)};
  await place();expect(await page.evaluate(()=>window.__monoidGame.state().score)).toBe(216);
  await expect(page.locator('#monoidBoardCoach')).toContainText('counted ×9');
  await page.locator('[data-ux-action="modifiers-next"]').click();
  await expect.poll(()=>page.evaluate(()=>window.__monoidUx?.modifiersPhase)).toBe('zero-port');
  await expect(page.locator('#board .tileModMark')).toHaveText(['ZP','ZP']);
  await place();expect(await page.evaluate(()=>window.__monoidGame.state().score)).toBe(99);
  await expect(page.locator('#monoidBoardCoach')).toContainText('No rebound');
  await page.locator('[data-ux-action="modifiers-next"]').click();
  await expect.poll(()=>page.evaluate(()=>window.__monoidUx?.modifiersPhase)).toBe('long-run');
  await expect(page.locator('#board .upgradeDot')).toHaveCount(3);
  expect(await page.locator('#board .upgradeDot').first().evaluate(el=>getComputedStyle(el).color)).toBe('rgba(0, 0, 0, 0)');
  await place();expect(await page.evaluate(()=>window.__monoidGame.state().score)).toBe(1544);
  await expect(page.locator('#monoidBoardCoach')).toContainText('Every coloured line paid');
  await page.locator('[data-ux-action="modifiers-next"]').click();
  await expect(page.locator('#overlayTitle')).toHaveText('MARKET');
  await expect(page.locator('.marketOffer')).toHaveCount(3);
  await expect(page.locator('.marketOffer').first()).toHaveAttribute('data-market-offer','corner');
  await expect(page.locator('.marketOffer .modDiagramScene')).toHaveCount(3);
  await expect(page.locator('.marketOfferExample')).toHaveCount(0);
  await page.locator('#overlayPrimary').click();
  await expect(page.locator('#monoidBoardCoach h2')).toHaveText('READ THE MARKET CARD');
  await expect(page.locator('#monoidBoardCoach')).toContainText('20 Mods and 3 consumables');
});

test('Inspector shows schematic, player-facing rule and live Mod status',async({page})=>{
  await page.setViewportSize({width:390,height:844});await startWithCorner(page);
  const tile=page.locator('#board .piece[data-tile-id="d2-3"]'),box=await tile.boundingBox();expect(box).toBeTruthy();
  await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();await page.waitForTimeout(650);await page.mouse.up();
  await expect(page.locator('.inspector')).toBeVisible();const card=page.locator('.modGuideCard');await expect(card).toContainText('CORNER');await expect(card).toContainText('BUILD');await expect(card).toContainText('REWARD');await expect(card).toContainText('ACTIVE ×3');await expect(card.locator('.modDiagram')).toBeVisible();await expect(card).toContainText('exactly 2 neighbours at a right angle');await expect(card.locator('.modExactRule')).toBeVisible();
});

test('Market card shows effect, example, diagram and state without a tap',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.addInitScript(()=>{
    localStorage.setItem('monoid.firstRunBriefing.v1','seen');
    let api;Object.defineProperty(window,'IterionGame',{configurable:true,get:()=>api,set:value=>{api={...value,createGame(engine,options){
      const game=value.createGame(engine,{...options,seed:4202}),s=game.state(),specs=[['d1-2',6,8,0],['d2-3',10,8,0],['d3-4',14,8,0]];
      s.pieces=specs.map(([id,x,y,rr],i)=>{const tile=s.set.find(t=>t.id===id),p=engine.pieceFrom(tile,x,y,0,rr,i+1);p.tile={...tile};return p});s.placedTileIds=specs.map(v=>v[0]);s.hand=s.hand.map(t=>t&&s.placedTileIds.includes(t.id)?null:t);s.reserve=s.reserve.filter(t=>!s.placedTileIds.includes(t.id));
      s.cleared=true;s.nextShopType='market';s.intermissionResolved=false;s.coins=100;game.openIntermission();s.shopOffers=['corner','long-line','bridge'];return game
    }}}});
  });
  await page.goto('http://127.0.0.1:4173/');await page.locator('#titleCard').click();await page.locator('#startRun').click();await expect(page.locator('.marketStructuredOffer.marketCompactOffer')).toHaveCount(3);
  const corner=page.locator('[data-market-offer="corner"]');await expect(corner.locator('.marketOfferEffect')).toContainText('×3');await expect(corner.locator('.marketOfferExample')).toContainText('×6');await expect(corner.locator('.marketOfferDiagram .modDiagram')).toHaveCount(1);await expect(corner.locator('.marketOfferState')).toContainText('can take it');await expect(corner.locator('.marketOfferWarning')).toContainText('Lost forever');
  const line=page.locator('[data-market-offer="long-line"]');await expect(line.locator('.marketOfferEffect')).toContainText('×2');await expect(line.locator('.marketOfferDiagram .modDiagram')).toHaveCount(1);
  await expect(page.locator('.shopFoot')).toContainText('MARKETS EVERY 3 ROUNDS');
  const target=corner.locator('[data-market-inspect="corner"]'),box=await target.boundingBox();await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();await page.waitForTimeout(550);await page.mouse.up();
  await expect(page.locator('#overlayTitle')).toHaveText('CORNER');await expect(page.locator('#overlayBody .modExample, #overlayBody .modDiagram').first()).toBeAttached();await expect(page.locator('#overlayBody')).toContainText('Build');await expect(page.locator('#overlayBody')).toContainText('Reward');await expect(page.locator('.modExactRule')).toBeVisible()
});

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

test('Modifier primer teaches BUILD → REWARD without asking players to memorise the catalogue',async({page})=>{
  await page.setViewportSize({width:390,height:844});await page.goto('http://127.0.0.1:4173/');await page.locator('#titleCard').click();await page.locator('#learnMonoid').click();
  await page.locator('#tutorialHub [data-tutorial="modifiers"]').click();await expect(page.locator('#modifierTutorialDialog')).toBeVisible();
  await expect(page.locator('.modifierTutorTitle')).toHaveText('MODS LIVE ON TILES');await expect(page.locator('.modifierTutorScene .domino')).toHaveCount(2);await expect(page.locator('.modifierTutorSceneState')).toContainText('INSTALLED');await expect(page.locator('.modifierTutorNote')).toContainText('Hold any Modded tile');
  const type=await page.evaluate(()=>({body:parseFloat(getComputedStyle(document.querySelector('.modifierTutorBody')).fontSize),note:parseFloat(getComputedStyle(document.querySelector('.modifierTutorNote')).fontSize),visual:document.querySelector('.modifierTutorVisual').getBoundingClientRect().height,installedAnimation:getComputedStyle(document.querySelector('.modifierTutorTerminal .focus')).animationName}));expect(type.body).toBeGreaterThanOrEqual(18);expect(type.note).toBeGreaterThanOrEqual(14);expect(type.visual).toBeGreaterThan(200);expect(type.installedAnimation).toContain('modifierInstalledPulse');
  await page.locator('.modifierNext').click();await expect(page.locator('.modifierTutorTitle')).toHaveText('BUILD → REWARD');await expect(page.locator('.modifierTutorScene .domino')).toHaveCount(3);await expect(page.locator('.modifierTutorSceneState')).toContainText('BUILD');await expect(page.locator('.modifierTutorSceneState')).toContainText('ACTIVE ×3');await expect(page.locator('.modifierTutorBody')).toContainText('Build the condition');await expect(page.locator('.modifierTutorNote')).toContainText('CORNER');await expect(page.locator('.modifierTutorNote')).toContainText('×3');expect(await page.locator('.modifierTutorCorner .north').evaluate(el=>getComputedStyle(el).animationName)).toContain('modifierBuildNeighbour');
  await page.locator('.modifierNext').click();await expect(page.locator('.modifierTutorTitle')).toHaveText('SOME MODS CHANGE SIGNALS');await expect(page.locator('.modifierTutorScene .domino')).toHaveCount(2);await expect(page.locator('.modifierTutorSceneState')).toContainText('TELEPORT');expect(await page.locator('.modifierTutorPortArrow').evaluate(el=>getComputedStyle(el).animationName)).toContain('modifierPortTravel');
  await page.locator('.modifierNext').click();await expect(page.locator('.modifierTutorTitle')).toHaveText('SOME MODS CHANGE THE MACHINE');await expect(page.locator('.modifierTutorScene .domino')).toHaveCount(4);await expect(page.locator('.modifierTutorSceneState')).toContainText('10+ UNIQUE TILES');expect(await page.locator('.modifierTutorChain .modifierTutorTile').first().evaluate(el=>getComputedStyle(el).animationName)).toContain('modifierRoutePulse');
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

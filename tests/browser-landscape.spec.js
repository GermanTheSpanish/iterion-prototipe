const {test,expect}=require('@playwright/test');

async function enterGame(page){
  await page.goto('http://127.0.0.1:4173/');
  await page.locator('#titleCard').click();
  await expect(page.locator('#gameSelection')).toBeVisible();
  await page.locator('#startRun').click();
  await expect(page.locator('.app')).toBeVisible();
  const coach=page.locator('.boardCoachActions button').first();
  if(await coach.isVisible().catch(()=>false))await coach.click();
}

test('AUTO follows the phone: landscape menu and game, hand tiles at true 2:1',async({page})=>{
  await page.setViewportSize({width:844,height:390});
  await page.goto('http://127.0.0.1:4173/');
  await expect.poll(()=>page.evaluate(()=>document.documentElement.dataset.layout)).toBe('landscape');
  await page.locator('#titleCard').click();
  await expect(page.locator('#gameSelection')).toBeVisible();
  const menu=await page.evaluate(()=>{
    const box=id=>{const r=document.getElementById(id).getBoundingClientRect();return{left:r.left,right:r.right,top:r.top,bottom:r.bottom}};
    const hit=id=>{const r=document.getElementById(id).getBoundingClientRect();return document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)?.id===id};
    return{carousel:box('modeCarouselFrame'),start:box('startRun'),collection:box('modCollectionSelectionButton'),
      hits:{start:hit('startRun'),collection:hit('modCollectionSelectionButton')},
      scrollHeight:document.documentElement.scrollHeight,innerHeight:innerHeight};
  });
  expect(menu.start.left).toBeGreaterThan(menu.carousel.right-1);
  expect(menu.collection.top).toBeGreaterThan(menu.start.bottom);
  expect(menu.hits).toEqual({start:true,collection:true});
  expect(menu.scrollHeight).toBeLessThanOrEqual(menu.innerHeight+1);

  await page.locator('#startRun').click();
  await expect(page.locator('.app')).toBeVisible();
  const coach=page.locator('.boardCoachActions button').first();
  if(await coach.isVisible().catch(()=>false))await coach.click();
  const game=await page.evaluate(()=>{
    const box=sel=>{const r=document.querySelector(sel).getBoundingClientRect();return{left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height}};
    const domino=document.querySelector('#hand .domino').getBoundingClientRect();
    return{target:box('#targetDetail'),board:box('#board'),hand:box('.handRail'),shop:box('#shopButton'),
      dominoRatio:domino.width/domino.height,
      boardRatio:box('#board').width/box('#board').height,
      scrollHeight:document.documentElement.scrollHeight,innerHeight:innerHeight};
  });
  expect(game.target.right).toBeLessThanOrEqual(game.board.left+1);
  expect(game.hand.left).toBeGreaterThanOrEqual(game.board.right-1);
  expect(game.shop.left).toBeGreaterThanOrEqual(game.board.right-1);
  expect(game.dominoRatio).toBeGreaterThan(1.9);
  expect(game.dominoRatio).toBeLessThan(2.1);
  expect(game.boardRatio).toBeGreaterThan(0.72);
  expect(game.boardRatio).toBeLessThan(0.78);
  expect(game.scrollHeight).toBeLessThanOrEqual(game.innerHeight+1);
});

test('pause control AUTO/VERTICAL/HORIZONTAL locks layout and persists',async({page})=>{
  await page.setViewportSize({width:844,height:390});
  await enterGame(page);
  await page.locator('#menuButton').click();
  await expect(page.locator('#orientationSetting')).toBeVisible();
  const pauseFits=await page.evaluate(()=>{const m=document.getElementById('gameMenu');return m.scrollHeight<=m.clientHeight+1});
  expect(pauseFits).toBe(true);
  await page.locator('[data-orientation="vertical"]').click();
  await expect.poll(()=>page.evaluate(()=>document.documentElement.dataset.layout)).toBe('portrait');
  expect(await page.evaluate(()=>localStorage.getItem('monoid.orientation.v1'))).toBe('vertical');
  await expect(page.locator('[data-orientation="vertical"]')).toHaveAttribute('aria-pressed','true');
  await page.locator('[data-orientation="horizontal"]').click();
  await expect.poll(()=>page.evaluate(()=>document.documentElement.dataset.layout)).toBe('landscape');
  await page.locator('[data-orientation="auto"]').click();
  await expect.poll(()=>page.evaluate(()=>document.documentElement.dataset.layout)).toBe('landscape');
  await page.locator('#closeMenu').click();

  // Forced horizontal survives a portrait viewport and a reload.
  await page.locator('#menuButton').click();
  await page.locator('[data-orientation="horizontal"]').click();
  await page.locator('#closeMenu').click();
  await page.setViewportSize({width:390,height:844});
  await expect.poll(()=>page.evaluate(()=>document.documentElement.dataset.layout)).toBe('landscape');
  await page.reload();
  await expect.poll(()=>page.evaluate(()=>document.documentElement.dataset.layout)).toBe('landscape');
  expect(await page.evaluate(()=>window.__monoidOrientation.get())).toBe('horizontal');
});

test('rotating in AUTO keeps the run state',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await enterGame(page);
  await expect.poll(()=>page.evaluate(()=>document.documentElement.dataset.layout)).toBe('portrait');
  const before=await page.evaluate(()=>JSON.stringify(window.__monoidGame.exportState()));
  await page.setViewportSize({width:844,height:390});
  await expect.poll(()=>page.evaluate(()=>document.documentElement.dataset.layout)).toBe('landscape');
  await expect(page.locator('#board')).toBeVisible();
  expect(await page.evaluate(()=>JSON.stringify(window.__monoidGame.exportState()))).toBe(before);
  await page.setViewportSize({width:390,height:844});
  await expect.poll(()=>page.evaluate(()=>document.documentElement.dataset.layout)).toBe('portrait');
  expect(await page.evaluate(()=>JSON.stringify(window.__monoidGame.exportState()))).toBe(before);
});

test('Market, tutorial and COLLECTION/MARKS are legible in landscape',async({page})=>{
  await page.setViewportSize({width:844,height:390});
  await page.goto('http://127.0.0.1:4173/?qa=knotMarket');
  await page.waitForTimeout(800);
  const coach=page.locator('.boardCoachActions button').first();
  if(await coach.isVisible().catch(()=>false))await coach.click();
  const market=page.locator('.commerceModal');
  await expect(market).toBeVisible();
  const box=await market.boundingBox();
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x+box.width).toBeLessThanOrEqual(845);
  expect(box.y+box.height).toBeLessThanOrEqual(391);
  await expect(page.locator('.marketOffer')).toHaveCount(3);
  const offerTops=await page.evaluate(()=>[...document.querySelectorAll('.marketOffer')].map(el=>Math.round(el.getBoundingClientRect().top)));
  expect(new Set(offerTops).size).toBe(1);

  await page.goto('http://127.0.0.1:4173/');
  await page.locator('#titleCard').click();
  await page.locator('#modCollectionSelectionButton').click();
  await expect(page.locator('#modCollectionDialog')).toBeVisible();
  await page.locator('#collectionTabMarks').click();
  await expect(page.locator('.marksGrid')).toBeVisible();
  const albumFits=await page.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+1);
  expect(albumFits).toBe(true);
  await page.keyboard.press('Escape');

  const tutorials=page.locator('#tutorialHubButton');
  if(await tutorials.isVisible().catch(()=>false))await tutorials.click();
  else await page.locator('#learnMonoid').click();
  await expect(page.locator('#tutorialHub')).toBeVisible();
  await page.locator('#tutorialHub [data-tutorial="basics"]').click();
  await page.waitForTimeout(600);
  await expect(page.locator('#board')).toBeVisible();
  const coachBox=await page.locator('#monoidBoardCoach').boundingBox().catch(()=>null);
  if(coachBox){
    expect(coachBox.x+coachBox.width).toBeLessThanOrEqual(845);
    expect(coachBox.y+coachBox.height).toBeLessThanOrEqual(391);
  }
});

test('forced orientation opposite to the viewport never traps the player in pause',async({page})=>{
  await page.setViewportSize({width:844,height:390});
  await enterGame(page);
  await page.locator('#menuButton').click();
  await page.locator('[data-orientation="vertical"]').click();
  await expect.poll(()=>page.evaluate(()=>document.documentElement.dataset.layout)).toBe('portrait');
  // The way back must be on screen and tappable without rotating.
  const back=page.locator('[data-orientation="horizontal"]');
  await expect(back).toBeVisible();
  const box=await back.boundingBox();
  expect(box.y+box.height).toBeLessThanOrEqual(391);
  await back.click();
  await expect.poll(()=>page.evaluate(()=>document.documentElement.dataset.layout)).toBe('landscape');
  await page.locator('#closeMenu').click();

  await page.setViewportSize({width:390,height:844});
  await expect.poll(()=>page.evaluate(()=>document.documentElement.dataset.layout)).toBe('landscape');
  await page.locator('#menuButton').click();
  const auto=page.locator('[data-orientation="auto"]');
  await expect(auto).toBeVisible();
  const autoBox=await auto.boundingBox();
  expect(autoBox.x).toBeGreaterThanOrEqual(0);
  expect(autoBox.x+autoBox.width).toBeLessThanOrEqual(391);
  await auto.click();
  await expect.poll(()=>page.evaluate(()=>document.documentElement.dataset.layout)).toBe('portrait');
});

test('CONTINUE and NEW RUN never share a cell in landscape menu',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.addInitScript(()=>localStorage.setItem('monoid.orientation.v1','horizontal'));
  await page.goto('http://127.0.0.1:4173/');
  await page.locator('#titleCard').click();
  await page.evaluate(()=>{
    const cont=document.getElementById('continueRun');cont.hidden=false;cont.textContent='CONTINUE RUN';
    document.getElementById('startRun').textContent='NEW RUN';
  });
  const rects=await page.evaluate(()=>['continueRun','startRun','modCollectionSelectionButton'].map(id=>{
    const r=document.getElementById(id).getBoundingClientRect();
    return{id,top:r.top,bottom:r.bottom,left:r.left,right:r.right};
  }));
  const [cont,start,collection]=rects;
  expect(cont.bottom).toBeLessThanOrEqual(start.top+1);
  expect(start.bottom).toBeLessThanOrEqual(collection.top+1);
  expect(cont.right).toBeLessThanOrEqual(391);
});

test('iPhone landscape: hand tiles have real size, board fills centre, no header overlap',async({page})=>{
  await page.setViewportSize({width:874,height:402});
  await page.goto('http://127.0.0.1:4173/');
  await page.locator('#titleCard').click();
  await expect(page.locator('#gameSelection')).toBeVisible();
  const menu=await page.evaluate(()=>{
    const r=id=>document.getElementById(id).getBoundingClientRect();
    const c=r('modCollectionSelectionButton'),s=r('devBuildStamp');
    return{collectionBottom:c.bottom,stampTop:s.top,overlap:c.bottom>s.top&&c.right>s.left};
  });
  expect(menu.overlap).toBe(false);
  await page.locator('#startRun').click();
  await expect(page.locator('.app')).toBeVisible();
  const coach=page.locator('.boardCoachActions button').first();
  if(await coach.isVisible().catch(()=>false))await coach.click();
  const game=await page.evaluate(()=>{
    const mode=document.getElementById('modeIndicator');
    mode.hidden=false;mode.innerHTML='<span class="modeIndicatorPhase">⚡4</span>';
    const box=sel=>{const r=document.querySelector(sel).getBoundingClientRect();return{left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height}};
    return{
      dominoes:[...document.querySelectorAll('#hand .domino')].map(e=>{const r=e.getBoundingClientRect();return{width:r.width,height:r.height}}),
      board:box('#board'),menu:box('#menuButton'),mode:box('#modeIndicator'),innerHeight:innerHeight,innerWidth:innerWidth
    };
  });
  expect(game.dominoes.length).toBeGreaterThanOrEqual(3);
  for(const d of game.dominoes){expect(d.width).toBeGreaterThanOrEqual(72);expect(d.height).toBeGreaterThanOrEqual(36);expect(d.width/d.height).toBeGreaterThan(1.9);expect(d.width/d.height).toBeLessThan(2.1)}
  expect(game.board.height).toBeGreaterThanOrEqual(game.innerHeight*0.92);
  expect(game.board.left).toBeGreaterThan(game.innerWidth*0.25);
  expect(game.board.right).toBeLessThan(game.innerWidth*0.78);
  const overlap=game.menu.right>game.mode.left&&game.menu.left<game.mode.right&&game.menu.bottom>game.mode.top&&game.menu.top<game.mode.bottom;
  expect(overlap).toBe(false);
  expect(game.menu.right).toBeLessThanOrEqual(game.board.left);expect(game.mode.top).toBeLessThan(50);
});

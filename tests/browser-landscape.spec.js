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
  expect(game.shop.right).toBeLessThanOrEqual(game.board.left+1); // .24: consumables bottom-left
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
  // .24: mode symbol below the wordmark, centred with it.
  expect(game.mode.top).toBeGreaterThan(game.menu.top+20);
  expect(Math.abs((game.mode.left+game.mode.right)/2-(game.menu.left+game.menu.right)/2)).toBeLessThanOrEqual(2);
  expect(game.menu.right).toBeLessThanOrEqual(game.board.left);expect(game.mode.top).toBeLessThan(56);
});

test('.24 splash is large and centred; menu recreates the portrait hierarchy',async({page})=>{
  await page.setViewportSize({width:844,height:390});
  await page.goto('http://127.0.0.1:4173/');
  await page.waitForTimeout(900); // letter reveal settles
  const splash=await page.evaluate(()=>{
    const r=document.querySelector('#titleCard h1').getBoundingClientRect();
    return{width:r.width,height:r.height,cx:r.left+r.width/2,cy:r.top+r.height/2,
      font:parseFloat(getComputedStyle(document.querySelector('#titleCard h1')).fontSize)};
  });
  expect(splash.font).toBeGreaterThanOrEqual(72); // .23 was ~43px
  expect(Math.abs(splash.cx-422)).toBeLessThanOrEqual(3);
  expect(Math.abs(splash.cy-195)).toBeLessThanOrEqual(3);

  await page.locator('#titleCard').click();
  await expect(page.locator('#gameSelection')).toBeVisible();
  await page.evaluate(()=>{
    const cont=document.getElementById('continueRun');cont.hidden=false;cont.textContent='CONTINUE RUN';
    const start=document.getElementById('startRun');start.textContent='NEW RUN';
    start.classList.remove('entryPrimary');start.classList.add('entrySecondary');
    const first=document.getElementById('firstRunChoice');if(first)first.hidden=true;
    const tut=document.getElementById('tutorialHubButton');if(tut)tut.hidden=false;
  });
  const menu=await page.evaluate(()=>{
    const box=id=>{const r=document.getElementById(id).getBoundingClientRect();return{left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height}};
    const hit=id=>{const r=document.getElementById(id).getBoundingClientRect();return document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)?.id===id};
    const slides=[...document.querySelectorAll('.modeSlide')].map(el=>{const r=el.getBoundingClientRect();return{left:r.left,right:r.right,cls:el.className}});
    return{h1:box('selectionTitle'),carousel:box('modeCarouselFrame'),cont:box('continueRun'),start:box('startRun'),
      tut:box('tutorialHubButton'),collection:box('modCollectionSelectionButton'),stamp:box('devBuildStamp'),
      hits:{cont:hit('continueRun'),start:hit('startRun'),tut:hit('tutorialHubButton'),collection:hit('modCollectionSelectionButton')},
      slides,
      contBg:getComputedStyle(document.getElementById('continueRun')).backgroundColor,
      startBg:getComputedStyle(document.getElementById('startRun')).backgroundColor,
      collectionBg:getComputedStyle(document.getElementById('modCollectionSelectionButton')).backgroundColor};
  });
  expect(menu.h1.height).toBeGreaterThanOrEqual(56); // MONOID grande
  // Grouped actions: no void between NEW RUN and TUTORIALS.
  expect(menu.start.top-menu.cont.bottom).toBeLessThanOrEqual(14);
  expect(menu.tut.top-menu.start.bottom).toBeLessThanOrEqual(14);
  expect(menu.collection.top-menu.tut.bottom).toBeLessThanOrEqual(20);
  // Hierarchy .21: CONTINUE primary, NEW RUN secondary, COLLECTION discreet.
  expect(menu.contBg).toBe('rgb(21, 21, 21)');
  expect(menu.startBg).not.toBe('rgb(21, 21, 21)');
  expect(menu.collectionBg).toBe('rgba(0, 0, 0, 0)');
  expect(menu.collection.height).toBeLessThan(menu.cont.height);
  // COLLECTION clear of the version stamp.
  expect(menu.collection.bottom).toBeLessThanOrEqual(menu.stamp.top);
  expect(menu.hits).toEqual({cont:true,start:true,tut:true,collection:true});
  // Carousel: neighbours visible, remote tiles clipped at the frame edge
  // (no dead side air inside the frame).
  const neighbours=menu.slides.filter(s=>s.cls.includes('isNeighbor'));
  expect(neighbours.length).toBe(2);
  for(const n of neighbours){expect(n.left).toBeGreaterThanOrEqual(menu.carousel.left);expect(n.right).toBeLessThanOrEqual(menu.carousel.right)}
  const remote=menu.slides.filter(s=>s.cls.includes('isRemote')&&(s.right>menu.carousel.left&&s.left<menu.carousel.right));
  for(const r of remote)expect(r.left<menu.carousel.left+2||r.right>menu.carousel.right-2).toBe(true);
});

test('.24 game: consumables bottom-left, bigger hand right, signal outside board',async({page})=>{
  await page.setViewportSize({width:844,height:390});
  await enterGame(page);
  await page.evaluate(()=>{
    const mode=document.getElementById('modeIndicator');mode.hidden=false;
    const half='<span class="modeIndicatorHalf" data-value="2"><i class="modePip p0"></i><i class="modePip p8"></i></span>';
    mode.innerHTML='<span class="modeIndicatorPips" aria-hidden="true">'+half+half+'</span>';mode.classList.add('hasPips');
    const sig=document.getElementById('signalHud');sig.hidden=false;
    sig.querySelector('.signalHudValues').innerHTML='<span class="signalHudLane"><b>4</b></span>';
    document.getElementById('hint').textContent='Build the machine. The signal travels through every connected tile while moves remain.';
    document.getElementById('target').textContent='500';
    document.getElementById('score').textContent='147';
  });
  const game=await page.evaluate(()=>{
    const box=sel=>{const r=document.querySelector(sel).getBoundingClientRect();return{left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height}};
    const value=sel=>{const e=document.querySelector(sel),r=e.getBoundingClientRect();return{...box(sel),font:parseFloat(getComputedStyle(e).fontSize),align:getComputedStyle(e).textAlign}};
    return{wordmark:box('#menuButton'),mode:box('#modeIndicator'),board:box('#board'),signal:box('#signalHud'),
      target:value('#target'),score:value('#score'),targetCard:box('#targetDetail'),scoreCard:box('#scoreDetail'),
      actions:box('.railActions'),hint:box('#hint'),hand:box('.handRail'),
      hintScroll:(()=>{const h=document.getElementById('hint');return{scrollHeight:h.scrollHeight,clientHeight:h.clientHeight}})(),
      dominoes:[...document.querySelectorAll('#hand .domino')].map(e=>{const r=e.getBoundingClientRect();return{left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height}}),
      appBg:getComputedStyle(document.querySelector('.app')).backgroundColor,
      boardBg:getComputedStyle(document.getElementById('board')).backgroundColor};
  });
  // Consumables bottom-left, hand right of the board.
  expect(game.actions.right).toBeLessThanOrEqual(game.board.left);
  expect(game.actions.bottom).toBeGreaterThan(390-16);
  expect(game.hand.left).toBeGreaterThanOrEqual(game.board.right);
  // Hand tiles bigger than .23 (88x44), none cut by the viewport.
  expect(game.dominoes.length).toBeGreaterThanOrEqual(3);
  for(const d of game.dominoes){
    expect(d.width).toBeGreaterThan(88);expect(d.height).toBeGreaterThan(44);
    expect(d.left).toBeGreaterThanOrEqual(0);expect(d.right).toBeLessThanOrEqual(844);
    expect(d.top).toBeGreaterThanOrEqual(0);expect(d.bottom).toBeLessThanOrEqual(390);
  }
  // Signal sign top-right of the board, outside it.
  expect(game.signal.left).toBeGreaterThan(game.board.right);
  expect(game.signal.top).toBeLessThan(40);
  expect(game.signal.right).toBeLessThanOrEqual(game.hand.left);
  // MONOID larger, mode symbol below and centred with it.
  expect(game.wordmark.width).toBeGreaterThan(120);
  expect(game.mode.top).toBeGreaterThan(game.wordmark.top+24);
  expect(Math.abs((game.mode.left+game.mode.right)/2-(game.wordmark.left+game.wordmark.right)/2)).toBeLessThanOrEqual(2);
  // Score/Target left-justified in their rail, same baseline and digit size.
  expect(game.targetCard.left).toBeLessThan(game.board.left);
  expect(game.scoreCard.right).toBeLessThanOrEqual(game.board.left);
  expect(game.target.align).toBe('left');expect(game.score.align).toBe('left');
  expect(Math.abs(game.target.bottom-game.score.bottom)).toBeLessThanOrEqual(1);
  expect(game.target.font).toBe(game.score.font);
  // Help text not clipped; rails share the board background.
  expect(game.hintScroll.scrollHeight).toBeLessThanOrEqual(game.hintScroll.clientHeight+1);
  expect(game.hint.bottom).toBeLessThanOrEqual(game.actions.top);
  expect(game.appBg).toBe(game.boardBg);
});

test('.24 landscape long Target/Score shrink to fit their lane, same size and baseline',async({page})=>{
  await page.setViewportSize({width:844,height:390});
  // QA preset declared: Peaks R40 natively shows Target 1.49e28 / Score 1.43Sp.
  await page.goto('http://127.0.0.1:4173/?qa=germanPeaksR40&ci=1');
  await expect(page.locator('body')).toHaveAttribute('data-qa-preset','germanPeaksR40');
  await expect(page.locator('#target')).toHaveText('1.49e28');
  await expect(page.locator('#score')).toHaveText('1.43Sp');
  const measure=()=>page.evaluate(()=>['target','score'].map(id=>{
    const e=document.getElementById(id),r=e.getBoundingClientRect();
    return{text:e.textContent,font:parseFloat(getComputedStyle(e).fontSize),
      clientWidth:e.clientWidth,scrollWidth:e.scrollWidth,left:r.left,bottom:r.bottom};
  }));
  await expect.poll(async()=>{
    const [target,score]=await measure();
    return target.scrollWidth<=target.clientWidth&&score.scrollWidth<=score.clientWidth;
  }).toBe(true);
  const [target,score]=await measure();
  expect(target.clientWidth).toBe(98);
  expect(target.font).toBe(score.font);
  expect(target.font).toBeLessThan(34);
  expect(Math.abs(target.bottom-score.bottom)).toBeLessThanOrEqual(1);
  // Not glued: Target glyphs end before the Score lane begins.
  expect(target.left+target.scrollWidth).toBeLessThan(score.left);
  // Portrait is untouched: the fitted size is removed on rotation.
  await page.setViewportSize({width:390,height:844});
  await expect.poll(()=>page.evaluate(()=>document.documentElement.dataset.layout)).toBe('portrait');
  await expect.poll(()=>page.evaluate(()=>
    document.querySelector('.scoreStrip').style.getPropertyValue('--monoid-landscape-score-font'))).toBe('');
});

test('.24 touch point matches the finger after rotating twice',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await enterGame(page);
  const checkTouch=async(label)=>{
    const target=await page.evaluate(()=>{
      const g=window.__monoidGame,E=window.IterionEngine;
      const tiles=[...document.querySelectorAll('#hand .tile')];
      const index=tiles.findIndex((_,i)=>g.state().hand[i]&&g.candidatesForIndex(i).length);
      const tile=tiles[index],tr=tile.getBoundingClientRect();
      const c=g.candidatesForIndex(index)[0],r=document.getElementById('board').getBoundingClientRect();
      const p=E.pieceFrom(g.state().hand[index],c.x,c.y,0,c.rr,-1);
      return{hand:{x:tr.left+tr.width/2,y:tr.top+tr.height/2},
        board:{x:r.left+(p.rect.minx+p.rect.maxx)/2/E.G*r.width,y:r.top+(p.rect.miny+p.rect.maxy)/2/E.H*r.height},
        offset:window.IterionData.DRAG_Y_OFFSET,
        vv:window.__monoidOrientation.syncViewport(),
        hit:document.elementFromPoint(tr.left+tr.width/2,tr.top+tr.height/2)?.closest('.tile')===tile};
    });
    expect(target.offset,label).toBe(0);
    expect(target.hit,label).toBe(true);
    await page.mouse.move(target.hand.x,target.hand.y);
    await page.mouse.down();
    await page.mouse.move(target.board.x,target.board.y,{steps:12});
    await page.waitForTimeout(120);
    const drag=await page.evaluate(()=>{
      const f=document.querySelector('.dragFloat'),ghost=document.querySelector('.dragCandidate');
      const centre=el=>{if(!el)return null;const r=el.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2}};
      return{float:centre(f),ghost:centre(ghost)};
    });
    expect(drag.float,label).not.toBeNull();
    expect(Math.abs(drag.float.x-target.board.x),label).toBeLessThanOrEqual(2);
    expect(Math.abs(drag.float.y-target.board.y),label).toBeLessThanOrEqual(2);
    if(drag.ghost){
      expect(Math.abs(drag.ghost.x-target.board.x),label).toBeLessThanOrEqual(3);
      expect(Math.abs(drag.ghost.y-target.board.y),label).toBeLessThanOrEqual(3);
    }
    // Release outside the board so no tile is placed: the same hand and
    // candidates must survive every rotation.
    await page.mouse.move(2,2,{steps:6});
    await page.waitForTimeout(100);
    await page.mouse.up();
    await page.waitForTimeout(400);
  };
  await checkTouch('portrait');
  await page.setViewportSize({width:844,height:390});
  await expect.poll(()=>page.evaluate(()=>document.documentElement.dataset.layout)).toBe('landscape');
  await page.waitForTimeout(400);
  await checkTouch('landscape after first rotation');
  await page.setViewportSize({width:390,height:844});
  await expect.poll(()=>page.evaluate(()=>document.documentElement.dataset.layout)).toBe('portrait');
  await page.waitForTimeout(400);
  await checkTouch('portrait after rotating back');
  await page.setViewportSize({width:844,height:390});
  await expect.poll(()=>page.evaluate(()=>document.documentElement.dataset.layout)).toBe('landscape');
  await page.waitForTimeout(400);
  await checkTouch('landscape after second rotation');
});

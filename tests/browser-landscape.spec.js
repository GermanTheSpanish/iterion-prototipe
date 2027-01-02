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
    return{target:box('#targetDetail'),board:box('#board'),hand:box('#hand'),shop:box('#shopButton'),
      dominoRatio:domino.width/domino.height,
      boardRatio:box('#board').width/box('#board').height,
      scrollHeight:document.documentElement.scrollHeight,innerHeight:innerHeight};
  });
  expect(game.target.right).toBeLessThanOrEqual(game.board.left+1);
  expect(game.hand.left).toBeGreaterThanOrEqual(game.board.right-1);
  expect(game.shop.right).toBeLessThanOrEqual(game.board.left+1); // .24: consumables bottom-left
  expect(game.dominoRatio).toBeGreaterThan(1.9);
  expect(game.dominoRatio).toBeLessThan(2.1);
  // .26 table board: visual box is 4:3, long axis horizontal.
  expect(game.boardRatio).toBeGreaterThan(1.28);
  expect(game.boardRatio).toBeLessThan(1.38);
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
  for(const d of game.dominoes){expect(d.width).toBeGreaterThanOrEqual(68);expect(d.width).toBeLessThanOrEqual(76);expect(d.height).toBeGreaterThanOrEqual(34);expect(d.height).toBeLessThanOrEqual(38);expect(d.width/d.height).toBeGreaterThan(1.9);expect(d.width/d.height).toBeLessThan(2.1)}
  expect(game.board.width/game.board.height).toBeGreaterThan(1.28);
  expect(game.board.width).toBeGreaterThanOrEqual(480); // .27: board is the protagonist
  expect(game.board.height).toBeGreaterThanOrEqual(game.innerHeight*0.9);
  expect(game.board.left).toBeGreaterThan(game.innerWidth*0.18);
  expect(game.board.right).toBeLessThan(game.innerWidth*0.84);
  // .25: MONOID reads top-to-bottom; the mode symbol sits below the
  // letters, centred on the same vertical axis.
  expect(game.menu.height).toBeGreaterThan(game.menu.width*2);
  expect(game.mode.top).toBeGreaterThanOrEqual(game.menu.bottom-1);
  expect(Math.abs((game.mode.left+game.mode.right)/2-(game.menu.left+game.menu.right)/2)).toBeLessThanOrEqual(2);
  expect(game.menu.right).toBeLessThanOrEqual(game.board.left);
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

test('.25 table board: MONOID vertical, Target left, Score right, HAND vertical, smaller tiles under Score',async({page})=>{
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
    const hit=sel=>{const e=document.querySelector(sel),r=e.getBoundingClientRect();
      return document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)?.closest(sel)===e};
    return{wordmark:box('#menuButton'),mode:box('#modeIndicator'),board:box('#board'),signal:box('#signalHud'),
      targetCard:box('#targetDetail'),scoreCard:box('#scoreDetail'),
      actions:box('.railActions'),hint:box('#hint'),handLabel:box('.handHeader>.label'),
      letters:[...document.querySelectorAll('#menuButton>span')].map(e=>e.getBoundingClientRect().top),
      hintScroll:(()=>{const h=document.getElementById('hint');return{scrollHeight:h.scrollHeight,clientHeight:h.clientHeight}})(),
      dominoes:[...document.querySelectorAll('#hand .domino')].map(e=>{const r=e.getBoundingClientRect();return{left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height}}),
      hits:{menu:hit('#menuButton'),shop:hit('#shopButton'),tile:hit('#hand .tile')},
      appBg:getComputedStyle(document.querySelector('.app')).backgroundColor,
      boardBg:getComputedStyle(document.getElementById('board')).backgroundColor};
  });
  // MONOID top-to-bottom on the left edge, mode symbol centred under it.
  expect(game.wordmark.height).toBeGreaterThan(game.wordmark.width*2);
  expect(game.letters.length).toBe(6);
  for(let i=1;i<game.letters.length;i++)expect(game.letters[i]).toBeGreaterThan(game.letters[i-1]);
  expect(game.mode.top).toBeGreaterThanOrEqual(game.wordmark.bottom-1);
  expect(Math.abs((game.mode.left+game.mode.right)/2-(game.wordmark.left+game.wordmark.right)/2)).toBeLessThanOrEqual(2);
  // Target left of the board, Score right of it; .26 table board is
  // counter-rotated, so its visual box is 4:3 with the long axis wide.
  expect(game.targetCard.right).toBeLessThanOrEqual(game.board.left);
  expect(game.scoreCard.left).toBeGreaterThanOrEqual(game.board.right);
  expect(game.board.width/game.board.height).toBeGreaterThan(1.28);
  expect(game.board.width/game.board.height).toBeLessThan(1.38);
  // Consumables bottom-left as in .24; help text not clipped.
  expect(game.actions.right).toBeLessThanOrEqual(game.board.left);
  expect(game.actions.bottom).toBeGreaterThan(390-16);
  expect(game.hintScroll.scrollHeight).toBeLessThanOrEqual(game.hintScroll.clientHeight+1);
  expect(game.hint.bottom).toBeLessThanOrEqual(game.actions.top);
  // HAND vertical between board and tiles; tiles under Score, smaller
  // than .24, none cut by the viewport.
  expect(game.handLabel.height).toBeGreaterThan(game.handLabel.width);
  expect(game.handLabel.left).toBeGreaterThanOrEqual(game.board.right-1);
  expect(game.dominoes.length).toBeGreaterThanOrEqual(3);
  for(const d of game.dominoes){
    expect(d.top).toBeGreaterThanOrEqual(game.scoreCard.bottom-1);
    expect(d.left).toBeGreaterThanOrEqual(game.handLabel.right-1);
    expect(d.width).toBeLessThanOrEqual(76);expect(d.width).toBeGreaterThanOrEqual(68); // .30: 72px, smaller than the machine
    expect(d.width/d.height).toBeGreaterThan(1.9);expect(d.width/d.height).toBeLessThan(2.1);
    expect(d.left).toBeGreaterThanOrEqual(0);expect(d.right).toBeLessThanOrEqual(844);
    expect(d.top).toBeGreaterThanOrEqual(0);expect(d.bottom).toBeLessThanOrEqual(390);
  }
  // .27: the board fills the frame height, so the signal sign overlays
  // its top-right corner as in portrait, clear of the HAND rail.
  expect(game.signal.top).toBeGreaterThanOrEqual(game.board.top);
  expect(game.signal.bottom).toBeLessThanOrEqual(game.board.top+44);
  expect(game.signal.left).toBeGreaterThanOrEqual(game.board.left);
  expect(game.signal.right).toBeLessThanOrEqual(game.handLabel.left+2);
  expect(game.signal.top).toBeLessThan(40);
  // Table surface: the portrait stage grey, not the board paper.
  expect(game.appBg).toBe('rgb(247, 247, 244)');
  expect(game.appBg).not.toBe(game.boardBg);
  expect(game.hits).toEqual({menu:true,shop:true,tile:true});
});

test('.25 landscape long Target/Score shrink to fit their lane, same size and baseline',async({page})=>{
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
  // .30 lane-balanced table: the Target lane is 124px at 844x390.
  // Lengthen both values to prove the shared shrink still engages.
  await page.evaluate(()=>{
    document.getElementById('target').textContent='1.49e288888';
    document.getElementById('score').textContent='1.43SpSpSp';
    window.__monoidOrientation.fitScoreValues();
  });
  await expect.poll(async()=>{
    const [t,sc]=await measure();
    return t.scrollWidth<=t.clientWidth&&sc.scrollWidth<=sc.clientWidth;
  }).toBe(true);
  const [target,score]=await measure();
  expect(target.clientWidth).toBeGreaterThan(116);expect(target.clientWidth).toBeLessThan(132);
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
      const rot=Number(document.documentElement.dataset.boardRotation)||0;
      const fx=(p.rect.minx+p.rect.maxx)/2/E.G,fy=(p.rect.miny+p.rect.maxy)/2/E.H;
      const lx=(fx-.5)*(rot?r.height:r.width),ly=(fy-.5)*(rot?r.width:r.height);
      const cx=r.left+r.width/2,cy=r.top+r.height/2;
      const boardPoint=rot===-90?{x:cx+ly,y:cy-lx}:rot===90?{x:cx-ly,y:cy+lx}:{x:cx+lx,y:cy+ly};
      return{hand:{x:tr.left+tr.width/2,y:tr.top+tr.height/2},
        board:boardPoint,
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

test('.25 menus recreated at 844x390: Market 4 cards, Tile Shop NEXT SET, How to Play last row, hit-tests',async({page})=>{
  await page.setViewportSize({width:844,height:390});
  await enterGame(page);
  const measure=()=>page.evaluate(()=>{
    const box=el=>{const r=el.getBoundingClientRect();return{left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height}};
    const hit=el=>{const r=el.getBoundingClientRect();
      const found=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
      return found===el||el.contains(found)};
    const modal=document.querySelector('.commerceModal,.auxModal');
    return{
      modal:box(modal),
      bodyScroll:(()=>{const b=document.getElementById('overlayBody');return{scrollHeight:b.scrollHeight,clientHeight:b.clientHeight,scrollWidth:b.scrollWidth,clientWidth:b.clientWidth}})(),
      primary:{...box(document.getElementById('overlayPrimary')),hit:hit(document.getElementById('overlayPrimary')),
        text:document.getElementById('overlayPrimary').textContent},
      offers:[...document.querySelectorAll('.marketOffer')].map(el=>({
        id:el.dataset.marketOffer,...box(el),
        buy:(()=>{const b=el.querySelector('.shopBuy');return b?{...box(b),hit:hit(b)}:null})(),
        diagram:(()=>{const d=el.querySelector('.marketOfferDiagram svg');return d?box(d):null})(),
        effect:(()=>{const e=el.querySelector('.marketOfferEffect');return e?box(e):null})(),
      })),
      shopOffers:[...document.querySelectorAll('.compactShop .shopOfferGrid .shopCompactOffer')].map(el=>({...box(el),hit:hit(el.querySelector('.shopBuy'))})),
      nextSetTitle:(()=>{const t=document.querySelector('.compactShop>.marketChoiceTitle');return t?box(t):null})(),
      nextSet:[...document.querySelectorAll('.compactShop .exactShopOffer')].map(el=>({...box(el),buyHit:hit(el.querySelector('.shopBuy'))})),
      rules:[...document.querySelectorAll('.rulebookItem')].map(el=>({
        ...box(el),hit:hit(el),
        clipped:el.scrollHeight>el.clientHeight+1||el.scrollWidth>el.clientWidth+1,
      })),
    };
  });
  const insideViewport=(b,label)=>{
    expect(b.left,label).toBeGreaterThanOrEqual(0);expect(b.right,label).toBeLessThanOrEqual(844);
    expect(b.top,label).toBeGreaterThanOrEqual(0);expect(b.bottom,label).toBeLessThanOrEqual(390);
  };

  // How to Play: every row visible, columns never overlap, no scroll.
  await page.locator('#menuButton').click();
  await page.locator('.pauseRulebook').first().click();
  await expect(page.locator('.rulebookList')).toBeVisible();
  const howto=await measure();
  expect(howto.rules.length).toBe(14);
  expect(howto.bodyScroll.scrollHeight).toBeLessThanOrEqual(howto.bodyScroll.clientHeight+1);
  for(const rule of howto.rules){insideViewport(rule,'rule');expect(rule.clipped).toBe(false);expect(rule.hit).toBe(true)}
  const lastRowTop=Math.max(...howto.rules.map(r=>r.top));
  const lastRow=howto.rules.filter(r=>Math.abs(r.top-lastRowTop)<2);
  expect(lastRow.length).toBeGreaterThanOrEqual(2); // última fila visible
  for(const rule of lastRow)expect(rule.bottom).toBeLessThanOrEqual(howto.primary.top+1);
  for(let i=0;i<howto.rules.length;i++)for(let j=i+1;j<howto.rules.length;j++){
    const a=howto.rules[i],b=howto.rules[j];
    const overlap=a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1;
    expect(overlap,`rules ${i}/${j} overlap`).toBe(false);
  }
  expect(howto.primary.hit).toBe(true);
  await page.locator('#overlayPrimary').click();

  // Tile Shop: RANDOM/ADAPTER left, complete NEXT SET right, discreet
  // CLOSE that covers nothing.
  await page.evaluate(()=>{window.__monoidGame.state().coins=11});
  await page.locator('#shopButton').click();
  await expect(page.locator('.compactShop')).toBeVisible();
  const shop=await measure();
  insideViewport(shop.modal,'shop modal');
  expect(shop.shopOffers.length).toBe(2);
  expect(shop.nextSet.length).toBe(4);
  for(const offer of shop.shopOffers){insideViewport(offer,'shop offer');expect(offer.hit).toBe(true)}
  for(const offer of shop.nextSet){
    insideViewport(offer,'next set');
    expect(offer.left).toBeGreaterThan(Math.max(...shop.shopOffers.map(o=>o.right))-1);
    expect(offer.bottom).toBeLessThanOrEqual(shop.primary.top+1);
    expect(offer.buyHit).toBe(true);
  }
  expect(shop.nextSetTitle.left).toBeGreaterThan(Math.max(...shop.shopOffers.map(o=>o.right))-1);
  expect(shop.primary.text).toContain('CLOSE');
  expect(shop.primary.width).toBeLessThan(260); // discreet, not a black bar
  expect(shop.primary.hit).toBe(true);

  // Market: SIGNAL + three mods in one row (Germán's capture), diagram
  // large, text below it, BUY at each card's foot, CONTINUE clear.
  await page.evaluate(()=>{
    const s=window.__monoidGame.state();
    s.coins=11;s.gameMode='eyes';s.shopOpen=true;s.shopType='market';
    s.shopOffers=['pivot','long-run','bank'];s.marketBuys=[];
  });
  await page.locator('#overlayPrimary').click();
  await expect(page.locator('.compactMarket')).toBeVisible();
  await expect(page.locator('.marketOffer')).toHaveCount(4);
  const market=await measure();
  insideViewport(market.modal,'market modal');
  expect(market.offers.map(o=>o.id)).toEqual(['signal','pivot','long-run','bank']);
  const tops=new Set(market.offers.map(o=>Math.round(o.top)));
  expect(tops.size).toBe(1); // una fila, la 4ª (BANK) sin corte
  for(const offer of market.offers){
    insideViewport(offer,'market card '+offer.id);
    expect(offer.bottom).toBeLessThanOrEqual(market.primary.top+1);
    expect(offer.buy).not.toBeNull();
    insideViewport(offer.buy,'buy '+offer.id);
    expect(offer.buy.hit).toBe(true);
    expect(Math.abs(offer.buy.bottom-(offer.bottom-9))).toBeLessThanOrEqual(2); // BUY al pie
    if(offer.diagram){
      expect(offer.diagram.width).toBeGreaterThan(120); // diagrama grande
      expect(offer.effect.top).toBeGreaterThanOrEqual(offer.diagram.bottom-1); // texto debajo
    }
  }
  expect(market.primary.text).toContain('CONTINUE');
  expect(market.primary.hit).toBe(true);
  insideViewport(market.primary,'continue');
});


test('.26 table board: machine keeps its space orientation, placement by finger in both orientations',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await enterGame(page);
  const candidatePoint=()=>page.evaluate(()=>{
    const g=window.__monoidGame,E=window.IterionEngine;
    const tiles=[...document.querySelectorAll('#hand .tile')];
    const index=tiles.findIndex((_,i)=>g.state().hand[i]&&g.candidatesForIndex(i).length);
    const tr=tiles[index].getBoundingClientRect();
    const c=g.candidatesForIndex(index)[0],r=document.getElementById('board').getBoundingClientRect();
    const p=E.pieceFrom(g.state().hand[index],c.x,c.y,0,c.rr,-1);
    const rot=Number(document.documentElement.dataset.boardRotation)||0;
    const fx=(p.rect.minx+p.rect.maxx)/2/E.G,fy=(p.rect.miny+p.rect.maxy)/2/E.H;
    const lx=(fx-.5)*(rot?r.height:r.width),ly=(fy-.5)*(rot?r.width:r.height);
    const cx=r.left+r.width/2,cy=r.top+r.height/2;
    return{hand:{x:tr.left+tr.width/2,y:tr.top+tr.height/2},
      board:rot===-90?{x:cx+ly,y:cy-lx}:rot===90?{x:cx-ly,y:cy+lx}:{x:cx+lx,y:cy+ly},
      pieces:g.state().pieces.length,rotation:rot};
  });
  const placeByFinger=async(label)=>{
    const target=await candidatePoint();
    await page.mouse.move(target.hand.x,target.hand.y);
    await page.mouse.down();
    await page.mouse.move(target.board.x,target.board.y,{steps:14});
    await page.waitForTimeout(150);
    const ghost=await page.evaluate(()=>{
      const el=document.querySelector('.dragCandidate');if(!el)return null;
      const r=el.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2};
    });
    expect(ghost,label).not.toBeNull();
    expect(Math.abs(ghost.x-target.board.x),label).toBeLessThanOrEqual(3);
    expect(Math.abs(ghost.y-target.board.y),label).toBeLessThanOrEqual(3);
    await page.mouse.up();
    await expect.poll(()=>page.evaluate(()=>window.__monoidGame.state().pieces.length),{timeout:8000}).toBe(target.pieces+1);
    await expect.poll(()=>page.evaluate(()=>window.__monoidGame.state().running),{timeout:8000}).toBe(false);
    await page.waitForTimeout(700);
    // A cleared round (or a MARKS plate) may cover the board: dismiss it
    // the way a player does before the next placement.
    for(let i=0;i<4;i++){
      const collect=page.locator('.markCollect,.marksCollect,#markCollect').first();
      if(await collect.isVisible().catch(()=>false)){await collect.click();await page.waitForTimeout(300);continue}
      const overlay=page.locator('#overlay.show');
      if(await overlay.isVisible().catch(()=>false)){
        const vp=page.viewportSize();
        await page.mouse.click(vp.width/2,Math.min(60,vp.height/6));
        await page.waitForTimeout(900);continue;
      }
      break;
    }
  };
  const geometry=()=>page.evaluate(()=>{
    const box=sel=>{const r=document.querySelector(sel).getBoundingClientRect();return{left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height}};
    const piece=document.querySelector('#board .piece')||document.querySelector('#hand .domino');
    return{rotation:document.documentElement.dataset.boardRotation,
      transform:getComputedStyle(document.getElementById('board')).transform,
      board:box('#board'),piece:piece?box('#board .piece'):null,
      target:box('#targetDetail'),score:box('#scoreDetail'),hand:box('#hand'),
      wordmark:box('#menuButton')};
  });

  await placeByFinger('portrait placement');
  const portrait=await geometry();
  expect(portrait.rotation).toBe('0');
  expect(portrait.board.width/portrait.board.height).toBeLessThan(0.8);

  await page.setViewportSize({width:844,height:390});
  await expect.poll(()=>page.evaluate(()=>document.documentElement.dataset.layout)).toBe('landscape');
  await page.waitForTimeout(500);
  const landscape=await geometry();
  expect(landscape.rotation).toBe('-90');
  expect(landscape.board.width/landscape.board.height).toBeGreaterThan(1.28);
  expect(landscape.board.width/landscape.board.height).toBeLessThan(1.38);
  // The placed domino's long axis swapped on screen: same tile, same
  // orientation in space, counter-rotated with the table.
  expect(Math.sign(portrait.piece.width-portrait.piece.height))
    .toBe(-Math.sign(landscape.piece.width-landscape.piece.height));
  expect(landscape.target.right).toBeLessThanOrEqual(landscape.board.left+1);
  expect(landscape.score.left).toBeGreaterThanOrEqual(landscape.board.right-1);
  expect(landscape.hand.top).toBeGreaterThanOrEqual(landscape.score.bottom-1);
  expect(landscape.wordmark.height).toBeGreaterThan(landscape.wordmark.width);

  await placeByFinger('landscape placement on rotated board');

  await page.setViewportSize({width:390,height:844});
  await expect.poll(()=>page.evaluate(()=>document.documentElement.dataset.layout)).toBe('portrait');
  await page.waitForTimeout(500);
  expect((await geometry()).rotation).toBe('0');
  await placeByFinger('portrait placement after rotating back');

  await page.setViewportSize({width:844,height:390});
  await expect.poll(()=>page.evaluate(()=>document.documentElement.dataset.layout)).toBe('landscape');
  await page.waitForTimeout(500);
  expect((await geometry()).rotation).toBe('-90');
  await placeByFinger('landscape placement after second rotation');
});

test('.30 table: identical board size across two turns, lane-balanced centre, no cover, no blink',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('http://127.0.0.1:4173/?qa=classic14&ci=1');
  await expect(page.locator('#board .piece').first()).toBeVisible();
  for(let i=0;i<3;i++){
    const start=page.getByRole('button',{name:/^(PLAY|CONTINUE|START)$/}).first();
    if(await start.isVisible().catch(()=>false)){await start.click();await page.waitForTimeout(350)}
  }
  const measure=()=>page.evaluate(()=>{
    const box=sel=>{const r=document.querySelector(sel).getBoundingClientRect();
      return{left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height}};
    const pip=document.querySelector('#board .pip').getBoundingClientRect();
    const spip=document.querySelector('#hand .spip')?.getBoundingClientRect();
    const board=document.getElementById('board');
    return{layout:document.documentElement.dataset.layout,
      rotation:document.documentElement.dataset.boardRotation,
      rotating:document.documentElement.dataset.rotating||null,
      coverCount:document.querySelectorAll('.monoidRotationCover').length,
      table:window.__monoidOrientation.tableRect(),
      board:box('#board'),boardLocal:[board.offsetWidth,board.offsetHeight],
      pip:{width:pip.width,height:pip.height},
      handPip:spip?{width:spip.width,height:spip.height}:null,
      domino:box('#hand .domino'),target:box('#targetDetail'),score:box('#scoreDetail'),
      hand:box('#hand'),wordmark:box('#menuButton'),handLabel:box('.handHeader>.label'),
      boardTransition:getComputedStyle(board).transitionProperty,
      innerWidth,innerHeight};
  });
  const portrait=await measure();
  expect(portrait.layout).toBe('portrait');
  expect(portrait.coverCount).toBe(0); // .28: no rotation cover at all
  expect(portrait.board.width).toBeGreaterThanOrEqual(360);
  expect(Math.abs(portrait.board.left-9)).toBeLessThanOrEqual(1);
  expect(Math.abs(portrait.board.top-178)).toBeLessThanOrEqual(1);
  expect(Math.abs(portrait.pip.width-portrait.pip.height)).toBeLessThanOrEqual(.1); // round
  expect(portrait.pip.width).toBeGreaterThanOrEqual(1.4);
  const portraitCx=portrait.board.left+portrait.board.width/2;
  const portraitCy=portrait.board.top+portrait.board.height/2;

  for(let turn=1;turn<=2;turn++){
    await page.setViewportSize({width:844,height:390});
    // First frame after the flip: the board already compensates the
    // browser turn at the lane-balanced centre, no cover, pip final.
    await expect.poll(()=>page.evaluate(()=>document.documentElement.dataset.layout)).toBe('landscape');
    const immediate=await measure();
    expect(immediate.coverCount,`turn ${turn} no cover`).toBe(0);
    expect(Math.abs(immediate.board.left-188),`turn ${turn} immediate left (124px Target lane)`).toBeLessThanOrEqual(1);
    expect(Math.abs(immediate.board.top-(portraitCx-portrait.board.width/2)),`turn ${turn} immediate top`).toBeLessThanOrEqual(1);
    await page.waitForTimeout(1000);
    const settled=await measure();
    expect(settled.rotating).toBeNull(); // transition freeze lifts
    expect(settled.coverCount).toBe(0);
    // Immediate rect is the settled rect: nothing drifts or blinks in.
    expect(Math.abs(immediate.board.left-settled.board.left)).toBeLessThanOrEqual(1);
    expect(Math.abs(immediate.board.top-settled.board.top)).toBeLessThanOrEqual(1);
    expect(Math.abs(immediate.board.width-settled.board.width)).toBeLessThanOrEqual(1);
    expect(Math.abs(immediate.board.height-settled.board.height)).toBeLessThanOrEqual(1);
    // Same geometry, clockwise turn: visual size swaps exactly, local
    // board size identical, centre shifted right for the Target lane.
    expect(Math.abs(settled.board.width-portrait.board.height)).toBeLessThanOrEqual(1);
    expect(Math.abs(settled.board.height-portrait.board.width)).toBeLessThanOrEqual(1);
    expect(Math.abs(settled.board.left+settled.board.width/2-436)).toBeLessThanOrEqual(1);
    expect(Math.abs(settled.board.top+settled.board.height/2-portraitCx)).toBeLessThanOrEqual(1);
    expect(settled.boardLocal).toEqual(portrait.boardLocal);
    expect(Math.abs(settled.table.width-portrait.table.width)).toBeLessThanOrEqual(.01);
    expect(Math.abs(settled.table.centerV-portrait.table.centerV)).toBeLessThanOrEqual(.01);
    // Pip size identical immediate vs settled and round in both.
    expect(Math.abs(immediate.pip.width-settled.pip.width)).toBeLessThanOrEqual(.05);
    expect(Math.abs(immediate.pip.height-settled.pip.height)).toBeLessThanOrEqual(.05);
    expect(Math.abs(settled.pip.width-settled.pip.height)).toBeLessThanOrEqual(.1);
    expect(Math.abs(settled.pip.width-portrait.pip.width)).toBeLessThanOrEqual(.05);
    // Board protagonist: fills the short side, cells match portrait.
    expect(settled.board.width).toBeGreaterThanOrEqual(480);
    expect(settled.board.height).toBeGreaterThanOrEqual(settled.innerHeight*.9);
    // Only the HUD rearranges, clear of the table on both sides.
    expect(settled.wordmark.height).toBeGreaterThan(settled.wordmark.width*2);
    expect(settled.target.right).toBeLessThanOrEqual(settled.board.left+1);
    expect(settled.score.left).toBeGreaterThanOrEqual(settled.board.right-1);
    expect(settled.hand.top).toBeGreaterThanOrEqual(settled.score.bottom-1);
    expect(settled.handLabel.height).toBeGreaterThan(settled.handLabel.width);
    expect(settled.handLabel.left).toBeGreaterThanOrEqual(settled.board.right-1);
    // Hand smaller (.30): 72x36 absolute, pips scale with the tile.
    expect(settled.domino.width).toBeGreaterThanOrEqual(68);
    expect(settled.domino.width).toBeLessThanOrEqual(76);
    expect(settled.domino.height).toBeGreaterThanOrEqual(34);
    expect(settled.domino.height).toBeLessThanOrEqual(38);
    expect(settled.handPip.width).toBeGreaterThanOrEqual(4.5);
    expect(Math.abs(settled.handPip.width-settled.handPip.height)).toBeLessThanOrEqual(.6);
    // The flip freezes transitions briefly, without any cover.
    const frozen=await page.evaluate(()=>{
      window.dispatchEvent(new Event('orientationchange'));
      return{rotating:document.documentElement.dataset.rotating||null,
        cover:document.querySelectorAll('.monoidRotationCover').length,
        transition:getComputedStyle(document.getElementById('board')).transitionProperty};
    });
    expect(frozen).toEqual({rotating:'1',cover:0,transition:'none'});
    await page.waitForTimeout(600);
    expect((await measure()).rotating).toBeNull();

    await page.setViewportSize({width:390,height:844});
    await expect.poll(()=>page.evaluate(()=>document.documentElement.dataset.layout)).toBe('portrait');
    await page.waitForTimeout(1000);
    const back=await measure();
    expect(back.rotating).toBeNull();
    expect(back.coverCount).toBe(0);
    // Portrait intact after every turn: same board rect and pip size.
    expect(Math.abs(back.board.left-portrait.board.left)).toBeLessThanOrEqual(1);
    expect(Math.abs(back.board.top-portrait.board.top)).toBeLessThanOrEqual(1);
    expect(Math.abs(back.board.width-portrait.board.width)).toBeLessThanOrEqual(1);
    expect(Math.abs(back.board.height-portrait.board.height)).toBeLessThanOrEqual(1);
    expect(Math.abs(back.pip.width-portrait.pip.width)).toBeLessThanOrEqual(.05);
    expect(back.domino.width).toBeLessThanOrEqual(32);
  }

  // Counter-clockwise turn (angle 270): same board size, and the
  // lane-balanced centre balances both HUD lanes in this direction.
  await page.evaluate(()=>{
    Object.defineProperty(window.screen,'orientation',
      {value:{angle:270,addEventListener(){}},configurable:true});
  });
  await page.setViewportSize({width:844,height:390});
  await expect.poll(()=>page.evaluate(()=>document.documentElement.dataset.layout)).toBe('landscape');
  await page.waitForTimeout(800);
  const ccw=await measure();
  expect(ccw.rotation).toBe('90');
  expect(ccw.coverCount).toBe(0);
  expect(Math.abs(ccw.board.width-portrait.board.height)).toBeLessThanOrEqual(1);
  expect(Math.abs(ccw.board.height-portrait.board.width)).toBeLessThanOrEqual(1);
  expect(Math.abs(ccw.board.left+ccw.board.width/2-436)).toBeLessThanOrEqual(1);
  expect(Math.abs(ccw.board.top+ccw.board.height/2-portraitCx)).toBeLessThanOrEqual(1);
  expect(ccw.boardLocal).toEqual(portrait.boardLocal);
  expect(ccw.target.right).toBeLessThanOrEqual(ccw.board.left+1);
  expect(ccw.score.left).toBeGreaterThanOrEqual(ccw.board.right-1);
  expect(ccw.handLabel.left).toBeGreaterThanOrEqual(ccw.board.right-1);
  expect(ccw.domino.width).toBeGreaterThanOrEqual(68);
  expect(ccw.domino.width).toBeLessThanOrEqual(76);

  // ADAPTER keeps its '?' in landscape.
  await page.locator('#shopButton').click();
  const question=page.locator('.adapterQuestion').first();
  await expect(question).toBeVisible();
  await expect(question).toHaveText('?');
});

test('.29 audit fixes: MOVES subtext whole inside its button and TO DRAW legible, both turns',async({page})=>{
  await page.addInitScript(()=>localStorage.setItem('iterion.entryBypass.v1','true'));
  await page.setViewportSize({width:844,height:390});
  await page.goto('http://127.0.0.1:4173/');
  await expect(page.locator('.app')).toBeVisible();
  const measure=()=>page.evaluate(()=>{
    const box=sel=>{const r=document.querySelector(sel).getBoundingClientRect();
      return{left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height}};
    const small=document.querySelector('#moveTool small'),range=document.createRange();
    range.selectNodeContents(small);const text=range.getBoundingClientRect();
    return{rotation:document.documentElement.dataset.boardRotation,board:box('#board'),
      move:box('#moveTool'),small:box('#moveTool small'),smallText:small.textContent,
      text:{left:text.left,right:text.right,top:text.top,bottom:text.bottom,width:text.width,height:text.height},
      handLabel:box('.handHeader>.label'),reserveStrong:box('#handReserveCount strong'),
      reserveSpan:box('#handReserveCount span'),
      reserveSpanText:document.querySelector('#handReserveCount span').textContent,
      hand:box('#hand'),innerHeight};
  });
  const checkHud=(m,label)=>{
    // Fixed table untouched by the .29 presentation fixes.
    expect(Math.abs(m.board.width-496),`${label} board width`).toBeLessThanOrEqual(1);
    expect(Math.abs(m.board.height-372),`${label} board height`).toBeLessThanOrEqual(1);
    expect(Math.abs(m.board.top-9),`${label} board top`).toBeLessThanOrEqual(1);
    // 'ADD +1 · 0' on one line, whole inside the MOVES button.
    expect(m.smallText).toMatch(/^ADD \+1 · \d+$/);
    expect(m.text.height,`${label} subtext one line`).toBeLessThan(14);
    expect(m.text.left,`${label} subtext left inside`).toBeGreaterThanOrEqual(m.move.left);
    expect(m.text.right,`${label} subtext right inside`).toBeLessThanOrEqual(m.move.right);
    expect(m.text.top,`${label} subtext top inside`).toBeGreaterThanOrEqual(m.move.top);
    expect(m.text.bottom,`${label} subtext bottom inside`).toBeLessThanOrEqual(m.move.bottom);
    // TO DRAW complete and legible under HAND: vertical, clear of the
    // board and of the hand tiles, inside the viewport.
    expect(m.reserveSpanText).toBe('TO DRAW');
    expect(m.reserveSpan.height,`${label} TO DRAW vertical`).toBeGreaterThan(m.reserveSpan.width*3);
    expect(m.reserveSpan.top,`${label} TO DRAW below count`).toBeGreaterThanOrEqual(m.reserveStrong.bottom-1);
    expect(m.reserveStrong.top,`${label} count below HAND`).toBeGreaterThanOrEqual(m.handLabel.bottom-1);
    expect(m.reserveSpan.left,`${label} TO DRAW clear of board`).toBeGreaterThanOrEqual(m.board.right-1);
    expect(m.reserveSpan.right,`${label} TO DRAW clear of hand`).toBeLessThanOrEqual(m.hand.left+1);
    expect(m.reserveSpan.bottom,`${label} TO DRAW in viewport`).toBeLessThanOrEqual(m.innerHeight);
  };
  await page.waitForTimeout(600);
  const cw=await measure();
  expect(cw.rotation).toBe('-90');
  expect(Math.abs(cw.board.left-188)).toBeLessThanOrEqual(1); // .30: 124px left lane
  checkHud(cw,'CW');
  // A two-digit owned count still fits the CW button whole.
  await page.evaluate(()=>{document.querySelector('#moveTool small').textContent='ADD +1 · 12'});
  const cwTwoDigit=await measure();
  expect(cwTwoDigit.text.right).toBeLessThanOrEqual(cwTwoDigit.move.right);
  expect(cwTwoDigit.text.left).toBeGreaterThanOrEqual(cwTwoDigit.move.left);
  expect(cwTwoDigit.text.bottom).toBeLessThanOrEqual(cwTwoDigit.move.bottom);

  await page.evaluate(()=>{
    Object.defineProperty(window.screen,'orientation',
      {value:{angle:270,addEventListener(){}},configurable:true});
  });
  await page.setViewportSize({width:390,height:844});
  await expect.poll(()=>page.evaluate(()=>document.documentElement.dataset.layout)).toBe('portrait');
  await page.setViewportSize({width:844,height:390});
  await expect.poll(()=>page.evaluate(()=>document.documentElement.dataset.layout)).toBe('landscape');
  await page.waitForTimeout(600);
  const ccw=await measure();
  expect(ccw.rotation).toBe('90');
  expect(Math.abs(ccw.board.left-188)).toBeLessThanOrEqual(1); // same balanced lane, other turn
  checkHud(ccw,'CCW');
});

test('.29 audit fix: ROUND COMPLETE card complete in landscape, TOTAL and TAP TO CONTINUE visible',async({page})=>{
  await page.setViewportSize({width:844,height:390});
  await page.addInitScript(()=>{localStorage.setItem('iterion.entryBypass.v1','true');let api;Object.defineProperty(window,'IterionGame',{configurable:true,get:()=>api,set:value=>{api={...value,createGame(E,options){const g=value.createGame(E,{...options,seed:71002,TARGETS:Array(15).fill(20)}),s=g.state();s.round=0;s.cleared=true;s.intermissionResolved=true;s.nextShopType='none';s.score=42;s.scoreExact='42';s.coins=12;s.wins=[{round:1,target:20,output:42,moves:1,reward:9,rewardBreakdown:{base:3,quick:1,exact:5,total:9},upgradeCoins:2}];s.events.push({type:'mint-coins',round:1,roundTurn:1,amount:1,coins:3});window.__rewardFixture=g;return g}}}})});
  await page.goto('http://127.0.0.1:4173/');
  await expect(page.locator('#overlayTitle')).toHaveText('ROUND COMPLETE');
  await expect(page.locator('.roundRewardRow')).toHaveCount(5); // fullest breakdown
  await page.locator('#overlayBody').click(); // finish the reveal cascade
  await expect(page.locator('.roundAdvanceModal')).toHaveClass(/roundRewardComplete/);
  const card=await page.evaluate(()=>{
    const box=sel=>{const r=document.querySelector(sel).getBoundingClientRect();
      return{left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height}};
    const body=document.getElementById('overlayBody');
    return{modal:box('.roundAdvanceModal'),score:box('.roundClearScore'),reward:box('.roundReward'),
      total:box('.roundRewardTotal'),hint:box('.roundAdvanceHint'),
      bodyScrollHeight:body.scrollHeight,bodyClientHeight:body.clientHeight,
      innerWidth,innerHeight};
  });
  // Whole card inside the short side, no scrolling to reach the foot.
  expect(card.modal.top).toBeGreaterThanOrEqual(0);
  expect(card.modal.bottom).toBeLessThanOrEqual(card.innerHeight);
  expect(card.modal.left).toBeGreaterThanOrEqual(0);
  expect(card.modal.right).toBeLessThanOrEqual(card.innerWidth);
  expect(card.bodyScrollHeight).toBeLessThanOrEqual(card.bodyClientHeight+1);
  // Recreated wide: Score left, EARNED right, hint across the foot.
  expect(card.reward.left).toBeGreaterThan(card.score.right);
  expect(card.total.bottom).toBeLessThanOrEqual(card.modal.bottom);
  expect(card.total.bottom).toBeLessThan(card.hint.top);
  expect(card.hint.bottom).toBeLessThanOrEqual(card.modal.bottom);
  await expect(page.locator('.roundRewardTotal')).toContainText('TOTAL');
  await expect(page.locator('.roundAdvanceHint')).toHaveText('TAP TO CONTINUE');
  // The tap still advances the round.
  await page.locator('#overlayBody').click();
  await expect.poll(()=>page.evaluate(()=>window.__rewardFixture.state().round)).toBe(1);
});

test('.30: clean star, Endless pause blur, buttons clear of board, menu aligned',async({page})=>{
  // Menu first (landscape): MONOID spans selector + actions, buttons
  // share the selector's top and bottom edges.
  await page.setViewportSize({width:956,height:440});
  await page.goto('http://127.0.0.1:4173/');
  await page.locator('#titleCard').click();
  await expect(page.locator('#gameSelection')).toBeVisible();
  await page.evaluate(()=>{
    const cont=document.getElementById('continueRun');cont.hidden=false;cont.textContent='CONTINUE RUN';
    document.getElementById('startRun').textContent='NEW RUN';
    const first=document.getElementById('firstRunChoice');if(first)first.hidden=true;
    const tut=document.getElementById('tutorialHubButton');if(tut)tut.hidden=false;
  });
  const menu=await page.evaluate(()=>{
    const box=id=>{const r=document.getElementById(id).getBoundingClientRect();
      return{left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height}};
    return{h1:box('selectionTitle'),carousel:box('modeCarouselFrame'),cont:box('continueRun'),
      start:box('startRun'),tut:box('tutorialHubButton'),collection:box('modCollectionSelectionButton'),
      font:parseFloat(getComputedStyle(document.getElementById('selectionTitle')).fontSize)};
  });
  expect(menu.font).toBeGreaterThanOrEqual(88); // mucho más grande que .29 (60px)
  expect(menu.h1.left).toBeLessThanOrEqual(menu.carousel.left+1);
  expect(menu.h1.right).toBeGreaterThanOrEqual(menu.cont.right-1); // abarca las dos áreas
  expect(Math.abs(menu.cont.top-menu.carousel.top)).toBeLessThanOrEqual(1);
  expect(Math.abs(menu.collection.bottom-menu.carousel.bottom)).toBeLessThanOrEqual(1);
  expect(menu.start.top).toBeGreaterThan(menu.cont.bottom);
  expect(menu.tut.top).toBeGreaterThan(menu.start.bottom);
  expect(menu.collection.top).toBeGreaterThan(menu.tut.bottom);

  // Game: left buttons whole and clear of the board, hand smaller.
  await page.locator('#startRun').click();
  await expect(page.locator('.app')).toBeVisible();
  const coach=page.locator('.boardCoachActions button').first();
  if(await coach.isVisible().catch(()=>false))await coach.click();
  const game=await page.evaluate(()=>{
    const box=sel=>{const r=document.querySelector(sel).getBoundingClientRect();
      return{left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height}};
    const hit=sel=>{const e=document.querySelector(sel),r=e.getBoundingClientRect();
      const found=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
      return found===e||e.contains(found)};
    // Clean star probe on a board piece, Full preview on.
    document.body.classList.add('collectorStars');
    const piece=document.querySelector('#board .piece')||document.querySelector('#hand .domino');
    const star=document.createElement('i');star.className='upgradeDot u3';star.textContent='★';
    piece.appendChild(star);
    const starStyle=getComputedStyle(star);
    return{board:box('#board'),move:box('#moveTool'),reroll:box('#reroll'),
      undo:box('#undoTool'),shop:box('#shopButton'),target:box('#targetDetail'),
      score:box('#scoreDetail'),domino:box('#hand .domino'),
      hits:{move:hit('#moveTool'),reroll:hit('#reroll'),shop:hit('#shopButton')},
      star:{bg:starStyle.backgroundColor,shadow:starStyle.textShadow,color:starStyle.color}};
  });
  for(const btn of [game.move,game.reroll,game.undo,game.shop]){
    expect(btn.right).toBeLessThanOrEqual(game.board.left+1); // nunca pisados
    expect(btn.width).toBeGreaterThanOrEqual(54);
  }
  expect(game.hits).toEqual({move:true,reroll:true,shop:true});
  expect(game.target.right).toBeLessThanOrEqual(game.board.left+1);
  expect(game.score.left).toBeGreaterThanOrEqual(game.board.right-1);
  expect(game.domino.width).toBeGreaterThanOrEqual(68);
  expect(game.domino.width).toBeLessThanOrEqual(76);
  expect(game.star.bg).toBe('rgba(0, 0, 0, 0)'); // estrella limpia, sin fondo claro
  expect(game.star.shadow).not.toBe('none'); // legible sobre la ficha

  // Endless pause: backdrop blurs the game so Danger Zone / DEV read.
  await page.evaluate(()=>document.body.classList.add('endlessPalette'));
  await page.locator('#menuButton').click();
  await expect(page.locator('#gameMenu')).toBeVisible();
  const pause=await page.evaluate(()=>{
    const menu=document.getElementById('gameMenu');
    const backdrop=getComputedStyle(menu,'::backdrop');
    const box=sel=>{const r=document.querySelector(sel).getBoundingClientRect();
      return{top:r.top,bottom:r.bottom,left:r.left,right:r.right}};
    return{filter:backdrop.backdropFilter||backdrop.webkitBackdropFilter||'',
      bg:backdrop.backgroundColor,danger:box('.pauseDanger'),dev:box('.pauseDev'),
      innerHeight,innerWidth};
  });
  expect(pause.filter).toContain('blur(16px)');
  expect(pause.danger.bottom).toBeLessThanOrEqual(pause.innerHeight);
  expect(pause.dev.bottom).toBeLessThanOrEqual(pause.innerHeight);
  await expect(page.locator('.pauseDanger')).toContainText('DANGER ZONE');
  await expect(page.locator('.pauseDev')).toContainText('DEV');
});

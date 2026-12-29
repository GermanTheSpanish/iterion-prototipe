const {test,expect}=require('@playwright/test');
const BASE='http://127.0.0.1:4173/';
const ACTIVE='iterion.activeRun.v1',MODE='iterion.activeRunMode.v1',LATEST='iterion.latestRun.v9';

async function seedRealSave(page){
  await page.goto(BASE);
  await page.evaluate(({ACTIVE,MODE,LATEST})=>{
    localStorage.clear();
    localStorage.setItem(ACTIVE,'REAL-SAVED-RUN-SENTINEL');
    localStorage.setItem(MODE,'classic');
    localStorage.setItem(LATEST,'REAL-LATEST-RUN-SENTINEL');
  },{ACTIVE,MODE,LATEST})
}
async function assertRealSaveSurvived(page){
  await page.goto(`${BASE}?verify-storage=1`);
  expect(await page.evaluate(key=>localStorage.getItem(key),ACTIVE)).toBe('REAL-SAVED-RUN-SENTINEL');
  expect(await page.evaluate(key=>localStorage.getItem(key),MODE)).toBe('classic');
  expect(await page.evaluate(key=>localStorage.getItem(key),LATEST)).toBe('REAL-LATEST-RUN-SENTINEL')
}
async function assertLateGameSurface(page,id,{expectZp=2,minPieces=19,minPower=5}={}){
  await expect(page.locator('body')).toHaveAttribute('data-qa-preset',id);
  await expect(page.locator('.app')).toBeVisible({timeout:12000});
  await expect.poll(()=>page.locator('#board .piece').count()).toBeGreaterThanOrEqual(minPieces);
  await expect(page.locator('#board .tileModMark.dd')).toHaveCount(1);
  await expect(page.locator('#board .tileModMark.de')).toHaveCount(1);
  await expect(page.locator('#board .tileModMark.zp')).toHaveCount(expectZp);
  expect(await page.locator('#board .circuitTile').count()).toBeGreaterThanOrEqual(3);
  expect(await page.locator('#board .powerTile').count()).toBeGreaterThanOrEqual(minPower);
  await expect(page.locator('#machineModStatus')).toBeVisible();
  expect(await page.locator('#machineModStatus').evaluate(el=>el.parentElement?.classList.contains('metaStrip'))).toBe(true);
  const statusBox=await page.locator('#machineModStatus').boundingBox(),roundBox=await page.locator('.roundMeta').boundingBox();
  expect(statusBox.x).toBeGreaterThan(roundBox.x+roundBox.width);
  const centering=await page.locator('.wordmark').evaluate(el=>{
    const box=el.getBoundingClientRect(),range=document.createRange();range.selectNodeContents(el);const glyphs=range.getBoundingClientRect(),centre=innerWidth/2;
    return{box:Math.abs(box.left+box.width/2-centre),glyphs:Math.abs(glyphs.left+glyphs.width/2-centre)}
  });
  expect(centering.box).toBeLessThan(1.25);expect(centering.glyphs).toBeLessThan(1.25);
  await page.locator('#menuButton').click();
  await expect(page.locator('.menuBuildStamp')).toContainText('build 20261225.16');
  await expect(page.locator('.qaPresetStamp')).toContainText('SAVED RUN SAFE');
  await page.locator('#closeMenu').click()
}

test('QA menu insertion ignores nested paragraph anchors',async({page})=>{
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.goto(BASE);
  const result=await page.evaluate(()=>{
    const menu=document.getElementById('gameMenu');
    menu.querySelector('#qaTestRunsButton')?.remove();
    document.getElementById('qaTestRunsDialog')?.remove();
    const hint=menu.querySelector(':scope > p');
    if(!hint)return{error:'missing direct menu hint'};
    const nested=document.createElement('section');nested.innerHTML='<p>Nested help paragraph</p>';
    menu.insertBefore(nested,hint);
    const installed=window.MonoidQaPresets.installMenuAccess(window);
    const button=menu.querySelector('#qaTestRunsButton');
    return{installed,buttonBeforeHint:button?.nextElementSibling===hint,nestedIntact:nested.querySelector('p')?.textContent==='Nested help paragraph'};
  });
  expect(result).toEqual({installed:true,buttonBeforeHint:true,nestedIntact:true});
  expect(errors).toEqual([]);
});

test('Classic R14 QA link exposes Phase A late-game states without touching the saved run',async({page},testInfo)=>{
  await page.setViewportSize({width:390,height:844});await seedRealSave(page);
  await page.goto(`${BASE}?qa=classic14&ci=1`);
  await assertLateGameSurface(page,'classic14',{expectZp:0,minPieces:30,minPower:2});
  await expect(page.locator('#roundstat')).toHaveText('14/15');await expect(page.locator('#stagestat')).toHaveText('5/5');
  await expect(page.locator('#target')).toHaveText('10B');await expect(page.locator('#score')).toHaveText('0');
  expect(await page.evaluate(()=>window.__monoidGame.state().endlessMode)).toBe(false);
  expect(await page.evaluate(()=>window.__monoidQa?.sourceRunId)).toBe('mu66e4fp-116me8o');
  expect(await page.evaluate(()=>({pieces:window.__monoidGame.state().pieces.length,best:window.__monoidGame.state().best,coins:window.__monoidGame.state().coins,inflation:window.__monoidGame.state().inflation,hand:window.__monoidGame.state().hand.map(t=>t.id)}))).toEqual({pieces:30,best:57863119300,coins:165,inflation:8,hand:['g2-d0-2','g2-d0-1','g2-d1-3','g2-d1-1','g2-d1-5']});
  expect(await page.evaluate(()=>window.__monoidActiveMode)).toBe('classic');
  await page.screenshot({path:testInfo.outputPath('qa-classic-r14.png'),fullPage:true});
  await assertRealSaveSurvived(page)
});

test('Endless R16 QA link keeps the base board and POWER x3 inside Classic progression',async({page},testInfo)=>{
  await page.setViewportSize({width:390,height:844});await seedRealSave(page);
  await page.goto(`${BASE}?qa=infinite16&ci=1`);
  await assertLateGameSurface(page,'infinite16');
  await expect(page.locator('#roundstat')).toHaveText('16/∞');await expect(page.locator('#stagestat')).toHaveText('6/∞');
  await expect(page.locator('#target')).toHaveText('250B');await expect(page.locator('#score')).toHaveText('125B');
  await expect(page.locator('body')).toHaveClass(/endlessPalette/);
  await expect.poll(()=>page.locator('body').evaluate(el=>getComputedStyle(el).backgroundColor)).toBe('rgb(41, 41, 39)');
  await expect.poll(()=>page.evaluate(()=>{const body=getComputedStyle(document.body).backgroundColor,root=getComputedStyle(document.documentElement).backgroundColor,theme=document.querySelector('meta[name="theme-color"]')?.content,tint=getComputedStyle(document.getElementById('systemChromeTint')).backgroundColor;return root===body&&theme===body&&tint===body})).toBe(true);
  expect(await page.evaluate(()=>({mode:window.__monoidGame.state().gameMode,model:window.__monoidGame.state().scoringModel??null,active:window.__monoidActiveMode,generation:window.__monoidGame.state().setGeneration,board:window.__monoidGame.snapshot().boardSize}))).toEqual({mode:'classic',model:null,active:'classic',generation:3,board:{width:30,height:40}});
  expect(await page.locator('#board .power3').count()).toBeGreaterThanOrEqual(5);
  const normalPower=page.locator('#board .power3:not(.circuitTile)').first();
  const circuitPower=page.locator('#board .power3.circuitTile').first();
  if(await normalPower.count()){
    expect(await normalPower.evaluate(el=>getComputedStyle(el,'::before').backgroundColor)).toBe('rgb(197, 183, 128)');
    expect(await normalPower.locator('.pip').first().evaluate(el=>getComputedStyle(el).backgroundColor)).toBe('rgb(23, 23, 23)')
  }
  if(await circuitPower.count()){
    expect(await circuitPower.evaluate(el=>getComputedStyle(el).backgroundColor)).toBe('rgb(56, 48, 23)')
  }
  await page.screenshot({path:testInfo.outputPath('qa-endless-r16.png'),fullPage:true});
  await assertRealSaveSurvived(page)
});


test('Germán Run #9 checkpoint resumes the real machine at Endless start without touching the saved run',async({page},testInfo)=>{
  await page.setViewportSize({width:390,height:844});await seedRealSave(page);
  await page.goto(`${BASE}?qa=german9Endless&ci=1`);
  await expect(page.locator('body')).toHaveAttribute('data-qa-preset','german9Endless');
  await expect(page.locator('.app')).toBeVisible({timeout:12000});
  await expect(page.locator('#board .piece')).toHaveCount(33);
  await expect(page.locator('#roundstat')).toHaveText('16/∞');await expect(page.locator('#stagestat')).toHaveText('6/∞');
  await expect(page.locator('#stageRound')).toContainText('ENDLESS');await expect(page.locator('#target')).toHaveText('250B');await expect(page.locator('#score')).toHaveText('0');
  await expect(page.locator('#board .tileModMark.zp')).toHaveCount(1);
  await expect(page.locator('#board .tileModMark.br')).toHaveCount(1);
  await expect(page.locator('#board .tileModMark.bo')).toHaveCount(1);
  await expect(page.locator('#board .tileModMark.sw')).toHaveCount(0);
  await expect(page.locator('#board .tileModMark.fd')).toHaveCount(1);
  await expect(page.locator('#board .circuitTile')).toHaveCount(3);
  expect(await page.locator('#board .power2').count()).toBeGreaterThanOrEqual(5);
  await expect(page.locator('#machineModStatus')).toBeHidden();
  const state=await page.evaluate(()=>{const g=window.__monoidGame,s=g.state(),x=g.snapshot();return{mode:s.gameMode,source:window.__monoidQa?.sourceRunId,pieces:s.pieces.length,hand:s.hand.map(t=>t.id),coins:s.coins,inflation:s.inflation,markets:s.marketCount,board:x.boardSize,phase:x.endless.phase,generation:s.setGeneration}});
  expect(state).toEqual({mode:'classic',source:'mudyrg2r-1960frf',pieces:33,hand:['g2-d1-6','g2-d0-5','g2-d0-6','g2-d1-2','g2-d4-5'],coins:35,inflation:9,markets:5,board:{width:30,height:40},phase:'endless',generation:2});
  await page.locator('#menuButton').click();await expect(page.locator('.qaPresetStamp')).toContainText('SAVED RUN SAFE');await page.locator('#closeMenu').click();
  await page.screenshot({path:testInfo.outputPath('qa-german-run9-endless-start.png'),fullPage:true});
  await assertRealSaveSurvived(page)
});


test('Klaus original 84-tile machine opens on the first Ouroboros R49 screen without touching the saved run',async({page},testInfo)=>{
  await page.setViewportSize({width:390,height:844});await seedRealSave(page);
  await page.goto(`${BASE}?qa=klausOuroboros&ci=1`);
  await expect(page.locator('body')).toHaveAttribute('data-qa-preset','klausOuroboros');
  await expect(page.locator('.app')).toBeVisible({timeout:15000});
  await expect(page.locator('#board .piece')).toHaveCount(84);
  await expect(page.locator('#stageRound')).toContainText('OUROBOROS');
  await expect(page.locator('#board .power3')).toHaveCount(28);
  await expect(page.locator('#hand .ouroborosFire')).toBeVisible();
  await expect(page.locator('#hand .ouroborosRebuildUndo')).toBeDisabled();
  const game=await page.evaluate(()=>{
    const g=window.__monoidGame,s=g.state(),snap=g.snapshot();
    return{runId:s.runId,source:window.__monoidQa?.sourceRunId,round:snap.round.index,
      stage:snap.stage.index,turn:s.turn,roundTurn:s.roundTurn,phase:snap.endless.phase,
      board:snap.boardSize,score:s.score,coins:s.coins,inflation:s.inflation,
      generation:s.setGeneration,hand:s.hand.length,available:g.availableTileCount(),
      fireEvents:s.events.filter(e=>e.type==='ouroboros-fire').length,
      preRebuild:s.pieces.find(p=>p.tile.id==='g3-d0-5')?.cubes[0]};
  });
  expect(game).toEqual(expect.objectContaining({
    runId:'qa-mv1hi61f-r68xcg-ouroboros',source:'mv1hi61f-r68xcg',
    round:49,stage:17,turn:84,roundTurn:0,phase:'ouroboros',
    board:{width:45,height:60},score:0,coins:163,inflation:16,
    generation:3,hand:0,available:0,fireEvents:0,
    preRebuild:expect.objectContaining({x:38,y:4})
  }));
  await page.locator('#menuButton').click();
  await expect(page.locator('.qaPresetStamp')).toContainText('SAVED RUN SAFE');
  await page.locator('#closeMenu').click();
  await page.screenshot({path:testInfo.outputPath('qa-klaus-ouroboros-first-screen.png'),fullPage:true});
  await assertRealSaveSurvived(page)
});

test('PWA menu opens QA test runs and returns to the untouched saved run',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.addInitScript(()=>localStorage.setItem('monoid.firstRunBriefing.v1','seen'));
  await page.goto(BASE);await page.locator('#titleCard').click();await page.locator('#startRun').click();
  const savedBefore=await page.evaluate(()=>localStorage.getItem('iterion.activeRun.v1'));
  expect(savedBefore).toBeTruthy();
  await page.locator('#menuButton').click();
  await page.locator('#menuGroupSystem').click();await expect(page.locator('#qaTestRunsButton')).toBeVisible();
  await page.locator('#qaTestRunsButton').click();
  await expect(page.locator('#qaTestRunsDialog')).toBeVisible();
  await expect(page.locator('#qaTestRunsDialog')).toContainText('CLASSIC · ROUND 14');
  await expect(page.locator('#qaTestRunsDialog')).toContainText('ENDLESS · ROUND 16');
  await expect(page.locator('#qaTestRunsDialog')).toContainText('GERMÁN RUN #9 · ENDLESS START');
  await expect(page.locator('#qaTestRunsDialog')).toContainText('KLAUS · OUROBOROS START');
  await page.locator('[data-qa-preset="classic14"]').click();
  await expect(page.locator('body')).toHaveAttribute('data-qa-preset','classic14',{timeout:12000});
  expect(await page.evaluate(()=>window.__monoidQa?.savedRunProtected)).toBe(true);
  expect(await page.evaluate(()=>window.__monoidQa?.originalStorage?.['iterion.activeRun.v1'])).toBe(savedBefore);
  await page.locator('#menuButton').click();await page.locator('#menuGroupSystem').click();await page.locator('#qaTestRunsButton').click();
  await expect(page.locator('[data-qa-return]')).toBeVisible();
  await page.locator('[data-qa-return]').click();
  await expect.poll(()=>new URL(page.url()).searchParams.has('qa'),{timeout:12000}).toBe(false);
  await expect(page.locator('.app')).toBeVisible({timeout:12000});
  await expect(page.locator('body')).not.toHaveAttribute('data-qa-preset',/.+/);
  expect(await page.evaluate(()=>localStorage.getItem('iterion.activeRun.v1'))).toBe(savedBefore)
});

test('Quantum QA preset shows exactly five physical port terminals on the saved-run-safe machine',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('http://127.0.0.1:4173/?qa=quantumNetwork&ci=1');
  await expect(page.locator('body')).toHaveAttribute('data-qa-preset','quantumNetwork');
  await expect.poll(()=>page.locator('#board .piece').count()).toBeGreaterThanOrEqual(30);
  await expect(page.locator('#board .tileModMark.zp')).toHaveCount(2);
  await expect(page.locator('#board .tileModMark.qp')).toHaveCount(3);
  const stamps=await page.locator('#board .piece[data-tile-id]').evaluateAll(items=>items.map(x=>x.dataset.tileId));
  expect(new Set(stamps).size).toBe(stamps.length);
});


test('Germán Peaks R40 last Golden tile starts Ouroboros with three untouched FIRE attempts',async({page})=>{
  await page.setViewportSize({width:390,height:844});await seedRealSave(page);
  await page.goto(`${BASE}?qa=germanPeaksR40&ci=1`);
  await expect(page.locator('body')).toHaveAttribute('data-qa-preset','germanPeaksR40');
  await expect(page.locator('.app')).toBeVisible({timeout:15000});
  await expect(page.locator('#board .piece')).toHaveCount(84);
  const result=await page.evaluate(()=>{
    const game=window.__monoidGame,s=game.state(),target={x:8,y:46,z:0,rr:0};
    const initial={mode:s.gameMode,round:s.round+1,roundTurn:s.roundTurn,pieces:s.pieces.length,
      available:game.availableTileCount(),hand:s.hand.filter(Boolean).map(t=>t.id),
      source:window.__monoidQa.sourceRunId,unique:new Set(s.pieces.map(p=>p.tile.id)).size};
    const legal=game.candidatesForIndex(0).some(p=>p.x===8&&p.y===46&&p.rr===0);
    const ctx=game.beginPlacement(0,target);
    if(!ctx.ok)return{initial,legal,error:ctx.reason};
    const finish=game.finishPlacement(ctx),after=game.state();
    const saved=game.exportState(),reloaded=game.restoreState(saved),again=game.state();
    return{initial,legal,finish:{blocked:finish.blocked,failureReason:finish.failureReason},
      after:{mode:after.ouroborosMode,pending:after.ouroborosPending,roundTurn:after.roundTurn,
        fires:after.ouroborosFiresUsed,available:game.availableTileCount(),pieces:after.pieces.length,
        blocked:after.blocked,fireEvents:after.events.filter(e=>e.type==='ouroboros-fire').length,
        transitions:after.events.filter(e=>e.type==='ouroboros-start').length},
      reloaded,firesAfterRestore:again.ouroborosFiresUsed}
  });
  expect(result.error).toBeUndefined();
  expect(result.initial).toEqual({mode:'peaks',round:40,roundTurn:6,pieces:84,available:1,
    hand:['g3-d0-3'],source:'mve9wej9-1hqze01',unique:84});
  expect(result.legal).toBe(true);
  expect(result.after).toEqual({mode:true,pending:false,roundTurn:0,fires:0,available:0,
    pieces:85,blocked:false,fireEvents:0,transitions:1});
  expect(result.finish.failureReason).toBeNull();
  expect(result.reloaded).toBe(true);expect(result.firesAfterRestore).toBe(0);
  await assertRealSaveSurvived(page)
});

test('KNOT Market QA preset renders card diagram and inspector; START pill has contrast',async({page})=>{
  await page.setViewportSize({width:390,height:844});await seedRealSave(page);
  await page.evaluate(()=>{for(const k of Object.keys(localStorage))if(k.includes('firstRunBriefing'))localStorage.setItem(k,'seen');localStorage.setItem('monoid.firstRunBriefing.v1','seen')});
  await page.goto(`${BASE}?qa=knotMarket&ci=1`);
  await expect(page.locator('body')).toHaveAttribute('data-qa-preset','knotMarket');
  const knotCard=page.locator('[data-market-inspect="knot"], .marketCard:has-text("KNOT")').first();
  await expect(knotCard).toBeVisible({timeout:12000});
  await expect(page.locator('[data-diagram="knot"]').first()).toBeVisible();
  // START pill: computed background must contrast with its text (not white-on-white)
  const contrast=await page.evaluate(()=>{
    const sheet=document.createElement('div');sheet.className='chainSheet';
    const node=document.createElement('div');node.className='chainNode chainStart';node.textContent='START 5|6 value 7';
    sheet.appendChild(node);document.body.appendChild(sheet);
    const cs=getComputedStyle(node),out={bg:cs.backgroundColor,color:cs.color};
    sheet.remove();return out;
  });
  expect(contrast.bg).not.toBe(contrast.color);
  expect(contrast.bg).not.toBe('rgb(251, 250, 246)');
  await knotCard.click();
  await expect(page.locator('[data-diagram="knot"]').last()).toBeVisible();
});

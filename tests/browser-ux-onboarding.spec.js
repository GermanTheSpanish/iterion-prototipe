const {test,expect}=require('@playwright/test');
async function openHelp(page){await page.locator('#menuButton').click();await page.locator('#menuHelpButton').click()}

async function enterSelection(page){await page.goto('http://127.0.0.1:4173/');await page.locator('#titleCard').click();await expect(page.locator('#gameSelection')).toBeVisible()}
async function openTutorialHub(page){const persistent=page.locator('#tutorialHubButton');if(await persistent.isVisible())await persistent.click();else await page.locator('#learnMonoid').click();await expect(page.locator('#tutorialHub')).toBeVisible()}
async function startTutorialFromHub(page,kind){await openTutorialHub(page);await page.locator(`#tutorialHub [data-tutorial="${kind}"]`).click()}
async function assertNoPageScroll(page){expect(await page.evaluate(()=>document.documentElement.scrollHeight<=innerHeight&&document.documentElement.scrollWidth<=innerWidth)).toBe(true)}
async function assertCommerceIsDedicatedOverlay(page){const contained=await page.evaluate(()=>{const m=document.querySelector('.commerceModal').getBoundingClientRect(),b=document.querySelector('.boardShell').getBoundingClientRect();return m.left>=b.left-1&&m.right<=b.right+1&&m.top>=b.top-1&&m.bottom<=b.bottom+1});expect(contained).toBe(false);await expect(page.locator('body')).not.toHaveClass(/monoidCommerceActive/)}
async function finishUiTour(page){await expect.poll(()=>page.evaluate(()=>window.__monoidUx?.mode)).toBe('tutorial')}

async function assertCoachFitsAndButtonsHit(page){
  const report=await page.evaluate(()=>{
    const card=document.querySelector('#monoidBoardCoach .boardCoachCard');
    const buttons=[...card.querySelectorAll('.boardCoachActions button')];
    const cr=card.getBoundingClientRect();
    return{scrollHeight:card.scrollHeight,clientHeight:card.clientHeight,
      buttons:buttons.map(b=>{const r=b.getBoundingClientRect(),hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
        return{text:b.textContent.trim(),inside:r.top>=cr.top-1&&r.bottom<=cr.bottom+1&&r.left>=cr.left-1&&r.right<=cr.right+1,hit:hit===b||b.contains(hit)}})};
  });
  expect(report.scrollHeight).toBeLessThanOrEqual(report.clientHeight+1);
  for(const b of report.buttons){expect(b.inside,b.text+' inside card').toBe(true);expect(b.hit,b.text+' hit-test centre').toBe(true)}
}

async function assertTutorialHandGuidance(page){await expect(page.locator('#hand .tile')).toHaveCount(1);await expect(page.locator('#hand .tile').first()).toBeEnabled()}

async function dropCurrentTutorialTile(page,candidateIndex=0){
  const tile=page.locator('#hand .tile').first(),box=await tile.boundingBox();expect(box).toBeTruthy();
  const target=await page.evaluate(index=>{const g=window.__monoidGame,E=window.IterionEngine,D=window.IterionData,t=g.state().hand[0],all=g.candidatesForIndex(0),c=all[Math.max(0,Math.min(all.length-1,index))],r=document.querySelector('#board').getBoundingClientRect();if(!t||!c)return null;const p=E.pieceFrom(t,c.x,c.y,0,c.rr,-1);return{x:r.left+((p.rect.minx+p.rect.maxx)/2/E.G)*r.width,y:r.top+((p.rect.miny+p.rect.maxy)/2/E.H)*r.height+(D.DRAG_Y_OFFSET||0)}},candidateIndex);
  expect(target).toBeTruthy();const sx=box.x+box.width/2,sy=box.y+box.height/2;await page.mouse.move(sx,sy);await page.mouse.down();await page.mouse.move(sx+18,sy,{steps:2});await page.mouse.move(target.x,target.y,{steps:6});await page.mouse.up()
}
async function placeCurrentTutorialTile(page,candidateIndex=0){const before=await page.evaluate(()=>window.__monoidGame.state().turn);await dropCurrentTutorialTile(page,candidateIndex);await expect.poll(()=>page.evaluate(()=>window.__monoidGame.state().turn),{timeout:12000}).toBe(before+1);await expect.poll(()=>page.evaluate(()=>window.__monoidGame.state().running),{timeout:12000}).toBe(false)}

async function chooseCandidateMatching(page,predicateSource){
  return page.evaluate(source=>{const g=window.__monoidGame,E=window.IterionEngine,D=window.IterionData,s=g.state(),tile=s.hand[0],cs=g.candidatesForIndex(0),fn=new Function('c','n','g','E','D','s','tile',`return (${source});`);for(let n=0;n<cs.length;n++)if(fn(cs[n],n,g,E,D,s,tile))return n;return-1},predicateSource)
}

test('BASICS starts by doing and exposes every canonical root placement',async({page})=>{
  await page.setViewportSize({width:390,height:844});await enterSelection(page);await expect(page.locator('#learnMonoid')).toBeVisible();await expect(page.locator('#learnMonoid')).toHaveText('TUTORIALS');await expect(page.locator('#tutorialHubButton')).toBeHidden();await expect(page.locator('#systemsTutorial')).toBeHidden();await startTutorialFromHub(page,'basics');
  await expect.poll(()=>page.evaluate(()=>window.__monoidUx?.mode)).toBe('tutorial');
  await expect(page.locator('#monoidBoardCoach h2')).toHaveText('THE FIRST TILE');await expect(page.locator('#monoidBoardCoach')).toContainText('shake left–right to rotate');await assertTutorialHandGuidance(page);await assertCoachFitsAndButtonsHit(page);const handCentre=await page.evaluate(()=>{const t=document.querySelector('#hand .tile').getBoundingClientRect();return{x:t.left+t.width/2,bottomGap:innerHeight-t.bottom}});expect(Math.abs(handCentre.x-195)).toBeLessThan(24);expect(handCentre.bottomGap).toBeGreaterThan(16);
  const rootCandidates=await page.evaluate(()=>window.__monoidGame.candidatesForIndex(0).length);expect(rootCandidates).toBeGreaterThan(20);
  const originalRR=await page.evaluate(()=>window.__monoidGame.state().rootRR);await page.evaluate(()=>{window.__monoidGame.rotateRoot();document.body.dataset.rotationProbe=String(Date.now())});await expect.poll(()=>page.evaluate(()=>window.__monoidUx?.rotationSeen)).toBe(true);await expect(page.locator('#monoidBoardCoach')).toContainText('Rotated. Now place the Double anywhere.');expect(await page.evaluate(()=>window.__monoidGame.state().rootRR)).not.toBe(originalRR);
  await placeCurrentTutorialTile(page,Math.max(0,rootCandidates-3));expect(await page.evaluate(()=>window.__monoidGame.state().pieces.length)).toBe(1);await assertNoPageScroll(page)
});

test('BASICS keeps placements canonical while teaching Zero, rebound and T-Split without hidden coordinates',async({page})=>{
  await page.setViewportSize({width:390,height:844});await enterSelection(page);await startTutorialFromHub(page,'basics');await finishUiTour(page);
  // Every step exposes the canonical candidate set for the active physical tile; only the other hand tiles are tutorial-locked.
  for(let i=0;i<4;i++){await assertTutorialHandGuidance(page);expect(await page.evaluate(()=>window.__monoidGame.candidatesForIndex(0).length)).toBeGreaterThan(0);await placeCurrentTutorialTile(page)}
  await expect.poll(()=>page.evaluate(()=>window.__monoidFlow?.tutorialStep)).toBe(4);await expect(page.locator('#monoidBoardCoach h2')).toHaveText('BUILD FROM THE OTHER END');
  const reboundCount=await page.evaluate(()=>window.__monoidGame.candidatesForIndex(0).length);expect(reboundCount).toBeGreaterThan(0);await placeCurrentTutorialTile(page);
  await expect.poll(()=>page.evaluate(()=>window.__monoidFlow?.tutorialStep)).toBe(5);await expect(page.locator('#monoidBoardCoach h2')).toHaveText('MAKE IT LONGER');expect(await page.evaluate(()=>window.__monoidGame.candidatesForIndex(0).length)).toBeGreaterThan(0);await placeCurrentTutorialTile(page);
  await expect(page.locator('#monoidBoardCoach h2')).toHaveText('T-SPLIT');await expect(page.locator('#monoidBoardCoach')).toContainText('7/7');expect(await page.evaluate(()=>window.__monoidGame.candidatesForIndex(0).length)).toBeGreaterThan(0);await placeCurrentTutorialTile(page);
  await expect(page.locator('#overlayTitle')).toHaveText('TILE SHOP');expect(await page.evaluate(()=>window.__monoidGame.state().pieces.length)).toBe(7);await assertCommerceIsDedicatedOverlay(page);await expect(page.locator('.randomCompactOffer')).toHaveCount(0);await expect(page.locator('.adapterShopOffer')).toBeVisible();await expect(page.locator('#nextGameMechanicsFromBasics')).toBeVisible();await expect(page.locator('#nextGameMechanicsFromBasics')).toHaveText('NEXT · GAME MECHANICS')
});

test('SYSTEMS starts from a prepared real machine and teaches Circuit, Mod and POWER in sequence',async({page})=>{
  await page.setViewportSize({width:390,height:844});await enterSelection(page);await startTutorialFromHub(page,'systems');
  await expect.poll(()=>page.evaluate(()=>window.__monoidUx?.tutorialKind)).toBe('systems');await expect.poll(()=>page.evaluate(()=>window.__monoidUx?.systemsPhase)).toBe('circuit');await expect(page.locator('#monoidBoardCoach h2')).toHaveText('CIRCUITS');const circuitLayout=await page.evaluate(()=>{const card=document.querySelector('#monoidBoardCoach .boardCoachCard').getBoundingClientRect(),board=document.querySelector('#board').getBoundingClientRect();return{coachBottom:card.bottom,boardTop:board.top}});expect(circuitLayout.coachBottom).toBeLessThanOrEqual(circuitLayout.boardTop+1);
  const fixture=await page.evaluate(()=>{const s=window.__monoidGame.state();return{pieces:s.pieces.length,pending:s.pendingCircuit&&{size:s.pendingCircuit.size,reward:s.pendingCircuit.reward,eligible:s.pendingCircuit.eligibleTileIds.length},power:s.hand[0]&&{id:s.hand[0].id,m:s.hand[0].powerMultiplier},mods:s.mods.slice()}});
  expect(fixture.pieces).toBe(4);expect(fixture.pending.size).toBe(4);expect(fixture.pending.eligible).toBeGreaterThan(0);expect(fixture.mods).toContain('long-run');expect(fixture.power).toEqual({id:'g2-d1-2',m:2});
  await page.locator('#board .circuitEligible').first().click();await expect.poll(()=>page.evaluate(()=>window.__monoidUx?.systemsPhase)).toBe('mod');await expect(page.locator('#monoidBoardCoach h2')).toHaveText('MACHINE MODIFIERS');expect(await page.evaluate(()=>Object.keys(window.__monoidGame.state().circuitRanks).length)).toBeGreaterThan(0);await expect(page.locator('#machineModStatus')).toBeVisible();await expect(page.locator('#machineModStatus')).toContainText('COLLECTOR');expect(await page.evaluate(()=>window.__monoidGame.state().pieces.filter(p=>p.tile.upgrade>0).length)).toBeGreaterThan(0);await expect(page.locator('#monoidBoardCoach')).toContainText('coloured lines');await assertCoachFitsAndButtonsHit(page);
  await page.locator('[data-ux-action="systems-next"]').click();await expect.poll(()=>page.evaluate(()=>window.__monoidUx?.systemsPhase)).toBe('power');await expect(page.locator('#monoidBoardCoach h2')).toHaveText('POWER');await expect(page.locator('#monoidBoardCoach')).toContainText('counts twice as much');await assertTutorialHandGuidance(page);expect(await page.evaluate(()=>window.__monoidGame.candidatesForIndex(0).length)).toBeGreaterThan(0);
  await placeCurrentTutorialTile(page);await expect.poll(()=>page.evaluate(()=>window.__monoidUx?.systemsPhase)).toBe('complete');await expect(page.locator('#monoidBoardCoach h2')).toHaveText('MACHINE EVOLUTION');expect(await page.evaluate(()=>window.__monoidGame.state().pieces.some(p=>p.tile.id==='g2-d1-2'&&p.tile.powerMultiplier===2))).toBe(true);await expect(page.locator('#nextModifiersTutorial')).toBeVisible();await assertCoachFitsAndButtonsHit(page);
  await page.locator('[data-ux-action="systems-finish"]').click();await expect(page.locator('#gameSelection')).toBeVisible();await assertNoPageScroll(page)
});

test('SYSTEMS sandbox never overwrites a saved normal run',async({page})=>{
  await page.setViewportSize({width:390,height:844});await enterSelection(page);await page.locator('#startRun').click();if(await page.locator('[data-ux-action="start-first"]').isVisible())await page.locator('[data-ux-action="start-first"]').click();
  const saved=await page.evaluate(()=>localStorage.getItem('iterion.activeRun.v1'));await page.reload();await page.locator('#titleCard').click();await expect(page.locator('#gameSelection')).toBeVisible();await startTutorialFromHub(page,'systems');await expect.poll(()=>page.evaluate(()=>window.__monoidUx?.tutorialKind)).toBe('systems');expect(await page.evaluate(()=>localStorage.getItem('iterion.activeRun.v1'))).toBe(saved);await page.locator('#leaveTutorial').click();await expect(page.locator('#gameSelection')).toBeVisible();expect(await page.evaluate(()=>localStorage.getItem('iterion.activeRun.v1'))).toBe(saved)
});

test('first real run briefing is board-led, state-neutral and shown once',async({page})=>{
  await page.setViewportSize({width:375,height:667});await enterSelection(page);await page.locator('#startRun').click();await expect.poll(()=>page.evaluate(()=>window.__monoidUx?.mode)).toBe('firstBrief');await expect(page.locator('#monoidBoardCoach')).toContainText('BUILD A MACHINE');await expect(page.locator('#monoidBoardCoach')).toContainText('Hold any TILE to INSPECT it.');const before=await page.evaluate(()=>window.__monoidGame.exportState());await page.locator('[data-ux-action="start-first"]').click();await expect(page.locator('#monoidBoardCoach')).toBeHidden();expect(await page.evaluate(()=>window.__monoidGame.exportState())).toEqual(before);expect(await page.evaluate(()=>localStorage.getItem('monoid.firstRunBriefing.v1'))).toBe('seen')
});


test('The Eyes mode onboarding uses reveal, orientation, discovery and payoff once',async({page})=>{
  await page.setViewportSize({width:375,height:667});
  await page.addInitScript(()=>{localStorage.setItem('monoid.firstRunBriefing.v1','seen');localStorage.removeItem('monoid.modeOnboarding.v1');localStorage.removeItem('monoid.modeIntro.v2')});
  await enterSelection(page);await page.evaluate(()=>window.__monoidModes.select(1));await page.locator('#startRun').click();
  await expect.poll(()=>page.evaluate(()=>window.__monoidUx?.mode)).toBe('modeReveal');
  await expect(page.locator('#monoidBoardCoach')).toContainText('THE EYES');
  await expect(page.locator('#monoidBoardCoach')).toContainText('Signal starts at 6.');
  await expect(page.locator('#monoidBoardCoach')).toContainText('Cores add to it.');
  const before=await page.evaluate(()=>window.__monoidGame.exportState());
  await page.locator('[data-ux-action="start-mode"]').click();
  expect(await page.evaluate(()=>window.__monoidGame.exportState())).toEqual(before);
  await expect.poll(()=>page.evaluate(()=>window.__monoidUx?.mode)).toBe('modeOrient');
  await expect(page.locator('#monoidBoardCoach h2')).toHaveText('REACH A CORE');
  await expect(page.locator('#monoidBoardCoach')).toContainText('Reach a Core before the Signal dies.');
  await expect(page.locator('body')).toHaveClass(/monoidModeOrientActive/);
  await expect(page.locator('#board .coreNode.modeOnboardingCore')).toHaveCount(2);
  const coreChargeBadges=page.locator('#board .coreNode.modeOnboardingCore .modeOnboardingCoreCharge');
  await expect(coreChargeBadges).toHaveCount(2);expect(await coreChargeBadges.locator('b').allTextContents()).toEqual(['+6','+6']);
  await page.waitForTimeout(4200);await expect.poll(()=>page.evaluate(()=>window.__monoidUx?.mode)).toBe('modeOrient');await page.locator('[data-ux-action="dismiss-coach"]').click();await expect.poll(()=>page.evaluate(()=>window.__monoidUx?.mode)).toBe('idle');
  await expect(page.locator('body')).not.toHaveClass(/monoidModeOrientActive/);
  await expect(page.locator('#board .modeOnboardingCoreCharge')).toHaveCount(0);

  const activation=await page.evaluate(()=>{const g=window.__monoidGame,s=g.state(),core=s.cores[0];s.events.push({turn:1,mode:'placement',signal:{activations:[{coreId:core.id,role:'lead',order:1,beforeSignal:7,afterSignal:24}]},coreActivations:[{coreId:core.id,role:'lead',order:1,beforeSignal:7,afterSignal:24}]});document.body.dataset.modeOnboardingProbe=String(Date.now());return core.id});
  await expect.poll(()=>page.evaluate(()=>window.__monoidUx?.mode)).toBe('modeDiscovery');
  await expect(page.locator('#monoidBoardCoach h2')).toHaveText('LEAD');
  await expect(page.locator('#monoidBoardCoach')).toContainText('First Core sets the rule.');
  await expect(page.locator(`#board .coreNode[data-core-id="${activation}"].modeOnboardingCore`)).toHaveCount(1);
  await page.waitForTimeout(3200);await expect.poll(()=>page.evaluate(()=>window.__monoidUx?.mode)).toBe('modeDiscovery');await page.locator('[data-ux-action="dismiss-coach"]').click();await expect.poll(()=>page.evaluate(()=>window.__monoidUx?.mode)).toBe('modePayoff');
  await expect(page.locator('#monoidBoardCoach h2')).toHaveText('CORE LINKED');
  await expect(page.locator('#monoidBoardCoach')).toContainText('Core adds Signal.');
  await page.waitForTimeout(2600);await expect.poll(()=>page.evaluate(()=>window.__monoidUx?.mode)).toBe('modePayoff');await page.locator('[data-ux-action="dismiss-coach"]').click();await expect.poll(()=>page.evaluate(()=>window.__monoidUx?.mode)).toBe('idle');
  const progress=await page.evaluate(()=>JSON.parse(localStorage.getItem('monoid.modeOnboarding.v1')));
  expect(progress.eyes).toEqual({reveal:true,orient:true,discovery:true,payoff:true});
  await page.evaluate(()=>{const s=window.__monoidGame.state(),core=s.cores[1];s.events.push({turn:2,mode:'placement',coreActivations:[{coreId:core.id,role:'lead',order:1,beforeSignal:5,afterSignal:24}]});document.body.dataset.modeOnboardingProbe=String(Date.now())});
  await page.waitForTimeout(180);await expect(page.locator('#monoidBoardCoach')).toBeHidden();await assertNoPageScroll(page)
});

test('The Frames intro appears on every NEW RUN but not CONTINUE RUN',async({page})=>{
  await page.setViewportSize({width:375,height:667});
  await page.addInitScript(()=>{localStorage.setItem('monoid.firstRunBriefing.v1','seen');localStorage.setItem('monoid.modeOnboarding.v1',JSON.stringify({frames:{reveal:true,orient:true,discovery:true,payoff:true}}));localStorage.setItem('monoid.modeIntro.v2',JSON.stringify({frames:true}))});
  await enterSelection(page);await page.evaluate(()=>window.__monoidModes.select(2));await page.locator('#startRun').click();
  await expect.poll(()=>page.evaluate(()=>window.__monoidUx?.mode)).toBe('modeReveal');
  await expect(page.locator('#monoidBoardCoach')).toContainText('THE FRAMES');
  await expect(page.locator('#monoidBoardCoach')).toContainText('Signal starts at 4.');
  await expect(page.locator('#monoidBoardCoach')).toContainText('Reach a Core to gain more Signal.');
  await expect(page.locator('#monoidBoardCoach')).toContainText('Each Market adds new Cores.');
  const intro=await page.locator('#monoidBoardCoach .boardCoachCard p').evaluate(node=>({content:node.textContent,whiteSpace:getComputedStyle(node).whiteSpace}));
  expect(intro.content).not.toContain('\\n');
  expect(intro.content.split('\n')).toHaveLength(3);
  expect(intro.whiteSpace).toBe('pre-line');
  await expect(page.locator('#monoidBoardCoach')).not.toContainText('one Core');
  await expect(page.locator('#monoidBoardCoach')).not.toContainText('one Void');
  await expect(page.locator('#board .coreNode, #board .boardVoid')).toHaveCount(4);
  await page.locator('[data-ux-action="start-mode"]').click();await expect.poll(()=>page.evaluate(()=>window.__monoidUx?.mode)).toBe('idle');
  const firstRunId=await page.evaluate(()=>window.__monoidGame.state().runId);

  await page.reload();await page.locator('#titleCard').click();await expect(page.locator('#gameSelection')).toBeVisible();await expect(page.locator('#gameSelection')).toBeVisible();
  await page.evaluate(()=>window.__monoidModes.select(2));page.once('dialog',dialog=>dialog.accept());await page.locator('#startRun').click();
  await expect.poll(()=>page.evaluate(()=>window.__monoidUx?.mode)).toBe('modeReveal');
  const secondRunId=await page.evaluate(()=>window.__monoidGame.state().runId);expect(secondRunId).not.toBe(firstRunId);
  await page.locator('[data-ux-action="start-mode"]').click();await expect.poll(()=>page.evaluate(()=>window.__monoidUx?.mode)).toBe('idle');

  await page.reload();await page.locator('#titleCard').click();await expect(page.locator('#gameSelection')).toBeVisible();await expect(page.locator('#gameSelection')).toBeVisible();
  await page.locator('#continueRun').click();await expect.poll(()=>page.evaluate(()=>window.__monoidFlow?.screen)).toBe('game');
  expect(await page.evaluate(()=>window.__monoidGame.state().runId)).toBe(secondRunId);
  await page.waitForTimeout(180);await expect(page.locator('#monoidBoardCoach')).toBeHidden();expect(await page.evaluate(()=>window.__monoidUx?.mode)).toBe('idle');
  await assertNoPageScroll(page)
});

test('The Loom and The Peaks explain LEAD LINK and Peak overcharge without spoiling assignments',async({page})=>{
  await page.setViewportSize({width:375,height:667});
  await page.addInitScript(()=>{localStorage.setItem('monoid.firstRunBriefing.v1','seen');localStorage.removeItem('monoid.modeOnboarding.v1');localStorage.removeItem('monoid.modeIntro.v2')});
  await enterSelection(page);await page.evaluate(()=>window.__monoidModes.select(4));await page.locator('#startRun').click();
  await expect.poll(()=>page.evaluate(()=>window.__monoidUx?.mode)).toBe('modeReveal');
  await expect(page.locator('#monoidBoardCoach')).toContainText('THE LOOM');
  await expect(page.locator('#monoidBoardCoach')).toContainText('Signal starts at 2.');
  await expect(page.locator('#monoidBoardCoach')).toContainText('LEAD → LINK');
  await expect(page.locator('#board .coreNode')).toHaveCount(4);await expect(page.locator('#board .boardVoid')).toHaveCount(4);
  await page.locator('[data-ux-action="start-mode"]').click();await expect.poll(()=>page.evaluate(()=>window.__monoidUx?.mode)).toBe('modeOrient');await page.locator('[data-ux-action="dismiss-coach"]').click();await expect.poll(()=>page.evaluate(()=>window.__monoidUx?.mode)).toBe('idle');

  await page.reload();await page.locator('#titleCard').click();await expect(page.locator('#gameSelection')).toBeVisible();await page.evaluate(()=>window.__monoidModes.select(5));page.once('dialog',dialog=>dialog.accept());await page.locator('#startRun').click();
  await expect.poll(()=>page.evaluate(()=>window.__monoidUx?.mode)).toBe('modeReveal');
  await expect(page.locator('#monoidBoardCoach')).toContainText('THE PEAKS');
  await expect(page.locator('#monoidBoardCoach')).toContainText('Central Peak Cores overcharge it.');
  await expect(page.locator('#monoidBoardCoach')).toContainText('LEAD → LINK');
  await expect(page.locator('#board .coreNode.corePeak')).toHaveCount(2);await expect(page.locator('#board .boardVoid')).toHaveCount(4);
  await assertNoPageScroll(page)
});

test('CLASSIC selection uses a blank double-zero and player-facing branding is MONOID',async({page})=>{
  await page.setViewportSize({width:390,height:844});await enterSelection(page);await expect(page).toHaveTitle(/^MONOID/);const pips=await page.locator('#modeClassic .selectionDouble i').evaluateAll(nodes=>nodes.map(n=>getComputedStyle(n,'::after').display));expect(pips).toEqual(['none','none']);await page.locator('#startRun').click();await expect(page.locator('.wordmark')).toHaveText('MONOID')
});

test('Shop and Market use their dedicated overlay and keep the machine intact',async({page})=>{
  await page.setViewportSize({width:375,height:667});await page.addInitScript(()=>localStorage.setItem('iterion.entryBypass.v1','true'));await page.addInitScript(()=>{let api;Object.defineProperty(window,'IterionGame',{configurable:true,get:()=>api,set:value=>{api={...value,createGame(engine,options){const g=value.createGame(engine,{...options,seed:3200});g.state().coins=40;window.__uxGame=g;return g}}}})});await page.goto('http://127.0.0.1:4173/');
  const machine=await page.evaluate(()=>({pieces:window.__uxGame.state().pieces,hand:window.__uxGame.state().hand,score:window.__uxGame.state().score}));await page.locator('#shopButton').click();await expect(page.locator('.commerceModal.compactCommerceModal')).toBeVisible();await assertCommerceIsDedicatedOverlay(page);await expect(page.locator('.randomCompactOffer')).toBeVisible();await expect(page.locator('.adapterShopOffer')).toBeVisible();await expect(page.locator('.shopFoot')).toContainText('TAP AN OFFER TO INSPECT');await page.locator('#overlayPrimary').click();expect(await page.evaluate(()=>({pieces:window.__uxGame.state().pieces,hand:window.__uxGame.state().hand,score:window.__uxGame.state().score}))).toEqual(machine)
});

test('Round 15 resolves Market Mod placement, then dissolves into Endless, then reveals The Eyes',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.addInitScript(()=>{localStorage.clear();localStorage.setItem('monoid.profileContext.v1','player');localStorage.setItem('monoid.profile.player.v1',JSON.stringify({version:1,profileId:'P-ENDLESS-ORDER',createdAt:'2026-10-07T16:00:00.000Z',context:'player',unlockedModes:['classic'],completedModes:[],unlockedMods:[],collection:{numbers:[]},stats:{runsStarted:0,runsFinished:0,endlessRuns:0,ouroborosRuns:0},migration:null}));localStorage.setItem('iterion.tutorialChoice.v1','made');localStorage.setItem('monoid.firstRunBriefing.v1','seen');let api;Object.defineProperty(window,'IterionGame',{configurable:true,get:()=>api,set:value=>{api={...value,createGame(engine,options){const game=value.createGame(engine,{...options,seed:91201,STARTING_COINS:100}),s=game.state();engine.setBoardSize(30,40);s.round=14;s.boardStage=4;const i=s.hand.findIndex(t=>t&&t.a===t.b&&t.a>0),ctx=game.beginPlacement(i,game.candidatesForIndex(i)[0]);ctx.sim.output=game.target();game.finishPlacement(ctx);window.__endlessOrderDoubleId=ctx.tile.id;const startEndless=game.startEndless,wrapped={...game,startEndless(){const ok=startEndless.call(game);if(ok&&s.shopOpen)s.shopOffers=['double-echo'];return ok}};window.__endlessOrderGame=wrapped;return wrapped}}}})});
  await enterSelection(page);await page.locator('#startRun').click();await expect(page.locator('#overlayTitle')).toHaveText('CLASSIC COMPLETE');await expect(page.locator('#progressionRewardDialog')).not.toBeVisible();
  await page.locator('#overlayPrimary').click();await expect(page.locator('#overlayTitle')).toHaveText('MARKET');expect(await page.evaluate(()=>window.__endlessOrderGame.state().endlessMode)).toBe(true);expect(await page.evaluate(()=>window.__monoidEndlessBriefPending)).toBe(true);await expect(page.locator('#progressionRewardDialog')).not.toBeVisible();expect(await page.evaluate(()=>window.__monoidUx?.mode)).not.toBe('endlessBrief');
  await expect(page.locator('[data-market-mod="double-echo"]')).toBeVisible();await page.locator('[data-market-mod="double-echo"]').click();await expect(page.locator('#overlay')).not.toHaveClass(/show/);await expect(page.locator('#circuitChoice')).toContainText('DOUBLE ECHO · CHOOSE A TILE');expect(await page.evaluate(()=>window.__endlessOrderGame.state().pendingModPlacement?.mod)).toBe('double-echo');await expect(page.locator('#progressionRewardDialog')).not.toBeVisible();
  const doubleId=await page.evaluate(()=>window.__endlessOrderDoubleId);await page.locator(`.piece[data-tile-id="${doubleId}"]`).click();await expect.poll(()=>page.evaluate(()=>window.__endlessOrderGame.state().pendingModPlacement)).toBe(null);await expect.poll(()=>page.evaluate(()=>window.__monoidUx?.mode)).toBe('endlessBrief');await expect(page.locator('#progressionRewardDialog')).not.toBeVisible();await expect(page.locator('[data-ux-action="enter-endless"]')).toHaveText('CONTINUE');await page.waitForTimeout(1300);
  const bridge=await page.locator('#monoidBoardCoach').evaluate(el=>{const css=getComputedStyle(el),card=getComputedStyle(el.querySelector('.boardCoachCard')),rgb=css.backgroundColor.match(/[\d.]+/g).map(Number);return{rgb,animation:css.animationName,cardOpacity:Number(card.opacity)}});
  expect(Math.max(...bridge.rgb.slice(0,3))).toBeLessThan(50);expect(bridge.rgb[3]??1).toBeGreaterThan(.97);expect(bridge.animation).toContain('endlessBridgeDissolve');expect(bridge.cardOpacity).toBeGreaterThan(.95);
  await page.locator('[data-ux-action="enter-endless"]').click();await expect.poll(()=>page.evaluate(()=>window.__monoidEndlessBriefPending)).toBe(false);const reward=page.locator('#progressionRewardDialog');await expect(reward).toBeVisible();await expect(reward.locator('.progressionRewardEyebrow')).toHaveText('NEW MODE UNLOCKED');await expect(reward.locator('#progressionRewardTitle')).toHaveText('THE EYES');expect(await page.evaluate(()=>window.__endlessOrderGame.state().doubleEchoTileId)).toBe(doubleId)
});
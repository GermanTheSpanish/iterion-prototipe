const {test,expect}=require('@playwright/test');

test('opens straight to title in player mode, no boot selector',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('http://127.0.0.1:4173/');
  await expect(page.locator('#bootSelector')).toHaveCount(0);
  await expect(page.locator('#titleCard')).toBeVisible();
  expect(await page.evaluate(()=>window.MonoidProfile.currentContext())).toBe('player');
  await page.screenshot({path:'/tmp/pause-title.png'});
});

test('pause menu matches mockup A on one screen and DEV holds the workbench',async({page})=>{
  await page.addInitScript(()=>localStorage.setItem('iterion.entryBypass.v1','true'));
  await page.setViewportSize({width:390,height:844});
  await page.goto('http://127.0.0.1:4173/');
  await expect(page.locator('#board')).toBeVisible();
  await page.locator('#menuButton').click();
  const menu=page.locator('#gameMenu');
  await expect(menu).toBeVisible();
  await expect(menu.locator('#menuTitle')).toHaveText('MONOID');
  await expect(menu.locator('#menuRoundLabel')).toContainText('ROUND');
  await expect(menu.locator('#closeMenu')).toHaveText('RESUME');
  await expect(menu.locator('#routePreviewSetting')).toBeVisible();
  await expect(menu.locator('#cascadePlaybackSetting')).toBeVisible();
  await expect(menu.locator('#menuSoundVolume')).toBeVisible();
  await expect(menu.locator('#menuHelpButton')).toContainText('RULEBOOK');
  await expect(menu.locator('.pauseDanger')).toContainText('DANGER ZONE');
  await expect(menu.locator('#gameSelectionButton')).toHaveText('END RUN');
  await expect(menu.locator('#reset')).toHaveText('NEW RUN');
  await expect(menu.locator('#devMenuButton')).toContainText('DEV');
  // Workbench is not in the pause menu.
  for(const id of ['musicSettings','qaTestRunsButton','copyrun','starAssistSetting'])
    await expect(menu.locator('#'+id)).toHaveCount(0);
  // No scroll, everything inside the viewport, hit-test at button centres.
  // BEST is trivial in round 1: hidden, with no leftover gap in the run card.
  await expect(menu.locator('.pauseBest')).toBeHidden();
  await expect(menu.locator('#menuRoundLabel')).toContainText('ROUND 1/');
  const geometry=await menu.evaluate(el=>{
    const r=el.getBoundingClientRect();
    const controls=[...el.querySelectorAll('button,input')].filter(c=>c.getClientRects().length);
    const hits=controls.map(c=>{
      const b=c.getBoundingClientRect();
      const hit=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2);
      return{id:c.id||c.textContent.trim(),self:hit===c||c.contains(hit),top:b.top,bottom:b.bottom};
    });
    return{scrollH:el.scrollHeight,clientH:el.clientHeight,top:r.top,bottom:r.bottom,height:r.height,hits};
  });
  // Full-screen menu at 390x844: no floating card, no empty bands.
  expect(geometry.top).toBe(0);
  expect(geometry.height).toBe(844);
  expect(geometry.bottom).toBe(844);
  expect(geometry.scrollH).toBeLessThanOrEqual(geometry.clientH);
  expect(geometry.hits.length).toBeGreaterThanOrEqual(10);
  for(const hit of geometry.hits){expect(hit.self,hit.id).toBe(true);expect(hit.top).toBeGreaterThanOrEqual(0);expect(hit.bottom).toBeLessThanOrEqual(844)}
  await page.screenshot({path:'/tmp/pause-menu.png'});
  // Advanced run: BEST means something again and returns to the run card.
  await page.evaluate(()=>{const s=window.__monoidGame.state();s.round=8;s.best=37300000000;s.bestExact='37300000000'});
  await menu.locator('#closeMenu').click();
  await page.locator('#menuButton').click();
  await expect(menu.locator('.pauseBest')).toBeVisible();
  await expect(menu.locator('#menuBestLabel')).toContainText('37.3B');
  await expect(menu.locator('#menuRoundLabel')).toContainText('ROUND 9/15');
  await page.screenshot({path:'/tmp/pause-menu-best.png'});
  const legacy=await menu.evaluate(el=>{
    const r=el.getBoundingClientRect();
    const hits=['closeMenu','menuHelpButton','gameSelectionButton','reset','devMenuButton'].map(id=>{
      const b=document.getElementById(id).getBoundingClientRect();
      const hit=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2);
      return{id,self:hit?.id===id||document.getElementById(id).contains(hit),top:b.top,bottom:b.bottom};
    });
    return{scrollH:el.scrollHeight,clientH:el.clientHeight,top:r.top,bottom:r.bottom,hits};
  });
  expect(legacy.scrollH).toBeLessThanOrEqual(legacy.clientH);
  for(const hit of legacy.hits)expect(hit.self,hit.id).toBe(true);
  // Sound slider drives the music volume control in DEV.
  await menu.locator('#menuSoundVolume').fill('70');
  await expect(menu.locator('#menuSoundValue')).toHaveText('70%');
  // DEV opens the workbench: Audio Lab, QA runs, stems.
  await menu.locator('#devMenuButton').click();
  const dev=page.locator('#devMenu');
  await expect(dev).toBeVisible();
  await expect(dev.locator('#musicAudioLab')).toBeVisible();
  await expect(dev.locator('#qaTestRunsButton')).toBeVisible();
  await expect(dev.locator('#musicPackButton')).toBeVisible();
  expect(await page.evaluate(()=>document.getElementById('musicVolume')?.value)).toBe('70');
  await page.screenshot({path:'/tmp/pause-dev.png'});
  await dev.locator('#qaTestRunsButton').click();
  await expect(page.locator('#qaTestRunsDialog')).toBeVisible();
  await expect(page.locator('#qaTestRunsDialog [data-profile-context="dev"]')).toBeVisible();
  await expect(page.locator('#qaTestRunsDialog [data-reset-fresh]')).toBeVisible();
  await page.locator('#qaTestRunsDialog .iconButton').click();
  await dev.locator('#closeDevMenu').click();
  await expect(menu).toBeVisible();
  // Danger Zone confirms before destroying: dismiss keeps the run.
  const runId=await page.evaluate(()=>window.__monoidGame.state().runId);
  page.once('dialog',dialog=>dialog.dismiss());
  await menu.locator('#reset').click();
  expect(await page.evaluate(()=>window.__monoidGame.state().runId)).toBe(runId);
  page.once('dialog',dialog=>dialog.dismiss());
  await menu.locator('#gameSelectionButton').click();
  await expect(menu).toBeVisible();
  // RESUME closes.
  await menu.locator('#closeMenu').click();
  await expect(menu).toBeHidden();
});

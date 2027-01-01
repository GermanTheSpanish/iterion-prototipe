const {test,expect}=require('@playwright/test');

test('landing near a real number earns only that iron plate, longest text legible, tilt permission only on gesture',async({page})=>{
  await page.addInitScript(()=>localStorage.setItem('iterion.entryBypass.v1','true'));
  await page.setViewportSize({width:390,height:844});
  await page.goto('http://127.0.0.1:4173/');
  await expect(page.locator('#board')).toBeVisible();
  const profileId=await page.evaluate(()=>window.MonoidProfile.ensureProfile().profileId);
  // iOS-style tilt permission: stub it and count requests. Opening the
  // plate must not request; only the TILT gesture may.
  await page.evaluate(()=>{
    window.__tiltRequests=0;
    const DOE=function(){};DOE.requestPermission=()=>{window.__tiltRequests++;return Promise.resolve('granted')};
    Object.defineProperty(window,'DeviceOrientationEvent',{value:DOE,configurable:true});
  });
  // El Capitan threshold exactly: the longest catalogue text. A long
  // crossing earns only this nearest plate, never +N MORE.
  await page.evaluate(()=>{window.__marksCheck=window.MonoidMarks.check('16700000000000000000').then(fresh=>fresh.map(m=>m.id))});
  const dialog=page.locator('#markPlateDialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('.markPlateHead')).toHaveText('MONOID · MACHINES');
  await expect(dialog.locator('.markPlateBody')).toContainText('El Capitan');
  await expect(dialog.locator('.markFigure')).toHaveText('16,700,000,000,000,000,000');
  await expect(dialog).not.toContainText('MORE IN COLLECTION');
  expect(await page.evaluate(()=>window.__tiltRequests)).toBe(0);
  const iron=await dialog.evaluate(el=>{
    const plate=el.querySelector('.markPlate'),style=getComputedStyle(plate);
    return{color:style.color,textShadow:style.textShadow,bg:style.backgroundImage};
  });
  expect(iron.color).toBe('rgb(244, 244, 242)'); // light text on dark iron, no bevel
  expect(iron.textShadow).toBe('none');
  expect(iron.bg).toContain('repeating-linear-gradient'); // brushed metal
  // TILT is the gesture that asks; the plate stays open and the sheen
  // then follows deviceorientation instead of the fallback drift.
  await dialog.locator('[data-mark-tilt]').click();
  await expect.poll(()=>page.evaluate(()=>window.__tiltRequests)).toBe(1);
  await expect(dialog).toBeVisible();
  await page.evaluate(()=>{
    const event=new Event('deviceorientation');event.gamma=30;event.beta=75;
    window.dispatchEvent(event);
  });
  await expect(dialog.locator('.markPlate')).toHaveClass(/hasTilt/);
  expect(await dialog.evaluate(el=>el.querySelector('.markPlate').style.getPropertyValue('--mark-sheen-x'))).toBe('26.0%');
  const fit=await dialog.evaluate(el=>{
    const plate=el.querySelector('.markPlate').getBoundingClientRect();
    const close=el.querySelector('[data-mark-close]').getBoundingClientRect();
    const hit=document.elementFromPoint(close.left+close.width/2,close.top+close.height/2);
    return{plate:{left:plate.left,right:plate.right,top:plate.top,bottom:plate.bottom},hit:hit?.dataset?.markClose!==undefined,sw:el.scrollWidth,cw:el.clientWidth};
  });
  expect(fit.plate.left).toBeGreaterThanOrEqual(0);
  expect(fit.plate.right).toBeLessThanOrEqual(390);
  expect(fit.plate.top).toBeGreaterThanOrEqual(0);
  expect(fit.plate.bottom).toBeLessThanOrEqual(844);
  expect(fit.hit).toBe(true);
  expect(fit.sw).toBeLessThanOrEqual(fit.cw);
  await page.screenshot({path:'/tmp/marks-plate-longest.png'});
  await dialog.locator('[data-mark-close]').click();
  await expect(dialog).toHaveCount(0);
  const fresh=await page.evaluate(()=>window.__marksCheck);
  expect(fresh).toEqual(['machines-40']);
  // No repetition and nothing burned: the same Score earns nothing
  // twice (the next threshold below is far outside the window), and a
  // long crossing that lands near no real number earns nothing.
  expect(await page.evaluate(()=>window.MonoidMarks.check('16700000000000000000'))).toEqual([]);
  expect(await page.evaluate(()=>window.MonoidMarks.check('20000'))).toEqual([]);
  expect(await page.evaluate(()=>window.MonoidProfile.ensureProfile().profileId)).toBe(profileId);
  const state=await page.evaluate(()=>window.MonoidMarks.state());
  expect(state.count).toBe(fresh.length);
  expect(state.total).toBe(150);
});

test('COLLECTION in the main menu shares MODS and MARKS tabs with album and detail',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('http://127.0.0.1:4173/');
  await page.locator('#titleCard').click();
  const access=page.locator('#modCollectionSelectionButton');
  await expect(access).toHaveText('COLLECTION');
  await access.click();
  const dialog=page.locator('#modCollectionDialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('#modCollectionTitle')).toHaveText('COLLECTION');
  await expect(dialog.locator('#collectionTabMods')).toHaveAttribute('aria-selected','true');
  await expect(dialog.locator('.modCollectionCell')).toHaveCount(28);
  await dialog.locator('#collectionTabMarks').click();
  await expect(dialog.locator('#collectionTabMarks')).toHaveAttribute('aria-selected','true');
  await expect(dialog.locator('.marksAlbumTitle')).toContainText('/ 150');
  await expect(dialog.locator('[data-mark-family]')).toHaveCount(4);
  await expect(dialog.locator('.markCell')).toHaveCount(50);
  await expect(dialog.locator('.markCell.isBlank').first()).toBeDisabled();
  // Earn the first physics mark, reopen album, open its detail.
  await dialog.locator('.modCollectionClose').click();
  await page.evaluate(()=>{window.__marksCheck=window.MonoidMarks.check('100')});
  await expect(page.locator('#markPlateDialog')).toBeVisible();
  await page.locator('#markPlateDialog [data-mark-close]').click();
  await page.evaluate(()=>window.__marksCheck);
  await access.click();
  await dialog.locator('#collectionTabMarks').click();
  const earned=dialog.locator('[data-mark-id="physics-01"]');
  await expect(earned).toHaveClass(/isEarned/);
  await expect(earned).toContainText('100');
  await page.screenshot({path:'/tmp/marks-album.png'});
  await earned.click();
  const detail=page.locator('#markPlateDialog');
  await expect(detail).toBeVisible();
  await expect(detail).toContainText('1 / 150');
  await expect(detail).toContainText('boiling point');
  await detail.locator('[data-mark-close]').click();
  await expect(detail).toHaveCount(0);
  await dialog.locator('.modCollectionClose').click();
  await expect(dialog).toBeHidden();
});

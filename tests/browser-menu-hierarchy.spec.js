const {test,expect}=require('@playwright/test');

test('main menu hierarchy: START RUN primary first, TUTORIALS next, COLLECTION last and discreet',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('http://127.0.0.1:4173/');
  await page.locator('#titleCard').click();
  await expect(page.locator('#gameSelection')).toBeVisible();
  const layout=await page.evaluate(()=>{
    const visible=el=>!!el&&!el.hidden&&getComputedStyle(el).display!=='none'&&el.getBoundingClientRect().height>0;
    const start=document.getElementById('startRun');
    const tutorials=[document.getElementById('tutorialHubButton'),document.getElementById('learnMonoid')].find(visible);
    const collection=document.getElementById('modCollectionSelectionButton');
    const box=el=>{const r=el.getBoundingClientRect();return{top:r.top,bottom:r.bottom,height:r.height,bg:getComputedStyle(el).backgroundColor,border:getComputedStyle(el).borderTopWidth}};
    const hit=el=>{const r=el.getBoundingClientRect();return document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)===el};
    return{start:box(start),tutorials:box(tutorials),collection:box(collection),
      startPrimary:start.classList.contains('entryPrimary'),
      tutorialsPrimary:tutorials.classList.contains('entryPrimary'),
      collectionPrimary:collection.classList.contains('entryPrimary'),
      hits:{start:hit(start),tutorials:hit(tutorials),collection:hit(collection)},
      scrollHeight:document.documentElement.scrollHeight,innerHeight:innerHeight};
  });
  expect(layout.startPrimary).toBe(true);
  expect(layout.start.bg).toBe('rgb(21, 21, 21)');
  expect(layout.tutorialsPrimary).toBe(false);
  expect(layout.collectionPrimary).toBe(false);
  expect(layout.start.bottom).toBeLessThanOrEqual(layout.tutorials.top+1);
  expect(layout.tutorials.bottom).toBeLessThanOrEqual(layout.collection.top+1);
  expect(layout.collection.height).toBeLessThan(layout.start.height);
  expect(layout.collection.border).toBe('0px');
  expect(layout.hits).toEqual({start:true,tutorials:true,collection:true});
  expect(layout.scrollHeight).toBeLessThanOrEqual(layout.innerHeight+1);
});

test('strong flick passes several levels, neighbours visible mid-drag, locked badge legible',async({page})=>{
  await page.addInitScript(()=>localStorage.setItem('monoid.profileContext.v1','player'));
  await page.setViewportSize({width:390,height:844});
  await page.goto('http://127.0.0.1:4173/');
  await page.waitForFunction(()=>!!window.__monoidModes);
  await page.locator('#titleCard').click();
  await expect(page.locator('#modeName')).toHaveText('CLASSIC');

  const viewport=await page.locator('#modeCarouselViewport').boundingBox();
  expect(viewport).toBeTruthy();
  const cy=viewport.y+viewport.height/2,cx=viewport.x+viewport.width/2;

  // Mid-drag: the strip is continuous, both neighbours already on screen
  // before the finger lifts, and every level stays rendered.
  await page.mouse.move(cx+90,cy);await page.mouse.down();
  await page.mouse.move(cx+40,cy);
  const midDrag=await page.evaluate(()=>{
    const vp=document.getElementById('modeCarouselViewport').getBoundingClientRect();
    const slides=[...document.querySelectorAll('.modeSlide')].map(slide=>{
      const r=slide.getBoundingClientRect();
      return{mode:slide.dataset.mode,visibility:getComputedStyle(slide).visibility,
        intersects:r.left<vp.right&&r.right>vp.left};
    });
    return slides;
  });
  expect(midDrag).toHaveLength(8);
  expect(midDrag.every(slide=>slide.visibility==='visible')).toBe(true);
  expect(midDrag.filter(slide=>slide.intersects).length).toBeGreaterThanOrEqual(3);
  await page.screenshot({path:'/tmp/menu-carousel-mid-drag.png'});
  // Release slowly so this drag settles back near Classic.
  await page.waitForTimeout(180);await page.mouse.up();
  await expect(page.locator('#modeCarouselViewport')).not.toHaveClass(/isSettling/,{timeout:3000});
  await page.evaluate(()=>window.__monoidModes.select(0));
  await expect(page.locator('#modeName')).toHaveText('CLASSIC');

  // Strong flick: fast horizontal travel must pass several levels at once.
  await page.mouse.move(cx+130,cy);await page.mouse.down();
  for(let i=1;i<=5;i++){await page.mouse.move(cx+130-52*i,cy);await page.waitForTimeout(16)}
  await page.mouse.up();
  await expect(page.locator('#modeCarouselViewport')).not.toHaveClass(/isSettling/,{timeout:3000});
  const landed=await page.evaluate(()=>window.__monoidModes.modes.findIndex(mode=>mode.id===window.__monoidModes.selected));
  expect(landed).toBeGreaterThanOrEqual(3);

  // Locked levels read as locked inside the strip.
  await page.evaluate(()=>window.__monoidModes.select(7));
  const badge=page.locator('.modeSlide[data-mode="locked-7"] .modeLockBadge');
  await expect(badge).toBeVisible();
  await expect(badge).toHaveText('LOCKED');
  await expect(page.locator('#modeName')).toHaveText('LOCKED');
  await expect(page.locator('#startRun')).toBeDisabled();
  expect(await page.locator('#startRun').evaluate(el=>getComputedStyle(el).backgroundColor)).not.toBe('rgb(21, 21, 21)');
});

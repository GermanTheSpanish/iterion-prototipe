const {test,expect}=require('@playwright/test');
const BASE='http://127.0.0.1:4173/';

test('Score format fits 390px at Endless extremes',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto(`${BASE}?qa=classic14&ci=1`);
  await expect(page.locator('.app')).toBeVisible({timeout:12000});
  const report=await page.evaluate(()=>{
    const el=document.querySelector('#score'),V=window.IterionPresentation;
    return [37338000000,99999000000,3.8e37,9.99e48].map(n=>{
      el.textContent='×'+V.compact(n);
      const r=el.getBoundingClientRect();
      return {text:el.textContent,scrollWidth:el.scrollWidth,clientWidth:el.clientWidth,right:r.right,innerWidth};
    });
  });
  for(const row of report){
    expect(row.scrollWidth,row.text).toBeLessThanOrEqual(row.clientWidth+1);
    expect(row.right,row.text).toBeLessThanOrEqual(row.innerWidth);
  }
});

test('ADAPTER question contrasts on its tile in Endless palette',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto(`${BASE}?qa=classic14&ci=1`);
  await expect(page.locator('.app')).toBeVisible({timeout:12000});
  await page.evaluate(()=>document.body.classList.add('endlessPalette'));
  await page.locator('#shopButton').click();
  const q=page.locator('.adapterQuestion').first();
  await expect(q).toBeVisible();
  const ratio=await q.evaluate(el=>{
    const parse=s=>s.match(/\d+(\.\d+)?/g).slice(0,3).map(Number);
    const lum=rgb=>{const [r,g,b]=rgb.map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b};
    const fg=lum(parse(getComputedStyle(el).color));
    let node=el,bg=null;
    while(node&&!bg){const c=getComputedStyle(node).backgroundColor;if(c&&c!=='transparent'&&!c.endsWith(', 0)'))bg=c;node=node.parentElement}
    const bgL=lum(parse(bg));
    return (Math.max(fg,bgL)+.05)/(Math.min(fg,bgL)+.05);
  });
  expect(ratio).toBeGreaterThan(4.5);
});

test('Market shape counter is truthful, not tautological',async({page})=>{
  await page.addInitScript(()=>localStorage.setItem('monoid.firstRunBriefing.v1','seen'));
  await page.setViewportSize({width:390,height:844});
  await page.goto(`${BASE}?qa=knotMarket&ci=1`);
  await expect(page.locator('.app')).toBeVisible({timeout:12000});
  const knot=page.locator('[data-market-offer="knot"]');
  await expect(knot).toBeVisible({timeout:12000});
  const line=await knot.locator('.marketOfferState').innerText();
  expect(line).toMatch(/^\d+ tiles? meets? the shape now$/);
  expect(line).not.toContain('already qualifies');
  const buy=knot.locator('[data-market-mod="knot"]');
  const hit=await buy.evaluate(el=>{const r=el.getBoundingClientRect(),h=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return h===el||el.contains(h)});
  expect(hit).toBe(true);
});

test('Signal Tree sheet never overflows 390px with a long heading',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto(BASE);
  const report=await page.evaluate(()=>{
    const map=document.createElement('section');map.className='chainMap';
    map.innerHTML='<div class="chainSheet"><div class="chainMapHeading">SIGNAL TREE · START + CHAIN · 24 TILES · 2 SPLITS · 3 TELEPORTS</div><div class="chainZoomBar"><button class="chainZoomBtn">FIT</button><button class="chainZoomBtn chainCloseBtn">CLOSE ×</button></div><div class="chainViewport"><div class="chainTree"><div class="chainNode chainStart">START 5|6</div></div></div></div>';
    document.body.appendChild(map);
    const sheet=map.querySelector('.chainSheet').getBoundingClientRect(),close=map.querySelector('.chainCloseBtn').getBoundingClientRect();
    return {sheetRight:sheet.right,closeRight:close.right,innerWidth};
  });
  expect(report.sheetRight).toBeLessThanOrEqual(report.innerWidth);
  expect(report.closeRight).toBeLessThanOrEqual(report.innerWidth);
});

const assert=require('assert');const fs=require('fs');const path=require('path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
// 1. Entry letters reveal completes quickly (max delay + duration < 1s)
const extras=read('ui-extras.js');
const delays=[...extras.matchAll(/titleLetter:nth-child\(\d\)\{animation-delay:([\d.]+)s\}/g)].map(m=>Number(m[1]));
assert.strictEqual(delays.length,6,'six title letters');
const dur=Number(extras.match(/monoidLetterReveal ([\d.]+)s/)[1]);
assert.ok(Math.max(...delays)+dur<1,`entry reveal too slow: ${Math.max(...delays)+dur}s`);
// 2. Chain map in round complete
const ui=read('ui.js');const cssEarly=read('ui-theme.css');
assert.ok(ui.includes('function chainTreeHtml()'),'chain tree builder exists');
assert.ok(ui.includes('SIGNAL TREE'),'signal tree button exists');
assert.ok(!ui.includes('CHAIN MAP'),'old chain map name removed');
assert.ok(ui.includes('bindSignalTreeZoom')&&ui.includes('data-zoom="fit"'),'signal tree zoom/pan/fit exists');
assert.ok(ui.includes('zoomTo((a.x+b.x)/2,(a.y+b.y)/2'),'pinch zooms toward finger centre');
assert.ok(ui.includes('zoomTo(e.clientX,e.clientY'),'wheel zooms toward cursor');
assert.ok(!ui.includes('data-zoom="in"')&&!ui.includes('data-zoom="out"'),'redundant zoom buttons removed');
assert.ok(ui.includes('chainCloseBtn')&&ui.includes('CLOSE ×'),'signal tree close button');
assert.ok(/\.chainMap\{position:fixed;inset:0/.test(cssEarly),'signal tree takes over the screen');
assert.ok(cssEarly.includes('rgba(12,12,10,.78)'),'backdrop darkens what is behind');
assert.ok(ui.includes('chainModMark'),'mod marks on signal tree nodes');
assert.ok(!ui.includes('chainMapSvg'),'spatial map removed');
assert.ok(ui.includes('lastChain={events:sim.events'),'chain captured from sim events');
assert.ok(ui.includes('signal-fork'),'bifurcations marked');
assert.ok(ui.includes('quantum-arrival')&&ui.includes('zero-port'),'teleports marked');
assert.ok((ui.match(/chainMapButtonHtml\(\)/g)||[]).length>=3,'chain map button in clear and failure outcomes');
assert.ok(ui.includes('chainBranches'),'bifurcations branch horizontally');
assert.ok(cssEarly.includes('.chainBranches{display:flex'),'branches laid out horizontally');
assert.ok(cssEarly.includes('overflow-y:auto'),'chain map scrolls vertically');
// 3. Red frame on mod at risk
const css=read('ui-theme.css');
assert.ok(/\.piece\.topologyBreakWarning\{outline:3px solid #c0392b/.test(css),'solid red frame');
assert.ok(!/topologyBreakWarning\{outline:2px dashed/.test(css),'dashed outline removed');
// 4. Mod-selection banner contrast follows the palette (white on black in Endless)
assert.ok(css.includes('#circuitChoice:not([hidden]):has(.cancelModPurchase)'),'mod banner rule present');
assert.ok(/background:var\(--paper\)!important;color:var\(--ink\)!important/.test(css),'banner uses theme paper/ink, not fixed light background');
assert.ok(!css.includes('background:rgba(251,250,246,.97)!important'),'fixed light banner background removed');
// 5. No banner/card pairs a fixed light background with palette text
assert.ok(!/\.tutorialPanel\{[^}]*rgba\(251,250,246/.test(css),'tutorial panel follows palette');
assert.ok(!/\.boardCoachCard\{[^}]*rgba\(247,247,244/.test(css),'coach card follows palette');
assert.ok(css.includes('body.infinitePalette .modal')&&css.includes('body.ouroborosPalette .toast'),'dark palettes cover modal/toast');
console.log('ui-polish ok');

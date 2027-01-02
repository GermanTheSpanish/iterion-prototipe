const assert=require('assert'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const orientation=read('orientation.js'),landscape=read('ui-landscape.css'),
  theme=read('ui-theme.css'),ui=read('ui.js'),html=read('index.html'),marks=read('marks.js');

// Fixed table: no rotation cover anywhere, board rectangle published
// from short/long sides in the same apply() as the layout flip.
assert(!orientation.includes('monoidRotationCover'),'orientation must not create a rotation cover');
assert(!theme.includes('monoidRotationCover'),'theme must not style a rotation cover');
assert(!landscape.includes('monoidRotationCover'),'landscape must not style a rotation cover');
assert.match(orientation,/Math\.min\(window\.innerWidth,window\.innerHeight\)/,'table size derives from the short side');
assert.match(orientation,/Math\.max\(window\.innerWidth,window\.innerHeight\)/,'table size derives from the long side');
assert.match(orientation,/--monoid-table-w/,'table width is published for CSS');
assert.match(orientation,/--monoid-board-cx/,'board centre is published for CSS');
assert.match(orientation,/laneCx=Math\.min\(safe\.left\+188\+height\/2,long-safe\.right-146-height\/2\)/,'.30 centre balances Target/Score lanes in both turns');
assert.match(landscape,/position:fixed!important;z-index:5/,'board is fixed in table coordinates');
assert.match(landscape,/grid-template-columns:40px calc\(var\(--monoid-board-left\)/,'landscape HUD lanes size from the board edges');
assert.match(theme,/html\[data-rotating="1"\]/,'transition freeze across the flip remains, without a cover');

// COLLECTOR glyphs: Full preview only, coloured line otherwise.
assert.match(ui,/collectorStars.*routePreviewMode\(\)==='full'/,'glyph gate is the effective Full mode');
assert.match(html,/body:not\(\.collectorStars\) \.upgradeDot\{color:transparent/,'glyph hidden outside Full');
assert(!html.includes('starAssistSetting'),'no separate line-marker toggle remains');
assert(!ui.includes('starAssist'),'no stored line-marker preference remains');

// MARKS sheen: inertia chase, single-sweep fallback, then still.
assert.match(marks,/1-Math\.exp\(-dt\/160\)/,'sheen lerps toward tilt with a 160ms time constant');
assert.match(marks,/requestAnimationFrame\(stepSheen\)/,'sheen inertia runs in rAF');
assert.match(marks,/markSheenOnce 1\.7s ease-in-out 1 both/,'fallback sweep runs exactly once');
assert(!marks.includes('infinite alternate'),'no infinite sheen drift remains');
assert.match(marks,/tiltDenied=true;sweepOnce\(\)/,'denied permission falls back to the single sweep');
assert.match(marks,/dataset\.sheen='still'/,'plate is still after the fallback sweep');

console.log('fixed-table-stars-shine ok');

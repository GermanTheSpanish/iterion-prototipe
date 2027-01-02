const assert=require('assert'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const orientation=read('orientation.js'),landscape=read('ui-landscape.css'),
  theme=read('ui-theme.css'),runtime=read('ui-runtime-fixes.js'),html=read('index.html');

// 1. Clean star: no light plate behind the glyph, a fine shadow keeps
// it legible on the tile in Endless, and the hidden state casts none.
const star=html.match(/\.upgradeDot\{[^}]*\}/)[0];
assert(!/background:rgba\(251/.test(star),'star has no light background plate');
assert.match(star,/background:transparent/,'star background is transparent');
assert.match(star,/text-shadow:0 0 2px/,'star keeps a fine legibility shadow');
assert.match(html,/body:not\(\.collectorStars\) \.upgradeDot\{[^}]*text-shadow:none!important/,
  'hidden star casts no shadow silhouette');

// 2. Pause blur: the dialog backdrop blurs the game, including the
// translucent Endless backdrop, so Danger Zone and DEV read cleanly.
assert.match(theme,/#gameMenu\.pauseMenu::backdrop\{[^}]*backdrop-filter:blur\(16px\)/,
  'pause backdrop blurs the game');
assert.match(runtime,/body\.endlessPalette \.gameMenu::backdrop\{[^}]*backdrop-filter:blur\(16px\)[^}]*!important/,
  'Endless pause backdrop blurs too');

// 3. One board geometry, lane-balanced landscape centre, smaller hand.
// Size derives only from short/long sides; the centre formula keeps a
// 124px Target lane capped by a 100px Score lane in either turn.
assert.match(orientation,/const width=Math\.max\(0,Math\.min\(short-18,\(long-reserve\)\*\.75\)\)/,
  'board width formula unchanged across orientations');
assert.match(orientation,/const height=width\*4\/3/,'board height is the same 4/3 geometry');
assert.match(orientation,/laneCx=Math\.min\(safe\.left\+188\+height\/2,long-safe\.right-146-height\/2\)/,
  'landscape centre balances Target and Score lanes');
assert(!orientation.includes('rotation===90?centerV:long-centerV'),
  'old notch-starved centre mapping is gone');
const section=landscape.slice(landscape.indexOf('.30 stars, pause, lanes, menu'));
assert(section.length>0,'.30 section exists');
assert.match(section,/\.hand \.domino\{width:72px!important\}/,'right hand is 72px, smaller than .29');
assert.match(landscape,/--monoid-board-cx:min\(calc\(env\(safe-area-inset-left\) \+ 188px/,
  'CSS first-frame centre matches orientation.js');

// 4. Menu: MONOID spans both areas, buttons align with the selector.
assert.match(section,/\.gameSelection h1\{[^}]*grid-column:1\/-1!important/,
  'MONOID spans selector and actions areas');
assert.match(section,/\.gameSelection h1\{[^}]*clamp\(52px,22dvh,118px\)/,
  'MONOID is much larger in landscape');
assert.match(section,/#modeCarouselFrame,[^}]*grid-row:3\/7!important/,
  'selector shares the button rows top to bottom');
assert.match(section,/\.gameSelection>#modCollectionSelectionButton\{\s*grid-column:2!important;grid-row:6!important/,
  'COLLECTION foot aligns with the selector bottom');

console.log('presentation-30 ok');

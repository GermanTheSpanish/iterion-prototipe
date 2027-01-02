const assert=require('assert'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..');
const landscape=fs.readFileSync(path.join(root,'ui-landscape.css'),'utf8');
const section=landscape.slice(landscape.indexOf('.29 audit fixes'),landscape.indexOf('.30 stars, pause, lanes, menu'));
assert(section.length>0,'.29 audit-fix section exists');

// (1) MOVES subtext: taller consumable buttons, subtext on one line
// inside the border even in the narrow CW lane.
assert.match(section,/\.railActions \.btn\{\s*height:52px!important;min-height:52px!important/,
  'landscape consumables are 52px tall');
assert.match(section,/\.railActions \.btn small\{[^}]*white-space:nowrap!important/,
  'consumable subtext never wraps');
assert.match(section,/@media\(max-width:700px\)\{[^}]*white-space:normal!important/,
  'forced narrow landscape wraps instead of spilling sideways');

// (2) TO DRAW: shown again in landscape, upright vertical like HAND,
// never display:none in the .29 rules.
assert.match(section,/\.handReserveCount span\{\s*display:block!important;\s*writing-mode:vertical-rl!important;text-orientation:upright!important/,
  'TO DRAW reads top-to-bottom under the reserve count');
assert(!/\.handReserveCount span\{display:none/.test(section),
  '.29 does not hide TO DRAW again');

// (3) ROUND COMPLETE: recreated two-column card in landscape with the
// advance hint across the foot, capped to the short side.
assert.match(section,/\.modal\.roundAdvanceModal\{[^}]*max-height:calc\(var\(--monoid-vv-height,100dvh\) - 16px\)!important/,
  'round-complete card is capped to the landscape height');
assert.match(section,/\.roundAdvanceModal #overlayBody\{\s*display:grid!important;\s*grid-template-columns:minmax\(0,\.9fr\) minmax\(0,1\.1fr\)!important/,
  'round-complete body is two columns in landscape');
assert.match(section,/\.roundAdvanceModal \.roundReward\{\s*grid-column:2!important;grid-row:1\/3!important/,
  'EARNED breakdown takes the right column');
assert.match(section,/\.roundAdvanceHint:not\(\[data-ouroboros-overflow\]\)\{\s*grid-column:1\/-1!important/,
  'TAP TO CONTINUE takes the full-width foot row');

// Presentation only: the .29 section never touches the fixed board.
assert(!section.includes('.board{'),'board geometry untouched by .29 fixes');
assert(!section.includes('--monoid-board'),'board table coordinates untouched by .29 fixes');

console.log('landscape-audit-29 ok');

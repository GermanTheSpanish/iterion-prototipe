const assert=require('assert'),fs=require('fs');
const ui=fs.readFileSync('ui.js','utf8'),ux=fs.readFileSync('ux-pass.js','utf8'),html=fs.readFileSync('index.html','utf8'),css=fs.readFileSync('ui-theme.css','utf8');
let checks=0;const check=(name,fn)=>{fn();checks++};

check('first circuit frame explains choice, gain and permanence in game language',()=>{
  assert.match(ui,/YOU CLOSED A LOOP · CHOOSE A TILE/);
  assert.match(ui,/Choose one outlined tile in the loop\. It gains \$\{rankWord\} and amplifies your final Score on every Move from now on\. This choice is permanent\./);
  assert.match(ui,/firstCircuit=!Object\.values\(s\.circuitRanks\|\|\{\}\)\.some/);
  assert.doesNotMatch(ui,/Choose one outlined tile to develop/,'no unexplained develop jargon in the real-game frame');
});
check('later circuits keep the brief frame with permanence',()=>{
  assert.match(ui,/CIRCUIT CLOSED · \$\{pendingCircuit\.size\} TILES/);
  assert.match(ui,/gains \$\{rankWord\} for good/);
});
check('choosing confirms what the tile gained as a persistent note',()=>{
  assert.match(ui,/showTeachingNote\(`CIRCUIT RANK \$\{rank\.roman\}`/);
  assert.match(ui,/gained rank \$\{rank\.roman\} — permanent\. When the signal passes through it, your final Score grows by \+\$\{bonus\}%\. It applies from your next Move\./);
  assert.doesNotMatch(ui,/toast\(`CIRCUIT RANK/,'confirmation is not a vanishing toast');
});
check('teaching notes never expire and close only explicitly',()=>{
  assert.match(html,/id="teachingNote"/);
  assert.match(ui,/teachingNoteQueue/);
  assert.match(ui,/close\.textContent='GOT IT'/);
  assert.doesNotMatch(ui,/teachingNote[^;]*setTimeout/,'no timer dismisses a teaching note');
  assert.match(css,/\.teachingNoteClose\{[^}]*min-height:44px/);
});
check('core and POWER revelations use the persistent note, not toast or board flash',()=>{
  assert.match(ui,/showTeachingNote\(`NEW CORE/);
  assert.match(ui,/showTeachingNote\(`POWER SET/);
  assert.doesNotMatch(ui,/boardMessage\(`NEW CORE/);
  assert.doesNotMatch(ui,/toast\(`CORE DISCOVERED/);
});
check('mode and classic teaching coaches close explicitly, never on a timer',()=>{
  assert.match(ux,/data-ux-action="dismiss-coach">GOT IT/);
  for(const mode of ['modeOrient','modeDiscovery','modePayoff','classicOpening','classicGuide'])assert.match(ux,new RegExp(`showCoach\\('${mode}'[^;]*GOT_IT\\)`),mode+' carries GOT IT');
  assert.doesNotMatch(ux,/modeCoachTimer=setTimeout/,'mode teaching never auto-dismisses');
  assert.doesNotMatch(ux,/classicGuideTimer=setTimeout\(\(\)=>\{classicGuideTimer=0;if\(ux\.mode==='classic/,'classic teaching never auto-dismisses');
  assert.match(ux,/action==='dismiss-coach'/);
  assert.match(ux,/showModePayoff\(onboarding\.mode,onboarding\.activation\)/,'discovery chains to payoff on explicit close');
});
console.log('First-circuit frame and persistent legend regressions passed: '+checks);

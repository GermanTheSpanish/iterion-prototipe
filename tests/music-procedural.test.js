const assert=require('assert');
const fs=require('fs');
(async()=>{
 const {PROCEDURAL_PRESET,proceduralPlan,cascadeVoice,objectPlan,segmentPlan,legacyPlan,scoreCardPlan,coinPlan,corePlan,modPlan,neonPlan,purchasePlan,evolutionPlan,densityPlan,tapPlan,muffledPlan,titleLetterPlan,selectorPlan,createProceduralMachine}=await import('../music-procedural.js');
 // Sonic space layers, no assets: preset is pure synthesis parameters.
 assert.strictEqual(PROCEDURAL_PRESET.bpm,80);
 for(const layer of['drone','granular','marbles','heart','cascade','hangar'])
  assert.ok(PROCEDURAL_PRESET[layer],layer+' layer preset');
 assert.ok(!PROCEDURAL_PRESET.pads&&!PROCEDURAL_PRESET.poly&&!PROCEDURAL_PRESET.harmonies,'generative melody removed');
 // Germán's exact mixer preset, 23 Dec 2026.
 assert.deepStrictEqual({...PROCEDURAL_PRESET.mix},
  {master:47,drone:33,granular:30,marbles:40,heart:47,cascade:100,hangar:100});
 // Grain attacks softened: fast attacks read as clicks.
 assert.ok(PROCEDURAL_PRESET.granular.attack>=0.015&&PROCEDURAL_PRESET.marbles.attack>=0.015,'softened grain attacks');
 assert.ok(PROCEDURAL_PRESET.cascade.attack>=0.015,'softened cascade attack');
 // No highs: drone/granular/cascade registers stay grave.
 assert.ok(Math.max(...PROCEDURAL_PRESET.drone.frequencies)<=98,'drone grave');
 assert.ok(Math.max(...PROCEDURAL_PRESET.cascade.scale)<=220,'cascade grave');
 assert.ok(Math.max(...PROCEDURAL_PRESET.cascade.powerScale)<Math.max(...PROCEDURAL_PRESET.cascade.scale),'power scale lower');
 assert.deepStrictEqual([...PROCEDURAL_PRESET.cascade.partials],[1,2.76,5.40]);
 assert.deepStrictEqual([...PROCEDURAL_PRESET.cascade.powerPartials],[1,2,3.02]);
 const src=fs.readFileSync('music-procedural.js','utf8');
 assert.ok(!/\.wav|\.m4a|monoidpack|fetch\(|AudioBuffer.*decode/i.test(src),'no assets or downloads');
 assert.match(src,/createConvolver/,'generated hangar convolution');
 // Topology modulates the space, never pitch choice.
 const line=proceduralPlan({tiles:6,junctions:0,turns:0,cycles:0},'line');
 const branch=proceduralPlan({tiles:10,junctions:3,turns:1,cycles:0},'branch');
 const circuit=proceduralPlan({tiles:10,junctions:1,turns:1,cycles:2},'circuit');
 assert.ok(branch.width>line.width,'junctions widen the space');
 assert.ok(circuit.darkness>0&&line.darkness===0,'circuits darken the space');
 assert.ok(branch.heart>line.heart,'bigger machine, stronger heart');
 assert.ok(proceduralPlan({tiles:1},'line').heart>0,'heart from first tile');
 assert.ok(proceduralPlan({tiles:1},'line').drone>0,'bed never zero');
 for(const mode of['game','cascade','shop','menu'])
  assert.ok(PROCEDURAL_PRESET.duck[mode]>0,mode+' never mutes the machine');
 assert.ok(PROCEDURAL_PRESET.duck.cascade<1,'cascade loses presence');
 // Cascade voice rules.
 const base=cascadeVoice({pip:6,op:'add',digits:1});
 const south=cascadeVoice({pip:6,op:'add',digits:1,y:0.9});
 assert.ok(Math.abs(south.frequency/base.frequency-2)<1e-9,'south half octave up');
 const huge=cascadeVoice({pip:6,op:'add',digits:30});
 assert.ok(huge.frequency<base.frequency,'magnitude weighs down');
 const mult=cascadeVoice({pip:3,op:'multiply'});
 const add=cascadeVoice({pip:3,op:'add'});
 assert.ok(mult.brightness>add.brightness&&mult.decay>add.decay,'multiply articulates brighter/longer');
 const repeat=cascadeVoice({pip:3,op:'add'},3);
 assert.ok(repeat.gain<add.gain,'repetition fades');
 const power=cascadeVoice({pip:6,power:2});
 assert.ok(power.power&&power.frequency<base.frequency,'power deck other scale');
 assert.deepStrictEqual([...power.partials],[1,2,3.02]);
 const rebound=cascadeVoice({pip:2,reverse:true});
 assert.ok(rebound.reverse&&rebound.decay>add.decay,'rebound swells');
 assert.strictEqual(cascadeVoice({pip:9}).pip,6,'pip clamped');
 // Runtime wiring: PROCEDURAL toggle default on, A/B against private stems,
 // stems/pack mandate over procedural (fix #208 preserved).
 const runtime=fs.readFileSync('music-runtime.js','utf8');
 assert.match(runtime,/id="musicProcedural" checked> PROCEDURAL/);
 assert.match(runtime,/createProceduralMachine/);
 assert.match(runtime,/procedural\.signal\(detail\)/);
 assert.match(runtime,/procedural\.object\('placement'\)/);
 assert.match(runtime,/if\(!available\(\)\.has\('F'\)\)\{/,'procedural only without stems/pack');
 assert.match(runtime,/if\(armed\)proceduralToggle\.checked=false/,'selecting stems disables procedural');
 // UI enriches cascade detail with spatial/operation data.
 const ui=fs.readFileSync('ui.js','utf8');
 assert.match(ui,/op:e\.op\|\|null/,'operation in cue detail');
 assert.match(ui,/wall:1-Math\.min/,'wall distance in cue detail');
 // Objects: tile on table, micro-impact model, grave wood, almost dry.
 assert.deepStrictEqual([...PROCEDURAL_PRESET.objects.partials],[1,1.5,2.3,3.7]);
 assert.ok(Math.max(...PROCEDURAL_PRESET.objects.woodHz)<=150,'wood modes grave');
 assert.ok(PROCEDURAL_PRESET.objects.attack>=0.015,'softened object attacks, no clicks');
 assert.ok(PROCEDURAL_PRESET.objects.wet<=0.1,'objects almost dry, minimal hangar');
 assert.ok(PROCEDURAL_PRESET.objects.maxVoices<=4,'object voice budget for mobile');
 for(const kind of['select','placement','rotate','illegal','reroll','undo']){
  const plan=objectPlan(kind);
  assert.strictEqual(plan.kind,kind);
  assert.ok(plan.wood>=90&&plan.wood<=150,kind+' wood register grave');
 }
 assert.ok(objectPlan('select').drag>=0.2&&objectPlan('select').drag<=0.26,'select drag long enough to perceive');
 assert.ok(objectPlan('placement').drag>0&&objectPlan('placement').drop>0,'placement drag settles into drop');
 assert.strictEqual(objectPlan('rotate').relays,2,'rotate double relay');
 assert.ok(objectPlan('illegal').wood<objectPlan('placement').wood,'illegal duller, no punishment');
 assert.strictEqual(objectPlan('reroll').drags,3,'reroll shuffles bone');
 assert.ok(objectPlan('undo').reverse,'undo reversed drag');
 assert.match(src,/micro-impact/i,'micro-impact model, not filtered friction');
 // Double-cascade fix: procedural mode suppresses legacy op note and
 // placement slap; stems route keeps previous behaviour.
 assert.match(runtime,/kind==='op'&&proceduralActive\(\)\)procedural\.signal\(detail\)/,'spatial cascade only voice in procedural');
 assert.match(runtime,/procedural\.object\('placement'\);/,'placement object always sounds');
 assert.ok(!/effects\.cue\('placement'/.test(runtime),'legacy slap never doubles placement');
 assert.match(runtime,/type==='object'\)\{procedural\.object\(kind\)\}/,'objects sound with pack/stems too');
 assert.ok(!/type==='object'[^}]*proceduralActive/.test(runtime),'object gate not tied to procedural mode');
 assert.match(runtime,/type==='object'/,'object events routed');
 for(const kind of['select','rotate','illegal','reroll','undo'])
  assert.match(ui,new RegExp("emitMachineAudio\\('object',\\{kind:'"+kind+"'\\}\\)"),kind+' hook in ui');
 // Audibility fix: foreground level, error recorded not swallowed.
 assert.ok(PROCEDURAL_PRESET.objects.level>=1.4,'object level audible on phone speaker');
 assert.ok(objectPlan('select').level>=0.75,'select foreground');
 assert.match(src,/lastObjectError/,'object failures recorded in snapshot');
 assert.match(src,/ctx\.resume\(\)/,'context resumed on gesture');
 // Segments: weight monotone in log(multiplier), saturated, register falls.
 const segSmall=segmentPlan(2),segMid=segmentPlan(100),segBig=segmentPlan(76104),segHuge=segmentPlan(1e12);
 assert.ok(segSmall.energy<segMid.energy&&segMid.energy<segBig.energy,'segment energy grows with log multiplier');
 assert.ok(segSmall.frequency>segMid.frequency&&segMid.frequency>segBig.frequency,'segment register falls, never slot-machine pitch');
 assert.ok(segSmall.decay<segBig.decay,'segment tail lengthens');
 assert.strictEqual(segHuge.energy,1,'segment energy saturated at ceiling');
 assert.strictEqual(segHuge.frequency,PROCEDURAL_PRESET.segments.minHz,'segment register floor');
 assert.ok(PROCEDURAL_PRESET.segments.attack>=0.015,'segment attack softened');
 assert.deepStrictEqual([...PROCEDURAL_PRESET.segments.partials],[1,2.76,5.40]);
 assert.match(runtime,/kind==='segment'\)\{procedural\.segment\(detail\)\}/,'segment sounds with stems too');
 assert.match(ui,/kind:'segment',multiplier:/,'recap emits segment with multiplier');
 // Legacy audit: rebound retired, rest rewritten grave, one voice each.
 assert.strictEqual(legacyPlan('rebound'),null,'rebound voice retired, cascade swell tells it');
 for(const kind of['split','teleport','coin','core','mod']){
  const plan=legacyPlan(kind);
  assert.ok(plan&&plan.voices.length>=1,kind+' rewritten');
  assert.ok(plan.voices.every(v=>v.hz<=220),kind+' grave register, no highs');
  assert.ok(plan.attack>=0.015,kind+' softened attack');
 }
 assert.match(runtime,/procedural\.legacy\(kind,detail\)/,'legacy routed to grave family');
 assert.ok(!/effects\.cue\('core'/.test(runtime),'core single voice');
 // Score rolodex: accelerating cards, capped, dead stop; final relay.
 const cards=scoreCardPlan(0,627000000,600);
 assert.ok(cards.count>2&&cards.count<=PROCEDURAL_PRESET.score.maxCards,'rolodex density capped');
 const gaps=cards.times.slice(1).map((t,i)=>t-cards.times[i]);
 assert.ok(gaps[1]<=gaps[0]+1e-9,'rolodex accelerates, no braking');
 assert.strictEqual(scoreCardPlan(100,100,600).count,0,'no growth, no cards');
 assert.match(src,/Double relay, second click commands/,'score final double relay');
 assert.match(ui,/kind:'score-cards',from:running,to:nextRunning/,'rolodex tied to displayed tween');
 assert.match(ui,/kind:'score-final'/,'final relay emitted');
 // Neon sync (24 Dec video 2): blink with the segment tiles lighting
 // on the darkened board, not card flight / Score count.
 const presentation=fs.readFileSync('presentation.js','utf8');
 const highlightAt=ui.indexOf("setCascadeHighlight(item.pieceIds||[],item.pieceIds||[]);\n      // Neon blink");
 assert.ok(highlightAt>0,'neon emitted at tile-light highlight frame');
 assert.ok(ui.indexOf("kind:'segment'",highlightAt)<ui.indexOf("el.classList.add('cascadeToScore')",highlightAt),
  'neon before card flight and score count');
 assert.ok(!/setTimeout\(\(\)=>\{if\(!cascadeControl\.skipSummary\)emitMachineAudio\('cue',segmentDetail\)\}/.test(ui),
  'no card-landing neon timer remains');
 // Coins dry small room, total heavier; scheduled on CSS line delays.
 assert.ok(coinPlan(false).wet<0.1&&coinPlan(true).level>coinPlan(false).level,'coins dry, total weighs more');
 assert.match(ui,/760\+index\*240/,'coin lines on visual delays');
 assert.match(ui,/kind:'coin-total'/,'coin total emitted');
 // Core sustained hum vs mod gear ratchet: distinct families.
 assert.strictEqual(corePlan().hz,65);assert.ok(corePlan().sustained&&corePlan().decay>1,'core hum stays');
 assert.ok(modPlan().ratchet&&modPlan().accelerating&&modPlan().teeth>=5,'mod gear ratchet');
 assert.match(runtime,/kind==='core'\)\{procedural\.core/,'core routed distinctive');
 assert.match(runtime,/kind==='mod'\)\{procedural\.mod/,'mod routed distinctive');
 // Neon blink: tone distinct per branch, contained, pattern ta ta tatasa.
 const neonTones=[0,1,2,3,4].map(b=>neonPlan(b).tone);
 assert.strictEqual(new Set(neonTones).size,5,'each branch its own neon tone');
 assert.ok(Math.min(...neonTones)>=500&&Math.max(...neonTones)<=900,'neon tone contained');
 assert.deepStrictEqual([...neonPlan(0).pattern],[0,0.09,0.17,0.21,0.26],'render 49 flash pattern');
 assert.deepStrictEqual([...neonPlan(0).flashGains],[0.7,0.5,0.85,0.6,1.0],'render 49 flash gains');
 assert.strictEqual(neonPlan(0).sizzleLevel,0.35,'render 49 sizzle');
 assert.strictEqual(neonPlan(0).sizzleDecay,90,'render 49 sizzle decay');
 assert.deepStrictEqual([...neonPlan(0).humHz],[100,200],'render 49 hum body');
 assert.deepStrictEqual([...neonPlan(0).humLevels],[0.22,0.08],'render 49 hum levels');
 assert.strictEqual(neonPlan(0).humAt,0.26,'render 49 hum entry');
 assert.strictEqual(PROCEDURAL_PRESET.neon.wet,0,'render 49 dry, no hangar ping');
 assert.match(ui,/branch:index/,'segment carries branch identity');

 // Evolution by round: silence -> heart -> drone -> granular -> full.
 assert.strictEqual(evolutionPlan({round:1,tiles:0}).phase,'silence');
 assert.strictEqual(evolutionPlan({round:1,tiles:1}).phase,'heart');
 assert.ok(!evolutionPlan({round:1,tiles:1}).drone,'heart alone first');
 assert.strictEqual(evolutionPlan({round:2,tiles:4}).phase,'drone');
 assert.strictEqual(evolutionPlan({round:5,tiles:10,marketCount:0}).phase,'drone','granular waits for first Market');
 assert.strictEqual(evolutionPlan({round:5,tiles:10,marketCount:1}).phase,'granular');
 assert.strictEqual(evolutionPlan({round:7,tiles:16,marketCount:2}).phase,'full');
 assert.ok(evolutionPlan({round:9,tiles:20,marketCount:3,generation:2}).power,'POWER widens');
 // Density demo-sparse with real silences, marbles grave and buried.
 const dens=densityPlan({tiles:20,junctions:4},evolutionPlan({round:9,tiles:20,marketCount:3}));
 assert.ok(dens.granular<=0.26&&dens.marbles<=0.2&&dens.silence,'full evolution still sparse, silences real (R15 bed)');
 assert.ok(proceduralPlan({tiles:40,junctions:8},'branch',evolutionPlan({round:15,tiles:40,marketCount:4})).marbles<=0.55,'marbles presence capped in full evolution');
 assert.ok(PROCEDURAL_PRESET.duck.cascade<=0.4,'bed ducks under cascade climax');
 assert.match(src,/const peak=voice\.gain\/\(i===0/,'cascade signal foreground unducked');
 assert.match(src,/1800,0,fg\)/,'rolodex dry foreground over bed');
 assert.strictEqual(densityPlan({tiles:4},evolutionPlan({round:2,tiles:4})).granular,0,'no granular before Market');
 assert.ok(Math.max(...PROCEDURAL_PRESET.marbles.tones)<=300,'marbles grave register');
 // Tap variation: consecutive taps never identical.
 for(let i=0;i<12;i++)assert.notStrictEqual(tapPlan(i).hz,tapPlan(i+1).hz,'tap varies');
 assert.ok(tapPlan(0).level<PROCEDURAL_PRESET.objects.level,'tap below objects');
 // Muffled overlays recover in ~300ms.
 assert.ok(muffledPlan(true).lowpassHz<1000&&muffledPlan(true).recoverMs<=350);
 assert.strictEqual(muffledPlan(false).lowpassHz,20000);
 // Title letters ascending grave, selector tone per mode, locked dull.
 const letterTones=[0,1,2,3,4,5].map(i=>titleLetterPlan(i).hz);
 assert.ok(letterTones.every((hz,i)=>i===0||hz>letterTones[i-1]),'letters ascend');
 assert.ok(Math.max(...letterTones)<=220&&titleLetterPlan(0).wet>=0.8,'letters grave, heavy hangar');
 assert.strictEqual(new Set([0,1,2,3,4,5,6].map(i=>selectorPlan(i).hz)).size,7,'mode tone each');
 assert.strictEqual(selectorPlan(3,false).hz,90,'locked dull');
 // Machine object shape without a real AudioContext.
 const machine=createProceduralMachine({activateAudio(){throw new Error('no ctx in test')}});
 assert.strictEqual(machine.isRunning(),false);
 assert.deepStrictEqual(machine.snapshot().layers,['DRONE','GRANULAR','MARBLES','HEART','CASCADE','HANGAR']);
 assert.strictEqual(machine.snapshot().mix.cascade,100);
 // Splash unlock: no graph/autoplay before a gesture; pre-gesture sounds
 // dropped+recorded (no suspended-clock burst); unlock is gesture-driven.
 assert.strictEqual(machine.isUnlocked(),false,'locked before first gesture');
 assert.strictEqual(machine.ui('letter',{index:0}),false,'letter before gesture dropped, not scheduled');
 assert.strictEqual(machine.object('placement'),false,'object before gesture dropped');
 assert.strictEqual(machine.snapshot().audio.lockedDrops,2,'locked drops recorded in snapshot');
 assert.strictEqual(machine.snapshot().audio.state,'none','no AudioContext created before gesture');
 assert.match(runtime,/addEventListener\('pointerdown',\(\)=>unlockAudio\('pointerdown'\),\{capture:true\}\)/,'unlock on first entry tap');
 assert.match(runtime,/addEventListener\('keydown',\(\)=>unlockAudio\('keydown'\),\{capture:true\}\)/,'unlock on first key');
 assert.match(runtime,/missedLetters/,'missed letters tracked for entry signature');
 assert.match(runtime,/order\*130/,'letter replay spaced, never a backlog burst');
 assert.match(runtime,/music-unlock/,'unlock state in diagnostics');
 assert.match(src,/async function unlock/,'unlock waits for running');
 assert.match(src,/await ctx\.resume\(\)/,'resume awaited before letters');
 assert.match(src,/unlocked=ctx\.state==='running'/,'unlocked only when running');
 assert.match(runtime,/await procedural\.unlock/,'runtime replays letters after resume resolves');
 // Reroll back: coloured/POWER tiles show plain black back, no pips/marks.
 assert.match(ui,/if\(fx==='back'\)return`<div class="domino back/,'back renders plain black shell');
 assert.ok(!/domino\$\{cls\}\$\{powerClass\(t\)\}/.test(ui.slice(ui.indexOf("if(fx==='back')"),ui.indexOf("if(fx==='back')")+220)),'back carries no colour classes');
 // Declutter: priority wins, close labels suppressed, cap enforced.
 const V=require('../presentation.js');
 const kept=V.declutterLabels([{x:0,y:0,priority:1},{x:0.5,y:0,priority:5},{x:5,y:5,priority:2}],2.4,8);
 assert.strictEqual(kept.length,2);assert.ok(kept.some(l=>l.priority===5),'highest priority kept');
 assert.strictEqual(V.declutterLabels(Array.from({length:20},(_,i)=>({x:i*3,y:0,priority:1})),2.4,8).length,8,'label cap');
 assert.match(ui,/routeLabelGate/,'route preview markers decluttered');
 // Purchase till (render 48): keys/drawer/bell/coins dry on fg.
 assert.strictEqual(PROCEDURAL_PRESET.purchase.wet,0,'purchase dry Market bus');
 assert.deepStrictEqual([...purchasePlan().keys],[0.05,0.16,0.27],'render 48 keys');
 assert.deepStrictEqual([...purchasePlan().keyBodyHz],[180,220,260],'render 48 key bodies');
 assert.strictEqual(purchasePlan().drawerAt,0.42,'render 48 drawer');
 assert.strictEqual(purchasePlan().drawerSeconds,0.5,'render 48 drawer slide');
 assert.deepStrictEqual([...purchasePlan().bellHz],[1568,2093],'render 48 bell');
 assert.strictEqual(purchasePlan().bellAt,0.55,'render 48 bell time');
 assert.deepStrictEqual([...purchasePlan().coins],[0.72,0.82,0.95],'render 48 coins');
 assert.deepStrictEqual([...purchasePlan().coinHz],[2637,3136,3520],'render 48 coin tones');
 assert.match(src,/kind==='purchase'/,'purchase voice exists');
 assert.match(src,/render 48 approved/,'purchase render 48 exact');assert.match(src,/Render 49 exact/,'neon render 49 exact');
 assert.ok((ui.match(/kind:'purchase'/g)||[]).length>=6,'purchase emitted on buy paths');
 // Signal tree START origin + portal out of animated modal.
 assert.match(ui,/chainStart/,'START origin node in signal tree');
 assert.match(ui,/document\.body\.appendChild\(map\)/,'tree portalled to body, FIT/CLOSE unclipped');
 const theme=fs.readFileSync('ui-theme.css','utf8');
 assert.match(theme,/\.chainMap\{position:fixed;inset:0;z-index:2000/,'tree above modal');
 // Seamless system strip: theme-color from palette --bg, all themes.
 const pwa=fs.readFileSync('pwa.js','utf8');
 assert.match(pwa,/getPropertyValue\('--bg'\)/,'theme colour read from palette var');
 assert.match(pwa,/data-stage-round/,'stage palette changes resync strip');
 assert.match(theme,/body\.endlessPalette\{--bg:/,'endless palette defines --bg');
 assert.match(theme,/body\.infinitePalette,body\.ouroborosPalette\{--bg:/,'infinite/ouroboros palette defines --bg');
 // Peaks: master ceiling 0.89 soft-knee after limiter.
 const {MASTER_CEILING,ceilingCurve}=await import('../experiments/audio-lab/stem-player.js');
 assert.strictEqual(MASTER_CEILING,0.89,'documented ceiling -1 dBFS');
 const curve=ceilingCurve(2048);
 assert.ok(Math.max(...curve)<=0.89&&Math.min(...curve)>=-0.89,'curve never exceeds ceiling');
 const at=(x)=>curve[Math.round((x+1)/2*(curve.length-1))];
 assert.ok(Math.abs(at(0.5)-0.5)<0.01,'linear below knee, mix untouched');
 assert.ok(at(1)<0.89&&at(1)>0.85,'full-scale sum compressed under ceiling');
 const stemSrc=fs.readFileSync('experiments/audio-lab/stem-player.js','utf8');
 assert.match(stemSrc,/limiter\.connect\(ceiling\);ceiling\.connect\(context\.destination\)/,'ceiling last before destination');
 // Heart R1 presence: floor + harmonic, mix 47 intact.
 assert.ok(proceduralPlan({tiles:1},'line',evolutionPlan({round:1,tiles:1})).heart>=0.85,'heart presence floor from first tile');
 const heartPeak=(PROCEDURAL_PRESET.mix.heart/100)*PROCEDURAL_PRESET.heart.trim*0.85*(PROCEDURAL_PRESET.mix.master/100);
 assert.ok(heartPeak>0.11,'heart peak audible on phone speaker, was ~0.067');
 assert.ok(PROCEDURAL_PRESET.heart.harmonic>0,'octave harmonic carries heartbeat on small speakers');
 assert.strictEqual(PROCEDURAL_PRESET.mix.heart,47,'approved heart mix level intact');
 // EARNED: dry foreground, no hangar, no muffle, no duck.
 assert.strictEqual(PROCEDURAL_PRESET.coins.wet,0,'coins no hangar wet');
 assert.ok(PROCEDURAL_PRESET.coins.level>=1.5,'coins foreground level');
 assert.strictEqual(coinPlan(true).wet,0,'coin total dry');
 assert.match(src,/fg\.connect\(graph\.effects\)/,'foreground bus bypasses overlay muffle');
 assert.match(src,/preset\.coins\.level\*plan\.level\*0\.5,preset\.coins\.attack,0\.07,0,fg/,'coin tone dry on fg, unducked');
 // Reroll sync: sound at first reveal frame, not at tap. Measured
 // offset: 90 ms hidden + REROLL_BLACK_MS 500 black hold = 590 ms
 // before the hand actually moves (dealIn reveal, staggered 75 ms).
 const rerollBlock=ui.slice(ui.indexOf('async function doReroll'),ui.indexOf('async function doReroll')+900);
 assert.ok(!rerollBlock.startsWith("async function doReroll(){if(uiBusy||!GAME.canUseReroll())return;emitMachineAudio"),
  'reroll sound not emitted at tap/logical tick');
 assert.ok(rerollBlock.indexOf('await wait(D.REROLL_BLACK_MS)')<rerollBlock.indexOf("kind:'reroll'"),
  'reroll emitted after black hold, on reveal frame');
 assert.ok(rerollBlock.indexOf("kind:'reroll'")<rerollBlock.indexOf("handFx[i]='reveal'"),
  'reroll emitted as first reveal renders, before stagger loop');
 const data=fs.readFileSync('data.js','utf8');
 assert.match(data,/REROLL_BLACK_MS:500/,'black hold constant measured');
 assert.match(rerollBlock,/await wait\(90\)/,'hidden phase measured: total offset 590 ms');
 console.log('music-procedural ok');
})().catch(error=>{console.error(error);process.exit(1)});

// Procedural sonic space: the machine is the base, the cascade is the
// musical element. No assets, no stems, no downloads. Presentation/audio
// only: this module observes topology and cascade events, it never mutates
// gameplay state, scoring, routing or the seeded RNG (its own grain/pattern
// state is local and seeded).
//
// Approved direction (Germán, 23 Dec 2026, iterated by ear in chat):
// not a melody but a continuous sonic space that events excite. Granular
// cloud + rolling marbles over a deep mechanical heart in a huge empty
// hangar. No highs, no glass, no random melody, no generic bleeps.
// The machine never stops during a cascade; it only loses presence
// (ducking, never mute). Grain attacks are softened (15-25 ms minimum):
// fast grain attacks read as clicks even with no waveform discontinuity.
//
// Mix levels are Germán's exact mixer preset of 23 Dec 2026, stored 0-100
// as he set them and mapped to gain by level/100 in each layer (documented
// per layer below). In that preset drone/granular/marbles/heart/hangar had
// solo=true and cascade solo=false; that was the listening state of the
// base, not a cascade mute, so cascade plays at its set volume 100.
export const PROCEDURAL_PRESET=Object.freeze({
 bpm:80,
 // Mixer preset (0-100). Gain mapping: linear level/100, then a fixed
 // per-layer trim so 100 stays below clipping when layers sum.
 mix:Object.freeze({master:47,drone:33,granular:30,marbles:40,heart:47,cascade:100,hangar:100}),
 drone:{frequencies:Object.freeze([49,73.42,98]),lfoHz:0.04,filterHz:420,trim:0.30},
 granular:{tones:Object.freeze([98,130.81,164.81,196]),grainMin:0.25,grainMax:0.7,
  attack:0.02,intervalMs:140,trim:0.16,maxVoices:14},
 marbles:{tones:Object.freeze([196,233.08,261.63,293.66]),grainMin:0.08,grainMax:0.3,
  attack:0.02,intervalMs:90,trim:0.035,maxVoices:10,filterHz:900},
 // Trim 0.55->0.70 + presence floor below (24 Dec video: heart inaudible
 // between R1 plays, RMS~0; mix 47 unchanged, safety/presence trim only).
 heart:{fromHz:86,toHz:34,decay:1.1,trim:0.70,presenceFloor:0.85,harmonic:0.35},
 cascade:{scale:Object.freeze([98,110,130.81,146.83,164.81,196,220]),
  // Extra decks / POWER tiles: lower scale, harmonic partials, other material.
  powerScale:Object.freeze([73.42,87.31,98,116.54,130.81,146.83,174.61]),
  partials:Object.freeze([1,2.76,5.40]),powerPartials:Object.freeze([1,2,3.02]),
  attack:0.018,trim:0.20,minIntervalMs:55,maxVoices:10,repeatDecay:0.75},
 hangar:{seconds:4.5,decay:2.6,tailFilterHz:900,trim:0.85},
 // Objects: tile on table. Approved model (renders 20/21): NOT filtered
 // friction noise (rejected by ear) but micro-impacts whose density
 // follows a velocity profile, exciting grave wood modes, low table
 // rumble, settle tap, almost dry. Level trim 1.6 (23 Dec fix): at 0.5
 // with master 47 and plan 0.55 the drag sat ~-30 dB under the bed and
 // was inaudible on a phone speaker; objects are foreground gestures.
 // Implemented as noise through wood
 // resonators with micro-amplitude modulation (mobile voice budget).
 objects:{level:1.6,woodHz:Object.freeze([110,130,150]),partials:Object.freeze([1,1.5,2.3,3.7]),
  dragSeconds:0.22,attack:0.015,filterHz:1100,wet:0.08,maxVoices:4},
 // Segments: recap ladder (render 22 'escalera peso' approved by ear).
 // Weight from log of the multiplier the segment contributes: bigger
 // piece, more energy, lower register, longer tail, saturated ceiling.
 // Never pitch ascending between segments (no slot-machine ladder).
 segments:{level:1.5,attack:0.018,partials:Object.freeze([1,2.76,5.40]),
  baseHz:220,minHz:82,wet:0.55,maxVoices:3,logCeiling:5},
 // Legacy audit: split/teleport/coin/core/mod rewritten in the grave
 // wood/metal/hangar family; rebound retired (cascade swell tells it).
 legacy:{level:1.1,attack:0.016,wet:0.35,maxVoices:6},
 // Score rolodex (renders 24/32/35 approved): paper cards accelerating
 // with displayed growth, dead stop, double-relay final. Coins dry small
 // room (28), core sustained hum (26), mod gear ratchet (29).
 score:{level:1.2,attack:0.008,maxCards:26,minIntervalMs:38,wet:0.12},
 // EARNED dry foreground: level up, zero hangar wet, routed around the
 // overlay muffle (video: inaudible under the reward modal).
 coins:{level:1.5,attack:0.008,wet:0},
 core:{level:1.0,hz:65,attack:0.18,decay:1.6,wet:0.4},
 mod:{level:1.1,attack:0.008,teeth:6,wet:0.15},
 // Neon blink per recap segment (render 42 approved): ta, ta, tatasa
 // fluorescent strike + 100 Hz hum tail. Tone changes per branch so it
 // never repeats identically; contained consonant range. Metallic weight
 // hit stays underneath at reduced level, full only for huge segments.
 // Render 49 exact: erratic flashes with gaps, highpass sizzle + branch
 // tone, then 100+200 Hz hum body. Dry, as rendered; no modal ping.
 neon:{level:0.9,attack:0.001,tones:Object.freeze([523.25,587.33,659.25,783.99,880]),
  pattern:Object.freeze([0,0.09,0.17,0.21,0.26]),
  flashGains:Object.freeze([0.7,0.5,0.85,0.6,1.0]),
  sizzleLevel:0.35,sizzleDecay:90,toneLevel:0.30,toneDecay:55,flashSeconds:0.07,
  humAt:0.26,humHz:Object.freeze([100,200]),humLevels:Object.freeze([0.22,0.08]),
  humToneLevel:0.10,humSeconds:0.55,humAttack:0.05,humDecay:3.2,wet:0,metalUnder:0.45},
 // Evolution by round (24 Dec plan): silence, heart, drone, granular
 // after first Market, marbles buried R7+, POWER widens the space.
 evolution:{fadeSeconds:6,granularFromMarket:1,marblesFromRound:7},
 // Density like the approved 2+6 demo: sparse events, real silences.
 density:{granularBase:0.06,granularPerTile:0.006,granularMax:0.26,
  marblesBase:0.04,marblesPerJunction:0.02,marblesMax:0.2},
 // Tap: fingertip, below objects, never identical twice in a row.
 tap:{level:0.35,attack:0.006,baseHz:190,variation:0.22},
 // Muffled overlays: machine in the next room, back in ~300 ms.
 muffled:{lowpassHz:650,level:0.55,recoverMs:300},
 // Title letters (render 47) and mode selector neon (render 46).
 title:{level:0.32,attack:0.03,decay:0.9,wet:0.9,
  tones:Object.freeze([98,130.81,146.83,164.81,196,220])},
 selector:{level:0.7,attack:0.006,wet:0.3,
  tones:Object.freeze([523.25,587.33,659.25,698.46,783.99,880,987.77])},
 ui:{level:0.55,attack:0.006,wet:0.12},
 // Purchase: old till (render 48 approved) keys, drawer, contained
 // bell, coins settling. Dry Market bus (fg), no casino.
 purchase:{level:1.25,attack:0.001,wet:0,
  keys:Object.freeze([0.05,0.16,0.27]),keyBodyHz:Object.freeze([180,220,260]),
  keyNoiseLevel:0.5,keyNoiseDecay:160,keyBodyLevel:0.25,keyBodyDecay:60,keySeconds:0.08,
  drawerAt:0.42,drawerSeconds:0.5,drawerLevel:0.35,
  bellAt:0.55,bellHz:Object.freeze([1568,2093]),bellLevels:Object.freeze([0.22,0.11]),
  bellDecays:Object.freeze([7,10]),bellSeconds:0.9,
  coins:Object.freeze([0.72,0.82,0.95]),coinHz:Object.freeze([2637,3136,3520]),
  coinLevel:0.10,coinDecay:28,coinSeconds:0.25},
 duck:{game:1,cascade:0.4,shop:0.6,menu:0.15,overlay:0.55}
});
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const levelGain=(level,trim)=>(clamp(Number(level)||0,0,100)/100)*trim;
// Pure plan: topology scene -> sonic-space parameters. Deterministic.
// Topology modulates presence/density of the space, never pitch choice:
// the cascade carries pitch, the machine carries texture.
export function proceduralPlan(topology={},scene='line',evolution=null){
 const tiles=Math.max(0,Number(topology.tiles)||0);
 const junctions=Math.max(0,Number(topology.junctions)||0);
 const turns=Math.max(0,Number(topology.turns)||0);
 const cycles=Math.max(0,Number(topology.cycles)||0);
 const size=clamp((tiles-1)/18,0,1);
 return Object.freeze({
  scene,tiles,size,
  // Heart from the first tile; never zero while running.
  heart:tiles>=1?0.85+0.15*size:0, // presence floor: audible between R1 plays
  // The bed never reaches zero once the machine exists.
  drone:evolution?!evolution.drone?0:0.35+0.65*size:(tiles>=1?0.5+0.5*size:0.25),
  granular:evolution?!evolution.granular?0:0.12+0.45*size:(tiles>=2?0.2+0.4*size:0),
  marbles:evolution?!evolution.marbles?0:clamp(0.12+0.35*size+junctions*0.03,0,0.55):(tiles>=2?clamp(0.15+0.3*size+junctions*0.03,0,0.5):0),
  evolution:evolution?evolution.phase:'full',
  density:densityPlan(topology,evolution),
  // Branching widens the space; circuits darken it (more hangar, less dry).
  width:scene==='branch'?clamp(0.4+junctions*0.15,0,1):0.3,
  darkness:scene==='circuit'?clamp(0.3+cycles*0.2,0,1):scene==='winding'?clamp(0.15+turns*0.05,0,0.7):0
 });
}
// Pure cascade voice plan: one signal event -> pitch/articulation/gain.
// Exported for tests; deterministic given the repeat count.
export function cascadeVoice(detail={},repeats=0,preset=PROCEDURAL_PRESET){
 const pip=clamp(Math.floor(Number(detail.pip)||0),0,6);
 const power=Number(detail.power)>1||detail.power===true;
 const scale=power?preset.cascade.powerScale:preset.cascade.scale;
 let frequency=scale[pip];
 // South half of the board sounds an octave up; north stays grave.
 if(Number(detail.y)>0.5)frequency*=2;
 // Magnitude weighs: huge numbers sound lower, up to half an octave.
 const digits=clamp(Math.floor(Number(detail.digits)||1),1,30);
 frequency*=Math.pow(2,-digits/60);
 const op=String(detail.op||'');
 const reverse=!!detail.reverse||op==='rebound';
 let gain=levelGain(preset.mix.cascade,preset.cascade.trim)
  *Math.pow(preset.cascade.repeatDecay,Math.max(0,repeats));
 let brightness=0.4,decay=0.45;
 if(op==='multiply'){brightness=0.55;decay=0.6;gain*=1.15}
 else if(op==='add'){brightness=0.3;decay=0.38}
 if(Number(detail.mod)>1){gain*=1.3;brightness=Math.max(brightness,0.6)}
 if(reverse)decay=0.8; // swell articulation, direction reversal
 return Object.freeze({pip,power,frequency,pan:clamp(Number(detail.pan)||0,-0.7,0.7),
  // Distance to the nearest wall: 1 at the wall (more reflection), 0 centre.
  wall:clamp(Number(detail.wall)||0,0,1),gain,brightness,decay,reverse,
  partials:power?preset.cascade.powerPartials:preset.cascade.partials});
}
// Pure object plan: kind -> physical gesture parameters. Exported for tests.
export function objectPlan(kind='select',preset=PROCEDURAL_PRESET){
 const kinds={
  select:{drag:preset.objects.dragSeconds,drop:0,wood:130,level:0.8},
  placement:{drag:0.12,drop:1,wood:120,level:1},
  rotate:{drag:0,drop:0,wood:150,level:0.4,relays:2},
  illegal:{drag:0,drop:0.7,wood:90,level:0.6},
  reroll:{drag:0.3,drop:0,wood:140,level:0.7,drags:3},
  undo:{drag:0.22,drop:0,wood:115,level:0.8,reverse:true}
 };
 return Object.freeze({kind,...(kinds[kind]||kinds.select),
  partials:preset.objects.partials,wet:preset.objects.wet,attack:preset.objects.attack});
}
// Pure segment plan: multiplier -> weight. Monotone in log(multiplier),
// saturated at logCeiling so the biggest segment weighs, not shouts.
export function segmentPlan(multiplier=1,preset=PROCEDURAL_PRESET){
 const cfg=preset.segments;
 const log=Math.max(0,Math.log10(Math.max(1,Number(multiplier)||1)));
 const weight=Math.min(1,log/cfg.logCeiling);
 return Object.freeze({multiplier:Math.max(1,Number(multiplier)||1),log,weight,
  energy:0.25+0.75*weight,
  frequency:cfg.baseHz*Math.pow(cfg.minHz/cfg.baseHz,weight),
  decay:0.7+1.5*weight,attack:cfg.attack,partials:cfg.partials,wet:cfg.wet});
}
// Pure legacy plan after audit. rebound:null = retired voice.
export function legacyPlan(kind,preset=PROCEDURAL_PRESET){
 const kinds={
  rebound:null,
  split:{voices:[{hz:147,pan:-0.35,delay:0},{hz:110,pan:0.35,delay:0.05}],decay:0.8,level:0.7},
  teleport:{voices:[{hz:196,pan:0,delay:0,endHz:73}],decay:0.9,level:0.65},
  coin:{voices:[{hz:165,pan:0,delay:0},{hz:131,pan:0,delay:0.07},{hz:98,pan:0,delay:0.15}],decay:0.35,level:0.6},
  core:{voices:[{hz:82,pan:0,delay:0}],decay:1.4,level:0.85},
  mod:{voices:[{hz:175,pan:0,delay:0},{hz:117,pan:0,delay:0.04}],decay:0.7,level:0.7}
 };
 if(!(kind in kinds))return null;
 const plan=kinds[kind];
 return plan?Object.freeze({kind,...plan,attack:preset.legacy.attack,wet:preset.legacy.wet}):null;
}
// Pure rolodex plan: card times accelerate across the tween, count by
// growth magnitude, capped for mobile. No braking: last card, dead stop.
export function scoreCardPlan(from=0,to=0,durationMs=300,preset=PROCEDURAL_PRESET){
 const growth=Math.abs((Number(to)||0)-(Number(from)||0));
 const magnitude=growth>0?Math.log10(growth+1):0;
 const count=growth<=0?0:Math.max(2,Math.min(preset.score.maxCards,Math.round(3+magnitude*3)));
 const duration=Math.max(0,Number(durationMs)||0)/1000;
 const times=[];let interval=0.16,t=0;
 for(let i=0;i<count;i++){times.push(Math.min(duration,t));interval=Math.max(preset.score.minIntervalMs/1000,interval*0.82);t+=interval}
 return Object.freeze({count,times:Object.freeze(times),duration,magnitude,attack:preset.score.attack,wet:preset.score.wet});
}
export function coinPlan(total=false,preset=PROCEDURAL_PRESET){
 return Object.freeze({total:!!total,level:total?1:0.65,clicks:total?3:2,wet:preset.coins.wet,attack:preset.coins.attack});
}
export function corePlan(preset=PROCEDURAL_PRESET){
 return Object.freeze({hz:preset.core.hz,partials:Object.freeze([1,2,2.76]),attack:preset.core.attack,decay:preset.core.decay,wet:preset.core.wet,sustained:true});
}
export function modPlan(preset=PROCEDURAL_PRESET){
 return Object.freeze({teeth:preset.mod.teeth,accelerating:true,attack:preset.mod.attack,wet:preset.mod.wet,ratchet:true});
}
export function purchasePlan(preset=PROCEDURAL_PRESET){
 const p=preset.purchase;
 return Object.freeze({keys:p.keys,keyBodyHz:p.keyBodyHz,keyNoiseLevel:p.keyNoiseLevel,
  keyNoiseDecay:p.keyNoiseDecay,keyBodyLevel:p.keyBodyLevel,keyBodyDecay:p.keyBodyDecay,
  keySeconds:p.keySeconds,drawerAt:p.drawerAt,drawerSeconds:p.drawerSeconds,
  drawerLevel:p.drawerLevel,bellAt:p.bellAt,bellHz:p.bellHz,bellLevels:p.bellLevels,
  bellDecays:p.bellDecays,bellSeconds:p.bellSeconds,coins:p.coins,coinHz:p.coinHz,
  coinLevel:p.coinLevel,coinDecay:p.coinDecay,coinSeconds:p.coinSeconds,wet:p.wet});
}
// Pure neon plan (render 49 exact): branch identity -> distinct tone.
export function neonPlan(branch=0,preset=PROCEDURAL_PRESET){
 const tones=preset.neon.tones;
 let index;
 if(Number.isFinite(Number(branch))&&String(branch).trim()!=='')index=Math.abs(Math.floor(Number(branch)));
 else{index=0;for(const ch of String(branch))index=(index*31+ch.charCodeAt(0))>>>0}
 return Object.freeze({branch,tone:tones[index%tones.length],pattern:preset.neon.pattern,
  flashGains:preset.neon.flashGains,sizzleLevel:preset.neon.sizzleLevel,
  sizzleDecay:preset.neon.sizzleDecay,toneLevel:preset.neon.toneLevel,
  toneDecay:preset.neon.toneDecay,flashSeconds:preset.neon.flashSeconds,
  humAt:preset.neon.humAt,humHz:preset.neon.humHz,humLevels:preset.neon.humLevels,
  humToneLevel:preset.neon.humToneLevel,humSeconds:preset.neon.humSeconds,
  humAttack:preset.neon.humAttack,humDecay:preset.neon.humDecay,
  attack:preset.neon.attack,wet:preset.neon.wet});
}

// Pure evolution plan: round/market/generation -> which layers exist.
// Round is 1-based as shown to the player.
export function evolutionPlan(detail={},preset=PROCEDURAL_PRESET){
 const round=Math.max(1,Number(detail.round)||1);
 const markets=Math.max(0,Number(detail.marketCount)||0);
 const generation=Math.max(1,Number(detail.generation)||1);
 const tiles=Math.max(0,Number(detail.tiles)||0);
 const phase=tiles<1?'silence':round<2?'heart':round<4?'drone':
  markets<preset.evolution.granularFromMarket?'drone':
  round<preset.evolution.marblesFromRound?'granular':'full';
 return Object.freeze({round,markets,generation,phase,
  heart:tiles>=1,drone:phase!=='silence'&&phase!=='heart',
  granular:phase==='granular'||phase==='full',
  marbles:phase==='full',power:generation>1,
  width:generation>1?1:0.6,hangar:generation>1?1.25:1,
  fadeSeconds:preset.evolution.fadeSeconds});
}
// Pure density plan: grain probability per tick, demo-sparse with silences.
export function densityPlan(topology={},evolution=null,preset=PROCEDURAL_PRESET){
 const tiles=Math.max(0,Number(topology.tiles)||0);
 const junctions=Math.max(0,Number(topology.junctions)||0);
 const d=preset.density;
 const granular=evolution&&!evolution.granular?0:
  Math.min(d.granularMax,d.granularBase+tiles*d.granularPerTile);
 const marbles=evolution&&!evolution.marbles?0:
  Math.min(d.marblesMax,d.marblesBase+junctions*d.marblesPerJunction);
 return Object.freeze({granular,marbles,silence:granular<0.5&&marbles<0.5});
}
// Pure tap plan: deterministic variation by tap count, never identical
// twice in a row (pitch/body/noise all move).
export function tapPlan(count=0,preset=PROCEDURAL_PRESET){
 const n=Math.max(0,Math.floor(Number(count)||0));
 const wave=Math.sin(n*2.399963); // golden angle: never repeats nearby
 return Object.freeze({count:n,
  hz:preset.tap.baseHz*(1+wave*preset.tap.variation),
  body:0.75+0.25*Math.cos(n*1.7),noise:0.5+0.5*Math.abs(Math.sin(n*0.9+1)),
  level:preset.tap.level,attack:preset.tap.attack});
}
export function muffledPlan(on=false,preset=PROCEDURAL_PRESET){
 return Object.freeze({on:!!on,lowpassHz:on?preset.muffled.lowpassHz:20000,
  level:on?preset.muffled.level:1,recoverMs:preset.muffled.recoverMs});
}
export function titleLetterPlan(index=0,preset=PROCEDURAL_PRESET){
 const i=clamp(Math.floor(Number(index)||0),0,preset.title.tones.length-1);
 return Object.freeze({index:i,hz:preset.title.tones[i],level:preset.title.level,
  attack:preset.title.attack,decay:preset.title.decay,wet:preset.title.wet});
}
export function selectorPlan(index=0,available=true,preset=PROCEDURAL_PRESET){
 const i=Math.abs(Math.floor(Number(index)||0))%preset.selector.tones.length;
 return Object.freeze({index:i,available:!!available,
  hz:available?preset.selector.tones[i]:90,level:preset.selector.level,
  attack:preset.selector.attack,wet:preset.selector.wet});
}
export function createProceduralMachine(player,initialPreset=PROCEDURAL_PRESET){
 let preset=initialPreset;
 let ctx=null,out=null,wet=null,timer=null,origin=0,nextBeat=0;
 let plan=proceduralPlan({},'line');
 let duck=1,running=false,noiseBuffer=null,droneNodes=[];
 let lastSignalAt=0,signalVoices=0,granularVoices=0,marbleVoices=0,objectVoices=0,segmentVoices=0,legacyVoices=0,scoreVoices=0;
 let hits=0,grains=0,notes=0,seed=0x51ab3,lastObjectError='',tapCount=0,muffleFilter=null,muffleGain=null,defeated=false;
 let unlocked=false,unlockSource='',lockedDrops=0,lastLockedKind='',fg=null;
 const repeats=new Map();
 const sources=new Set();
 const rnd=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/4294967296};
 function noise(){
  if(noiseBuffer)return noiseBuffer;
  noiseBuffer=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);
  const pcm=noiseBuffer.getChannelData(0);let last=0,s=0x9e3779b9;
  for(let i=0;i<pcm.length;i++){s^=s<<13;s^=s>>>17;s^=s<<5;
   const white=(s>>>0)/2147483648-1;last=(last+0.02*white)/1.02;pcm[i]=last*3.2;}
  return noiseBuffer;
 }
 // Generated hangar impulse: decaying noise, darkened inside the impulse.
 // No asset, generated once per start.
 function hangarImpulse(){
  const length=Math.floor(ctx.sampleRate*preset.hangar.seconds);
  const buffer=ctx.createBuffer(2,length,ctx.sampleRate);
  let s=0x2545f491;
  for(let channel=0;channel<2;channel++){
   const pcm=buffer.getChannelData(channel);let last=0;
   for(let i=0;i<length;i++){s^=s<<13;s^=s>>>17;s^=s<<5;
    const white=(s>>>0)/2147483648-1;
    last+=0.18*(white-last);
    pcm[i]=last*Math.pow(1-i/length,preset.hangar.decay)*2.4;}
  }
  return buffer;
 }
 function track(node){sources.add(node);node.onended=()=>{sources.delete(node);try{node.disconnect()}catch{}};return node}
 function env(at,peak,attack,decay,destination){
  const gain=ctx.createGain();
  gain.gain.setValueAtTime(0,at);
  gain.gain.linearRampToValueAtTime(Math.max(0.0001,peak),at+attack);
  gain.gain.exponentialRampToValueAtTime(0.00012,at+attack+decay);
  gain.gain.linearRampToValueAtTime(0,at+attack+decay+0.02);
  gain.connect(destination||out);return gain;
 }
 function panNode(pan,destination){
  if(!ctx.createStereoPanner)return destination;
  const p=ctx.createStereoPanner();p.pan.value=clamp(pan,-0.85,0.85);
  p.connect(destination);return p;
 }
 function heartBeat(at,velocity){
  const osc=track(ctx.createOscillator());osc.type='sine';
  osc.frequency.setValueAtTime(preset.heart.fromHz,at);
  osc.frequency.exponentialRampToValueAtTime(preset.heart.toHz,at+0.14);
  const peak=levelGain(preset.mix.heart,preset.heart.trim)*velocity*plan.heart*duck;
  osc.connect(env(at,peak,0.012,preset.heart.decay));
  osc.connect(env(at,peak*0.35,0.012,preset.heart.decay,wet));
  osc.start(at);osc.stop(at+preset.heart.decay+0.1);hits++;
  // 2nd harmonic: phone speakers barely reproduce 34-86 Hz; the octave
  // carries the heartbeat between plays without raising the mix.
  const harm=track(ctx.createOscillator());harm.type='sine';
  harm.frequency.setValueAtTime(preset.heart.fromHz*2,at);
  harm.frequency.exponentialRampToValueAtTime(preset.heart.toHz*2,at+0.14);
  harm.connect(env(at,peak*preset.heart.harmonic,0.012,preset.heart.decay*0.7));
  harm.start(at);harm.stop(at+preset.heart.decay*0.7+0.1);
 }
 function grain(layer,at){
  const cfg=preset[layer];
  const voices=layer==='granular'?granularVoices:marbleVoices;
  if(voices>=cfg.maxVoices)return;
  if(layer==='granular')granularVoices++;else marbleVoices++;
  const length=cfg.grainMin+rnd()*(cfg.grainMax-cfg.grainMin);
  const tone=cfg.tones[Math.floor(rnd()*cfg.tones.length)];
  const osc=track(ctx.createOscillator());osc.type='sine';osc.frequency.value=tone;
  const filter=ctx.createBiquadFilter();filter.type='lowpass';
  filter.frequency.value=layer==='marbles'?cfg.filterHz:900;
  const presence=layer==='granular'?plan.granular:plan.marbles;
  const peak=levelGain(preset.mix[layer],cfg.trim)*presence*duck*(0.6+rnd()*0.7);
  // Hann-like window: softened attack, symmetric release. No click.
  const gain=ctx.createGain();
  gain.gain.setValueAtTime(0,at);
  gain.gain.linearRampToValueAtTime(Math.max(0.0001,peak),at+Math.max(cfg.attack,length*0.35));
  gain.gain.linearRampToValueAtTime(0,at+length);
  const dest=panNode((rnd()*2-1)*plan.width,gain);
  osc.connect(filter);filter.connect(dest);
  const wetGain=ctx.createGain();wetGain.gain.value=0.5;
  gain.connect(out);gain.connect(wetGain);wetGain.connect(wet);
  osc.start(at);osc.stop(at+length+0.05);grains++;
  setTimeout(()=>{if(layer==='granular')granularVoices=Math.max(0,granularVoices-1);
   else marbleVoices=Math.max(0,marbleVoices-1)},length*1000+60);
 }
 function startDrone(){
  const filter=ctx.createBiquadFilter();filter.type='lowpass';
  filter.frequency.value=preset.drone.filterHz;
  const gain=ctx.createGain();
  gain.gain.value=levelGain(preset.mix.drone,preset.drone.trim)*plan.drone;
  filter.connect(gain);gain.connect(out);
  const wetGain=ctx.createGain();wetGain.gain.value=0.4;
  gain.connect(wetGain);wetGain.connect(wet);
  droneNodes.push({gain});
  preset.drone.frequencies.forEach((frequency,i)=>{
   const osc=track(ctx.createOscillator());osc.type='sine';osc.frequency.value=frequency;
   const voice=ctx.createGain();voice.gain.value=1/(i+1.4);
   const lfo=track(ctx.createOscillator());lfo.frequency.value=preset.drone.lfoHz*(1+i*0.37);
   const lfoGain=ctx.createGain();lfoGain.gain.value=0.22/(i+1.4);
   lfo.connect(lfoGain);lfoGain.connect(voice.gain);
   osc.connect(voice);voice.connect(filter);osc.start();lfo.start();
  });
  // Hangar air: filtered noise floor so the space never reaches zero.
  const src=track(ctx.createBufferSource());src.buffer=noise();src.loop=true;
  const airFilter=ctx.createBiquadFilter();airFilter.type='lowpass';airFilter.frequency.value=220;
  const airGain=ctx.createGain();airGain.gain.value=0.012;
  src.connect(airFilter);airFilter.connect(airGain);airGain.connect(out);src.start();
 }
 function scheduleBeat(beat,at){
  if(plan.heart>0&&beat%2===0){heartBeat(at,1);heartBeat(at+0.18,0.6)}
 }
 function tick(){
  if(!running||!ctx)return;
  const beatLength=60/preset.bpm,now=ctx.currentTime;
  let safety=0;
  while(origin+nextBeat*beatLength<now+0.35&&safety++<16){
   const at=origin+nextBeat*beatLength;
   if(at>=now+0.01)scheduleBeat(nextBeat,at);
   nextBeat++;
  }
  if(plan.granular>0&&rnd()<(plan.density?.granular??0.3))grain('granular',now+0.03+rnd()*0.08);
  if(plan.marbles>0&&rnd()<(plan.density?.marbles??0.25))grain('marbles',now+0.03+rnd()*0.06);
 }
 function start(){
  if(running)return true;
  unlocked=true;if(!unlockSource)unlockSource='start';
  ensureGraph(); // Shared hangar: one generated space for every layer.
  origin=ctx.currentTime+0.06;nextBeat=0;running=true;repeats.clear();
  startDrone();timer=setInterval(tick,90);tick();
  return true;
 }
 function stop(){
  running=false;
  if(timer!==null){clearInterval(timer);timer=null}
  for(const node of[...sources]){try{node.stop()}catch{}}
  sources.clear();droneNodes=[];repeats.clear();
  granularVoices=0;marbleVoices=0;signalVoices=0;objectVoices=0;segmentVoices=0;legacyVoices=0;
  if(out){try{out.disconnect()}catch{}out=null}
  wet=null;fg=null;
 }
 function update(topology,scene,acousticMode='game',evolution=null){
  plan=proceduralPlan(topology,scene,evolution);
  duck=preset.duck[acousticMode]??1;
  // Ducking lowers presence; it never mutes the machine.
  if(duck<=0)duck=preset.duck.menu;
  for(const node of droneNodes)
   if(node.gain&&ctx)node.gain.gain.setTargetAtTime(
    levelGain(preset.mix.drone,preset.drone.trim)*plan.drone*duck,ctx.currentTime,preset.evolution.fadeSeconds/3);
  return plan;
 }
 // SIGNAL: the cascade is the musical element. Modal grave tone per event,
 // pitch by pip value, pan/register/wall from board position when the
 // detail carries it, articulation by operation, repetition fades.
 function signal(detail={}){
  if(!running||!ctx)return false;
  const now=performance.now();
  if(now-lastSignalAt<preset.cascade.minIntervalMs||signalVoices>=preset.cascade.maxVoices)return false;
  lastSignalAt=now;signalVoices++;
  const key=detail.piece??detail.tile??null;
  const seen=key===null?0:(repeats.get(key)||0);
  if(key!==null)repeats.set(key,seen+1);
  const voice=cascadeVoice(detail,seen,preset);
  const at=ctx.currentTime+0.012;
  const filter=ctx.createBiquadFilter();filter.type='lowpass';
  filter.frequency.value=500+voice.brightness*1600;
  const dry=ctx.createGain();dry.gain.value=1-voice.wall*0.6;
  const wetSend=ctx.createGain();wetSend.gain.value=0.35+voice.wall*0.85+plan.darkness*0.3;
  const dest=panNode(voice.pan,filter);
  filter.connect(dry);dry.connect(out);
  filter.connect(wetSend);wetSend.connect(wet);
  voice.partials.forEach((ratio,i)=>{
   const osc=track(ctx.createOscillator());osc.type='sine';
   osc.frequency.value=voice.frequency*ratio;
   const peak=voice.gain/(i===0?1:i===1?2.8:7); // cascade foreground: bed ducks, signal does not
   const gain=ctx.createGain();
   if(voice.reverse){
    // Rebound: swell in, direction reversal, then decay.
    gain.gain.setValueAtTime(0,at);
    gain.gain.linearRampToValueAtTime(Math.max(0.0001,peak),at+0.16);
    gain.gain.exponentialRampToValueAtTime(0.00012,at+0.16+voice.decay);
   }else{
    gain.gain.setValueAtTime(0,at);
    gain.gain.linearRampToValueAtTime(Math.max(0.0001,peak),at+preset.cascade.attack);
    gain.gain.exponentialRampToValueAtTime(0.00012,at+preset.cascade.attack+voice.decay);
   }
   gain.gain.linearRampToValueAtTime(0,at+voice.decay+0.25);
   osc.connect(gain);gain.connect(dest);
   osc.start(at);osc.stop(at+voice.decay+0.35);
  });
  setTimeout(()=>{signalVoices=Math.max(0,signalVoices-1)},140);
  hits++;notes++;return true;
 }
 // OBJECTS: tile dragged on the table. Micro-impacts (noise through
 // grave wood resonators, density following a velocity profile) plus
 // low table rumble and a settle tap; almost dry, minimal hangar.
 // Splash unlock: the graph is created/resumed only inside a real user
 // gesture (runtime pointerdown/keydown). Sounds requested before that
 // are dropped and recorded, never scheduled into a suspended clock
 // (which would burst out on resume) and never fake-autoplayed.
 function gate(kind){
  if(unlocked&&ctx&&ctx.state==='running')return true;
  lockedDrops++;lastLockedKind=kind;return false;
 }
 // Unlock resolves only when the context is actually running: marking
 // unlocked before resume() settled scheduled title letters into a
 // suspended clock and the logo stayed mute (24 Dec video, build .3).
 async function unlock(source='gesture'){
  try{ensureGraph()}catch(e){lastObjectError=String(e?.message||e);return false}
  unlockSource=source;
  if(ctx.state!=='running'){try{await ctx.resume()}catch(e){lastObjectError=String(e?.message||e)}}
  unlocked=ctx.state==='running';
  return unlocked;
 }
 function ensureGraph(){
  if(ctx&&out){
   if(ctx.state!=='running')ctx.resume()?.catch?.(e=>{lastObjectError=String(e?.message||e)});
   return true;
  }
  const graph=player.activateAudio();ctx=graph.context;
  if(ctx.state!=='running')ctx.resume()?.catch?.(e=>{lastObjectError=String(e?.message||e)});
  out=ctx.createGain();out.gain.value=levelGain(preset.mix.master,1);
  muffleFilter=ctx.createBiquadFilter();muffleFilter.type='lowpass';
  muffleFilter.frequency.value=20000;
  muffleGain=ctx.createGain();muffleGain.gain.value=1;
  out.connect(muffleFilter);muffleFilter.connect(muffleGain);
  muffleGain.connect(graph.effects);
  // Dry foreground bus (EARNED coins): same master level, bypasses the
  // overlay muffle so the counter stays clearly audible, no hangar.
  fg=ctx.createGain();fg.gain.value=levelGain(preset.mix.master,1);
  fg.connect(graph.effects);
  const convolver=ctx.createConvolver();convolver.buffer=hangarImpulse();
  const tail=ctx.createBiquadFilter();tail.type='lowpass';
  tail.frequency.value=preset.hangar.tailFilterHz;
  wet=ctx.createGain();wet.gain.value=levelGain(preset.mix.hangar,preset.hangar.trim);
  wet.connect(convolver);convolver.connect(tail);tail.connect(out);
  return true;
 }
 function dragSound(at,duration,wood,level,reverse=false){
  const cfg=preset.objects;
  // Velocity profile: accelerate then stop (reverse for undo).
  const points=48,curve=new Float32Array(points);
  for(let i=0;i<points;i++){
   const phase=i/(points-1),velocity=Math.pow(Math.sin(Math.PI*phase),0.8);
   // Micro-impact density: irregular amplitude at impact rate.
   const micro=0.55+0.45*Math.abs(Math.sin(phase*duration*(reverse?260:340)+rnd()*2));
   curve[i]=Math.max(0.0001,level*velocity*micro);
  }
  if(reverse)curve.reverse();
  const src=track(ctx.createBufferSource());src.buffer=noise();src.loop=true;
  const shape=ctx.createGain();shape.gain.setValueCurveAtTime(curve,at,duration);
  src.connect(shape);
  cfg.partials.forEach((ratio,i)=>{
   const filter=ctx.createBiquadFilter();filter.type='bandpass';
   filter.frequency.value=wood*ratio;filter.Q.value=7-i;
   const gain=ctx.createGain();gain.gain.value=cfg.level/(i+1.6);
   shape.connect(filter);filter.connect(gain);gain.connect(out);
   const wetGain=ctx.createGain();wetGain.gain.value=cfg.wet;
   gain.connect(wetGain);wetGain.connect(wet);
  });
  // Low table rumble following the same velocity.
  const rumbleFilter=ctx.createBiquadFilter();rumbleFilter.type='lowpass';
  rumbleFilter.frequency.value=140;
  const rumbleGain=ctx.createGain();rumbleGain.gain.value=cfg.level*0.8;
  shape.connect(rumbleFilter);rumbleFilter.connect(rumbleGain);rumbleGain.connect(out);
  src.start(at,rnd()*1.5);src.stop(at+duration+0.03);
  // Settle tap at the end of the drag.
  dropSound(at+duration-0.01,wood*1.3,level*0.35,0.05);
 }
 function dropSound(at,wood,level,decay=0.22){
  const cfg=preset.objects;
  [[1,1],[1.5,0.5]].forEach(([ratio,amp])=>{
   const osc=track(ctx.createOscillator());osc.type='sine';
   osc.frequency.value=wood*ratio;
   const filter=ctx.createBiquadFilter();filter.type='lowpass';
   filter.frequency.value=cfg.filterHz;
   osc.connect(filter);
   filter.connect(env(at,cfg.level*level*amp*duck,cfg.attack,decay));
   const wetEnv=env(at,cfg.level*level*amp*cfg.wet*duck,cfg.attack,decay,wet);
   filter.connect(wetEnv);
   osc.start(at);osc.stop(at+decay+0.1);
  });
  const src=track(ctx.createBufferSource());src.buffer=noise();
  const filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=700;
  src.connect(filter);
  filter.connect(env(at,cfg.level*level*0.35*duck,cfg.attack,0.035));
  src.start(at,rnd()*1.5);src.stop(at+0.07);
 }
 function relayClick(at,level){
  const src=track(ctx.createBufferSource());src.buffer=noise();
  const filter=ctx.createBiquadFilter();filter.type='bandpass';
  filter.frequency.value=1100;filter.Q.value=4;
  src.connect(filter);
  filter.connect(env(at,preset.objects.level*level*duck,preset.objects.attack,0.03));
  src.start(at,rnd()*1.5);src.stop(at+0.06);
 }
 function object(kind='select'){
  if(!gate('object'))return false;
  if(objectVoices>=preset.objects.maxVoices)return false;
  try{ensureGraph()}catch(e){lastObjectError=String(e?.message||e);return false}
  objectVoices++;
  const plan=objectPlan(kind,preset),at=ctx.currentTime+0.01;
  const level=plan.level*duck;
  if(plan.relays){relayClick(at,level);relayClick(at+0.09,level*0.7)}
  else if(plan.drags){
   for(let i=0;i<plan.drags;i++)
    dragSound(at+i*0.13,0.2,plan.wood+(i-1)*12,level*0.8);
  }else{
   if(plan.drag>0)dragSound(at,plan.drag,plan.wood,level,plan.reverse);
   if(plan.drop>0)dropSound(at+(plan.drag||0)+0.02,plan.wood,level*plan.drop);
  }
  setTimeout(()=>{objectVoices=Math.max(0,objectVoices-1)},450);
  hits++;return true;
 }
 function metalHit(at,hz,energy,decay,wetSend,pan=0,endHz=null){
  const filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=1400;
  const dest=panNode(pan,filter);
  filter.connect(env(at,energy,preset.segments.attack,decay));
  filter.connect(env(at,energy*wetSend,preset.segments.attack,decay,wet));
  preset.segments.partials.forEach((ratio,i)=>{
   const osc=track(ctx.createOscillator());osc.type='sine';
   osc.frequency.setValueAtTime(hz*ratio,at);
   if(endHz)osc.frequency.exponentialRampToValueAtTime(Math.max(30,endHz*ratio),at+decay*0.8);
   const g=ctx.createGain();g.gain.value=1/(i===0?1:i===1?2.2:5.5);
   osc.connect(g);g.connect(dest);osc.start(at);osc.stop(at+decay+0.15);
  });
  const src=track(ctx.createBufferSource());src.buffer=noise();
  const nf=ctx.createBiquadFilter();nf.type='lowpass';nf.frequency.value=700;
  src.connect(nf);nf.connect(env(at,energy*0.3,preset.segments.attack,0.04));
  src.start(at,rnd()*1.5);src.stop(at+0.08);
 }
 // SEGMENTS: one metallic hit per recap segment, weight by log of the
 // multiplier it contributes. Sounds with stems too, like objects.
 function segment(detail={}){
  if(!gate('segment'))return false;
  if(segmentVoices>=preset.segments.maxVoices)return false;
  try{ensureGraph()}catch(e){lastObjectError=String(e?.message||e);return false}
  segmentVoices++;
  const plan=segmentPlan(detail.multiplier,preset);
  const at=ctx.currentTime+0.01;
  const metalLevel=preset.segments.level*plan.energy*(plan.weight>=0.9?1:preset.neon.metalUnder);
  metalHit(at,plan.frequency,metalLevel,plan.decay,plan.wet,
   Math.max(-0.6,Math.min(0.6,Number(detail.pan)||0)));
  // Neon blink foreground, tone by branch identity, same settle tick.
  const neon=neonPlan(detail.branch??detail.label??0,preset);
  const NL=preset.neon.level;
  neon.pattern.forEach((offset,i)=>{
   const g=neon.flashGains[i];
   exactNoise(at+offset,NL*neon.sizzleLevel*g,neon.sizzleDecay,neon.flashSeconds,'highpass',3200,fg);
   exactTone(at+offset,neon.tone,NL*neon.toneLevel*g,neon.toneDecay,neon.flashSeconds,fg,6500);
  });
  neon.humHz.forEach((hz,i)=>{
   const osc=track(ctx.createOscillator());osc.type='sine';osc.frequency.value=hz;
   const gain=ctx.createGain(),t0=at+neon.humAt;
   gain.gain.setValueAtTime(0,t0);
   gain.gain.linearRampToValueAtTime(NL*neon.humLevels[i],t0+neon.humAttack);
   gain.gain.exponentialRampToValueAtTime(0.00012,t0+neon.humSeconds);
   osc.connect(gain);gain.connect(fg);osc.start(t0);osc.stop(t0+neon.humSeconds+0.05);
  });
  exactTone(at+neon.humAt,neon.tone,NL*neon.humToneLevel,neon.humDecay,neon.humSeconds,fg,6500);
  setTimeout(()=>{segmentVoices=Math.max(0,segmentVoices-1)},950);
  hits++;return true;
 }
 // LEGACY rewritten: grave metal/wood in shared hangar. rebound retired.
 function legacy(kind,detail={}){
  if(!gate('legacy'))return false;
  const plan=legacyPlan(kind,preset);
  if(!plan)return false;
  if(legacyVoices>=preset.legacy.maxVoices)return false;
  try{ensureGraph()}catch(e){lastObjectError=String(e?.message||e);return false}
  legacyVoices++;
  const at=ctx.currentTime+0.01;
  for(const v of plan.voices)
   metalHit(at+v.delay,v.hz,preset.legacy.level*plan.level*duck,plan.decay,plan.wet,v.pan,v.endHz||null);
  setTimeout(()=>{legacyVoices=Math.max(0,legacyVoices-1)},450);
  hits++;return true;
 }
 function noiseHit(at,level,attack,decay,filterHz,wetSend,dest){
  const src=track(ctx.createBufferSource());src.buffer=noise();
  const filter=ctx.createBiquadFilter();filter.type='bandpass';filter.frequency.value=filterHz;filter.Q.value=0.8;
  src.connect(filter);filter.connect(env(at,level,attack,decay,dest));
  if(wetSend>0)filter.connect(env(at,level*wetSend,attack,decay,wet));
  src.start(at,rnd()*1.5);src.stop(at+decay+0.08);
 }
 function toneHit(at,hz,level,attack,decay,wetSend=0,dest){
  const osc=track(ctx.createOscillator());osc.type='sine';osc.frequency.value=hz;
  osc.connect(env(at,level,attack,decay,dest));
  if(wetSend>0)osc.connect(env(at,level*wetSend,attack,decay,wet));
  osc.start(at);osc.stop(at+decay+0.1);
 }
 // Exact-render helpers: exponential envelopes as in renders 48/49,
 // one-pole filter coefficients mapped to biquad frequencies.
 function expEnv(at,peak,decayRate,seconds,destination){
  const gain=ctx.createGain();
  gain.gain.setValueAtTime(Math.max(0.0001,peak),at);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.00012,peak*Math.exp(-decayRate*seconds)),at+seconds);
  gain.gain.linearRampToValueAtTime(0,at+seconds+0.01);
  gain.connect(destination||out);return gain;
 }
 function exactNoise(at,peak,decayRate,seconds,type,freq,destination){
  const src=track(ctx.createBufferSource());src.buffer=noise();
  const filter=ctx.createBiquadFilter();filter.type=type;filter.frequency.value=freq;
  src.connect(filter);filter.connect(expEnv(at,peak,decayRate,seconds,destination));
  src.start(at,rnd()*1.5);src.stop(at+seconds+0.05);
 }
 function exactTone(at,hz,peak,decayRate,seconds,destination,filterHz=0){
  const osc=track(ctx.createOscillator());osc.type='sine';osc.frequency.value=hz;
  if(filterHz){const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=filterHz;
   osc.connect(f);f.connect(expEnv(at,peak,decayRate,seconds,destination));}
  else osc.connect(expEnv(at,peak,decayRate,seconds,destination));
  osc.start(at);osc.stop(at+seconds+0.05);
 }
 // SCORE rolodex: cards tied to the displayed tween; final double relay.
 function score(kind,detail={}){
  if(!gate('score'))return false;
  try{ensureGraph()}catch(e){lastObjectError=String(e?.message||e);return false}
  const at=ctx.currentTime+0.005;
  if(kind==='cards'){
   if(scoreVoices>=2)return false;scoreVoices++;
   const plan=scoreCardPlan(detail.from,detail.to,detail.durationMs,preset);
   plan.times.forEach((t,i)=>noiseHit(at+t,preset.score.level*(0.5+0.6*(plan.count?i/plan.count:0)),preset.score.attack,0.045,1800,0,fg)); // rolodex dry foreground over bed
   setTimeout(()=>{scoreVoices=Math.max(0,scoreVoices-1)},(plan.duration+0.3)*1000);
  }else if(kind==='final'){
   // Double relay, second click commands, minimal grave body (render 35).
   noiseHit(at,preset.score.level*0.7,preset.score.attack,0.04,1500,0,fg);
   noiseHit(at+0.07,preset.score.level*1.0,preset.score.attack,0.045,1700,0,fg);
   toneHit(at+0.07,110,preset.score.level*0.35,0.012,0.35,0,fg);
  }else if(kind==='coin-line'||kind==='coin-total'){
   const plan=coinPlan(kind==='coin-total',preset);
   // Dry foreground (fg bus): no hangar wet, no overlay muffle, and no
   // duck -- EARNED must read clearly over the reward modal.
   for(let i=0;i<plan.clicks;i++){
    toneHit(at+i*0.08,340,preset.coins.level*plan.level*0.5,preset.coins.attack,0.07,0,fg);
    noiseHit(at+i*0.08,preset.coins.level*plan.level*0.4,preset.coins.attack,0.035,1200,0,fg);
   }
   if(plan.total)toneHit(at,98,preset.coins.level*0.5,0.012,0.4,0,fg);
  }
  hits++;return true;
 }
 // CORE: sustained modal hum switches on and stays (render 26).
 function core(){
  if(!gate('core'))return false;
  try{ensureGraph()}catch(e){lastObjectError=String(e?.message||e);return false}
  const plan=corePlan(preset),at=ctx.currentTime+0.01;
  plan.partials.forEach((ratio,i)=>toneHit(at,plan.hz*ratio,preset.core.level*duck/(i+1),plan.attack,plan.decay,plan.wet));
  hits++;return true;
 }
 // MOD: gear ratchet, teeth engaging accelerating + bolt (render 29).
 function mod(){
  if(!gate('mod'))return false;
  try{ensureGraph()}catch(e){lastObjectError=String(e?.message||e);return false}
  const plan=modPlan(preset);let at=ctx.currentTime+0.01,interval=0.09;
  for(let i=0;i<plan.teeth;i++){
   toneHit(at,420,preset.mod.level*(0.3+i*0.12)*duck,plan.attack,0.05,plan.wet);
   noiseHit(at,preset.mod.level*(0.3+i*0.12)*duck,plan.attack,0.035,1600,plan.wet);
   at+=interval;interval*=0.82;
  }
  toneHit(at,110,preset.mod.level*0.8*duck,0.012,0.3,plan.wet);
  noiseHit(at,preset.mod.level*0.6*duck,plan.attack,0.05,900,plan.wet);
  hits++;return true;
 }

 function setMuffled(on){
  const plan=muffledPlan(on,preset);
  if(!ctx||!muffleFilter)return plan;
  const t=ctx.currentTime,tc=plan.recoverMs/3000;
  muffleFilter.frequency.setTargetAtTime(plan.lowpassHz,t,tc);
  muffleGain.gain.setTargetAtTime(plan.level,t,tc);
  return plan;
 }
 // TAP + UI family: one sound per gesture, variation guaranteed.
 function ui(kind,detail={}){
  if(!gate('ui'))return false;
  try{ensureGraph()}catch(e){lastObjectError=String(e?.message||e);return false}
  const at=ctx.currentTime+0.004;
  if(kind==='tap'){
   const plan=tapPlan(tapCount++,preset);
   toneHit(at,plan.hz,plan.level*plan.body*duck,plan.attack,0.09,0.05);
   noiseHit(at,plan.level*0.5*plan.noise*duck,plan.attack,0.03,900,0.03);
  }else if(kind==='letter'){
   const plan=titleLetterPlan(detail.index,preset);
   [1,2,2.76].forEach((r,i)=>toneHit(at,plan.hz*r,plan.level*duck/(i+1),plan.attack,plan.decay,plan.wet));
  }else if(kind==='mode'||kind==='mode-locked'){
   const plan=selectorPlan(detail.index,kind==='mode',preset);
   toneHit(at,plan.hz,plan.level*0.6*duck,plan.attack,0.12,plan.wet);
   noiseHit(at,plan.level*0.4*duck,plan.attack,0.04,2200,plan.wet);
   if(kind==='mode')toneHit(at,100,plan.level*0.3*duck,0.01,0.2,plan.wet);
  }else if(kind==='confirm'){
   noiseHit(at,preset.ui.level*0.8*duck,preset.ui.attack,0.04,1500,preset.ui.wet);
   toneHit(at,98,preset.ui.level*0.5*duck,0.012,0.35,preset.ui.wet);
  }else if(kind==='toggle'){
   const hz=detail.on?880:620;
   noiseHit(at,preset.ui.level*0.6*duck,preset.ui.attack,0.03,1800,preset.ui.wet);
   noiseHit(at+0.055,preset.ui.level*0.75*duck,preset.ui.attack,0.03,hz*2,preset.ui.wet);
  }else if(kind==='purchase'){
   const L=preset.purchase.level,plan=purchasePlan(preset);
   plan.keys.forEach((t,i)=>{
    exactNoise(at+t,L*plan.keyNoiseLevel,plan.keyNoiseDecay,plan.keySeconds,'lowpass',2600,fg);
    exactTone(at+t,plan.keyBodyHz[i],L*plan.keyBodyLevel,plan.keyBodyDecay,plan.keySeconds,fg);
   });
   {const src=track(ctx.createBufferSource());src.buffer=noise();src.loop=true;
    const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=560;
    const g=ctx.createGain(),t0=at+plan.drawerAt;
    g.gain.setValueAtTime(0,t0);
    g.gain.linearRampToValueAtTime(L*plan.drawerLevel,t0+plan.drawerSeconds/2);
    g.gain.linearRampToValueAtTime(0,t0+plan.drawerSeconds);
    src.connect(f);f.connect(g);g.connect(fg);src.start(t0,rnd()*1.5);src.stop(t0+plan.drawerSeconds+0.05);}
   plan.bellHz.forEach((hz,i)=>exactTone(at+plan.bellAt,hz,L*plan.bellLevels[i],
    plan.bellDecays[i],plan.bellSeconds,fg,9000));
   plan.coins.forEach((t,i)=>exactTone(at+t,plan.coinHz[i],L*plan.coinLevel,
    plan.coinDecay,plan.coinSeconds,fg,11000));
  }else if(kind==='market-reroll'){
   for(let i=0;i<3;i++)noiseHit(at+i*0.09,preset.ui.level*0.55*duck,preset.ui.attack,0.06,1100,0.05);
  }else if(kind==='cant-afford'||kind==='locked'){
   toneHit(at,90,preset.ui.level*0.8*duck,0.014,0.22,0.05);
  }else if(kind==='unlock'){
   [98,146.83,196].forEach((hz,i)=>toneHit(at+i*0.14,hz,preset.ui.level*0.7*duck,0.03,0.9,0.7));
  }else if(kind==='defeat'){
   if(defeated)return false;defeated=true;
   // Machine loses presence; heart stops in one last thump, then silence.
   heartBeat(at,1);
   if(ctx&&muffleFilter){muffleFilter.frequency.setTargetAtTime(400,at+0.4,0.8);
    muffleGain.gain.setTargetAtTime(0.25,at+0.4,0.8)}
   setTimeout(()=>{defeated=false;setMuffled(false)},4000);
  }else{ // click: one discreet mechanical click for menus/settings
   noiseHit(at,preset.ui.level*0.55*duck,preset.ui.attack,0.03,1600,preset.ui.wet);
   toneHit(at,240,preset.ui.level*0.25*duck,preset.ui.attack,0.05,preset.ui.wet);
  }
  hits++;return true;
 }
 // Live mix from the Audio Lab: swap the preset and retune the running
 // graph (master/fg/wet/drone) without restarting the machine.
 function setPreset(next){
  if(!next||typeof next!=='object')return false;
  preset=next;
  if(ctx&&out){
   const t=ctx.currentTime;
   out.gain.setTargetAtTime(levelGain(preset.mix.master,1),t,0.05);
   if(fg)fg.gain.setTargetAtTime(levelGain(preset.mix.master,1),t,0.05);
   if(wet)wet.gain.setTargetAtTime(levelGain(preset.mix.hangar,preset.hangar.trim),t,0.05);
   for(const node of droneNodes)
    if(node.gain)node.gain.gain.setTargetAtTime(
     levelGain(preset.mix.drone,preset.drone.trim)*plan.drone*duck,t,0.1);
  }
  return true;
 }
 function snapshot(){
  return{running,bpm:preset.bpm,scene:plan.scene,plan:{...plan},duck,
   layers:['DRONE','GRANULAR','MARBLES','HEART','CASCADE','HANGAR'],
   mix:{...preset.mix},hits,grains,notes,objectError:lastObjectError,
   audio:{unlocked,state:ctx?ctx.state:'none',unlockSource,lockedDrops,lastLockedKind}};
 }
 return Object.freeze({start,stop,update,signal,object,segment,legacy,score,core,mod,ui,setMuffled,setPreset,snapshot,unlock,isUnlocked:()=>unlocked&&!!ctx&&ctx.state==='running',isRunning:()=>running});
}

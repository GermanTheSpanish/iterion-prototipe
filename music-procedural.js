// Procedural machine music: the machine synthesises its own sound.
// No assets, no stems, no downloads. Presentation/audio only: this module
// observes topology and cascade events, it never mutates gameplay state,
// scoring, routing or the seeded RNG (its own noise/pattern state is local).
//
// Designed by exclusion (Germán's audio brief): no generic sci-fi bleeps,
// no arcade, no continuous cinematic intensity, no over-present notes, no
// jackpot. Physical timbres only — membrane, relay, metal, air — low/mid
// registers, low density, silence and space. The machine never stops
// during a cascade; it only loses presence (ducking, never mute).
export const PROCEDURAL_PRESET=Object.freeze({
 bpm:80,
 master:0.5,
 world:{level:0.05,filterHz:220,resonanceHz:55},
 drums:{kick:0.5,relay:0.16,pulse:0.10},
 pads:{level:0.10,detuneCents:7,attack:2.4,release:3.2,barsPerChord:8},
 poly:{level:0.07,maxVoices:3},
 signal:{level:0.20,minIntervalMs:70,maxVoices:6},
 objects:{level:0.16},
 duck:{game:1,cascade:0.4,shop:0.55,menu:0.12},
 // Harmony families from the Space Drift spectral analysis (provisional,
 // listening approval pending): C/G emphasis and Bb/F movement.
 harmonies:Object.freeze([
  Object.freeze({name:'C/G',pad:[48,55,60,64],poly:[60,62,64,67,69]}),
  Object.freeze({name:'Bb/F',pad:[46,53,58,62],poly:[58,60,62,65,67]}),
  Object.freeze({name:'F/Bb',pad:[41,48,53,57],poly:[53,55,57,60,62]})
 ])
});
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const midiHz=m=>440*Math.pow(2,(m-69)/12);
// Pure plan: topology scene -> musical parameters. Deterministic, testable.
export function proceduralPlan(topology={},scene='line'){
 const tiles=Math.max(0,Number(topology.tiles)||0);
 const junctions=Math.max(0,Number(topology.junctions)||0);
 const turns=Math.max(0,Number(topology.turns)||0);
 const cycles=Math.max(0,Number(topology.cycles)||0);
 const size=clamp((tiles-1)/18,0,1);
 return Object.freeze({
  scene,tiles,size,
  // Drums are the heart from the first tile; never zero while running.
  drums:tiles>=1?0.55+0.45*size:0,
  world:0.35+0.65*size,
  pads:tiles>=2?0.3+0.7*size:0,
  // Straight = calm line, winding = serpentine, branch = splitting
  // voices, circuit = corrupted timbre (detune + soft saturation).
  polyDensity:scene==='branch'?clamp(0.35+junctions*0.12,0,0.9)
   :scene==='winding'?clamp(0.3+turns*0.08,0,0.8)
   :scene==='circuit'?0.45:0.22,
  polyVoices:scene==='branch'?Math.min(3,1+junctions):1,
  corrupt:scene==='circuit'?clamp(0.3+cycles*0.2,0,1):0,
  register:scene==='circuit'?-2:scene==='winding'?2:0
 });
}
export function createProceduralMachine(player,preset=PROCEDURAL_PRESET){
 let ctx=null,out=null,timer=null,origin=0,nextStep=0,plan=proceduralPlan({},'line');
 let duck=1,running=false,noiseBuffer=null,padNodes=[],chordIndex=-1;
 let lastSignalAt=0,signalVoices=0,hits=0,notes=0,seed=0x51ab3;
 const sources=new Set();
 const rnd=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/4294967296};
 function noise(ctx){
  if(noiseBuffer)return noiseBuffer;
  noiseBuffer=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);
  const pcm=noiseBuffer.getChannelData(0);let last=0,s=0x9e3779b9;
  for(let i=0;i<pcm.length;i++){s^=s<<13;s^=s>>>17;s^=s<<5;
   const white=(s>>>0)/2147483648-1;last=(last+0.02*white)/1.02;pcm[i]=last*3.2;}
  return noiseBuffer;
 }
 function env(at,peak,attack,decay,destination){
  const gain=ctx.createGain();
  gain.gain.setValueAtTime(0,at);
  gain.gain.linearRampToValueAtTime(Math.max(0.0001,peak),at+attack);
  gain.gain.exponentialRampToValueAtTime(0.00012,at+attack+decay);
  gain.gain.linearRampToValueAtTime(0,at+attack+decay+0.01);
  gain.connect(destination||out);return gain;
 }
 function track(node){sources.add(node);node.onended=()=>{sources.delete(node);try{node.disconnect()}catch{}};return node}
 function kick(at,velocity){
  const osc=track(ctx.createOscillator());
  osc.type='sine';
  osc.frequency.setValueAtTime(118,at);
  osc.frequency.exponentialRampToValueAtTime(46,at+0.11);
  osc.connect(env(at,preset.drums.kick*velocity*plan.drums*duck,0.004,0.22));
  osc.start(at);osc.stop(at+0.26);hits++;
 }
 function relay(at,velocity,pan=0){
  const src=track(ctx.createBufferSource());src.buffer=noise(ctx);
  const filter=ctx.createBiquadFilter();filter.type='bandpass';
  filter.frequency.value=2600;filter.Q.value=6;
  let dest=env(at,preset.drums.relay*velocity*duck,0.002,0.035);
  if(ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=pan;p.connect(dest);dest=p}
  src.connect(filter);filter.connect(dest);
  src.start(at,rnd()*1.5);src.stop(at+0.06);hits++;
 }
 function pulse(at){
  const osc=track(ctx.createOscillator());osc.type='triangle';osc.frequency.value=55;
  osc.connect(env(at,preset.drums.pulse*plan.drums*duck,0.01,0.3));
  osc.start(at);osc.stop(at+0.34);
 }
 function startWorld(){
  const src=track(ctx.createBufferSource());src.buffer=noise(ctx);src.loop=true;
  const filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=preset.world.filterHz;
  const gain=ctx.createGain();gain.gain.value=preset.world.level*plan.world;
  src.connect(filter);filter.connect(gain);gain.connect(out);src.start();
  const res=track(ctx.createOscillator());res.type='sine';res.frequency.value=preset.world.resonanceHz;
  const rg=ctx.createGain();rg.gain.value=preset.world.level*0.35;
  res.connect(rg);rg.connect(out);res.start();
  padNodes.push({worldGain:gain});
 }
 function chordAt(bar){
  const idx=Math.floor(bar/preset.pads.barsPerChord)%preset.harmonies.length;
  if(idx===chordIndex||plan.pads<=0)return;chordIndex=idx;
  const harmony=preset.harmonies[idx],now=ctx.currentTime;
  for(const node of padNodes)if(node.padGain){
   node.padGain.gain.cancelScheduledValues(now);
   node.padGain.gain.setTargetAtTime(0,now,preset.pads.release/3);
   const osc=node.osc;setTimeout(()=>{try{osc.stop()}catch{}},preset.pads.release*1200);
  }
  padNodes=padNodes.filter(n=>n.worldGain);
  for(const midi of harmony.pad){
   for(const detune of[-preset.pads.detuneCents,preset.pads.detuneCents]){
    const osc=track(ctx.createOscillator());osc.type='triangle';
    osc.frequency.value=midiHz(midi);osc.detune.value=detune+plan.corrupt*18;
    const filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=900;
    const gain=ctx.createGain();gain.gain.value=0;
    gain.gain.setTargetAtTime(preset.pads.level*plan.pads*duck/8,now,preset.pads.attack/3);
    osc.connect(filter);filter.connect(gain);gain.connect(out);osc.start();
    padNodes.push({osc,padGain:gain});
   }
  }
 }
 function polyNote(at,step,bar){
  const harmony=preset.harmonies[Math.floor(bar/preset.pads.barsPerChord)%preset.harmonies.length];
  const voices=Math.min(preset.poly.maxVoices,plan.polyVoices);
  for(let v=0;v<voices;v++){
   if(rnd()>plan.polyDensity/(v+1))continue;
   const scale=harmony.poly;
   const midi=scale[Math.floor(rnd()*scale.length)]+plan.register-(v*5);
   const osc=track(ctx.createOscillator());
   osc.type=plan.corrupt>0?'sawtooth':'sine';
   osc.frequency.value=midiHz(midi);osc.detune.value=plan.corrupt*(rnd()*36-18);
   const filter=ctx.createBiquadFilter();filter.type='lowpass';
   filter.frequency.value=plan.corrupt>0?1400:1100;
   const gain=env(at,preset.poly.level*duck/(v+1),0.02,1.4);
   osc.connect(filter);filter.connect(gain);
   osc.start(at);osc.stop(at+1.6);notes++;
  }
 }
 function scheduleStep(step,at){
  const bar=Math.floor(step/16),s=step%16;
  if(plan.drums>0){
   if(s===0||s===8)kick(at,1);
   if(s===0)pulse(at);
   if(s===4||s===12)relay(at,0.7,s===4?-0.25:0.25);
   if(plan.size>0.45&&(s===7||s===15)&&rnd()<0.6)relay(at,0.35,0);
  }
  if(s===0)chordAt(bar);
  // Sparse generative polyphony on eighth-note grid, lots of silence.
  if(s%4===2&&plan.pads>0)polyNote(at,s,bar);
 }
 function tick(){
  if(!running||!ctx)return;
  const stepLength=60/preset.bpm/4,now=ctx.currentTime;
  let safety=0;
  while(origin+nextStep*stepLength<now+0.3&&safety++<32){
   const at=origin+nextStep*stepLength;
   if(at>=now+0.01)scheduleStep(nextStep,at);
   nextStep++;
  }
 }
 function start(){
  if(running)return true;
  const graph=player.activateAudio();ctx=graph.context;
  out=ctx.createGain();out.gain.value=preset.master;out.connect(graph.effects);
  origin=ctx.currentTime+0.06;nextStep=0;chordIndex=-1;running=true;
  startWorld();timer=setInterval(tick,90);tick();
  return true;
 }
 function stop(){
  running=false;
  if(timer!==null){clearInterval(timer);timer=null}
  for(const node of[...sources]){try{node.stop()}catch{}}
  sources.clear();padNodes=[];
  if(out){try{out.disconnect()}catch{}out=null}
 }
 function update(topology,scene,acousticMode='game'){
  plan=proceduralPlan(topology,scene);
  duck=preset.duck[acousticMode]??1;
  // Ducking lowers presence; it never mutes the machine.
  if(duck<=0)duck=preset.duck.menu;
  return plan;
 }
 // SIGNAL: physical domino impacts following real cascade events.
 function signal(detail={}){
  if(!running||!ctx)return false;
  const now=performance.now();
  if(now-lastSignalAt<preset.signal.minIntervalMs||signalVoices>=preset.signal.maxVoices)return false;
  lastSignalAt=now;signalVoices++;
  const at=ctx.currentTime+0.012,pip=clamp(Math.floor(Number(detail.pip)||0),0,6);
  const src=track(ctx.createBufferSource());src.buffer=noise(ctx);
  const filter=ctx.createBiquadFilter();filter.type='bandpass';
  filter.frequency.value=1500+pip*260;filter.Q.value=4;
  let dest=env(at,preset.signal.level*(0.7+rnd()*0.5),0.002,0.07);
  if(ctx.createStereoPanner){const p=ctx.createStereoPanner();
   p.pan.value=clamp(Number(detail.pan)||0,-0.7,0.7);p.connect(dest);dest=p}
  src.connect(filter);filter.connect(dest);
  src.start(at,rnd()*1.5);src.stop(at+0.1);
  setTimeout(()=>{signalVoices=Math.max(0,signalVoices-1)},120);
  hits++;return true;
 }
 // OBJECTS: selection lighter, placement connects to the machine.
 function object(kind='select'){
  if(!running||!ctx)return false;
  const at=ctx.currentTime+0.01;
  relay(at,kind==='placement'?1.4:0.55,0);
  if(kind==='placement')kick(at,0.35);
  return true;
 }
 function snapshot(){
  return{running,bpm:preset.bpm,scene:plan.scene,plan:{...plan},duck,
   layers:['WORLD','MACHINE','SIGNAL','OBJECTS'],hits,notes,
   harmony:preset.harmonies[Math.max(0,chordIndex)%preset.harmonies.length].name};
 }
 return Object.freeze({start,stop,update,signal,object,snapshot,isRunning:()=>running});
}

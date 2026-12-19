// UI-only machine sonification. Cues are triggered at visual playback time.
// Synthesizer and preset controls are shared with Audio Lab; no gameplay RNG/state.
import {createInstrument} from './experiments/audio-lab/instrument.js';
import {cascadeFrequency} from './audio-harmony.js';
export function createMachineEffects(player,{maxOscillators=24}={}){
 let instrument=null,context=null,active=new Set(),preset=null,played=0,dropped=0;
 function activate(){
  const graph=player.activateAudio();
  if(!instrument||context!==graph.context){
   context=graph.context;
   instrument=createInstrument(context,graph.effects,osc=>{
    active.add(osc);
    osc.addEventListener?.('ended',()=>active.delete(osc),{once:true});
   });
  }
  return context;
 }
 function setPreset(next){preset=next}
 function cue(kind,detail={}){
  if(!preset)return false;
  const ctx=activate(),at=ctx.currentTime+.012;
  if(active.size>=maxOscillators){dropped++;return false}
  const v=kind==='placement'?preset.impact:kind==='op'?preset.operation:kind==='rebound'?preset.rebound:
   kind==='coin'?preset.coin:preset.structure;
  if(v<=0)return false;
  if(kind==='placement')instrument.slap(at,v*.30);
  else if(kind==='op'){
   const pip=Math.min(6,Math.max(0,Math.floor(Number(detail.pip)||0)));
   instrument.note(pip,at,{wave:preset.instrumentWave,volume:v*preset.instrumentLevel*.75,
    attack:preset.instrumentAttack,release:preset.release,
    frequency:cascadeFrequency(pip,preset.tonalMode,player.playbackSeconds()),
    reverse:!!detail.reverse,pan:Math.max(-.7,Math.min(.7,Number(detail.pan)||0))});
  }else {
   const fx=kind==='rebound'?'rebound':kind==='split'?'split':kind==='teleport'?'teleport':
    kind==='coin'?'coin':kind==='core'?'core':kind==='mod'?'mod':null;
   if(!fx)return false;
   instrument.effect(fx,at,v*.30);
  }
  played++;
  return true;
 }
 // Reward accent: one low relay/filament tone; exceptional tiers repeat it
 // with decay (the excessive echo), overdrive sustains a brief filament.
 function rewardAccent(accent={},bpm=80){
  if(!preset||!accent)return false;
  const ctx=activate(),beat=60/Math.max(40,Math.min(160,Number(bpm)||80));
  const repeats=Math.max(1,Math.min(8,Math.floor(accent.repeats)||1));
  for(let i=0;i<repeats;i++){
   const volume=(accent.volume??.5)*preset.structure*.5*Math.pow(accent.decay??.55,i);
   instrument.midi(36,ctx.currentTime+.012+i*beat*(accent.gapBeats||1),
    {volume,attack:.006,release:accent.filament&&i===0?2.4:.9});
  }
  played++;
  return true;
 }
 function cancel(){
  for(const osc of active){try{osc.stop()}catch{}}
  active.clear();
 }
 function snapshot(){return {voices:active.size,played,dropped}}
 return Object.freeze({activate,cue,rewardAccent,cancel,setPreset,snapshot});
}

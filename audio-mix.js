// Exportable general mix for the Audio Lab. Pure data, no audio graph,
// no gameplay state. The exported JSON maps 1:1 onto PROCEDURAL_PRESET
// (plus the reward accent) so an approved mix can be applied to the game
// without reinterpretation: `preset` in the export IS the preset object
// the procedural machine runs with.
//
// Slider convention: every layer is 0-100. Mix layers store their value
// directly in preset.mix (Germán's 23 Dec preset). Family layers store a
// `level` multiplier in the preset; slider = level * 50, so the current
// game level sits mid-slider and 100 doubles it. Mute/solo are listening
// state: they are exported as-is and also baked into `preset` as an
// effective level of 0, exactly as heard in the lab.
import {PROCEDURAL_PRESET} from './music-procedural.js';
import {REWARD_PRESET} from './music-reward.js';

export const MIX_SCHEMA='monoidMix';
export const MIX_VERSION=2;

// id, Spanish label, preset path, slider scale (value = slider/100*scale)
export const MIX_LAYERS=Object.freeze([
 {id:'master',label:'Master',path:['mix','master'],scale:100},
 {id:'drone',label:'Drone',path:['mix','drone'],scale:100},
 {id:'granular',label:'Granular',path:['mix','granular'],scale:100},
 {id:'marbles',label:'Marbles',path:['mix','marbles'],scale:100},
 {id:'heart',label:'Corazón',path:['mix','heart'],scale:100},
 {id:'cascade',label:'Cascada espacial',path:['mix','cascade'],scale:100},
 {id:'hangar',label:'Hangar',path:['mix','hangar'],scale:100},
 {id:'objects',label:'Objetos (ficha/mesa)',path:['objects','level'],scale:2},
 {id:'segments',label:'Segmentos (metal)',path:['segments','level'],scale:2},
 {id:'neon',label:'Neón recap',path:['neon','level'],scale:2},
 {id:'rolodex',label:'Rolodex Score',path:['score','level'],scale:2},
 {id:'coins',label:'Coins EARNED',path:['coins','level'],scale:2},
 {id:'purchase',label:'Compra (registradora)',path:['purchase','level'],scale:2},
 {id:'core',label:'Core',path:['core','level'],scale:2},
 {id:'mod',label:'Mod (carraca)',path:['mod','level'],scale:2},
 {id:'legacy',label:'Legacy (split/teleport/coin)',path:['legacy','level'],scale:2},
 {id:'title',label:'Título (letras)',path:['title','level'],scale:2},
 {id:'selector',label:'Selector de modo',path:['selector','level'],scale:2},
 {id:'tap',label:'Tap',path:['tap','level'],scale:2},
 {id:'ui',label:'UI (menús/toggles)',path:['ui','level'],scale:2},
 {id:'muffled',label:'Muffled (nivel overlay)',path:['muffled','level'],scale:1.1},
 {id:'reward',label:'Reward (acento)',path:['reward','accentVolume'],scale:1}
].map(layer=>Object.freeze({...layer,path:Object.freeze(layer.path)})));

const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const round2=x=>Math.round(x*100)/100;
function presetValue(preset,path){
 if(path[0]==='reward')return REWARD_PRESET[path[1]];
 return path.reduce((node,key)=>node?.[key],preset);
}
function clone(value){
 if(Array.isArray(value))return value.map(clone);
 if(value&&typeof value==='object'){
  const out={};for(const [k,v] of Object.entries(value))out[k]=clone(v);return out;
 }
 return value;
}

// Initial state = the mix currently in the game, nothing reinterpreted.
export function defaultMixState(preset=PROCEDURAL_PRESET){
 const layers={};
 for(const layer of MIX_LAYERS){
  const value=Number(presetValue(preset,layer.path))||0;
  layers[layer.id]={level:round2(clamp(value/layer.scale*100,0,100)),mute:false,solo:false};
 }
 return {bpm:preset.bpm,layers};
}
export function normalizeMixState(input,preset=PROCEDURAL_PRESET){
 const base=defaultMixState(preset);
 if(!input||typeof input!=='object')return base;
 const layers={};
 for(const layer of MIX_LAYERS){
  const raw=input.layers?.[layer.id]||{};
  layers[layer.id]={
   level:round2(clamp(Number.isFinite(Number(raw.level))?Number(raw.level):base.layers[layer.id].level,0,100)),
   mute:!!raw.mute,solo:!!raw.solo};
 }
 return {bpm:clamp(Math.round(Number(input.bpm)||base.bpm),40,160),layers};
}
// Effective preset the machine runs with: slider levels, mute/solo baked
// in as 0 exactly as heard. Master is never solo-muted by other layers.
export function mixToPreset(state,preset=PROCEDURAL_PRESET){
 const mix=normalizeMixState(state,preset);
 const out=clone(preset);out.bpm=mix.bpm;
 const anySolo=MIX_LAYERS.some(layer=>layer.id!=='master'&&mix.layers[layer.id].solo);
 for(const layer of MIX_LAYERS){
  if(layer.path[0]==='reward')continue;
  const entry=mix.layers[layer.id];
  const audible=!entry.mute&&(layer.id==='master'||!anySolo||entry.solo);
  const value=audible?round2(entry.level/100*layer.scale):0;
  let node=out;for(const key of layer.path.slice(0,-1))node=node[key];
  node[layer.path[layer.path.length-1]]=value;
 }
 return out;
}
export function mixRewardAccent(state){
 const mix=normalizeMixState(state);
 const layer=MIX_LAYERS.find(l=>l.id==='reward');
 const entry=mix.layers.reward;
 const anySolo=MIX_LAYERS.some(l=>l.id!=='master'&&mix.layers[l.id].solo);
 const audible=!entry.mute&&(!anySolo||entry.solo);
 return audible?round2(entry.level/100*layer.scale):0;
}
export function exportMix(state){
 const mix=normalizeMixState(state);
 return {schema:MIX_SCHEMA,version:MIX_VERSION,bpm:mix.bpm,
  layers:clone(mix.layers),preset:mixToPreset(mix),
  reward:{accentVolume:mixRewardAccent(mix)}};
}
export function importMix(data){
 const parsed=typeof data==='string'?JSON.parse(data):data;
 if(!parsed||parsed.schema!==MIX_SCHEMA)
  throw new Error('No es un JSON de mezcla MONOID (schema monoidMix)');
 if(parsed.version!==MIX_VERSION)
  throw new Error('Versión de mezcla no soportada: '+parsed.version);
 return normalizeMixState(parsed);
}

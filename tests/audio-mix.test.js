const assert=require('node:assert/strict');
const fs=require('node:fs');const path=require('node:path');
(async()=>{
 const mix=await import('data:text/javascript;base64,'+Buffer.from(
  fs.readFileSync(path.join(__dirname,'../audio-mix.js'),'utf8')
   .replace("from './music-procedural.js'","from 'data:text/javascript;base64,"+
    Buffer.from(fs.readFileSync(path.join(__dirname,'../music-procedural.js'),'utf8')).toString('base64')+"'")
   .replace("from './music-reward.js'","from 'data:text/javascript;base64,"+
    Buffer.from(fs.readFileSync(path.join(__dirname,'../music-reward.js'),'utf8')).toString('base64')+"'")
 ).toString('base64'));
 const {PROCEDURAL_PRESET}=await import('data:text/javascript;base64,'+
  Buffer.from(fs.readFileSync(path.join(__dirname,'../music-procedural.js'),'utf8')).toString('base64'));
 // Initial preset = current game mix, exact values.
 const state=mix.defaultMixState();
 assert.equal(state.bpm,80);
 assert.deepEqual(Object.fromEntries(['master','drone','granular','marbles','heart','cascade','hangar']
  .map(id=>[id,state.layers[id].level])),
  {master:47,drone:33,granular:30,marbles:40,heart:47,cascade:100,hangar:100});
 const preset=mix.mixToPreset(state);
 assert.deepEqual(preset.mix,{...PROCEDURAL_PRESET.mix});
 assert.equal(preset.objects.level,PROCEDURAL_PRESET.objects.level);
 assert.equal(preset.neon.level,PROCEDURAL_PRESET.neon.level);
 assert.equal(preset.purchase.level,PROCEDURAL_PRESET.purchase.level);
 assert.equal(preset.muffled.level,PROCEDURAL_PRESET.muffled.level);
 // Every required family is present with mute/solo.
 for(const id of ['master','drone','granular','marbles','heart','cascade','hangar','objects',
  'segments','neon','rolodex','coins','purchase','core','mod','title','selector','tap','muffled','reward'])
  assert.ok(state.layers[id],id+' layer exists');
 // Export/import round-trip, schema versioned.
 const edited=mix.defaultMixState();
 edited.bpm=88;edited.layers.marbles.level=12;edited.layers.neon.mute=true;
 edited.layers.heart.solo=true;
 const exported=mix.exportMix(edited);
 assert.equal(exported.schema,'monoidMix');assert.equal(exported.version,2);
 assert.equal(exported.preset.bpm,88);
 assert.equal(exported.preset.mix.marbles,0,'solo bakes non-solo to 0 as heard');
 assert.equal(exported.preset.neon.level,0,'mute baked in');
 assert.equal(exported.preset.mix.master,47,'master never solo-muted');
 const restored=mix.importMix(JSON.stringify(exported));
 assert.deepEqual(restored,edited);
 assert.throws(()=>mix.importMix('{"schema":"other"}'),/monoidMix/);
 assert.throws(()=>mix.importMix({schema:'monoidMix',version:1}),/Versión/);
 // Lab page: mixer, scenes, export/import, real machine import.
 const html=fs.readFileSync(path.join(__dirname,'../experiments/audio-lab/index.html'),'utf8');
 assert.match(html,/createProceduralMachine/);
 assert.match(html,/from '..\/..\/audio-mix\.js'/);
 assert.match(html,/data-scene="cascade"/);assert.match(html,/data-scene="recap"/);
 assert.match(html,/data-scene="shop"/);assert.match(html,/export-copy/);
 assert.match(html,/MONOID_MIX_v2\.json/);
 assert.doesNotMatch(html,/localStorage\.setItem\('iterion|activeRun/);
 console.log('audio mix export/import regression passed');
})().catch(error=>{console.error(error);process.exitCode=1;});

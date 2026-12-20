const assert=require('assert');
const fs=require('fs');
(async()=>{
 const {PROCEDURAL_PRESET,proceduralPlan,createProceduralMachine}=await import('../music-procedural.js');
 // Layers present, no assets: preset is pure synthesis parameters.
 assert.strictEqual(PROCEDURAL_PRESET.bpm,80);
 for(const layer of['world','drums','pads','poly','signal','objects'])
  assert.ok(PROCEDURAL_PRESET[layer],layer+' layer preset');
 assert.ok(PROCEDURAL_PRESET.harmonies.length>=2,'harmony families');
 const src=fs.readFileSync('music-procedural.js','utf8');
 assert.ok(!/\.wav|\.m4a|monoidpack|fetch\(|AudioBuffer.*decode/i.test(src),'no assets or downloads');
 // Topology changes musical parameters.
 const line=proceduralPlan({tiles:6,junctions:0,turns:0,cycles:0},'line');
 const winding=proceduralPlan({tiles:6,junctions:0,turns:4,cycles:0},'winding');
 const branch=proceduralPlan({tiles:10,junctions:3,turns:1,cycles:0},'branch');
 const circuit=proceduralPlan({tiles:10,junctions:1,turns:1,cycles:2},'circuit');
 assert.ok(winding.polyDensity>line.polyDensity,'turns raise serpentine density');
 assert.ok(branch.polyVoices>line.polyVoices,'junctions split voices');
 assert.ok(circuit.corrupt>0&&line.corrupt===0,'circuits corrupt timbre');
 assert.ok(branch.drums>line.drums,'bigger machine, stronger heart');
 // Drums from the first tile; machine never ducked to zero.
 assert.ok(proceduralPlan({tiles:1},'line').drums>0,'drums from first tile');
 for(const mode of['game','cascade','shop','menu'])
  assert.ok(PROCEDURAL_PRESET.duck[mode]>0,mode+' never mutes the machine');
 assert.ok(PROCEDURAL_PRESET.duck.cascade<1,'cascade loses presence');
 // Runtime wiring: PROCEDURAL toggle default on, A/B against Space Drift.
 const runtime=fs.readFileSync('music-runtime.js','utf8');
 assert.match(runtime,/id="musicProcedural" checked> PROCEDURAL/);
 assert.match(runtime,/createProceduralMachine/);
 assert.match(runtime,/procedural\.signal\(detail\)/);
 assert.match(runtime,/procedural\.object\('placement'\)/);
 assert.match(runtime,/if\(!available\(\)\.has\('F'\)\)\{/,'procedural only without stems/pack');
 assert.match(runtime,/if\(armed\)proceduralToggle\.checked=false/,'selecting stems disables procedural');
 // Machine object shape without a real AudioContext.
 const machine=createProceduralMachine({activateAudio(){throw new Error('no ctx in test')}});
 assert.strictEqual(machine.isRunning(),false);
 assert.deepStrictEqual(machine.snapshot().layers,['WORLD','MACHINE','SIGNAL','OBJECTS']);
 console.log('music-procedural ok');
})().catch(error=>{console.error(error);process.exit(1)});

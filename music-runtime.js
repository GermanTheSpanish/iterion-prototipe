// Optional in-game Space Drift music. Purchased audio files never leave the user's device.
// The existing sample-locked Audio Lab transport is shared; gameplay state is read-only.
import {createStemPlayer} from './experiments/audio-lab/stem-player.js';
import {STEMS,identifyStem} from './experiments/audio-lab/stem-scenes.js';
import {analyseMachine,mixForMachine} from './music-morphology.js';
import {spatialMixForMachine} from './music-spatial.js';
import {createMachineEffects} from './audio-effects.js';
import {createPressurePercussion} from './music-percussion.js';
import {describePressure,isTargetReached} from './music-director.js';
import {createRewardLadder,REWARD_PRESET} from './music-reward.js';
import {createProceduralMachine,evolutionPlan} from './music-procedural.js';
import {AUDIO_PRESET_STORAGE,normalizeAudioPreset,audioDbGain} from './audio-preset.js?v=20261225.17';
import {loadAudioPack,saveAudioPack,deleteAudioPack} from './audio-pack.js?v=20261225.17';

function installMusic(){
 const menu=document.getElementById('gameMenu');
 if(!menu||document.getElementById('musicSettings'))return;
 const player=createStemPlayer(),effects=createMachineEffects(player),percussion=createPressurePercussion(player),procedural=createProceduralMachine(player);
 function readPreset(){try{return normalizeAudioPreset(JSON.parse(localStorage.getItem(AUDIO_PRESET_STORAGE)||'{}'))}catch{return normalizeAudioPreset()}}
 let preset=readPreset();effects.setPreset(preset);
 const section=document.createElement('fieldset');
 section.id='musicSettings';section.className='routePreviewSetting';
 section.innerHTML=
   '<legend>Music · Procedural / Space Drift</legend>'+
   '<p class="musicHelp">PROCEDURAL: the machine synthesises its own music, nothing to download. SPACE DRIFT: adaptive local stems, private pack stays on this device.</p>'+
  '<div class="musicActions">'+
  '<button type="button" id="musicPackButton">PRIVATE PACK</button>'+
  '<button type="button" id="musicFilesButton">WAV FILES</button>'+
  '<button type="button" id="musicPlay">PLAY</button>'+
  '<button type="button" id="musicStop">STOP</button></div>'+
  '<label class="musicMaster">VOLUME <input type="range" id="musicVolume" min="0" max="100" value="55" step="5" aria-label="Music volume"></label>'+
  '<div class="musicActions musicAudioFlags"><label><input type="checkbox" id="musicSpatial" checked> SPATIAL</label><label><input type="checkbox" id="musicExtraDrums" checked> EXTRA DRUMS</label><label><input type="checkbox" id="musicReward" checked> REWARD</label><label><input type="checkbox" id="musicProcedural" checked> PROCEDURAL</label></div>'+
  '<p id="musicStatus" class="musicStatus" role="status" aria-live="polite">Off · choose your local A–F WAV stems.</p>'+ 
  '<div class="musicActions"><a href="./experiments/audio-lab/" id="musicAudioLab">AUDIO LAB</a><button type="button" id="musicPresetButton">IMPORT PRESET</button></div>'+
  '<div class="musicActions"><button type="button" id="musicFolderButton">WAV FOLDER</button><button type="button" id="musicRemovePack">FORGET PACK</button></div>'+ 
  '<small>Private packs stay in this browser’s device storage. No music is uploaded. If your browser clears site data, import the pack again.</small>';
 const style=document.createElement('style');style.id='monoid-music-styles';
 style.textContent=
  '#gameMenu>#musicSettings{order:7;display:none!important;margin:2px 0 6px;padding:6px 13px 12px;border:0}'+
  '#gameMenu[data-open-section="system"]>#musicSettings{display:block!important}'+
  '#musicSettings{text-align:left}'+
  '#musicSettings .musicHelp{font-size:10px;line-height:1.4;margin:5px 0 9px;opacity:.8}'+
  '#musicSettings .musicActions{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px}'+
  '#musicSettings .musicActions a{display:flex;align-items:center;justify-content:center;text-decoration:none}'+
  '#musicSettings .musicActions button,#musicSettings .musicActions a{font:inherit;font-size:10px;font-weight:800;min-height:39px;min-width:0;padding:4px 2px;border:1px solid currentColor;border-radius:6px;background:transparent;color:inherit}'+
  '#musicSettings .musicMaster{font-size:10px;display:flex;align-items:center;gap:12px;margin:10px 0}'+
  '#musicSettings .musicMaster input{min-width:0;flex:1}'+
  '#musicSettings .musicAudioFlags{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}'+
  '#musicSettings .musicAudioFlags label{display:flex;align-items:center;gap:6px;font-size:10px;min-height:28px}'+
  '#musicSettings .musicStatus{font-size:10px;line-height:1.4;min-height:28px;margin:6px 0}';
 document.head.appendChild(style);
 const anchor=document.getElementById('gameSelectionButton');
 // Another presentation layer may reparent actions while modules initialize.
 if(anchor?.parentNode===menu)menu.insertBefore(section,anchor);else menu.appendChild(section);
 const files=document.createElement('input'),folder=document.createElement('input'),presetFile=document.createElement('input'),packFile=document.createElement('input');
 packFile.type='file';packFile.accept='.monoidpack,application/octet-stream';packFile.hidden=true;packFile.id='musicPackInput';section.appendChild(packFile);
 presetFile.type='file';presetFile.accept='.json,application/json';presetFile.hidden=true;presetFile.id='musicPresetInput';section.appendChild(presetFile);
 for(const input of [files,folder]){
  input.type='file';input.accept='.wav,audio/wav';input.multiple=true;input.hidden=true;
  input.setAttribute('aria-label',input===folder?'Select stem folder':'Select WAV stems');
  section.appendChild(input);
 }
 files.id='musicFileInput';folder.id='musicFolderInput';
 folder.setAttribute('webkitdirectory','');folder.setAttribute('directory','');
 folder.webkitdirectory=true;
 const $=id=>section.querySelector('#'+id);
 const volume=$('musicVolume'),status=$('musicStatus'),spatialToggle=$('musicSpatial'),extraDrumsToggle=$('musicExtraDrums'),rewardToggle=$('musicReward'),proceduralToggle=$('musicProcedural');
 const show=text=>{status.textContent=text};
 let packReady=false,selectedByUser=false,enabled=false,armed=true,startPending=false,roundKey='',lastRunId='',thinkingSeconds=0,decisionPace=0,hasDecision=false,missedFirstRun='',lastSample=performance.now(),lastMix=null,lastValues=null,lastTelemetryAt=0,acousticMode='';
 let pressure=null,lastPressureKey='',lastPressure=null,releaseUntil=0,stressedRoundKey='',releasedRoundKey='',lastLegalKey='',lastLegalMask=null;
 let spatialKey='',lastSpatial=null;
 let missedLetters=[],lastMissedLetterAt=0,lettersVoiced=0,lettersReplayed=false,audioUnlocked=false;
 const rewardLadder=createRewardLadder();let rewardMultipliers=null,rewardUntil=0,lastReward=null;
 const current=()=>window.__monoidGame?.state?.()||null;
 const flow=()=>window.__monoidFlow?.screen||'entry';
 function diagnostic(type,detail={}){
  try{window.MonoidTelemetryEvents?.record?.(type,detail)}catch(_){}
 }
 function stop(reason='Stopped · stems remain loaded',{preserveArmed=false}={}){
  const wasPlaying=enabled||player.isPlaying();
  enabled=false;if(!preserveArmed)armed=false;percussion.stop();player.stop();procedural.stop();effects.cancel();show(reason);
  if(wasPlaying)diagnostic('music-stopped',{reason});
 }
 function available(){return new Set(player.loaded())}
 async function restorePack(){
  try{
   const stored=await loadAudioPack();
   if(!stored||selectedByUser)return;
   player.setPack(stored);packReady=true;armed=true;proceduralToggle.checked=false;
   void player.prepare().then(ok=>diagnostic('music-pack-prepared',{ready:ok}));
   show('PRIVATE PACK READY · '+stored.ids.join(', ')+' · '+stored.manifest.segmentCount+' segments · starts on first tile');
   diagnostic('music-pack-restored',{loaded:stored.ids,segments:stored.manifest.segmentCount});
   if(missedFirstRun&&missedFirstRun===String(current()?.runId||'')&&flow()==='game'&&current()?.pieces?.length){
    missedFirstRun='';void play();
   }
  }catch(error){show('Audio storage unavailable · use WAV files or import pack: '+String(error?.message||error))}
 }
 async function importPack(file){
  if(!file)return;
  selectedByUser=true;stop();show('Validating private audio pack…');
  try{
   const pack=await saveAudioPack(file);
   player.setPack(pack);packReady=true;armed=true;proceduralToggle.checked=false;
   void player.prepare().then(ok=>diagnostic('music-pack-prepared',{ready:ok}));
   // Best-effort protection against storage eviction; not guaranteed on iOS.
   const persisted=await navigator.storage?.persist?.().catch(()=>false);
   show('PRIVATE PACK STORED · '+pack.ids.join(', ')+' · '+pack.manifest.segmentCount+' segments'+(persisted?' · persistent storage granted':''));
   diagnostic('music-pack-imported',{loaded:pack.ids,segments:pack.manifest.segmentCount,bytes:file.size,persisted:Boolean(persisted)});
  }catch(error){packReady=false;show('Private pack rejected: '+String(error?.message||error))}
 }

 function load(list){
  selectedByUser=true;packReady=false;stop();
  const found=new Map(),ignored=[],duplicates=[];
  for(const file of Array.from(list||[])){
   if(!/\.wav$/i.test(file.name)){ignored.push(file.name);continue}
   const id=identifyStem(file.name);
   if(!id){ignored.push(file.name);continue}
   if(found.has(id)){duplicates.push(id);continue}
   found.set(id,file);
  }
  for(const {id} of STEMS)player.setFile(id,found.get(id)||null);
  armed=available().has('F');if(armed)proceduralToggle.checked=false;
  const present=player.loaded(),missing=STEMS.filter(s=>!present.includes(s.id)).map(s=>s.id);
  show(present.length+'/6 stems · '+(present.join(', ')||'none')+
   (missing.length?' · missing '+missing.join(', '):'')+
   (duplicates.length?' · duplicates '+duplicates.join(', '):'')+
   (ignored.length?' · ignored '+ignored.length:'')+
   (!found.has('F')?' · F Drum required to play':' · ready'));
  diagnostic('music-stems-selected',{loaded:present,missing,ignoredCount:ignored.length,duplicateCount:duplicates.length});
 }
 async function play(){
  if(startPending||enabled&&player.isPlaying())return;
  if(!(current()?.pieces||[]).length){show('ARMED · Music and drums begin with the first placed tile.');return}
  if(flow()!=='game'){show('Start a run before playing music.');return}
  if(!available().has('F')){
   // Procedural is the default only without stems/pack: a tester hears
   // the machine with nothing downloaded. Selected stems/pack mandate
   // the Space Drift route (percussion, transport pause, tempo).
   try{armed=true;enabled=true;update(true);procedural.start();
    diagnostic('music-started',{mode:'procedural',volume:Number(volume.value)/100});
    update(true);return}catch(error){stop('Music unavailable: '+String(error?.message||error));return}
  }
  try{
   startPending=true;armed=true;enabled=true;update(true);
   show('Preparing synchronized '+(packReady?'M4A segments':'WAV stems')+'…');
   const result=await player.start(); // Direct user click unlocks AudioContext on iOS.
   if(!enabled)return;
   if(result.errors?.length)throw new Error(result.errors.join('; '));
   if(!player.isPlaying())throw new Error('Audio did not start');
   diagnostic('music-started',{loaded:player.loaded(),volume:Number(volume.value)/100});
   percussion.start();
   update(true);
  }catch(error){stop('Music unavailable: '+String(error?.message||error))}
  finally{startPending=false}
 }
 function applyAcoustics(state){
  const modal=document.querySelector('#overlay.show .modal');
  const shopping=Boolean(state?.shopOpen||modal?.classList.contains('commerceModal')||modal?.querySelector('.toolPurchase'));
  const cascade=Boolean(document.getElementById('board')?.dataset.cascadePhase||state?.running||state?.cleared);
  const overlayOpen=Boolean(document.getElementById('overlay')?.classList.contains('show'));
  const mode=menu.open?'menu':shopping?'shop':overlayOpen?'overlay':cascade?'cascade':'game';
  if(mode===acousticMode)return;
  acousticMode=mode;percussion.update(pressure,mode,extraDrumsToggle.checked);
  const options=mode==='menu'?{level:0,lowpass:20000,fadeMs:preset.menuFadeMs}:
   mode==='shop'||mode==='overlay'?{level:audioDbGain(preset.shopDuckDb),lowpass:preset.shopLowpassHz,fadeMs:300}:
   mode==='cascade'?{level:audioDbGain(preset.cascadeDuckDb),lowpass:20000,fadeMs:preset.cascadeFadeMs}:
   {level:1,lowpass:20000,fadeMs:preset.recoveryMs};
  player.setAcoustics(options);procedural.setMuffled(mode==='shop'||mode==='overlay'||mode==='menu');
  diagnostic('music-acoustics',{mode});
 }
 function canCountTime(state){
  return flow()==='game'&&!document.hidden&&!menu.open&&
   !document.getElementById('overlay')?.classList.contains('show')&&
   !state.running&&!state.shopOpen&&!state.pendingCircuit&&!state.pendingModPlacement&&
   !state.blocked&&!state.cleared&&Boolean(window.__monoidGame?.canInteract?.());
 }
 function update(force=false){
  const now=performance.now(),state=current(),screen=flow(),delta=Math.max(0,Math.min(2,(now-lastSample)/1000));
  lastSample=now;
  if(!state||screen!=='game'){
   if(enabled)stop('Paused outside a run · audio ready for the next first tile.',{preserveArmed:true});
   return;
  }
  applyAcoustics(state);
  const runId=String(state.runId||'');
  if(lastRunId&&runId!==lastRunId){
   if(enabled)stop('New run · music armed for first placement.',{preserveArmed:true});
   thinkingSeconds=0;decisionPace=0;hasDecision=false;lastValues=null;
  }
  lastRunId=runId;
  const key=runId+':'+String(state.round??0);
  if(key!==roundKey){roundKey=key;thinkingSeconds=0;lastValues=null;force=true;
   lastLegalKey='';lastLegalMask=null;releaseUntil=0;stressedRoundKey='';releasedRoundKey='';}
  if(canCountTime(state))thinkingSeconds+=delta;
  // Legal placement queries are expensive: only inspect a zero-dominated
  // hand when its identity changes, and never during an animation.
  const game=window.__monoidGame,hand=Array.isArray(state.hand)?state.hand.filter(Boolean):[];
  const allZero=hand.length>0&&hand.every(t=>t.a===0||t.b===0);
  if(allZero&&canCountTime(state)){
   const handKey=key+':'+state.roundTurn+':'+(state.hand||[]).map(t=>t?.id||'-').join(',');
   if(handKey!==lastLegalKey){
    lastLegalKey=handKey;
    try{lastLegalMask=game?.legalHandMask?.()||null}catch{lastLegalMask=null}
   }
  }else{lastLegalMask=null;lastLegalKey=''}
  const nextPressure=describePressure(state,{
   maxPlacements:game?.maxPlacements?.()??6,targetReached:isTargetReached(state,game?.targetExact?.()),
   legalMask:lastLegalMask,thinkingSeconds});
  const nowMs=performance.now();
  if(nextPressure.mood==='critical')stressedRoundKey=key;
  if(state.cleared&&stressedRoundKey===key&&releasedRoundKey!==key){
   releasedRoundKey=key;releaseUntil=nowMs+3000;
  }
  pressure=nowMs<releaseUntil?{...nextPressure,mood:'release',intensity:Math.max(1,nextPressure.intensity)}:nextPressure;
  // Reward ladder: fires once when a cascade resolves the round. The plan
  // only scales stem presence; the machine never stops (F stays at 1).
  if(state.cleared&&rewardToggle.checked){
   const plan=rewardLadder.trigger({runId,round:state.round??0,
    scoreExact:state.scoreExact,targetExact:game?.targetExact?.(),
    movesLeft:nextPressure.movesLeft});
   if(plan){
    lastReward=plan;
    if(plan.release)releaseUntil=Math.max(releaseUntil,nowMs+REWARD_PRESET.releaseMs);
    const bpm=player.getSyncStatus().bpm||80,barMs=4*60000/bpm;
    const phase=plan.phases[0];
    rewardMultipliers=phase?phase.multipliers:null;
    rewardUntil=phase?nowMs+phase.bars*barMs:0;
    if(enabled)effects.rewardAccent(plan.accent,bpm);
    diagnostic('music-reward',{tier:plan.tier,release:plan.release,movesLeft:nextPressure.movesLeft});
    force=true;
   }
  }
  if(rewardMultipliers&&nowMs>=rewardUntil){rewardMultipliers=null;force=true}
  percussion.update(pressure,acousticMode,extraDrumsToggle.checked);
  // Recompute physical audio regions only if placement positions / board size
  // changed. Works for Ouroboros moves, Undo and restore without changing game.
  const pieces=state.pieces||[],board=window.IterionEngine?.getBoardSize?.()||
   {G:window.IterionEngine?.G||18,H:window.IterionEngine?.H||24};
  const positions=pieces.map(p=>p.id+':'+(p.cubes?.[0]?.x??'')+','+(p.cubes?.[0]?.y??'')+','+(p.rr??0)).join('|');
  const nextSpatialKey=String(board.G)+':'+positions;
  if(nextSpatialKey!==spatialKey){
   spatialKey=nextSpatialKey;
   lastSpatial=spatialMixForMachine(pieces,board);
   player.setSpatialPans(spatialToggle.checked?lastSpatial.pans:{A:0,B:0,C:0,D:0,E:0,F:0});
   if(enabled)diagnostic('music-spatial',{pans:player.spatialPans(),features:lastSpatial.features});
  }
  // v1 packs keep their original clock; v2 uses a pitch-preserved encoded
  // variant of ALL stems on the next four-bar boundary.
  const tempoReady=!state.shopOpen&&!state.pendingModPlacement?player.setTempo(pressure.targetBpm):player.getSyncStatus().tempoAvailable;
  const pressureKey=pressure.mood+':'+pressure.intensity+':'+pressure.marketCount;
  if(lastPressureKey!==pressureKey){
   lastPressureKey=pressureKey;force=true;
   if(enabled)diagnostic('music-pressure',{mood:pressure.mood,intensity:pressure.intensity,
    movesLeft:pressure.movesLeft,marketCount:pressure.marketCount,zeroConstrained:pressure.zeroConstrained,
    targetTempoBpm:pressure.targetBpm,actualStemTempoBpm:player.getSyncStatus().bpm,
    tempoAvailable:tempoReady});
  }
  if(procedural.isRunning())procedural.update(analyseMachine(state.pieces||[]),mixForMachine(analyseMachine(state.pieces||[]),0).scene,acousticMode,
   evolutionPlan({round:(Number(state.round)||0)+1,marketCount:state.marketCount,generation:state.setGeneration,tiles:(state.pieces||[]).length}));
  if(!enabled||(!player.isPlaying()&&!procedural.isRunning())&&!force)return;
  const topology=analyseMachine(state.pieces||[]),mix=mixForMachine(topology,Math.max(thinkingSeconds,decisionPace*.7));
  if(force||rewardMultipliers||!lastValues||mix.scene!==lastMix?.scene||Object.keys(mix.db).some(id=>{
   const a=mix.db[id],b=lastValues[id];
   return a!==b&&(!Number.isFinite(a)||!Number.isFinite(b)||Math.abs(a-b)>.35);
  })){
   // Preserve the original 80 BPM soundtrack; urgency reinforces the real F
   // drum via layered percussion, not pitch-shifting or a drifting tempo clock.
   const levels={...mix.levels,F:Math.min(1.2,mix.levels.F*Math.pow(10,(pressure.intensity*.65)/20))};
   if(rewardMultipliers)for(const id of Object.keys(levels))
    levels[id]=Math.min(1.5,levels[id]*(rewardMultipliers[id]??1));
   player.setLevels(levels,{smooth:true});
   lastValues={...mix.db};lastMix=mix;
   if(enabled&&now-lastTelemetryAt>15000){
    diagnostic('music-mix',{round:(Number(state.round)||0)+1,thinkingSeconds:Math.round(thinkingSeconds),
     decisionPace:Math.round(decisionPace),scene:mix.scene,leadingStem:mix.leadingStem,
     topology,db:Object.fromEntries(Object.entries(mix.db).map(([id,db])=>[id,Number.isFinite(db)?Math.round(db*10)/10:null]))});
    lastTelemetryAt=now;
   }
  }
  if(enabled){
   const health=procedural.isRunning()?{bpm:80,paused:false,underruns:0}:player.getSyncStatus();
   if(health.error){stop('Audio interrupted: '+health.error);return}
   show(health.paused?'PAUSED · tap the board to resume on the same audio clock':
    (procedural.isRunning()?'PROCEDURAL · ':'PLAYING · ')+health.bpm+' BPM · '+mix.scene.toUpperCase()+' / '+mix.leadingStem+' · F Drum · '+topology.tiles+' tiles · '+Math.floor(thinkingSeconds)+'s decision time'+
    (health.underruns?' · '+health.underruns+' buffer underrun(s)':''));
  }
 }
 $('musicAudioLab').addEventListener('click',async event=>{
  event.preventDefault();
  const link=event.currentTarget;
  if(link.dataset.navigating==='true')return;
  link.dataset.navigating='true';
  try{
   const safe=await window.__monoidCheckpointBeforeAudioLab?.();
   if(safe===false){show('Unable to open Audio Lab: run was not saved');return}
   location.assign(link.href);
  }catch(error){show('Unable to secure run before Audio Lab: '+String(error?.message||error))}
  finally{delete link.dataset.navigating}
 });
 $('musicFolderButton').addEventListener('click',()=>folder.click());
 $('musicPackButton').addEventListener('click',()=>packFile.click());
 packFile.addEventListener('change',()=>{const file=packFile.files?.[0];packFile.value='';void importPack(file)});
 $('musicRemovePack').addEventListener('click',async()=>{
  try{stop();await deleteAudioPack();player.clearPack();packReady=false;armed=false;selectedByUser=true;show('Private pack forgotten from this device')}
  catch(error){show('Unable to forget pack: '+String(error?.message||error))}
 });
 $('musicFilesButton').addEventListener('click',()=>files.click());
 for(const input of [files,folder])input.addEventListener('change',()=>{load(input.files);input.value=''});
 $('musicPlay').addEventListener('click',()=>{void play()});
 $('musicPresetButton').addEventListener('click',()=>presetFile.click());
 presetFile.addEventListener('change',async()=>{
  const selected=presetFile.files?.[0];if(!selected)return;
  try{const next=normalizeAudioPreset(JSON.parse(await selected.text()));localStorage.setItem(AUDIO_PRESET_STORAGE,JSON.stringify(next));preset=next;effects.setPreset(next);acousticMode='';applyAcoustics(current());show('Preset imported · '+selected.name)}
  catch(e){show('Preset rejected: '+String(e.message||e))}
  finally{presetFile.value=''}
 });
 const proceduralActive=()=>procedural.isRunning()||(proceduralToggle.checked&&!available().has('F'));
 window.addEventListener('monoid:audio',event=>{
  const {type,kind,...detail}=event.detail||{};
  if(type==='placement'){
   update(); // Detect a replacement run before considering its first tile.
   const sample=Math.min(180,thinkingSeconds);
   decisionPace=hasDecision?decisionPace*.65+sample*.35:sample;
   hasDecision=true;thinkingSeconds=0;
   // One physical voice per event in both modes: the tile-on-table
   // object sound always plays (objects are gestures, not procedural
   // music); the legacy slap never doubles it, stems or not.
   procedural.object('placement');
   if(detail.first&&!armed)missedFirstRun=String(current()?.runId||'');
   // Continuing an existing run must also start on the next physical action.
   if(armed&&!enabled&&(proceduralToggle.checked||available().has('F')))void play();
  }else if(type==='object'){procedural.object(kind)}
  else if(type==='cue'){
   // Double-cascade fix: in procedural mode the spatial cascade is the
   // only cascade voice; the legacy note-per-pip is suppressed. With
   // stems/Space Drift the previous behaviour is intact.
   if(kind==='op'&&proceduralActive())procedural.signal(detail);
   else if(kind==='select'){procedural.object('select')}
   else if(kind==='segment'){procedural.segment(detail)}
   // Legacy audit: rebound retired (cascade swell tells it); split,
   // teleport, coin, core, mod rewritten grave in procedural.legacy,
   // one voice per event in both modes, stems included.
   else if(kind==='core'){procedural.core(detail)}
   else if(kind==='mod'){procedural.mod(detail)}
   else if(['score-cards','score-final','coin-line','coin-total'].includes(kind)){procedural.score(kind.replace('score-',''),detail)}
   else if(['rebound','split','teleport','coin'].includes(kind)){procedural.legacy(kind,detail)}
   else effects.cue(kind,detail);
  }
  else if(type==='fire'){procedural.core(detail)}
  else if(type==='ui'){
   // Title letters fired before the first gesture are dropped by the
   // procedural gate (no suspended-clock burst); remember them so the
   // unlock gesture can voice the entry signature (see unlockAudio).
   if(kind==='letter'&&!procedural.isUnlocked()){missedLetters.push(detail.index);lastMissedLetterAt=performance.now()}
   else if(kind==='letter')lettersVoiced++;
   procedural.ui(kind,detail)}
  else if(type==='cascade-skip'||type==='cascade-end'){effects.cancel()}
  update();
 });
 menu.addEventListener('close',()=>update());
 menu.addEventListener('cancel',()=>update());
 const modalObserver=new MutationObserver(()=>update());
 modalObserver.observe(document.getElementById('overlay'),{attributes:true,attributeFilter:['class'],subtree:false});
 $('musicStop').addEventListener('click',()=>stop());
 proceduralToggle.addEventListener('change',()=>{stop(proceduralToggle.checked?'PROCEDURAL · machine synthesises its own music, starts on first tile':'SPACE DRIFT · import the private pack or load F Drum WAV');armed=true;diagnostic('music-procedural',{enabled:proceduralToggle.checked})});
 spatialToggle.addEventListener('change',()=>{spatialKey='';update(true)});
 extraDrumsToggle.addEventListener('change',()=>{
  percussion.update(pressure,acousticMode,extraDrumsToggle.checked);
  diagnostic('music-extra-drums',{enabled:extraDrumsToggle.checked});
 });
 volume.addEventListener('input',()=>{player.setMaster(Number(volume.value)/100)});
 player.setMaster(Number(volume.value)/100);
 // Splash unlock: first real gesture anywhere in entry (SELECT PROFILE
 // tap, title tap, selector) creates/resumes the AudioContext
 // synchronously inside the gesture, so letters/selector sound from
 // there. No fake gestures, no autoplay attempt before it. If the
 // letter sequence already passed silently (profile tap reloads the
 // page, letters animate before any gesture), voice it once, spaced
 // 130 ms as animated -- never as a backlog burst. If the gesture lands
 // mid-sequence, only the remaining letters sound.
 async function unlockAudio(source){
  if(audioUnlocked)return;
  audioUnlocked=true;
  player.activateAudio();
  const ok=await procedural.unlock(source); // letters only once running
  diagnostic('music-unlock',{source,ok,state:procedural.snapshot().audio.state,
   missedLetters:missedLetters.length,lettersVoiced});
  const entryScreen=['boot','title','selection','entry'].includes(flow());
  const sequenceDone=performance.now()-lastMissedLetterAt>220&&performance.now()-lastMissedLetterAt<4000;
  if(ok&&entryScreen&&missedLetters.length&&!lettersReplayed&&sequenceDone){
   lettersReplayed=true;
   [5,1,4,0,2,3].forEach((index,order)=>
    setTimeout(()=>procedural.ui('letter',{index}),order*130));
  }
  missedLetters=[];
 }
 window.addEventListener('pointerdown',()=>unlockAudio('pointerdown'),{capture:true});
 window.addEventListener('keydown',()=>unlockAudio('keydown'),{capture:true});
 // Tap: exactly on the gesture, one sound, never identical twice.
 // Interactive elements keep their own voice (select/placement/click),
 // so a tap never doubles them.
 window.addEventListener('pointerdown',event=>{
  const target=event.target;
  if(target?.closest?.('button,input,select,textarea,a,[role="button"],.handTile,.modeSlide,#board .piece'))return;
  procedural.ui('tap');
 },{capture:true});
 document.addEventListener('click',event=>{
  const button=event.target?.closest?.('button');
  if(!button||button.disabled)return;
  if(button.closest('#modeCarouselFrame'))return; // selector has its own voice
  procedural.ui('click');
 });
 document.addEventListener('change',event=>{
  if(event.target?.type==='checkbox')procedural.ui('toggle',{on:event.target.checked});
 });
 const poll=setInterval(()=>update(),250);
 document.addEventListener('visibilitychange',()=>{
  lastSample=performance.now();
  if(document.hidden){effects.cancel();if(enabled){player.suspend();show('PAUSED · tap the board to resume')}}else{preset=readPreset();effects.setPreset(preset);acousticMode='';update()};
 });
 // On iOS, a resumed run with pieces needs a user gesture to unlock Web Audio.
 // Do not start at boot, in menus, during a tutorial, or on an empty board.
 window.addEventListener('pointerdown',()=>{
  const state=current();
  if(flow()!=='game'||document.hidden||menu.open||!state?.pieces?.length||
     document.getElementById('overlay')?.classList.contains('show'))return;
  if(enabled&&!procedural.isRunning()&&player.getSyncStatus().paused){player.resume();return}
  if(!armed||enabled||startPending||(!proceduralToggle.checked&&!available().has('F')))return;
  player.activateAudio();
  void play();
 },{capture:true});
 window.addEventListener('pagehide',()=>{clearInterval(poll);modalObserver.disconnect();effects.cancel();percussion.stop();procedural.stop();player.dispose()},{once:true});
 window.__monoidMusic=Object.freeze({
  snapshot:()=>({playing:enabled&&(player.isPlaying()||procedural.isRunning()),loaded:player.loaded(),
   thinkingSeconds,decisionPace,acousticMode,armed,packReady,preset,playbackSeconds:player.playbackSeconds(),effects:effects.snapshot(),topology:lastMix?.topology||null,scene:lastMix?.scene||null,leadingStem:lastMix?.leadingStem||null,db:lastMix?.db||null,
   pressure,percussion:percussion.snapshot(),reward:lastReward?{tier:lastReward.tier,release:lastReward.release,active:Boolean(rewardMultipliers)}:null,
   spatial:{enabled:spatialToggle.checked,pans:player.spatialPans(),
    features:lastSpatial?.features||null,mode:lastSpatial?.mode||'topology-stereo-v1'},
   procedural:procedural.snapshot(),entryAudio:{unlocked:audioUnlocked,lettersVoiced,lettersReplayed},transport:player.getSyncStatus()}),
  stop:()=>stop()
 });
 update();
 void restorePack();
}
if(typeof window!=='undefined'&&typeof document!=='undefined'){
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',installMusic,{once:true});
 else installMusic();
}

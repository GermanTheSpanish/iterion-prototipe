(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else{
    root.MonoidProfile=api.create({
      storage:root.localStorage,
      crypto:root.crypto,
      now:function(){return Date.now()},
      location:root.location
    });
    root.MonoidProfile.ensureProfile();
  }
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';

  const CONTEXT_KEY='monoid.profileContext.v1';
  const PROFILE_KEYS=Object.freeze({
    player:'monoid.profile.player.v1',
    dev:'monoid.profile.dev.v1',
    fresh:'monoid.profile.fresh.v1'
  });
  const CONTEXT_PREFIX=Object.freeze({
    player:'',
    dev:'monoid.ctx.dev.',
    fresh:'monoid.ctx.fresh.'
  });
  const CONTEXTS=Object.freeze(['player','dev','fresh']);
  const ALL_MODES=Object.freeze(['classic','eyes','frames','river','loom','peaks','islands']);
  const MODE_REQUIREMENTS=Object.freeze({
    classic:Object.freeze({name:'CLASSIC',unlock:'Available from start.',complete:'Reach Endless.'}),
    eyes:Object.freeze({name:'THE EYES',unlock:'Reach Endless in Classic.',complete:'Connect both starting Cores.'}),
    frames:Object.freeze({name:'THE FRAMES',unlock:'Connect both starting Cores in The Eyes.',complete:'Activate 3 newly discovered Cores.'}),
    river:Object.freeze({name:'THE RIVER',unlock:'Activate 3 newly discovered Cores in The Frames.',complete:'Reach both sides in one Move.'}),
    loom:Object.freeze({name:'THE LOOM',unlock:'Reach both sides in one Move in The River.',complete:'Complete a Circuit through a Core.'}),
    peaks:Object.freeze({name:'THE PEAKS',unlock:'Complete a Circuit through a Core in The Loom.',complete:'Reach Infinite.'}),
    islands:Object.freeze({name:'THE ISLANDS',unlock:'Reach Infinite in The Peaks.',complete:'Clear one Ouroboros round.'})
  });
  const STARTER_MOD_IDS=Object.freeze(['double-double','double-echo','corner','long-line','overload','zero-port','bank','mint']);
  const MOD_UNLOCK_STEPS=Object.freeze([
    Object.freeze({id:'bridge',code:'BR',name:'BRIDGE',requirement:'Build a domino that is the only connection between two groups of at least two tiles each.',lore:'Everything depends on one.'}),
    Object.freeze({id:'recall',code:'RC',name:'RECALL',requirement:'Use Undo to reverse a placement, then complete that same Round.',lore:'Nothing is truly lost.'}),
    Object.freeze({id:'parity-exchange',code:'PX',name:'PARITY EXCHANGE',requirement:'Activate at least two even and two odd non-zero values on four distinct physical tiles in one Move.',lore:'Opposites obey new rules.'}),
    Object.freeze({id:'pivot',code:'PV',name:'PIVOT',requirement:'Close a Circuit by placing its final tile at 90° or 270°.',lore:'Change the angle.'}),
    Object.freeze({id:'broker',code:'BO',name:'BROKER',requirement:'Voluntarily leave a Market without buying a Mod when an eligible offered Mod is affordable.',lore:'Opportunity has a price.'}),
    Object.freeze({id:'hinge',code:'HG',name:'HINGE',requirement:'Build a machine of at least six tiles with a legal mirrored placement for a non-zero, non-double domino.',lore:'Structure can move.'}),
    Object.freeze({id:'foundation',code:'FD',name:'FOUNDATION',requirement:'Keep one physical tile through three consecutive Markets, activating it during each preceding Stage.',lore:'Time builds value.'}),
    Object.freeze({id:'long-run',code:'CL',name:'COLLECTOR',requirement:'Activate ten unique physical tiles in a single Move.',lore:'Nothing is left behind.'}),
    Object.freeze({id:'triple-double',code:'TD',name:'TRIPLE DOUBLE',requirement:'Complete all four physical connections around a non-zero double.',lore:'One becomes many.'}),
    Object.freeze({id:'pair',code:'PR',name:'PAIR',requirement:'Align two separate identically printed dominoes into an exact parallel 2×2 block.',lore:'Together, stronger.'}),
    Object.freeze({id:'knot',code:'KN',name:'KNOT',requirement:'Build two closed loops of at least four physical tiles that share a domino.',lore:'Two loops. One connection.'}),
    Object.freeze({id:'quantum-port:1',code:'Q1',name:'QUANTUM PORT I',requirement:'Teleport a signal between two installed Zero Ports.',lore:'Two points. One space.'}),
    Object.freeze({id:'quantum-port:2',code:'Q2',name:'QUANTUM PORT II',requirement:'Teleport a signal in three different Moves during one run.',lore:'An anomaly becomes a pattern.'}),
    Object.freeze({id:'quantum-port:3',code:'Q3',name:'QUANTUM PORT III',requirement:'In one Move, teleport with Zero Port and activate at least twelve unique physical tiles.',lore:'Distance becomes irrelevant.'})
  ]);
  const MOD_UNLOCK_IDS=Object.freeze(MOD_UNLOCK_STEPS.map(step=>step.id));
  const LEGACY_PLAYER_KEY='monoid.playtestPlayer.v1';
  const LEGACY_ACTIVITY_KEYS=Object.freeze([
    LEGACY_PLAYER_KEY,
    'iterion.activeRun.v1',
    'iterion.latestRun.v9',
    'iterion.tutorialChoice.v1'
  ]);

  const clone=function(value){return value==null?value:JSON.parse(JSON.stringify(value))};
  // A compact independent entitlement ledger protects permanent unlocks from a stale or malformed profile.
  const BACKUP_SUFFIX='.recovery.v1',PROGRESS_SUFFIX='.progress.v1';

  function create(options){
    options=options||{};
    const storage=options.storage||null;
    const cryptoApi=options.crypto||null;
    const now=options.now||function(){return Date.now()};
    const location=options.location||null;

    const readJson=function(key){
      try{return JSON.parse((storage&&storage.getItem(key))||'null')}catch(_){return null}
    };
    const writeJson=function(key,value){
      try{if(storage)storage.setItem(key,JSON.stringify(value));return true}catch(_){return false}
    };
    const randomUint32=function(){
      try{
        if(cryptoApi&&cryptoApi.getRandomValues)return cryptoApi.getRandomValues(new Uint32Array(1))[0]>>>0
      }catch(_){}
      return((Math.random()*0xffffffff)>>>0)
    };
    const makeProfileId=function(){
      return 'P-'+randomUint32().toString(36).toUpperCase().padStart(7,'0').slice(-7)
    };
    const isLocalDevHost=function(){
      const host=String((location&&location.hostname)||'').toLowerCase();
      return host==='localhost'||host==='127.0.0.1'||host==='::1'
    };
    const validContext=function(value){return CONTEXTS.includes(value)?value:null};

    function currentContext(){
      const stored=validContext(storage&&storage.getItem(CONTEXT_KEY));
      return stored||'player'
    }

    function implicitLocalDevAccess(){
      return !validContext(storage&&storage.getItem(CONTEXT_KEY))&&isLocalDevHost()
    }

    function storageKey(baseKey,context){
      const id=validContext(context)||currentContext();
      return id==='player'?String(baseKey):CONTEXT_PREFIX[id]+String(baseKey)
    }

    function profileKey(context){
      return PROFILE_KEYS[validContext(context)||currentContext()]
    }

    function legacyPlayer(){
      const value=readJson(LEGACY_PLAYER_KEY);
      return value&&value.playerId?value:null
    }

    function hasLegacyPlayerActivity(){
      return LEGACY_ACTIVITY_KEYS.some(function(key){
        try{return storage&&storage.getItem(key)!=null}catch(_){return false}
      })
    }

    function defaultUnlockedModes(context){
      if(context==='dev')return ALL_MODES.slice();
      if(context==='player'&&hasLegacyPlayerActivity())return ALL_MODES.slice();
      return['classic']
    }

    function initialUnlockedMods(context){return context==='dev'||(context==='player'&&hasLegacyPlayerActivity())?MOD_UNLOCK_IDS.slice():[]}
    function makeProfile(context){
      const legacy=context==='player'?legacyPlayer():null;
      const migrated=context==='player'&&hasLegacyPlayerActivity();
      return{
        version:1,
        profileId:(legacy&&legacy.playerId)||makeProfileId(),
        createdAt:new Date(now()).toISOString(),
        context:context,
        unlockedModes:defaultUnlockedModes(context),
        completedModes:[],
        unlockedMods:initialUnlockedMods(context),
        modUnlockSchema:2,
        collection:{numbers:[],marks:{}},
        stats:{
          runsStarted:0,
          runsFinished:0,
          endlessRuns:0,
          ouroborosRuns:0
        },
        migration:migrated?'legacy-open-access':null
      }
    }

    function normalizeProfile(value,context){
      const base=value&&typeof value==='object'?value:makeProfile(context);
      if(!base.profileId)base.profileId=makeProfileId();
      base.version=1;
      base.context=context;
      if(!Array.isArray(base.unlockedModes))base.unlockedModes=defaultUnlockedModes(context);
      base.unlockedModes=Array.from(new Set(base.unlockedModes.filter(function(mode){return ALL_MODES.includes(mode)})));
      if(!base.unlockedModes.includes('classic'))base.unlockedModes.unshift('classic');
      if(context==='dev')base.unlockedModes=ALL_MODES.slice();
      if(!Array.isArray(base.completedModes))base.completedModes=[];
      base.completedModes=Array.from(new Set(base.completedModes.filter(function(mode){return ALL_MODES.includes(mode)})));
      if(!Array.isArray(base.unlockedMods))base.unlockedMods=[];
      if(base.modUnlockSchema!==2){
        if(context==='player'&&(base.modUnlockSchema===1||hasLegacyPlayerActivity()))base.unlockedMods=[...new Set([...base.unlockedMods,...MOD_UNLOCK_IDS])];
        base.modUnlockSchema=2
      }
      base.unlockedMods=[...new Set(base.unlockedMods.filter(id=>MOD_UNLOCK_IDS.includes(id)))];
      if(!base.collection||typeof base.collection!=='object')base.collection={numbers:[],marks:{}};
      if(!Array.isArray(base.collection.numbers))base.collection.numbers=[];
      if(!base.collection.marks||typeof base.collection.marks!=='object'||Array.isArray(base.collection.marks))base.collection.marks={};
      for(const id of Object.keys(base.collection.marks)){const mark=base.collection.marks[id];if(!mark||typeof mark!=='object'||typeof mark.at!=='string')delete base.collection.marks[id]}
      if(!base.stats||typeof base.stats!=='object')base.stats={};
      ['runsStarted','runsFinished','endlessRuns','ouroborosRuns'].forEach(function(key){
        if(!Number.isFinite(Number(base.stats[key]))||Number(base.stats[key])<0)base.stats[key]=0;
        else base.stats[key]=Math.trunc(Number(base.stats[key]))
      });
      return base
    }

    function validProfile(value){return value&&typeof value==='object'&&typeof value.profileId==='string'&&value.profileId.length>0}
    function progressLedger(profile){
      return{profileId:profile.profileId,unlockedModes:[...profile.unlockedModes],completedModes:[...profile.completedModes],unlockedMods:[...profile.unlockedMods],marks:clone(profile.collection?.marks||{}),stats:clone(profile.stats)}
    }
    function combineProgress(base,record){
      if(!record||record.profileId!==base.profileId)return base;
      for(const field of ['unlockedModes','completedModes','unlockedMods']){
        const allowed=field==='unlockedMods'?MOD_UNLOCK_IDS:ALL_MODES,prior=Array.isArray(record[field])?record[field]:[];
        base[field]=[...new Set([...base[field],...prior.filter(id=>allowed.includes(id))])]
      }
      for(const field of ['runsStarted','runsFinished','endlessRuns','ouroborosRuns'])base.stats[field]=Math.max(base.stats[field]||0,Number(record.stats?.[field])||0);
      // Marks are permanent per profile: union every copy, earliest win stands.
      const recordMarks=record.marks||record.collection?.marks;
      if(recordMarks&&typeof recordMarks==='object'){if(!base.collection||typeof base.collection!=='object')base.collection={numbers:[],marks:{}};if(!base.collection.marks||typeof base.collection.marks!=='object')base.collection.marks={};for(const[id,mark]of Object.entries(recordMarks)){if(!mark||typeof mark!=='object'||typeof mark.at!=='string')continue;const existing=base.collection.marks[id];if(!existing||mark.at<existing.at)base.collection.marks[id]={at:mark.at,score:String(mark.score??'')}}}
      return base
    }
    function recoveredProfile(id){
      const key=profileKey(id),primary=readJson(key),backup=readJson(key+BACKUP_SUFFIX),ledger=readJson(key+PROGRESS_SUFFIX);
      const raw=validProfile(primary)?primary:validProfile(backup)?backup:validProfile(ledger)?ledger:null;
      const profile=normalizeProfile(raw,id);
      combineProgress(profile,backup);
      combineProgress(profile,ledger);
      return{profile,needsRepair:!validProfile(primary)||JSON.stringify(profile)!==JSON.stringify(normalizeProfile(primary,id))}
    }
    function storeProfile(profile,id){
      const key=profileKey(id),current=readJson(key),backup=readJson(key+BACKUP_SUFFIX),ledger=readJson(key+PROGRESS_SUFFIX);
      const merged=combineProgress(combineProgress(combineProgress(normalizeProfile(clone(profile),id),current),backup),ledger);
      // Write independent recovery copies BEFORE touching the primary profile.
      const ledgerOk=writeJson(key+PROGRESS_SUFFIX,progressLedger(merged));
      const backupOk=writeJson(key+BACKUP_SUFFIX,merged);
      if(!ledgerOk&&!backupOk)return{profile:validProfile(current)?normalizeProfile(current,id):merged,ok:false};
      const primaryOk=writeJson(key,merged);
      return{profile:merged,ok:primaryOk}
    }
    function ensureProfile(context){
      const id=validContext(context)||currentContext(),recovered=recoveredProfile(id);
      if(recovered.needsRepair||!readJson(profileKey(id)))storeProfile(recovered.profile,id);
      // On a first upgrade, create protection for an existing healthy profile as well.
      else if(!readJson(profileKey(id)+PROGRESS_SUFFIX)||!readJson(profileKey(id)+BACKUP_SUFFIX))storeProfile(recovered.profile,id);
      return clone(recovered.profile)
    }

    function saveProfile(profile,context){
      const id=validContext(context)||currentContext();
      return clone(storeProfile(profile,id).profile)
    }
    function recoveryStatus(context){
      const id=validContext(context)||currentContext(),key=profileKey(id),profile=recoveredProfile(id).profile;
      return{context:id,profileId:profile.profileId,primaryValid:!!validProfile(readJson(key)),backupValid:!!validProfile(readJson(key+BACKUP_SUFFIX)),ledgerValid:!!validProfile(readJson(key+PROGRESS_SUFFIX)),unlockedModes:[...profile.unlockedModes],completedModes:[...profile.completedModes],unlockedMods:[...profile.unlockedMods]}
    }

    function isDevAccess(){
      return currentContext()==='dev'||implicitLocalDevAccess()
    }

    function isModeUnlocked(mode,context){
      if(!ALL_MODES.includes(mode))return false;
      const explicit=validContext(context),id=explicit||currentContext();
      if(id==='dev'||(!explicit&&implicitLocalDevAccess()))return true;
      return ensureProfile(id).unlockedModes.includes(mode)
    }

    function unlockMode(mode,context){
      if(!ALL_MODES.includes(mode))return{changed:false,profile:ensureProfile(context)};
      const id=validContext(context)||currentContext();
      const profile=ensureProfile(id);
      if(profile.unlockedModes.includes(mode))return{changed:false,profile:profile};
      profile.unlockedModes.push(mode);
      return{changed:true,profile:saveProfile(profile,id)}
    }

    function isModeCompleted(mode,context){
      if(!ALL_MODES.includes(mode))return false;
      const id=validContext(context)||currentContext();
      return ensureProfile(id).completedModes.includes(mode)
    }

    function completeMode(mode,context){
      if(!ALL_MODES.includes(mode))return{changed:false,profile:ensureProfile(context)};
      const id=validContext(context)||currentContext(),profile=ensureProfile(id);
      if(profile.completedModes.includes(mode))return{changed:false,profile:profile};
      profile.completedModes.push(mode);
      return{changed:true,profile:saveProfile(profile,id)}
    }

    function modUnlockState(context){
      const explicit=validContext(context),id=explicit||currentContext(),profile=ensureProfile(id),all=id==='dev'||(!explicit&&implicitLocalDevAccess()),owned=new Set(all?MOD_UNLOCK_IDS:profile.unlockedMods),quantumLevel=[1,2,3].reduce((n,level)=>owned.has('quantum-port:'+level)&&n===level-1?level:n,0);
      const availableMods=[...new Set([...STARTER_MOD_IDS,...[...owned].filter(step=>!step.startsWith('quantum-port:')),...(quantumLevel>0?['quantum-port']:[])])].sort();
      return{unlockedMods:[...owned].sort(),availableMods,knot:owned.has('knot'),quantumLevel,steps:MOD_UNLOCK_STEPS.map(step=>({...step,unlocked:owned.has(step.id)}))}
    }
    function isModSlotUnlocked(id,index=1,context){
      if(STARTER_MOD_IDS.includes(id))return true;
      const access=modUnlockState(context);
      return id==='quantum-port'?access.quantumLevel>=index:access.unlockedMods.includes(id)
    }
    function unlockModStep(stepId,context){
      const id=validContext(context)||currentContext(),profile=ensureProfile(id);
      if(!MOD_UNLOCK_IDS.includes(stepId)||profile.unlockedMods.includes(stepId))return{changed:false,profile};
      const tier=/^quantum-port:([23])$/.exec(stepId);if(tier&&!profile.unlockedMods.includes('quantum-port:'+(Number(tier[1])-1)))return{changed:false,profile};
      profile.unlockedMods.push(stepId);
      return{changed:true,profile:saveProfile(profile,id)}
    }
    function evaluateModDiscoveries(state,facts,context){
      const id=validContext(context)||currentContext();
      if(id==='dev'||!state)return[];
      const events=Array.isArray(state.events)?state.events:[],teleportedMoves=new Set(),discovered=[];
      let longTeleport=false,parityFour=false,collectorTen=false;
      for(const event of events){
        if(Number.isInteger(event.turn)){
          if(Array.isArray(event.zeroPorts)&&event.zeroPorts.length){
            teleportedMoves.add(event.turn);
            if(Number(event.physicalActivatedTileCount)>=12)longTeleport=true
          }
          if(event.parityMixedFour===true)parityFour=true;
          if(Number(event.uniquePieces)>=10)collectorTen=true
        }
      }
      const undoComplete=events.some(event=>event.type==='undo'&&Number.isInteger(event.round)&&Array.isArray(state.wins)&&state.wins.some(win=>win.round===event.round&&Number(win.turn)>=Number(event.restoredTurn??-1)));
      const circuitPivot=events.some(event=>event.type==='circuit-closed'&&events.some(move=>Number.isInteger(move.turn)&&move.turn===event.move&&move.placement?.rr%2===1));
      const brokerSkipped=events.some(event=>event.type==='shop-close'&&event.shop==='market'&&event.brokerDiscovery===true);
      const markets=events.filter(event=>event.type==='shop-open'&&event.shop==='market'&&Number.isInteger(event.marketIndex)&&Array.isArray(event.foundationCandidateTileIds));
      let foundationKept=false;
      for(let i=2;i<markets.length&&!foundationKept;i++){
        const a=markets[i-2],b=markets[i-1],c=markets[i];
        if(b.marketIndex!==a.marketIndex+1||c.marketIndex!==b.marketIndex+1)continue;
        const shared=new Set(a.foundationCandidateTileIds);
        for(const market of [b,c])for(const tileId of [...shared])if(!market.foundationCandidateTileIds.includes(tileId))shared.delete(tileId);
        if(shared.size)foundationKept=true
      }
      const candidates=[
        ['bridge',!!facts?.bridgeRobust],
        ['recall',undoComplete],
        ['parity-exchange',parityFour],
        ['pivot',circuitPivot],
        ['broker',brokerSkipped],
        ['hinge',!!facts?.hingeSix],
        ['foundation',foundationKept],
        ['long-run',collectorTen],
        ['triple-double',!!facts?.tripleDoubleCross],
        ['pair',!!facts?.pairExactTwin],
        ['knot',!!facts?.knotSharedLoops],
        ['quantum-port:1',teleportedMoves.size>=1],
        ['quantum-port:2',teleportedMoves.size>=3],
        ['quantum-port:3',longTeleport]
      ];
      for(const [step,done] of candidates){
        if(!done)continue;
        if(step==='quantum-port:2'&&!isModSlotUnlocked('quantum-port',1,id))continue;
        if(step==='quantum-port:3'&&!isModSlotUnlocked('quantum-port',2,id))continue;
        if(unlockModStep(step,id).changed)discovered.push(step)
      }
      return discovered
    }
    function modeProgress(mode,context){
      const id=validContext(context)||currentContext(),requirement=MODE_REQUIREMENTS[mode]||null,profile=ensureProfile(id);
      return{
        mode:mode,
        requirement:requirement?clone(requirement):null,
        unlocked:isModeUnlocked(mode,id),
        completed:profile.completedModes.includes(mode)
      }
    }

    function resetContext(context){
      const id=validContext(context);
      if(!id||id==='player')return false;
      const prefix=CONTEXT_PREFIX[id],remove=[];
      try{
        for(let i=0;i<(storage?storage.length:0);i++){
          const key=storage.key(i);
          if(key&&key.startsWith(prefix))remove.push(key)
        }
        remove.forEach(function(key){storage.removeItem(key)});
        if(storage){storage.removeItem(profileKey(id));storage.removeItem(profileKey(id)+BACKUP_SUFFIX);storage.removeItem(profileKey(id)+PROGRESS_SUFFIX)}
        return true
      }catch(_){return false}
    }

    function setContext(context,settings){
      const id=validContext(context);
      settings=settings||{};
      if(!id)throw new Error('Unknown profile context: '+context);
      if(settings.reset)resetContext(id);
      if(storage)storage.setItem(CONTEXT_KEY,id);
      return ensureProfile(id)
    }

    function telemetryOptions(context){
      const id=validContext(context)||currentContext();
      const profile=ensureProfile(id);
      return{
        playerId:profile.profileId,
        environment:id==='player'?'player':id==='dev'?'dev':'qa',
        profileType:id,
        keys:{
          player:storageKey('monoid.playtestPlayer.v1',id),
          run:storageKey('monoid.playtestRun.v1',id),
          batch:storageKey('monoid.playtestBatch.v1',id),
          lastBatch:storageKey('monoid.playtestLastBatch.v1',id)
        }
      }
    }

    function evaluateRun(state,snapshot,context,facts){
      const id=validContext(context)||currentContext();
      if(id==='dev'||!state||!snapshot)return{unlocked:[],completed:[],profile:ensureProfile(id)};
      const mode=String(state.gameMode||snapshot.gameMode||'classic'),events=Array.isArray(state.events)?state.events:[],cores=Array.isArray(state.cores)?state.cores:[],unlocked=[],completed=[];
      const unlock=function(next){const result=unlockMode(next,id);if(result.changed)unlocked.push(next)};
      const complete=function(current){const result=completeMode(current,id);if(result.changed)completed.push(current)};
      if(mode==='classic'&&state.endlessMode){complete('classic');unlock('eyes')}
      if(mode==='eyes'&&Number(snapshot.cores?.telemetry?.connectedCoreCount||0)>=2){complete('eyes');unlock('frames')}
      if(mode==='frames'){
        const discovered=new Set(cores.filter(function(core){return Number.isFinite(Number(core.stage))}).map(function(core){return core.id})),activated=new Set();
        events.forEach(function(event){(event.coreActivations||[]).forEach(function(item){if(discovered.has(item.coreId))activated.add(item.coreId)})});
        if(activated.size>=3){complete('frames');unlock('river')}
      }
      if(mode==='river'){
        const halfByCore=new Map(cores.filter(function(core){return core.half==='north'||core.half==='south'}).map(function(core){return[core.id,core.half]}));
        const crossed=events.some(function(event){if(!Array.isArray(event.coreActivations))return false;const halves=new Set(event.coreActivations.map(function(item){return halfByCore.get(item.coreId)}).filter(Boolean));return halves.has('north')&&halves.has('south')});
        if(crossed){complete('river');unlock('loom')}
      }
      if(mode==='loom'){
        const activatedMoves=new Set(events.filter(function(event){return Array.isArray(event.coreActivations)&&event.coreActivations.length}).map(function(event){return Number(event.turn)}));
        const circuitThroughCore=events.some(function(event){return event.type==='circuit-closed'&&activatedMoves.has(Number(event.move))});
        if(circuitThroughCore){complete('loom');unlock('peaks')}
      }
      if(mode==='peaks'&&snapshot.endless?.infinitePhase){complete('peaks');unlock('islands')}
      if(mode==='islands'&&state.ouroborosMode){
        const ouroborosStart=Math.max(1,Number(state.ouroborosStartedRound)||0),wonOuroborosRound=Array.isArray(state.wins)&&state.wins.some(function(win){return Number(win.round)>=ouroborosStart});
        if(wonOuroborosRound)complete('islands')
      }
      const modDiscoveries=evaluateModDiscoveries(state,facts,id);
      return{unlocked:unlocked,completed:completed,modDiscoveries,profile:ensureProfile(id)}
    }

    function contextInfo(){
      const context=currentContext(),profile=ensureProfile(context);
      return{
        context:context,
        label:context==='player'?'PLAYER':context==='dev'?'DEV':'NEW PLAYER',
        devAccess:isDevAccess(),
        profile:profile
      }
    }

    return Object.freeze({
      CONTEXT_KEY:CONTEXT_KEY,
      PROFILE_KEYS:PROFILE_KEYS,
      CONTEXTS:CONTEXTS,
      ALL_MODES:ALL_MODES,
      currentContext:currentContext,
      implicitLocalDevAccess:implicitLocalDevAccess,
      storageKey:storageKey,
      profileKey:profileKey,
      ensureProfile:ensureProfile,
      saveProfile:saveProfile,
      isDevAccess:isDevAccess,
      isModeUnlocked:isModeUnlocked,
      unlockMode:unlockMode,
      isModeCompleted:isModeCompleted,
      completeMode:completeMode,
      modeProgress:modeProgress,
      MOD_UNLOCK_STEPS:MOD_UNLOCK_STEPS,
      modUnlockState:modUnlockState,
      isModSlotUnlocked:isModSlotUnlocked,
      unlockModStep:unlockModStep,
      evaluateModDiscoveries:evaluateModDiscoveries,
      resetContext:resetContext,
      setContext:setContext,
      telemetryOptions:telemetryOptions,
      evaluateRun:evaluateRun,
      contextInfo:contextInfo,
      recoveryStatus:recoveryStatus
    })
  }

  return{
    create:create,
    CONTEXT_KEY:CONTEXT_KEY,
    PROFILE_KEYS:PROFILE_KEYS,
    CONTEXT_PREFIX:CONTEXT_PREFIX,
    CONTEXTS:CONTEXTS,
    ALL_MODES:ALL_MODES,
    MODE_REQUIREMENTS:MODE_REQUIREMENTS,
    MOD_UNLOCK_STEPS:MOD_UNLOCK_STEPS
  }
});

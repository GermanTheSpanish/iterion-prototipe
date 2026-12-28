(function(root){
  'use strict';
  if(root.MonoidTutorialController)return;

  function create(options={}){
    if(root.__monoidTutorialControllerInstance)return root.__monoidTutorialControllerInstance;
    const gameFlow=options.gameFlow||(()=>root.__monoidFlow||{screen:null,tutorialStep:null});
    const currentGame=options.currentGame||(()=>root.__monoidGame||null);
    const getTutorialKind=options.getTutorialKind||(()=>null);
    const scheduleSync=options.scheduleSync||(()=>{});
    const SYSTEMS_POWER_ID=options.systemsPowerId||'g2-d1-2';

    let tutorialPatch=null,nextTutorialKind='basics';
    const tutorialKinds=new WeakMap();

    function primeSystemsGame(game){
      const E=root.IterionEngine,D=root.IterionData,s=game.state();
      const specs=[['d1-2',8,8,0],['d2-3',12,8,1],['d3-4',12,12,2]];
      s.pieces=specs.map(([id,x,y,rr],i)=>{const tile=s.set.find(t=>t.id===id),p=E.pieceFrom(tile,x,y,0,rr,i+1);p.tile={...tile};return p});
      s.pieces[0].tile.upgrade=1;s.pieces[1].tile.upgrade=2;s.placedTileIds=specs.map(a=>a[0]);s.idc=3;s.turn=3;s.roundTurn=3;s.score=0;s.best=0;s.circuitRanks={};s.circuitSignatures=[];s.pendingCircuit=null;s.mods=[];s.cleared=false;s.blocked=false;s.needsReroll=false;s.running=false;s.failureReason=null;
      const closer=s.set.find(t=>t.id==='d1-4');s.hand=Array(D.HAND_SIZE).fill(null);s.hand[0]=closer;s.reserve=s.set.filter(t=>!s.placedTileIds.includes(t.id)&&t.id!==closer.id);
      const ctx=game.beginPlacement(0,{x:8,y:10,rr:1});if(ctx.ok)game.finishPlacement(ctx);
      const power={id:SYSTEMS_POWER_ID,a:1,b:2,upgrade:0,source:'power-set',generation:2,powerMultiplier:2};if(!s.set.some(t=>t.id===power.id))s.set.push(power);s.setGeneration=2;s.mods=['long-run'];
      const livePower=s.set.find(t=>t.id===power.id);s.hand=Array(D.HAND_SIZE).fill(null);s.hand[0]=livePower;s.reserve=s.set.filter(t=>!s.placedTileIds.includes(t.id)&&t.id!==livePower.id);s.cleared=false;s.blocked=false;s.needsReroll=false;s.running=false;s.failureReason=null;s.shopOpen=false;s.undoFrame=null;
      let priming=true,shadowHand=s.hand.slice(),shadowReserve=s.reserve.slice();
      const proxy=new Proxy(s,{get(target,prop){if(priming&&prop==='hand')return shadowHand;if(priming&&prop==='reserve')return shadowReserve;return target[prop]},set(target,prop,value){if(priming&&prop==='hand'){shadowHand=value;return true}if(priming&&prop==='reserve'){shadowReserve=value;return true}if(priming&&(prop==='blocked'||prop==='needsReroll'||prop==='cleared'))return true;if(priming&&prop==='running'){if(value===false)priming=false;return true}target[prop]=value;return true}});
      const facade={...game,state:()=>proxy};tutorialKinds.set(facade,'systems');return facade
    }

    // MODIFIERS is real gameplay: each phase preloads a real machine with
    // the Mod installed and the player makes the placement that fires it.
    // The cascade, animation and sound are the game's own. No diagrams.
    const MODIFIER_PHASES={
      'market-corner':{specs:[['d2-3',6,8,0],['d3-4',10,8,0],['d4-4',12,4,1],['d2-5',6,18,0],['d5-6',10,18,0],['d6-6',12,14,1]],hand:'d2-2',candidate:{x:2,y:8,rr:0},mods:[],round:2,coins:30},
      corner:{specs:[['d3-3',4,10,0],['d3-4',8,10,0]],hand:'d4-4',candidate:{x:10,y:6,rr:1},mods:['corner'],cornerTileId:'d3-4',round:0,coins:0},
      'zero-port':{specs:[['d0-3',2,10,0],['d3-3',6,10,0],['d0-5',12,8,1]],hand:'d5-6',candidate:{x:14,y:10,rr:0},mods:['zero-port'],zeroPortTileIds:['d0-3','d0-5'],round:1,coins:0},
      'long-run':{specs:[['d1-1',0,4,1],['d1-2',2,4,0,1],['d2-3',6,4,0],['d3-4',10,4,0,1],['d4-5',14,4,0],['d5-6',16,6,1],['d6-6',14,10,0],['d3-6',10,10,0,1],['d3-3',6,10,0],['d3-5',6,12,1]],hand:'d5-5',candidate:{x:6,y:16,rr:1},mods:['long-run'],round:2,coins:20}
    };
    const modifierCandidates=new WeakMap();
    function prepareModifiersPhase(game,phase){
      const E=root.IterionEngine,D=root.IterionData,s=game.state(),spec=MODIFIER_PHASES[phase];if(!spec)return false;
      for(const tile of s.set)tile.upgrade=0;
      s.pieces=spec.specs.map(([id,x,y,rr,up],i)=>{const tile=s.set.find(t=>t.id===id);if(up)tile.upgrade=up;const p=E.pieceFrom(tile,x,y,0,rr,i+1);p.tile={...tile};return p});
      s.events=[];s.placedTileIds=spec.specs.map(a=>a[0]);s.idc=spec.specs.length;s.turn=spec.specs.length;s.roundTurn=1;s.round=spec.round;s.score=0;s.scoreExact='0';s.best=0;s.coins=spec.coins;s.wins=[];s.circuitRanks={};s.circuitSignatures=[];s.pendingCircuit=null;s.pendingModPlacement=null;s.mods=[...spec.mods];
      s.cornerTileId=spec.cornerTileId||null;s.zeroPortTileIds=spec.zeroPortTileIds?[...spec.zeroPortTileIds]:[];
      s.cleared=false;s.blocked=false;s.needsReroll=false;s.running=false;s.failureReason=null;s.shopOpen=false;s.shopType=null;s.shopOffers=[];s.nextShopType='none';s.intermissionResolved=true;s.undoFrame=null;s.roundUpgradeCoins=0;
      const hand=s.set.find(t=>t.id===spec.hand);s.hand=Array(D.HAND_SIZE).fill(null);s.hand[0]=hand;
      s.reserve=s.set.filter(t=>!s.placedTileIds.includes(t.id)&&t.id!==spec.hand);
      if(game.config?.TARGETS)game.config.TARGETS[spec.round]=phase==='long-run'?100:1e9;
      modifierCandidates.set(game,spec.candidate);scheduleSync();return true
    }
    const CORNER_SITES={'d3-4':{hand:'d2-2',candidate:{x:2,y:8,rr:0}},'d5-6':{hand:'d2-2',candidate:{x:2,y:18,rr:0}}};
    function prepareCornerFire(game,tileId){
      const D=root.IterionData,s=game.state(),site=CORNER_SITES[tileId];if(!site)return false;
      const hand=s.set.find(t=>t.id===site.hand);s.hand=Array(D.HAND_SIZE).fill(null);s.hand[0]=hand;
      s.reserve=s.set.filter(t=>!s.placedTileIds.includes(t.id)&&t.id!==site.hand);
      s.blocked=false;s.needsReroll=false;s.cleared=false;s.running=false;
      modifierCandidates.set(game,site.candidate);scheduleSync();return true
    }
    function primeModifiersGame(game){
      prepareModifiersPhase(game,'market-corner');
      const s=game.state();s.tutorialCornerBefore={};
      for(const [tileId,site] of Object.entries(CORNER_SITES)){
        prepareCornerFire(game,tileId);
        try{s.tutorialCornerBefore[tileId]=game.previewPlacement(0,site.candidate)?.output??null}catch(_){s.tutorialCornerBefore[tileId]=null}
      }
      prepareCornerFire(game,'d3-4');
      s.cleared=true;s.nextShopType='market';s.intermissionResolved=false;
      game.openIntermission?.();
      if(s.shopOpen&&s.shopType==='market')s.shopOffers=['corner','mint','overload'];
      const facade={...game};tutorialKinds.set(facade,'modifiers');modifierCandidates.set(facade,modifierCandidates.get(game));return facade
    }

    const baseCreateGame=root.IterionGame?.createGame;
    if(typeof baseCreateGame==='function')root.IterionGame.createGame=function(engine,options){const game=baseCreateGame.call(this,engine,options);if(nextTutorialKind==='systems'){nextTutorialKind='basics';return primeSystemsGame(game)}if(nextTutorialKind==='modifiers'){nextTutorialKind='basics';return primeModifiersGame(game)}return game};

    const canonicalBestSignal=root.IterionEngine?.bestSignal;
    if(typeof canonicalBestSignal==='function')root.IterionEngine.bestSignal=function(startId,pieces,options){const result=canonicalBestSignal.call(this,startId,pieces,options);const flow=gameFlow();if(getTutorialKind()==='basics'&&flow.screen==='tutorial'&&flow.tutorialStep===4&&Number(startId)>=100000)return{...result,rebounds:Math.max(1,result.rebounds||0)};return result};

    function prepareHand(game,tileId){
      const D=root.IterionData,s=game.state(),tile=s.set.find(t=>t.id===tileId);if(!tile)return;
      s.hand=Array(D.HAND_SIZE).fill(null);s.hand[0]=tile;s.reserve=s.reserve.filter(t=>t.id!==tileId);
      s.blocked=false;s.needsReroll=false;s.cleared=false;s.running=false;scheduleSync()
    }
    function restorePatch(){
      if(!tutorialPatch)return;const{game,candidates,openShop,finishPlacement}=tutorialPatch;
      game.candidatesForIndex=candidates;game.openShop=openShop;game.finishPlacement=finishPlacement;tutorialPatch=null
    }
    function ensurePatch(){
      const flow=gameFlow(),game=currentGame();if(flow.screen!=='tutorial'||!game)return;
      if(tutorialPatch?.game===game)return;restorePatch();
      const candidates=game.candidatesForIndex,openShop=game.openShop,finishPlacement=game.finishPlacement,advance=game.advance,buyMarketMod=game.buyMarketMod,chooseMarketModTile=game.chooseMarketModTile;
      tutorialPatch={game,candidates,openShop,finishPlacement,advance,buyMarketMod,chooseMarketModTile};
      game.advance=function(...args){if(getTutorialKind()==='modifiers')return true;return advance?.apply(this,args)};
      game.buyMarketMod=function(...args){const result=buyMarketMod?.apply(this,args);const state=game.state();if(getTutorialKind()==='modifiers'&&result?.pending&&state.pendingModPlacement?.mod==='corner')state.pendingModPlacement.eligibleTileIds=['d3-4','d5-6'];return result};
      game.chooseMarketModTile=function(tileId){const result=chooseMarketModTile?.call(this,tileId);if(getTutorialKind()==='modifiers'&&result?.ok&&!result.pending&&CORNER_SITES[tileId])prepareCornerFire(game,tileId);return result};
      game.candidatesForIndex=function(i){if(i!==0)return[];const all=candidates(i);if(getTutorialKind()==='modifiers'){const want=modifierCandidates.get(game);if(want)return all.filter(c=>c.x===want.x&&c.y===want.y&&c.rr===want.rr)}return all};
      game.openShop=function(...args){
        if(getTutorialKind()==='basics'&&gameFlow().screen==='tutorial'&&gameFlow().tutorialStep===5&&game.state().turn<7)return true;
        const options=args[0]&&typeof args[0]==='object'?{...args[0],allowUnaffordable:true}:{allowUnaffordable:true};return openShop(options)
      };
      game.finishPlacement=function(ctx){
        const step=gameFlow().tutorialStep,result=finishPlacement(ctx);if(gameFlow().screen!=='tutorial'||!result?.ok||getTutorialKind()!=='basics')return result;
        if(step===3)queueMicrotask(()=>{if(gameFlow().tutorialStep===4&&currentGame()===game)prepareHand(game,'d2-5')});
        if(step===4)queueMicrotask(()=>{if(gameFlow().tutorialStep===5&&currentGame()===game){game.config.TARGETS[0]=1e9;prepareHand(game,'d5-6')}});
        if(step===5){if(game.state().turn===6)queueMicrotask(()=>{if(currentGame()===game)prepareHand(game,'d2-6')});else if(game.state().turn>=7){const state=game.state();state.cleared=false;openShop({allowUnaffordable:true})}}
        return result
      }
    }
    function setNextKind(kind){nextTutorialKind=kind==='systems'||kind==='modifiers'?kind:'basics'}
    function kindFor(game){return tutorialKinds.get(game)||null}

    const api=Object.freeze({setNextKind,kindFor,prepareHand,prepareModifiersPhase,prepareCornerFire,ensurePatch,restorePatch});
    root.__monoidTutorialControllerInstance=api;
    return api
  }

  root.MonoidTutorialController=Object.freeze({create})
})(window);

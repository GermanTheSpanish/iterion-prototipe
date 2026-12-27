(function(root){
  'use strict';
  const $=id=>document.getElementById(id);
  const app=document.querySelector('.app'),board=$('board'),boardShell=document.querySelector('.boardShell'),handRail=document.querySelector('.handRail'),machineModStatus=$('machineModStatus'),overlay=$('overlay'),modal=overlay?.querySelector('.modal'),overlayTitle=$('overlayTitle'),overlayPrimary=$('overlayPrimary');
  const learn=$('learnMonoid'),replay=$('replayTutorial'),systems=$('systemsTutorial'),modifiers=$('modifiersTutorial'),startRun=$('startRun'),modeClassic=$('modeClassic'),leaveTutorial=$('leaveTutorial');
  if(!app||!board||!boardShell||!overlay||!modal)return;

  const PROFILE=root.MonoidProfile,scopeKey=key=>PROFILE?.storageKey?.(key)||key;
  const TOUR_KEY=scopeKey('monoid.uiTour.v1'),FIRST_BRIEF_KEY=scopeKey('monoid.firstRunBriefing.v1'),CLASSIC_GUIDE_KEY=scopeKey('monoid.classicGuide.v1'),CLASSIC_EVENT_GUIDE_KEY=scopeKey('monoid.classicEventGuide.v1'),FRESH_OPENING_KEY=scopeKey('monoid.freshClassicOpening.v1'),MODE_ONBOARDING_KEY=scopeKey('monoid.modeOnboarding.v1'),MODE_INTRO_KEY=scopeKey('monoid.modeIntro.v2'),ACTIVE_RUN_KEY=scopeKey('iterion.activeRun.v1'),SYSTEMS_POWER_ID='g2-d1-2',COACH_TIME_SCALE=2,CLASSIC_COACH_MS=2400*COACH_TIME_SCALE;
  const MODE_ONBOARDING=Object.freeze({
    eyes:Object.freeze({id:'eyes',kicker:'THE EYES · 1|1',name:'THE EYES',reveal:'Signal starts at 6.\nCores add to it.\nEach Market: +1 Core charge.',orientTitle:'REACH A CORE',orient:'Reach a Core before the Signal dies.',discoveryTitle:'LEAD',discovery:'First Core sets the rule.',payoffTitle:'CORE LINKED',payoff:'Core adds Signal.'}),
    frames:Object.freeze({id:'frames',kicker:'THE FRAMES · 2|2',name:'THE FRAMES',reveal:'Signal starts at 4.\nReach a Core to gain more Signal.\nEach Market adds new Cores.',orientTitle:'READ THE FRAME',orient:'Voids block placement. Reach a Core before Signal runs out.',discoveryTitle:'LEAD',discovery:'First Core still sets the rule.',payoffTitle:'FRAME LINKED',payoff:'Core adds Signal. Voids stay permanent.'}),
    river:Object.freeze({id:'river',kicker:'THE RIVER · 3|3',name:'THE RIVER',reveal:'Signal starts at 3.\nCores keep it alive.\nVoids divide the board.',orientTitle:'CROSS THE RIVER',orient:'Build around Voids. Route through a Core before Signal dies.',discoveryTitle:'LEAD',discovery:'First Core still sets the rule.',payoffTitle:'RIVER LINKED',payoff:'Core adds Signal. Keep the route alive.'}),
    loom:Object.freeze({id:'loom',kicker:'THE LOOM · 4|4',name:'THE LOOM',reveal:'Signal starts at 2.\nThe first two Cores define the machine.\nLEAD → LINK.',orientTitle:'WEAVE THE LOOM',orient:'Voids lock the pattern. Reach two different Cores before Signal dies.',discoveryTitle:'LEAD',discovery:'First Core sets the first ability.',payoffTitle:'LINK NEXT',payoff:'Second Core becomes LINK. Its own ability also applies.'}),
    peaks:Object.freeze({id:'peaks',kicker:'THE PEAKS · 5|5',name:'THE PEAKS',reveal:'Signal starts at 2.\nCentral Peak Cores overcharge it.\nLEAD → LINK.',orientTitle:'REACH THE PEAK',orient:'The centre of each half is a Peak Core. Route through one before Signal dies.',discoveryTitle:'PEAK CORE',discovery:'Peak Cores add double normal Core charge.',payoffTitle:'PEAK CHARGED',payoff:'Peak Core overcharges Signal. LEAD and LINK abilities still apply.'}),
    islands:Object.freeze({id:'islands',kicker:'THE ISLANDS · 6|6',name:'THE ISLANDS',reveal:'Every Core can found an island.\nDisconnected islands are dormant.\nLink them into the active network.',orientTitle:'BUILD FROM CORES',orient:'A free Core can start a disconnected island. Only linked islands score.',discoveryTitle:'ISLAND',discovery:'Build outward now. Connect it later.',payoffTitle:'ISLANDS LINKED',payoff:'Linked islands join the network and add Signal.'})
  });
  const ux={mode:'idle',tourStep:null,commerce:null,tutorialKind:null,systemsPhase:null,modifiersPhase:null,rotationSeen:false,modeOnboarding:null};
  Object.defineProperty(root,'__monoidUx',{configurable:true,get:()=>({...ux})});

  document.title=document.title.replace(/^NOMON\b/,'MONOID');
  const wordmark=document.querySelector('.wordmark');if(wordmark&&wordmark.textContent.trim()==='NOMON')wordmark.textContent='MONOID';

  const coach=document.createElement('section');
  coach.id='monoidBoardCoach';coach.className='boardCoachLayer';coach.hidden=true;coach.setAttribute('role','dialog');coach.setAttribute('aria-live','polite');
  document.body.appendChild(coach);
  let coachKey='',pendingEndlessAction=null,pendingEndlessBriefAfterTransition=false,pendingForcedModeIntro=false,syncQueued=false,lastTutorialGame=null,rotationStart=0,modeCoachTimer=0,classicGuideTimer=0,freshOpeningTimer=0,lastModeActivationKey='';

  const tour=[
    {title:'THE MACHINE',body:'This is your machine.\nEverything you build stays here.',target:()=>board},
    {title:'TARGET',body:'Beat this number before you run out of moves.',target:()=>$('targetDetail')},
    {title:'SCORE',body:'Every placement sends one signal through the machine.\nSCORE shows that Move’s resolved result — not a running total.',target:()=>$('scoreDetail')},
    {title:'MOVES',body:'Seven moves. Make them count.',target:()=>$('moveTool')},
    {title:'HAND',body:'These are the tiles you can play.',target:()=>handRail}
  ];
  const tutorialCopy=[
    {title:'THE FIRST TILE',body:()=>ux.rotationSeen?'Rotated. Now place the Double anywhere.':'Every machine opens with a Double.\nDouble-tap it to rotate — or shake while dragging. Then place it anywhere.'},
    {title:'IN ONE SIDE, OUT THE OTHER',body:()=> 'Connect 2 to 2. Watch: the signal enters through the half that touches, the tile works, and it leaves through the other half.'},
    {title:'PREDICT THE EXIT',body:()=> 'EVEN adds. ODD multiplies.\nBefore you release the 3, say where the signal will come out.'},
    {title:'ZERO TURNS IT BACK',body:()=> 'Connect the 4. Zero does not score: the signal hits it and rebounds the way it came.'},
    {title:'BUILD FROM THE OTHER END',body:()=> 'The rebound gave you a second arm.\nExtend it: every new tile is a new way in and out.'},
    {title:'MAKE IT LONGER',body:()=> 'Keep building from that arm.\nA longer machine gives the signal more to do.'},
    {title:'T-SPLIT',body:()=> 'Enter a Double from the side and the signal splits out both ends.\nTry it.'}
  ];
  const tutorialPips={0:[],1:[[50,50]],2:[[28,28],[72,72]],3:[[28,28],[50,50],[72,72]],4:[[28,28],[72,28],[28,72],[72,72]],5:[[28,28],[72,28],[50,50],[28,72],[72,72]],6:[[28,23],[72,23],[28,50],[72,50],[28,77],[72,77]]};

  function gameFlow(){return root.__monoidFlow||{screen:null,tutorialStep:null}}
  function currentGame(){return root.__monoidGame||null}
  function readModeOnboardingState(){try{const value=JSON.parse(localStorage.getItem(MODE_ONBOARDING_KEY)||'{}');return value&&typeof value==='object'?value:{}}catch(_){return{}}}
  function modeOnboardingSeen(modeId,step){return !!readModeOnboardingState()?.[modeId]?.[step]}
  function markModeOnboarding(modeId,step){if(!modeId||!step)return;const all=readModeOnboardingState(),current=all[modeId]&&typeof all[modeId]==='object'?all[modeId]:{};all[modeId]={...current,[step]:true};localStorage.setItem(MODE_ONBOARDING_KEY,JSON.stringify(all))}
  function readModeIntroState(){try{const value=JSON.parse(localStorage.getItem(MODE_INTRO_KEY)||'{}');return value&&typeof value==='object'?value:{}}catch(_){return{}}}
  function modeIntroSeen(modeId){return !!readModeIntroState()?.[modeId]}
  function markModeIntro(modeId){if(!modeId)return;const all=readModeIntroState();all[modeId]=true;localStorage.setItem(MODE_INTRO_KEY,JSON.stringify(all))}
  function modeOnboardingConfig(game=currentGame()){const id=game?.state?.().gameMode||root.__monoidActiveMode||root.__monoidSelectedMode;return MODE_ONBOARDING[id]||null}
  const tutorialController=root.MonoidTutorialController?.create({gameFlow,currentGame,getTutorialKind:()=>ux.tutorialKind,scheduleSync,systemsPowerId:SYSTEMS_POWER_ID});
  if(!tutorialController)throw new Error('MONOID tutorial controller failed to initialise');


  let drawTrack={game:null,running:false,stable:[],pending:new Set(),revealScheduled:false};
  function handIds(game){return(game?.state?.().hand||[]).map(t=>t?.id||null)}
  function pendingDomino(slotIndex){return document.querySelectorAll('#hand .handSlot')[slotIndex]?.querySelector('.domino')||null}
  function forcePendingDrawBack(){for(const i of drawTrack.pending){const domino=pendingDomino(i);if(domino){domino.classList.add('back');domino.classList.remove('reveal')}}}
  function syncPendingDraw(){
    if(gameFlow().screen==='tutorial')return;
    const game=currentGame();if(!game)return;const s=game.state(),ids=handIds(game),running=!!s.running;
    if(drawTrack.game!==game){drawTrack={game,running,stable:ids.slice(),pending:new Set(),revealScheduled:false};return}
    if(running){ids.forEach((id,i)=>{if(id!==drawTrack.stable[i])drawTrack.pending.add(i)});forcePendingDrawBack();drawTrack.revealScheduled=false}
    else if(drawTrack.running||drawTrack.pending.size){forcePendingDrawBack();if(!drawTrack.revealScheduled){drawTrack.revealScheduled=true;requestAnimationFrame(()=>{const live=currentGame();if(!live||live!==drawTrack.game||live.state().running){drawTrack.revealScheduled=false;return}const slots=[...drawTrack.pending];drawTrack.pending.clear();drawTrack.stable=handIds(live);drawTrack.running=false;drawTrack.revealScheduled=false;for(const i of slots){const domino=pendingDomino(i);if(!domino)continue;domino.classList.remove('back');domino.classList.add('reveal');setTimeout(()=>domino.classList.remove('reveal'),420)}})}}
    else drawTrack.stable=ids.slice();drawTrack.running=running
  }

  function tutorialDots(n){return(tutorialPips[n]||[]).map(([x,y])=>`<i class="spip" style="left:${x}%;top:${y}%"></i>`).join('')}
  function tutorialDomino(tile){const power=Number(tile?.powerMultiplier)||(Number(tile?.generation)>1?Math.min(4,Number(tile.generation)):1);return`<div class="domino${power>1?` powerTile power${power}`:''}"><div class="half"><div class="spips">${tutorialDots(tile?.a??0)}</div></div><div class="half"><div class="spips">${tutorialDots(tile?.b??0)}</div></div>${power>1?`<i class="powerMark" aria-hidden="true">×${power}</i>`:''}</div>`}
  function syncTutorialHandVisuals(){
    const active=gameFlow().screen==='tutorial',game=currentGame();
    document.querySelectorAll('.tutorialVisualDecoy').forEach(el=>el.remove());
    document.querySelectorAll('#hand .handSlot').forEach((slot,index)=>slot.classList.toggle('tutorialHiddenSlot',active&&index!==0));
    if(!active||!game)return;
    const s=game.state(),primary=document.querySelector('#hand .handSlot .tile');
    if(primary&&s.hand[0]&&(primary.dataset.tutorialVisualId!==s.hand[0].id||!primary.querySelector('.spips'))){primary.innerHTML=tutorialDomino(s.hand[0]);primary.dataset.tutorialVisualId=s.hand[0].id}
  }
  function clearHighlights(){document.querySelectorAll('.monoidTourHighlight').forEach(el=>el.classList.remove('monoidTourHighlight'))}
  function highlight(el){clearHighlights();if(el)el.classList.add('monoidTourHighlight')}
  function syncCoachRect(){if(coach.hidden||ux.mode==='tutorial')return;const r=board.getBoundingClientRect(),key=[r.left,r.top,r.width,r.height].map(n=>Math.round(n*10)/10).join(':');if(coach.dataset.rectKey===key)return;coach.dataset.rectKey=key;Object.assign(coach.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'})}
  function coachMarkup(kicker,title,body,actions=''){return `<div class="boardCoachCard"><span class="boardCoachKicker">${kicker}</span><h2>${title}</h2><p>${body}</p>${actions?`<div class="boardCoachActions">${actions}</div>`:''}</div>`}
  function showCoach(mode,key,kicker,title,body,actions=''){ux.mode=mode;coach.hidden=false;coach.className=`boardCoachLayer ${mode}`;if(mode==='tutorial'){const area=document.querySelector('.gameArea');if(area&&coach.parentElement!==app)app.insertBefore(coach,area);document.body.classList.add('tutorialCoachTop')}else{if(coach.parentElement!==document.body)document.body.appendChild(coach);document.body.classList.remove('tutorialCoachTop')}const nextKey=`${mode}:${key}`;if(coachKey!==nextKey){coachKey=nextKey;coach.innerHTML=coachMarkup(kicker,title,body,actions);const card=coach.querySelector('.boardCoachCard');if(card){card.classList.remove('coachEnter');void card.offsetWidth;card.classList.add('coachEnter')}}syncCoachRect()}
  function clearModeCoachTimer(){if(modeCoachTimer){clearTimeout(modeCoachTimer);modeCoachTimer=0}}
  function clearClassicGuideTimer(){if(classicGuideTimer){clearTimeout(classicGuideTimer);classicGuideTimer=0}}
  function clearFreshOpeningTimer(){if(freshOpeningTimer){clearTimeout(freshOpeningTimer);freshOpeningTimer=0}}
  function clearModeOnboardingCoreCharges(){document.querySelectorAll('.modeOnboardingCoreCharge').forEach(el=>el.remove())}
  function modeOnboardingCoreCharge(){const signal=currentGame()?.snapshot?.().signal;return signal?.enabled?Math.max(0,Math.floor(Number(signal.coreCharge)||0)):0}
  function clearModeOnboardingVisuals(){document.body.classList.remove('monoidModeOrientActive');clearModeOnboardingCoreCharges();document.querySelectorAll('.coreNode.modeOnboardingCore').forEach(el=>el.classList.remove('modeOnboardingCore'));document.querySelectorAll('.boardVoid.modeOnboardingVoid').forEach(el=>el.classList.remove('modeOnboardingVoid'))}
  function applyModeCoreHighlight(coreId=null,{showCharge=false}={}){clearModeOnboardingCoreCharges();document.querySelectorAll('.coreNode.modeOnboardingCore').forEach(el=>el.classList.remove('modeOnboardingCore'));const nodes=[...document.querySelectorAll('.coreNode')],targets=coreId?nodes.filter(el=>el.dataset.coreId===coreId):nodes,charge=showCharge?modeOnboardingCoreCharge():0;targets.forEach(el=>{el.classList.add('modeOnboardingCore');if(showCharge&&charge>0){const badge=document.createElement('span');badge.className='modeOnboardingCoreCharge';badge.setAttribute('aria-hidden','true');badge.innerHTML=`<i></i><b>+${charge}</b>`;el.appendChild(badge)}})}
  function hideCoach(nextMode='idle'){document.body.classList.remove('tutorialCoachTop','tutorialScoreVisible');clearModeCoachTimer();clearClassicGuideTimer();clearFreshOpeningTimer();clearModeOnboardingVisuals();coach.hidden=true;coachKey='';ux.mode=nextMode;if(nextMode!=='tour')ux.tourStep=null;clearHighlights();document.body.classList.remove('monoidTourActive')}

  function renderTour(){const step=tour[ux.tourStep];if(!step)return finishTour();document.body.classList.add('monoidTourActive');highlight(step.target());showCoach('tour',ux.tourStep,`LEARN MONOID · ${ux.tourStep+1}/${tour.length}`,step.title,step.body,'<span>TAP TO CONTINUE</span>')}
  function startTour(){requestAnimationFrame(()=>{finishTour();scheduleSync()})}
  function advanceTour(){if(ux.mode!=='tour')return;if(ux.tourStep<tour.length-1){ux.tourStep++;renderTour();return}finishTour()}
  function finishTour(){localStorage.setItem(TOUR_KEY,'seen');document.body.classList.remove('monoidTourActive');ux.mode='tutorial';ux.tourStep=null;renderTutorialCoach()}

  function syncTutorialHandLocks(){
    const active=gameFlow().screen==='tutorial';document.querySelectorAll('#hand .tile').forEach((button,index)=>{const locked=active&&index!==0;button.classList.toggle('tutorialLocked',locked);if(locked){if(!button.disabled)button.disabled=true;if(button.getAttribute('aria-disabled')!=='true')button.setAttribute('aria-disabled','true');if(!button.getAttribute('aria-label')?.includes('Tutorial: use the highlighted tile.'))button.setAttribute('aria-label',(button.getAttribute('aria-label')||'Domino')+' Tutorial: use the highlighted tile.')}})
  }
  function positionTutorialCoach(game){coach.classList.remove('coachBottom','coachCircuit')}
  function renderSystemsCoach(){
    const game=currentGame(),s=game?.state?.();if(!game||!s)return;
    if(ux.systemsPhase==='circuit'){
      highlight($('circuitChoice'));showCoach('tutorial','systems-circuit','GAME MECHANICS · 1/4','CIRCUITS','A closed physical loop creates a Circuit.\nChoose one outlined tile to develop: it gains a rank that amplifies your final Score every Move.');positionTutorialCoach(game);return
    }
    if(ux.systemsPhase==='mod'){
      highlight(machineModStatus||board);showCoach('tutorial','systems-mod','GAME MECHANICS · 2/4','MACHINE MODIFIERS','Some Market buys change the whole machine, not one tile.\nLONG CHAIN is active: the coloured lines on the machine below are its levels. Tap NEXT when you have seen them.','<button class="primary" data-ux-action="systems-next">NEXT · POWER</button>');positionTutorialCoach(game);return
    }
    if(ux.systemsPhase==='power'){
      highlight(document.querySelector('#hand .tile:not(.tutorialLocked)')||document.querySelector('#hand .tile'));showCoach('tutorial','systems-power','GAME MECHANICS · 3/4','POWER','The blue tile is POWER ×2: its number counts twice as much — a +2 counts as +4, a ×2 as ×4.\nConnect its 1 to a matching 1 — pips must match, like every tile.');positionTutorialCoach(game);return
    }
    document.querySelectorAll('#hand .tile').forEach(b=>b.disabled=true);highlight(board);showCoach('tutorial','systems-complete','GAME MECHANICS · 4/4','MACHINE EVOLUTION','You learned: Circuits reward structure, machine modifiers reshape behaviour, POWER makes a tile number count twice as much.\nNext: MODIFIERS, where Mods are bought in the Market and live on one tile.','<button class="primary" id="nextModifiersTutorial" data-ux-action="systems-next-modifiers">NEXT · MODIFIERS</button><button data-ux-action="systems-finish">FINISH</button>');positionTutorialCoach(game)
  }

  const MODIFIER_COACH={
    'zero-port':{n:2,preload:3,title:'ZERO PORT TELEPORTS',before:'Two zeros are linked by ZERO PORT.\nFeed the right one: place the [5|6].',after:'No rebound.\nThe signal left through the other zero.',next:'NEXT · LONG CHAIN'},
    'long-run':{n:3,preload:10,title:'LONG CHAIN PAYS EVERY LINE',before:'LONG CHAIN is active. Three tiles are split by a coloured line: the colour is the level.\nPlace the last tile: send the signal through all of them.',after:'Ten tiles activated. Every coloured line paid: +3c, not just the highest.',next:'NEXT · FINISH'}
  };
  function renderModifiersCoach(){
    const game=currentGame(),s=game?.state?.();if(!game||!s)return;
    document.body.classList.toggle('tutorialScoreVisible',ux.modifiersPhase==='market-corner'&&s.pieces.length>6&&!s.running||ux.modifiersPhase==='complete');
    if(ux.modifiersPhase==='market-corner'){
      if(s.shopOpen&&s.shopType==='market'){coach.hidden=true;return}
      const installed=s.cornerTileId,before=installed?s.tutorialCornerBefore?.[installed]:null;
      document.querySelectorAll('#hand .tile').forEach(button=>{button.disabled=!installed||!ux.reverseSeen});
      if(s.pendingModPlacement){highlight(board);showCoach('tutorial','modifiers-choose','MODIFIERS · 1/4','CHOOSE A TILE','Two tiles in this machine can take CORNER: the [3|4] and the [5|6].\nTap one. The Mod will live on that tile.');return}
      if(installed&&s.pieces.length>6&&!s.running){highlight(board);const after=s.score,delta=before!=null?after-before:null;showCoach('tutorial','modifiers-corner-done','MODIFIERS · 1/4','CORNER COUNTS ×3',`Same placement: ${before??'—'} without CORNER, ${after} with it${delta!=null?` (+${delta})`:''}.\nBreak the corner and the Mod is lost.`,'<button class="primary" data-ux-action="modifiers-next">NEXT · ZERO PORT</button>');return}
      if(installed&&!ux.reverseSeen){const revealed=!!document.querySelector('#board .piece.modFaceRevealed');if(revealed)ux.reverseSeen=true;highlight(document.querySelector('#board .piece.modTile, #board .piece.modFaceRevealed'));showCoach('tutorial',revealed?'modifiers-reverse-done':'modifiers-reverse','MODIFIERS · 1/4','LETTERS ON THE BACK',revealed?'Tap it again and it flips back.\nNow place the tile in your hand to feed the corner.':'The letters are on the back of the tile.\nTap the black tile to flip it and see the numbers.');return}
      if(installed){highlight(document.querySelector('#hand .tile'));showCoach('tutorial','modifiers-corner-fire','MODIFIERS · 1/4','FEED THE CORNER','Place the tile in your hand.\nWatch the pips grow in order: entry number first, then + or × on the other half.');return}
      highlight(board);showCoach('tutorial','modifiers-market','MODIFIERS · 1/4','MODS LIVE ON A TILE','Mods are bought in the Market, between stages — every 3 rounds.\nBuy CORNER and tap one of the two tiles that can take it.','<button class="primary" data-ux-action="modifiers-reopen-market">OPEN MARKET</button>');return
    }
    if(ux.modifiersPhase==='complete'){
      highlight(board);showCoach('tutorial','modifiers-complete','MODIFIERS · 4/4','YOU KNOW MODS','You learned: Mods are bought in the Market, live on one tile, letters on the back, tap to flip, and some are lost if you break their shape.\n20 Mods and 3 consumables. You never need to memorise them.\nNext: start a run and buy your first Mod.','<button class="primary" data-ux-action="modifiers-finish">DONE</button><button data-ux-action="modifiers-retry">TRY AGAIN</button>');return
    }
    const copy=MODIFIER_COACH[ux.modifiersPhase];if(!copy)return;
    document.querySelectorAll('#hand .tile').forEach((button,index)=>{if(index===0)button.disabled=false});
    const done=s.pieces.length>copy.preload&&!s.running;
    highlight(document.querySelector('#hand .tile:not(.tutorialLocked)')||document.querySelector('#hand .tile'));
    if(done)showCoach('tutorial',`modifiers-${ux.modifiersPhase}-done`,`MODIFIERS · ${copy.n}/4`,copy.title,copy.after,`<button class="primary" data-ux-action="modifiers-next">${copy.next}</button>`);
    else showCoach('tutorial',`modifiers-${ux.modifiersPhase}`,`MODIFIERS · ${copy.n}/4`,copy.title,copy.before,'');
    positionTutorialCoach(game)
  }
  function renderTutorialCoach(){
    const flow=gameFlow();if(flow.screen!=='tutorial'){if(ux.mode==='tutorial')hideCoach();return}if(ux.mode==='tour')return;
    if(ux.basicsClosing)return;const commerce=overlay.classList.contains('show')&&modal.classList.contains('commerceModal');if(commerce){if(ux.mode==='tutorial')coach.hidden=true;return}
    if(ux.tutorialKind==='systems'){document.body.classList.toggle('tutorialScoreVisible',ux.systemsPhase==='complete');syncTutorialHandVisuals();syncTutorialHandLocks();renderSystemsCoach();return}
    if(ux.tutorialKind==='modifiers'){syncTutorialHandVisuals();syncTutorialHandLocks();renderModifiersCoach();return}
    const game=currentGame();if(game?.state?.().running&&coachKey)return;if(overlay.classList.contains('show')){coach.hidden=true;return}const step=Math.max(0,Math.min(5,Number(flow.tutorialStep)||0)),turn=game?.state?.().turn||0,copyIndex=step===5?(turn<6?5:6):step,copy=tutorialCopy[copyIndex];
    if(step===0&&!game?.state?.().pieces.length&&game.state().rootRR!==rotationStart)ux.rotationSeen=true;
    ux.mode='tutorial';document.body.classList.remove('tutorialScoreVisible');syncTutorialHandVisuals();syncTutorialHandLocks();highlight(document.querySelector('#hand .tile:not(.tutorialLocked)')||document.querySelector('#hand .tile'));
    showCoach('tutorial',`${copyIndex}-${ux.rotationSeen?'rotated':'ready'}`,`BASICS · ${copyIndex+1}/${tutorialCopy.length}`,copy.title,copy.body(),'');positionTutorialCoach(game)
  }

  function showModeReveal(modeId,{force=false}={}){const config=MODE_ONBOARDING[modeId];if(!config||(!force&&modeIntroSeen(modeId))||app.hidden)return false;clearModeCoachTimer();clearModeOnboardingVisuals();ux.modeOnboarding={mode:modeId,step:'reveal',coreId:null};showCoach('modeReveal',modeId,config.kicker,config.name,config.reveal,'<button class="primary" data-ux-action="start-mode">PLAY</button>');return true}
  function finishModeOrient(){if(ux.mode!=='modeOrient')return;ux.modeOnboarding=null;hideCoach()}
  function showModeOrient(modeId){const config=MODE_ONBOARDING[modeId];if(!config)return false;if(modeOnboardingSeen(modeId,'orient')){ux.modeOnboarding=null;hideCoach();return false}markModeOnboarding(modeId,'orient');clearModeCoachTimer();clearHighlights();document.body.classList.add('monoidModeOrientActive');applyModeCoreHighlight(null,{showCharge:modeId==='eyes'});if(['frames','river','loom','peaks'].includes(modeId))document.querySelectorAll('.boardVoid').forEach(el=>el.classList.add('modeOnboardingVoid'));ux.modeOnboarding={mode:modeId,step:'orient',coreId:null};showCoach('modeOrient',modeId,config.kicker,config.orientTitle,config.orient);modeCoachTimer=setTimeout(()=>{modeCoachTimer=0;finishModeOrient()},1800*COACH_TIME_SCALE);return true}
  function showModePayoff(modeId,activation){const config=MODE_ONBOARDING[modeId];if(!config||modeOnboardingSeen(modeId,'payoff')){ux.modeOnboarding=null;hideCoach();return false}markModeOnboarding(modeId,'payoff');clearModeCoachTimer();clearModeOnboardingVisuals();if(activation?.coreId)applyModeCoreHighlight(activation.coreId);ux.modeOnboarding={mode:modeId,step:'payoff',coreId:activation?.coreId||null};showCoach('modePayoff',`${modeId}:${activation?.coreId||'core'}`,config.kicker,config.payoffTitle,config.payoff);modeCoachTimer=setTimeout(()=>{modeCoachTimer=0;ux.modeOnboarding=null;hideCoach()},1050*COACH_TIME_SCALE);return true}
  function showModeDiscovery(modeId,activation){const config=MODE_ONBOARDING[modeId];if(!config||modeOnboardingSeen(modeId,'discovery'))return false;markModeOnboarding(modeId,'discovery');clearModeCoachTimer();clearModeOnboardingVisuals();if(activation?.coreId)applyModeCoreHighlight(activation.coreId);ux.modeOnboarding={mode:modeId,step:'discovery',coreId:activation?.coreId||null};showCoach('modeDiscovery',`${modeId}:${activation?.coreId||'core'}`,config.kicker,config.discoveryTitle,config.discovery);modeCoachTimer=setTimeout(()=>{modeCoachTimer=0;showModePayoff(modeId,activation)},1250*COACH_TIME_SCALE);return true}
  function latestModeActivation(game,modeId=null){const events=game?.state?.().events||[];for(let index=events.length-1;index>=0;index--){const event=events[index]||{},activations=event.coreActivations||event.signal?.activations||event.signalShadow?.activations||[];if(activations.length){const activation=modeId==='peaks'?activations.find(item=>item?.peak):activations[0];if(activation)return{...activation,eventIndex:index,turn:event.turn??event.move??index}}}return null}
  function syncModeOnboarding(flow,game){const config=modeOnboardingConfig(game);if(flow.screen!=='game'||!game||!config||app.hidden)return;if(ux.mode==='modeOrient'){document.body.classList.add('monoidModeOrientActive');applyModeCoreHighlight(null,{showCharge:config.id==='eyes'});return}if(ux.mode==='modeDiscovery'||ux.mode==='modePayoff'){applyModeCoreHighlight(ux.modeOnboarding?.coreId||null);return}if(['modeReveal','firstBrief','endlessBrief','tour','tutorial'].includes(ux.mode))return;if(!modeIntroSeen(config.id)||modeOnboardingSeen(config.id,'discovery')||game.state().running||overlay.classList.contains('show')||ux.commerce)return;const activation=latestModeActivation(game,config.id);if(!activation)return;const key=`${game.state().runId||''}:${activation.turn}:${activation.coreId||''}`;if(key===lastModeActivationKey)return;lastModeActivationKey=key;showModeDiscovery(config.id,activation)}
  function showFreshOpeningGuide(){
    clearFreshOpeningTimer();freshOpeningTimer=setTimeout(()=>{freshOpeningTimer=0;const flow=gameFlow(),game=currentGame(),s=game?.state?.();if(PROFILE?.currentContext?.()!=='fresh'||flow.screen!=='game'||!s||(s.gameMode||'classic')!=='classic'||s.endlessMode||app.hidden||(s.pieces?.length||0)>0||overlay.classList.contains('show'))return;showCoach('classicOpening','first-tile','CLASSIC · START','FIRST TILE','Place a <strong>DOUBLE</strong> anywhere on the <strong>BOARD</strong>.');classicGuideTimer=setTimeout(()=>{classicGuideTimer=0;if(ux.mode==='classicOpening')hideCoach()},CLASSIC_COACH_MS)},700)
  }
  function showFirstBrief(){
    if(localStorage.getItem(FIRST_BRIEF_KEY)==='seen'||app.hidden)return false;
    if(PROFILE?.currentContext?.()==='fresh'){localStorage.setItem(FIRST_BRIEF_KEY,'seen');showFreshOpeningGuide();return true}
    highlight(board);showCoach('firstBrief','rules','FIRST RUN','BUILD A MACHINE','Start with a <strong>DOUBLE</strong>.<br>Match equal <strong>NUMBERS</strong>.<br>Reach <strong>TARGET</strong> before <strong>MOVES</strong> run out.','<button class="primary" data-ux-action="start-first">START</button><small>Hold any <strong>TILE</strong> to <strong>INSPECT</strong> it.</small>');return true
  }
  function classicGuideStep(){return Math.max(0,Number(localStorage.getItem(CLASSIC_GUIDE_KEY))||0)}
  function classicEventGuideState(){try{return JSON.parse(localStorage.getItem(CLASSIC_EVENT_GUIDE_KEY)||'{}')||{}}catch(_){return{}}}
  function markClassicEventGuide(key){const state=classicEventGuideState();state[key]=true;localStorage.setItem(CLASSIC_EVENT_GUIDE_KEY,JSON.stringify(state))}
  function showClassicGuide(step,title,body){localStorage.setItem(CLASSIC_GUIDE_KEY,String(step+1));showCoach('classicGuide',step,`CLASSIC · ${step+1}/3`,title,body);classicGuideTimer=setTimeout(()=>{classicGuideTimer=0;if(ux.mode==='classicGuide')hideCoach()},CLASSIC_COACH_MS)}
  function showClassicEventGuide(key,title,body){markClassicEventGuide(key);showCoach('classicGuide',`event:${key}`,'CLASSIC · DISCOVERY',title,body);classicGuideTimer=setTimeout(()=>{classicGuideTimer=0;if(ux.mode==='classicGuide')hideCoach()},CLASSIC_COACH_MS)}
  function classicSignalFacts(s){
    let zero=false,split=false;const circuit=Object.keys(s.circuitRanks||{}).length>0||!!s.pendingCircuit;
    for(const event of s.events||[]){if(Number(event?.rebounds)>0)zero=true;if(Number(event?.signal?.splits)>0||event?.reason==='split-complete')split=true;const trace=event?.signal?.trace||event?.signalShadow?.trace||event?.trace||[];if(trace.some(item=>item?.type==='rebound'))zero=true;if(trace.some(item=>item?.type==='signal-fork'))split=true;if(zero&&split)break}
    return{zero,split,circuit}
  }
  function syncClassicGuide(flow,game){
    const fresh=PROFILE?.currentContext?.()==='fresh',s=game?.state?.(),eligible=fresh&&flow.screen==='game'&&s&&(s.gameMode||'classic')==='classic'&&!s.endlessMode&&!app.hidden;
    if(!eligible){if(ux.mode==='classicGuide'||ux.mode==='classicOpening')hideCoach();return}
    const pieces=s.pieces?.length||0,wins=s.wins?.length||0;
    if(pieces>=1){localStorage.setItem(FRESH_OPENING_KEY,'done');if(ux.mode==='classicOpening')hideCoach()}
    if(localStorage.getItem(FIRST_BRIEF_KEY)!=='seen'||overlay.classList.contains('show')||s.running||ux.commerce||!['idle','classicGuide','classicOpening'].includes(ux.mode))return;
    if(ux.mode==='classicGuide'||ux.mode==='classicOpening')return;
    const step=classicGuideStep();
    if(step===0&&pieces>=1){showClassicGuide(0,'TARGET','Reach <strong>TARGET</strong> before <strong>MOVES</strong> run out.');return}
    if(step===1&&pieces>=1){showClassicGuide(1,'INSPECT','Hold any <strong>TILE</strong> to open its <strong>INSPECTOR</strong>.');return}
    if(step===2&&pieces>=2){showClassicGuide(2,'SIGNAL','The signal enters through the half that touches and leaves through the other.<br><strong>EVEN</strong> adds · <strong>ODD</strong> multiplies.');return}
    if(step<3)return;
    const seen=classicEventGuideState(),facts=classicSignalFacts(s);
    if(facts.zero&&!seen.zero){showClassicEventGuide('zero','ZERO','A <strong>ZERO</strong> rebounds the <strong>SIGNAL</strong> back through the machine.');return}
    if(facts.split&&!seen.split){showClassicEventGuide('split','T-SPLIT','A <strong>T-SPLIT</strong> sends the <strong>SIGNAL</strong> down two routes.<br>Both outputs are added together.');return}
    if(facts.circuit&&!seen.circuit){showClassicEventGuide('circuit','CIRCUIT','You closed a loop. A <strong>CIRCUIT</strong> rewards the signal for passing through it.');return}
    if(wins>=1&&!seen.machine)showClassicEventGuide('machine','MACHINE STAYS','Your <strong>MACHINE</strong> stays between rounds.<br>Keep building it.')
  }
  function showRunBriefing({forceModeIntro=false}={}){const config=modeOnboardingConfig();pendingForcedModeIntro=!!(forceModeIntro&&config);if(showFirstBrief())return true;const force=pendingForcedModeIntro;pendingForcedModeIntro=false;return config?showModeReveal(config.id,{force}):false}
  function acknowledgeFirstBrief(){localStorage.setItem(FIRST_BRIEF_KEY,'seen');const config=modeOnboardingConfig(),force=pendingForcedModeIntro;pendingForcedModeIntro=false;hideCoach();if(config&&(force||!modeIntroSeen(config.id)))setTimeout(()=>showModeReveal(config.id,{force}),0)}
  function showEndlessBrief(action,{entered=false}={}){pendingEndlessAction=action;overlay.classList.add('monoidUxSuppressed');highlight(board);const actions=entered?'<button class="primary" data-ux-action="enter-endless">CONTINUE</button>':'<button class="primary" data-ux-action="enter-endless">ENTER ENDLESS</button><button data-ux-action="back-endless">BACK</button>';showCoach('endlessBrief','endless','ENDLESS','THE MACHINE CONTINUES.','You beat MONOID. There is no finish line now.\n\nTargets grow ×5 every round.\nYour machine, tiles, modifiers and balance carry on.\n\nWhen the set runs dry, stronger POWER tiles enter.',actions)}
  function enterEndless(){const action=pendingEndlessAction;pendingEndlessAction=null;root.__monoidEndlessBriefPending=false;overlay.classList.remove('monoidUxSuppressed');hideCoach();if(action)action();requestAnimationFrame(()=>root.MonoidLatePolish?.sync?.())}
  function backEndless(){pendingEndlessAction=null;pendingEndlessBriefAfterTransition=false;root.__monoidEndlessBriefPending=false;overlay.classList.remove('monoidUxSuppressed');hideCoach();requestAnimationFrame(()=>root.MonoidLatePolish?.sync?.())}

  const replayOriginal=replay?.onclick;
  function startSystemsTutorial(e){if(typeof replayOriginal!=='function')return;tutorialController.setNextKind('systems');replayOriginal.call(replay,e);requestAnimationFrame(scheduleSync)}
  function startModifiersTutorial(e){if(typeof replayOriginal!=='function')return;tutorialController.setNextKind('modifiers');replayOriginal.call(replay,e);requestAnimationFrame(scheduleSync)}
  coach.addEventListener('click',e=>{
    const action=e.target.closest('[data-ux-action]')?.dataset.uxAction;
    if(action==='leave'){e.stopPropagation();leaveTutorial?.click();return}
    if(action==='start-first'){acknowledgeFirstBrief();return}
    if(action==='start-mode'){const config=modeOnboardingConfig();if(!config){hideCoach();return}markModeIntro(config.id);markModeOnboarding(config.id,'reveal');if(!showModeOrient(config.id))hideCoach();return}
    if(action==='enter-endless'){enterEndless();return}
    if(action==='back-endless'){backEndless();return}
    if(action==='systems-next'){ux.systemsPhase='power';renderTutorialCoach();return}
    if(action==='basics-next-mechanics'){ux.basicsClosing=false;leaveTutorial?.click();setTimeout(()=>systems?.click(),60);return}
    if(action==='basics-done'){ux.basicsClosing=false;leaveTutorial?.click();return}
    if(action==='systems-next-modifiers'){leaveTutorial?.click();setTimeout(()=>modifiers?.click(),60);return}
    if(action==='systems-finish'){leaveTutorial?.click();return}
    if(action==='systems-retry'){startSystemsTutorial(e);return}
    if(action==='modifiers-next'){const order=['market-corner','zero-port','long-run','complete'],next=order[order.indexOf(ux.modifiersPhase)+1];if(next){ux.modifiersPhase=next;if(next!=='complete')tutorialController.prepareModifiersPhase(currentGame(),next);root.dispatchEvent(new CustomEvent('monoid:tutorial-render'));renderTutorialCoach()}return}
    if(action==='modifiers-reopen-market'){const game=currentGame(),s=game?.state?.();if(s&&!s.cornerTileId&&!s.pendingModPlacement){s.cleared=true;s.nextShopType='market';s.intermissionResolved=false;game.openIntermission?.();if(s.shopOpen&&s.shopType==='market')s.shopOffers=['corner','mint','overload'];root.dispatchEvent(new CustomEvent('monoid:tutorial-render'))}return}
    if(action==='modifiers-finish'){leaveTutorial?.click();return}
    if(action==='modifiers-retry'){startModifiersTutorial(e);return}
    if(ux.mode==='tour')advanceTour()
  });

  function wrapTutorialTrigger(button){if(!button||button.__monoidUxWrapped)return;const original=button.onclick;if(typeof original!=='function')return;button.__monoidUxWrapped=true;button.onclick=function(e){tutorialController.setNextKind('basics');const value=original.call(this,e);requestAnimationFrame(scheduleSync);return value}}
  function scheduleNewRunBriefing(previousGame,previousRunId,{skipWhenSaved=false,forceModeIntro=false,hadSaved=false}={}){let attempts=0;const probe=()=>{const game=currentGame(),runId=game?.state?.().runId||null,started=gameFlow().screen==='game'&&game&&(game!==previousGame||runId!==previousRunId);if(started){if(!(skipWhenSaved&&hadSaved))showRunBriefing({forceModeIntro});return}attempts++;if(attempts<30)requestAnimationFrame(probe)};requestAnimationFrame(probe)}
  function wrapNewRunTrigger(button,{skipWhenSaved=false,forceModeIntro=false}={}){if(!button||button.__monoidBriefWrapped)return;const original=button.onclick;if(typeof original!=='function')return;button.__monoidBriefWrapped=true;button.onclick=function(e){const hadSaved=!!localStorage.getItem(ACTIVE_RUN_KEY),previousGame=currentGame(),previousRunId=previousGame?.state?.().runId||null,value=original.call(this,e);scheduleNewRunBriefing(previousGame,previousRunId,{skipWhenSaved,forceModeIntro,hadSaved});return value}}
  wrapTutorialTrigger(learn);wrapTutorialTrigger(replay);if(systems)systems.onclick=startSystemsTutorial;if(modifiers)modifiers.onclick=startModifiersTutorial;wrapNewRunTrigger(startRun,{forceModeIntro:true});wrapNewRunTrigger(modeClassic,{skipWhenSaved:true});

  app.addEventListener('pointerdown',e=>{
    if(ux.mode==='firstBrief'&&!coach.contains(e.target)){acknowledgeFirstBrief();return}
    if(ux.mode==='tour'&&handRail.contains(e.target)){finishTour();return}
    if(ux.tutorialKind==='systems'&&(ux.systemsPhase==='circuit'||ux.systemsPhase==='mod')&&handRail.contains(e.target)){e.preventDefault();e.stopImmediatePropagation()}
  },true);

  root.addEventListener('monoid:tutorial-closing',()=>{if(ux.tutorialKind!=='basics')return;overlay.classList.remove('show');ux.basicsClosing=true;showCoach('tutorial','basics-closing','BASICS · DONE','YOU KNOW THE SIGNAL','You learned: in one side, out the other; even adds, odd multiplies; Zero rebounds; a Double splits.\nNext: GAME MECHANICS — Circuits, machine modifiers and POWER.','<button class="primary" data-ux-action="basics-next-mechanics">NEXT · GAME MECHANICS</button><button data-ux-action="basics-done">DONE</button>')});
  root.addEventListener('monoid:endless-transition-started',()=>{if(localStorage.getItem('iterion.entryBypass.v1')==='true')return;pendingEndlessBriefAfterTransition=true;root.__monoidEndlessBriefPending=true;scheduleSync()});
  function maybeShowEndlessBriefAfterTransition(game){if(!pendingEndlessBriefAfterTransition||!game)return;const state=game.state(),snap=game.snapshot();if(!snap?.endless?.active||state.shopOpen||state.pendingModPlacement||state.pendingCircuit||overlay.classList.contains('show')||ux.commerce||ux.mode!=='idle')return;pendingEndlessBriefAfterTransition=false;showEndlessBrief(null,{entered:true})}

  function setText(el,text){if(el&&el.textContent.trim()!==text)el.textContent=text}
  function enhanceCommerceCopy(title){
    if(title==='TILE SHOP'){
      const intro=document.querySelector('.marketIntro'),introText='This is the real Tile Shop. Physical dominoes for this run. Market appears only between stages.';if(intro&&intro.textContent.trim()!==introText)intro.innerHTML='<strong>This is the real Tile Shop.</strong> Physical dominoes for this run. Market appears only between stages.'
    }
    if(title==='MARKET'&&!modal.classList.contains('compactCommerceModal')){const foot=document.querySelector('.shopFoot');if(foot){const endless=document.body.classList.contains('endlessPalette');setText(foot,endless?'Buy one mod, or leave it. Inflation and Endless Strain raise prices.':'Buy one mod, or leave it. Each purchase raises Inflation by 1.')}}
  }
  function syncCommerce(){const title=overlayTitle?.textContent.trim(),active=overlay.classList.contains('show')&&modal.classList.contains('commerceModal')&&(title==='TILE SHOP'||title==='MARKET');document.body.classList.remove('monoidCommerceActive');if(!active){ux.commerce=null;return}ux.commerce=title.toLowerCase();enhanceCommerceCopy(title);if(ux.mode==='tutorial')coach.hidden=true;if(title==='MARKET'&&ux.tutorialKind==='modifiers'&&ux.modifiersPhase==='market-corner'&&!modal.querySelector('.tutorialMarketPurpose')){const purpose=document.createElement('p');purpose.className='tutorialMarketPurpose';purpose.textContent='Mods are bought here, in the Market between stages. A Mod lives on one tile and changes what the signal does as it passes through. Buy CORNER.';modal.querySelector('#overlayBody')?.prepend(purpose)}}

  function syncSystemsPhase(game){if(ux.tutorialKind!=='systems'||!game)return;const s=game.state();if(ux.systemsPhase==='circuit'&&!s.pendingCircuit&&Object.keys(s.circuitRanks||{}).length)ux.systemsPhase='mod';if(ux.systemsPhase==='power'&&s.pieces.some(p=>p.tile?.id===SYSTEMS_POWER_ID))ux.systemsPhase='complete'}
  function syncExperience(){
    document.title=document.title.replace(/^NOMON\b/,'MONOID');if(wordmark&&wordmark.textContent.trim()==='NOMON')wordmark.textContent='MONOID';
    const flow=gameFlow(),game=currentGame();
    if(flow.screen==='tutorial'&&game&&game!==lastTutorialGame){lastTutorialGame=game;ux.tutorialKind=tutorialController.kindFor(game)||'basics';ux.systemsPhase=ux.tutorialKind==='systems'?'circuit':null;ux.modifiersPhase=ux.tutorialKind==='modifiers'?'market-corner':null;ux.reverseSeen=false;ux.rotationSeen=false;rotationStart=game.state().rootRR||0;tutorialController.ensurePatch();if(ux.tutorialKind==='basics'){tutorialController.prepareHand(game,'d2-2');startTour()}else if(ux.tutorialKind==='modifiers'){root.dispatchEvent(new CustomEvent('monoid:tutorial-render'));hideCoach('tutorial');renderModifiersCoach()}else{hideCoach('tutorial');renderSystemsCoach()}}
    else if(flow.screen!=='tutorial'&&lastTutorialGame){lastTutorialGame=null;tutorialController.restorePatch();ux.tutorialKind=null;ux.systemsPhase=null;ux.modifiersPhase=null;ux.rotationSeen=false}
    if(app.hidden&&ux.mode!=='idle'&&ux.mode!=='endlessBrief')hideCoach();
    tutorialController.ensurePatch();syncPendingDraw();syncTutorialHandVisuals();syncTutorialHandLocks();syncSystemsPhase(game);syncCommerce();maybeShowEndlessBriefAfterTransition(game);syncModeOnboarding(flow,game);
    if(flow.screen==='game'&&PROFILE?.currentContext?.()==='fresh'&&localStorage.getItem(FIRST_BRIEF_KEY)!=='seen'&&ux.mode==='idle'&&!game?.state?.().running)showFirstBrief();
    syncClassicGuide(flow,game);
    if(flow.screen==='tutorial'&&ux.mode!=='tour')renderTutorialCoach();else if(flow.screen!=='tutorial'&&ux.mode==='tutorial')hideCoach();if(!coach.hidden)syncCoachRect()
  }
  function scheduleSync(){if(syncQueued)return;syncQueued=true;requestAnimationFrame(()=>{syncQueued=false;syncExperience()})}
  new MutationObserver(scheduleSync).observe(document.body,{subtree:true,childList:true,attributes:true,characterData:true});
  window.addEventListener('resize',scheduleSync);window.addEventListener('orientationchange',scheduleSync);scheduleSync()
})(window);

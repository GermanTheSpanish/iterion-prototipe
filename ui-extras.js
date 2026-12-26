(function(root){
  'use strict';
  const doc=root.document;
  if(!doc||root.__monoidUiExtrasInstalled)return;
  root.__monoidUiExtrasInstalled=true;

  const BUILD_ID='20261016.5',MG=root.MonoidModGuidance;
  const $=id=>doc.getElementById(id);
  const titleCard=$('titleCard'),selection=$('gameSelection'),entryFlow=$('entryFlow'),firstRunChoice=$('firstRunChoice');
  const learn=$('learnMonoid'),replay=$('replayTutorial'),systems=$('systemsTutorial'),leaveTutorial=$('leaveTutorial');
  const overlay=$('overlay'),overlayTitle=$('overlayTitle'),overlayPrimary=$('overlayPrimary');
  const coach=$('monoidBoardCoach');
  const version=`v${root.IterionData?.VERSION||'dev'} · build ${BUILD_ID}`;
  root.__MONOID_BUILD=BUILD_ID;

  const style=doc.createElement('style');
  style.id='monoid-ui-extras';
  style.textContent=`
    #devBuildStamp{position:absolute;right:14px;bottom:max(8px,env(safe-area-inset-bottom));z-index:3;color:var(--muted);font:600 9px/1.2 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.04em;opacity:.62;pointer-events:none}
    .menuBuildStamp{margin:12px 0 0!important;color:var(--muted)!important;font:600 10px/1.3 ui-monospace,SFMono-Regular,Menlo,monospace!important;letter-spacing:.04em}
    #replayTutorial,#systemsTutorial{display:none!important}
    .titleCard h1{white-space:nowrap;transform:translate(-.6vw,-5.5dvh)}
    .titleCard h1 .titleLetter{display:inline-block;opacity:0;filter:blur(3px);animation:monoidLetterReveal .18s ease-out forwards}
    .titleCard h1 .titleLetter:nth-child(1){animation-delay:.26s}
    .titleCard h1 .titleLetter:nth-child(2){animation-delay:.13s}
    .titleCard h1 .titleLetter:nth-child(3){animation-delay:.52s}
    .titleCard h1 .titleLetter:nth-child(4){animation-delay:.65s}
    .titleCard h1 .titleLetter:nth-child(5){animation-delay:.39s}
    .titleCard h1 .titleLetter:nth-child(6){animation-delay:0s}
    @keyframes monoidLetterReveal{to{opacity:1;filter:blur(0)}}
    .tutorialHub .tutorialHubIntro{margin:10px 0 12px;color:var(--muted);font-size:13px;line-height:1.45}
    .tutorialHub .tutorialChoice{display:block;width:100%;padding:13px 0;border:0;border-top:1px solid var(--line);background:none;color:inherit;text-align:left}
    .tutorialHub .tutorialChoice strong{display:block;font-size:15px;letter-spacing:.05em}
    .tutorialHub .tutorialChoice small{display:block;margin-top:4px;color:var(--muted);font-size:12px;line-height:1.35}
    #modifierTutorialDialog{position:fixed;inset:0;width:100vw;max-width:none;height:100dvh;max-height:none;margin:0;padding:calc(24px + env(safe-area-inset-top)) max(20px,calc((100vw - 390px)/2)) calc(18px + env(safe-area-inset-bottom));border:0;border-radius:0;background:var(--bg);color:var(--ink);overflow:hidden}
    #modifierTutorialDialog[open]{display:grid;grid-template-rows:auto auto minmax(220px,1fr) auto auto auto;align-content:stretch}
    #modifierTutorialDialog::backdrop{background:var(--bg)}
    .modifierTutorKicker{display:block;color:var(--muted);font-size:12px;font-weight:800;letter-spacing:.14em;text-transform:uppercase}
    .modifierTutorTitle{margin:8px 0 0;font-size:clamp(31px,8.8vw,38px);font-weight:760;line-height:1;letter-spacing:.03em}
    .modifierTutorVisual{display:flex;align-items:center;justify-content:center;min-height:0;margin:17px 0;padding:10px 0;border-top:1px solid var(--line);border-bottom:1px solid var(--line);overflow:hidden}
    .modifierTutorScene{display:grid;place-items:center;width:100%;min-height:220px}
    .modifierTutorSceneInner{display:grid;place-items:center;gap:12px;width:100%}
    .modifierTutorSceneState{display:flex;align-items:center;justify-content:center;gap:12px;min-height:20px;color:var(--muted);font-size:11px;font-weight:800;letter-spacing:.12em;text-transform:uppercase}
    .modifierTutorSceneState strong{color:var(--ink);font-weight:900}
    .modifierTutorTile{display:grid;place-items:center;width:64px;height:112px;position:relative;overflow:visible}
    .modifierTutorTile .domino{transform:scale(1.55);transform-origin:center}
    .modifierTutorTile .tileModMark{font-size:15px!important;font-weight:950!important;color:rgba(21,21,21,.86)!important}
    .modifierTutorTerminal{display:grid;grid-template-columns:64px 64px;align-items:center;justify-content:center}
    .modifierTutorTerminal .focus{animation:modifierInstalledPulse 1.7s ease-out both}
    .modifierTutorCorner{display:grid;grid-template-columns:64px 64px;grid-template-rows:112px 112px;align-items:center;justify-content:center}
    .modifierTutorCorner .north{grid-column:1;grid-row:1;animation:modifierBuildNeighbour 1.7s ease-out .18s both}.modifierTutorCorner .focus{grid-column:1;grid-row:2}.modifierTutorCorner .east{grid-column:2;grid-row:2;animation:modifierBuildNeighbour 1.7s ease-out .48s both}
    .modifierTutorCornerState strong{animation:modifierRewardReveal 1.7s ease-out .78s both}
    .modifierTutorPort{display:flex;align-items:center;justify-content:center;gap:30px}
    .modifierTutorPortArrow{font-size:36px;font-weight:500;line-height:1;animation:modifierPortTravel 1.25s ease-in-out infinite}
    .modifierTutorChain{display:flex;align-items:center;justify-content:center;gap:3px}
    .modifierTutorChain .modifierTutorTile{width:66px;height:68px;animation:modifierRoutePulse 1.65s ease-in-out infinite}
    .modifierTutorChain .modifierTutorTile:nth-child(2){animation-delay:.18s}.modifierTutorChain .modifierTutorTile:nth-child(3){animation-delay:.36s}.modifierTutorChain .modifierTutorTile:nth-child(4){animation-delay:.54s}
    .modifierTutorChain .modifierTutorTile .domino{transform:rotate(90deg) scale(.94);transform-origin:center}
    .modifierTutorChainMore{margin-left:4px;font-size:20px;font-weight:800;letter-spacing:.08em}
    @keyframes modifierInstalledPulse{0%{opacity:.42;transform:scale(.96)}45%,100%{opacity:1;transform:scale(1)}}
    @keyframes modifierBuildNeighbour{0%,18%{opacity:.16;transform:scale(.92)}52%,100%{opacity:1;transform:scale(1)}}
    @keyframes modifierRewardReveal{0%,42%{opacity:0}72%,100%{opacity:1}}
    @keyframes modifierPortTravel{0%,100%{opacity:.28;transform:translateX(-7px)}50%{opacity:1;transform:translateX(7px)}}
    @keyframes modifierRoutePulse{0%,100%{opacity:.42;transform:translateY(0)}45%{opacity:1;transform:translateY(-3px)}}
    .modifierTutorBody{margin:0;color:var(--ink);font-size:20px;line-height:1.36}
    .modifierTutorNote{margin:11px 0 0;color:var(--muted);font-size:15px;line-height:1.4}
    .modifierTutorActions{display:grid;grid-template-columns:auto 1fr;gap:8px;margin-top:16px;padding-top:10px;border-top:1px solid var(--line)}
    .modifierTutorActions button{appearance:none;min-height:48px;padding:9px 14px;border:0;border-radius:3px;background:transparent;color:inherit;font:750 13px/1 inherit;letter-spacing:.04em}
    .modifierTutorActions .modifierBack{padding-left:2px;padding-right:12px;color:var(--muted);text-align:left}
    .modifierTutorActions .modifierNext{background:var(--ink);color:var(--paper)}
    .modifierTutorActions button:focus{outline:none}
    .modifierTutorActions button:focus-visible{outline:1px solid var(--ink);outline-offset:2px}
    .boardCoachLayer.tour .boardCoachActions{grid-template-columns:1fr auto!important;align-items:center!important}
    .boardCoachLayer.tour .boardCoachActions span{order:1!important;color:var(--ink)!important;font-size:12px!important;font-weight:850!important;letter-spacing:.09em!important;text-align:left!important}
    .boardCoachLayer.tour .boardCoachActions button[data-ux-action="leave"]{order:2!important;min-height:36px!important;padding:5px 7px!important;border:0!important;color:var(--muted)!important;font-size:9px!important;font-weight:650!important;opacity:.48}
    .tutorialPanel button{border-color:transparent!important;background:transparent!important;color:var(--muted)!important;font-size:9px!important;font-weight:650!important;opacity:.48!important}
    #nextModifiersFromBasics,#nextModifiersTutorial{letter-spacing:.04em}
    @media(max-height:700px){
      .titleCard h1{transform:translate(-.6vw,-4.5dvh)}
      #modifierTutorialDialog{padding-top:calc(16px + env(safe-area-inset-top));padding-bottom:calc(12px + env(safe-area-inset-bottom))}
      #modifierTutorialDialog[open]{grid-template-rows:auto auto minmax(168px,1fr) auto auto auto}
      .modifierTutorTitle{font-size:29px}.modifierTutorVisual{margin:10px 0;padding:4px 0}.modifierTutorScene{min-height:168px}.modifierTutorSceneInner{gap:7px}.modifierTutorSceneState{font-size:9px}.modifierTutorTile{width:54px;height:92px}.modifierTutorTile .domino{transform:scale(1.28)}.modifierTutorTerminal{grid-template-columns:54px 54px}.modifierTutorCorner{grid-template-columns:54px 54px;grid-template-rows:92px 92px}.modifierTutorPort{gap:22px}.modifierTutorChain .modifierTutorTile{width:57px;height:58px}.modifierTutorChain .modifierTutorTile .domino{transform:rotate(90deg) scale(.82)}.modifierTutorBody{font-size:16px}.modifierTutorNote{font-size:13px}.modifierTutorActions{margin-top:10px}.modifierTutorActions button{min-height:44px}
    }
    .modifierTutorScene{position:relative}
    .modifierSignal{position:absolute;width:16px;height:16px;border-radius:50%;background:var(--ink);box-shadow:0 0 0 5px color-mix(in srgb,var(--ink) 18%,transparent);z-index:3;pointer-events:none}
    .modifierValue{position:absolute;z-index:4;padding:3px 8px;border:1.5px solid var(--ink);border-radius:999px;background:var(--paper);color:var(--ink);font:900 15px/1.2 ui-monospace,Menlo,monospace}
    .modifierCornerSignal{animation:modifierCornerSignal 2.6s ease-in-out infinite}
    .modifierCornerValue{animation:modifierCornerValue 2.6s ease-in-out infinite}
    @keyframes modifierCornerSignal{0%{left:24%;top:12%;opacity:0}12%{opacity:1}38%{left:24%;top:52%}55%{left:38%;top:62%}82%{left:66%;top:62%;opacity:1}100%{left:74%;top:62%;opacity:0}}
    @keyframes modifierCornerValue{0%,34%{left:12%;top:34%;opacity:0}42%{opacity:1}58%{left:34%;top:70%}82%,100%{left:62%;top:70%;opacity:1}}
    .modifierPortSignal{animation:modifierPortSignal 2.6s ease-in-out infinite}
    .modifierPortValue{animation:modifierPortValue 2.6s ease-in-out infinite}
    @keyframes modifierPortSignal{0%{left:8%;top:44%;opacity:0}14%{opacity:1}34%{left:29%;top:44%;opacity:1}42%{left:29%;top:44%;opacity:0;transform:scale(.3)}54%{left:66%;top:44%;opacity:0;transform:scale(.3)}62%{left:66%;top:44%;opacity:1;transform:scale(1)}86%{left:88%;top:44%;opacity:1}100%{left:94%;top:44%;opacity:0}}
    @keyframes modifierPortValue{0%,30%{left:16%;top:22%;opacity:0}38%,50%{left:20%;top:22%;opacity:1}58%{left:58%;top:22%;opacity:1}86%,100%{left:76%;top:22%;opacity:1}}
    .modifierChainSignal{animation:modifierChainSignal 2.8s ease-in-out infinite}
    .modifierStarPay{position:absolute;top:18%;color:var(--ink);font:900 15px/1 ui-monospace,Menlo,monospace;animation:modifierStarPay 2.8s ease-in-out infinite}
    @keyframes modifierChainSignal{0%{left:4%;top:46%;opacity:0}10%{opacity:1}88%{left:88%;top:46%;opacity:1}100%{left:95%;top:46%;opacity:0}}
    @keyframes modifierStarPay{0%,30%{opacity:0;transform:translateY(6px)}45%,85%{opacity:1;transform:translateY(0)}100%{opacity:0}}
    .modifierTutorBody{min-height:54px}.modifierTutorNote{min-height:42px}
    #modifierTutorialDialog.stepIn .modifierTutorTitle,#modifierTutorialDialog.stepIn .modifierTutorVisual,#modifierTutorialDialog.stepIn .modifierTutorBody,#modifierTutorialDialog.stepIn .modifierTutorNote{animation:modifierStepIn .22s ease-out both}
    @keyframes modifierStepIn{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:none}}
    @media(prefers-reduced-motion:reduce){.modifierSignal,.modifierValue,.modifierStarPay{animation:none!important;opacity:1!important}.titleCard h1 .titleLetter,.modifierTutorTerminal .focus,.modifierTutorCorner .north,.modifierTutorCorner .east,.modifierTutorCornerState strong,.modifierTutorPortArrow,.modifierTutorChain .modifierTutorTile{opacity:1;transform:none;animation:none}}
  `;
  doc.head.appendChild(style);

  function installBuildStamp(){
    if(entryFlow&&!$('devBuildStamp')){const stamp=doc.createElement('div');stamp.id='devBuildStamp';stamp.textContent=version;entryFlow.appendChild(stamp)}
    const menu=$('gameMenu');if(menu&&!menu.querySelector('.menuBuildStamp')){const p=doc.createElement('p');p.className='menuBuildStamp';p.textContent=version;menu.appendChild(p)}
    if(menu&&!menu.querySelector('#menuGroupExplore')){
      menu.dataset.openSection='';
      const sections=[['menuGroupExplore','Explore','explore'],['menuGroupSystem','System','system']];
      const buttons=sections.map(([id,label,section])=>{
        const button=doc.createElement('button');button.id=id;button.type='button';button.className='menuDisclosure';button.textContent=label;button.setAttribute('aria-expanded','false');
        button.addEventListener('click',()=>{
          const opened=menu.dataset.openSection===section?'':section;
          menu.dataset.openSection=opened;
          for(const toggle of menu.querySelectorAll('.menuDisclosure'))toggle.setAttribute('aria-expanded',String(toggle===button&&opened===section));
        });
        menu.appendChild(button);return button
      });
      menu.addEventListener('close',()=>{
        menu.dataset.openSection='';
        for(const button of buttons)button.setAttribute('aria-expanded','false');
      });
    }
  }

  function animateTitle(){
    const h1=titleCard?.querySelector('h1');if(!h1||h1.dataset.monoidAnimated)return;
    h1.dataset.monoidAnimated='true';h1.setAttribute('aria-label','MONOID');h1.innerHTML='MONOID'.split('').map(letter=>`<span class="titleLetter" aria-hidden="true">${letter}</span>`).join('');
    // Each letter sounds as it appears (delays match the CSS reveal
    // order D,O,I,M,N,O); soft modal tone, heavy hangar, never annoying.
    [5,1,4,0,2,3].forEach((index,order)=>setTimeout(()=>window.dispatchEvent(new CustomEvent('monoid:audio',{detail:{type:'ui',kind:'letter',index}})),order*130))
  }

  function tuneGameplayChrome(){const menu=$('menuButton');if(menu){menu.textContent='MONOID';menu.setAttribute('aria-label','Open game menu')}}

  let tutorialHub=null,modifierDialog=null,modifierStep=0;
  const modifierSteps=[
    {id:'corner',title:'CORNER COUNTS ×3',body:'Two neighbours at a right angle: this tile counts ×3. Signal in: 6. Signal out: 18.',note:'Break the corner and the Mod is lost.'},
    {id:'zero-port',title:'ZERO PORT TELEPORTS',body:'The signal reaches a Zero and reappears at the other Zero. No rebound, value unchanged: 8 in, 8 out.',note:'Some Mods change the route, not the number.'},
    {id:'long-run',title:'LONG CHAIN PAYS STARS',body:'Route the signal through 10+ unique tiles and every Star it activates pays.',note:'Some Mods belong to the whole machine, not one tile.'},
    {id:'market',title:'READ THE MARKET CARD',body:'Every card says what it does, shows the shape and tells you if your machine can use it now.',note:'20 Mods and 3 consumables. You never need to memorise them.'}
  ];
  const P={0:[],1:[[50,50]],2:[[28,28],[72,72]],3:[[28,28],[50,50],[72,72]],4:[[28,28],[72,28],[28,72],[72,72]],5:[[28,28],[72,28],[50,50],[28,72],[72,72]],6:[[28,23],[72,23],[28,50],[72,50],[28,77],[72,77]]};
  const pips=n=>(P[n]||[]).map(([x,y])=>`<i class="spip" style="left:${x}%;top:${y}%"></i>`).join('');
  function dominoMarkup(a,b,abbr='',cls=''){
    const mark=abbr?`<i class="tileModMark ${cls}" style="--mod-shift:0px" aria-hidden="true"><span>${abbr[0]}</span><span>${abbr[1]}</span></i>`:'';
    return`<div class="domino"><div class="half"><div class="spips">${pips(a)}</div></div><div class="half"><div class="spips">${pips(b)}</div></div>${mark}</div>`
  }
  function modifierTutorTile(a,b,abbr='',classes=''){return`<div class="modifierTutorTile ${classes}">${dominoMarkup(a,b,abbr)}</div>`}
  function modifierVisual(step){
    if(step.id==='corner')return`<div class="modifierTutorScene" aria-label="Corner: signal enters with 6, the tile counts times three, signal leaves with 18"><div class="modifierTutorSceneInner"><div class="modifierTutorCorner">${modifierTutorTile(2,2,'','north')}${modifierTutorTile(2,3,'CR','focus')}${modifierTutorTile(3,3,'','east')}</div><div class="modifierTutorSceneState modifierTutorCornerState"><span>6 IN</span><strong>COUNTS ×3</strong><span>18 OUT</span></div></div><span class="modifierSignal modifierCornerSignal"></span><span class="modifierValue modifierCornerValue">6 → 18</span></div>`;
    if(step.id==='zero-port')return`<div class="modifierTutorScene" aria-label="Zero Port: signal vanishes at one Zero tile and reappears at the other Zero, value unchanged"><div class="modifierTutorSceneInner"><div class="modifierTutorPort">${modifierTutorTile(0,2,'ZP','focus')}<span class="modifierTutorPortArrow" aria-hidden="true">⇢</span>${modifierTutorTile(0,5,'ZP','focus')}</div><div class="modifierTutorSceneState"><span>8 IN</span><strong>TELEPORT · NO REBOUND</strong><span>8 OUT</span></div></div><span class="modifierSignal modifierPortSignal"></span><span class="modifierValue modifierPortValue">8</span></div>`;
    if(step.id==='long-run')return`<div class="modifierTutorScene" aria-label="Long Chain: signal lights a long route and every Star pays"><div class="modifierTutorSceneInner"><div class="modifierTutorChain">${modifierTutorTile(1,2)}${modifierTutorTile(2,3)}${modifierTutorTile(3,4)}${modifierTutorTile(4,5)}<span class="modifierTutorChainMore">… 10+</span></div><div class="modifierTutorSceneState"><span>10+ UNIQUE TILES</span><strong>EVERY ★ PAYS</strong></div></div><span class="modifierSignal modifierChainSignal"></span><span class="modifierStarPay" style="left:22%">★ +1c</span><span class="modifierStarPay" style="left:52%;animation-delay:.5s">★ +1c</span><span class="modifierStarPay" style="left:78%;animation-delay:1s">★ +1c</span></div>`;
    return`<div class="modifierTutorScene" aria-label="Market card example"><div class="modifierTutorSceneInner"><div class="modifierTutorTerminal">${modifierTutorTile(2,3,'CR','focus')}${modifierTutorTile(0,2,'ZP','neighbour')}</div><div class="modifierTutorSceneState"><span>EFFECT</span><strong>SHAPE</strong><span>YOUR MACHINE</span></div></div></div>`
  }

  function ensureTutorialHub(){
    if(tutorialHub)return tutorialHub;
    tutorialHub=doc.createElement('dialog');tutorialHub.id='tutorialHub';tutorialHub.className='gameMenu tutorialHub';
    tutorialHub.innerHTML='<div class="menuHead"><h2>Tutorials</h2><button class="iconButton" aria-label="Close tutorials">×</button></div><p class="tutorialHubIntro">Learn the language, then discover the systems as you need them.</p><button class="tutorialChoice" data-tutorial="basics"><strong>BASICS · 2 MIN</strong><small>In one side, out the other. Placement, parity, Zero and T-Split.</small></button><button class="tutorialChoice" data-tutorial="modifiers"><strong>MODIFIERS · 2 MIN</strong><small>How Market Mods live on tiles: BUILD → REWARD.</small></button><button class="tutorialChoice" data-tutorial="systems"><strong>GAME MECHANICS · 3 MIN</strong><small>Circuits, machine modifiers and POWER.</small></button>';
    doc.body.appendChild(tutorialHub);
    tutorialHub.querySelector('.iconButton').addEventListener('click',()=>tutorialHub.close());
    tutorialHub.addEventListener('click',event=>{
      const choice=event.target.closest('[data-tutorial]')?.dataset.tutorial;if(!choice)return;
      tutorialHub.close();
      if(choice==='basics')replay?.click();
      else if(choice==='systems')systems?.click();
      else openModifierTutorial(0)
    });
    return tutorialHub
  }
  function openTutorialHub(){ensureTutorialHub();if(!tutorialHub.open)tutorialHub.showModal()}

  function renderModifierTutorial(){
    if(!modifierDialog)return;const step=modifierSteps[modifierStep];
    modifierDialog.querySelector('.modifierTutorKicker').textContent=`MODIFIERS · ${modifierStep+1}/${modifierSteps.length}`;
    modifierDialog.querySelector('.modifierTutorTitle').textContent=step.title;
    modifierDialog.querySelector('.modifierTutorVisual').innerHTML=modifierVisual(step);
    modifierDialog.querySelector('.modifierTutorBody').textContent=step.body;
    modifierDialog.querySelector('.modifierTutorNote').textContent=step.note;
    const back=modifierDialog.querySelector('.modifierBack'),next=modifierDialog.querySelector('.modifierNext');
    back.textContent=modifierStep?'BACK':'CLOSE';next.textContent=modifierStep===modifierSteps.length-1?'DONE':'NEXT';modifierDialog.classList.remove('stepIn');void modifierDialog.offsetWidth;modifierDialog.classList.add('stepIn');
  }
  function ensureModifierDialog(){
    if(modifierDialog)return modifierDialog;
    modifierDialog=doc.createElement('dialog');modifierDialog.id='modifierTutorialDialog';
    modifierDialog.innerHTML='<span class="modifierTutorKicker"></span><h2 class="modifierTutorTitle"></h2><div class="modifierTutorVisual"></div><p class="modifierTutorBody"></p><p class="modifierTutorNote"></p><div class="modifierTutorActions"><button class="modifierBack">BACK</button><button class="modifierNext">NEXT</button></div>';
    doc.body.appendChild(modifierDialog);
    modifierDialog.querySelector('.modifierBack').addEventListener('click',()=>{if(modifierStep===0){modifierDialog.close();return}modifierStep--;renderModifierTutorial()});
    modifierDialog.querySelector('.modifierNext').addEventListener('click',()=>{if(modifierStep===modifierSteps.length-1){modifierDialog.close();return}modifierStep++;renderModifierTutorial()});
    return modifierDialog
  }
  function openModifierTutorial(step=0){modifierStep=Math.max(0,Math.min(modifierSteps.length-1,step));ensureModifierDialog();renderModifierTutorial();if(!modifierDialog.open)modifierDialog.showModal()}

  function installTutorialHubButton(){
    if(!selection||!replay||!systems)return;
    replay.hidden=true;systems.hidden=true;
    let button=$('tutorialHubButton');if(!button){button=doc.createElement('button');button.id='tutorialHubButton';button.className='entrySecondary';button.textContent='TUTORIALS';selection.insertBefore(button,replay);button.addEventListener('click',openTutorialHub)}
    if(learn){learn.textContent='TUTORIALS';learn.onclick=event=>{event?.preventDefault?.();openTutorialHub()}}
    syncTutorialEntryButtons()
  }
  function syncTutorialEntryButtons(){const button=$('tutorialHubButton');if(!button)return;const hidden=!!firstRunChoice&&!firstRunChoice.hidden;if(button.hidden!==hidden)button.hidden=hidden}

  function waitForSelectionThen(action){
    leaveTutorial?.click();let tries=0;const tick=()=>{if(selection&&!selection.hidden){action();return}if(tries++<30)setTimeout(tick,40)};setTimeout(tick,0)
  }

  function syncTutorialContinuations(){
    syncTutorialEntryButtons();
    const ux=root.__monoidUx||{};
    const basicsDone=ux.tutorialKind==='basics'&&overlay?.classList.contains('show')&&overlayTitle?.textContent.trim()==='TILE SHOP'&&overlayPrimary?.textContent.trim()==='FINISH';
    let next=$('nextModifiersFromBasics');
    if(basicsDone&&!next){next=doc.createElement('button');next.id='nextModifiersFromBasics';next.className='secondary';next.textContent='NEXT · MODIFIERS';overlayPrimary.parentElement?.insertBefore(next,overlayPrimary.nextSibling);next.addEventListener('click',()=>waitForSelectionThen(()=>openModifierTutorial(0)))}
    if(!basicsDone&&next)next.remove();

    if(coach){const kicker=coach.querySelector('.boardCoachKicker');if(kicker?.textContent.startsWith('SYSTEMS ·'))kicker.textContent=kicker.textContent.replace(/^SYSTEMS/,'GAME MECHANICS')}
    const systemsDone=ux.tutorialKind==='systems'&&ux.systemsPhase==='complete'&&coach&&!coach.hidden;
    let nextMods=$('nextModifiersTutorial');
    if(systemsDone&&!nextMods){const actions=coach.querySelector('.boardCoachActions');if(actions){nextMods=doc.createElement('button');nextMods.id='nextModifiersTutorial';nextMods.className='primary';nextMods.textContent='NEXT · MODIFIERS';actions.prepend(nextMods);nextMods.addEventListener('click',event=>{event.stopPropagation();waitForSelectionThen(()=>openModifierTutorial(0))});const finish=actions.querySelector('[data-ux-action="systems-finish"]');finish?.classList.remove('primary')}}
    if(!systemsDone&&nextMods)nextMods.remove()
  }

  installBuildStamp();animateTitle();tuneGameplayChrome();installTutorialHubButton();
  ensureTutorialHub();ensureModifierDialog();
  new MutationObserver(syncTutorialContinuations).observe(doc.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class','hidden'],characterData:true});
  syncTutorialContinuations();
})(window);

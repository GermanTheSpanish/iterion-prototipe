(function(root){
  'use strict';
  const doc=root.document;
  if(!doc||root.__monoidUiExtrasInstalled)return;
  root.__monoidUiExtrasInstalled=true;

  const BUILD_ID='20261016.5',MG=root.MonoidModGuidance;
  const $=id=>doc.getElementById(id);
  const titleCard=$('titleCard'),selection=$('gameSelection'),entryFlow=$('entryFlow'),firstRunChoice=$('firstRunChoice');
  const learn=$('learnMonoid'),replay=$('replayTutorial'),systems=$('systemsTutorial'),modifiers=$('modifiersTutorial'),leaveTutorial=$('leaveTutorial');
  const overlay=$('overlay'),overlayTitle=$('overlayTitle'),overlayPrimary=$('overlayPrimary');
  const coach=$('monoidBoardCoach');
  const version=`v${root.IterionData?.VERSION||'dev'} · build ${BUILD_ID}`;
  root.__MONOID_BUILD=BUILD_ID;

  const style=doc.createElement('style');
  style.id='monoid-ui-extras';
  style.textContent=`
    #devBuildStamp{position:absolute;right:14px;bottom:max(8px,env(safe-area-inset-bottom));z-index:3;color:var(--muted);font:600 9px/1.2 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.04em;opacity:.62;pointer-events:none}
    .menuBuildStamp{margin:12px 0 0!important;color:var(--muted)!important;font:600 10px/1.3 ui-monospace,SFMono-Regular,Menlo,monospace!important;letter-spacing:.04em}
    #replayTutorial,#systemsTutorial,#modifiersTutorial{display:none!important}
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
    .boardCoachLayer.tour .boardCoachActions{grid-template-columns:1fr auto!important;align-items:center!important}
    .boardCoachLayer.tour .boardCoachActions span{order:1!important;color:var(--ink)!important;font-size:12px!important;font-weight:850!important;letter-spacing:.09em!important;text-align:left!important}
    .boardCoachLayer.tour .boardCoachActions button[data-ux-action="leave"]{order:2!important;min-height:36px!important;padding:5px 7px!important;border:0!important;color:var(--muted)!important;font-size:9px!important;font-weight:650!important;opacity:.48}
    .tutorialPanel button{border-color:transparent!important;background:transparent!important;color:var(--muted)!important;font-size:9px!important;font-weight:650!important;opacity:.48!important}
    #nextModifiersFromBasics,#nextModifiersTutorial{letter-spacing:.04em}
    @media(max-height:700px){.titleCard h1{transform:translate(-.6vw,-4.5dvh)}}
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

  let tutorialHub=null;
  function ensureTutorialHub(){
    if(tutorialHub)return tutorialHub;
    tutorialHub=doc.createElement('dialog');tutorialHub.id='tutorialHub';tutorialHub.className='gameMenu tutorialHub';
    tutorialHub.innerHTML='<div class="menuHead"><h2>Tutorials</h2><button class="iconButton" aria-label="Close tutorials">×</button></div><p class="tutorialHubIntro">Learn the language, then discover the systems as you need them.</p><button class="tutorialChoice" data-tutorial="basics"><strong>BASICS · 2 MIN</strong><small>In one side, out the other. Placement, parity, Zero and T-Split.</small></button><button class="tutorialChoice" data-tutorial="systems"><strong>GAME MECHANICS · 3 MIN</strong><small>Circuits, machine modifiers and POWER.</small></button><button class="tutorialChoice" data-tutorial="modifiers"><strong>MODIFIERS · 2 MIN</strong><small>Start in the Market: buy CORNER, apply it, watch the Score change.</small></button>';
    doc.body.appendChild(tutorialHub);
    tutorialHub.querySelector('.iconButton').addEventListener('click',()=>tutorialHub.close());
    tutorialHub.addEventListener('click',event=>{
      const choice=event.target.closest('[data-tutorial]')?.dataset.tutorial;if(!choice)return;
      tutorialHub.close();
      if(choice==='basics')replay?.click();
      else if(choice==='systems')systems?.click();
      else modifiers?.click()
    });
    return tutorialHub
  }
  function openTutorialHub(){ensureTutorialHub();if(!tutorialHub.open)tutorialHub.showModal()}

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
    let next=$('nextGameMechanicsFromBasics');
    if(basicsDone&&!next){next=doc.createElement('button');next.id='nextGameMechanicsFromBasics';next.className='primary';next.textContent='NEXT · GAME MECHANICS';overlayPrimary.classList.remove('primary');overlayPrimary.parentElement?.insertBefore(next,overlayPrimary);next.addEventListener('click',()=>waitForSelectionThen(()=>systems?.click()))}
    if(!basicsDone&&next)next.remove();

    if(coach){const kicker=coach.querySelector('.boardCoachKicker');if(kicker?.textContent.startsWith('SYSTEMS ·'))kicker.textContent=kicker.textContent.replace(/^SYSTEMS/,'GAME MECHANICS')}
    const systemsDone=ux.tutorialKind==='systems'&&ux.systemsPhase==='complete'&&coach&&!coach.hidden;
    let nextMods=$('nextModifiersTutorial');
    if(systemsDone&&!nextMods){const actions=coach.querySelector('.boardCoachActions');if(actions){nextMods=doc.createElement('button');nextMods.id='nextModifiersTutorial';nextMods.className='primary';nextMods.textContent='NEXT · MODIFIERS';actions.prepend(nextMods);nextMods.addEventListener('click',event=>{event.stopPropagation();waitForSelectionThen(()=>modifiers?.click())});const finish=actions.querySelector('[data-ux-action="systems-finish"]');finish?.classList.remove('primary')}}
    if(!systemsDone&&nextMods)nextMods.remove()
  }

  installBuildStamp();animateTitle();tuneGameplayChrome();installTutorialHubButton();
  ensureTutorialHub();
  new MutationObserver(syncTutorialContinuations).observe(doc.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class','hidden'],characterData:true});
  overlayPrimary?.addEventListener('click',event=>{const ux=root.__monoidUx||{};if(ux.tutorialKind==='basics'&&overlayTitle?.textContent.trim()==='TILE SHOP'&&overlayPrimary.textContent.trim()==='FINISH'){event.preventDefault();event.stopImmediatePropagation();root.dispatchEvent(new CustomEvent('monoid:tutorial-closing'))}},true);
  syncTutorialContinuations();
})(window);

(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  root.MonoidModeCarousel=api;
  if(root.document){
    const start=()=>api.mount(root);
    if(root.document.readyState==='loading')root.document.addEventListener('DOMContentLoaded',start,{once:true});
    else start();
  }
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  const ACTIVE_MODE_KEY='iterion.activeRunMode.v1';
  const SPACING=104;
  const MOMENTUM_MS=140;
  const MAX_FLING_STEPS=5;
  const MIN_FLING_VELOCITY=.4;
  const INSPECT_HOLD_MS=500;
  const INSPECT_MOVE_TOLERANCE=10;
  const MODES=Object.freeze([
    Object.freeze({id:'classic',name:'CLASSIC',description:'Classic → Endless → Infinite',available:true,kind:'classic'}),
    Object.freeze({id:'eyes',name:'THE EYES',description:'1|1 · Signal 6',available:true,kind:'eyes'}),
    Object.freeze({id:'frames',name:'THE FRAMES',description:'2|2 · Signal 4',available:true,kind:'frames'}),
    Object.freeze({id:'river',name:'THE RIVER',description:'3|3 · Signal 3',available:true,kind:'river'}),
    Object.freeze({id:'loom',name:'THE LOOM',description:'4|4 · Signal 2',available:true,kind:'loom'}),
    Object.freeze({id:'peaks',name:'THE PEAKS',description:'5|5 · Signal 2',available:true,kind:'peaks'}),
    Object.freeze({id:'islands',name:'THE ISLANDS',description:'6|6 · Build from Cores',available:true,kind:'islands'}),
    Object.freeze({id:'locked-7',name:'LOCKED',description:'Not available',available:false,kind:'locked'})
  ]);
  const clampIndex=index=>Math.max(0,Math.min(MODES.length-1,Number.isFinite(index)?Math.trunc(index):0));
  const wrapIndex=index=>{const n=Number.isFinite(index)?Math.trunc(index):0;return((n%MODES.length)+MODES.length)%MODES.length};
  const stepIndex=(index,delta)=>wrapIndex(wrapIndex(index)+Math.sign(delta||0));
  function cyclicOffset(index,selected){
    let offset=wrapIndex(index)-wrapIndex(selected),half=MODES.length/2;
    if(offset>half)offset-=MODES.length;
    if(offset<-half)offset+=MODES.length;
    return offset
  }
  function stripOffset(index,position){
    const raw=(Number(index)||0)-(Number(position)||0),n=MODES.length;
    return((raw+n/2)%n+n)%n-n/2
  }
  function flickTarget(position,velocityPxPerMs,startPosition){
    const pos=Number(position)||0,velocity=Number(velocityPxPerMs)||0,base=Math.round(pos);
    if(Math.abs(velocity)<MIN_FLING_VELOCITY){
      const start=Number.isFinite(startPosition)?startPosition:base,delta=pos-start;
      if(Math.abs(delta)<=.3)return Math.round(start);
      return Math.round(pos+.2*Math.sign(delta))
    }
    const projected=pos-velocity*MOMENTUM_MS/SPACING;
    return Math.max(base-MAX_FLING_STEPS,Math.min(base+MAX_FLING_STEPS,Math.round(projected)))
  }
  function velocityFromSamples(samples,now){
    if(!samples||samples.length<2)return 0;
    let window=samples.filter(sample=>sample.t>=now-120);
    if(window.length<2||window[window.length-1].t-window[0].t<40)window=samples;
    const first=window[0],last=window[window.length-1],dt=Math.max(40,last.t-first.t);
    return Math.max(-3,Math.min(3,(last.x-first.x)/dt))
  }
  function injectStyles(doc){
    if(doc.getElementById('monoidModeCarouselStyles'))return;
    const style=doc.createElement('style');style.id='monoidModeCarouselStyles';style.textContent=`
.modeCarouselFrame{position:relative;display:grid!important;grid-template-rows:116px auto auto;justify-items:center;gap:9px;width:min(340px,92vw);min-height:196px;padding:18px 0 16px!important;overflow:hidden;color:#151515;cursor:default}
.modeCarouselViewport{position:relative;width:100%;height:116px;overflow:hidden;touch-action:pan-y;cursor:grab;user-select:none;-webkit-user-select:none}
.modeCarouselViewport.isDragging{cursor:grabbing}
.modeSlide{appearance:none;position:absolute;left:50%;top:2px;width:72px;height:112px;margin:0;padding:0;border:0;background:transparent;color:#151515;display:grid;place-items:center;transform:translateX(-50%);translate:var(--mode-x,0px) 0;transform-origin:center;will-change:translate,opacity;touch-action:none}
.modeSlide.isSelected{z-index:3}.modeSlide.isNeighbor{z-index:2}.modeSlide.isRemote{z-index:1;pointer-events:none}.modeSlide.isLocked .modeTile{filter:grayscale(1);opacity:.45}.modeLockBadge{position:absolute;left:50%;bottom:6px;transform:translateX(-50%);z-index:4;padding:2px 6px;border:1px solid #151515;border-radius:3px;background:#f7f7f4;color:#151515;font-size:8px;font-weight:800;letter-spacing:.14em;white-space:nowrap}.modeLockBadge[hidden]{display:none}
.modeSlide:focus-visible{outline:1px solid #151515;outline-offset:2px}
.modeSlide .selectionDouble{margin:0;flex:none;box-shadow:none;transform-origin:center}
.modeSlide .modeTile{transform:scale(var(--tile-scale,1))}
.modeTileZero i:after{display:none}.modeTileEyes i:after{display:block!important}.modeTileFrames i:after,.modeTileRiver i:after,.modeTileLoom i:after,.modeTilePeaks i:after,.modeTileIslands i:after{display:none!important}.modeTileFrames i b,.modeTileRiver i b,.modeTileLoom i b,.modeTilePeaks i b,.modeTileIslands i b{position:absolute;width:7px;height:7px;border-radius:50%;background:#151515;transform:translate(-50%,-50%)}.modeTileFrames i b:first-child,.modeTileRiver i b:first-child{left:28%;top:28%}.modeTileFrames i b:last-child,.modeTileRiver i b:last-child{left:72%;top:72%}.modeTileRiver i b:nth-child(2){left:50%;top:50%}.modeTileLoom i b:nth-child(1),.modeTilePeaks i b:nth-child(1){left:28%;top:28%}.modeTileLoom i b:nth-child(2),.modeTilePeaks i b:nth-child(2){left:72%;top:28%}.modeTileLoom i b:nth-child(3),.modeTilePeaks i b:nth-child(3){left:28%;top:72%}.modeTileLoom i b:nth-child(4),.modeTilePeaks i b:nth-child(4){left:72%;top:72%}.modeTilePeaks i b:nth-child(5){left:50%;top:50%}.modeTileIslands i b:nth-child(1){left:28%;top:23%}.modeTileIslands i b:nth-child(2){left:72%;top:23%}.modeTileIslands i b:nth-child(3){left:28%;top:50%}.modeTileIslands i b:nth-child(4){left:72%;top:50%}.modeTileIslands i b:nth-child(5){left:28%;top:77%}.modeTileIslands i b:nth-child(6){left:72%;top:77%}
.modeTileInfinite,.modeTileLocked{position:relative;overflow:hidden}
.modeTileInfinite{background:#151515!important;border-color:#151515!important;color:#fff}
.modeTileInfinite::after,.modeTileLocked::after{content:"";position:absolute;left:0;right:0;top:50%;height:2px;transform:translateY(-50%);background:currentColor;opacity:.9}
.modeTileInfinite b{position:absolute;inset:0;z-index:2;display:grid;place-items:center;color:#fff;font-size:42px;font-weight:500;line-height:1}
.modeTileLocked{background:#b9b9b3!important;border-color:#8f8f8a!important;color:#8f8f8a}
.modeCarouselFrame>strong{font-size:15px;letter-spacing:.13em;line-height:1.1}
.modeCarouselFrame>small{min-height:16px;color:#61615b;line-height:1.2}
.modeCarouselFrame[data-mode-available="false"]>strong,.modeCarouselFrame[data-mode-available="false"]>small{color:#777771}

`;
    doc.head.appendChild(style)
  }
  function tileMarkup(mode){
    if(mode.kind==='classic')return '<span class="selectionDouble modeTile modeTileClassic modeTileZero" aria-hidden="true"><i></i><i></i></span>';
    if(mode.kind==='eyes')return '<span class="selectionDouble modeTile modeTileEyes" aria-hidden="true"><i></i><i></i></span>';
    if(mode.kind==='frames')return '<span class="selectionDouble modeTile modeTileFrames" aria-hidden="true"><i><b></b><b></b></i><i><b></b><b></b></i></span>';
    if(mode.kind==='river')return '<span class="selectionDouble modeTile modeTileRiver" aria-hidden="true"><i><b></b><b></b><b></b></i><i><b></b><b></b><b></b></i></span>';
    if(mode.kind==='loom')return '<span class="selectionDouble modeTile modeTileLoom" aria-hidden="true"><i><b></b><b></b><b></b><b></b></i><i><b></b><b></b><b></b><b></b></i></span>';
    if(mode.kind==='peaks')return '<span class="selectionDouble modeTile modeTilePeaks" aria-hidden="true"><i><b></b><b></b><b></b><b></b><b></b></i><i><b></b><b></b><b></b><b></b><b></b></i></span>';
    if(mode.kind==='islands')return '<span class="selectionDouble modeTile modeTileIslands" aria-hidden="true"><i><b></b><b></b><b></b><b></b><b></b><b></b></i><i><b></b><b></b><b></b><b></b><b></b><b></b></i></span>';
    if(mode.kind==='infinite')return '<span class="selectionDouble modeTile modeTileInfinite" aria-hidden="true"><b>∞</b></span>';
    return '<span class="selectionDouble modeTile modeTileLocked" aria-hidden="true"></span>'
  }
  function mount(root){
    const doc=root.document,oldClassic=doc.getElementById('modeClassic');
    if(!doc||!oldClassic||doc.getElementById('modeCarouselFrame'))return false;
    injectStyles(doc);
    const startRun=doc.getElementById('startRun'),continueRun=doc.getElementById('continueRun'),activeModeKey=root.MonoidProfile?.storageKey?.(ACTIVE_MODE_KEY)||ACTIVE_MODE_KEY,modeAvailable=mode=>!!mode?.available&&(!root.MonoidProfile||root.MonoidProfile.isModeUnlocked(mode.id));
    if(!startRun)return false;
    const originalStart=startRun.onclick,originalContinue=continueRun?.onclick||null;
    const frame=doc.createElement('div');frame.id='modeCarouselFrame';frame.className='modeCard modeCarouselFrame';frame.tabIndex=0;frame.setAttribute('role','group');frame.setAttribute('aria-label','Game mode selector');
    const viewport=doc.createElement('div');viewport.id='modeCarouselViewport';viewport.className='modeCarouselViewport';
    const slides=MODES.map((mode,index)=>{const button=doc.createElement('button');button.type='button';button.className='modeSlide';button.dataset.mode=mode.id;button.dataset.index=String(index);button.innerHTML=tileMarkup(mode)+'<span class="modeLockBadge" hidden>LOCKED</span>';viewport.appendChild(button);return button});
    slides[0].id='modeClassic';
    const name=doc.createElement('strong');name.id='modeName';
    const description=doc.createElement('small');description.id='modeDescription';
    frame.append(viewport,name,description);oldClassic.replaceWith(frame);
    const initialMode=root.__monoidSelectedMode||root.__monoidActiveMode||root.localStorage?.getItem(activeModeKey)||'classic';
    const requestedIndex=Math.max(0,MODES.findIndex(mode=>mode.id===initialMode));
    let selected=modeAvailable(MODES[requestedIndex])?requestedIndex:0,position=selected,drag=null,inspectHold=null,suppressClickUntil=0,animation=null;
    function render(){
      selected=wrapIndex(Math.round(position));
      const mode=MODES[selected],available=modeAvailable(mode);frame.dataset.mode=mode.id;frame.dataset.modeAvailable=String(available);name.textContent=available?mode.name:'LOCKED';description.textContent=available?mode.description:'Progress to unlock';startRun.disabled=!available;
      slides.forEach((slide,i)=>{const item=MODES[i],itemAvailable=modeAvailable(item),offset=stripOffset(i,position),abs=Math.abs(offset),x=offset*SPACING,scale=1-.16*Math.min(abs,2),opacity=abs<=1?1-.25*abs:Math.max(.16,.75-.3*(abs-1));slide.classList.toggle('isSelected',abs<.5);slide.classList.toggle('isNeighbor',abs>=.5&&abs<1.5);slide.classList.toggle('isRemote',abs>=1.5);slide.classList.toggle('isLocked',!itemAvailable);const badge=slide.querySelector('.modeLockBadge');if(badge)badge.hidden=itemAvailable;slide.setAttribute('aria-label',`${itemAvailable?item.name:'Locked game mode'}. ${abs<.5&&item.kind!=='locked'?'Tap to inspect.':'Tap to select.'}`);slide.setAttribute('aria-disabled',item.kind==='locked'?'true':'false');slide.setAttribute('aria-pressed',abs<.5?'true':'false');slide.tabIndex=abs<.5?0:-1;slide.inert=abs>=1.5;if(abs>=1.5)slide.setAttribute('aria-hidden','true');else slide.removeAttribute('aria-hidden');slide.style.opacity=String(opacity);slide.style.setProperty('--mode-x',`${x}px`);slide.style.setProperty('--tile-scale',String(scale))});
      root.__monoidSelectedMode=mode.id;if(root.__monoidModes)root.__monoidModes.selected=mode.id;
      if(render.lastMode!==mode.id){const first=render.lastMode===undefined;render.lastMode=mode.id;
       if(!first)root.dispatchEvent?.(new CustomEvent('monoid:audio',{detail:{type:'ui',kind:available?'mode':'mode-locked',index:selected,mode:mode.id}}))}
    }
    function cancelInspectHold(){
      if(inspectHold?.timer)root.clearTimeout(inspectHold.timer);
      inspectHold=null
    }
    function startInspectHold(event,index){
      cancelInspectHold();const mode=MODES[index];if(!mode||mode.kind==='locked'||(event.button!=null&&event.button!==0))return;
      const hold={id:event.pointerId,startX:event.clientX,startY:event.clientY,index,fired:false,timer:0};
      hold.timer=root.setTimeout(()=>{
        if(inspectHold!==hold)return;hold.fired=true;suppressClickUntil=Date.now()+600;
        if(drag?.id===hold.id){drag=null;viewport.classList.remove('isDragging');position=Math.round(position);render()}
        const inspect=root.__monoidInspectMode;
        if(typeof inspect==='function')inspect(mode.id);
        else root.dispatchEvent?.(new CustomEvent('monoid:inspect-mode',{detail:{modeId:mode.id}}))
      },Math.max(300,Number(root.IterionData?.LONG_PRESS_MS)||INSPECT_HOLD_MS));
      inspectHold=hold
    }
    function trackInspectHold(event){
      if(!inspectHold||inspectHold.id!==event.pointerId||inspectHold.fired)return;
      if(Math.hypot(event.clientX-inspectHold.startX,event.clientY-inspectHold.startY)>Math.max(4,Number(root.IterionData?.LONG_PRESS_MOVE_TOLERANCE_PX)||INSPECT_MOVE_TOLERANCE))cancelInspectHold()
    }
    function finishInspectHold(event){
      if(!inspectHold||inspectHold.id!==event.pointerId)return false;
      const fired=!!inspectHold.fired;cancelInspectHold();return fired
    }
    function stopSettling(commit=true){
      if(!animation)return;
      root.cancelAnimationFrame?.(animation.frame);
      if(commit)position=wrapIndex(animation.target);
      animation=null;viewport.classList.remove('isSettling');render()
    }
    function animateTo(target){
      stopSettling(true);
      const reduced=root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if(reduced||Math.abs(target-position)<.001){position=wrapIndex(target);render();return MODES[selected]}
      const from=position,distance=target-from,duration=Math.max(220,Math.min(780,220+150*Math.abs(distance))),started=root.performance?.now?.()??Date.now();
      viewport.classList.add('isSettling');
      const step=now=>{
        if(!animation)return;
        const t=Math.min(1,(now-started)/duration);
        const eased=Math.abs(distance)<=1.05?1+1.35*Math.pow(t-1,3)+.35*Math.pow(t-1,2):1-Math.pow(1-t,3);
        position=from+distance*eased;render();
        if(t<1)animation.frame=root.requestAnimationFrame(step);
        else{animation=null;viewport.classList.remove('isSettling');position=wrapIndex(target);render()}
      };
      animation={target,frame:root.requestAnimationFrame(step)};
      return MODES[wrapIndex(target)]
    }
    function select(index){
      stopSettling(false);position=clampIndex(index);render();return MODES[selected]
    }
    slides.forEach((slide,i)=>{slide.addEventListener('pointerdown',e=>startInspectHold(e,i));slide.addEventListener('click',e=>{e.preventDefault();if(Date.now()<suppressClickUntil)return;const offset=stripOffset(i,position);if(Math.abs(offset)<.5){const mode=MODES[i],inspect=root.__monoidInspectMode;if(mode?.kind!=='locked'&&typeof inspect==='function')inspect(mode.id);return}animateTo(Math.round(position+offset))})});
    viewport.addEventListener('pointerdown',e=>{if(e.button!=null&&e.button!==0)return;stopSettling(true);const now=root.performance?.now?.()??Date.now(),slide=e.target?.closest?.('.modeSlide'),tapIndex=slide?Number(slide.dataset.index):-1;drag={id:e.pointerId,startX:e.clientX,startPosition:position,lastX:e.clientX,samples:[{x:e.clientX,t:now}],tapIndex};viewport.classList.add('isDragging');viewport.setPointerCapture?.(e.pointerId)});
    viewport.addEventListener('pointermove',e=>{trackInspectHold(e);if(!drag||e.pointerId!==drag.id)return;const now=root.performance?.now?.()??Date.now();drag.lastX=e.clientX;drag.samples.push({x:e.clientX,t:now});if(drag.samples.length>24)drag.samples.shift();position=drag.startPosition-(e.clientX-drag.startX)/SPACING;render()});
    function finishDrag(e){
      const inspected=finishInspectHold(e);if(inspected){drag=null;viewport.classList.remove('isDragging');position=Math.round(position);render();return}
      if(!drag||e.pointerId!==drag.id)return;
      const now=root.performance?.now?.()??Date.now(),dx=drag.lastX-drag.startX,velocity=velocityFromSamples(drag.samples,now),startPosition=drag.startPosition,tapIndex=drag.tapIndex,tapOffset=tapIndex>=0?stripOffset(tapIndex,position):null,isTap=Math.abs(dx)<6;
      drag=null;viewport.classList.remove('isDragging');suppressClickUntil=Date.now()+600;
      if(isTap&&tapOffset!==null&&Math.abs(tapOffset)<.5){const mode=MODES[tapIndex],inspect=root.__monoidInspectMode;position=Math.round(position);render();if(mode?.kind!=='locked'&&typeof inspect==='function')inspect(mode.id);return}
      if(isTap&&tapOffset!==null){animateTo(Math.round(position+tapOffset));return}
      animateTo(flickTarget(position,velocity,startPosition))
    }
    viewport.addEventListener('pointerup',finishDrag);viewport.addEventListener('pointercancel',e=>{finishInspectHold(e);if(!drag||e.pointerId!==drag.id)return;drag=null;viewport.classList.remove('isDragging');animateTo(Math.round(position))});
    frame.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();animateTo(Math.round(position)+1)}else if(e.key==='ArrowLeft'){e.preventDefault();animateTo(Math.round(position)-1)}});
    startRun.onclick=function(event){stopSettling(true);const mode=MODES[selected];if(!modeAvailable(mode)){root.dispatchEvent?.(new CustomEvent('monoid:audio',{detail:{type:'ui',kind:'locked',index:selected}}));return false}root.dispatchEvent?.(new CustomEvent('monoid:audio',{detail:{type:'ui',kind:'confirm',index:selected}}));root.__monoidSelectedMode=mode.id;return originalStart?.call(this,event)}
    if(continueRun)continueRun.onclick=function(event){stopSettling(true);return originalContinue?.call(this,event)};
    root.__monoidModes={modes:MODES,selected:MODES[selected].id,get active(){return root.localStorage?.getItem(activeModeKey)||'classic'},isAvailable:id=>{const mode=MODES.find(item=>item.id===id);return!!mode&&modeAvailable(mode)},select};
    render();return true
  }
  return{ACTIVE_MODE_KEY,MODES,SPACING,MOMENTUM_MS,MAX_FLING_STEPS,MIN_FLING_VELOCITY,clampIndex,wrapIndex,stepIndex,cyclicOffset,stripOffset,flickTarget,velocityFromSamples,mount};
});

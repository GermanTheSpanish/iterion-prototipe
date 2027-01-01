/* Orientation preference: AUTO follows the phone, VERTICAL/HORIZONTAL lock
   the layout. Presentation only; never touches game state. The matching
   inline script in index.html sets the first frame before CSS paints.

   Touch-shell sync (.24): iOS Safari can leave the visual viewport offset
   or sized for the previous orientation after a rotation while the layout
   viewport (100dvh, position:fixed body) already uses the new one, so tap
   targets and the fixed drag tile drift away from the finger and stay
   drifted back in portrait. The shell therefore sizes itself from the
   Visual Viewport API (--monoid-vv-width/height), re-syncs on its
   resize/scroll events, resets any stuck document scroll, and re-checks
   shortly after orientationchange because safe-area/visual-viewport
   values settle late on device. */
(function(){
  'use strict';
  const KEY='monoid.orientation.v1',PREFS=new Set(['auto','vertical','horizontal']);
  function stored(){try{const value=localStorage.getItem(KEY);return PREFS.has(value)?value:'auto'}catch(_){return 'auto'}}
  let pref=stored(),layout=null,boardRotation=0;
  /* Clean rotation (.27): Safari composites its rotation snapshot over
     the live page, so for a few hundred ms both orientations paint on
     top of each other. On a physical turn we cover the stage with its
     own background colour before flipping the layout, freeze every
     transition (ui-theme.css [data-rotating]), and lift the cover once
     the viewport has been quiet briefly — one instant, clean swap.
     A preference toggle in pause only freezes transitions for a frame;
     no cover, nothing was rotating. */
  const cover=document.createElement('div');
  cover.className='monoidRotationCover';cover.setAttribute('aria-hidden','true');
  document.body?.appendChild(cover);
  let rotating=false,coverTimer=0,quietTimer=0,coverSince=0;
  function beginRotation(physical){
    if(!document.body?.contains(cover))document.body?.appendChild(cover);
    if(physical){cover.dataset.on='1';if(!rotating)coverSince=performance.now()}
    rotating=true;
    document.documentElement.dataset.rotating='1';
    clearTimeout(coverTimer);clearTimeout(quietTimer);
    /* Hard cap: never leave the stage covered, whatever events do. */
    coverTimer=setTimeout(endRotation,physical?900:120);
  }
  function rotationQuiet(){
    if(!rotating)return;
    clearTimeout(quietTimer);
    const held=performance.now()-coverSince;
    /* Hold through the OS rotation animation (~420ms), then require a
       short quiet window with no further resize/orientation events. */
    quietTimer=setTimeout(endRotation,Math.max(120,420-held));
  }
  function endRotation(){
    rotating=false;coverSince=0;
    clearTimeout(coverTimer);clearTimeout(quietTimer);
    delete cover.dataset.on;
    delete document.documentElement.dataset.rotating;
  }
  function physical(){return window.innerWidth>window.innerHeight?'landscape':'portrait'}
  function syncViewport(){
    const vv=window.visualViewport,root=document.documentElement;
    const width=vv?.width||window.innerWidth,height=vv?.height||window.innerHeight;
    if(width>0)root.style.setProperty('--monoid-vv-width',`${width}px`);
    if(height>0)root.style.setProperty('--monoid-vv-height',`${height}px`);
    root.style.setProperty('--monoid-vv-offset-left',`${vv?.offsetLeft||0}px`);
    root.style.setProperty('--monoid-vv-offset-top',`${vv?.offsetTop||0}px`);
    /* The game never scrolls; a non-zero scroll after rotation is the
       stuck visual-viewport state that offsets every tap. */
    if(window.scrollX||window.scrollY)window.scrollTo(0,0);
    return{width,height,offsetLeft:vv?.offsetLeft||0,offsetTop:vv?.offsetTop||0,scale:vv?.scale||1};
  }
  /* Landscape Score/Target share one narrow lane each (98px at 844x390):
     long values (1.49e28 / 1.43Sp) overflow at the base size and read
     glued together. Shrink both to the same fitted size — common
     baseline, never portrait, presentation only. Measuring from the
     un-fitted base each time lets the size grow back when values shorten. */
  function fitScoreValues(){
    const strip=document.querySelector('.scoreStrip');
    const values=['target','score'].map(id=>document.getElementById(id)).filter(Boolean);
    if(!strip||values.length<2)return null;
    strip.style.removeProperty('--monoid-landscape-score-font');
    if(document.documentElement.dataset.layout!=='landscape')return null;
    const base=parseFloat(getComputedStyle(values[0]).fontSize)||34;
    let scale=1;
    for(const el of values){
      if(el.clientWidth>0&&el.scrollWidth>el.clientWidth)scale=Math.min(scale,el.clientWidth/el.scrollWidth);
    }
    if(scale>=1)return base;
    const size=Math.max(12,Math.floor(base*scale*2)/2);
    strip.style.setProperty('--monoid-landscape-score-font',`${size}px`);
    return size;
  }
  function tableRotation(next){
    /* Table board (.26): the machine keeps its orientation in space.
       Rotating the phone clockwise (angle 90) counter-rotates the board
       content -90deg on screen; rotating it the other way (angle 270)
       counter-rotates +90deg. Forced landscape / desktop angle 0 uses
       the -90deg table. Portrait is untouched. */
    if(next!=='landscape')return 0;
    return window.screen?.orientation?.angle===270?90:-90;
  }
  function apply(notify,physicalTurn=false){
    const next=pref==='auto'?physical():(pref==='horizontal'?'landscape':'portrait');
    document.documentElement.dataset.orientationPref=pref;
    syncViewport();
    boardRotation=tableRotation(next);
    document.documentElement.dataset.boardRotation=String(boardRotation);
    document.documentElement.style.setProperty('--monoid-board-rotation',`${boardRotation}deg`);
    if(next===layout){fitScoreValues();if(rotating)rotationQuiet();return layout}
    /* Cover first, flip second, same task: no mixed frame can paint. */
    if(layout!==null)beginRotation(physicalTurn);
    layout=next;
    document.documentElement.dataset.layout=layout;
    document.querySelectorAll('[data-orientation]').forEach(button=>button.setAttribute('aria-pressed',button.dataset.orientation===pref?'true':'false'));
    fitScoreValues();
    if(notify)window.dispatchEvent(new Event('resize'));
    if(rotating)rotationQuiet();
    return layout;
  }
  function set(next){
    if(!PREFS.has(next))return false;
    pref=next;
    try{localStorage.setItem(KEY,pref)}catch(_){}
    apply(true);
    document.querySelectorAll('[data-orientation]').forEach(button=>button.setAttribute('aria-pressed',button.dataset.orientation===pref?'true':'false'));
    return true;
  }
  document.querySelectorAll('[data-orientation]').forEach(button=>button.addEventListener('click',()=>set(button.dataset.orientation)));
  window.addEventListener('resize',()=>{
    /* A resize that crosses the aspect in AUTO is the phone turning,
       even when orientationchange already fired with stale dimensions. */
    apply(false,pref==='auto'&&physical()!==layout);
  });
  window.screen?.orientation?.addEventListener?.('change',()=>{beginRotation(true);apply(true,true)});
  window.addEventListener('orientationchange',()=>{
    /* Cover at the first signal, before dimensions swap, so the OS
       snapshot never composites over a half-flipped layout. */
    beginRotation(true);
    apply(true,true);
    /* Safe-area insets and the visual viewport settle after the rotation
       animation on iOS; re-sync once they have, in both directions. */
    for(const delay of[60,300])setTimeout(()=>{syncViewport();apply(false,true)},delay);
  });
  window.visualViewport?.addEventListener('resize',()=>{syncViewport();fitScoreValues();if(rotating)rotationQuiet()});
  window.visualViewport?.addEventListener('scroll',syncViewport);
  /* Score/Target text changes during play without a resize. */
  const scoreObserver=new MutationObserver(()=>fitScoreValues());
  for(const id of['target','score']){
    const el=document.getElementById(id);
    if(el)scoreObserver.observe(el,{childList:true,characterData:true,subtree:true});
  }
  document.fonts?.ready?.then(()=>fitScoreValues());
  apply(false);
  window.__monoidOrientation={get:()=>pref,layout:()=>layout,boardRotation:()=>boardRotation,rotating:()=>rotating,set,syncViewport,fitScoreValues};
})();

// rotation polish .27

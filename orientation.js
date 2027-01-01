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
  function apply(notify){
    const next=pref==='auto'?physical():(pref==='horizontal'?'landscape':'portrait');
    document.documentElement.dataset.orientationPref=pref;
    syncViewport();
    boardRotation=tableRotation(next);
    document.documentElement.dataset.boardRotation=String(boardRotation);
    document.documentElement.style.setProperty('--monoid-board-rotation',`${boardRotation}deg`);
    if(next===layout){fitScoreValues();return layout}
    layout=next;
    document.documentElement.dataset.layout=layout;
    document.querySelectorAll('[data-orientation]').forEach(button=>button.setAttribute('aria-pressed',button.dataset.orientation===pref?'true':'false'));
    fitScoreValues();
    if(notify)window.dispatchEvent(new Event('resize'));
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
  window.addEventListener('resize',()=>apply(false));
  window.screen?.orientation?.addEventListener?.('change',()=>apply(true));
  window.addEventListener('orientationchange',()=>{
    apply(true);
    /* Safe-area insets and the visual viewport settle after the rotation
       animation on iOS; re-sync once they have, in both directions. */
    for(const delay of[60,300])setTimeout(()=>{syncViewport();apply(false)},delay);
  });
  window.visualViewport?.addEventListener('resize',()=>{syncViewport();fitScoreValues()});
  window.visualViewport?.addEventListener('scroll',syncViewport);
  /* Score/Target text changes during play without a resize. */
  const scoreObserver=new MutationObserver(()=>fitScoreValues());
  for(const id of['target','score']){
    const el=document.getElementById(id);
    if(el)scoreObserver.observe(el,{childList:true,characterData:true,subtree:true});
  }
  document.fonts?.ready?.then(()=>fitScoreValues());
  apply(false);
  window.__monoidOrientation={get:()=>pref,layout:()=>layout,boardRotation:()=>boardRotation,set,syncViewport,fitScoreValues};
})();

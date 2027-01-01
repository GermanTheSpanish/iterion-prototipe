/* Orientation preference: AUTO follows the phone, VERTICAL/HORIZONTAL lock
   the layout. Presentation only; never touches game state. The matching
   inline script in index.html sets the first frame before CSS paints.

   Fixed table (.28): the board lives in table coordinates that do not
   depend on which way the phone is turned. Its size comes from the short
   and long viewport sides (plus the portrait HUD reserve), its centre
   sits on the short axis and just under the portrait HUD on the long
   axis. Turning the phone only changes which screen axis is which: the
   board counter-rotates around the same physical centre, at the same
   physical size and place on the glass, in the same frame as the layout
   flip. There is no rotation cover and no blink to hide: Safari's
   rotation snapshot and the live board already agree, and only the HUD
   rearranges around the table. Transitions freeze briefly across the
   flip so nothing interpolates between the two HUD arrangements.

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
  let pref=stored(),layout=null,boardRotation=0,table=null;
  /* Freeze transitions across the flip, nothing more: no cover element,
     no held frame. The freeze lifts once the viewport is quiet briefly,
     with a hard cap so it can never stick. */
  let rotating=false,freezeTimer=0,freezeSince=0;
  function beginRotation(){
    rotating=true;
    if(!freezeSince)freezeSince=performance.now();
    document.documentElement.dataset.rotating='1';
    rotationQuiet();
  }
  function rotationQuiet(){
    if(!rotating)return;
    clearTimeout(freezeTimer);
    const held=performance.now()-freezeSince;
    freezeTimer=setTimeout(endRotation,Math.max(60,Math.min(180,600-held)));
  }
  function endRotation(){
    rotating=false;freezeSince=0;
    clearTimeout(freezeTimer);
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
  /* Safe-area insets in portrait terms, whichever way the phone is held:
     the portrait top inset is the landscape right inset after a clockwise
     turn and the left inset after a counter-clockwise one. Reading them
     this way keeps the table rectangle identical across the turn instead
     of resizing the board to each orientation's insets. */
  const safeProbe=document.createElement('div');
  safeProbe.setAttribute('aria-hidden','true');
  safeProbe.style.cssText='position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;'
    +'padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';
  function portraitSafeInsets(){
    if(!document.body?.contains(safeProbe))document.body?.appendChild(safeProbe);
    const style=getComputedStyle(safeProbe);
    const env={top:parseFloat(style.paddingTop)||0,right:parseFloat(style.paddingRight)||0,
      bottom:parseFloat(style.paddingBottom)||0,left:parseFloat(style.paddingLeft)||0};
    if(physical()==='portrait')return{top:env.top,bottom:env.bottom};
    return window.screen?.orientation?.angle===270
      ?{top:env.left,bottom:env.right}
      :{top:env.right,bottom:env.left};
  }
  function tableRotation(next){
    /* Rotating the phone clockwise (angle 90) counter-rotates the board
       content -90deg on screen; rotating it the other way (angle 270)
       counter-rotates +90deg. Forced landscape / desktop angle 0 uses
       the -90deg table. Portrait is untouched. */
    if(next!=='landscape')return 0;
    return window.screen?.orientation?.angle===270?90:-90;
  }
  /* The table rectangle. Portrait HUD reserve: header/score/meta above
     the board, hand/actions below it (compressed on short phones, the
     same breakpoints the portrait CSS uses). The board is as wide as
     the short side allows and as tall as the long side leaves between
     those HUD bands; in landscape the HUD lanes take whatever table
     space remains on each side (ui-landscape.css). */
  function computeTable(next,rotation){
    const short=Math.min(window.innerWidth,window.innerHeight);
    const long=Math.max(window.innerWidth,window.innerHeight);
    const compact=long<=700,safe=portraitSafeInsets();
    const hudTop=(compact?152:178)+safe.top;
    const reserve=hudTop+(compact?114:129)+safe.bottom;
    const width=Math.max(0,Math.min(short-18,(long-reserve)*.75));
    const height=width*4/3;
    const centerU=short/2,centerV=hudTop+height/2;
    const cx=next!=='landscape'?centerU:(rotation===90?centerV:long-centerV);
    const cy=next!=='landscape'?centerV:centerU;
    const visualWidth=next==='landscape'?height:width;
    const visualHeight=next==='landscape'?width:height;
    return{short,long,width,height,centerU,centerV,cx,cy,hudTop,
      left:cx-visualWidth/2,right:cx+visualWidth/2,
      top:cy-visualHeight/2,bottom:cy+visualHeight/2};
  }
  function syncTable(next,rotation){
    table=computeTable(next,rotation);
    const root=document.documentElement,px=value=>`${value.toFixed(2)}px`;
    root.style.setProperty('--monoid-table-w',px(table.width));
    root.style.setProperty('--monoid-table-h',px(table.height));
    root.style.setProperty('--monoid-board-cx',px(table.cx));
    root.style.setProperty('--monoid-board-cy',px(table.cy));
    root.style.setProperty('--monoid-board-left',px(table.left));
    root.style.setProperty('--monoid-board-right',px(table.right));
    root.style.setProperty('--monoid-board-top',px(table.top));
    root.style.setProperty('--monoid-board-bottom',px(table.bottom));
    return table;
  }
  /* Landscape Target/Score lanes are sized from the table edges, so a
     long value (1.49e28 / 1.43Sp) can overflow its lane. Shrink both to
     the same fitted size — common baseline, never portrait, presentation
     only. Measuring from the un-fitted base each time lets the size grow
     back when values shorten. */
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
  function apply(notify,physicalTurn=false){
    const next=pref==='auto'?physical():(pref==='horizontal'?'landscape':'portrait');
    const rotation=tableRotation(next);
    const flipped=layout!==null&&(next!==layout||rotation!==boardRotation);
    document.documentElement.dataset.orientationPref=pref;
    syncViewport();
    /* Table vars, rotation and layout flip in one task, before paint:
       the board compensates the browser's turn in the same frame. */
    if(flipped||physicalTurn)beginRotation();
    boardRotation=rotation;
    document.documentElement.dataset.boardRotation=String(boardRotation);
    document.documentElement.style.setProperty('--monoid-board-rotation',`${boardRotation}deg`);
    syncTable(next,rotation);
    if(next===layout){fitScoreValues();if(rotating)rotationQuiet();return layout}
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
  window.screen?.orientation?.addEventListener?.('change',()=>apply(true,true));
  window.addEventListener('orientationchange',()=>{
    apply(true,true);
    /* Safe-area insets and the visual viewport settle after the rotation
       animation on iOS; re-sync once they have, in both directions. The
       table rectangle is recomputed from portrait insets, so a late
       settle cannot move the board. */
    for(const delay of[60,300])setTimeout(()=>{syncViewport();apply(false)},delay);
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
  window.__monoidOrientation={get:()=>pref,layout:()=>layout,boardRotation:()=>boardRotation,
    rotating:()=>rotating,tableRect:()=>table?{...table}:null,set,syncViewport,fitScoreValues};
})();

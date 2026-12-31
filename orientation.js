/* Orientation preference: AUTO follows the phone, VERTICAL/HORIZONTAL lock
   the layout. Presentation only; never touches game state. The matching
   inline script in index.html sets the first frame before CSS paints. */
(function(){
  'use strict';
  const KEY='monoid.orientation.v1',PREFS=new Set(['auto','vertical','horizontal']);
  function stored(){try{const value=localStorage.getItem(KEY);return PREFS.has(value)?value:'auto'}catch(_){return 'auto'}}
  let pref=stored(),layout=null;
  function physical(){return window.innerWidth>window.innerHeight?'landscape':'portrait'}
  function apply(notify){
    const next=pref==='auto'?physical():(pref==='horizontal'?'landscape':'portrait');
    document.documentElement.dataset.orientationPref=pref;
    if(next===layout)return layout;
    layout=next;
    document.documentElement.dataset.layout=layout;
    document.querySelectorAll('[data-orientation]').forEach(button=>button.setAttribute('aria-pressed',button.dataset.orientation===pref?'true':'false'));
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
  window.addEventListener('orientationchange',()=>apply(true));
  apply(false);
  window.__monoidOrientation={get:()=>pref,layout:()=>layout,set};
})();

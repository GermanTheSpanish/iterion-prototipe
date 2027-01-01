(function(root,factory){
  const data=typeof module==='object'&&module.exports?require('./marks-data.js'):root.MonoidMarksData;
  const api=factory(data);
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.MonoidMarks=api.create(root);
})(typeof globalThis!=='undefined'?globalThis:this,function(Data){
  'use strict';
  const MARKS=Data.MARKS,FAMILIES=Data.FAMILIES;
  const byId=new Map(MARKS.map(mark=>[mark.id,mark]));
  const familyLabel=id=>(FAMILIES.find(family=>family.id===id)||{}).label||String(id||'').toUpperCase();

  function toBigInt(value){
    try{
      if(typeof value==='bigint')return value;
      if(typeof value==='number')return Number.isFinite(value)?BigInt(Math.trunc(value)):0n;
      const text=String(value??'').trim().replace(/,/g,'');
      return /^-?\d+$/.test(text)?BigInt(text):0n;
    }catch(_){return 0n}
  }
  // Every unowned Mark whose real threshold the Score has reached,
  // lowest first. Pure catalogue query; earning uses nearestEarned.
  function crossed(scoreExact,ownedIds){
    const score=toBigInt(scoreExact),owned=new Set(ownedIds||[]);
    return MARKS.filter(mark=>!owned.has(mark.id)&&toBigInt(mark.threshold)<=score)
      .sort((a,b)=>{const x=toBigInt(a.threshold),y=toBigInt(b.threshold);return x<y?-1:x>y?1:0});
  }
  /* Earning rule (.25): a Mark is earned by landing close to its real
     number, not by crossing it from far below. One check earns at
     most one plate: the unowned threshold closest to the Score, and
     only when the Score sits inside a narrow window above it
     (threshold <= Score <= threshold * 1.10, exact BigInt ratio).
     A long Move that crosses many thresholds therefore earns only
     the nearest one if it lands near it, and none if it overshoots
     every window; the rest are not burned and stay earnable by a
     later Score that lands close. Presentation/collection only:
     Score, routing and every mechanic are untouched. */
  const NEAR_NUM=11n,NEAR_DEN=10n;
  function nearestEarned(scoreExact,ownedIds){
    const score=toBigInt(scoreExact),owned=new Set(ownedIds||[]);
    let best=null,bestThreshold=0n;
    for(const mark of MARKS){
      if(owned.has(mark.id))continue;
      const threshold=toBigInt(mark.threshold);
      if(threshold<=score&&score*NEAR_DEN<=threshold*NEAR_NUM&&threshold>bestThreshold){
        best=mark;bestThreshold=threshold;
      }
    }
    return best;
  }
  function commas(digits){return String(digits).replace(/\B(?=(\d{3})+(?!\d))/g,',')}
  const SUPER={'-':'⁻','0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹'};
  function formatThreshold(threshold){
    const digits=String(threshold).replace(/^0+(?=\d)/,'');
    if(digits.length<=11)return commas(digits);
    const mantissa=(digits[0]+'.'+digits.slice(1,4)).replace(/0+$/,'').replace(/\.$/,'');
    return mantissa+'×10'+String(digits.length-1).split('').map(ch=>SUPER[ch]).join('');
  }
  function escapeHtml(value){return String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]))}
  // Bold the figure and the keyword. When the text already carries the
  // exact figure it is bolded in place; otherwise the figure stands on
  // its own line above the text, as approved.
  function plateBodyHtml(mark){
    const figure=commas(mark.threshold);
    let text=escapeHtml(mark.text);
    const keyword=escapeHtml(mark.keyword);
    if(keyword&&text.includes(keyword))text=text.replace(keyword,'<strong>'+keyword+'</strong>');
    if(mark.text.includes(figure)){
      text=text.replace(figure,'<strong class="markFigure">'+figure+'</strong>');
      return splitCoda(text);
    }
    return '<strong class="markFigure markFigureLine">'+escapeHtml(formatThreshold(mark.threshold))+'</strong>'+splitCoda(text);
  }
  function splitCoda(html){
    if(html.replace(/<[^>]+>/g,'').length<=110)return '<p>'+html+'</p>';
    const parts=html.split(/(?<=\.)\s+/);
    if(parts.length<3)return '<p>'+html+'</p>';
    const coda=parts.length>=4?3:1;return '<p>'+parts.slice(0,-coda).join(' ')+'</p><hr><p>'+parts.slice(-coda).join(' ')+'</p>';
  }
  function plateHtml(mark){
    const long=mark.text.length>110?' isLong':'';
    return '<div class="markPlate'+long+'" role="document">'
      +'<span class="markScrew markScrewL" aria-hidden="true"></span><span class="markScrew markScrewR" aria-hidden="true"></span>'
      +'<p class="markPlateHead">MONOID · '+escapeHtml(familyLabel(mark.family))+'</p>'
      +'<div class="markPlateBody">'+plateBodyHtml(mark)+'</div></div>';
  }

  function create(root){
    const doc=root.document,Profile=root.MonoidProfile;
    if(!doc)return Object.freeze({crossed,nearestEarned,formatThreshold,plateHtml,state:()=>({owned:{},count:0,total:MARKS.length}),check:async()=>[],renderAlbum:()=>{}});
    let albumFamily='physics',plateOpen=false;

    const style=doc.createElement('style');style.id='monoidMarksStyles';style.textContent=`
#markPlateDialog{position:fixed;inset:0;width:100vw;max-width:none;height:100dvh;max-height:none;margin:0;padding:20px;border:0;background:rgba(18,16,13,.74);backdrop-filter:blur(3px);color:#1c1a16;overflow:hidden}
#markPlateDialog[open]{display:grid;place-items:center}
#markPlateDialog::backdrop{background:rgba(18,16,13,.74)}
.markPlateWrap{display:grid;justify-items:center;gap:14px;width:min(360px,100%)}
.markPlate{position:relative;width:100%;padding:30px 40px 34px;border-radius:14px;overflow:hidden;color:#f4f4f2;text-shadow:none;background:repeating-linear-gradient(0deg,rgba(255,255,255,.028) 0 1px,transparent 1px 3px),repeating-linear-gradient(0deg,rgba(0,0,0,.10) 0 1px,transparent 1px 5px),radial-gradient(120% 90% at 50% 0%,rgba(255,255,255,.14),transparent 55%),linear-gradient(160deg,#3b3e41,#232527 46%,#313438 72%,#1c1e20);border:1px solid #565b60;box-shadow:0 24px 60px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.22),inset 0 -1px 0 rgba(0,0,0,.6);text-align:center;animation:markFix .18s ease-out}
/* .28 sheen: with a gyroscope the reflection chases the tilt with
   inertia (marks.js lerps --mark-sheen-x/y in rAF). Without one —
   no sensor, permission pending or denied — a single sweep crosses
   the plate as it appears and then the plate is still. */
.markPlate::before{content:"";position:absolute;inset:-45%;pointer-events:none;background:linear-gradient(115deg,transparent 42%,rgba(255,255,255,.20) 50%,transparent 58%);transform:translate(var(--mark-sheen-x,0%),var(--mark-sheen-y,0%))}
.markPlate.sheenSweep::before{animation:markSheenOnce 1.7s ease-in-out 1 both}
.markPlate.hasTilt::before{animation:none}
@keyframes markSheenOnce{from{transform:translate(-17%,-4%)}to{transform:translate(17%,4%)}}
.markPlate>*{position:relative;z-index:1}
@keyframes markFix{from{transform:scale(1.04);opacity:.4}to{transform:scale(1);opacity:1}}
@media(prefers-reduced-motion:reduce){.markPlate{animation:none}.markPlate::before,.markPlate.sheenSweep::before{animation:none}}
.markScrew{position:absolute;top:50%;z-index:2;width:17px;height:17px;border:1px solid #141517;border-radius:50%;transform:translateY(-50%);background:radial-gradient(circle at 35% 30%,#a7adb4,#5b6066 55%,#2b2e31);box-shadow:inset 0 1px 1px rgba(255,255,255,.35),0 1px 2px rgba(0,0,0,.6)}
.markScrew::after{content:"";position:absolute;left:2px;right:2px;top:50%;height:2px;border-radius:1px;background:#191b1d;transform:translateY(-50%) rotate(-24deg)}
.markScrewR::after{transform:translateY(-50%) rotate(32deg)}
.markScrewL{left:14px}.markScrewR{right:14px}
.markPlateHead{margin:0 0 20px;color:#c6c9cd;font-size:11px;font-weight:650;letter-spacing:.42em;text-indent:.42em;text-shadow:none}
.markPlateBody{font-size:21px;line-height:1.45;text-wrap:balance;text-shadow:none}
.markPlate.isLong .markPlateBody{font-size:19px}
.markPlateBody p{margin:0}
.markPlateBody hr{width:44px;margin:18px auto;border:0;border-top:1.5px solid #6a6e73}
.markPlateBody strong{font-weight:820}
.markFigure{font-variant-numeric:tabular-nums;letter-spacing:-.01em}
.markFigureLine{display:block;margin:0 0 14px;font-size:27px;overflow-wrap:anywhere}
.markPlate.isLong .markFigureLine{font-size:23px}
@media(max-height:500px){#markPlateDialog{padding:12px}.markPlateWrap{width:min(540px,94vw);gap:10px}.markPlate{padding:17px 42px 19px}.markPlateHead{margin-bottom:11px}.markPlateBody{font-size:19px;line-height:1.38}.markPlate.isLong .markPlateBody{font-size:17px}.markFigureLine{font-size:24px;margin-bottom:9px}.markPlateBody hr{margin:11px auto}}
.markPlateMeta{margin:0;color:rgba(246,239,221,.85);font-size:11px;font-weight:700;letter-spacing:.18em;text-align:center}
.markPlateNav{display:flex;gap:10px;align-items:center}
.markPlateNav button,.markPlateClose{min-width:52px;height:44px;padding:0 18px;border:1px solid rgba(246,239,221,.5);border-radius:999px;background:transparent;color:#f6efdd;font:750 12px/1 -apple-system,BlinkMacSystemFont,"SF Pro Display","Helvetica Neue",Arial,sans-serif;letter-spacing:.14em}
.marksAlbum{display:grid;grid-template-rows:auto auto minmax(0,1fr);gap:10px;min-height:0;height:100%}
.marksAlbumHead{display:grid;gap:6px}
.marksAlbumTitle{display:flex;align-items:baseline;justify-content:space-between;gap:10px}
.marksAlbumTitle strong{font-size:26px;font-weight:800;letter-spacing:.02em}
.marksAlbumTitle strong span{color:var(--muted);font-size:17px}
.marksAlbumTitle small{color:var(--muted);font-size:10px;font-weight:760;letter-spacing:.22em}
.marksProgressBar{height:3px;border-radius:2px;background:var(--line);overflow:hidden}
.marksProgressBar i{display:block;height:100%;background:var(--ink)}
.marksFamilies{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}
.marksFamilies button{padding:8px 2px;border:1px solid var(--line);border-radius:10px;background:transparent;color:var(--ink);font:760 10px/1.35 -apple-system,BlinkMacSystemFont,"SF Pro Display","Helvetica Neue",Arial,sans-serif;letter-spacing:.08em}
.marksFamilies button small{display:block;color:var(--muted);font-weight:650;letter-spacing:.04em}
.marksFamilies button[aria-selected="true"]{background:#151515;border-color:#151515;color:#f7f7f4}
.marksFamilies button[aria-selected="true"] small{color:rgba(247,247,244,.72)}
.marksGrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;overflow-y:auto;min-height:0;padding:2px 2px 14px;align-content:start;-webkit-overflow-scrolling:touch}
.markCell{position:relative;display:grid;align-content:center;justify-items:center;gap:5px;aspect-ratio:.94;padding:10px 8px;border-radius:12px;text-align:center;color:#1c1a16}
.markCell.isEarned{border:1px solid #565b60;color:#f4f4f2;text-shadow:none;background:repeating-linear-gradient(0deg,rgba(255,255,255,.028) 0 1px,transparent 1px 3px),linear-gradient(160deg,#3b3e41,#232527 46%,#313438 72%,#1c1e20);box-shadow:0 3px 10px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.2)}
.markCell.isBlank{border:1.5px dashed #c9c9c2;background:transparent;color:#a9a9a2}
.markCell.isBlank .markCellSerial{color:#b5b5ae}
.markCellSerial{font-size:9px;font-weight:700;letter-spacing:.18em;color:#b9bdc2}
.markCellFigure{font-size:15px;font-weight:820;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.markCellKeyword{font-size:11px;line-height:1.3}
.markCellKeyword strong{font-weight:800}
.markCellDots{font-size:15px;letter-spacing:.3em;text-indent:.3em}
.markCellScrew{position:absolute;top:50%;width:11px;height:11px;border:1px solid #141517;border-radius:50%;transform:translateY(-50%);background:radial-gradient(circle at 35% 30%,#a7adb4,#5b6066 55%,#2b2e31)}
.markCellScrew::after{content:"";position:absolute;left:1px;right:1px;top:50%;height:1.5px;background:#191b1d;transform:translateY(-50%) rotate(-24deg)}
.markCell.isBlank .markCellScrew{border-color:#cfcfc8;background:transparent}
.markCell.isBlank .markCellScrew::after{background:#cfcfc8}
.markCellScrewL{left:6px}.markCellScrewR{right:6px}
`;doc.head.appendChild(style);

    function ownedMarks(){
      const profile=Profile?.ensureProfile?.();
      return profile?.collection?.marks&&typeof profile.collection.marks==='object'?profile.collection.marks:{};
    }
    function state(){
      const owned=ownedMarks();
      const families=FAMILIES.map(family=>({id:family.id,label:family.label,total:family.total,count:MARKS.filter(mark=>mark.family===family.id&&owned[mark.id]).length}));
      return Object.freeze({owned,count:families.reduce((sum,family)=>sum+family.count,0),total:MARKS.length,families});
    }
    function register(marks,scoreExact){
      if(!marks.length||!Profile?.ensureProfile)return;
      const profile=Profile.ensureProfile();
      if(!profile.collection||typeof profile.collection!=='object')profile.collection={numbers:[],marks:{}};
      if(!profile.collection.marks||typeof profile.collection.marks!=='object')profile.collection.marks={};
      const at=new Date().toISOString();
      for(const mark of marks)if(!profile.collection.marks[mark.id])profile.collection.marks[mark.id]={at,score:String(scoreExact??'')};
      Profile.saveProfile(profile);
    }
    function dryClick(){root.dispatchEvent(new CustomEvent('monoid:audio',{detail:{type:'ui',kind:'confirm'}}))}

    /* Polished-iron sheen (.28): a diagonal reflection with weight.
       With a gyroscope it chases the tilt with inertia — the target
       comes from deviceorientation, the painted position lerps toward
       it in rAF (tau ~160ms), so the reflection lags and settles like
       light on heavy iron instead of snapping to the sensor. iOS
       permission is requested only from a user gesture (the TILT
       button, or COLLECT/CLOSE itself) and never blocks the plate.
       Without a responding sensor — permission pending or denied, no
       DeviceOrientationEvent, or silence after listening starts — one
       sweep crosses the plate as it appears and then it is still. */
    let tiltGranted=false,tiltDenied=false,tiltListening=false,activePlate=null;
    const clampTilt=value=>Math.max(-1,Math.min(1,value));
    const sheen={x:0,y:0,targetX:0,targetY:0,raf:0,last:0,tiltSeen:false,sweepTimer:0};
    const reducedMotion=()=>typeof root.matchMedia==='function'
      &&root.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function paintSheen(){
      if(!activePlate)return;
      activePlate.style.setProperty('--mark-sheen-x',sheen.x.toFixed(2)+'%');
      activePlate.style.setProperty('--mark-sheen-y',sheen.y.toFixed(2)+'%');
    }
    function stepSheen(now){
      sheen.raf=0;
      if(!activePlate)return;
      const dt=Math.min(64,Math.max(1,now-(sheen.last||now)));
      sheen.last=now;
      const k=1-Math.exp(-dt/160);
      sheen.x+=(sheen.targetX-sheen.x)*k;
      sheen.y+=(sheen.targetY-sheen.y)*k;
      if(Math.abs(sheen.targetX-sheen.x)<.02&&Math.abs(sheen.targetY-sheen.y)<.02){
        sheen.x=sheen.targetX;sheen.y=sheen.targetY;paintSheen();return;
      }
      paintSheen();
      sheen.raf=root.requestAnimationFrame(stepSheen);
    }
    function onTilt(event){
      if(!activePlate||event.gamma==null&&event.beta==null)return;
      sheen.targetX=clampTilt((event.gamma||0)/30)*26;
      sheen.targetY=clampTilt(((event.beta||0)-45)/30)*10;
      if(!sheen.tiltSeen){
        sheen.tiltSeen=true;
        clearTimeout(sheen.sweepTimer);
        activePlate.classList.remove('sheenSweep');
        activePlate.classList.add('hasTilt');
        activePlate.dataset.sheen='tilt';
      }
      if(reducedMotion()){sheen.x=sheen.targetX;sheen.y=sheen.targetY;paintSheen();return}
      if(!sheen.raf){sheen.last=0;sheen.raf=root.requestAnimationFrame(stepSheen)}
    }
    function sweepOnce(){
      if(!activePlate||sheen.tiltSeen)return;
      activePlate.dataset.sheen='sweep';
      if(reducedMotion()){activePlate.dataset.sheen='still';return}
      activePlate.classList.add('sheenSweep');
      activePlate.addEventListener('animationend',event=>{
        if(event.animationName!=='markSheenOnce')return;
        if(activePlate&&!sheen.tiltSeen)activePlate.dataset.sheen='still';
      });
    }
    function startSheen(){
      sheen.x=0;sheen.y=0;sheen.targetX=0;sheen.targetY=0;
      sheen.tiltSeen=false;sheen.last=0;
      clearTimeout(sheen.sweepTimer);
      if(sheen.raf)root.cancelAnimationFrame(sheen.raf);
      sheen.raf=0;
      if(!activePlate)return;
      activePlate.dataset.sheen='waiting';
      paintSheen();
      /* Known no-sensor states sweep as the plate appears; a listening
         sensor gets a short grace period to answer first. */
      if(tiltNeedsPermission()||tiltDenied||!root.DeviceOrientationEvent)sweepOnce();
      else sheen.sweepTimer=setTimeout(sweepOnce,700);
    }
    function stopSheen(){
      clearTimeout(sheen.sweepTimer);
      if(sheen.raf)root.cancelAnimationFrame(sheen.raf);
      sheen.raf=0;sheen.tiltSeen=false;
    }
    function listenTilt(){
      if(tiltListening||typeof root.addEventListener!=='function')return;
      tiltListening=true;root.addEventListener('deviceorientation',onTilt);
    }
    function tiltNeedsPermission(){
      return typeof root.DeviceOrientationEvent?.requestPermission==='function'&&!tiltGranted;
    }
    function requestTilt(onGranted){
      const DOE=root.DeviceOrientationEvent;
      if(!DOE){tiltDenied=true;sweepOnce();return}
      if(typeof DOE.requestPermission!=='function'){tiltGranted=true;tiltDenied=false;listenTilt();onGranted?.();return}
      if(tiltGranted){listenTilt();onGranted?.();return}
      try{
        DOE.requestPermission().then(result=>{
          if(result==='granted'){tiltGranted=true;tiltDenied=false;listenTilt();onGranted?.()}
          else{tiltDenied=true;sweepOnce()}
        }).catch(()=>{tiltDenied=true;sweepOnce()});
      }catch(_){tiltDenied=true;sweepOnce()}
    }

    function showPlate(mark,options={}){
      return new Promise(resolve=>{
        const dialog=doc.createElement('dialog');
        dialog.id='markPlateDialog';dialog.setAttribute('aria-label','Mark earned: '+mark.text);
        const meta=options.meta?'<p class="markPlateMeta">'+escapeHtml(options.meta)+'</p>':'';
        const extra=options.extra>0?'<p class="markPlateMeta">+'+options.extra+' MORE IN COLLECTION</p>':'';
        const tiltButton=tiltNeedsPermission()?'<button type="button" class="markPlateClose" data-mark-tilt aria-label="Allow tilt so the plate reflection follows the phone">TILT</button>':'';
        const nav=options.nav?'<div class="markPlateNav"><button type="button" data-mark-prev aria-label="Previous Mark">‹</button>'+tiltButton+'<button type="button" class="markPlateClose" data-mark-close>CLOSE</button><button type="button" data-mark-next aria-label="Next Mark">›</button></div>'
          :'<div class="markPlateNav">'+tiltButton+'<button type="button" class="markPlateClose" data-mark-close>COLLECT</button></div>';
        dialog.innerHTML='<div class="markPlateWrap">'+plateHtml(mark)+meta+extra+nav+'</div>';
        doc.body.appendChild(dialog);
        plateOpen=true;dryClick();
        activePlate=dialog.querySelector('.markPlate');
        if(!tiltNeedsPermission())listenTilt();
        startSheen();
        let done=false;
        const finish=result=>{if(done)return;done=true;plateOpen=false;stopSheen();activePlate=null;if(dialog.open)dialog.close();dialog.remove();resolve(result)};
        dialog.addEventListener('click',event=>{
          const tilt=event.target.closest('[data-mark-tilt]');
          if(tilt){requestTilt(()=>tilt.remove());return}
          if(event.target.closest('[data-mark-prev]'))return finish('prev');
          if(event.target.closest('[data-mark-next]'))return finish('next');
          /* COLLECT/CLOSE is itself a gesture: ask for tilt permission
             for the next plate, without delaying this close. */
          if(tiltNeedsPermission())requestTilt();
          finish('close');
        });
        dialog.addEventListener('cancel',event=>{event.preventDefault();finish('close')});
        dialog.showModal();
        dialog.querySelector('[data-mark-close]')?.focus();
      });
    }

    // After the cascade settles: earn at most the one plate whose real
    // number the Score landed close to (see nearestEarned). Crossed
    // thresholds outside the window are not burned.
    async function check(scoreExact){
      if(plateOpen)return [];
      const earned=nearestEarned(scoreExact,Object.keys(ownedMarks()));
      if(!earned)return [];
      const fresh=[earned];
      register(fresh,scoreExact);
      await showPlate(earned);
      root.dispatchEvent(new CustomEvent('monoid:marks-earned',{detail:{ids:fresh.map(mark=>mark.id)}}));
      return fresh;
    }

    async function showDetail(mark){
      const owned=ownedMarks(),familyMarks=MARKS.filter(item=>item.family===mark.family);
      let current=mark;
      for(;;){
        const record=owned[current.id];
        const position=MARKS.indexOf(current)+1,familyPosition=familyMarks.indexOf(current)+1;
        const when=record?.at?new Date(record.at).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'}):'';
        const meta=position+' / '+MARKS.length+' · '+familyLabel(current.family)+' '+familyPosition+' / '+familyMarks.length+(when?' · '+when.toUpperCase():'');
        const result=await showPlate(current,{meta,nav:true});
        if(result==='close')return;
        const index=familyMarks.indexOf(current),step=result==='next'?1:-1;
        let next=null;
        for(let offset=1;offset<familyMarks.length;offset++){const candidate=familyMarks[(index+step*offset+familyMarks.length)%familyMarks.length];if(owned[candidate.id]){next=candidate;break}}
        if(next)current=next;
      }
    }

    function renderAlbum(container){
      const current=state(),owned=current.owned;
      const family=FAMILIES.find(item=>item.id===albumFamily)||FAMILIES[0];
      const cells=MARKS.filter(mark=>mark.family===family.id).map(mark=>{
        const earned=!!owned[mark.id];
        const inner='<span class="markCellSerial">'+escapeHtml(mark.serial)+'</span>'
          +(earned
            ?'<span class="markCellFigure">'+escapeHtml(formatThreshold(mark.threshold))+'</span><span class="markCellKeyword"><strong>'+escapeHtml(mark.keyword)+'</strong></span>'
            :'<span class="markCellDots" aria-hidden="true">···</span>')
          +'<span class="markCellScrew markCellScrewL" aria-hidden="true"></span><span class="markCellScrew markCellScrewR" aria-hidden="true"></span>';
        return '<button type="button" class="markCell '+(earned?'isEarned':'isBlank')+'" data-mark-id="'+mark.id+'" '+(earned?'':'disabled')+' aria-label="'+escapeHtml(earned?mark.text:'Mark '+mark.serial+', not yet earned')+'">'+inner+'</button>';
      }).join('');
      container.innerHTML='<div class="marksAlbum">'
        +'<div class="marksAlbumHead"><div class="marksAlbumTitle"><strong>'+current.count+' <span>/ '+current.total+'</span></strong><small>COLLECTED</small></div>'
        +'<div class="marksProgressBar" aria-hidden="true"><i style="width:'+(current.total?Math.round(current.count/current.total*100):0)+'%"></i></div></div>'
        +'<div class="marksFamilies" role="tablist" aria-label="Mark families">'
        +current.families.map(item=>'<button type="button" role="tab" data-mark-family="'+item.id+'" aria-selected="'+(item.id===family.id)+'">'+item.label+'<small>'+item.count+' / '+item.total+'</small></button>').join('')
        +'</div><div class="marksGrid" aria-label="'+family.label+' marks">'+cells+'</div></div>';
      container.querySelectorAll('[data-mark-family]').forEach(button=>button.addEventListener('click',()=>{albumFamily=button.dataset.markFamily;renderAlbum(container)}));
      container.querySelectorAll('[data-mark-id]:not([disabled])').forEach(button=>button.addEventListener('click',()=>showDetail(byId.get(button.dataset.markId))));
    }

    return Object.freeze({MARKS,FAMILIES,crossed,nearestEarned,formatThreshold,plateHtml,state,check,showPlate,renderAlbum});
  }

  return Object.freeze({MARKS,FAMILIES,crossed,nearestEarned,formatThreshold,plateHtml,create});
});

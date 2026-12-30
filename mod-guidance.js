(function(root,factory){
  const api=factory(root.IterionEngine,root.IterionCircuits,root.IterionData,root.IterionMods);
  if(typeof module==='object'&&module.exports)module.exports=factory(require('./engine.js'),require('./circuits.js'),require('./data.js'),require('./mods.js'));
  root.MonoidModGuidance=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(E,C,D,M){
  'use strict';
  const G={
    "double-double":{"family":"signal","verb":"USE","build":"Put it on a non-zero Double.","reward":"First activation each Move repeats that Double operation once.","market":"This Double scores twice the first time the signal passes each Move.","visual":"double-double","note":"Later passes that Move use the normal Double operation."},
    "double-echo":{"family":"signal","verb":"USE","build":"Put it on a non-zero Double.","reward":"First activation sends one Echo down the chosen downstream route.","market":"First pass sends a second signal down the same route. You score both.","visual":"double-echo","note":"Final Score is Main + Echo. Echo cannot create another Echo."},
    "zero-port":{"family":"mutation","verb":"LINK","build":"Install it on two tiles that contain Zero.","reward":"The signal teleports between them instead of rebounding.","market":"Link two tiles with a zero. The signal teleports between them instead of bouncing back.","visual":"zero-port","note":"A receiving [0|0] sends the signal through both ends."},
    "quantum-port":{"family":"mutation","verb":"CLONE","build":"Install both Zero Ports, then assign 3 Quantum Ports to 3 other zero tiles.","reward":"At full network, seeded probabilities produce 0, 1, 2, 3 or 5 full-strength signal branches.","market":"Endgame network: five ports clone the signal at full strength, by chance.","visual":"quantum-port","note":"5% collapse · 15% reflect · 30% +1 copy · 35% +2 copies · 15% +4 copies. Only one quantum activation per Move."},
    "parity-exchange":{"family":"mutation","verb":"INVERT","build":"Put it on any physical tile.","reward":"On this tile, ODD adds and EVEN multiplies.","market":"On this tile the rule flips: odd numbers add, even numbers multiply.","visual":"parity","note":"Printed values, matching and routing do not change."},
    "corner":{"family":"shape","verb":"BUILD","build":"Give this tile exactly 2 neighbours at a right angle.","reward":"Its operation becomes ×3.","market":"Exactly two neighbours, at a right angle: this tile’s number counts ×3.","visual":"corner","note":"The signal does not need to turn through the tile."},
    "long-line":{"family":"shape","verb":"BUILD","build":"Give this tile exactly 2 opposite neighbours and extend the same physical line.","reward":"3–4 tiles: ×2. 5+ tiles: ×3.","market":"In a straight line of 3–4 tiles its number counts ×2; five or more, ×3.","visual":"long-line","note":"Route history does not define the line."},
    "overload":{"family":"shape","verb":"BUILD","build":"Add physical neighbours around this tile.","reward":"Operation magnitude equals its neighbour count, up to ×4.","market":"Its number counts once per neighbour, up to ×4. Surround it.","visual":"overload","note":"A complete Double cross reaches ×4."},
    "triple-double":{"family":"signal","verb":"BUILD","build":"Complete all 4 physical sides of a non-zero Double.","reward":"First forward activation clones the signal through the other 3 exits.","market":"Complete the cross and the signal splits out of all three other sides, once per Move.","visual":"triple-double","note":"It can split only once per Move."},
    "recall":{"family":"mutation","verb":"RETURN","build":"Install it on a tile you may want to reposition later.","reward":"Once per Stage, return it to Hand or Reserve and gain +1 Move this Round.","market":"Once per Stage, from the tile’s panel: take it back and gain +1 Move.","visual":"recall","note":"ID, POWER, coloured line, Circuit rank and RECALL stay with the physical tile."},
    "pair":{"family":"shape","verb":"BUILD","build":"Place an aligned parallel neighbour along this tile’s full long side.","reward":"Both dominoes in the exact 2×2 pair get ×2.","market":"Locked side by side with a parallel neighbour: both numbers count ×2.","visual":"pair","note":"Break the pair and this Mod is lost."},
    "bridge":{"family":"shape","verb":"BUILD","build":"Make this tile the only physical link between two parts of the machine.","reward":"Its operation gets ×2; first activation each Move also adds +2 Signal.","market":"While this tile is the only link between two parts of the machine, its number counts ×2.","visual":"bridge","note":"Removing it would split its connected component."},
    "pivot":{"family":"mutation","verb":"ROTATE","build":"Install it where rotating around either anchored half is legal.","reward":"Once per Round, move the other half 90° or 180° around the anchor.","market":"Once per Round, from the tile’s panel: swing it around one end to a new legal position.","visual":"pivot","note":"Only legal matching, connected positions are offered."},
    "broker":{"family":"economy","verb":"WAIT","build":"Activate it before a Market.","reward":"Leave that Market without buying a Mod to bank −2c, up to −6c.","market":"Arm it before a Market. Leave without buying a Mod and bank −2c off your next Mod.","visual":"broker","note":"The next Mod purchase spends the stored discount. Signal, Tile Shop and tools are never discounted."},
    "hinge":{"family":"signal","verb":"SWING","build":"Install it where the tile has a valid mirrored position across an adjacent pivot.","reward":"First activation each Move swings it to the stored opposite state.","market":"First pass each Move, this tile swings to its mirror position and stays there.","visual":"hinge","note":"The new state persists. It stays put if blocked or if moving would change a Topology Mod."},
    "bank":{"family":"economy","verb":"SAVE","build":"Start the Move with at least 10 coins.","reward":"10–19c: ×2. 20+c: ×3.","market":"Start a Move holding 10+ coins: counts ×2. Holding 20+: ×3.","visual":"bank","note":"The wallet is checked at the start of the Move."},
    "foundation":{"family":"economy","verb":"KEEP","build":"Leave this tile installed through later Markets.","reward":"Survived Markets pay +1c, then +2c, then +3c; later Markets keep paying +3c.","market":"Pays you at every later Market: +1c, then +2c, then +3c, then +3c each time.","visual":"foundation","note":"The Market where it is installed does not count. Reassigning it resets the ramp."},
    "knot":{"family":"shape","verb":"BUILD","build":"Make this tile part of 2 or more distinct physical loops.","reward":"Its operation becomes ×4.","market":"Part of two separate loops: its number counts ×4.","visual":"knot","note":"Route history and Circuit rank do not matter."},
    "mint":{"family":"economy","verb":"ACTIVATE","build":"Score through this tile.","reward":"The first qualifying activation each Round pays +1 coin.","market":"First time the signal scores through this tile each round: +1 coin.","visual":"mint","note":"MINT does not change Score."},
    "long-run":{"family":"economy","verb":"ROUTE","build":"Send one Move through at least 10 unique physical tiles.","reward":"Every activated tile with a coloured centre line pays its level once. The colour is the level.","market":"Route through 10+ different tiles and every coloured line on the route pays, not just the highest.","visual":"collector","note":"In Endless, the full payout is limited to 7 qualifying Moves."}
  };
  const EXAMPLES={"double-double": {"example": "A ×4 Double becomes ×4, then ×4 again.", "warning": "Later passes that Move are normal. Cheaper than Echo because it repeats one tile, not the route."}, "double-echo": {"example": "Main route scores 100, Echo scores 100: total 200.", "warning": "Echo cannot create another Echo."}, "zero-port": {"example": "Signal enters one zero, exits the other.", "warning": "Needs two zero tiles. A third purchase moves one endpoint."}, "quantum-port": {"example": "One signal in can leave as 0, 1, 2, 3 or 5 full-strength copies.", "warning": "Endgame set: needs both Zero Ports first (0/2 shown on the card), then 3 Quantum Ports. Once per Move."}, "parity-exchange": {"example": "A 3 adds +3; a 4 multiplies ×4 — the opposite of usual.", "warning": "Only this tile flips. Matching does not change."}, "corner": {"example": "A ×2 corner counts as ×6.", "warning": "Lost forever if the corner shape breaks."}, "long-line": {"example": "Five in a row: a ×2 counts as ×6.", "warning": "Lost forever if the line breaks."}, "overload": {"example": "Three neighbours: a +2 counts as +6, a ×2 as ×6.", "warning": "Lost forever if its connections drop."}, "triple-double": {"example": "One signal in, three branches out, all scored.", "warning": "Needs all 4 sides connected. Once per Move."}, "recall": {"example": "Take the tile back, place it somewhere better, +1 Move.", "warning": "Once per Stage, from the tile panel. Cannot disconnect the machine."}, "pair": {"example": "Both tiles count ×2.", "warning": "Retired from Market offers; installed copies keep working."}, "bridge": {"example": "The only link between two halves counts ×2, plus +2 Signal in Signal modes.", "warning": "Lost forever if it stops being the only link."}, "pivot": {"example": "Anchor one end, swing the other 90° or 180°.", "warning": "Once per Round, from the tile panel. Only legal positions are offered."}, "broker": {"example": "Skip a Mod, bank −2c; skip three Markets, bank −6c.", "warning": "Discount applies to your next Mod only."}, "hinge": {"example": "Position A this Move, mirror position B after the signal passes.", "warning": "The mirror position is previewed in the diagram; it stays put if blocked."}, "bank": {"example": "Holding 20c, a ×2 counts as ×6.", "warning": "Checked at the start of the Move. Spending turns it off."}, "foundation": {"example": "Buy early, collect +1c, +2c, +3c, +3c… at later Markets.", "warning": "The Market where you buy it does not pay. Moving it resets the ramp."}, "knot": {"example": "Two loops through one tile: a ×2 counts as ×8.", "warning": "Lost forever if either loop breaks."}, "mint": {"example": "Score through it once a round, gain 1 coin.", "warning": "Does not change Score."}, "long-run": {"example": "A long route pays every coloured line, not only the highest.", "warning": "Endless: 7 full payouts, then back to highest line only."}};
  const CARD_NOTES={'corner':'Lost if the corner breaks','long-line':'Lost if the line breaks','overload':'Lost if its connections drop','knot':'Lost if either loop breaks','bridge':'Lost if it stops being the only link','pair':'Lost if the pair breaks','zero-port':'Needs two zero tiles','triple-double':'Needs all 4 sides connected','double-echo':'Echo cannot create another Echo','quantum-port':'Endgame set · needs both Zero Ports first','long-run':'The colour is the level','hinge':'Stays put if blocked','recall':'Cannot disconnect the machine','pivot':'Only legal positions are offered','broker':'Discount applies to your next Mod','bank':'Spending turns it off','foundation':'The buying Market does not pay','mint':'Does not change Score','parity-exchange':'Matching does not change','double-double':'Later passes are normal'};
  const escapeHtml=value=>String(value).replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',"'":'&#039;'}[c]));
  const code=id=>M&&M.get(id)&&M.get(id).collectionCode?M.get(id).collectionCode:id.slice(0,2).toUpperCase();
  function get(id){const g=G[id];return g?Object.freeze(Object.assign({id,code:code(id),cardNote:CARD_NOTES[id]||''},g,EXAMPLES[id]||{})):null}
  // Animated Market diagrams (v2, approved mockups): legal domino layouts,
  // signal travelling through tile centres. Presentation only.
  const PIP_POS={0:[],1:[[0,0]],2:[[-.28,-.28],[.28,.28]],3:[[-.3,-.3],[0,0],[.3,.3]],4:[[-.28,-.28],[.28,-.28],[-.28,.28],[.28,.28]],5:[[-.3,-.3],[.3,-.3],[0,0],[-.3,.3],[.3,.3]],6:[[-.28,-.34],[.28,-.34],[-.28,0],[.28,0],[-.28,.34],[.28,.34]]};
  // tile: [a,b,cx,cy,rot,code?,lineColour?,cssClass?]
  function sceneTile(t,index){
    const[a,b,cx,cy,rot,code,line,cls]=t,w=26,h=13;
    const half=(v,off)=>code
      ?'<text class="dgCode" style="--dg-delay:'+(((index||0)+(off<0?0:0.5))*0.45)+'s" x="'+off+'" y="0.5">'+escapeHtml(code[off<0?0:1]||'')+'</text>'
      :(PIP_POS[v]||[]).map(([px,py])=>'<circle class="dgPip" cx="'+(off+px*9)+'" cy="'+(py*9)+'" r="1.35"/>').join('');
    return '<g class="dgTile'+(code?' dgMod':'')+(cls?' '+cls:'')+'" style="--dg-delay:'+((index||0)*0.45)+'s" transform="translate('+cx+' '+cy+') rotate('+(rot||0)+')">'
      +'<rect x="'+(-w/2)+'" y="'+(-h/2)+'" width="'+w+'" height="'+h+'" rx="2"/>'
      +(line?'<line class="dgLine" x1="0" y1="'+(-h/2)+'" x2="0" y2="'+(h/2)+'" stroke="'+line+'"/>':'<line class="dgSplit" x1="0" y1="'+(-h/2)+'" x2="0" y2="'+(h/2)+'"/>')
      +half(a,-w/4)+half(b,w/4)+'</g>';
  }
  function pulse(path,dur,begin,cls){
    return '<circle class="dgPulse'+(cls?' '+cls:'')+'" r="2.6"><animateMotion dur="'+dur+'s" begin="'+(begin||0)+'s" repeatCount="indefinite" path="'+path+'"/><animate attributeName="opacity" dur="'+dur+'s" begin="'+(begin||0)+'s" repeatCount="indefinite" values="0;1;1;0" keyTimes="0;.12;.82;1"/></circle>';
  }
  function badge(x,y,text,cls){return '<text class="dgBadge'+(cls?' '+cls:'')+'" x="'+x+'" y="'+y+'">'+escapeHtml(text)+'</text>'}
  const SCENES={
    'corner':{vb:'10 6 84 58',tiles:[[3,3,32,24,0],[3,4,58,24,0,'CR'],[4,4,64.5,43.5,90]],paths:['M19 24 H64.5 V56'],badges:[[88,20,'×3']]},
    'long-line':{vb:'0 8 156 52',tiles:[[1,2,20,36,0,'',null,'dgGrow'],[2,3,46,36,0],[3,4,72,36,0,'CV'],[4,5,98,36,0],[5,6,124,36,0,'',null,'dgGrow']],paths:['M7 36 H137'],badges:[[72,16,'×2 → ×3','dgCycle']],wide:true},
'overload':{vb:'30 -6 84 82',tiles:[[5,4,52.5,36,0],[4,4,72,36,90,'OV'],[4,2,91.5,36,0],[4,3,72,62,90,'',null,'dgStage2'],[1,4,72,10,90,'',null,'dgStage3']],paths:['M39 36 H105'],badges:[[104,16,'×2','dgBadgeStage1'],[104,16,'×3','dgBadgeStage2'],[104,16,'×4','dgBadgeStage3']]},
    'knot':{vb:'40 0 72 76',tiles:[[4,2,65.5,18,90],[4,5,85,11.5,0],[5,3,91.5,31,90],[2,3,72,37.5,0,'KN'],[2,6,52.5,44,90],[6,1,59,63.5,0],[3,1,78.5,57,90]],badges:[[104,41,'×4']]},
    'bridge':{vb:'6 8 144 52',tiles:[[1,2,26,36,0],[2,3,52,36,0],[3,4,78,36,0,'BR'],[4,5,104,36,0],[5,6,130,36,0]],paths:['M13 36 H143'],badges:[[78,16,'ONLY LINK · ×2']],wide:true},
    'zero-port':{vb:'6 6 144 62',tiles:[[4,0,26,50,0],[0,3,52,50,0,'ZP'],[0,5,104,24,0,'ZP'],[5,6,130,24,0]],portal:'M58 50 C72 36 84 32 98 24',badges:[[78,62,'TELEPORT']],wide:true},
    'double-echo':{vb:'0 8 112 52',tiles:[[2,4,32.5,36,0],[4,4,52,36,90,'DE'],[4,5,71.5,36,0],[5,6,97.5,36,0]],badges:[[71.5,16,'MAIN + ECHO']],wide:true},
    'long-run':{vb:'0 0 116 92',tiles:[[1,2,19,14.5,0,'','#d9a441'],[2,3,45,14.5,0],[3,4,71,14.5,0,'','#4a7fd4'],[4,5,97,14.5,0],[5,6,103.5,34,90],[3,6,97,53.5,0],[5,3,71,53.5,0,'','#8a5fd4'],[2,5,45,53.5,0],[6,2,19,53.5,0,'CL'],[6,1,12.5,73,90]],badges:[[19,6,'+1c','dgPay'],[71,6,'+1c','dgPay2'],[71,68,'+1c','dgPay3']],wide:true},
    'triple-double':{vb:'30 -6 84 82',tiles:[[3,3,72,36,90,'TD'],[1,3,72,10,90],[3,2,91.5,36,0],[3,4,72,62,90],[5,3,52.5,36,0]],paths:['M39 36 H72','M72 36 H105','M72 36 V4','M72 36 V68'],badges:[[104,16,'1 → 3']]},
    'double-double':{vb:'12 8 96 52',tiles:[[2,4,45.5,36,0],[4,4,65,36,90,'DD'],[4,5,84.5,36,0]],badges:[[65,16,'TWICE']]},
    'quantum-port':{vb:'6 0 104 72',tiles:[[4,0,26,36,0],[0,0,52,36,0,'QP'],[5,0,58.5,16.5,90],[0,3,78,36,0],[0,6,58.5,55.5,90]],badges:[[84,14,'0–5 COPIES']],wide:true},
    'parity-exchange':{vb:'18 8 96 52',tiles:[[2,3,39,36,0],[3,4,65,36,0,'PX'],[4,5,91,36,0]],paths:['M26 36 H104'],badges:[[65,16,'ODD + · EVEN ×']]},
    'recall':{vb:'18 8 96 58',tiles:[[2,3,39,30,0],[3,4,65,30,0,'RC'],[4,5,91,30,0]],paths:['M26 30 H104'],badges:[[65,58,'→ HAND · +1 MOVE']]},
    'pivot':{vb:'24 8 72 58',tiles:[[2,2,39,36,90],[2,3,58.5,36,0,'PV']],badges:[[78,58,'90° / 180°']]},
    'hinge':{vb:'8 -6 84 78',tiles:[[3,4,40,51.5,0],[4,4,46.5,32,90]],swing:{pivot:[46.5,32],from:[2,4,27,25.5,0,'HG'],to:[4,2,66,38.5,0,'HG']},badges:[[50,69,'SWINGS · STAYS']]},
    'broker':{vb:'18 8 84 58',tiles:[[2,3,39,36,0,'BK'],[3,4,78,36,0,'',null,'dgGhost']],paths:['M26 36 H52'],badges:[[78,58,'SKIP → −2c']]},
    'bank':{vb:'18 8 96 52',tiles:[[2,3,39,36,0],[3,4,65,36,0,'BA'],[4,5,91,36,0]],paths:['M26 36 H104'],badges:[[65,16,'10c ×2 · 20c ×3']]},
    'foundation':{vb:'18 8 96 52',tiles:[[2,3,39,36,0],[3,4,65,36,0,'FN'],[4,5,91,36,0]],paths:['M26 36 H104'],badges:[[65,16,'+1c → +2c → +3c']]},
    'mint':{vb:'18 8 96 52',tiles:[[2,3,39,36,0],[3,4,65,36,0,'MI'],[4,5,91,36,0]],paths:['M26 36 H104'],badges:[[65,16,'FIRST SCORE · +1c']]},
    'pair':{vb:'30 14 84 44',tiles:[[2,3,52,29.5,0,'PA'],[2,3,52,42.5,0]],paths:['M39 29.5 H65'],badges:[[88,40,'BOTH ×2']]}
  };
  function diagramHtml(id,compact){
    const g=get(id);if(!g)return'';
    const scene=SCENES[id];
    if(!scene)return '<div class="modDiagram modDiagramLine'+(compact?' compact':'')+'" role="img" aria-label="'+escapeHtml(g.market)+'"><b>'+escapeHtml(g.code)+'</b></div>';
    const vb=scene.vb||'0 0 144 76';
    const portal=scene.portal?'<path class="dgPortal" d="'+scene.portal+'"/>':'';
    let swing='';
    if(scene.swing){
      const[pvx,pvy]=scene.swing.pivot,from=scene.swing.from,to=scene.swing.to;
      const r=Math.hypot(from[2]-pvx,from[3]-pvy).toFixed(1);
      swing='<path class="dgHingeArc" d="M'+from[2]+' '+from[3]+' A'+r+' '+r+' 0 0 1 '+to[2]+' '+to[3]+'"/>'
        +'<g class="dgHingeGhost" transform="translate('+to[2]+' '+to[3]+')"><rect x="-13" y="-6.5" width="26" height="13" rx="2"/><line class="dgSplit" x1="0" y1="-6.5" x2="0" y2="6.5"/></g>'
        +'<g class="dgHingeSwing">'+sceneTile(from,scene.tiles.length)+'</g>';
    }
    return '<div class="modDiagram modDiagramScene'+(compact?' compact':'')+'" data-diagram="'+escapeHtml(id)+'" role="img" aria-label="'+escapeHtml(g.market)+'">'
      +'<svg viewBox="'+vb+'" preserveAspectRatio="xMidYMid meet" aria-hidden="true">'
      +portal+scene.tiles.map(sceneTile).join('')+swing
      +(scene.badges||[]).map(([x,y,t,c])=>badge(x,y,t,c)).join('')
      +'</svg></div>';
  }
  function demoHtml(id){return diagramHtml(id,false)}
  function pieceFor(state,tileId){return(state&&state.pieces||[]).find(p=>p&&p.tile&&p.tile.id===tileId)||null}
  function result(stateName,label,detail){return Object.freeze({state:stateName,label,detail})}
  function active(yes,label,detail){return result(yes?'active':'inactive',yes?label:'INACTIVE',detail)}
  function status(id,state,tileId){
    const p=pieceFor(state,tileId),pieces=state&&state.pieces||[],geometryReady=!!p&&Array.isArray(p.cubes)&&p.cubes.length>0&&pieces.every(q=>Array.isArray(q.cubes)&&q.cubes.length>0),facts=geometryReady&&E&&E.modGeometryFacts?E.modGeometryFacts(p,pieces):null;
    if(id==='double-double')return result('ready','READY','Repeats the first activation this Move.');
    if(id==='double-echo')return result('ready','READY','One Echo on the first activation this Move.');
    if(id==='quantum-port'){const count=(state?.quantumPortTileIds||[]).length,zeros=(state?.zeroPortTileIds||[]).length;return result(count===3&&zeros===2?'active':'inactive',count===3?'ACTIVE':'NETWORK '+count+'/3',zeros===2?'Full-strength probability split: 0 / 1 / 2 / 3 / 5 exits.':'Connect two Zero Ports first.')}
    if(id==='zero-port'){const linked=(state&&state.zeroPortTileIds||[]).length===2&&(state.zeroPortTileIds||[]).includes(tileId);return result(linked?'active':'inactive',linked?'LINKED':'INACTIVE',linked?'Paired with the other Zero Port.':'Install a second Zero Port.')}
    if(id==='parity-exchange')return result('active','ACTIVE','ODD adds · EVEN multiplies.');
    if(id==='corner')return active(!!(facts&&facts.corner),'ACTIVE ×3',(facts?facts.connectionCount:0)+' neighbours');
    if(id==='long-line'){const n=facts&&facts.straightLineLength||0,m=n>=5?3:n>=3?2:1;return active(n>=3,'ACTIVE ×'+m,n?n+' tiles in the physical line':'Needs 2 opposite neighbours')}
    if(id==='overload'){const n=facts&&facts.connectionCount||0;return result(n>1?'active':'ready','CURRENT ×'+Math.max(1,n),n+' physical neighbour'+(n===1?'':'s'))}
    if(id==='triple-double')return active(!!(facts&&facts.fullCross),'READY · 3-WAY SPLIT',facts&&facts.fullCross?'Complete cross':'Needs all 4 sides connected');
    if(id==='recall'){const stage=Math.floor(Math.max(0,Number(state&&state.round)||0)/Math.max(1,Number(D&&D.STAGE_SIZE)||3)),used=state&&state.recallUsedStage===stage;return result(used?'spent':'ready',used?'USED THIS STAGE':'READY · +1 MOVE',used?'Available again next Stage.':'Return it from this Inspector.')}
    if(id==='pair')return active(!!(facts&&facts.pair),'ACTIVE · BOTH ×2',facts&&facts.pair?'Exact parallel 2×2 pair':'Needs one aligned parallel neighbour');
    if(id==='bridge')return active(!!(facts&&facts.bridge),'ACTIVE ×2 · +2 SIGNAL',facts&&facts.bridge?'First activation this Move adds +2 Signal':'Not a structural bridge');
    if(id==='pivot'){const used=state&&state.mutationUseRound&&state.mutationUseRound.pivot===state.round;return result(used?'spent':'ready',used?'USED THIS ROUND':'READY · PIVOT',used?'Available again next Round.':'Choose a legal 90° or 180° pivot.')}
    if(id==='broker'){const stored=Math.max(0,Number(state&&state.brokerDiscountStored)||0),primed=!!(state&&state.brokerPreparedMarket);return result(primed?'active':stored?'ready':'inactive',primed?'PRIMED · SKIP MOD':stored?'STORED · −'+stored+'c':'READY · ACTIVATE',primed?'Leave the next Market without buying a Mod to bank −2c.':stored?'Next Mod purchase spends the stored discount.':'Activate before a Market.')}
    if(id==='hinge'){const h=state&&state.hingeState;return result('ready',h?'STATE '+(h.active===1?'B':'A'):'READY · HINGE',h?'Pivot '+h.pivotTileId:'Needs a valid mirrored state.')}
    if(id==='bank'){const coins=Math.max(0,Number(state&&state.coins)||0),low=Math.max(0,Number(D&&D.BANK_LOW_COINS)||10),high=Math.max(low,Number(D&&D.BANK_HIGH_COINS)||20),mult=coins>=high?Math.max(1,Number(D&&D.BANK_HIGH_MOD_MULTIPLIER)||3):coins>=low?Math.max(1,Number(D&&D.BANK_LOW_MOD_MULTIPLIER)||2):1;return active(mult>1,'ACTIVE ×'+mult,coins+'c · checked at Move start')}
    if(id==='foundation'){const assigned=Number.isInteger(state&&state.foundationAssignedMarket)?state.foundationAssignedMarket:(Number(state&&state.marketCount)||0),age=Math.max(0,(Number(state&&state.marketCount)||0)-assigned),tier=Math.min(Math.max(1,Number(D&&D.FOUNDATION_PAYOUT_MAX)||3),age*Math.max(1,Number(D&&D.FOUNDATION_PAYOUT_STEP)||1));return result('ready','SURVIVED '+age+' MARKET'+(age===1?'':'S'),tier?'Current payout tier +'+tier+'c':'First later Market pays +1c.')}
    if(id==='knot'){let count=0;if(geometryReady&&C&&C.adjacency&&C.cycleSignaturesThrough){const graph=C.adjacency(pieces,E.contactBetweenPieces);count=C.cycleSignaturesThrough(graph,tileId,(D&&D.KNOT_MIN_CYCLE_SIZE)||4).length}return active(count>=2,'ACTIVE ×4',geometryReady?count+' distinct physical loop'+(count===1?'':'s'):'Geometry unavailable in this snapshot')}
    if(id==='mint'){const ready=!state||state.mintPaidRound!==state.round;return result(ready?'ready':'spent',ready?'READY · +1c':'SPENT THIS ROUND',ready?'Next positive scoring activation pays.':'Available again next Round.')}
    if(id==='long-run')return result('machine','MACHINE MOD','Activates on a route of 10+ unique tiles.');
    return result('ready','INSTALLED','');
  }
  return Object.freeze({get,all:()=>Object.keys(G).map(get),diagramHtml,demoHtml,status,diagramScenes:Object.freeze(SCENES)});
});

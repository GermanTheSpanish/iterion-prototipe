(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  root.MonoidQaPresets=api;
  if(root?.document){api.installMenuAccess(root);api.autoStart(root);api.autoResumeReturn(root);}
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const BUILD_ID='20261020.1';
  const ACTIVE_RUN_KEY='iterion.activeRun.v1';
  const ACTIVE_MODE_KEY='iterion.activeRunMode.v1';
  const LATEST_RUN_KEY='iterion.latestRun.v9';
  const TUTORIAL_KEY='iterion.tutorialChoice.v1';
  const PROTECTED_KEYS=new Set([ACTIVE_RUN_KEY,ACTIVE_MODE_KEY,LATEST_RUN_KEY,TUTORIAL_KEY]);
  const scopedKey=(root,key)=>root.MonoidProfile?.storageKey?.(key)||key;
  const protectedKeys=root=>new Set([...PROTECTED_KEYS,...[...PROTECTED_KEYS].map(key=>scopedKey(root,key))]);
  const PRESETS=Object.freeze({
    classic14:Object.freeze({id:'classic14',mode:'classic',round:13,generation:2,score:0,best:57863119300,coins:165,inflation:8,endless:false,powerGeneration:2,sourceRunId:'mu66e4fp-116me8o'}),
    quantumNetwork:Object.freeze({id:'quantumNetwork',mode:'classic',round:13,generation:2,score:0,best:57863119300,coins:165,inflation:8,endless:false,powerGeneration:2,sourceRunId:'mu66e4fp-116me8o'}),
    knotMarket:Object.freeze({id:'knotMarket',mode:'classic',round:13,generation:2,score:0,best:57863119300,coins:165,inflation:8,endless:false,powerGeneration:2,sourceRunId:'mu66e4fp-116me8o'}),
    infinite16:Object.freeze({id:'infinite16',mode:'classic',round:15,generation:3,score:125000000000,best:610000000000,coins:142,inflation:9,endless:true,powerGeneration:3}),
    german9Endless:Object.freeze({id:'german9Endless',mode:'classic',round:15,generation:2,score:0,best:2.1114853892231e36,coins:35,inflation:9,endless:true,powerGeneration:2,sourceRunId:'mudyrg2r-1960frf'}),
    germanPeaksR40:Object.freeze({id:'germanPeaksR40',mode:'peaks',round:39,generation:3,score:0,best:3.124543299482781e30,coins:80,inflation:15,endless:true,powerGeneration:3,sourceRunId:'mve9wej9-1hqze01'}),
    klausOuroboros:Object.freeze({id:'klausOuroboros',mode:'classic',round:48,generation:3,score:0,best:5.619772630459988e45,coins:163,inflation:16,endless:true,powerGeneration:3,sourceRunId:'mv1hi61f-r68xcg'})
  });

  const REAL_CLASSIC14=Object.freeze({
    seed:2248371096,
    runId:'mu66e4fp-116me8o',
    hand:Object.freeze(['g2-d0-2','g2-d0-1','g2-d1-3','g2-d1-1','g2-d1-5']),
    pieces:Object.freeze([
      ['d3-3',22,18,1,0],['d3-5',22,22,1,0],['d3-6',22,16,3,0],['d4-5',18,24,0,0],['d5-6',18,14,0,0],
      ['d1-4',14,24,0,0],['d1-3',12,24,3,0],['d0-4',18,20,1,0],['d2-5',14,14,0,3],['d2-2',12,14,1,3],
      ['d2-3',12,18,1,2],['d2-4',10,15,2,3],['d4-4',6,14,1,1],['d0-3',16,20,2,3],['d3-4',24,19,0,0],
      ['d4-6',6,12,3,0],['d2-6',6,6,1,0],['d1-2',8,4,2,0],['d0-5',16,18,3,3],['d1-1',10,4,0,0],
      ['d1-5',14,4,0,0],['d5-5',18,4,0,0],['d6-6',22,10,1,0],['d0-2',12,10,1,0],['d0-1',12,8,3,0],
      ['d0-0',14,8,1,0],['d0-6',10,10,2,3],['d1-6',10,24,2,0],['g2-d5-6',22,6,1,0],['g2-d3-5',24,4,2,2]
    ]),
    wins:Object.freeze([
      {round:1,target:20,output:24,turn:2,placements:2,reward:4,machineSize:2,setSize:28,setGeneration:1,upgradeCoins:0,anchor:{a:3,b:5},upgradeTier:0},
      {round:2,target:100,output:135,turn:3,placements:1,reward:4,machineSize:3,setSize:28,setGeneration:1,upgradeCoins:0,anchor:{a:3,b:6},upgradeTier:0},
      {round:3,target:500,output:1155,turn:6,placements:3,reward:4,machineSize:6,setSize:28,setGeneration:1,upgradeCoins:0,anchor:{a:1,b:4},upgradeTier:0},
      {round:4,target:2500,output:133455,turn:9,placements:3,reward:4,machineSize:9,setSize:28,setGeneration:1,upgradeCoins:0,anchor:{a:2,b:5},upgradeTier:3},
      {round:5,target:10000,output:265082,turn:10,placements:1,reward:4,machineSize:10,setSize:28,setGeneration:1,upgradeCoins:3,anchor:{a:2,b:2},upgradeTier:3},
      {round:6,target:50000,output:416959,turn:11,placements:1,reward:4,machineSize:11,setSize:28,setGeneration:1,upgradeCoins:3,anchor:{a:2,b:3},upgradeTier:2},
      {round:7,target:250000,output:2844170,turn:12,placements:1,reward:4,machineSize:12,setSize:28,setGeneration:1,upgradeCoins:3,anchor:{a:2,b:4},upgradeTier:3},
      {round:8,target:1000000,output:3856690,turn:13,placements:1,reward:4,machineSize:13,setSize:28,setGeneration:1,upgradeCoins:3,anchor:{a:4,b:4},upgradeTier:1},
      {round:9,target:5000000,output:11014154385,turn:14,placements:1,reward:4,machineSize:14,setSize:28,setGeneration:1,upgradeCoins:3,anchor:{a:0,b:3},upgradeTier:3},
      {round:10,target:25000000,output:13677371394,turn:19,placements:5,reward:3,machineSize:19,setSize:28,setGeneration:1,upgradeCoins:52,anchor:{a:0,b:5},upgradeTier:3},
      {round:11,target:100000000,output:149511656,turn:26,placements:7,reward:3,machineSize:26,setSize:28,setGeneration:1,upgradeCoins:73,anchor:{a:0,b:0},upgradeTier:0},
      {round:12,target:500000000,output:57863119300,turn:27,placements:1,reward:4,machineSize:27,setSize:28,setGeneration:1,upgradeCoins:12,anchor:{a:0,b:6},upgradeTier:3},
      {round:13,target:2500000000,output:19914158600,turn:30,placements:3,reward:4,machineSize:30,setSize:56,setGeneration:2,upgradeCoins:32,anchor:{a:3,b:5},upgradeTier:2}
    ]),
    circuitRanks:Object.freeze({'d3-3':4,'d4-5':2,'d2-2':5}),
    circuitSignatures:Object.freeze([
      '[["d1-3","d1-4"],["d1-3","d2-3"],["d1-4","d4-5"],["d2-2","d2-3"],["d2-2","d2-5"],["d2-5","d5-6"],["d3-3","d3-5"],["d3-3","d3-6"],["d3-5","d4-5"],["d3-6","d5-6"]]',
      '[["d0-3","d0-4"],["d0-3","d2-3"],["d0-4","d4-5"],["d1-3","d1-4"],["d1-3","d2-3"],["d1-4","d4-5"]]',
      '[["d0-3","d0-5"],["d0-3","d2-3"],["d0-5","d2-5"],["d2-2","d2-3"],["d2-2","d2-5"]]',
      '[["d0-1","d0-2"],["d0-1","d1-1"],["d0-2","d2-2"],["d1-1","d1-2"],["d1-2","d2-6"],["d2-2","d2-4"],["d2-4","d4-4"],["d2-6","d4-6"],["d4-4","d4-6"]]',
      '[["d0-2","d0-6"],["d0-2","d2-2"],["d0-6","d4-6"],["d2-2","d2-4"],["d2-4","d4-4"],["d4-4","d4-6"]]',
      '[["d0-1","d0-2"],["d0-1","d1-1"],["d0-2","d2-2"],["d1-1","d1-5"],["d1-5","d5-5"],["d2-2","d2-5"],["d2-5","d5-6"],["d3-6","d5-6"],["d3-6","d6-6"],["d5-5","g2-d3-5"],["d6-6","g2-d5-6"],["g2-d3-5","g2-d5-6"]]'
    ])
  });

  const REAL_GERMAN9_ENDLESS=Object.freeze({
    seed:2731076043,
    runId:'mudyrg2r-1960frf',
    rngState:1214970712,
    hand:Object.freeze(['g2-d1-6','g2-d0-5','g2-d0-6','g2-d1-2','g2-d4-5']),
    reserve:Object.freeze(['g2-d1-5','g2-d0-2','g2-d1-4','g2-d0-0','g2-d4-6','g2-d5-5','g2-d1-3','g2-d2-4','g2-d5-6','g2-d1-1','g2-d0-1','g2-d6-6','g2-d2-6','g2-d3-4','g2-d0-4','g2-d3-6','g2-d0-3','g2-d2-2']),
    pieces:Object.freeze([
      ['d2-2',16,14,1,0],['d2-3',16,18,1,0],['d3-4',14,20,2,0],['d2-5',16,12,3,0],['d5-5',12,10,0,0],
      ['d4-4',8,20,0,2],['d5-6',13,8,3,0],['d0-2',12,14,0,0],['d0-4',12,16,1,0],['d3-5',9,12,0,2],
      ['d6-6',13,6,0,3],['d0-5',11,16,3,0],['d4-5',7,22,3,0],['d3-3',7,12,1,2],['d1-6',19,6,1,3],
      ['d4-6',12,26,1,0],['d2-6',11,8,0,3],['d1-1',19,2,1,0],['d3-6',8,17,2,2],['d1-2',10,8,1,0],
      ['d0-1',16,4,0,0],['d1-3',20,2,3,0],['d0-6',16,6,1,3],['d1-4',22,5,0,0],['d1-5',10,6,3,0],
      ['d0-0',14,4,1,3],['d0-3',24,0,1,0],['d2-4',24,23,0,0],['g2-d3-3',18,2,0,0],['g2-d3-5',12,22,1,0],
      ['g2-d4-4',28,7,1,3],['g2-d2-3',14,2,0,3],['g2-d2-5',12,2,1,3]
    ]),
    wins:Object.freeze([
      {round:1,target:20,output:31,turn:4,placements:4,reward:3,machineSize:4,setSize:28,setGeneration:1,upgradeCoins:0,anchor:{a:2,b:5},upgradeTier:0},
      {round:2,target:100,output:700,turn:6,placements:2,reward:4,machineSize:6,setSize:28,setGeneration:1,upgradeCoins:0,anchor:{a:4,b:4},upgradeTier:2},
      {round:3,target:500,output:522,turn:9,placements:3,reward:4,machineSize:9,setSize:28,setGeneration:1,upgradeCoins:4,anchor:{a:0,b:4},upgradeTier:0},
      {round:4,target:2500,output:21200,turn:10,placements:1,reward:4,machineSize:10,setSize:28,setGeneration:1,upgradeCoins:0,anchor:{a:3,b:5},upgradeTier:2},
      {round:5,target:10000,output:413636,turn:11,placements:1,reward:4,machineSize:11,setSize:28,setGeneration:1,upgradeCoins:2,anchor:{a:6,b:6},upgradeTier:3},
      {round:6,target:50000,output:318150,turn:14,placements:3,reward:4,machineSize:14,setSize:28,setGeneration:1,upgradeCoins:7,anchor:{a:3,b:3},upgradeTier:2},
      {round:7,target:250000,output:10654572,turn:15,placements:1,reward:4,machineSize:15,setSize:28,setGeneration:1,upgradeCoins:3,anchor:{a:1,b:6},upgradeTier:3},
      {round:8,target:1000000,output:11472672,turn:17,placements:2,reward:4,machineSize:17,setSize:28,setGeneration:1,upgradeCoins:5,anchor:{a:2,b:6},upgradeTier:3},
      {round:9,target:5000000,output:11472672,turn:18,placements:1,reward:4,machineSize:18,setSize:28,setGeneration:1,upgradeCoins:3,anchor:{a:1,b:1},upgradeTier:0},
      {round:10,target:25000000,output:131619600,turn:19,placements:1,reward:4,machineSize:19,setSize:28,setGeneration:1,upgradeCoins:2,anchor:{a:3,b:6},upgradeTier:2},
      {round:11,target:100000000,output:26284203132,turn:23,placements:4,reward:3,machineSize:23,setSize:28,setGeneration:1,upgradeCoins:12,anchor:{a:0,b:6},upgradeTier:3},
      {round:12,target:500000000,output:23381539304,turn:26,placements:3,reward:4,machineSize:26,setSize:28,setGeneration:1,upgradeCoins:9,anchor:{a:0,b:0},upgradeTier:3},
      {round:13,target:2500000000,output:189084316162589900,turn:31,placements:5,reward:3,machineSize:31,setSize:56,setGeneration:2,upgradeCoins:15,anchor:{a:4,b:4},upgradeTier:3},
      {round:14,target:10000000000,output:7144862227892834000,turn:32,placements:1,reward:4,machineSize:32,setSize:56,setGeneration:2,upgradeCoins:3,anchor:{a:2,b:3},upgradeTier:3},
      {round:15,target:50000000000,output:2.1114853892231e36,turn:33,placements:1,reward:4,machineSize:33,setSize:56,setGeneration:2,upgradeCoins:3,anchor:{a:2,b:5},upgradeTier:3}
    ]),
    circuitRanks:Object.freeze({'d2-2':2,'d5-5':2,'d6-6':5}),
    circuitSignatures:Object.freeze([
      '[["d0-2","d0-4"],["d0-2","d2-2"],["d0-4","d3-4"],["d2-2","d2-3"],["d2-3","d3-4"]]',
      '[["d0-2","d0-5"],["d0-2","d2-2"],["d0-5","d3-5"],["d2-2","d2-5"],["d2-5","d5-5"],["d3-5","d5-5"]]',
      '[["d0-1","d0-6"],["d0-1","d1-1"],["d0-6","d6-6"],["d1-1","d1-6"],["d1-6","d6-6"]]',
      '[["d0-2","d0-4"],["d0-2","d0-5"],["d0-4","d3-4"],["d0-5","d3-5"],["d3-3","d3-5"],["d3-3","g2-d3-5"],["d3-4","d4-4"],["d4-4","d4-5"],["d4-5","g2-d3-5"]]',
      '[["d1-1","d1-3"],["d1-1","d1-6"],["d1-2","d1-5"],["d1-2","d2-6"],["d1-3","g2-d3-3"],["d1-5","g2-d2-5"],["d1-6","d6-6"],["d2-6","d6-6"],["g2-d2-3","g2-d2-5"],["g2-d2-3","g2-d3-3"]]'
    ])
  });

  // Reconstructed from MONOID_PLAYTEST_v0.73.0_B-0XGLJP1.txt, run 13/13 (#29).
  // Positions include every recorded board-expansion offset and stop at R49, before T85 FIRE.
  // The text export does not contain the RNG state, full event archive or HINGE alternate placement.
  const REAL_KLAUS_OUROBOROS=Object.freeze({
    seed:1643080912,runId:'mv1hi61f-r68xcg',board:[45,60],
    bestExact:'5619772630459987517896604029846414363600277946',
    pieces:Object.freeze([
      ['d5-5',19,27,0,0],['d1-5',20,23,1,0],['d1-3',20,21,3,0],['d3-5',23,29,3,0],
      ['d4-5',17,29,3,0],['d3-6',23,31,1,0],['d4-6',23,37,3,0],['d4-4',16,31,0,0],
      ['d2-4',21,39,0,0],['d3-3',19,17,0,0],['d2-5',19,39,2,0],['d5-6',15,39,3,0],
      ['d1-4',12,31,0,0],['d0-3',25,17,2,0],['d1-6',13,35,0,3],['d1-1',10,30,1,2],
      ['d0-0',25,19,1,0],['d2-3',15,17,0,0],['d1-2',11,35,1,3],['d0-1',27,17,0,0],
      ['d2-6',11,39,1,3],['d2-2',13,16,1,0],['d6-6',10,43,0,3],['d0-2',13,12,1,0],
      ['d0-5',25,15,3,0],['d0-4',15,12,0,0],['d0-6',16,43,2,3],['d3-4',20,15,3,0],
      ['g2-d1-2',13,22,3,0],['g2-d1-6',10,28,3,0],['g2-d0-3',18,43,0,3],['g2-d5-6',8,45,3,0],
      ['g2-d1-5',8,32,1,0],['g2-d1-3',11,22,2,3],['g2-d3-6',9,20,2,3],['g2-d3-5',10,47,2,0],
      ['g2-d2-6',7,16,1,3],['g2-d2-2',7,12,1,3],['g2-d4-5',8,38,3,0],['g2-d0-6',14,26,2,3],
      ['g2-d2-3',14,47,2,3],['g2-d0-2',11,12,2,3],['g2-d2-5',16,47,0,3],['g2-d5-5',20,46,1,3],
      ['g2-d1-4',20,9,1,3],['g2-d2-4',6,40,0,3],['g2-d0-0',13,10,0,0],['g2-d6-6',25,33,1,0],
      ['g2-d4-4',20,30,1,0],['g2-d0-4',20,36,3,3],['g2-d1-1',22,9,0,0],['g2-d3-4',25,29,0,3],
      ['g2-d4-6',27,31,1,3],['g2-d0-5',29,13,2,0],['g2-d0-1',31,15,1,0],['g2-d3-3',22,43,0,0],
      ['g3-d3-5',22,50,2,3],['g3-d1-6',26,9,3,0],['g3-d6-6',28,7,0,0],['g3-d2-5',4,40,3,3],
      ['g3-d3-4',24,50,0,0],['g3-d4-4',28,49,1,3],['g3-d5-6',34,7,2,0],['g3-d5-5',36,6,1,0],
      ['g3-d0-0',13,8,0,0],['g3-d1-5',36,12,3,0],['g3-d1-4',28,45,1,3],['g3-d1-1',34,14,0,0],
      ['g3-d2-4',32,51,2,3],['g3-d0-2',34,53,2,3],['g3-d4-5',4,45,0,3],['g3-d2-6',32,49,3,3],
      ['g3-d1-3',28,43,2,3],['g3-d3-6',32,43,1,3],['g3-d3-3',31,41,0,3],['g3-d2-3',35,39,2,3],
      ['g3-d2-2',37,38,1,3],['g3-d1-2',36,16,0,3],['g3-d0-5',38,4,2,3],['g3-d0-4',4,49,3,3],
      ['g3-d0-1',4,51,0,3],['g3-d0-3',23,47,3,3],['g3-d0-6',26,3,1,0],['g3-d4-6',28,53,1,3]
    ])
  });

  // Rebuilt from B-0F583TI / Run #20: 84 placed tiles immediately before T85 R40.7.
  // Debug text supplies physical placements and geometry, not full RNG or replay history.
  const REAL_GERMAN_PEAKS_R40=Object.freeze({
    seed:3250028449,runId:'mve9wej9-1hqze01',board:[42,56],
    lastTileId:'g3-d0-3',lastPlacement:{x:8,y:46,z:0,rr:0},
    lastScoreExact:'1427949251779793771488536',
    bestExact:'3124543299482781270758835599061',
    pieces:Object.freeze('d4-4,20,30,0|d2-4,24,28,1|d2-5,24,26,3|d5-5,22,22,0|d5-6,22,20,2|d6-6,16,20,0|d1-6,12,20,0|d1-2,12,22,1|d4-6,18,30,1|d2-3,12,26,1|d3-3,12,30,1|d3-4,12,34,1|d3-6,18,36,3|d3-5,18,38,2|d0-5,20,24,0|d0-6,18,24,3|d0-4,18,26,1|d0-2,16,24,2|d4-5,12,38,0|d0-1,12,16,1|d2-6,18,16,1|d2-2,18,12,1|d1-5,28,22,2|d1-1,28,18,1|d1-4,28,16,2|d1-3,8,31,0|d0-3,20,40,3|d0-0,12,14,0|g2-d3-4,24,14,1|g2-d2-3,24,10,1|adapter-endless-1,20,12,0|g2-d1-1,6,30,1|g2-d4-5,24,18,1|g2-d4-4,22,32,0|g2-d0-2,14,16,0|g2-d1-5,6,28,3|g2-d2-2,16,10,0|g2-d2-4,28,32,2|g2-d2-5,28,34,1|g2-d1-3,30,19,0|g2-d1-6,28,24,1|g2-d2-6,28,30,3|g2-d3-3,34,18,1|g2-d1-2,16,6,1|g2-d3-5,34,22,0|g2-d3-6,34,16,0|g2-d0-4,8,36,0|g2-d0-0,12,12,0|g2-d5-6,28,38,2|g2-d1-4,14,6,2|g2-d4-6,12,8,2|g2-d6-6,8,8,1|g2-d5-5,4,24,0|g2-d0-3,34,12,1|g2-d0-5,8,22,1|g2-d0-6,10,12,3|g2-d0-1,28,12,1|g3-d4-6,6,12,3|g3-d0-1,4,34,0|g3-d2-6,30,30,0|g3-d1-6,34,32,3|g3-d1-1,34,34,1|g3-d2-4,6,16,3|g3-d1-2,34,38,1|g3-d4-5,2,22,1|g3-d2-5,6,18,2|g3-d1-5,32,38,2|g3-d6-6,38,15,1|g3-d2-2,36,40,0|g3-d3-5,38,24,3|g3-d3-3,38,26,1|g3-d3-6,38,30,1|g3-d0-4,8,38,0|g3-d5-5,2,16,1|g3-d5-6,38,36,3|g3-d2-3,37,42,1|g3-d0-6,38,11,1|g3-d0-0,10,14,1|g3-d1-4,0,20,1|g3-d1-3,35,46,0|g3-d4-4,10,40,0|g3-d3-4,10,44,3|g3-d0-2,40,42,3|g3-d0-5,0,14,0'.split('|').map(row=>{const[id,x,y,rr]=row.split(',');return[id,+x,+y,+rr]})),
    cores:Object.freeze('core-peaks-north-2,relay,1,UL,14,26|core-peaks-north-3,relay,1,LU,26,26|core-peaks-north-4,distributor,1,UR,20,22|core-peaks-south-1,distributor,2,L,26,28|core-peaks-south-2,relay,1,URLD,14,36|core-peaks-south-4,reservoir,1,U,20,32|core-peaks-stage-2,conductor,1,LUR,26,14|core-peaks-stage-3,conductor,1,LR,26,12|core-peaks-stage-4,relay,1,UDL,14,10|core-peaks-stage-5,distributor,1,DRL,14,8|core-peaks-stage-6,distributor,1,LUD,20,10|core-peaks-stage-7,conductor,2,ULR,8,14|core-peaks-stage-8,relay,1,LUD,8,48|core-peaks-stage-9,relay,1,LU,32,32|core-peaks-stage-10,conductor,1,RULD,32,4|core-peaks-stage-11,reservoir,1,RUDL,32,14|core-peaks-stage-12,distributor,1,ULR,8,52|core-peaks-stage-13,conductor,1,DLRU,2,28|core-peaks-stage-14,distributor,1,D,26,0'.split('|').map(row=>{const[id,archetype,level,ports,x,y]=row.split(',');return{id,archetype,level:+level,ports:ports.split(''),x:+x,y:+y,size:2,kind:id.includes('north-4')||id.includes('south-4')?'peak':'core',peak:id.includes('north-4')||id.includes('south-4')}})),
    voids:Object.freeze('14,18|26,18|14,28|26,36|16,40|30,14|16,14|30,28|28,42|14,42|30,12|16,12|32,44|8,20|8,34|32,26|6,8|6,46|20,8|34,8|22,34|6,22|34,24|6,36|34,42|16,26|32,10|12,44|22,48|8,6|36,48|6,6|22,6|34,28|36,6|36,30|22,50|4,50|24,4|20,50|4,22|22,4|8,4|36,50|4,52|38,52|38,2|2,36|2,34|2,20|2,50|18,52|40,16|40,0|0,0|40,18'.split('|').map((row,i)=>{const[x,y]=row.split(',');return{id:'qa-peaks-void-'+i,x:+x,y:+y,size:2,kind:'void'}})),
    ranks:Object.freeze({'d5-5':4,'d2-5':2,'d6-6':2,'g2-d3-4':2,'d2-4':2,'g2-d0-2':3,'g3-d1-5':2,'d4-5':1,'g2-d0-6':1})
  });

  const clone=value=>JSON.parse(JSON.stringify(value));
  const powerForGeneration=generation=>Math.min(4,Math.max(1,generation));
  function makeSet(maxGeneration=1){
    const out=[];
    for(let a=0;a<=6;a++)for(let b=a;b<=6;b++)out.push({id:`d${a}-${b}`,a,b,upgrade:0,source:'base'});
    for(let generation=2;generation<=maxGeneration;generation++)for(let a=0;a<=6;a++)for(let b=a;b<=6;b++)out.push({id:`g${generation}-d${a}-${b}`,a,b,upgrade:0,source:'power-set',generation,powerMultiplier:powerForGeneration(generation)});
    return out
  }
  function pieceSpecs(generation){
    const p=(a,b)=>`g${generation}-d${Math.min(a,b)}-${Math.max(a,b)}`;
    return[
      ['d1-2',6,26,0],['d2-3',10,26,0],['d3-4',14,26,0],['d4-5',18,26,0],['d5-6',22,26,0],
      ['d1-6',26,24,1],['d1-5',26,22,3],[p(5,6),26,18,3],[p(6,6),26,14,3],[p(2,6),24,10,0],['d0-2',20,10,0],
      ['d1-4',4,26,1],['d4-4',4,30,1],[p(4,6),4,34,1],
      ['d0-4',16,22,1],['d0-5',16,20,3],['d5-5',16,16,3],[p(2,5),14,12,0],[p(1,2),10,12,0]
    ]
  }
  function winHistory(count){return Array.from({length:count},(_,i)=>({round:i+1,target:0,output:0,turn:(i+1)*4,placements:4,reward:3,machineSize:Math.min(19,i+1)}))}
  function handIds(preset){
    return preset.endless?[`g3-d1-1`,`g3-d3-6`,`d0-3`,`g2-d1-5`,`d4-6`]:[`g2-d1-1`,`d3-6`,`d0-3`,`g2-d1-5`,`d4-6`]
  }
  function applyPreset(game,engine,presetId){
    const preset=PRESETS[presetId];if(!preset)throw new Error(`Unknown MONOID QA preset: ${presetId}`);
    if(!game?.exportState||!game?.restoreState)throw new Error('MONOID game state API required');
    const saved=game.exportState(),s=saved.state,set=makeSet(preset.generation),byId=new Map(set.map(tile=>[tile.id,tile]));

    if(presetId==='germanPeaksR40'){
      const source=REAL_GERMAN_PEAKS_R40;
      set.push({id:'adapter-endless-1',a:2,b:3,source:'adapter',upgrade:0});
      byId.set('adapter-endless-1',set[set.length-1]);
      const ids=source.pieces.map(spec=>spec[0]);
      if(ids.length!==84||new Set(ids).size!==84)throw new Error('Germán R40 must have 84 unique tile IDs');
      const ranks={'d0-1':3,'d0-3':3,'d1-1':3,'d1-4':3,'d2-2':3,'d2-6':3,'d4-5':3,
        'g2-d0-2':3,'g2-d0-3':3,'g2-d0-4':3,'g2-d0-5':3,'g2-d1-2':3,'g2-d1-4':3,
        'g2-d1-5':3,'g2-d2-2':3,'g2-d2-3':3,'g2-d2-6':1,'g2-d3-4':3,'g2-d4-5':3,'g2-d4-6':3,
        'g2-d5-5':3,'g2-d6-6':1,'g3-d2-3':3,'g3-d0-0':3,'g3-d0-4':3,'g3-d3-3':2,'g3-d3-6':3,
        'g3-d5-6':2,'g3-d6-6':1};
      for(const[id,level]of Object.entries(ranks))if(byId.has(id))byId.get(id).upgrade=level;
      s.set=set;s.setGeneration=3;s.pieces=source.pieces.map(([id,x,y,rr],i)=>({id:i+1,tile:clone(byId.get(id)),x,y,rr}));
      s.placedTileIds=[...ids];s.reserve=[];s.hand=[clone(byId.get(source.lastTileId)),null,null,null,null];
      s.round=39;s.roundTurn=6;s.turn=84;s.idc=84;s.score=Number(source.lastScoreExact);s.scoreExact=source.lastScoreExact;
      s.best=Number(source.bestExact);s.bestExact=source.bestExact;s.coins=80;s.inflation=15;
      s.wins=Array.from({length:39},(_,i)=>({round:i+1}));s.events=[{type:'qa-preset',preset:preset.id,sourceRunId:source.runId,sourceBatchId:'B-0F583TI',round:40,phase:'endless',reconstructed:true}];
      s.running=false;s.cleared=false;s.blocked=false;s.needsReroll=false;s.failureReason=null;
      s.extraPlacements=0;s.upgradeCoinsClaimed=[];s.roundUpgradeCoins=18;s.undoFrame=null;s.ouroborosRebuilds=[];
      s.anchorId='g3-d0-0';s.freeReroll=1;s.consumables={move:0,reroll:0,undo:0};s.roundZero={drawn:0,placed:0,endHand:0};
      s.doubleDoubleTileId='g2-d4-4';s.doubleEchoTileId='d4-4';s.tripleDoubleTileId='d6-6';
      s.zeroPortTileIds=['g2-d0-2','d0-3'];s.quantumPortTileIds=['d0-5','g2-d0-3'];
      s.longLineTileId='d2-3';s.overloadTileId='d5-5';s.foundationTileId='d2-4';
      s.mods=['long-run'];s.circuitRanks=clone(source.ranks);s.circuitSignatures=[];
      s.pendingCircuit=null;s.pendingModPlacement=null;s.nextShopType='none';s.intermissionResolved=true;
      s.shopOpen=false;s.shopType=null;s.shopOffers=[];s.marketBuys=[];s.shopTileOffers=[];s.shopTileOfferGeneration=null;
      s.standardComplete=true;s.endlessMode=true;s.endlessStartedRound=16;s.ouroborosMode=false;s.ouroborosPending=false;s.ouroborosFiresUsed=0;
      s.ouroborosStartedRound=null;s.ouroborosBoardSize=null;s.systemStrain=54;s.endlessLongRunActivations=7;s.boardStage=14;s.marketCount=13;
      s.foundationAssignedMarket=7;s.foundationLastPayoutMarket=13;
      s.cores=clone(source.cores);s.voids=clone(source.voids);s.coreProgressMilestones=['discover:2','discover:3','discover:4','discover:5',...Array.from({length:9},(_,i)=>'endless-growth:'+(i+6)),'upgrade:10','upgrade:13'];
      s.seed=source.seed;s.rngState=source.seed|0;s.runId='qa-'+source.runId+'-pre-ouroboros';s.startedAt='2026-10-19T08:00:00.000Z';
      s.gameMode='peaks';s.tileSerial=0;delete s.scoringModel;delete s.scoringFormula;
      if(!game.restoreState(saved))throw new Error('Could not restore Germán Peaks R40 QA checkpoint');
      return game
    }

    if(presetId==='klausOuroboros'){
      const source=REAL_KLAUS_OUROBOROS,ids=source.pieces.map(spec=>spec[0]);
      if(ids.length!==84||new Set(ids).size!==84)throw new Error('Klaus Ouroboros needs 84 unique physical tiles');
      for(const[id,,,,upgrade]of source.pieces){
        const tile=byId.get(id);if(!tile)throw new Error(`Missing Klaus physical tile ${id}`);
        tile.upgrade=upgrade
      }
      s.set=set;s.setGeneration=3;
      s.pieces=source.pieces.map(([id,x,y,rr],index)=>({id:index+1,tile:clone(byId.get(id)),x,y,rr}));
      s.placedTileIds=ids;s.hand=[];s.reserve=[];s.round=48;s.roundTurn=0;s.turn=84;s.idc=84;s.rootRR=0;
      s.score=0;s.scoreExact='0';s.best=Number(source.bestExact);s.bestExact=source.bestExact;s.coins=163;s.inflation=16;
      // The debug confirms 48 clears, but does not export full authoritative win records.
      s.wins=Array.from({length:48},(_,index)=>({round:index+1}));
      s.events=[{type:'qa-preset',preset:preset.id,round:49,mode:'classic',sourceRunId:source.runId,sourceBatchId:'B-0XGLJP1'}];
      s.running=false;s.cleared=false;s.blocked=false;s.needsReroll=false;s.failureReason=null;
      s.extraPlacements=0;s.upgradeCoinsClaimed=[];s.roundUpgradeCoins=0;s.undoFrame=null;s.ouroborosRebuilds=[];
      s.anchorId='g3-d4-6';s.freeReroll=0;s.consumables={move:0,reroll:0,undo:0};s.roundZero={drawn:0,placed:0,endHand:0};
      s.doubleDoubleTileId='g2-d6-6';s.doubleEchoTileId=null;s.tripleDoubleTileId='g3-d6-6';
      s.zeroPortTileIds=['d0-3','d0-6'];s.parityExchangeTileId=null;s.cornerTileId=null;
      s.longLineTileId=null;s.overloadTileId='d3-3';s.recallTileId='g2-d0-5';
      s.pairTileId='g2-d0-0';s.bridgeTileId='d5-5';s.pivotTileId=null;s.brokerTileId=null;
      s.hingeTileId='g2-d2-5';s.hingeState=null;s.bankTileId='d2-2';s.foundationTileId=null;s.knotTileId=null;s.mintTileId=null;
      s.mods=['long-run'];s.circuitRanks={'d2-2':2,'g2-d6-6':1,'g3-d4-4':3};s.circuitSignatures=[];
      s.pendingCircuit=null;s.pendingModPlacement=null;s.nextShopType='none';s.intermissionResolved=true;
      s.shopOpen=false;s.shopType=null;s.shopOffers=[];s.marketBuys=[];s.shopTileOffers=[];s.shopTileOfferGeneration=null;
      s.standardComplete=true;s.endlessMode=true;s.endlessStartedRound=16;s.ouroborosMode=true;
      s.ouroborosStartedRound=48;s.ouroborosBoardSize=[...source.board];s.systemStrain=49;
      s.endlessLongRunActivations=7;s.boardStage=16;s.marketCount=16;
      s.seed=source.seed;s.rngState=source.seed|0;s.runId=`qa-${source.runId}-ouroboros`;
      s.startedAt='2026-10-09T00:00:00.000Z';s.tileSerial=0;s.gameMode='classic';
      delete s.scoringModel;delete s.scoringFormula;
      if(!game.restoreState(saved))throw new Error('Could not restore Klaus Ouroboros QA checkpoint');
      return game
    }

    if(presetId==='german9Endless'){
      const source=REAL_GERMAN9_ENDLESS;
      for(const[id,,, ,upgrade]of source.pieces){const tile=byId.get(id);if(!tile)throw new Error(`Missing Germán Run #9 tile ${id}`);tile.upgrade=upgrade||0}
      const placedIds=source.pieces.map(spec=>spec[0]),hands=source.hand.map(id=>byId.get(id)),reserve=source.reserve.map(id=>byId.get(id));
      if(hands.some(tile=>!tile)||reserve.some(tile=>!tile))throw new Error('Germán Run #9 Endless fixture has missing physical tiles');
      const activeIds=[...placedIds,...source.hand,...source.reserve];if(new Set(activeIds).size!==activeIds.length)throw new Error('Germán Run #9 Endless fixture duplicates a physical tile');
      const finalOffsetForPiece=index=>index<9?[6,8]:index<14?[5,6]:index<18?[3,4]:index<26?[2,2]:[0,0];
      s.set=set;s.setGeneration=2;s.pieces=source.pieces.map(([id,x,y,rr],index)=>{const[offsetX,offsetY]=finalOffsetForPiece(index);return{id:index+1,tile:clone(byId.get(id)),x:x+offsetX,y:y+offsetY,rr}});
      s.placedTileIds=placedIds.slice();s.hand=hands.map(clone);s.reserve=reserve.map(clone);
      s.round=15;s.roundTurn=0;s.turn=33;s.idc=33;s.rootRR=0;s.score=0;s.best=2.1114853892231e36;s.coins=35;s.inflation=9;
      s.wins=clone(source.wins);s.events=[
        {type:'qa-preset',preset:preset.id,round:16,mode:'classic',sourceRunId:source.runId},
        {type:'endless-start',afterRound:15,nextRound:16,target:250000000000},
        {type:'stage-start',stage:6,round:16,phase:'endless',coins:35,inflation:9,available:23,board:[30,40],handSize:5,freeReroll:1,setGeneration:2}
      ];
      s.running=false;s.cleared=false;s.blocked=false;s.needsReroll=false;s.failureReason=null;s.extraPlacements=0;s.upgradeCoinsClaimed=[];s.roundUpgradeCoins=0;s.undoFrame=null;
      s.anchorId='g2-d2-5';s.freeReroll=1;s.consumables={move:0,reroll:0,undo:0};s.roundZero={drawn:2,placed:0,endHand:0};
      s.doubleDoubleTileId=null;s.doubleEchoTileId=null;s.tripleDoubleTileId=null;s.zeroPortTileIds=['d0-3'];s.parityExchangeTileId=null;s.cornerTileId=null;s.longLineTileId=null;s.overloadTileId=null;s.recallTileId=null;s.pairTileId=null;
      s.bridgeTileId='d5-6';s.pivotTileId=null;s.brokerTileId='d3-4';s.hingeTileId=null;s.bankTileId=null;s.foundationTileId='d4-5';s.knotTileId=null;s.mintTileId=null;s.mods=[];
      s.circuitRanks=clone(source.circuitRanks);s.circuitSignatures=clone(source.circuitSignatures);s.pendingCircuit=null;s.pendingModPlacement=null;
      s.nextShopType='none';s.intermissionResolved=true;s.shopOpen=false;s.shopType=null;s.shopOffers=[];s.marketBuys=[];s.shopTileOffers=[];s.shopTileOfferGeneration=null;
      s.standardComplete=true;s.endlessMode=true;s.endlessStartedRound=16;s.systemStrain=0;s.endlessLongRunActivations=0;s.boardStage=5;
      s.marketCount=5;s.foundationAssignedMarket=4;s.mintPaidRound=null;
      s.seed=source.seed;s.rngState=source.rngState;s.runId=`qa-${source.runId}-endless`;s.startedAt='2026-09-23T00:00:00.000Z';s.tileSerial=0;s.gameMode='classic';delete s.scoringModel;delete s.scoringFormula;
      if(!game.restoreState(saved))throw new Error('Could not restore Germán Run #9 Endless fixture');
      return game
    }

    if(presetId==='classic14'||presetId==='quantumNetwork'||presetId==='knotMarket'){
      for(const[id,,, ,upgrade]of REAL_CLASSIC14.pieces){const tile=byId.get(id);if(!tile)throw new Error(`Missing real QA tile ${id}`);tile.upgrade=upgrade||0}
      const placedIds=REAL_CLASSIC14.pieces.map(spec=>spec[0]),hands=REAL_CLASSIC14.hand.map(id=>byId.get(id));
      if(hands.some(tile=>!tile))throw new Error('Real Classic R14 QA fixture has an incomplete hand');
      const unavailable=new Set([...placedIds,...REAL_CLASSIC14.hand]);
      s.set=set;s.setGeneration=2;s.pieces=REAL_CLASSIC14.pieces.map(([id,x,y,rr],index)=>({id:index+1,tile:clone(byId.get(id)),x,y,rr}));
      s.placedTileIds=placedIds.slice();s.hand=hands.map(clone);s.reserve=set.filter(t=>!unavailable.has(t.id)).map(clone);
      s.round=13;s.roundTurn=0;s.turn=30;s.idc=30;s.rootRR=0;s.score=0;s.best=57863119300;s.coins=165;s.inflation=8;
      s.wins=clone(REAL_CLASSIC14.wins);s.events=[{type:'qa-preset',preset:preset.id,round:14,mode:'classic',sourceRunId:REAL_CLASSIC14.runId}];
      s.running=false;s.cleared=false;s.blocked=false;s.needsReroll=false;s.failureReason=null;s.extraPlacements=0;s.upgradeCoinsClaimed=[];s.roundUpgradeCoins=0;s.undoFrame=null;
      s.anchorId='g2-d3-5';s.freeReroll=1;s.consumables={move:0,reroll:0,undo:0};s.roundZero={drawn:2,placed:0,endHand:0};
      s.doubleDoubleTileId='d2-2';s.doubleEchoTileId='d4-4';s.zeroPortTileIds=[];s.parityExchangeTileId=null;s.cornerTileId=null;s.longLineTileId=null;s.overloadTileId=null;s.terminalTileId=null;s.pendingModPlacement=null;s.mods=['long-run'];
      s.circuitRanks=clone(REAL_CLASSIC14.circuitRanks);s.circuitSignatures=clone(REAL_CLASSIC14.circuitSignatures);s.pendingCircuit=null;
      s.nextShopType='none';s.intermissionResolved=true;s.shopOpen=false;s.shopType=null;s.shopOffers=[];s.marketBuys=[];
      s.standardComplete=false;s.endlessMode=false;s.endlessStartedRound=null;s.systemStrain=0;s.endlessLongRunActivations=0;s.boardStage=4;
      s.seed=REAL_CLASSIC14.seed;s.rngState=REAL_CLASSIC14.seed|0;s.runId=`qa-${REAL_CLASSIC14.runId}`;s.startedAt='2026-09-18T00:00:00.000Z';s.tileSerial=0;
      if(presetId==='quantumNetwork'){
        s.zeroPortTileIds=['d0-1','d0-6'];s.quantumPortTileIds=['d0-3','d0-4','d0-5'];s.runId='qa-quantum-network';
        s.events.push({type:'qa-quantum-network',zeroPortTileIds:[...s.zeroPortTileIds],quantumPortTileIds:[...s.quantumPortTileIds]});
      }
      if(presetId==='knotMarket'){
        // Deterministic surface check: double-loop machine with a forced Market
        // offering KNOT, so card + inspector diagram render on demand.
        s.marketModAccess={knot:true,quantumLevel:3};s.cleared=true;s.intermissionResolved=false;
        s.nextShopType='market';s.shopOpen=true;s.shopType='market';s.shopOffers=['knot','corner','mint'];s.marketBuys=[];s.marketCount=4;s.runId='qa-knot-market';
        s.events.push({type:'qa-knot-market',offers:[...s.shopOffers]});
      }
      if(!game.restoreState(saved))throw new Error('Could not restore real Classic R14 QA fixture');
      return game
    }
    const specs=pieceSpecs(preset.powerGeneration),placedIds=specs.map(spec=>spec[0]);
    const upgrades=new Map([['d2-3',1],['d4-4',2],[`g${preset.powerGeneration}-d6-6`,3],[`g${preset.powerGeneration}-d2-5`,1]]);
    for(const[id,tier]of upgrades){const tile=byId.get(id);if(tile)tile.upgrade=tier}
    const hands=handIds(preset).map(id=>byId.get(id)).filter(Boolean);
    if(hands.length!==5)throw new Error(`QA preset ${presetId} has an incomplete hand`);
    const unavailable=new Set([...placedIds,...hands.map(t=>t.id)]);
    s.set=set;s.setGeneration=preset.generation;s.pieces=specs.map(([id,x,y,rr],index)=>({id:index+1,tile:clone(byId.get(id)),x,y,rr}));
    s.placedTileIds=placedIds.slice();s.hand=hands.map(clone);s.reserve=set.filter(t=>!unavailable.has(t.id)).map(clone);
    s.round=preset.round;s.roundTurn=4;s.turn=68;s.idc=specs.length;s.rootRR=0;s.score=preset.score;s.best=preset.best;s.coins=preset.coins;s.inflation=preset.inflation;
    s.wins=winHistory(preset.round);s.events=[{type:'qa-preset',preset:preset.id,round:preset.round+1,mode:preset.mode}];
    s.running=false;s.cleared=false;s.blocked=false;s.needsReroll=false;s.failureReason=null;s.extraPlacements=0;s.upgradeCoinsClaimed=[];s.roundUpgradeCoins=0;s.undoFrame=null;
    s.anchorId='d5-6';s.freeReroll=1;s.consumables={move:2,reroll:1,undo:1};s.roundZero={drawn:1,placed:1,endHand:0};
    s.doubleDoubleTileId='d4-4';s.doubleEchoTileId='d5-5';s.zeroPortTileIds=['d0-4','d0-5'];s.parityExchangeTileId=null;s.cornerTileId=null;s.longLineTileId=null;s.overloadTileId=null;s.terminalTileId=null;s.pendingModPlacement=null;s.mods=['long-run'];
    s.circuitRanks={'d4-4':2,'d5-5':3,[`g${preset.powerGeneration}-d6-6`]:5};s.circuitSignatures=['qa-loop-a','qa-loop-b'];s.pendingCircuit=null;
    s.nextShopType='none';s.intermissionResolved=true;s.shopOpen=false;s.shopType=null;s.shopOffers=[];s.marketBuys=[];
    s.standardComplete=true;s.endlessMode=true;s.endlessStartedRound=15;s.systemStrain=8;s.endlessLongRunActivations=3;
    s.runId=`qa-${preset.id}`;s.startedAt='2026-09-17T20:00:00.000Z';s.tileSerial=0;s.gameMode='classic';delete s.scoringModel;delete s.scoringFormula;
    if(!game.restoreState(saved))throw new Error(`Could not restore QA preset ${presetId}`);
    return game
  }
  function installStorageSandbox(root,mode){
    const storage=root.localStorage,proto=Object.getPrototypeOf(storage),raw={getItem:proto.getItem,setItem:proto.setItem,removeItem:proto.removeItem,clear:proto.clear},keys=protectedKeys(root),activeRunKey=scopedKey(root,ACTIVE_RUN_KEY),activeModeKey=scopedKey(root,ACTIVE_MODE_KEY),latestRunKey=scopedKey(root,LATEST_RUN_KEY),tutorialKey=scopedKey(root,TUTORIAL_KEY);
    const original=new Map([...keys].map(key=>[key,raw.getItem.call(storage,key)]));
    const shadow=new Map(original);shadow.set(activeRunKey,null);shadow.set(latestRunKey,null);shadow.set(activeModeKey,mode);shadow.set(tutorialKey,'made');
    proto.getItem=function(key){key=String(key);if(this===storage&&keys.has(key))return shadow.get(key)??null;return raw.getItem.call(this,key)};
    proto.setItem=function(key,value){key=String(key);if(this===storage&&keys.has(key)){shadow.set(key,String(value));return}return raw.setItem.call(this,key,value)};
    proto.removeItem=function(key){key=String(key);if(this===storage&&keys.has(key)){shadow.set(key,null);return}return raw.removeItem.call(this,key)};
    proto.clear=function(){if(this!==storage)return raw.clear.call(this);for(let i=this.length-1;i>=0;i--){const key=this.key(i);if(key&&!keys.has(key))raw.removeItem.call(this,key)};for(const key of keys)shadow.set(key,null)};
    return Object.freeze({original:Object.fromEntries(original),shadow,protectedKeys:[...keys]})
  }
  function addQaStamp(root,preset){
    const menu=root.document.getElementById('gameMenu');if(!menu||menu.querySelector('.qaPresetStamp'))return;
    const p=root.document.createElement('p');p.className='qaPresetStamp';p.textContent=`QA PRESET · ${preset.mode.toUpperCase()} · R${preset.round+1} · SAVED RUN SAFE`;p.style.cssText='margin:8px 0 0;color:var(--muted);font:700 9px/1.3 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.04em';menu.appendChild(p)
  }
  function persistCurrentRun(root){
    if(new URL(root.location.href).searchParams.has('qa'))return;
    const game=root.__monoidGame,flow=root.__monoidFlow;
    if(flow?.screen!=='game'||!game?.exportState)return;
    try{if(typeof root.__monoidPersistActiveRun==='function'){root.__monoidPersistActiveRun();return}root.localStorage.setItem(scopedKey(root,ACTIVE_RUN_KEY),JSON.stringify(game.exportState()))}catch(_){ }
  }
  function qaUrl(root,id){
    const url=new URL(root.location.href);url.search='';url.searchParams.set('qa',id);url.searchParams.set('cb',BUILD_ID);return url.href
  }
  function normalUrl(root){
    const url=new URL(root.location.href);url.search='';url.searchParams.set('qaReturn','1');url.searchParams.set('cb',BUILD_ID);return url.href
  }
  function autoResumeReturn(root){
    const url=new URL(root.location.href);if(url.searchParams.get('qaReturn')!=='1'||url.searchParams.has('qa'))return false;
    let tries=0,entered=false;
    const resume=()=>{
      const title=root.document.getElementById('titleCard'),continueRun=root.document.getElementById('continueRun'),app=root.document.querySelector('.app');
      if(app&&!app.hidden){
        url.searchParams.delete('qaReturn');url.searchParams.delete('cb');root.history.replaceState(root.history.state,'',url.href);return
      }
      if(!entered&&title&&!title.hidden){entered=true;title.click();root.requestAnimationFrame(resume);return}
      if(continueRun&&!continueRun.hidden){continueRun.click();root.requestAnimationFrame(resume);return}
      if(tries++<360)root.requestAnimationFrame(resume)
    };
    root.requestAnimationFrame(resume);return true
  }
  function installMenuAccess(root){
    const doc=root.document,menu=doc?.getElementById('gameMenu'),anchor=menu?.querySelector(':scope > p');if(!doc||!menu||menu.querySelector('#qaTestRunsButton'))return false;
    const style=doc.createElement('style');style.id='monoid-qa-menu-style';style.textContent=`
      #qaTestRunsButton{margin-top:10px!important;border-top:1px solid var(--line)!important}
      #qaTestRunsDialog{width:min(420px,94vw);padding:18px}
      #qaTestRunsDialog .qaMenuIntro{margin:2px 0 12px;color:var(--muted);font-size:11px;line-height:1.4}
      #qaTestRunsDialog .qaPresetChoice{display:grid;width:100%;min-height:58px;padding:10px 12px;border:0;border-top:1px solid var(--line);background:transparent;color:var(--ink);text-align:left}
      #qaTestRunsDialog .qaPresetChoice strong{font-size:13px;letter-spacing:.04em}
      #qaTestRunsDialog .qaPresetChoice small{margin-top:4px;color:var(--muted);font-size:10px;line-height:1.3}
      #qaTestRunsDialog .qaReturn{display:block;margin-top:12px;padding:12px;text-align:center;text-decoration:none;background:#151515;color:#fff;border:1px solid #151515}
      #qaTestRunsDialog .qaProfileContext{margin:0 0 14px;padding:10px 0;border-top:1px solid var(--line);border-bottom:1px solid var(--line)}
      #qaTestRunsDialog .qaProfileContext strong{display:block;margin-bottom:7px;font-size:10px;letter-spacing:.08em}
      #qaTestRunsDialog .qaProfileChoices{display:grid;grid-template-columns:repeat(3,1fr);gap:5px}
      #qaTestRunsDialog .qaProfileChoices button{min-height:36px;padding:6px 4px;border:1px solid var(--line);background:transparent;color:var(--ink);font:700 8px/1.2 ui-monospace,SFMono-Regular,Menlo,monospace}
      #qaTestRunsDialog .qaProfileChoices button[aria-pressed="true"]{background:#151515;color:#fff;border-color:#151515}
    `;doc.head.appendChild(style);
    const button=doc.createElement('button');button.id='qaTestRunsButton';button.className='menuAction';button.textContent='QA / TEST RUNS';menu.insertBefore(button,anchor||null);
    const dialog=doc.createElement('dialog');dialog.id='qaTestRunsDialog';dialog.className='gameMenu';
    const inQa=new URL(root.location.href).searchParams.has('qa'),context=root.MonoidProfile?.contextInfo?.()?.context||'player';
    dialog.innerHTML=`<div class="menuHead"><h2>QA / Test runs</h2><button class="iconButton" aria-label="Close QA test runs">×</button></div>
      <p class="qaMenuIntro">Prepared late-game states. Your real saved run is protected.</p>
      <div class="qaProfileContext"><strong>PROFILE CONTEXT · ${context.toUpperCase()}</strong><div class="qaProfileChoices" role="group" aria-label="Profile context"><button type="button" data-profile-context="player" aria-pressed="${context==='player'}">PLAYER</button><button type="button" data-profile-context="dev" aria-pressed="${context==='dev'}">DEV · ALL</button><button type="button" data-profile-context="fresh" aria-pressed="${context==='fresh'}">NEW PLAYER</button></div></div>
      <button type="button" class="qaPresetChoice" data-reset-fresh><strong>RESET NEW PLAYER</strong><small>Erase all New Player saves and discoveries (confirmation required)</small></button>
      <button class="qaPresetChoice" data-qa-preset="classic14"><strong>CLASSIC · ROUND 14</strong><small>Real R14 · 30 tiles · DD · DE · C5 · POWER ×2 · 2 clears from Endless</small></button>
      <button class="qaPresetChoice" data-qa-preset="quantumNetwork"><strong>QUANTUM NETWORK · FIVE PORTS</strong><small>R14 Classic machine · 2 Zero Ports + 3 Quantum Ports · all five outcomes ready</small></button>
      <button class="qaPresetChoice" data-qa-preset="knotMarket"><strong>KNOT MARKET · DOUBLE LOOP</strong><small>R14 machine in two loops · Market forced with KNOT card + inspector</small></button>
      <button class="qaPresetChoice" data-qa-preset="infinite16"><strong>ENDLESS · ROUND 16</strong><small>Generic late-game fixture · Classic progression</small></button>
      <button class="qaPresetChoice" data-qa-preset="german9Endless"><strong>GERMÁN RUN #9 · ENDLESS START</strong><small>Real R16 machine · 33 tiles · POWER ×2 · 5 Markets · saved run safe</small></button>
      <button class="qaPresetChoice" data-qa-preset="germanPeaksR40"><strong>GERMÁN · PEAKS R40 · LAST TILE</strong><small>Reconstructed Run #20 · 84 tiles · final Golden tile in Hand · 3 FIRE test · saved run safe</small></button>
      <button class="qaPresetChoice" data-qa-preset="klausOuroboros"><strong>KLAUS · OUROBOROS START</strong><small>Reconstructed R49 · 84 tiles · POWER ×3 · before first FIRE · saved run safe</small></button>
      ${inQa?`<a class="menuAction qaReturn" data-qa-return href="${normalUrl(root)}">RETURN TO SAVED RUN</a>`:''}`;
    doc.body.appendChild(dialog);
    const close=()=>dialog.close();dialog.querySelector('.iconButton').addEventListener('click',close);
    button.addEventListener('click',()=>{if(menu.open)menu.close();if(!dialog.open)dialog.showModal()});
    dialog.addEventListener('click',event=>{
      const profileContext=event.target.closest('[data-profile-context]')?.dataset.profileContext;
      if(profileContext&&root.MonoidProfile){
        persistCurrentRun(root);root.MonoidProfile.setContext(profileContext);const url=new URL(root.location.href);url.search='';url.searchParams.set('cb',BUILD_ID);root.location.assign(url.href);return
      }
      if(event.target.closest('[data-reset-fresh]')){
        if(!root.confirm('Erase the New Player run and every unlock on this device? This cannot be undone.'))return;
        persistCurrentRun(root);root.MonoidProfile.setContext('fresh',{reset:true});const url=new URL(root.location.href);url.search='';url.searchParams.set('cb',BUILD_ID);root.location.assign(url.href);return
      }
      const choice=event.target.closest('[data-qa-preset]')?.dataset.qaPreset;
      if(choice&&PRESETS[choice]){persistCurrentRun(root);root.location.assign(qaUrl(root,choice));return}
    });
    return true
  }
  function autoStart(root){
    const id=new URL(root.location.href).searchParams.get('qa'),preset=PRESETS[id];if(!preset)return false;
    const sandbox=installStorageSandbox(root,preset.mode);root.__monoidActiveMode=preset.mode;
    root.document.body.dataset.qaPreset=id;
    root.__monoidQa={preset:id,mode:preset.mode,build:BUILD_ID,sourceRunId:preset.sourceRunId||null,savedRunProtected:true,originalStorage:sandbox.original};
    let tries=0;
    const start=()=>{
      const modes=root.__monoidModes,flow=root.__monoidFlow,ready=modes?.select&&root.IterionGame?.createGame&&flow;
      if(!ready){if(tries++<360)root.requestAnimationFrame(start);return}
      const modeIndex=Math.max(0,modes.modes?.findIndex(item=>item.id===preset.mode)??0);modes.select(modeIndex);root.__monoidActiveMode=preset.mode;
      const baseCreate=root.IterionGame.createGame;let armed=true;
      root.IterionGame.createGame=function(engine,options){
        const game=baseCreate.call(this,engine,options);
        if(!armed)return game;armed=false;root.IterionGame.createGame=baseCreate;return applyPreset(game,engine,id)
      };
      const title=root.document.getElementById('titleCard'),startButton=root.document.getElementById('startRun');
      if(!title?.hidden)title.click();modes.select(modeIndex);root.__monoidActiveMode=preset.mode;startButton?.click();
      const finish=()=>{const app=root.document.querySelector('.app');if(app&&!app.hidden){addQaStamp(root,preset);root.MonoidPhaseA?.sync?.();root.MonoidPhaseAMobileFix?.syncBuildStamp?.();return}root.requestAnimationFrame(finish)};finish()
    };
    root.requestAnimationFrame(start);return true
  }
  return{BUILD_ID,PRESETS,ACTIVE_RUN_KEY,ACTIVE_MODE_KEY,LATEST_RUN_KEY,TUTORIAL_KEY,PROTECTED_KEYS,scopedKey,protectedKeys,makeSet,pieceSpecs,applyPreset,installStorageSandbox,persistCurrentRun,qaUrl,normalUrl,installMenuAccess,autoStart,autoResumeReturn};
});

const assert=require('assert');
const fs=require('fs');
(async()=>{
 const {rewardTier,rewardPlan,createRewardLadder,REWARD_PRESET}=await import('../music-reward.js');
 // Tier boundaries with exact integers.
 assert.strictEqual(rewardTier('99','100'),null);
 assert.strictEqual(rewardTier('100','100'),'reached');
 assert.strictEqual(rewardTier('199','100'),'reached');
 assert.strictEqual(rewardTier('200','100'),'spare');
 assert.strictEqual(rewardTier('999','100'),'spare');
 assert.strictEqual(rewardTier('1000','100'),'exceptional');
 assert.strictEqual(rewardTier('99999','100'),'exceptional');
 assert.strictEqual(rewardTier('100000','100'),'overdrive');
 // Exactness beyond float precision.
 assert.strictEqual(rewardTier('100000000000000000000','100000000000000000'),'overdrive');
 assert.strictEqual(rewardTier('bad','100'),null);
 // The machine never stops: F multiplier is 1 and melodic stems stay > 0.
 for(const tier of['reached','spare','exceptional','overdrive']){
  const plan=rewardPlan(tier,{movesLeft:5});
  for(const phase of plan.phases){
   assert.strictEqual(phase.multipliers.F,1,tier+' keeps drums');
   for(const id of['A','B','C','D','E'])assert.ok(phase.multipliers[id]>0,tier+' never mutes '+id);
  }
 }
 assert.strictEqual(rewardPlan('reached',{}).accent.repeats,1);
 assert.ok(rewardPlan('exceptional',{}).accent.repeats>1,'excessive echo repeats');
 assert.strictEqual(rewardPlan('overdrive',{}).accent.filament,true);
 // Release only when resolving under pressure.
 assert.strictEqual(rewardPlan('reached',{movesLeft:2}).release,true);
 assert.strictEqual(rewardPlan('reached',{movesLeft:3}).release,false);
 // Once per round; overdrive once per run, then exceptional.
 const ladder=createRewardLadder();
 assert.strictEqual(ladder.trigger({runId:'r1',round:3,scoreExact:'100000',targetExact:'100'}).tier,'overdrive');
 assert.strictEqual(ladder.trigger({runId:'r1',round:3,scoreExact:'100000',targetExact:'100'}),null);
 assert.strictEqual(ladder.trigger({runId:'r1',round:4,scoreExact:'100000',targetExact:'100'}).tier,'exceptional');
 assert.strictEqual(ladder.trigger({runId:'r2',round:0,scoreExact:'100000',targetExact:'100'}).tier,'overdrive');
 // Runtime wiring: REWARD A/B toggle and ladder trigger present.
 const runtime=fs.readFileSync('music-runtime.js','utf8');
 assert.match(runtime,/id="musicReward" checked> REWARD/);
 assert.match(runtime,/rewardLadder\.trigger/);
 assert.ok(REWARD_PRESET.overdriveMelodic>0);
 console.log('music-reward ok');
})().catch(error=>{console.error(error);process.exit(1)});

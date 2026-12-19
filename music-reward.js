// Reward ladder: qualitative musical response to a resolved cascade.
// Presentation only. The machine never stops: F Drum always keeps presence,
// melodic stems only lose presence (multipliers stay above zero).
// All parameters live here so listening iterations touch one place.
export const REWARD_PRESET=Object.freeze({
 // Ratio Score/Target thresholds (exact BigInt comparison).
 spareRatio:2,exceptionalRatio:10,overdriveRatio:1000,
 // Stem multipliers per phase. F is the heartbeat: never below 1.
 breathMelodic:0.18,breathBars:1,          // spare: one bar of drums alone-ish
 echoRepeats:4,echoDecay:0.55,echoGapBeats:1, // exceptional: excessive echo
 melodicBoost:1.35,boostBars:4,            // exceptional: melodic lift
 overdriveMelodic:0.08,overdriveBars:2,    // overdrive: drums + filament
 filamentHz:98,filamentSeconds:2.4,
 accentHz:65.4,accentVolume:0.5,
 releaseMovesLeft:2,releaseMs:3000
});
const MELODIC=['A','B','C','D','E'];
export function rewardTier(scoreExact,targetExact,preset=REWARD_PRESET){
 let score,target;
 try{score=BigInt(scoreExact);target=BigInt(targetExact)}catch{return null}
 if(target<=0n||score<target)return null;
 if(score>=target*BigInt(preset.overdriveRatio))return'overdrive';
 if(score>=target*BigInt(preset.exceptionalRatio))return'exceptional';
 if(score>=target*BigInt(preset.spareRatio))return'spare';
 return'reached';
}
// A plan is a list of phases; each phase multiplies stem levels for a
// duration in bars at the audible BPM. The runtime applies multipliers on
// top of the topology mix and restores them when phases expire.
export function rewardPlan(tier,{movesLeft=null,preset=REWARD_PRESET}={}){
 if(!tier)return null;
 const phases=[];
 const melodic=value=>Object.fromEntries([...MELODIC.map(id=>[id,value]),['F',1]]);
 if(tier==='spare')phases.push({kind:'breath',bars:preset.breathBars,multipliers:melodic(preset.breathMelodic)});
 if(tier==='exceptional')phases.push({kind:'boost',bars:preset.boostBars,multipliers:{A:preset.melodicBoost,B:preset.melodicBoost,C:1,D:1,E:preset.melodicBoost,F:1}});
 if(tier==='overdrive')phases.push({kind:'withdraw',bars:preset.overdriveBars,multipliers:melodic(preset.overdriveMelodic)});
 const release=movesLeft!=null&&movesLeft<=preset.releaseMovesLeft;
 return Object.freeze({tier,phases:Object.freeze(phases),
  accent:Object.freeze({hz:preset.accentHz,volume:preset.accentVolume,
   repeats:tier==='exceptional'||tier==='overdrive'?preset.echoRepeats:1,
   decay:preset.echoDecay,gapBeats:preset.echoGapBeats,
   filament:tier==='overdrive'}),
  release});
}
export function createRewardLadder(preset=REWARD_PRESET){
 let overdriveRunId='',lastKey='';
 return Object.freeze({
  // Returns a plan once per resolved round; overdrive only once per run.
  trigger({runId='',round=0,scoreExact,targetExact,movesLeft=null}={}){
   const key=runId+':'+round;
   if(key===lastKey)return null;
   const tier=rewardTier(scoreExact,targetExact,preset);
   if(!tier)return null;
   lastKey=key;
   if(tier==='overdrive'){
    if(overdriveRunId===runId)return rewardPlan('exceptional',{movesLeft,preset});
    overdriveRunId=runId;
   }
   return rewardPlan(tier,{movesLeft,preset});
  },
  reset(){lastKey=''}
 });
}

'use strict';
const assert=require('node:assert');
const Data=require('../marks-data.js');
const Marks=require('../marks.js');
const Profile=require('../profile.js');

// Catalogue shape: 150 unique, families 50/40/30/30, thresholds ascending
// within each family, keyword present in its text.
assert.strictEqual(Data.MARKS.length,150);
assert.strictEqual(new Set(Data.MARKS.map(m=>m.id)).size,150);
for(const family of Data.FAMILIES){
  const marks=Data.MARKS.filter(m=>m.family===family.id);
  assert.strictEqual(marks.length,family.total,family.id);
  for(let i=1;i<marks.length;i++)assert(BigInt(marks[i].threshold)>BigInt(marks[i-1].threshold),marks[i].id+' threshold order');
}
for(const mark of Data.MARKS){
  assert(/^\d+$/.test(mark.threshold),mark.id+' exact integer threshold');
  assert(mark.text.includes(mark.keyword),mark.id+' keyword in text');
  assert(mark.text.length<=151,mark.id+' text length');
}

// Exact threshold firing: below, at, above; owned never repeats.
assert.deepStrictEqual(Marks.crossed('99',[]),[]);
assert.deepStrictEqual(Marks.crossed('100',[]).map(m=>m.id),['physics-01']);
assert.deepStrictEqual(Marks.crossed(100,['physics-01']),[]);
const at128=Marks.crossed('128',[]).map(m=>m.id);
assert(at128.includes('machines-01')&&at128.includes('physics-01'));
// Huge exact scores stay exact (Go ceiling is reachable in arithmetic).
const all=Marks.crossed(Data.MARKS[149].threshold,[]);
assert.strictEqual(all.length,150);
assert.strictEqual(all[all.length-1].id,'maths-30');
assert.strictEqual(Marks.crossed((BigInt(Data.MARKS[149].threshold)-1n).toString(),[]).length,149);

// Earning rule (.25): only the plate whose real number the Score lands
// close to (within +10% above its threshold), at most one per check.
// A long crossing earns none and burns nothing; a near landing earns
// exactly the nearest plate, even when many thresholds were crossed.
assert.strictEqual(Marks.nearestEarned('99',[]),null);
assert.strictEqual(Marks.nearestEarned('100',[]).id,'physics-01');
assert.strictEqual(Marks.nearestEarned('110',[]).id,'physics-01'); // window edge: 100*1.10
assert.strictEqual(Marks.nearestEarned('111',[]),null); // just outside the window
assert.strictEqual(Marks.nearestEarned('4043',[]).id,'physics-05'); // 4,043 near the real 3,690
assert(Marks.crossed('20000',[]).length>20);
assert.strictEqual(Marks.nearestEarned('20000',[]),null); // crossed 28, landed near none
assert.strictEqual(Marks.nearestEarned('10000',[]).id,'biology-03'); // exact, not the 30 below it
assert.strictEqual(Marks.nearestEarned('344',[]).id,'physics-02'); // nearest wins over 343
assert.strictEqual(Marks.nearestEarned('344',['physics-02']).id,'machines-02'); // unburned neighbour
assert.strictEqual(Marks.nearestEarned('16700000000000000000',[]).id,'machines-40');
assert.strictEqual(Marks.nearestEarned('16700000000000000000',['machines-40']),null);

// Figure formatting: commas small, scientific large.
assert.strictEqual(Marks.formatThreshold('8849'),'8,849');
assert.strictEqual(Marks.formatThreshold('149600000000'),'1.496×10¹¹');
assert.strictEqual(Marks.formatThreshold('86000000000'),'86,000,000,000');

// Plate: family header, bold figure and keyword, coda rule on long text.
const capitan=Data.MARKS.find(m=>m.id==='machines-40');
const plate=Marks.plateHtml(capitan);
assert(plate.includes('MONOID · MACHINES'));
assert(plate.includes('<strong>El Capitan</strong>'));
assert(plate.includes('<strong class="markFigure">16,700,000,000,000,000,000</strong>'));
assert(plate.includes('<hr>'));
const neuron=Data.MARKS.find(m=>m.id==='biology-15');
const neuronPlate=Marks.plateHtml(neuron);
assert(neuronPlate.includes('MONOID · BIOLOGY'));
assert(neuronPlate.includes('markFigureLine">86,000,000,000</strong>'));
assert(neuronPlate.includes('<strong>neuron</strong>'));

// Persistence: marks survive profile save/recovery, earliest win stands,
// existing profile id and saves are preserved.
function memoryStorage(){const map=new Map();return{get length(){return map.size},key:i=>[...map.keys()][i]??null,getItem:k=>map.has(k)?map.get(k):null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k)}}
const storage=memoryStorage();
storage.setItem('monoid.profile.player.v1',JSON.stringify({profileId:'P-TEST123',unlockedModes:['classic'],completedModes:[],unlockedMods:[],modUnlockSchema:2,collection:{numbers:[]},stats:{}}));
const profile=Profile.create({storage,crypto:null,now:()=>1767225600000,location:{hostname:'example.com'}});
const ensured=profile.ensureProfile('player');
assert.strictEqual(ensured.profileId,'P-TEST123');
assert.deepStrictEqual(ensured.collection.marks,{});
ensured.collection.marks['physics-01']={at:'2026-12-30T18:00:00.000Z',score:'120'};
profile.saveProfile(ensured,'player');
const recovered=profile.ensureProfile('player');
assert.strictEqual(recovered.profileId,'P-TEST123');
assert.strictEqual(recovered.collection.marks['physics-01'].score,'120');
// A stale primary without the mark cannot erase it: ledger union wins.
const stale=JSON.parse(storage.getItem('monoid.profile.player.v1'));
delete stale.collection.marks['physics-01'];
storage.setItem('monoid.profile.player.v1',JSON.stringify(stale));
assert(profile.ensureProfile('player').collection.marks['physics-01'],'mark survives stale primary');

console.log('marks.test.js OK');

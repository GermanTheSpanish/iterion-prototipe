const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..');

// The legacy commercial stem name must not appear on any visible surface
// (UI, DEV, Audio Lab, copy, docs) or in internal identifiers. The only
// remaining occurrences are filename-compatibility shims so existing
// private stem files/packs keep importing, plus the .gitignore pattern
// that keeps those private files out of source control.
const ALLOWLIST=new Map([
  ['experiments/audio-lab/stem-scenes.js','legacy private filename recognition in identifyStem'],
  ['scripts/build-private-audio-pack.py','legacy private source filename fallback'],
  ['scripts/build-private-tempo-pack-v2.py','legacy private source filename fallback'],
  ['.gitignore','keeps legacy-named private stems out of source control'],
  ['tests/private-assets-gitignore.test.js','verifies that gitignore protection'],
  ['tests/audio-lab-stem-scenes.test.js','verifies legacy filenames still import'],
]);
const needle=new RegExp('spa'+'ce[\\s._\\-*\\[\\]]*dri'+'ft','i');
const SKIP=new Set(['.git','node_modules','test-results','playwright-report']);
const offenders=[];
function walk(dir,rel){
  for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
    if(SKIP.has(entry.name))continue;
    const childRel=rel?rel+'/'+entry.name:entry.name;
    if(needle.test(entry.name))offenders.push(childRel+' (filename)');
    if(entry.isDirectory())walk(path.join(dir,entry.name),childRel);
    else if(entry.isFile()&&!ALLOWLIST.has(childRel)){
      const text=fs.readFileSync(path.join(dir,entry.name),'utf8');
      if(needle.test(text))offenders.push(childRel);
    }
  }
}
walk(root,'');
assert.deepEqual(offenders,[],'legacy stem name outside the compatibility allowlist: '+offenders.join(', '));
console.log('no-legacy-stem-name ok (allowlist: '+[...ALLOWLIST.keys()].join(', ')+')');

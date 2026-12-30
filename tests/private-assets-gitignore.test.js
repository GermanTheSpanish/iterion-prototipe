const assert = require('assert');
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const lines = fs.readFileSync(path.join(root, '.gitignore'), 'utf8')
  .split(/\r?\n/)
  .map(line => line.trim());

for (const pattern of ['*.monoidpack', 'SpaceDrift_*.m4a', 'Stem_*.m4a', 'PrivateStems/']) {
  assert.ok(lines.includes(pattern), `.gitignore must contain ${pattern} as its own line`);
}
assert.ok(
  !lines.some(line => line.includes('\\n')),
  '.gitignore must not contain literal \\n sequences'
);

// Verify the patterns actually match, not just that the text is present.
for (const candidate of ['SpaceDrift_test.m4a', 'Stem_test.m4a', 'test.monoidpack', 'PrivateStems/test.wav']) {
  execFileSync('git', ['check-ignore', '-q', '--no-index', candidate], { cwd: root });
}

console.log('MONOID private asset gitignore regression: ok');

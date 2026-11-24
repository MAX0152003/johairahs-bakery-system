const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const read = path => fs.readFileSync(path, 'utf8');
test('owner GCash UI cannot accidentally rotate the import key', () => {
  const ui = read('gcash-v103.js');
  assert.doesNotMatch(ui, /gcKey|gcash_rotate_import_key|Generate \/ rotate import key/);
  assert.match(ui, /Existing connection keys are preserved/);
  assert.match(ui, /\/gcash-setup\.html/);
});
test('PWA shell serves the updated GCash UI', () => {
  const index = read('index.html');
  const build = index.match(/name="app-build" content="(\d+)"/)[1];
  const gcashVersion = read('app.js').match(/gcash-v103\.js\?v=(\d+)/)[1];
  const sw = read('sw.js');
  assert.ok(index.includes('/app.js?v=' + build));
  assert.ok(sw.includes('johairahs-shell-v' + build));
  assert.ok(sw.includes('/gcash-v103.js?v=' + gcashVersion));
  assert.ok(sw.includes('/app.js?v=' + build));
});

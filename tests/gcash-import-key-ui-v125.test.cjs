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
  assert.match(read('app.js'), /gcash-v103\.js\?v=125/);
  assert.match(read('index.html'), /app\.js\?v=125/);
  assert.match(read('sw.js'), /johairahs-shell-v125/);
  assert.match(read('sw.js'), /gcash-v103\.js\?v=125/);
  assert.match(read('sw.js'), /app\.js\?v=125/);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=path=>fs.readFileSync(new URL('../'+path,import.meta.url),'utf8');
const app=read('app.js'),css=read('ui-retail-v410.css'),motion=read('ui-motion-v310.mjs');

test('dialogs and live status regions expose assistive-technology semantics',()=>{
  assert.match(app,/role="dialog"/);
  assert.match(app,/aria-modal="true"/);
  assert.match(app,/aria-live="polite"/);
  assert.match(app,/aria-label=/);
});

test('keyboard focus and reduced-motion preferences have explicit support',()=>{
  assert.match(css,/:focus-visible/);
  assert.match(css,/prefers-reduced-motion:\s*reduce/);
  assert.match(motion,/prefers-reduced-motion/);
});

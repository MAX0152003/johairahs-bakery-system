import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {themePreference,resolvedTheme,themeControls,applyPremiumAppearance} from '../premium-workspace-v450.mjs';

test('store appearance is light-only regardless of saved or device preference',()=>{
  for(const value of ['dark','system','light','invalid',null,undefined])assert.equal(themePreference(value),'light');
  assert.equal(resolvedTheme('dark',true),'light');
  assert.equal(resolvedTheme('system',true),'light');
  assert.equal(themeControls(),'');
  const root={dataset:{},style:{}};
  const meta={setAttribute(name,value){this[name]=value}};
  const doc={documentElement:root,querySelector(selector){return selector==='meta[name="theme-color"]'?meta:null}};
  assert.equal(applyPremiumAppearance(doc),'light');
  assert.equal(root.dataset.j450Theme,'light');
  assert.equal(root.style.colorScheme,'light');
  assert.equal(meta.content,'#f5f4f1');
});

test('initial HTML cannot flash or restore the legacy dark preference',()=>{
  const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
  assert.match(html,/name="color-scheme" content="light"/);
  assert.match(html,/root\.dataset\.j450Theme="light"/);
  assert.match(html,/root\.style\.colorScheme="light"/);
  assert.doesNotMatch(html,/prefers-color-scheme:\s*dark/);
});

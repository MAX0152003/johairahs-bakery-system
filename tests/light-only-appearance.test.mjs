import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {themePreference,resolvedTheme,themeControls,applyPremiumAppearance} from '../premium-workspace-v450.mjs';

test('light, dark and system appearance choices resolve and apply',()=>{
  const previousStorage=globalThis.localStorage,previousMatchMedia=globalThis.matchMedia;
  let saved=JSON.stringify('dark');
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem(){return saved},setItem(key,value){saved=value}}});
  globalThis.matchMedia=query=>({matches:query.includes('prefers-color-scheme: dark')});
  try{
    assert.equal(themePreference(),'dark');
    assert.equal(resolvedTheme(),'dark');
    assert.match(themeControls(),/data-j450-theme-choice="light"/);
    assert.match(themeControls(),/data-j450-theme-choice="dark"/);
    assert.match(themeControls(),/data-j450-theme-choice="system"/);
    const root={dataset:{},style:{}};
    const meta={setAttribute(name,value){this[name]=value}};
    const doc={documentElement:root,querySelector(selector){return selector==='meta[name="theme-color"]'?meta:null}};
    assert.equal(applyPremiumAppearance(doc),'dark');
    assert.equal(root.dataset.j450Theme,'dark');
    assert.equal(root.style.colorScheme,'dark');
    assert.equal(meta.content,'#171C19');
    saved=JSON.stringify('system');
    assert.equal(resolvedTheme(),'dark');
    saved=JSON.stringify('light');
    assert.equal(resolvedTheme(),'light');
  }finally{
    if(previousStorage===undefined)delete globalThis.localStorage;else Object.defineProperty(globalThis,'localStorage',{configurable:true,value:previousStorage});
    if(previousMatchMedia===undefined)delete globalThis.matchMedia;else globalThis.matchMedia=previousMatchMedia;
  }
});

test('initial HTML preserves a saved theme and supports system dark mode',()=>{
  const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
  assert.match(html,/name="color-scheme" content="light dark"/);
  assert.match(html,/\["light","dark","system"\]\.includes\(saved\)/);
  assert.match(html,/prefers-color-scheme:\s*dark/);
  assert.doesNotMatch(html,/localStorage\.setItem\("j450-theme"/);
});

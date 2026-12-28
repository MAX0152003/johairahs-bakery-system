import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('light, dark and system appearance preferences persist and resolve',()=>{
 const source=read('premium-workspace-v450.mjs');
 assert.match(source,/\['light','dark','system'\]\.includes\(value\)/);
 assert.match(source,/export function resolvedTheme\(\)/);
 assert.match(source,/pref==='system'.*prefers-color-scheme: dark/s);
 assert.match(source,/data-j450-theme-choice="dark"/);
 assert.match(source,/data-j450-theme-choice="system"/);
 assert.match(source,/root\.dataset\.j450Theme=theme/);
 assert.match(read('app.js'),/installPremiumAppearance\(\);/);
 const html=read('index.html');
 assert.match(html,/content="1053"/);
 assert.match(html,/\["light","dark","system"\]\.includes\(saved\)/);
 assert.doesNotMatch(html,/localStorage\.setItem\("j450-theme"/);
 const css=read('aura-unified-v1053.css');
 assert.match(css,/data-j450-theme="light"/);
 assert.match(css,/data-j450-theme="dark"/);
});
test('unified stylesheet is the final bundled layer and is included in the public build',()=>{
 const list=JSON.parse(read('retail-style-sources-v410.json'));
 assert.equal(list.at(-1),'/aura-unified-v1053.css?v=1053');
 assert.match(read('scripts/build-retail-css-v410.cjs'),/retail-style-sources-v410\.json/);
 assert.match(read('index.html'),/retail-bundle-v410\.css\?v=105300/);
});

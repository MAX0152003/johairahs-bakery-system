import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('owner sections are grouped and review tabs do not retain stale height',()=>{const a=read('app.js');assert.match(a,/j557-owner-stack/);assert.doesNotMatch(a,/current.style.minHeight=Math.min\(Math.max\(oldHeight/);});
test('operational semantic colors and compact grid rules cover reported regressions',()=>{const c=read('ui-retail-v410.css');for(const token of ['--j557-action','--j557-on-action','--j557-caution-bg','--j557-disabled-ink','j557-owner-stack','op382-receipt-history','saved-scan-main-image','review-empty-icon'])assert.ok(c.includes(token),token);});

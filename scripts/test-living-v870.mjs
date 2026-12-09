import assert from 'node:assert/strict';import fs from 'node:fs';import {rushState870,motionMs870} from '../scenes-v840.mjs';
assert.equal(rushState870([0,1000,2000],2000).active,false);
assert.equal(rushState870([0,1000,2000,3000],3000).active,true);
assert.equal(rushState870([0,1000,2000,3000],9000).active,false);
assert.equal(rushState870([1000,2000,3000,4000],6000).active,true);
assert.deepEqual(rushState870([NaN,100,6000],5000).recent,[100]);
for(const k of ['flight','cart','arrive','reel','scan','receipt','package']){assert.ok(motionMs870(k)>=200&&motionMs870(k)<=350);assert.equal(motionMs870(k,true),90);assert.equal(motionMs870(k,true,true),0)}
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8'),a=read('app.js'),s=read('scenes-v840.mjs'),g=read('gcash-v103.js'),e=read('staff-estimate-approval.js'),c=read('ui-retail-v410.css'),h=read('index.html'),w=read('sw.js');
for(const token of ['data-scan-sound870','recordCashier870','freshCart870','stock-slot870','data-stock-state870','floor-plan870','desk-tape870','receipt-file870','shift-board870','toolbox870','control-board870'])assert.ok(a.includes(token),token);
assert.ok(a.indexOf("if(!data?.sale_id)throw Error('Sale confirmation unavailable")<a.indexOf('finishCart860();state.cart=[]'));
assert.ok(s.includes("localStorage.getItem('jhb-scan-sound870')==='on'"));assert.ok(g.includes("suspicious||duplicate?'Security review':result.verified_payment===true?'Verified received':'Manual check'"));assert.ok(g.includes("root.dataset.validation870='pending'"));assert.ok(e.includes("package-to-shelf870"));assert.ok(c.includes('.stock-slot870[hidden]'));assert.ok(c.includes('prefers-reduced-motion:reduce'));const build=Number(h.match(/name="app-build" content="(\d+)"/)?.[1]);assert.ok(build>=870);assert.ok(w.includes("APP_BUILD='"+build+"'"));
console.log('V870 adaptive rush, optional sound, bounded animations, stockroom filters, confirmed outcomes and release wiring passed');

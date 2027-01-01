import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {runPhotoRepairStages} from '../photo-pipeline-v579.mjs';
test('manual stage runner tries failures in order and stops at checked candidate',async()=>{const calls=[];const stages=[{label:'CPU',run:async()=>{calls.push('CPU');throw Error('offline')}},{label:'local',run:async()=>{calls.push('local');return null}},{label:'neural',run:async()=>{calls.push('neural');return {reason:'checked'}}},{label:'unsafe-extra',run:async()=>{calls.push('unsafe-extra');return true}}];const r=await runPhotoRepairStages(stages);assert.deepEqual(calls,['CPU','local','neural']);assert.equal(r.result.reason,'checked');assert.deepEqual(r.attempts.map(x=>x.passed),[false,false,true]);});
test('manual repair stops on cancellation',async()=>{let active=true;const r=await runPhotoRepairStages([{label:'first',run:async()=>{active=false;return {reason:'not-published'}}},{label:'second',run:()=>{throw Error('should not start')}}],{current:()=>active});assert.equal(r.result,null);assert.equal(r.attempts.length,1);});
test('button passes explicit manual mode and protects known good assets',()=>{const app=readFileSync(new URL('../app.js',import.meta.url),'utf8');const pipe=readFileSync(new URL('../photo-pipeline-v579.mjs',import.meta.url),'utf8');assert.ok(app.includes('force:true,manual:true,stage'));assert.ok(app.includes('if(manual&&isCatalog&&original&&qcActive())'));assert.ok(app.indexOf("if(manual&&isCatalog&&original&&qcActive())")<app.indexOf("if(!result)result=original?await prepareProtectedCatalogPhoto"));assert.match(app,/if\(marked\?\.asset\|\|marked\?\.status==='source-mismatch'\|\|photoMismatch600\(catalogProduct,basePhotoUrl\(url\)\)\)return/);assert.ok(pipe.includes('manual?[advanced,white,cpu,local,neural]'));assert.ok(app.includes('resetPhotoCPUBackoff();button.disabled=true'));});

test('LaMa is opt-in only for manual advanced repair and remains memory-gated',()=>{
 const api=readFileSync(new URL('../api/photo-repair.py',import.meta.url),'utf8');
 const worker=readFileSync(new URL('../photo-service/vercel_advanced.py',import.meta.url),'utf8');
 assert.match(api,/JHB_ENABLE_LAMA"\]\s*=\s*"1"/);
 assert.match(worker,/os\.environ\.get\("JHB_ENABLE_LAMA"\)!="1"/);
 assert.match(worker,/os\.environ\.get\("JHB_ENABLE_LAMA"\)=="1" and memory_ok\(\)/);
 assert.match(worker,/if not benchmark and not memory_ok\(\)/);
});

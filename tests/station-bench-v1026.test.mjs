import test from 'node:test';
import assert from 'node:assert/strict';
import{readFileSync}from'node:fs';
const read=n=>readFileSync(new URL('../'+n,import.meta.url),'utf8');
test('all 18 real workspace routes have a station definition',()=>{
 const s=read('station-bench-v1026.mjs');
 const map=s.slice(s.indexOf('const station='),s.indexOf('export function'));
 for(const key of ['admin','dashboard','smart','lookup','catalog','products','checkout','gcash','receipts','inventory','pricing','suppliers','compare','discoveries','sales','transactions','team','profile']){
  assert.match(map,new RegExp('\\b'+key+"\\s*:\\["));
 }
 assert.doesNotMatch(s,/fetch\(|\.rpc\(|\.innerHTML\s*=/);
 assert.match(s,/wrap\.append\(\.\.\.nodes\)/);
 assert.match(read('app.js'),/mountStationBench1026\(appRoot,state\.page,motionAllowed\)/);
 assert.match(read('sw.js'),/station-bench-v1026\.mjs\?v=102600/);
});

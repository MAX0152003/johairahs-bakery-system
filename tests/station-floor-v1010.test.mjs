import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {stationArea,floorModel,floorHeaderMarkup,renderStationFloor} from '../station-floor-v1010.mjs';
import {pagesFor} from '../workspace-v104.mjs';
const get=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
test('every route appears exactly once and only in its allowed workspace',()=>{
 for(const [role,pref] of [['owner','admin'],['owner','owner'],['staff','staff']]){
  const permitted=pagesFor(role,pref);
  const model=floorModel(permitted,permitted[0]);
  const rendered=model.groups.flatMap(g=>g.stations.map(s=>s.key));
  assert.deepEqual([...rendered].sort(),[...permitted].sort());
  assert.equal(model.first.key,permitted[0]);
  for(const g of model.groups)for(const s of g.stations)assert.equal(stationArea(s.key).id,g.id);
 }
});
test('unauthorized and unknown input cannot render a station or a new URL',()=>{
 const model=floorModel(['lookup','catalog','not-a-page','constructor','<script>'],'team');
 const html=renderStationFloor(model,{offline:true});
 assert.doesNotMatch(html,/team|not-a-page|<script>|on(click|keydown)=/);
 assert.match(html,/Only stations available offline are shown/);
 assert.equal(model.first.key,'lookup');
 assert.equal(renderStationFloor(floorModel([],'team')),'');
 assert.equal((html.match(/data-floor-open/g)||[]).length,1);
 assert.match(floorHeaderMarkup(),/aria-haspopup="dialog"/);
});
test('the real shell binds existing role and destination guards, without duplicating old map entry',()=>{
 const js=get('app.js'), html=get('index.html'), sw=get('sw.js'), css=get('ui-station-floor-v1010.css');
 assert.match(js,/pagesFor\(state\.profile\?\.role,selectedWorkspace\(\)\)\.filter\(nativeAllowed610\)/);
 assert.match(js,/destination!==state\.page&&nativeAllowed610\(destination\)\)nativeNavigate610/);
 assert.doesNotMatch(js,/id="luxeMap980"|Checkout speed|Test feedback|Advanced tools/);
 assert.match(html,/ui-station-floor-v1010\.css\?v=101000/);
 assert.match(sw,/station-floor-v1010\.mjs\?v=101000/);
 assert.match(css,/prefers-reduced-motion:reduce/);
 assert.doesNotMatch(css,/@import|https?:\/\//);
});

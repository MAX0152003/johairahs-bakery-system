import assert from 'node:assert/strict';import fs from 'node:fs';
import {sidebarIntent650,bindEdgeNavigation,bindSearchClear650,bindProductTouchCalloutGuard} from '../retail-interactions-v410.mjs';
import {pagesFor} from '../workspace-v104.mjs';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const a=read('app.js'),c=read('ui-retail-v410.css'),sw=read('sw.js'),h=read('index.html');
assert.equal(sidebarIntent650({x:15,y:100,open:false},{x:100,y:103}),1);
assert.equal(sidebarIntent650({x:50,y:100,open:false},{x:140,y:100}),0);
assert.equal(sidebarIntent650({x:10,y:100,open:false},{x:85,y:200}),0);
assert.equal(sidebarIntent650({x:180,y:100,open:true},{x:90,y:105}),-1);
assert.equal(sidebarIntent650({x:10,y:100,open:false},{x:30,y:100}),0);
let opened=false,allowed=true,changes=0,prevented=0;
const events={},root={dataset:{},addEventListener:(n,fn)=>{assert.ok(!events[n]);events[n]=fn}};
const options={open:()=>opened,allowed:()=>allowed,set:v=>{opened=v;changes++}};
bindEdgeNavigation(root,options);bindEdgeNavigation(root,options);
const point=(x,y,id=1)=>({clientX:x,clientY:y,identifier:id});
const target={closest:()=>null},blocked={closest:()=>true};
function start(x,y,t=target){events.touchstart({touches:[point(x,y)],target:t})}
function move(x,y){events.touchmove({touches:[point(x,y)],cancelable:true,preventDefault:()=>prevented++})}
function end(x,y){events.touchend({changedTouches:[point(x,y)],touches:[]})}
start(15,100);move(35,101);end(110,104);assert.equal(opened,true);assert.equal(prevented,1);
start(180,100);move(155,101);end(80,102);assert.equal(opened,false);assert.equal(changes,2);
start(15,100);move(18,160);end(110,160);assert.equal(changes,2);
start(15,100,blocked);end(100,100);assert.equal(changes,2);
start(15,100);events.touchcancel();end(100,100);assert.equal(changes,2);
start(15,100);allowed=false;end(100,100);assert.equal(changes,2);
let listener,clicked,focused=false;const input={value:'rice',addEventListener:(n,fn)=>listener=fn,dispatchEvent:()=>listener(),focus:()=>focused=true};
const button={dataset:{clearSearch650:'search'},hidden:true,addEventListener:(n,fn)=>clicked=fn};
bindSearchClear650({querySelectorAll:()=>[button],getElementById:()=>input});assert.equal(button.hidden,false);clicked();assert.equal(input.value,'');assert.equal(button.hidden,true);assert.ok(focused);
for(const key of ['nativeHistory610','j360SwipeStart','bindProductContext'])assert.ok(!a.includes(key));
for(const key of ['main.inert=active','dock.inert=active','bindSearchClear650(document)','data-clear-search650="staffCatalogSearch"','data-clear-search650="filterProducts"','returnToPageTop()','nativeAllowed610(destination)','offlineReadinessMarkup()'])assert.ok(a.includes(key),key);
for(const key of ['--native-gap650','native-clear650[hidden]','prefers-reduced-motion','native-adaptive630','font-size:16px','native-offline650','disablepictureinpicture'])assert.ok((key==='disablepictureinpicture'?a:c).includes(key),key);
assert.ok(pagesFor('owner','admin').includes('products'));assert.ok(pagesFor('staff','staff').includes('catalog'));assert.ok(!pagesFor('staff','staff').includes('admin'));
const build=Number(h.match(/name="app-build" content="(\d+)"/)?.[1]);assert.ok(build>=650);assert.ok(sw.includes("APP_BUILD='"+build+"'"));for(const asset of ['/app.js?v=65000','/retail-bundle-v410.css?v=65000','/retail-interactions-v410.mjs?v=65000','/ui-motion-v310.mjs?v=65000','/native-experience-v610.mjs?v=65000'])assert.ok(sw.includes(asset));
assert.ok(a.includes("db.rpc('checkout_sale_v62'"));assert.ok(!read('retail-interactions-v410.mjs').includes('Product actions'));
console.log('V631–V650: gesture arbitration, search clearing, permissions, accessibility and release assets passed');

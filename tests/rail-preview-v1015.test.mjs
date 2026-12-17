import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import test from 'node:test';
import {runInNewContext} from 'node:vm';
const src=path=>readFile(new URL('../'+path,import.meta.url),'utf8');

test('only builds and ships scoped client assets; signed-in mount does not require a preview link',async()=>{
 const [cli,stylesheet,bundler,build,app,sw,host]=await Promise.all([
  'components.json','styles/rail.css','vite.rails.config.ts','scripts/build-public-v454.cjs','app.js','sw.js','rails/entry.tsx',
 ].map(src));
 assert.equal(JSON.parse(cli).aliases.ui,'@/components/ui');
 assert.equal(JSON.parse(cli).tailwind.css,'styles/rail.css');
 assert.match(stylesheet,/tailwindcss" source\(none\)/);
 assert.match(bundler,/publicDir: false/);
 assert.match(host,/attachShadow\(\{ mode: "open" \}\)/);
 assert.match(host,/session\.root\.unmount\(\)/);
 assert.match(build,/bakery-rails\.mjs/);
 assert.match(sw,/\/react-rails\/bakery-rails\.mjs/);
 assert.match(app,/function mountReviewRail1015\(\)\{\s*if\(!state\.profile\|\|!state\.user\?\.id\)return;/);
 assert.doesNotMatch(app,/review-rails/);
 const asset=app.match(/import\('(\/react-rails\/bakery-rails\.mjs\?v=\d+)'\)/)?.[1];
 assert.ok(asset && sw.includes("'"+asset+"'"),'signed-in gallery bundle must be available offline');
 assert.match(app,/\.catch\(\(\)=>host\.remove\(\)\)/);
 assert.match(app,/host\.isConnected&&state\.user\?\.id===account&&state\.page===page/);
});
test('private badge data stays inside existing role protection, and sample screens publish no staff records',async()=>{
 const [app,demo,team,catalog]=await Promise.all(['app.js','rails/demo.tsx','components/ui/team-lanyard-rail.tsx','components/ui/product-rail-gallery.tsx'].map(src));
 const bridge=app.slice(app.indexOf('function mountReviewRail1015'),app.indexOf('function render(){',app.indexOf('function mountReviewRail1015')));
 assert.match(bridge,/page==='team'&&owner\(\)&&pagesFor/);
 assert.match(bridge,/state\.team\.filter\(p=>p\.role==='staff'&&p\.active\)/);
 assert.match(bridge,/id:account,name:state\.profile\.full_name/);
 assert.match(bridge,/strictCatalogVisual\(product,chosen\.url/);
 assert.doesNotMatch(bridge,/\.rpc\(|\.insert\(|\.update\(|\.delete\(|fetch\(/);
 assert.doesNotMatch(demo,/profiles|staffInvites|avatar_path|supabase|unsplash|21st\.dev/);
 assert.doesNotMatch(team,/qrPath|barcode\(/);
 assert.match(catalog,/showModal\(\)/);
});

test('My Profile uses one static identity card and preserves account controls',async()=>{
 const [app,css]=await Promise.all(['app.js','ui-aura-v988.css'].map(src));
 const bridge=app.slice(app.indexOf('function mountReviewRail1015'),app.indexOf('function render(){',app.indexOf('function mountReviewRail1015')));
 assert.doesNotMatch(bridge,/page==='profile'|dataset\.appRail1015='profile'/);
 assert.match(bridge,/page==='team'&&owner\(\)&&pagesFor/);
 const profile=app.slice(app.indexOf('function profilePage()'),app.indexOf('function pageBody()'));
 assert.equal([...profile.matchAll(/profile-identity-card1024/g)].length,1);
 assert.equal([...profile.matchAll(/<div class="profile-avatar/g)].length,1);
 assert.doesNotMatch(profile,/lanyard|Flip your badge|bakery-rail/);
 for (const control of ['avatarUpload','updateProfileForm','j331CheckUpdate','profileLogout']) assert.ok(profile.includes('id="'+control+'"'));
 assert.match(css,/profile-photo-control1024:focus-within/);
 assert.doesNotMatch(css,/data-app-rail1015=profile/);
});

test('Catalog opts into floating presentation while lanyards remain their own component',async()=>{
 const [host,gallery,style]=await Promise.all(['rails/entry.tsx','components/ui/product-rail-gallery.tsx','ui-aura-v988.css'].map(src));
 assert.match(host,/hanger="none" presentation="floating"/);
 assert.match(host,/<TeamLanyardRail /);
 assert.match(gallery,/floating \? "none" : hanger/);
 assert.match(gallery,/count > 0 && !floating && <div aria-hidden="true" data-rail/);
 assert.match(gallery,/!floating && hanger === "none"/);
 assert.match(gallery,/data-floating-shadow/);
 assert.match(gallery,/motion-reduce:transition-none/);
 assert.match(style,/role-pill:not\(\.offline-pill\)/);
});

test('the deferred legacy decorator leaves the native Profile editor alone',async()=>{
 const code=await src('workflow-ui-v27.js');
 const form={id:'updateProfileForm',hidden:true};
 const editor={getAttribute:key=>key==='aria-controls'?form.id:null};
 const profile={dataset:{},querySelector:selector=>selector==='#profileEdit1025'?editor:null};
 let mutation;
 const doc={querySelector:selector=>({'.profile-main':profile,'#updateProfileForm':form,'#app':{}}[selector]??null),
  createElement:()=>assert.fail('Legacy decorator inserted a second editor')};
 runInNewContext(code,{document:doc,MutationObserver:class{constructor(callback){mutation=callback}observe(){}},setTimeout:fn=>fn()});
 mutation();
 assert.equal(profile.dataset.editPopup,undefined);
 assert.equal(form.hidden,true);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {bestCatalogDisplay} from '../catalog-tools.js';
import {workflowPriorities} from '../workflow-intelligence-v260.mjs';

const file = path => new URL('../' + path, import.meta.url);
const read = path => readFileSync(file(path), 'utf8');
const app = read('app.js');

test('sign-in art, local fonts and both stylesheets are in the build and offline shell', () => {
  const build = read('scripts/build-public-v454.cjs');
  const worker = read('sw.js');
  const index = read('index.html');
  const version = index.match(/name="app-build" content="(\d+)"/)[1] + '00';
  assert.ok(index.includes('/cinema.css?v=' + version));
  assert.ok(worker.includes('/cinema.css?v=' + version));
  for (const asset of ['cinema.css','customer-display.css','bakery-dawn.webp','dm-sans.woff2',
    'fraunces.woff2','fraunces-italic.woff2','store-symbols.ttf']) {
    assert.ok(build.includes(asset) && worker.includes('/' + asset), asset);
    assert.ok(readFileSync(file(asset)).length > 1000, asset);
  }
  for (const sheet of ['cinema.css','customer-display.css']) {
    assert.doesNotMatch(read(sheet), /url\(["']?https?:/);
    assert.match(read(sheet), /store-symbols\.ttf/);
  }
  assert.ok(readFileSync(file('bakery-dawn.webp')).length < 256 * 1024);
});

test('the approved shelf uses the existing inspector and never exposes an invalid or inactive price', () => {
  const source = app.slice(app.indexOf('function lookupShelf()'), app.indexOf('function lookupPage()'));
  const html = s => String(s).replaceAll('<','&lt;').replaceAll('"','&quot;');
  const render = (products, isOwner) => runInNewContext(source + '\nlookupShelf()', {
    bestCatalogDisplay, state:{products}, owner:()=>isOwner, html,
    photo:()=>'', peso:n=>'₱'+n, catalogDisplayName:s=>s
  });
  const invalid = [{id:'old',active:false},{id:'m',merged_into:'a'},{id:'bad',selling_price:'Infinity'},
    {id:'missing',selling_price:null},{id:'unset',selling_price:0}].map(x=>({name:x.id,selling_price:35,...x}));
  assert.equal(render(invalid, true), '');
  const valid = Array.from({length:7},(_,i)=>Object.freeze({id:'p'+i,name:'Bread '+i+' <fresh>',selling_price:20+i}));
  for (const owner of [true,false]) {
    const markup = render(Object.freeze(invalid.concat(valid)),owner);
    assert.equal((markup.match(/data-lookup=/g)||[]).length,5);
    assert.ok(markup.includes('data-page="'+(owner?'products':'catalog')+'"'));
    assert.ok(markup.includes('data-lookup="p0"') && markup.includes('₱20'));
    assert.doesNotMatch(markup, /<fresh>|data-addcart|data-lookup="p5"/);
  }
});

test('one review destination and no live work queue in offline mode', () => {
  assert.equal((app.match(/data-staff-estimate-mount/g)||[]).length,1);
  assert.match(read('staff-estimate-approval.js'), /const mountTarget='\[data-staff-estimate-mount\]'/);
  const records = {purchases:[{status:'draft'},{status:'posted'}],staffEstimateRecords:[{status:'pending'}]};
  const work = workflowPriorities(records);
  assert.match(work.find(x=>x.page==='receipts').detail,/^1 draft ·/);
  assert.ok(work.some(x=>x.page==='discoveries'));
  assert.deepEqual(workflowPriorities({...records,offline:true}).map(x=>x.page),['lookup']);
});

test('password manager hooks and reduced motion preferences remain available', () => {
  assert.match(app, /id="entryPassword"[^>]*autocomplete="current-password"/);
  assert.match(app, /id="entryReveal" type="button"[^>]*aria-controls="entryPassword"/);
  assert.match(app, /type="email" autocomplete="username"/);
  const css = read('cinema.css');
  assert.match(css, /prefers-reduced-motion:no-preference/);
  assert.match(css, /data-j450-effects=full/);
  assert.match(css, /data-j27-motion=off/);
});

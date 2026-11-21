"""Offline, mocked Chromium regression: Catalog, free lookup, scanner, crop and Owner approval UX."""
import json, re, base64
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
app=(root/'app.js').read_text()
app=re.sub(r'^import .*?;\n','',app,flags=re.M)
app=re.sub(r'^const db=configured\?.*?;',"const db=createClient();",app,count=1,flags=re.M)
helpers=''
for name in ['product-tools.js','catalog-tools.js','avatar-crop.js']:
    t=(root/name).read_text().replace('export const ','const ').replace('export function ','function ').replace('export async function ','async function ')
    helpers+=t+'\n'
lens=(root/'gemini-lookup.js').read_text()
lens=re.sub(r'^import .*?;\n','',lens,flags=re.M)
css=(root/'style.css').read_text()+'\n'+(root/'gemini-lookup.css').read_text()
mock="""
window.JOHAIRAH_CONFIG={};window.aiCalls=[];window.publicCalls=[];window.dbCalls=[];Object.defineProperty(window.crypto,'randomUUID',{configurable:true,value:()=> 'mock-crop-id'});
function createClient(){return {
 auth:{getSession:async()=>({data:{session:{access_token:'test-token'}}})},
 functions:{invoke:async(name,{body})=>{window.aiCalls.push({name,query:body.query,image:!!body.imageBase64});return {data:{text:'PRODUCT: Lucky Me Pancit Canton Original 60g\\nBRAND / MODEL: Lucky Me!\\nSIZE: 60g\\nPHP PRICE: unavailable\\n3 KEY SPECS: 1. Noodles 2. 60g 3. Cooks quickly',sources:[],grounded:false},error:null}}},
 rpc:async(name,args)=>{window.dbCalls.push({name,args});return {data:{saved:1},error:null}},
 storage:{from:()=>({getPublicUrl:path=>({data:{publicUrl:'https://example.org/'+path}}),upload:async()=>({error:null})})},
 from:()=>({update:()=>({eq:async()=>({error:null})})}),
 } }
window.fetch=async input=>{if(String(input).startsWith('/api/public-search?')){window.publicCalls.push(String(input));return new Response(JSON.stringify(window.fakePublic),{status:200,headers:{'Content-Type':'application/json'}});}throw Error('Unexpected fetch '+input);};
"""
public={"products":[{"code":"4801111111111","product_name":"Lucky Me Pancit Canton Original 60g","brands":"Lucky Me!","quantity":"60g","image_url":"https://example.org/pancit.jpg","source":"Open Food Facts","source_url":"https://world.openfoodfacts.org/product/4801111111111","public_price":{"price":18.5,"currency":"PHP","kind":"observed","date":"2026-11-21","source":"Open Prices","source_url":"https://prices.openfoodfacts.org/p/1"}}],"sources":["Open Food Facts","Open Prices"]}
products=[
 {"id":"p1","name":"Lucky Me Pancit Canton Original 60g","sku":"LMP60","barcode":"4801111111111","category":"Grocery","pack_size":"60g","unit":"piece","selling_price":21,"active":True,"aliases":["Pancit Canton"]},
 {"id":"p2","name":"Coca Cola Mismo 290ml","sku":"COLA290","barcode":"4801111111112","category":"Drinks","pack_size":"290ml","unit":"bottle","selling_price":19,"active":True,"aliases":[]},
 {"id":"p3","name":"Iodized Salt 250g","sku":"SALT250","barcode":None,"category":"Grocery","pack_size":"250g","unit":"pack","selling_price":13,"active":True,"aliases":[]},
]
setup=f"""
{mock}
window.fakePublic={json.dumps(public)};
{helpers}
{app}
state.profile={{user_id:'u1',full_name:'Staff Tester',role:'staff',active:true}};state.user={{id:'u1',email:'staff@test.local'}};state.products={json.dumps(products)};
state.page='catalog';render();window.testState=state;window.renderApp=render;
window.JOHAIRAH_CONFIG={{url:'https://test.supabase.co',publishableKey:'test-public'}};
(function(){{{lens}\n}})();
"""
html=f'<html><head><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"/><style>{css}</style></head><body><div id="app"></div><script type="module">{setup}</script></body></html>'
png=base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScL/nwAAAABJRU5ErkJggg==')
with sync_playwright() as pw:
 browser=pw.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for width in (375,820,1440):
  context=browser.new_context(viewport={'width':width,'height':880},service_workers='block')
  page=context.new_page();errs=[];page.on('pageerror',lambda e:errs.append(str(e)))
  page.route('**/*',lambda r:r.abort())
  page.set_content(html,wait_until='domcontentloaded')
  page.wait_for_selector('#staffCatalogSearch',timeout=5000)
  assert page.locator('.staff-product-tile').count()==3,(width,page.locator('body').inner_text()[:500])
  assert page.locator('h3').filter(has_text='Drinks').count()>=1
  page.locator('#staffCatalogSearch').fill('coca')
  assert page.locator('.staff-product-tile').count()==1
  page.locator('#staffCatalogSearch').fill('')
  page.locator('[data-catalog-category="Noodles"]').click()
  assert page.locator('.staff-product-tile').count()==1
  assert page.locator('body').inner_text().count('Owner-approved')>=1
  page.evaluate("window.testState.page='lookup';window.testState.search='';window.renderApp();")
  page.wait_for_selector('#cameraScan')
  assert page.locator('#geminiLensUpload').count()==0
  assert page.locator('#tryGeminiIdentification').is_hidden()
  assert page.locator('#combinedResults').is_hidden()
  page.locator('#scanInput').fill('Lucky Me 60g')
  page.locator('#lookupSubmit').click()
  page.wait_for_function('window.publicCalls.length>0 && document.querySelectorAll("[data-reference]").length>0',timeout=14000)
  assert page.locator('[data-reference]').count()==1
  assert page.evaluate('window.aiCalls.length')==0,'Gemini must not spend quota for typed search'
  assert page.locator('#tryGeminiIdentification').is_visible()
  page.locator('[data-reference="0"]').click()
  assert '₱18.50' in page.locator('#pricePanel').inner_text()
  # Owner-approved match already exists -> do not create another review draft.
  assert page.evaluate("window.dbCalls.filter(x=>x.name==='save_discovered_products').length")==0
  # Optional explicit AI identification calls Gemini once.
  page.locator('#tryGeminiIdentification').click()
  page.wait_for_function('window.aiCalls.length===1',timeout=7000)
  # Camera button opens live camera UI (simulate a denied camera and use file upload).
  page.evaluate("Object.defineProperty(navigator,'mediaDevices',{configurable:true,value:{getUserMedia:async()=>{throw Error('permission denied')}}});")
  page.locator('#cameraScan').click()
  page.wait_for_selector('#cameraImageInput',state='attached')
  page.locator('#cameraImageInput').set_input_files({'name':'label.png','mimeType':'image/png','buffer':png})
  page.wait_for_selector('#tryAIPhoto',timeout=12000)
  assert page.evaluate('window.aiCalls.filter(c=>c.image).length')==0,'Photo scan must not consume free AI quota automatically'
  page.locator('#tryAIPhoto').click()
  page.wait_for_function('window.aiCalls.some(c=>c.image)',timeout=7000)
  assert page.locator('#scanInput').input_value().lower().find('lucky')>=0
  page.evaluate("window.testState.page='profile';window.renderApp();")
  page.wait_for_selector('#avatarUpload',state='attached')
  page.locator('#avatarUpload').set_input_files({'name':'self.png','mimeType':'image/png','buffer':png})
  page.wait_for_selector('.avatar-crop-dialog',timeout=5000)
  assert page.evaluate("getComputedStyle(document.body).overflow")=='hidden'
  page.locator('#avatarZoom').fill('1.2')
  page.locator('#saveAvatarCrop').click()
  page.wait_for_function('window.dbCalls.some(c=>c.name===\'update_my_avatar\')',timeout=10000)
  assert page.locator('.profile-signout').count()==0
  page.evaluate("window.testState.profile.role='owner';window.testState.page='products';window.testState.search='';window.renderApp();")
  page.wait_for_selector('#organizeCatalog')
  assert page.locator('#missingPhotoFilter').is_visible()
  assert page.locator('.catalog-owner-group').count()==3
  page.locator('#missingPhotoFilter').click()
  assert page.locator('#missingPhotoFilter').get_attribute('aria-pressed')=='true'
  page.locator('#organizeCatalog').click()
  assert page.locator('.category-review-modal').is_visible()
  assert page.locator('.category-review-list input').count()>=1
  page.locator('#closeCategoryReview').click()
  assert page.evaluate('document.documentElement.scrollWidth<=window.innerWidth'),(width,page.evaluate('document.documentElement.scrollWidth'))
  assert not errs,(width,errs)
  print('V14 browser UX passed:',width,'px')
  if width in (375,1440):
   page.evaluate("window.testState.profile.role='staff';window.testState.page='catalog';window.renderApp();")
   page.screenshot(path=str(root/'tests'/f'v13_catalog_{width}.png'),full_page=True)
  context.close()
 browser.close()
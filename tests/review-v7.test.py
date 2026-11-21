"""Browser smoke tests for V7 Owner review queue and Staff auto-save, no production writes."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,re
root=Path(__file__).resolve().parents[1];out=Path('/mnt/data/bakery-tests');out.mkdir(exist_ok=True)
js=(root/'app.js').read_text();css=(root/'style.css').read_text()
js=re.sub(r"^import \{ createClient \} from .*?;",'const createClient=()=>({});',js,count=1)
mock_db="""
const db={
 auth:{getSession:async()=>({data:{session:{access_token:'test'}}}),onAuthStateChange:()=>({}),getUser:async()=>({data:{user:null}})},
 rpc:async(name,args)=>{window.__rpcCalls.push({name,args});return {data:name==='save_discovered_products'?{saved:2,limited:false}:{published:true},error:null}},
 from:table=>({update:fields=>({eq:()=>({select:()=>({single:async()=>{window.__updatedFields=fields;return {data:{...state.discoveries.find(x=>x.status==='pending'),...fields},error:null}}})})})})
};
"""
js=re.sub(r'^const db=configured\?.*?;',mock_db,js,count=1,flags=re.M)
fixtures=[dict(id='product-1',sku='GTW-50',barcode='4800123456789',name='Great Taste White Twin Pack',pack_size='50g',description='Coffee mix',category='Coffee',unit='piece',selling_price=17,aliases=['Great Taste'],image_url=None,active=True)]
found=[dict(id='review-1',identity_key='barcode:4801231231234',product_name='Lucky Me Pancit Canton Original',brand='Lucky Me',pack_size='60g',barcode='4801231231234',image_url='https://example.com/pack.png',category='Grocery',unit='piece',description='',status='pending',times_seen=3,first_seen='2026-11-21T10:00:00Z',last_seen='2026-11-21T12:00:00Z',proposed_sku=None,proposed_price=None)]
sources=[dict(id='source-1',discovery_id='review-1',source_name='PinoyNegosyo',source_url='https://pinoynegosyo.net/sari-sari-store-price-list-1632.html',reference_price=18,price_kind='suggested',price_date='2026-01-31',last_seen='2026-11-21T10:00:00Z')]
public={'products':[{'code':'4801231231234','product_name':'Lucky Me Pancit Canton Original','brands':'Lucky Me','quantity':'60g','source':'Open Food Facts','source_url':'https://world.openfoodfacts.org/product/4801231231234','image_url':'https://example.com/product.png','public_price':{'price':18,'currency':'PHP','kind':'observed','date':'2026-11-01','source_url':'https://prices.openfoodfacts.org/app/prices?product_code=4801231231234'}}],'sources':['Open Food Facts']}
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 for name,w,h,role,page in [('windows',1450,900,'owner','discoveries'),('ipad',820,1180,'owner','discoveries'),('android',393,852,'owner','discoveries'),('staff',393,852,'staff','lookup')]:
  ctx=browser.new_context(viewport={'width':w,'height':h},is_mobile=w<650,has_touch=w<650,service_workers='block');ctx.route('**/*',lambda r:r.abort())
  suffix=f"\nload=async()=>render();state.profile={{role:'{role}',user_id:'u1',full_name:'Tester',active:true}};state.user={{id:'u1',email:'test@example.test'}};state.products={json.dumps(fixtures)};state.discoveries={json.dumps(found)};state.discoverySources={json.dumps(sources)};state.page='{page}';render();"
  stub=f"<script>window.__rpcCalls=[];window.fetch=async url=>String(url).includes('/api/public-search')?{{ok:true,json:async()=>({json.dumps(public)})}}:{{ok:false}};</script>"
  document='<html><head><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>'+css+'</style></head><body><div id="app"></div><script>window.JOHAIRAH_CONFIG={};</script>'+stub+'<script type="module">'+js+suffix+'</script></body></html>'
  pageObj=ctx.new_page();errors=[];pageObj.on('pageerror',lambda err: errors.append(str(err)))
  pageObj.set_content(document,wait_until='domcontentloaded');pageObj.wait_for_timeout(200)
  assert pageObj.evaluate('document.documentElement.scrollWidth <= innerWidth'),(name,pageObj.evaluate('document.documentElement.scrollWidth'))
  if role=='owner':
   assert pageObj.locator('.discovery-item').count()==1,(name,pageObj.locator('body').inner_text()[-2000:])
   assert pageObj.locator('.review-source').count()==1
   assert pageObj.locator('#publishDiscovery').count()==1
   assert pageObj.locator('.review-image-stage .discovery-photo.large').count()==1
   pageObj.locator('input[name=approved_price]').fill('24.5')
   pageObj.locator('input[name=description]').fill('Verified exact 60g variant') if pageObj.locator('input[name=description]').count() else pageObj.locator('textarea[name=description]').fill('Verified exact 60g variant')
   pageObj.locator('#saveDiscoveryDraft').click();pageObj.wait_for_timeout(250)
   assert pageObj.evaluate('window.__updatedFields.proposed_price')==24.5,(name,pageObj.evaluate('window.__updatedFields'))
   assert pageObj.locator('#publishDiscovery').count()==1
   pageObj.screenshot(path=str(out/f'v7_review_{name}.png'),full_page=True)
  else:
   assert pageObj.locator('[data-page=discoveries]').count()==0
   pageObj.locator('#scanInput').fill('Lucky Me');pageObj.wait_for_timeout(1200)
   assert pageObj.locator('.reference-row').count()==1
   assert pageObj.evaluate("window.__rpcCalls.filter(c=>c.name==='save_discovered_products').length")>=1
   assert 'saved for Owner review' in pageObj.locator('#discoverySaved').inner_text()
   pageObj.screenshot(path=str(out/'v7_staff_lookup.png'),full_page=True)
  assert not errors,(name,errors)
  print(name,'passed')
  ctx.close()
 browser.close()
print('V7 browser tests passed')
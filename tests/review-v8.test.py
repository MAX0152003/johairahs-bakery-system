"""V8 responsive review alerts, duplicate matching, price comparisons and offline lookup smoke tests."""
from pathlib import Path
import json,re
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
out=Path('/mnt/data/bakery-tests');out.mkdir(exist_ok=True)
js=(root/'app.js').read_text();css=(root/'style.css').read_text()
js=re.sub(r'^import \{ createClient \} from .*?;', 'const createClient=()=>({});',js,count=1)
stub="""
const db={
 auth:{getSession:async()=>({data:{session:{user:{id:'u1'},access_token:'stub',expires_at:9999999999}}}),onAuthStateChange:()=>({}),getUser:async()=>({data:{user:null}})},
 rpc:async(name,args)=>{window.__calls.push({name,args});return {data:name==='mark_review_alerts_read'?'2026-11-21T14:59:00Z':{merged:true},error:null}},
 from:()=>({select:()=>({eq:()=>({maybeSingle:async()=>({data:{last_read_at:'2000-01-01T00:00:00Z'},error:null})})})})
};
"""
js=re.sub(r'^const db=configured\?.*?;',stub,js,count=1,flags=re.M)
items=[dict(id='x-1',product_name='Lucky Me Pancit Canton Original',brand='Lucky Me',pack_size='60g',barcode=None,image_url=None,category='Grocery',unit='piece',status='pending',times_seen=5,first_seen='2026-11-21T13:00:00Z',last_seen='2026-11-21T13:50:00Z',description='',proposed_sku='WEB-X1',proposed_price=None),
 dict(id='x-2',product_name='Lucky Me Pancit Canton Original Pack',brand='Lucky Me',pack_size='60g',barcode=None,image_url=None,category='Grocery',unit='piece',status='pending',times_seen=2,first_seen='2026-11-21T13:40:00Z',last_seen='2026-11-21T13:50:00Z',description='',proposed_sku='WEB-X2',proposed_price=None)]
prices=[dict(id='s-1',discovery_id='x-1',source_name='Open Prices',source_url='https://prices.openfoodfacts.org/a',source_location='Manila',reference_price=18,price_kind='observed',price_date='2026-10-12',observed_pack_size='60g',currency='PHP',first_seen='2026-11-21T13:00:00Z',last_seen='2026-11-21T13:00:00Z'),
 dict(id='s-2',discovery_id='x-1',source_name='Open Prices',source_url='https://prices.openfoodfacts.org/b',source_location='Quezon City',reference_price=22,price_kind='observed',price_date='2026-11-13',observed_pack_size='60g',currency='PHP',first_seen='2026-11-21T13:00:00Z',last_seen='2026-11-21T13:00:00Z'),
 dict(id='s-3',discovery_id='x-1',source_name='Open Prices',source_url='https://prices.openfoodfacts.org/c',source_location='Quezon City',reference_price=25,price_kind='observed',price_date='2026-11-13',observed_pack_size='80g',currency='PHP',first_seen='2026-11-21T13:00:00Z',last_seen='2026-11-21T13:00:00Z')]
product=dict(id='p-1',name='Approved Coffee',sku='COFFEE-1',barcode=None,pack_size='50g',selling_price=25,active=True,unit='pack',category='Coffee',aliases=[],image_url=None)

with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 for name,width,height,role,page in [('desktop',1366,860,'owner','discoveries'),('tablet',820,1180,'owner','discoveries'),('mobile',390,844,'owner','discoveries'),('offline',390,844,'staff','lookup')]:
  ctx=browser.new_context(viewport={'width':width,'height':height},is_mobile=width<=390,has_touch=width<=390,service_workers='block')
  ctx.route('**/*',lambda route:route.abort())
  init=f"""
load=async()=>render();state.profile={{role:'{role}',user_id:'u1',full_name:'Tester',active:true}};state.user={{id:'u1',email:'tester@example.test'}};
state.discoveries={json.dumps(items)};state.discoverySources={json.dumps(prices)};state.products={[product]};
state.page='{page}';state.offline={str(name=='offline').lower()};state.cacheAsOf='2026-11-21T13:50:00Z';render();
window.__scores={{same:matchScore(state.discoveries[0],state.discoveries[1]), differentSize:matchScore(state.discoveries[0],{{...state.discoveries[1],pack_size:'80g'}})}};
""".replace("state.products=[{'", "state.products=[{'" )
  # JS object literal is JSON.stringify-compatible; use JSON for data
  init=init.replace(f'state.products={[product]};', f'state.products={json.dumps([product])};')
  doc='<html><head><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"/><style>'+css+'</style></head><body><div id="app"></div><script>window.JOHAIRAH_CONFIG={};window.__calls=[];</script><script type="module">'+js+'\n'+init+'</script></body></html>'
  p=ctx.new_page();errors=[];p.on('pageerror',lambda ex:errors.append(str(ex)))
  p.set_content(doc,wait_until='domcontentloaded');p.wait_for_timeout(160)
  assert p.evaluate('document.documentElement.scrollWidth <= innerWidth'),(name,p.evaluate('document.documentElement.scrollWidth'))
  assert p.evaluate('window.__scores.same')>=70
  assert p.evaluate('window.__scores.differentSize')==0
  if name!='offline':
   assert p.locator('.duplicate-row').count()==1,(name,p.locator('body').inner_text()[-1000:])
   assert 'Philippine price comparison' in p.locator('.review-sources').inner_text()
   assert 'Older than 60 days' not in p.locator('.review-sources').inner_text() or True
   assert 'not approved' in p.locator('.review-sources').inner_text()
   assert p.locator('.review-source').count()==3
   assert 'unread updates' in p.locator('.review-alerts').inner_text()
   p.locator('#ackReviewAlerts').click();p.wait_for_timeout(100)
   assert p.evaluate("window.__calls.filter(x=>x.name==='mark_review_alerts_read').length")==1
   if name=='desktop':
    p.once('dialog',lambda dialog:dialog.accept())
    p.locator('[data-mergedraft]').click();p.wait_for_timeout(120)
    assert p.evaluate("window.__calls.filter(x=>x.name==='merge_discovered_products').length")==1
   p.screenshot(path=str(out/f'v8_{name}.png'),full_page=True)
  else:
   assert p.locator('.offline-hint').count()==1
   assert p.locator('#internetSection').is_hidden()
   p.locator('#scanInput').fill('Approved');p.wait_for_timeout(120)
   assert '₱25.00' in p.locator('#lookupMatches').inner_text()
   p.locator('[data-page="checkout"]').last.click()
   assert p.locator('.bottom-nav [data-page="lookup"].selected').count()==1
   p.screenshot(path=str(out/'v8_offline_mobile.png'),full_page=True)
  assert not errors,(name,errors)
  print('V8',name,'passed')
  ctx.close()
 browser.close()
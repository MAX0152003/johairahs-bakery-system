"""V9 regression: catalog relevance, distinct pack sizes, Owner duplicate triage, mobile layout."""
from pathlib import Path
import json,re
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
out=Path('/mnt/data/bakery-tests-v9');out.mkdir(exist_ok=True)
js=(root/'app.js').read_text();css=(root/'style.css').read_text()
js=re.sub(r'^import \{ createClient \} from .*?;', 'const createClient=()=>({});',js,count=1)
stub="""const db={auth:{getSession:async()=>({data:{session:{user:{id:'u1'},access_token:'stub',expires_at:9999999999}}}),onAuthStateChange:()=>({}),getUser:async()=>({data:{user:null}})},rpc:async()=>({data:{},error:null})};"""
js=re.sub(r'^const db=configured\?.*?;',stub,js,count=1,flags=re.M)
products=[
  dict(id='p1',name='Coke Mismo 290mL',barcode='4800000000001',sku='COCA290',unit='bottle',pack_size='290ml',category='Beverages',aliases=['Coke 290ml'],active=True,selling_price=20,image_url=None),
  dict(id='p2',name='Coke Mismo 500mL',barcode='4800000000002',sku='COCA500',unit='bottle',pack_size='500ml',category='Beverages',aliases=['Coke 500ml'],active=True,selling_price=32,image_url=None),
  dict(id='p3',name='Vitamilk Banana 300ml',barcode=None,sku='VITABAN300',unit='bottle',pack_size='300ml',category='Beverages',aliases=[],active=True,selling_price=35,image_url=None)
]
reviews=[dict(id='d1',product_name='Coke Mismo 290mL',brand='Coca-Cola',pack_size='290ml',barcode='4800000000001',image_url=None,status='pending',times_seen=4,first_seen='2026-11-21T10:00:00Z',last_seen='2026-11-21T10:00:00Z',unit='bottle',category='Beverages',description='',proposed_sku=None,proposed_price=None)]
flags=[dict(discovery_id='d1',match_kind='catalog',match_id='p1',score=100,reason='Barcode already in catalog')]
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 for name,w,h,role,page in [('windows',1380,850,'owner','discoveries'),('ipad',820,1080,'owner','discoveries'),('android',393,852,'staff','lookup'),('iphone',375,812,'staff','lookup')]:
  ctx=browser.new_context(viewport={'width':w,'height':h},is_mobile=w<=393,has_touch=w<=393,service_workers='block')
  ctx.route('**/*',lambda route:route.abort())
  init=f'''load=async()=>render();state.profile={{role:'{role}',user_id:'u1',full_name:'Tester',active:true}};state.user={{id:'u1',email:'tester@example.test'}};state.products={json.dumps(products)};state.discoveries={json.dumps(reviews)};state.discoveryMatches={json.dumps(flags)};state.discoverySources=[];state.page='{page}';render();'''
  doc='<html><head><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"/><style>'+css+'</style></head><body><div id="app"></div><script>window.JOHAIRAH_CONFIG={};</script><script type="module">'+js+'\n'+init+'</script></body></html>'
  p=ctx.new_page();errors=[];p.on('pageerror',lambda ex:errors.append(str(ex)))
  p.set_content(doc,wait_until='domcontentloaded');p.wait_for_timeout(120)
  assert p.evaluate('document.documentElement.scrollWidth <= innerWidth'),(name,p.evaluate('document.documentElement.scrollWidth'))
  if role=='owner':
   assert p.locator('.discovery-flag-badge').count()==1
   assert p.locator('.auto-match-alert').count()==1
   p.locator('[data-reviewmatch]').first.click()
   assert p.locator('.match-dialog').is_visible()
   assert 'Coke Mismo 290mL' in p.locator('.match-dialog').inner_text()
   p.locator('#closeMatch').click()
   assert p.locator('.match-dialog').count()==0
  else:
   assert p.locator('#storeSection').is_hidden(),name
   p.locator('#scanInput').fill('Beverages')
   assert p.locator('#storeSection').is_hidden(),'category-only should not match'
   p.locator('#scanInput').fill('Coke 290ml')
   assert p.locator('#storeSection').is_visible()
   assert p.locator('#lookupMatches .result-item').count()==1, p.locator('#lookupMatches').inner_text()
   assert '₱20.00' in p.locator('#lookupMatches').inner_text()
   p.locator('#scanInput').fill('Coke 500ml')
   assert p.locator('#lookupMatches .result-item').count()==1
   assert '₱32.00' in p.locator('#lookupMatches').inner_text()
   p.locator('#scanInput').fill('unknown pancake')
   assert p.locator('#storeSection').is_hidden()
   p.locator('#scanInput').fill('Vitamilk Banana')
   assert p.locator('#lookupMatches .result-item').count()==1
  assert not errors,(name,errors)
  p.screenshot(path=str(out/f'v9_{name}.png'),full_page=True)
  print('V9 UI passed',name)
  ctx.close()
 browser.close()
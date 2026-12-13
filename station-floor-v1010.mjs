const zones=[
 {id:'counter',name:'Front counter',mark:'01',icon:'M5 9h14l2 5H3l2-5Zm0 5v6h14v-6M8 9V4h8v5m-7 7h6',keys:['lookup','checkout','gcash']},
 {id:'shelves',name:'Shop floor',mark:'02',icon:'M4 4v16m16-16v16M4 9h16M4 15h16M7 6h3m4 0h3M7 12h5m3 6h2',keys:['catalog','products','inventory','discoveries','pricing']},
 {id:'receiving',name:'Receiving desk',mark:'03',icon:'M4 8l8-4 8 4v9l-8 4-8-4V8Zm0 0 8 4 8-4m-8 4v9m-4-15 8 4',keys:['receipts','suppliers','compare']},
 {id:'office',name:'Back office',mark:'04',icon:'M4 20h16V8l-8-4-8 4v12Zm4 0v-5h8v5M8 10h2m4 0h2',keys:['admin','dashboard','smart','sales','transactions','team','profile']}
];
const tasks={
 lookup:['Price lookup','Find a product by name or scan its barcode.','Find a price'],
 checkout:['Cashier','Scan goods, review the basket, and complete the sale.','Open cashier'],
 gcash:['GCash','Check receipt and claim evidence before recording a claim.','Check a receipt'],
 catalog:['Catalog','Browse approved stock by category and inspect product details.','Browse products'],
 products:['Products','Manage catalog items and their approved photos.','Open products'],
 inventory:['Inventory','See on-hand quantities and review stock movement.','Open inventory'],
 discoveries:['Product review','Review staff estimates, product matches, and photo issues.','Review products'],
 pricing:['Selling prices','Review costs and set approved selling prices.','Open pricing'],
 receipts:['Supplier receipts','Capture and review a receipt before posting stock.','Open receiving'],
 suppliers:['Suppliers','Find supplier details and posted receipt history.','Open suppliers'],
 compare:['Supplier comparison','Compare recorded unit costs for the same product.','Compare suppliers'],
 admin:['Operations center','Check immediate work across receiving, products, and stock.','Open operations'],
 dashboard:['Owner dashboard','See the store’s sales and financial overview.','Open dashboard'],
 smart:['Smart operations','Review what needs attention and follow up on issues.','Open smart operations'],
 sales:['Sales','Review sales, refunds, and recorded totals.','Open sales'],
 transactions:['Transactions','Find and review recorded transactions.','Open transactions'],
 team:['Team & access','Manage staff invitations and access.','Open team access'],
 profile:['My profile','Change your appearance and device preferences.','Open my profile']
};
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=(d,cls='')=>'<svg class="'+cls+'" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>';
export function stationArea(page){return zones.find(z=>z.keys.includes(page))??zones[3]}
export function floorModel(allowed,page){
 const keys=new Set(Array.isArray(allowed)?allowed:[]);
 const groups=zones.map(z=>({...z,stations:z.keys.filter(key=>keys.has(key)).map(key=>{const [label,description,action]=tasks[key];return {key,label,description,action};})})).filter(z=>z.stations.length);
 const initial=groups.find(z=>z.stations.some(s=>s.key===page))??groups[0]??null;
 return {groups,initial,first:initial?.stations.find(s=>s.key===page)??initial?.stations[0]??null,current:page};
}
export function floorHeaderMarkup(){
 return '<button type="button" id="jhbStationFloor1010" class="station-trigger1010" aria-label="Open store floor" aria-haspopup="dialog" title="Open store floor">'+icon('M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2V6Zm6-2v14m6-12v14')+'<span>Store floor</span></button>';
}
export function renderStationFloor(model,{offline=false}={}){
 if(!model.initial)return '';
 return '<div class="floor1010" data-floor1010 data-floor-zone="'+model.initial.id+'"><div class="floor-board1010"><svg class="floor-walkway1010" aria-hidden="true" viewBox="0 0 640 420" preserveAspectRatio="none"><path d="M-10 210H650M320 -10V430" stroke="currentColor" fill="none" stroke-width="22" opacity=".075"/><path d="M-10 210H650M320 -10V430" stroke="currentColor" fill="none" stroke-dasharray="6 10" opacity=".35"/><circle cx="320" cy="210" r="26" fill="none" stroke="currentColor" opacity=".2"/><circle cx="320" cy="210" r="5" fill="currentColor" opacity=".5"/></svg><div class="floor-zone-grid1010" role="group" aria-label="Store areas">'+model.groups.map(z=>'<button type="button" class="floor-zone1010" data-floor-select="'+z.id+'" aria-pressed="'+String(z.id===model.initial.id)+'"><span class="floor-zone-number1010" aria-hidden="true">AREA '+z.mark+'</span>'+icon(z.icon,'floor-zone-icon1010')+'<strong>'+esc(z.name)+'</strong><span class="floor-zone-count1010">'+z.stations.length+' '+(z.stations.length===1?'station':'stations')+'</span></button>').join('')+'</div></div><div class="floor-inspector1010"><div class="floor-choices1010"><h3 data-floor-area-title></h3><div data-floor-stations role="group" aria-label="Stations in this area"></div></div><div class="floor-selected1010" aria-live="polite"><span class="floor-selected-state1010" data-floor-current hidden>Current station</span><h3 data-floor-title></h3><p data-floor-description></p></div><button type="button" class="floor-open1010" data-floor-open></button>'+(offline?'<small class="floor-offline1010">Only stations available offline are shown.</small>':'')+'</div></div>';
}
export function bindStationFloor(root,model,onOpen){
 const floor=root?.querySelector('[data-floor1010]');
 if(!floor||!model.initial||typeof onOpen!=='function')return;
 const list=floor.querySelector('[data-floor-stations]'),go=floor.querySelector('[data-floor-open]');
 const areaTitle=floor.querySelector('[data-floor-area-title]');
 let zone=model.initial,key=model.first.key;
 const zonesEls=[...floor.querySelectorAll('[data-floor-select]')];
 const updateDetail=()=>{
  const station=zone.stations.find(s=>s.key===key);
  if(!station)return;
  floor.querySelector('[data-floor-title]').textContent=station.label;
  floor.querySelector('[data-floor-description]').textContent=station.description;
  floor.querySelector('[data-floor-current]').hidden=station.key!==model.current;
  go.textContent=station.key===model.current?'Return to '+station.label:station.action;
  for(const item of list.children)item.setAttribute('aria-pressed',String(item.dataset.floorStation===key));
 };
 const updateZone=(target)=>{
  const next=model.groups.find(g=>g.id===target);
  if(!next||next===zone&&list.childElementCount)return;
  zone=next;
  key=zone.stations.find(s=>s.key===model.current)?.key??zone.stations[0].key;
  floor.dataset.floorZone=zone.id;
  areaTitle.textContent=zone.name;
  for(const el of zonesEls)el.setAttribute('aria-pressed',String(el.dataset.floorSelect===zone.id));
  list.replaceChildren(...zone.stations.map(s=>{
   const b=root.ownerDocument.createElement('button');
   b.type='button';b.dataset.floorStation=s.key;
   b.textContent=s.label;
   if(s.key===model.current)b.setAttribute('aria-current','page');
   return b;
  }));
  updateDetail();
 };
 const neighbors=(event,buttons,attr,select)=>{
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(event.key)||!buttons.includes(event.target))return;
  event.preventDefault();
  const i=buttons.indexOf(event.target),n=buttons.length;
  const j=event.key==='Home'?0:event.key==='End'?n-1:(i+(['ArrowRight','ArrowDown'].includes(event.key)?1:-1)+n)%n;
  const next=buttons[j];select(next.dataset[attr]);next.focus();
 };
 const selectStation=(dest)=>{
  if(!zone.stations.some(s=>s.key===dest))return;
  key=dest;updateDetail();
 };
 for(const el of zonesEls)el.addEventListener('click',()=>updateZone(el.dataset.floorSelect));
 const grid=floor.querySelector('.floor-zone-grid1010');
 grid.addEventListener('keydown',e=>neighbors(e,zonesEls,'floorSelect',updateZone));
 list.addEventListener('click',e=>{const hit=e.target.closest('[data-floor-station]');if(hit&&list.contains(hit))selectStation(hit.dataset.floorStation);});
 list.addEventListener('keydown',e=>neighbors(e,[...list.children],'floorStation',selectStation));
 go.addEventListener('click',()=>{if(zone.stations.some(s=>s.key===key))onOpen(key);});
 updateZone(model.initial.id);
}

const el=(q,root=document)=>root.querySelector(q);
const root=el('#storeReview');
const peso=n=>'₱'+Number(n||0).toLocaleString('en-PH',{minimumFractionDigits:2,maximumFractionDigits:2});
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const products=[
 {id:'1001',name:'Royal Orange Mini',pack:'180 mL',cat:'Drinks',price:18,qty:28,photo:'/catalog-repaired-assets/f013c794-6d4a-4f7e-bd59-7ab4ec16a7a1-fda4e09bc46f.webp'},
 {id:'1002',name:'Nature Spring Distilled Water',pack:'10 L',cat:'Drinks',price:98,qty:4,photo:'/catalog-locked-photo-v1007-a527f2fb-7518-4a91-b3ca-2fdf1120c134.svg'},
 {id:'1003',name:'Nutella Chocolate Spread',pack:'200 g',cat:'Spreads',price:165,qty:12,photo:'/catalog-locked-photo-v1007-a6bcf91a-8980-4ef4-b3a1-02cd5d019dac.svg'},
 {id:'1004',name:'Roger’s Tru-Mayo',pack:'1.8 L',cat:'Spreads',price:290,qty:7,photo:'/catalog-locked-photo-v1014-b5376cc1-4d9a-4f0f-9eea-f85a831dd7bd.svg'},
 {id:'1005',name:'Roger’s Tru-Mayo',pack:'3.5 L',cat:'Spreads',price:540,qty:0,photo:'/catalog-locked-photo-v1014-d229bdc8-cb61-43c9-8827-f297c5b2ac96.svg'}
];
const P=id=>products.find(x=>x.id===id);
const data={
 catalog:['Catalog','Browse','◈'],lookup:['Price lookup','Browse','⌕'],checkout:['Cashier','Serve','▤'],gcash:['GCash','Verify','⌾'],
 admin:['Operations','Oversee','◫'],owner:['Owner overview','Oversee','▣'],smart:['Smart operations','Oversee','✦'],
 inventory:['Inventory','Stock','▥'],productReview:['Product review','Stock','⊙'],pricing:['Pricing','Stock','₱'],
 receiving:['Supplier receipts','Receive','⇣'],suppliers:['Suppliers','Receive','◎'],compare:['Supplier comparison','Receive','⇄'],
 reports:['Sales & profit','Review','↗︎'],transactions:['Transactions','Review','≡'],team:['Team & access','Account','♙'],profile:['Profile','Account','○']
};
const roles={
 Admin:['admin','smart','catalog','lookup','checkout','gcash','inventory','productReview','pricing','receiving','suppliers','compare','reports','transactions','team','profile'],
 Owner:['owner','catalog','lookup','gcash','pricing','reports','transactions','profile'],
 Staff:['catalog','lookup','checkout','gcash','transactions','profile']
};
const initial=location.hash.slice(1);const state={role:'Admin',page:roles.Admin.includes(initial)?initial:'catalog',
 focus:0, category:'All', query:'', checkQuery:'',stockQuery:'', lookup:'1001', cart:Object.create(null),
 amount:0, method:'Cash', step:0, receipt:0, posted:false, recv:12, reviewed:false, sales:[], gcClaimed:false, menu:false, name:'Demo operator', notes:[]};
try{state.notes=JSON.parse(localStorage.getItem('jhb-lab-notes-v1024')||'[]');if(!Array.isArray(state.notes))state.notes=[];if(localStorage.getItem('jhb-lab-theme')==='dark')document.documentElement.dataset.dark='';}catch{}
const img=(p,cls='')=>'<img class="'+cls+'" alt="" src="'+p.photo+'" decoding="async">';
const B=(label,attr='',quiet=false)=>'<button type="button" '+(quiet?'class="quiet" ':'')+attr+'>'+esc(label)+'</button>';
const Go=(dest,label=data[dest][0],quiet=true)=>roles[state.role].includes(dest)?B(label,'data-go="'+dest+'"',quiet):'';
const H=(title,subtitle='',label=data[state.page][1])=>'<header class="heading compact"><span class="eyebrow muted">'+esc(label)+'</span><h1 tabindex="-1">'+esc(title)+'</h1>'+(subtitle?'<p class="sub">'+esc(subtitle)+'</p>':'')+'</header>';
const chip=(label,field,val,active)=>'<button class="chip" type="button" data-'+field+'="'+esc(val)+'" aria-pressed="'+active+'">'+esc(label)+'</button>';
const stock=p=>p.qty===0?'Out of stock':p.qty<5?'Low stock':'In stock';
const tone=p=>p.qty===0?'bad':p.qty<5?'warn':'ok';
const filt=(x,q)=>[x.name,x.pack,x.id,x.cat].join(' ').toLowerCase().includes(q.trim().toLowerCase());
const rows=(products,action)=>products.length?'<ul class="rows">'+products.map(p=>'<li class="row">'+img(p)+'<div><b>'+esc(p.name)+'</b><small>'+esc(p.pack)+' / '+peso(p.price)+'</small></div>'+action(p)+'</li>').join('')+'</ul>':'<p class="empty">No sample products match.</p>';
const total=()=>Object.entries(state.cart).reduce((n,[id,q])=>n+P(id).price*q,0);
const cartUnits=()=>Object.values(state.cart).reduce((n,q)=>n+q,0);
const note=msg=>{el('#announcement').textContent=msg};
const set=(id,val)=>{try{localStorage.setItem(id,val)}catch{}};
const order=(push=true)=>{
 if(!roles[state.role].includes(state.page))state.page=roles[state.role][0];
 if(push&&location.hash!=='#'+state.page)history.pushState(null,'','#'+state.page);
 const groups=[['Store',['admin','owner','smart','catalog','lookup','checkout','gcash']],['Operations',['inventory','productReview','pricing','receiving','suppliers','compare']],['Business',['reports','transactions','team','profile']]];
 const nav=groups.map(([label,keys])=>{const visible=keys.filter(p=>roles[state.role].includes(p));return !visible.length?'':'<section class="navGroup"><span class="navLabel">'+label+'</span>'+visible.map(key=>'<button type="button" data-go="'+key+'"'+(state.page===key?' aria-current="page"':'')+'><span class="navIcon" aria-hidden="true">'+data[key][2]+'</span>'+data[key][0]+'</button>').join('')+'</section>';}).join('');
 const compact=['catalog','checkout','gcash',state.role==='Staff'?'lookup':'inventory','profile'].filter(p=>roles[state.role].includes(p));
 root.innerHTML='<div class="shell"'+(state.menu?' data-menu':'')+'><aside class="side" id="reviewNavigation"><div class="brand"><img src="/icon-192.png" alt=""><div><strong>Johairah’s</strong><small>Bakery & Mini Store</small></div></div><nav aria-label="Workspace">'+nav+'</nav></aside><header class="top"><div class="toolset"><button type="button" class="quiet menuButton" data-menu-button aria-controls="reviewNavigation" aria-expanded="'+state.menu+'">Menu</button><span class="reviewBadge">Design review · Sample data</span></div><div class="toolset"><select aria-label="Preview as role" id="roleChoice">'+Object.keys(roles).map(r=>'<option'+(r===state.role?' selected':'')+'>'+r+'</option>').join('')+'</select>'+B(document.documentElement.hasAttribute('data-dark')?'Light':'Dark','data-theme',true)+B('Notes','data-notes',true)+'</div></header><main id="work">'+views[state.page]()+'</main><nav class="mobileNav" aria-label="Quick navigation">'+compact.map(k=>'<button type="button" data-go="'+k+'"'+(state.page===k?' aria-current="page"':'')+'>'+data[k][0]+'</button>').join('')+'</nav></div>';
};
function focusHeading(){requestAnimationFrame(()=>el('h1',root)?.focus({preventScroll:true}));window.scrollTo(0,0)}
function page(dest){if(!roles[state.role].includes(dest))return;state.page=dest;state.menu=false;order();focusHeading()}
function changeCart(id,delta){const p=P(id);if(!p)return false;const q=(state.cart[id]||0)+delta;if(q>p.qty){note('Not enough sample stock');return false}if(q<=0)delete state.cart[id];else state.cart[id]=q;note(p.name+' count '+Math.max(0,q));return true}
const catalogList=()=>products.filter(p=>(state.category==='All'||p.cat===state.category)&&filt(p,state.query));
function catalog(){
 const list=catalogList(),p=list[state.focus]||list[0],h=H('The shop floor','','Browse');
 return h+'<div class="catalogTools"><form id="findCatalog" class="actions"><label class="sr" for="catalogQuery">Search catalog</label><input id="catalogQuery" type="search" placeholder="Search products or sample code" value="'+esc(state.query)+'"><button>Search</button></form><div class="tabs" aria-label="Categories">'+['All','Drinks','Spreads'].map(c=>chip(c,'category',c,c===state.category)).join('')+'</div></div>'+
 (p?'<section class="stage" aria-label="Focused item"><div class="stageMain"><div class="stack"><span class="eyebrow">'+esc(p.cat)+' / '+esc(p.pack)+'</span><h2>'+esc(p.name)+'</h2><strong class="amount">'+peso(p.price)+'</strong><div class="actions">'+(roles[state.role].includes('checkout')?B('Add to order','data-add-go="'+p.id+'"'):Go('lookup','Look up item',false))+B('‹','class="quiet icon" data-shift="-1" aria-label="Previous product"')+B('›','class="quiet icon" data-shift="1" aria-label="Next product"')+'</div></div><div class="stageImage" data-swipe tabindex="0" aria-label="Product scene. Use left and right arrows.">'+img(p)+'</div></div></section>':'')+
 rows(list,x=>B('Focus','data-focus="'+x.id+'" aria-label="Focus '+esc(x.name)+'"',true));
}
function lookup(){
 const p=P(state.lookup);
 return H('Price lookup','For this preview, enter sample code 1001, or look up a name.')+'<div class="split"><section class="stack panel"><form id="lookupForm" class="stack"><label>Product or sample code<input id="lookupQuery" type="search" value="'+esc(state.lookup)+'" placeholder="Sample code 1001"></label><button>Look up</button></form>'+rows(products,x=>B('View','data-lookup="'+x.id+'"',true))+'</section><section class="ticket">'+(p?'<div class="stage stageMain" style="min-height:0;padding:1rem"><div><small>'+esc(p.cat)+'</small><h2 style="font-size:2rem">'+esc(p.name)+'</h2><p>'+esc(p.pack)+'</p></div>'+img(p)+'</div><div class="chipRow"><span>Selling price</span><strong>'+peso(p.price)+'</strong></div><p class="status '+tone(p)+'">'+stock(p)+'</p>'+(roles[state.role].includes('checkout')?B('Add to order','data-add-go="'+p.id+'"'):''):'<p class="empty">No sample match.</p>')+'</section></div>';
}
function checkout(){
 const due=total(), canPay=due>0&&state.amount>=due;
 return H('Cashier','Sample order, no real sale or payment.')+'<div class="split"><section class="stack"><form id="findCheckout" class="panel stack"><label>Scan or find item<input id="checkoutQuery" type="search" placeholder="Try 1001 or Nutella" value="'+esc(state.checkQuery)+'"></label><button>Find or add exact code</button></form><div class="tabs">'+Go('catalog','Browse catalog')+'</div>'+rows(products.filter(x=>filt(x,state.checkQuery)),p=>B('Add','data-add="'+p.id+'" aria-label="Add '+esc(p.name)+'"'+(p.qty?'':' disabled')))+'</section><section class="stack panel" aria-label="Current order"><h2>Current order</h2><div aria-live="polite">'+(cartUnits()?'<ul class="rows">'+Object.entries(state.cart).map(([id,n])=>{const p=P(id);return '<li class="row">'+img(p)+'<div><b>'+esc(p.name)+'</b><small>'+peso(p.price*n)+'</small></div><div class="quantity">'+B('−','data-minus="'+id+'" aria-label="Decrease '+esc(p.name)+'"',true)+'<strong>'+n+'</strong>'+B('+','data-add="'+id+'" aria-label="Increase '+esc(p.name)+'"',true)+'</div></li>'}).join('')+'</ul>':'<p class="empty">No items yet.</p>')+'</div><div class="due"><span>Total due</span><strong>'+peso(due)+'</strong></div><form id="saleForm" class="stack"><label>Payment method<select id="payMethod"><option'+(state.method==='Cash'?' selected':'')+'>Cash</option><option'+(state.method==='GCash'?' selected':'')+'>GCash</option></select></label><label>Amount received<input id="cashAmount" type="number" min="0" step=".01" value="'+state.amount+'"></label><p class="status '+(canPay?'ok':'warn')+'" id="saleStatus">'+(canPay?'Change: '+peso(state.amount-due):due?'Enter enough to cover the order.':'Add an item to begin.')+'</p><button id="finishSale"'+(canPay?'':' disabled')+'>Simulate sale</button></form></section></div>';
}
const receipts=[['Matched','Receipt and incoming payment agree.',120,'ok'],['Already claimed','Another claim cannot be made.',180,'warn'],['Amount mismatch','Stop and verify with the sender.',95,'bad']];
function gcash(){const r=receipts[state.receipt];const matched=state.receipt===0&&!state.gcClaimed;return H('GCash validation','Use the sample cases below. No uploads, payments or live claims.')+'<div class="split reversed"><section class="stack panel"><h2>Receipt input</h2><div class="stepper" aria-label="Sample receipt cases">'+receipts.map(([name],i)=>chip(name,'receipt',i,state.receipt===i)).join('')+'</div></section><section class="ticket" aria-label="Decision"><span class="eyebrow muted">Verification result</span><h2 class="status '+(state.gcClaimed&&state.receipt===0?'warn':r[3])+'">'+(state.gcClaimed&&state.receipt===0?'Already claimed':r[0])+'</h2><p>'+esc(state.gcClaimed&&state.receipt===0?'Another claim cannot be made.':r[1])+'</p><div class="chipRow"><span>Receipt amount</span><b>'+peso(r[2])+'</b></div><div class="chipRow"><span>Incoming record</span><b>'+peso(state.receipt===2?85:r[2])+'</b></div>'+B('Simulate claim','data-claim'+(matched?'':' disabled'))+'</section></div>'}
function receiving(){const step=state.step;return H('Supplier receiving','Capture, reconcile, then post. This preview only changes sample stock.')+'<div class="split reversed receiptSplit"><section class="stepper" aria-label="Receiving steps">'+['Capture','Review','History'].map((s,i)=>chip(s,'step',i,step===i)).join('')+'</section><section class="panel stack">'+(step===0?'<h2>New delivery</h2><div class="chipRow"><span>Supplier</span><b>Sample distributor</b></div><div class="chipRow"><span>Invoice</span><b>TEST-028</b></div>'+B(state.posted?'View posted receipt':'Review sample receipt','data-receipt-review'):step===1?'<h2>Reconcile delivery</h2><div class="chipRow"><b>Royal Orange Mini · 180 mL</b><span>Unit cost '+peso(12)+'</span></div><label>Verified sellable units<input id="recvQty" type="number" min="1" max="999" step="1" value="'+state.recv+'"'+(state.posted?' disabled':'')+'></label><div class="due"><span>Receipt total</span><strong id="recvCost">'+peso(state.recv*12)+'</strong></div>'+B(state.posted?'Posted':'Simulate posting','data-post'+(state.posted?' disabled':'')):'<h2>Receipt history</h2><div class="chipRow"><b>TEST-028</b><span class="status '+(state.posted?'ok':'warn')+'">'+(state.posted?'Posted to sample stock':'Draft')+'</span></div>')+'</section></div>'}
function inventory(){const list=products.filter(p=>filt(p,state.stockQuery));return H('Inventory','Search the sample ledger. Low, out, and in stock are shown as words.')+'<div class="metricRun">'+[['Tracked',products.length],['Low',products.filter(p=>p.qty>0&&p.qty<5).length],['Out',products.filter(p=>!p.qty).length]].map(([k,v])=>'<div><small>'+k+'</small><strong>'+v+'</strong></div>').join('')+'</div><section class="stack panel"><form id="stockForm" class="actions"><label class="sr" for="stockQuery">Filter stock</label><input id="stockQuery" type="search" placeholder="Filter by product or aisle" value="'+esc(state.stockQuery)+'"><button>Filter</button></form><table class="miniTable"><thead><tr><th>Item</th><th>Status</th><th>Units</th></tr></thead><tbody>'+list.map(p=>'<tr><td><b>'+esc(p.name)+'</b><br><small>'+esc(p.pack)+'</small></td><td class="'+tone(p)+'">'+stock(p)+'</td><td>'+p.qty+'</td></tr>').join('')+'</tbody></table>'+(list.length?'':'<p>No matching products.</p>')+Go('receiving','Review a delivery')+'</section>'}
function overview(owner=false){
 const gross=state.sales.reduce((n,r)=>n+r.total,0);
 return H(owner?'Owner overview':'Operations','A working view of what needs attention now.')+'<section class="stage stageMain"><div class="stack"><span class="eyebrow">Sample sales</span><h2>'+peso(gross)+'</h2><p>'+state.sales.length+' simulated transactions</p></div><div class="stack"><span class="eyebrow">Next actions</span>'+Go('reports','Open sales report',false)+Go('receiving','Review supplier receipt')+'</div></section><div class="split"><section class="stack panel"><h2>Needs attention</h2><div class="chipRow"><b>Low or out of stock</b><strong>'+products.filter(p=>p.qty<5).length+'</strong></div><div class="chipRow"><b>Unposted sample receipts</b><strong>'+(state.posted?0:1)+'</strong></div><div class="chipRow"><b>Photo review</b><strong>'+(state.reviewed?0:1)+'</strong></div></section><div class="stack">'+Go('inventory','Open inventory')+Go('productReview','Review product photo')+Go('gcash','Check a GCash receipt')+'</div></div>';
}
function smart(){return H('Smart operations','Reports visible exceptions without auto-changing catalog or inventory.')+'<section class="stack panel"><h2>Review queue</h2><div class="chipRow"><span>Pending supplier receipt</span>'+Go('receiving','Open')+'</div><div class="chipRow"><span>Low stock and out-of-stock items</span>'+Go('inventory','Open')+'</div><div class="chipRow"><span>Image quality review</span>'+Go('productReview','Open')+'</div></section>'}
function productReview(){const p=products[0];return H('Product review','Compare photo and pack evidence before approving. The preview changes no live photo or lock.')+'<div class="split reversed"><div class="stage stageMain" style="min-height:200px" aria-label="Approved example photo">'+img(p)+'<p>'+esc(p.pack)+'</p></div><section class="ticket"><h2>'+esc(p.name)+'</h2><p>Check the 180 mL label, can silhouette, and the transparency around the edge.</p><p class="status '+(state.reviewed?'ok':'warn')+'">'+(state.reviewed?'Sample review recorded':'Awaiting review')+'</p>'+B('Mark preview reviewed','data-review'+(state.reviewed?' disabled':''))+'</section></div>'}
function pricing(){return H('Pricing','Approved selling prices are separate from sample supplier unit costs.')+'<section class="panel"><table class="miniTable"><thead><tr><th>Product</th><th>Unit cost sample</th><th>Selling price</th></tr></thead><tbody>'+products.map(p=>'<tr><td>'+esc(p.name)+' <small>'+esc(p.pack)+'</small></td><td>'+peso(Math.round(p.price*.64))+'</td><td><b>'+peso(p.price)+'</b></td></tr>').join('')+'</tbody></table></section>'}
function suppliers(){return H('Supplier directory','Sample contacts and receiving history.')+'<div class="split"><section class="stack panel"><h2>Sample distributor</h2><div class="chipRow"><b>Invoices</b><span>TEST-028</span></div>'+Go('receiving','Open supplier receipt')+'</section><section class="stack panel"><h2>Price references</h2><p>Compare posted unit costs for the same pack size.</p>'+Go('compare','Open comparison')+'</section></div>'}
function compare(){return H('Supplier comparison','Compare only matching products and pack sizes.')+'<section class="stack panel"><h2>Royal Orange Mini · 180 mL</h2><div class="chipRow"><b>Sample distributor</b><span>'+peso(12)+' / unit</span></div><div class="chipRow"><b>Sample wholesaler</b><span>'+peso(13)+' / unit</span></div>'+Go('receiving','View sample invoice')+'</section>'}
function transactions(report=false){const sum=state.sales.reduce((n,r)=>n+r.total,0);return H(report?'Sales & profit':'Transactions','Only sample sales you simulate in this session appear here.')+(report?'<div class="metricRun"><div><small>Recorded sales</small><strong>'+peso(sum)+'</strong></div><div><small>Sample gross profit</small><strong>'+peso(Math.max(0,sum-state.sales.reduce((a,r)=>a+r.cost,0)))+'</strong></div><div><small>Sales count</small><strong>'+state.sales.length+'</strong></div></div>':'')+'<section class="stack panel"><h2>Sales journal</h2>'+(state.sales.length?state.sales.map((s,i)=>'<div class="chipRow"><span><b>DEMO-'+String(i+1).padStart(2,'0')+'</b><br><small>'+esc(s.method)+' / '+s.units+' items</small></span><strong>'+peso(s.total)+'</strong></div>').join(''):'<p class="empty">No simulated sales yet.</p>')+Go('checkout','Try a sample checkout')+'</section>'}
function team(){return H('Team & access','Preview the roles. No real accounts or invitations are created.')+'<div class="split"><section class="panel stack"><h2>Store team</h2><div class="chipRow"><b>Sample owner</b><span>Owner</span></div><div class="chipRow"><b>Sample cashier</b><span>Staff</span></div></section><section class="panel stack"><h2>Role view</h2><p>See the tasks each role can reach.</p><div class="tabs">'+Object.keys(roles).map(r=>chip(r,'role',r,state.role===r)).join('')+'</div></section></div>'}
function profile(){return H('Profile','Test identity and display controls without changing your account.')+'<div class="split reversed"><section class="ticket"><span class="eyebrow muted">Preview identity</span><h2>'+esc(state.name)+'</h2><p>'+esc(state.role)+' workspace</p></section><section class="stack panel"><form id="profileForm" class="stack"><label>Display name<input name="name" maxlength="36" required value="'+esc(state.name)+'"></label><button>Update preview name</button></form><div class="chipRow"><span>Appearance</span>'+B('Toggle theme','data-theme',true)+'</div></section></div>'}
const views={catalog,lookup,checkout,gcash,receiving,inventory,admin:()=>overview(),owner:()=>overview(true),smart,productReview,pricing,suppliers,compare,reports:()=>transactions(true),transactions:()=>transactions(),team,profile};
const modal=el('#reviewNotes');
function updateNotes(){
 el('#noteList').replaceChildren(...state.notes.map(x=>{const li=document.createElement('li');li.textContent=x.page+': '+x.text;return li}));
}
function theme(){const v=document.documentElement.toggleAttribute('data-dark');set('jhb-lab-theme',v?'dark':'light');order(false);requestAnimationFrame(()=>el('.top [data-theme]')?.focus())}
function role(r){if(!Object.hasOwn(roles,r))return;state.role=r;state.menu=false;if(!roles[r].includes(state.page))state.page=roles[r][0];order();focusHeading()}
function shift(d){const n=catalogList().length;if(!n)return;state.focus=(state.focus+d+n)%n;order(false);note(catalogList()[state.focus].name)}
root.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;if(!Object.keys(d).length)return;
 if(d.go){page(d.go);return}if(d.theme!==undefined){theme();return}if(d.menuButton!==undefined){state.menu=!state.menu;order(false);el('[data-menu-button]')?.focus();return}
 if(d.notes!==undefined){updateNotes();if(!modal.open)modal.showModal();el('#noteText').focus();return}
 if(d.role){role(d.role);return}if(d.shift){shift(Number(d.shift));el('[data-shift="'+d.shift+'"]')?.focus();return}
 if(d.category){state.category=d.category;state.focus=0;order(false);el('[data-category="'+d.category+'"]')?.focus();return}
 if(d.focus){state.focus=catalogList().findIndex(p=>p.id===d.focus);order(false);el('[data-swipe]')?.focus();return}
 if(d.lookup){state.lookup=d.lookup;order(false);return}
 if(d.addGo){if(changeCart(d.addGo,1))page('checkout');return}
 if(d.add||d.minus){if(changeCart(d.add||d.minus,d.add?1:-1)){order(false);el('[data-'+(d.add?'add':'minus')+'="'+(d.add||d.minus)+'"]')?.focus()}return}
 if(d.receipt!==undefined)state.receipt=Number(d.receipt);
 if(d.step!==undefined)state.step=Number(d.step);
 if(d.receiptReview!==undefined)state.step=state.posted?2:1;
 if(d.claim!==undefined&&state.receipt===0&&!state.gcClaimed){state.gcClaimed=true;note('Sample claim marked. Second claims are blocked.')}
 if(d.post!==undefined&&!state.posted&&Number.isInteger(state.recv)&&state.recv>0&&state.recv<=999){P('1001').qty+=state.recv;state.posted=true;state.step=2;note('Sample stock updated')}
 if(d.review!==undefined)state.reviewed=true;
 order(false);const focusKey=Object.keys(d)[0];if(focusKey&&['receipt','step'].includes(focusKey))el('[data-'+focusKey+'="'+d[focusKey]+'"]')?.focus();
});
root.addEventListener('change',e=>{if(e.target.id==='roleChoice')role(e.target.value);if(e.target.id==='payMethod')state.method=e.target.value});
root.addEventListener('input',e=>{
 if(e.target.id==='cashAmount'){state.amount=Number(e.target.value)||0;const t=total(),ok=t>0&&state.amount>=t;el('#finishSale').disabled=!ok;const s=el('#saleStatus');s.className='status '+(ok?'ok':'warn');s.textContent=ok?'Change: '+peso(state.amount-t):t?'Enter enough to cover the order.':'Add an item to begin.'}
 if(e.target.id==='recvQty'){state.recv=Number(e.target.value)||0;el('#recvCost').textContent=peso(state.recv*12);el('[data-post]').disabled=!Number.isInteger(state.recv)||state.recv<1||state.recv>999}
});
root.addEventListener('submit',e=>{
 e.preventDefault();const id=e.target.id;
 if(id==='findCatalog'){state.query=el('#catalogQuery').value;state.focus=0;order(false);el('#catalogQuery')?.focus()}
 if(id==='lookupForm'){const q=el('#lookupQuery').value;state.lookup=(P(q.trim())||products.find(p=>q.trim()&&filt(p,q)))?.id||'';order(false)}
 if(id==='findCheckout'){const q=el('#checkoutQuery').value.trim();const p=P(q);if(p&&changeCart(p.id,1)){state.checkQuery=''}else{state.checkQuery=q}order(false);el('#checkoutQuery')?.focus()}
 if(id==='stockForm'){state.stockQuery=el('#stockQuery').value;order(false);el('#stockQuery')?.focus()}
 if(id==='profileForm'){const name=String(new FormData(e.target).get('name')||'').trim().slice(0,36);if(name){state.name=name;note('Sample display name updated');order(false)}}
 if(id==='saleForm'){
  const due=total(),lines=Object.entries(state.cart);
  if(!due||state.amount<due||lines.some(([p,n])=>P(p).qty<n))return;
  const cost=lines.reduce((a,[p,n])=>a+n*Math.round(P(p).price*.64),0);
  state.sales.push({total:due,cost,method:state.method,units:cartUnits()});
  for(const [p,n] of lines)P(p).qty-=n;
  state.cart=Object.create(null);state.amount=0;page('transactions');note('Sample sale recorded');
 }
});
root.addEventListener('keydown',e=>{if(e.target.matches('[data-swipe]')&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();shift(e.key==='ArrowLeft'?-1:1);el('[data-swipe]')?.focus()}});
let start=null;
root.addEventListener('pointerdown',e=>{if(e.target.closest('[data-swipe]'))start=[e.clientX,e.clientY]});
root.addEventListener('pointerup',e=>{if(start&&e.target.closest('[data-swipe]')){const x=e.clientX-start[0],y=e.clientY-start[1];if(Math.abs(x)>35&&Math.abs(x)>Math.abs(y))shift(x<0?1:-1)}start=null});
root.addEventListener('pointercancel',()=>{start=null});
window.addEventListener('popstate',()=>{const p=location.hash.slice(1);if(roles[state.role].includes(p))state.page=p;else state.page=roles[state.role][0];order(false);focusHeading()});
el('#saveNote').addEventListener('click',()=>{
 const t=el('#noteText').value.trim().slice(0,1500);if(!t){el('#noteStatus').textContent='Write a note first.';return}
 state.notes.push({page:data[state.page][0],text:t});if(state.notes.length>100)state.notes.shift();set('jhb-lab-notes-v1024',JSON.stringify(state.notes));el('#noteText').value='';updateNotes();el('#noteStatus').textContent='Saved locally for '+data[state.page][0]+'.';
});
el('#copyNotes').addEventListener('click',async()=>{
 if(!state.notes.length){el('#noteStatus').textContent='No notes to copy yet.';return}
 const t=state.notes.map(x=>x.page+': '+x.text).join('\n');
 try{await navigator.clipboard.writeText(t);el('#noteStatus').textContent='Copied. Paste your feedback into the chat.'}
 catch{el('#noteText').value=t;el('#noteText').focus();el('#noteText').select();el('#noteStatus').textContent='Select and copy the notes.'}
});
order(false);

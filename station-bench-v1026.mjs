// Each route keeps its original forms and data. This layer composes them into working stations.
const station=Object.freeze({
 admin:['command','Store operations'],dashboard:['finance','Finance desk'],smart:['operations','Operations queue'],
 lookup:['scan','Search station'],catalog:['market','Shop floor'],products:['market-admin','Catalog studio'],
 checkout:['register','Checkout station'],gcash:['verify','Payment verification'],receipts:['receiving','Receiving station'],
 inventory:['stock','Stockroom'],pricing:['price','Pricing workbench'],suppliers:['vendors','Supplier desk'],
 compare:['compare','Cost comparison'],discoveries:['review','Product review'],sales:['sales','Sales desk'],
 transactions:['journal','Transaction journal'],team:['team','Staff and access'],profile:['profile','Operator profile'],
});
function tag(el,key){
 if(el)el.dataset.stationPiece=key;
 return el;
}
function pieces(root,map){
 if(!root)return;
 for(const [key,selector] of Object.entries(map))for(const el of root.querySelectorAll(selector))tag(el,key);
}
function lane(root,key,selector){
 const nodes=root?[...root.children].filter(e=>e.matches(selector)):[];
 if(nodes.length===0)return;
 const wrap=root.ownerDocument.createElement('div');wrap.dataset.stationLane=key;
 root.insertBefore(wrap,nodes[0]);wrap.append(...nodes);return wrap;
}
function commandRow(root,selector){
 const node=root?.querySelector(selector);if(node){node.dataset.stationModes='';node.setAttribute('data-station-tactile','');}
}
export function mountStationBench1026(app,page,motion=()=>true){
 const shell=app?.querySelector('.counter-shell1025');
 const body=shell?.querySelector('#mainContent .j27-page-body');
 const profileStation=Object.hasOwn(station,page)?station[page]:null;
 if(!body||!profileStation||body.dataset.stationScene)return false;
 body.dataset.stationScene=profileStation[0];body.dataset.stationMotion=motion()?'on':'off';
 const mast=shell.querySelector('.signature-mast951');const stamp=mast?.querySelector('.signature-department912');
 if(stamp){stamp.textContent=profileStation[1];mast.dataset.stationMast='';}
 if(page==='admin'){
  const host=body.querySelector('.j311-admin-grid');tag(host,'ops-grid');
  lane(host,'decision','.j311-metrics,.j311-command,.j311-diagnostics-body');
  lane(host,'signals','.j410-health,.j311-priorities');
 }
 if(page==='dashboard'){
  const host=body.querySelector('.j311-owner-grid');tag(host,'finance-grid');
  lane(host,'sales-brief','.j311-finance-hero');lane(host,'day-actions','.j311-owner-secondary');
 }
 if(page==='smart'){
  const host=body.querySelector('.smart-hub');tag(host,'smart');
  lane(host,'queue-controls','.smart-hub-header,.smart-filter-bar');pieces(host,{queue:'.j553-smart-group',readout:'.smart-kpis'});
 }
 if(page==='lookup'){
  const host=body.querySelector('.lookup-layout');tag(host,'scanner-grid');
  const scan=host?.querySelector('.lookup-workspace');
  lane(scan,'scanner-entry','.j311-lookup-head,.lookup-entry');
  lane(scan,'scan-results','.scan-preview,.ai-suggestions,#advancedProductAI,#combinedResults,#discoverySaved');
  pieces(host,{inspector:'.lookup-side',input:'.lookup-controls'});
 }
 if(page==='catalog'||page==='products'){
  const host=body.querySelector('.staff-catalog-page,.catalog-owner-page');tag(host,'shop');
  pieces(host,{catalogTools:'.staff-catalog-controls,.catalog-toolbar',inventoryRows:'#staffCatalogResults,#productsTable'});
  commandRow(host,'[data-view865]');
 }
 if(page==='checkout'){
  const host=body.querySelector('.store-cashier860');tag(host,'register-grid');
  const inputs=host?.querySelector('.cashier-input906');
  lane(inputs,'command-input','.cashier-search902,.cashier-console870');
  lane(inputs,'cashier-tools','.lookup-title,.cashier-queue902,[data-scan-feedback]');
  pieces(host,{basket:'#cartPanel860',tiles:'.cashier-products902',totals:'.cashier-payment902'});
 }
 if(page==='gcash'){
  const host=body.querySelector('#gcashModule');tag(host,'validation');
  lane(host,'payment-account','#gcReceivingAccount,.gc-tabs,#gcNotice');
  const pane=host?.querySelector('[data-gc-panel="verify"]');tag(pane,'validation-grid');
  lane(pane,'capture-side','.j311-gc-capture');lane(pane,'verdict-side','#gcVerify');
  commandRow(host,'.gc-tabs');
 }
 if(['receipts','suppliers'].includes(page)){
  const host=body.querySelector('[data-atelier986]');tag(host,'document-grid');
  pieces(host,{overview:'.atelier-overview986',document:'[data-atelier-pane986]'});
  commandRow(host,'.atelier-nav986');
 }
 if(page==='inventory'){
  const host=body.querySelector('.op382-stock-ledger');tag(host,'stock-grid');
  lane(host,'stock-controls','.j363-stock-controls');pieces(host,{shelf:'#luxeStockMap980',ledger:'.op382-stock-table'});
  commandRow(host,'.atelier-nav986');
 }
 if(page==='pricing'){
  const host=body.querySelector('.op382-pricing');tag(host,'price-grid');
  const ledger=host?.querySelector('.owner-pricing-page');lane(ledger,'price-controls','.sectiontop,.op382-filter,.pricing-draft-warning');
  pieces(host,{ledger:'.pricing-desktop-table,.pricing-mobile-cards',readout:'.op382-metrics'});
 }
 if(page==='compare'){
  const host=body.querySelector('.op382-comparison');tag(host,'cost-grid');
  lane(host,'compare-controls','.sectiontop,.op382-filter');pieces(host,{comparisons:'.op382-cost-grid'});
 }
 if(page==='discoveries'){
  const host=body.querySelector('.j330-review-workspace');tag(host,'review-deck');
  pieces(host,{inspection:'.signature-review951,.j330-review-list',reviewControls:'.sectiontop,.j330-review-toolbar'});
 }
 if(page==='sales'){
  const host=body.querySelector('.op382-sales');tag(host,'report-grid');
  lane(host,'finance-summary','.op382-revenue');lane(host,'recorded-sales','.op382-sales-ledger');
 }
 if(page==='transactions'){
  const host=body.querySelector('.signature-journal951');tag(host,'journal');
  lane(host,'journal-controls','.sectiontop,.formgrid');pieces(host,{ledger:'.table-wrap'});
 }
 if(page==='team'){
  const host=body.querySelector('.op382-team');tag(host,'people-grid');
  lane(host,'roster','.op382-team-roster');lane(host,'access','.op382-team-invite,.op382-team-security');
  pieces(host,{rosterControls:'.op382-filter'});
 }
 if(page==='profile'){
  const host=body.querySelector('.profile-main');tag(host,'account');
  const identity=host?.querySelector('.signature-identity951');tag(identity,'identity-grid');
  lane(identity,'id-card','.profile-hero');lane(identity,'profile-form','#updateProfileForm');
  lane(host,'preferences','.signature-settings951');
 }
 body.addEventListener('pointerdown',e=>{
  const control=e.target.closest('button,summary');
  if(!control||!body.contains(control)||control.disabled||control.closest('[data-counter-scene]')||!motion())return;
  control.animate?.([{filter:'brightness(.93)'},{filter:'brightness(1)'}],{duration:170,easing:'ease-out'});
 },{passive:true});
 return true;
}

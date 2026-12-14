// Move existing nodes before binding; never clone forms, controls or role-filtered data.
const direct=(root,selector)=>root?[...root.children].filter(n=>n.matches(selector)):[];
function wrap(root, kind, nodes, anchor=nodes[0]){
 if(!root||!nodes.length||anchor?.parentElement!==root||nodes.some(n=>n.parentElement!==root))return null;
 const track=root.ownerDocument.createElement('div');track.dataset.folioTrack=kind;
 root.insertBefore(track,anchor);track.append(...nodes);return track;
}
const shells={
 admin:'command',dashboard:'finance',smart:'worklist',lookup:'search',catalog:'browse',
 products:'merchandise',checkout:'sale',gcash:'verification',inventory:'stock',
 discoveries:'review',pricing:'pricing',receipts:'receiving',suppliers:'suppliers',
 compare:'comparison',sales:'reports',transactions:'history',team:'team',profile:'profile'
};
export function mountFolio1023(app,page){
 const stage=app?.querySelector('#mainContent [data-review-stage]');
 if(!stage||!Object.hasOwn(shells,page))return false;
 stage.dataset.folio=shells[page];
 if(page==='admin'){
  const root=stage.querySelector('.j311-admin-grid');
  wrap(root,'centre',direct(root,'.j311-metrics,.j311-command,.j311-diagnostics-body'));
  wrap(root,'inbox',direct(root,'.j311-priorities,.j410-health'));
 }
 if(page==='dashboard'){
  const root=stage.querySelector('.j311-owner-grid');
  wrap(root,'figures',direct(root,'.j311-finance-hero'));
  wrap(root,'actions',direct(root,'.j311-owner-secondary'));
 }
 if(page==='gcash'){
  const root=stage.querySelector('#gcashModule');
  wrap(root,'verify-nav',direct(root,'#gcReceivingAccount,.gc-tabs,#gcNotice'));
  const verify=root?.querySelector('[data-gc-panel="verify"]');
  const capture=direct(verify,'.j311-gc-capture');
  const form=direct(verify,'#gcVerify');
  wrap(verify,'receipt-capture',capture);
  wrap(verify,'receipt-fields',form);
 }
 if(page==='profile'){
  const root=stage.querySelector('.profile-main');
  const identity=root?.querySelector('.signature-identity951');
  wrap(identity,'avatar',direct(identity,'.profile-hero'));
  wrap(identity,'identity-form',direct(identity,'#updateProfileForm'));
  wrap(root,'preferences',direct(root,'.signature-settings951'));
 }
 if(page==='team'){
  const root=stage.querySelector('.op382-team');
  wrap(root,'people',direct(root,'.op382-team-roster'));
  wrap(root,'access',direct(root,'.op382-team-invite,.op382-team-security'));
 }
 if(page==='sales'){
  const root=stage.querySelector('.op382-sales');
  wrap(root,'report-summary',direct(root,'.op382-revenue'));
  wrap(root,'report-ledger',direct(root,'.op382-sales-ledger'));
 }
 if(page==='catalog'){
  const root=stage.querySelector('.staff-catalog-page');
  wrap(root,'catalog-tools',direct(root,'.staff-catalog-controls,#staffCatalogSuggestions'));
  wrap(root,'catalog-exhibit',direct(root,'#staffCatalogResults'));
 }
 if(page==='products'){
  const root=stage.querySelector('.catalog-owner-page');
  wrap(root,'manage-tools',direct(root,'.catalog-toolbar,.j458-catalog-summary,#j332ArchivedLabel'));
  wrap(root,'manage-collection',direct(root,'#productsTable'));
 }
 if(page==='lookup'){
  const root=stage.querySelector('.lookup-workspace');
  wrap(root,'search-entry',direct(root,'.j311-lookup-head,.lookup-entry'));
  wrap(root,'search-evidence',direct(root,'#combinedResults,#discoverySaved,.scan-preview,.ai-suggestions,#advancedProductAI'));
 }
 if(page==='inventory'){
  const root=stage.querySelector('.op382-stock-ledger');
  wrap(root,'stock-filters',direct(root,'.j363-stock-controls'));
 }
 if(page==='discoveries'){
  const root=stage.querySelector('.j330-review-workspace');
  const header=direct(root,'header,.sectiontop,.j330-review-toolbar');
  wrap(root,'review-entry',header);
 }
 if(page==='checkout'){
  const root=stage.querySelector('.cashier-floor860');
  const input=root?.querySelector('.cashier-input906');
  wrap(input,'register-input',direct(input,'.cashier-search902,.cashier-console870'));
  wrap(input,'register-tools',direct(input,'.lookup-title,.cashier-queue902,[data-scan-feedback]'));
 }
 return true;
}

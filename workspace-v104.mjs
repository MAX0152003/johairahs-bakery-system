// Workspace is a presentation preference, never an authorization role.
export const ADMIN_PAGES=Object.freeze(['admin','smart','lookup','checkout','gcash','products','inventory','discoveries','receipts','suppliers','compare','team','profile']);
export const OWNER_PAGES=Object.freeze(['dashboard','sales','pricing','gcash','profile']);
export const STAFF_PAGES=Object.freeze(['lookup','catalog','checkout','gcash','transactions','profile']);
export function workspaceFor(role,preference){return role==='owner'?(preference==='owner'?'owner':'admin'):'staff'}
export function pagesFor(role,preference){const w=workspaceFor(role,preference);return w==='owner'?OWNER_PAGES:w==='admin'?ADMIN_PAGES:STAFF_PAGES}
export function homeFor(role,preference){const w=workspaceFor(role,preference);return w==='owner'?'dashboard':w==='admin'?'admin':'lookup'}
export function operationCounts(state){
 const active=(state.products||[]).filter(p=>p.active!==false&&!p.merged_into);
 const ids=new Set(active.map(p=>p.id));
 return {products:active.length,reviews:(state.staffEstimateRecords||[]).filter(p=>p.status==='pending'&&(!p.submission_action||p.submission_action==='explicit_staff_estimate')).length,
 receipts:(state.purchases||[]).filter(p=>p.status==='draft').length,
 low:(state.stock||[]).filter(p=>ids.has(p.product_id)&&p.on_hand!==null&&p.on_hand!==undefined&&p.on_hand!==''&&Number.isFinite(Number(p.on_hand))&&Number(p.on_hand)>=0&&Number(p.on_hand)<5).length,
 staff:(state.team||[]).filter(p=>p.active&&p.role==='staff').length};
}

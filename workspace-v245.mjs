// Advisory UI calculations only; server checkout remains authoritative.
export function checkoutBalance(total,received){if(received===''||received===null||received===undefined)return null;const a=Math.round(Number(total)*100),b=Math.round(Number(received)*100);if(!Number.isSafeInteger(a)||!Number.isSafeInteger(b)||a<0||b<0)return null;return {change:Math.max(0,b-a)/100,short:Math.max(0,a-b)/100}}
export function scannerOutcome(before,after){return after>before?'added':'not_added'}

export function scannerModes(isOwner,current){return [{page:'lookup',label:'Products',icon:'lookup'},{page:'receipts',label:'Supplier receipts',icon:'receipts',owner:true},{page:'gcash',label:'GCash receipts',icon:'gcash'}].filter(x=>!x.owner||isOwner).map(x=>({...x,active:x.page===current}));}

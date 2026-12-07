import {canonicalPack,stripProductPack,barcodeEquivalent} from './product-tools.js';
const norm=v=>String(v??'').normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const aliases={bigas:'rice',harina:'flour',asukal:'sugar',itlog:'egg',eggs:'egg',gatas:'milk',mantika:'oil',tinapay:'bread',kape:'coffee',sorbetes:'icecream',cornbeef:'cornedbeef',sachet:'sachets',powdered:'powder',choco:'chocolate',choc:'chocolate'};
const words=v=>norm(v).replace(/\bice cream\b/g,'icecream').replace(/\bcorn(?:ed)? beef\b/g,'cornedbeef').split(' ').filter(Boolean).map(x=>aliases[x]||x);
function close(a,b){if(a===b)return true;if(a.length>=3&&b.startsWith(a))return true;if(a.length<5||b.length<5||Math.abs(a.length-b.length)>1||/\d/.test(a+b))return false;let i=0,j=0,e=0;while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++;continue;}if(++e>1)return false;if(a.length===b.length){i++;j++;}else if(a.length>b.length)i++;else j++;}return e+a.length-i+b.length-j<=1;}
function quantity(v){const p=canonicalPack(v),m=p.match(/^(?:(\d+)x)?([\d.]+)(g|ml|pcs)$/);return {pack:p,total:m?Number(m[1]||1)*Number(m[2])+m[3]:p,count:m&&m[1]?Number(m[1]):1};}
export function catalogSearchScore(p,q){
 if(!p||p.active===false||p.merged_into)return 0;
 const raw=String(q||'').trim();if(!raw)return 1;
 const code=raw.replace(/\s/g,''),skus=[p.sku,...(p.merged_skus||[])].filter(Boolean);
 if(/^\d{8,14}$/.test(code))return barcodeEquivalent(p.barcode,code)||skus.some(s=>String(s)===code)?1000:0;
 if(skus.some(s=>norm(s)===norm(raw)))return 950;
 const a=quantity(raw),b=quantity(p.pack_size||p.name),bundle=/\b(?:bundle|multipack|multi pack|set)\b/i.test([p.name,p.pack_size].join(' '));
 if(a.pack&&(!b.pack||a.pack!==b.pack&&!(bundle&&a.count>1&&a.total===b.total&&b.count===1)))return 0;
 const wanted=words(stripProductPack(raw));if(!wanted.length)return a.pack?500:0;
 let best=0;for(const label of [p.name,[p.brand,p.name].filter(Boolean).join(' '),...(p.aliases||[])]){const terms=words(stripProductPack(label));if(!terms.length)continue;if(wanted.join(' ')===terms.join(' ')){best=Math.max(best,900);continue;}if(!wanted.every(w=>terms.some(t=>close(w,t))))continue;best=Math.max(best,260+Math.round(300*wanted.filter(w=>terms.includes(w)).length/wanted.length));}return best;
}
export function stockInsights({products=[],stock=[],sales=[],lines=[],now=Date.now(),days=14}={}){
 const dates=new Set(sales.filter(s=>{const d=Date.parse(s.created_at);return Number.isFinite(d)&&d<=now&&d>=now-days*86400000}).map(s=>s.id)),sold=new Map(),balances=new Map(stock.filter(r=>r.on_hand!==null&&r.on_hand!==undefined&&r.on_hand!==''&&Number.isFinite(Number(r.on_hand))&&Number(r.on_hand)>=0).map(r=>[r.product_id,Number(r.on_hand)]));
 for(const l of lines){if(!dates.has(l.sale_id))continue;const n=Number(l.quantity);if(Number.isFinite(n)&&n>0)sold.set(l.product_id,(sold.get(l.product_id)||0)+n);}
 return products.filter(p=>p.active!==false&&!p.merged_into&&balances.has(p.id)&&Number.isFinite(balances.get(p.id))).map(p=>{const onHand=balances.get(p.id),units=sold.get(p.id)||0,target=Math.max(5,Math.ceil(units/days*7));return {id:p.id,name:p.name,onHand,units,suggested:Math.max(0,target-onHand)};}).sort((a,b)=>b.units-a.units||a.name.localeCompare(b.name));
}
export function receiptVisualSignature(p){if(p.length!==288)return '';const gray=i=>p[i*4]*.299+p[i*4+1]*.587+p[i*4+2]*.114;let b='';for(let y=0;y<8;y++)for(let x=0;x<8;x++)b+=gray(y*9+x)>gray(y*9+x+1)?'1':'0';return b;}

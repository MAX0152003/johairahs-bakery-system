const day=86400000,localDay=t=>Math.floor((t+8*3600000)/day);
const numeric=v=>v!==null&&v!==undefined&&v!==''&&Number.isFinite(Number(v));
export function median(a){const s=a.filter(Number.isFinite).sort((x,y)=>x-y);return s.length?(s[(s.length-1)>>1]+s[s.length>>1])/2:null}
export function costAnomaly(latest,history){
 const values=history.map(Number).filter(x=>Number.isFinite(x)&&x>0);if(values.length<3||!numeric(latest)||Number(latest)<=0)return null;
 const base=median(values),mad=median(values.map(x=>Math.abs(x-base))),delta=(Number(latest)-base)/base;
 return {baseline:base,change:delta,flag:Math.abs(delta)>=.12&&Math.abs(Number(latest)-base)>=Math.max(base*.12,3*mad),samples:values.length};
}
export function demandForecast({products=[],stock=[],sales=[],lines=[],refundItems=[],now=Date.now(),lead=7}={}){
 const today=localDay(now),oldest=today-30,days=new Map();for(const s of sales){const t=Date.parse(s.created_at);if(!Number.isFinite(t)||t>now)continue;const d=localDay(t);if(d>=oldest&&d<today)days.set(s.id,d)}
 const coverage=new Set(days.values()).size,span=days.size?today-Math.min(...days.values()):0;
 const balances=new Map(stock.filter(s=>numeric(s.on_hand)&&Number(s.on_hand)>=0).map(s=>[s.product_id,Number(s.on_hand)]));
 const refunds=new Map();for(const r of refundItems){const q=Number(r.quantity);if(r.sale_item_id&&Number.isFinite(q)&&q>0)refunds.set(r.sale_item_id,(refunds.get(r.sale_item_id)||0)+q)}
 const series=new Map();for(const l of lines){const d=days.get(l.sale_id),q=Number(l.quantity);if(d===undefined||!Number.isFinite(q)||q<=0)continue;const m=series.get(l.product_id)||new Map();m.set(d,(m.get(d)||0)+Math.max(0,q-(refunds.get(l.id)||0)));series.set(l.product_id,m)}
 return products.filter(p=>p.active!==false&&!p.merged_into&&balances.has(p.id)).map(product=>{
 const available=balances.get(product.id),m=series.get(product.id)||new Map(),sold=[...m.values()].reduce((n,x)=>n+x,0),sellingDays=[...m.values()].filter(x=>x>0).length;
 if(coverage<7||span<7||sellingDays<2)return {product,available,sold,coverage,span,confidence:'insufficient',reorder:null,cover:null};
 const daily=sold/span,target=Math.ceil(daily*lead*1.25);
 return {product,available,sold,coverage,span,confidence:coverage>=14&&sellingDays>=5?'moderate':'limited',reorder:Math.max(0,target-available),cover:daily?Math.round(available/daily*10)/10:null};
 }).sort((a,b)=>(b.reorder??-1)-(a.reorder??-1));
}
export function bakeryProductionSuggestions(rows,now=Date.now()){
 const cutoff=localDay(now)-30,recipes=rows.filter(r=>r.kind==='recipe'),out=[];
 for(const recipe of recipes){const batches=rows.filter(r=>r.kind==='batch'&&r.payload?.recipe_id===recipe.id&&r.pending!==true&&Number.isFinite(Date.parse(r.recorded_on))&&localDay(Date.parse(r.recorded_on))>=cutoff&&localDay(Date.parse(r.recorded_on))<localDay(now));
 const perDay=new Map();for(const r of batches){const p=r.payload,s=Number(p.sold),produced=Number(p.produced);if(!Number.isFinite(s)||!Number.isFinite(produced)||s<0||produced<s)continue;const row=perDay.get(r.recorded_on)||{sold:0,produced:0};row.sold+=s;row.produced+=produced;perDay.set(r.recorded_on,row);}
 if(perDay.size<3)continue;const values=[...perDay.values()],target=Math.ceil(median(values.map(x=>x.sold))*1.10),yieldQty=Number(recipe.payload?.yield);if(!Number.isSafeInteger(yieldQty)||yieldQty<1||target<1)continue;
 const batchCount=Math.ceil(target/yieldQty);out.push({name:String(recipe.payload.name||'Recipe'),days:perDay.size,target,batchCount,ingredients:(recipe.payload.ingredients||[]).slice(0,8).filter(x=>numeric(x.qty)).map(x=>({name:String(x.name),unit:String(x.unit),qty:Math.round(Number(x.qty)*batchCount*1000)/1000}))});
 }return out.slice(0,5)
}

// Holdout diagnostic only: forecast preceding observed sales days, never use future data.
// Missing calendar dates are excluded rather than asserted as zero demand.
export function demandBacktest({sales=[],lines=[],refundItems=[],now=Date.now()}={}){
 const today=localDay(now),dates=new Map();for(const s of sales){const t=Date.parse(s.created_at);if(Number.isFinite(t)&&t<now){const d=localDay(t);if(d>=today-45&&d<today)dates.set(s.id,d)}}
 const observed=[...new Set(dates.values())].sort((a,b)=>a-b);if(observed.length<14)return {status:'insufficient',days:observed.length,products:0,mae:null,wape:null};
 const refunded=new Map();for(const r of refundItems){const q=Number(r.quantity);if(r.sale_item_id&&Number.isFinite(q)&&q>0)refunded.set(r.sale_item_id,(refunded.get(r.sale_item_id)||0)+q)}
 const series=new Map();for(const l of lines){const day=dates.get(l.sale_id),q=Number(l.quantity);if(day===undefined||!l.product_id||!Number.isFinite(q)||q<=0)continue;const m=series.get(l.product_id)||new Map();m.set(day,(m.get(day)||0)+Math.max(0,q-(refunded.get(l.id)||0)));series.set(l.product_id,m)}
 const split=observed.length-7,train=observed.slice(0,split),test=observed.slice(split);let error=0,actual=0,n=0,products=0;
 for(const m of series.values()){const values=train.map(d=>m.get(d)||0);if(values.filter(v=>v>0).length<3)continue;const predicted=values.reduce((a,b)=>a+b,0)/values.length;products++;for(const d of test){const real=m.get(d)||0;error+=Math.abs(real-predicted);actual+=real;n++}}
 return n?{status:'diagnostic',days:observed.length,products,mae:Math.round(error/n*100)/100,wape:actual>0?Math.round(error/actual*1000)/10:null}:{status:'insufficient',days:observed.length,products:0,mae:null,wape:null}
}

export function ingredientStockPlan(requirements=[],products=[]){const norm=v=>String(v||'').normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' ');return requirements.map(r=>{const qty=Number(r.qty),unit=norm(r.unit),name=norm(r.name);const matches=products.filter(p=>name&&norm(p.name)===name&&unit&&norm(p.unit)===unit&&numeric(p.stock)&&Number(p.stock)>=0);if(matches.length!==1||!numeric(r.qty)||qty<=0)return {...r,available:null,shortage:null};const available=Number(matches[0].stock);return {...r,available,shortage:Math.round(Math.max(0,qty-available)*1000)/1000}})}

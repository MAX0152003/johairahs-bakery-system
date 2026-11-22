import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.0";
type Row=Record<string,any>;
const CORS={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization,apikey,x-client-info,content-type","Access-Control-Allow-Methods":"POST,OPTIONS"};
const sources=[{name:"Open Food Facts",host:"world.openfoodfacts.org",images:"images.openfoodfacts.org"},{name:"Open Products Facts",host:"world.openproductsfacts.org",images:"images.openproductsfacts.org"}];
const fields="code,product_name,generic_name,brands,quantity,categories,categories_tags,image_front_url,image_url,image_front_small_url,last_modified_t";
const clean=(x:any,n=180)=>String(x??"").replace(/[\x00-\x1f\x7f]/g,"").trim().slice(0,n);
const norm=(x:any)=>clean(x,400).normalize("NFKD").toLowerCase().replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim();
const valid=(x:any)=>{const s=clean(x,20);if(!/^(?:\d{8}|\d{12}|\d{13}|\d{14})$/.test(s))return false;const a=[...s].map(Number),check=a.pop();let w=3,sum=0;for(let i=a.length-1;i>=0;i--){sum+=a[i]*w;w=w===3?1:3;}return (10-sum%10)%10===check;};
const same=(a:any,b:any)=>{const x=clean(a,20),y=clean(b,20);return valid(x)&&valid(y)&&(x===y||(x.length!==8&&y.length!==8&&x.padStart(14,"0")===y.padStart(14,"0")));};
const packPattern=/\b(?:(\d+)\s*[x×]\s*)?(\d+(?:[.,/]\d+)?)\s*(kg|grams?|g|ml|millilit(?:er|re)s?|l|lit(?:er|re)s?|oz|lbs?|pcs?|pieces?)\b(?:\s*[x×]\s*(\d+)\b|\s+(\d+)\s*['’]?s\b)?/i;
function pack(x:any){
 const m=clean(x,250).match(packPattern);
 if(!m)return "";
 const count=Number(m[1]||m[4]||m[5]||1);
 const [amount,denominator="1"]=m[2].replace(",",".").split("/");
 let n=Number(amount)/Number(denominator),u=m[3].toLowerCase();
 if(!Number.isFinite(n)||n<=0)return "";
 if(u==="kg"){n*=1000;u="g";}else if(u==="l"||u.startsWith("lit")){n*=1000;u="ml";}
 else if(u.startsWith("gram"))u="g";else if(u.startsWith("millil"))u="ml";else if(u==="lbs")u="lb";else if(u.startsWith("pc")||u.startsWith("piece"))u="pcs";
 return `${count}x${Number(n.toPrecision(12))}${u}`;
}
function listedPack(size:any,name:any){
 const sizes=[pack(size),pack(name)].filter(Boolean);
 return sizes.find(value=>!value.startsWith("1x"))||sizes[0]||"";
}
const withoutSize=(x:any)=>norm(clean(x,400).replace(packPattern," "));
function nameMatch(a:any,b:any){const x=withoutSize(a),y=withoutSize(b);if(!x||!y)return false;if(x===y)return true;const words=x.split(" ").filter(w=>w.length>1);return words.length>=2&&words.filter(w=>y.split(" ").includes(w)).length>=Math.ceil(words.length*.8);}
function brandMatch(a:any,b:any){const x=norm(a),y=norm(b);return !x||!y||x===y||x.includes(y)||y.includes(x);}
function photo(raw:any,host:string){try{const u=new URL(clean(raw,800));return u.protocol==="https:"&&u.hostname===host&&u.pathname.includes("/images/")&&/\.(?:jpe?g|png|webp)$/i.test(u.pathname)?u.href.slice(0,700):"";}catch{return "";}}
const scorePhoto=(url:string)=>/\.(?:100|200|small|thumb)\./i.test(url)?1:/\.400\./i.test(url)?2:url?3:0;
function category(p:Row){const tags=Array.isArray(p.categories_tags)?p.categories_tags.join(" "):"";const s=norm([p.product_name,p.categories,tags].join(" "));if(/\b(ice cream|icecream|frozen|gelato|sorbet)\b/.test(s))return "Frozen & Ice Cream";if(/\b(rice|bigas|grain|oat|cereal)\b/.test(s))return "Rice & Grains";if(/\b(flour|harina|baking|yeast|sugar|cocoa|starch)\b/.test(s))return "Ingredients";if(/\b(bread|pandesal|bun|cake|cookie|bakery)\b/.test(s))return "Bread & Bakery";if(/\b(milk|butter|cheese|yogurt|dairy)\b/.test(s))return "Dairy & Chilled";if(/\b(beverage|juice|soda|water|coffee|tea)\b/.test(s))return "Drinks";return "";}
const send=(status:number,body:Row)=>new Response(JSON.stringify(body),{status,headers:{...CORS,"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store"}});
async function evidence(src:typeof sources[number],code:string,query:string):Promise<Row[]>{
 const path=code?"/api/v2/product/"+encodeURIComponent(code)+".json?fields="+fields:
 "/cgi/search.pl?"+new URLSearchParams({search_terms:query,search_simple:"1",action:"process",json:"1",page_size:"25",fields});
 const response=await fetch("https://"+src.host+path,{headers:{Accept:"application/json","User-Agent":"JohairahsBakeryEnrichment/1.0"},signal:AbortSignal.timeout(7500)});
 if(!response.ok)throw Error("upstream_unavailable");
 const json=await response.json();
 const products=code?[json.product].filter(Boolean):(Array.isArray(json.products)?json.products:[]);
 return products.slice(0,25).map((p:Row)=>({...p,_source:src}));
}
function verified(p:Row,r:Row,hint:string){
 const c=clean(r.code,20),original=clean(p.barcode,20),sameStored=original&&same(original,c);
 if(!valid(c)||original&&!sameStored||hint&&!same(hint,c))return false;
 const size=listedPack(p.pack_size,p.name),sizeFound=listedPack(r.quantity,r.product_name);
 if(size&&sizeFound&&size!==sizeFound)return false;
 const brand=clean(r.brands,100).split(",")[0];
 if(p.brand&&!brandMatch(p.brand,brand)&&p.metadata_source!==r._source.name)return false;
 if(sameStored)return nameMatch(p.name,r.product_name)||nameMatch(p.name,r.generic_name)||p.brand&&brandMatch(p.brand,brand);
 if(!size||!sizeFound||size!==sizeFound)return false;
 const a=withoutSize(p.name).replace(/\s+/g,""),b=withoutSize(r.product_name).replace(/\s+/g,"");
 return a.length>=6&&a===b&&brandMatch(p.brand,brand);
}
Deno.serve(async(req:Request)=>{
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers:CORS});
 if(req.method!=="POST")return send(405,{error:"POST required"});
 try{
  const token=req.headers.get("Authorization")?.match(/^Bearer\s+([^\s]+)$/i)?.[1];
  if(!token)return send(401,{error:"Sign in required"});
  const url=Deno.env.get("SUPABASE_URL")||"",secret=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")||"";
  if(!url||!secret)return send(503,{error:"Service unavailable"});
  const db=createClient(url,secret,{auth:{persistSession:false,autoRefreshToken:false}});
  const {data:session,error:sessionError}=await db.auth.getUser(token);
  const user=session.user;
  if(sessionError||!user?.id)return send(401,{error:"Session expired"});
  const {data:profile}=await db.from("profiles").select("role,active").eq("user_id",user.id).maybeSingle();
  if(!profile?.active||!["owner","staff"].includes(profile.role))return send(403,{error:"Active Owner or Staff access required"});
  const input=await req.json().catch(()=>({}));
  const id=clean(input.product_id,45),hint=clean(input.barcode_hint,20);
  if(!/^[0-9a-f-]{36}$/i.test(id)||hint&&!valid(hint))return send(400,{error:"Invalid product or barcode"});
  const {data:p,error:readError}=await db.from("products").select("*").eq("id",id).eq("active",true).maybeSingle();
  if(readError||!p)return send(404,{error:"Approved product not found"});
  const oldCode=clean(p.barcode,20);
  if(oldCode&&!valid(oldCode))return send(200,{updated:false,reason:"Nonstandard catalog barcode"});
  if(oldCode&&hint&&!same(oldCode,hint))return send(409,{updated:false,reason:"Barcode mismatch"});
  if(p.metadata_enriched_at&&Date.now()-Date.parse(p.metadata_enriched_at)<12*60*1000)return send(200,{updated:false,reason:"Recently updated"});
  const code=oldCode||hint,query=[p.name,p.pack_size].filter(Boolean).join(" ").slice(0,100);
  if(!code&&(!pack(query)||clean(p.name).length<6))return send(200,{updated:false,reason:"Exact barcode or named pack required"});
  const batch=await Promise.allSettled(sources.map(s=>evidence(s,code,query)));
  const candidates=batch.flatMap(x=>x.status==="fulfilled"?x.value:[]).filter(r=>verified(p,r,hint))
   .sort((a,b)=>Number(Boolean(b.image_front_url))*4-Number(Boolean(a.image_front_url))*4+
    Number(Boolean(b.brands))*2-Number(Boolean(a.brands))*2);
  if(!oldCode&&!hint&&new Set(candidates.map(r=>clean(r.code,20))).size!==1)
   return send(200,{updated:false,reason:"Ambiguous variants require Owner review"});
  const r=candidates[0];if(!r)return send(200,{updated:false,reason:"No verified structured-source match"});
  const src=r._source,refCode=clean(r.code,20);
  const next:Row={},audit:Row={};
  const set=(key:string,value:any)=>{if(value===undefined||value===null||String(value).trim()===""||String(p[key]??"")===String(value))return;next[key]=value;audit[key]={from:p[key]??null,to:value};};
  const timestamp=Number(r.last_modified_t||0)>0?new Date(Number(r.last_modified_t)*1000):null;
  const newer=!!(timestamp&&Number.isFinite(timestamp.valueOf())&&(!p.metadata_source_updated_at||timestamp.valueOf()>Date.parse(p.metadata_source_updated_at)));
  const sourceOwned=p.metadata_source===src.name,confirmed=!!(oldCode&&same(oldCode,refCode));
  if(!oldCode)set("barcode",refCode);
  const brand=clean(r.brands,100).split(",")[0].trim();
  if(brand&&(!clean(p.brand)||sourceOwned&&newer))set("brand",brand);
  if(!clean(p.pack_size))set("pack_size",clean(r.quantity,50));
  const name=clean(r.product_name,180),oldName=clean(p.name);
  if(name.length>oldName.length&&(sourceOwned&&newer&&confirmed||
   confirmed&&oldName.length>=5&&withoutSize(name).includes(withoutSize(oldName))||
   /^(unknown|item|product|unidentified)\b/i.test(oldName)))set("name",name);
  const description=clean(r.generic_name,400);
  if(description&&(!clean(p.description)||sourceOwned&&newer&&description.length>clean(p.description).length))set("description",description);
  const suggested=category(r);
  if(suggested&&["","General","Other","Uncategorized"].includes(clean(p.category)))set("category",suggested);
  const image=photo(r.image_front_url||r.image_url,src.images);
  const current=clean(p.image_url,700),sourcePhoto=sources.some(s=>current.startsWith("https://"+s.images+"/"));
  if(image&&(!current||sourcePhoto&&(scorePhoto(image)>scorePhoto(current)||sourceOwned&&newer&&image!==current)))set("image_url",image);
  // Selling price, profit, receipt costs, and inventory are never included.
  if(!Object.keys(next).length)return send(200,{updated:false,reason:"Details already complete"});
  const sourceUrl="https://"+src.host+"/product/"+encodeURIComponent(refCode);
  Object.assign(next,{metadata_source:src.name,metadata_source_url:sourceUrl,metadata_source_updated_at:timestamp?.toISOString()||null,metadata_enriched_at:new Date().toISOString()});
  let action=db.from("products").update(next).eq("id",id).eq("active",true);
  if(p.updated_at)action=action.eq("updated_at",p.updated_at);
  const {data:saved,error:writeError}=await action.select("id,name,brand,barcode,pack_size,category,description,image_url,selling_price,metadata_source").maybeSingle();
  if(writeError||!saved)return send(409,{updated:false,reason:"Product changed during enrichment; retry scan"});
  const {error:auditError}=await db.from("catalog_enrichment_events").insert({
   product_id:id,actor_id:user.id,source_name:src.name,source_url:sourceUrl,source_barcode:refCode,changes:audit
  });
  if(auditError)console.error("enrichment_audit_failure",auditError.message);
  return send(200,{updated:true,product:saved,fields:Object.keys(audit),source:src.name});
 }catch(err){console.error("catalog_enrich",err instanceof Error?err.message:"unknown");return send(503,{error:"Public product verification unavailable"});}
});

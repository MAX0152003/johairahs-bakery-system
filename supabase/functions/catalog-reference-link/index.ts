import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.0";

// Merge a verified public GTIN into one existing approved SKU. Never change
// the Owner's display name, selling price, inventory or product identity ID.
const cors={ "Access-Control-Allow-Origin":"*",
 "Access-Control-Allow-Headers":"authorization,apikey,x-client-info,content-type",
 "Access-Control-Allow-Methods":"POST,OPTIONS" };
const respond=(body:unknown,status=200)=>Response.json(body,{status,headers:{...cors,"Cache-Control":"no-store"}});
const clean=(v:unknown,max=180)=>String(v??"").trim().slice(0,max);
const norm=(v:unknown)=>clean(v,220).normalize("NFKD").toLowerCase()
 .replace(/[\u0300-\u036f]/g,"").replace(/[’']/g,"")
 .replace(/[^a-z0-9]+/g," ").trim();
const gtin=(v:unknown)=>{
 const digits=clean(v,20);
 if(!/^(?:\d{8}|\d{12,14})$/.test(digits))return false;
 const a=[...digits].map(Number),check=a.pop();
 let sum=0,weight=3;
 for(let i=a.length-1;i>=0;i--){sum+=a[i]*weight;weight=weight===3?1:3}
 return (10-sum%10)%10===check;
};
const same=(a:unknown,b:unknown)=>{
 const x=clean(a,20),y=clean(b,20);
 return gtin(x)&&gtin(y)&&(x===y||(x.length!==8&&y.length!==8&&x.padStart(14,"0")===y.padStart(14,"0")));
};
const pack=(value:unknown)=>{
 const text=clean(value,240).toLowerCase().replace(/,/g,".");
 const m=text.match(/\b(?:(\d+)\s*[x×]\s*)?(\d+(?:\.\d+)?)\s*(ml|milliliters?|millilitres?|l|liters?|litres?|g|grams?|kg|pcs?|pieces?|sachets?)\b/);
 if(!m)return "";
 let n=Number(m[2]),unit=m[3];
 if(unit==="l"||unit.startsWith("lit")){n*=1000;unit="ml"}
 else if(unit==="kg"){n*=1000;unit="g"}
 else if(unit.startsWith("gram"))unit="g";
 else if(unit.startsWith("millilit"))unit="ml";
 else if(unit.startsWith("piece")||unit.startsWith("pc"))unit="pcs";
 else if(unit.startsWith("sachet"))unit="sachet";
 return ((m[1]?Number(m[1])+"x":"")+n+unit);
};
const stripPack=(value:unknown)=>norm(clean(value,240).replace(/\b(?:\d+\s*[x×]\s*)?\d+(?:\.\d+)?\s*(?:ml|l|liters?|g|grams?|kg|pcs?|pieces?)\b/gi,""));
const allowedPhoto=(raw:unknown)=>{
 try{
  const url=new URL(clean(raw,900));
  if(url.protocol!=="https:"||url.port||url.username||url.password)return "";
  const hosts=new Set(["images.openfoodfacts.org","images.openproductsfacts.org","images.openbeautyfacts.org",
   "store.iloilosupermart.com","cdn.store-assets.com","media.staluciagrocers.com",
   "ph-live-01.slatic.net","static.wixstatic.com","ddmmw-assets.s3.ap-southeast-1.amazonaws.com"]);
  if(!hosts.has(url.hostname))return "";
  if(url.hostname.startsWith("images.open")&&!url.pathname.startsWith("/images/products/"))return "";
  return url.href;
 }catch{return ""}
};
const sourceUrl=(raw:unknown)=>{
 try{const url=new URL(clean(raw,900));
  if(url.protocol!=="https:"||url.port||url.username||url.password)return "";
  return url.href;
 }catch{return ""}
};
const matchesApproved=(product:any,ref:any,barcode:string)=>{
 if(!same(ref.code,barcode)||!clean(ref.product_name,160))return false;
 const expected=pack(product.pack_size)||pack(product.name);
 const actual=pack(ref.quantity)||pack(ref.product_name);
 // Do not infer a barcode from brand alone or from an unconfirmed pack.
 if(!expected||!actual||expected!==actual)return false;
 if(gtin(product.barcode)&&!same(product.barcode,barcode))return false;
 const brand=norm(product.brand),other=norm(ref.brands);
 if(brand&&other&&brand!==other&&!other.includes(brand)&&!brand.includes(other))return false;
 const title=stripPack(ref.product_name);
 const names=[product.name,...(Array.isArray(product.aliases)?product.aliases:[])].map(stripPack);
 if(names.includes(title))return true;
 // "Mismo" names a retail size, while Tru-Orange names the beverage.
 // The exactly matching 290mL package excludes Royal Swakto (190mL).
 return norm(product.name)==="royal mismo"&&brand==="royal"&&expected==="290ml"&&
   title.startsWith("royal ")&&/\borange\b/.test(title)&&
   !/\b(zero|diet|sugar free|lemon|swakto)\b/.test(title);
};
Deno.serve(async (request:Request)=>{
 if(request.method==="OPTIONS")return new Response(null,{status:204,headers:cors});
 if(request.method!=="POST")return respond({error:"Use POST"},405);
 const token=request.headers.get("Authorization")?.match(/^Bearer\s+([^\s]+)$/i)?.[1];
 if(!token)return respond({error:"Sign in required"},401);
 const url=Deno.env.get("SUPABASE_URL"),secret=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
 if(!url||!secret)return respond({error:"Service unavailable"},503);
 try{
  const db=createClient(url,secret,{auth:{persistSession:false,autoRefreshToken:false}});
  const {data:auth,error:authError}=await db.auth.getUser(token);
  if(authError||!auth.user)return respond({error:"Invalid session"},401);
  const {data:profile}=await db.from("profiles").select("role,active")
    .eq("user_id",auth.user.id).maybeSingle();
  if(!profile?.active||!["owner","staff"].includes(profile.role))
   return respond({error:"Owner or Staff access required"},403);
  const input=await request.json().catch(()=>({}));
  const id=clean(input?.product_id,40),barcode=clean(input?.barcode,20);
  if(!/^[0-9a-f-]{36}$/i.test(id)||!gtin(barcode)||/^0+$/.test(barcode))
   return respond({error:"Invalid product or barcode"},400);
  const {data:p,error:readError}=await db.from("products").select("*")
   .eq("id",id).eq("active",true).maybeSingle();
  if(readError||!p)return respond({error:"Approved product missing"},404);
  if(gtin(p.barcode)&&!same(p.barcode,barcode))
   return respond({error:"Barcode belongs to another variant"},409);
  const {data:conflicts,error:conflictError}=await db.from("products")
    .select("id").eq("barcode",barcode).neq("id",id).eq("active",true).limit(1);
  if(conflictError||conflicts?.length)return respond({error:"Barcode already assigned"},409);
  const response=await fetch("https://johairahs-bakery-ai-preview.onrender.com/api/public-search?"+
   new URLSearchParams({q:barcode}),{headers:{Accept:"application/json"},signal:AbortSignal.timeout(17500)});
  if(!response.ok)return respond({error:"Barcode directory unavailable"},503);
  const data=await response.json();
  const refs=(Array.isArray(data.products)?data.products:[]).filter((r:any)=>same(r.code,barcode));
  const eligible=refs.filter((ref:any)=>matchesApproved(p,ref,barcode));
  if(!eligible.length)return respond({updated:false,reason:"Product variant or size is not independently confirmed"});
  // Conflicting eligible records are not merged; choose the strongest complete
  // source only after the barcode and package have been independently checked.
  eligible.sort((a:any,b:any)=>
    Number(Boolean(allowedPhoto(b.image_url)))-Number(Boolean(allowedPhoto(a.image_url)))||
    Number(Boolean(b.brands))-Number(Boolean(a.brands)));
  const ref=eligible[0], patch:Record<string,unknown>={};
  if(!gtin(p.barcode))patch.barcode=barcode;
  const aliases=[...(Array.isArray(p.aliases)?p.aliases:[])];
  for(const name of eligible.map((r:any)=>clean(r.product_name,180))){
   if(name&&norm(name)!==norm(p.name)&&!aliases.some(a=>norm(a)===norm(name))&&aliases.length<20)aliases.push(name);
  }
  if(aliases.length!==(Array.isArray(p.aliases)?p.aliases.length:0))patch.aliases=aliases;
  if(!clean(p.description)&&clean(ref.description,400))patch.description=clean(ref.description,400);
  if(!clean(p.brand)&&clean(ref.brands))patch.brand=clean(ref.brands,100);
  const verifiedSource=sourceUrl(ref.source_url);
  if(verifiedSource){
   patch.metadata_source=clean(ref.source,80);
   patch.metadata_source_url=verifiedSource;
  }
  const {data:ownerPhotos,error:photoError}=await db.from("product_photos")
    .select("id").eq("product_id",id).limit(1);
  const image=allowedPhoto(ref.image_url||ref.image_front_small_url);
  const previous=clean(p.image_url,900);
  const needsImage=!previous||/encrypted-tbn\d+\.gstatic\.com|google\.com\/aclk/.test(previous);
  if(!photoError&&!ownerPhotos?.length&&!p.image_url_locked&&image&&needsImage){
   patch.image_url=image;
   patch.image_source_url=verifiedSource||sourceUrl(ref.image_source_url);
  }
  if(!Object.keys(patch).length)return respond({updated:false,reason:"Already linked",product:p});
  patch.metadata_enriched_at=new Date().toISOString();
  let update=db.from("products").update(patch).eq("id",id).eq("active",true);
  update=p.updated_at?update.eq("updated_at",p.updated_at):update.is("updated_at",null);
  const {data:saved,error:saveError}=await update
   .select("id,name,brand,barcode,pack_size,aliases,description,image_url,image_source_url,metadata_source,metadata_source_url,selling_price")
   .maybeSingle();
  if(saveError||!saved)return respond({updated:false,reason:"Product changed during verification"},409);
  return respond({updated:true,fields:Object.keys(patch),product:saved});
 }catch(error){
  console.error("catalog-reference-link",error instanceof Error?error.message:"Unexpected error");
  return respond({error:"Catalog evidence verification unavailable"},503);
 }
});

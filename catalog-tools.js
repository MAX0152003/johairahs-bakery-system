/** Free, explainable category suggestions and conservative discovery filtering.
 * These are deterministic aids, not claims of AI verification or retail price accuracy.
 */
export const CATEGORY_ORDER=['Drinks','Canned Goods','Noodles','Ingredients','Seasonings','Snacks','Bread & Bakery','Dairy & Chilled','Frozen & Ice Cream','Rice & Grains','Eggs & Fresh','Meat & Seafood','Personal Care','Cleaning Supplies','Other'];
const rules=[
 ['Drinks', /\b(coke|coca cola|pepsi|sprite|royal|fanta|mountain dew|7 ?up|juice|soft ?drink|soda|water|coffee|kopiko|great taste|nescafe|milo|tea|drink|gatorade|c2|zesto|yakult)\b/i],
 ['Canned Goods', /\b(canned|sardine|tuna|corned beef|meat loaf|meatloaf|spam|vienna sausage|century tuna|555|argentina|purefoods canned|luncheon meat)\b/i],
 ['Noodles', /\b(noodle|pancit|pansit|canton|lucky me|payless|yakisoba|ramen|bihon|sotanghon|misua|instant mami|cup noodles|indomie)\b/i],
 ['Seasonings', /\b(seasoning|asin|salt|pepper|sinigang|magic sarap|ajinomoto|msg|patis|fish sauce|soy sauce|suka|vinegar|bouillon|knorr cube|oyster sauce|tamarind mix|soup mix|mama sita)\b/i],
 ['Bread & Bakery', /\b(bread|loaf|pandesal|pan de sal|cake|cookie|bun|ensaymada|mamon|hopia|pastry|roll|biscuit)\b/i],
 ['Dairy & Chilled', /\b(milk|cheese|butter|yogurt|yoghurt|margarine|evaporated|condensed|fresh cream)\b/i],
 ['Frozen & Ice Cream', /\b(ice ?cream|sorbetes|gelato|sorbet|frozen|popsicle|ice pop|frozen dessert)\b/i],
 ['Eggs & Fresh', /\b(eggs?|itlog|vegetables?|fruits?|onions?|potatoes?|carrots?|tomatoes?|garlic|ginger|bananas?|saging)\b/i],
 ['Meat & Seafood', /\b(chicken|beef|pork|meat|fish|shrimp|prawns?|seafood|manok|baboy|baka)\b/i],
 ['Ingredients', /\b(flour|harina|all purpose|bread flour|cake flour|corn flour|sugar|asukal|baking|yeast|cocoa|cornstarch|starch|cooking oil|vegetable oil|shortening|vanilla|gelatin|baking powder|baking soda)\b/i],
 ['Rice & Grains', /\b(rice|bigas|malagkit|sinandomeng|dinorado|jasmine rice|brown rice|oats|oatmeal|cereal|cornflakes|munggo|beans|grain)\b/i],
 ['Snacks', /\b(chips|chippy|piattos|nova|cracker|candy|chocolate|wafer|peanut|nuts|chicharon|potato crisp|snack|marshmallow)\b/i],
 ['Personal Care', /\b(shampoo|soap|toothpaste|toothbrush|deodorant|lotion|conditioner|feminine|diaper|tissue|alcohol|sanitary)\b/i],
 ['Cleaning Supplies', /\b(detergent|dishwashing|laundry|bleach|fabric softener|dish soap|zonrox|downy|ariel|tide|surf|breeze|cleaner|disinfectant)\b/i]
];
const normalize=s=>String(s||'').normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const terms=s=>normalize(s).split(/\s+/).filter(w=>w.length>=3&&!['the','with','and','for','one','per','pack','pcs','original','classic','regular','philippines','sari'].includes(w));
const pack=s=>{const m=String(s||'').match(/(\d+(?:[.,]\d+)?)\s*(kg|g|ml|l|pcs?|pieces)\b/i);if(!m)return '';let n=Number(m[1].replace(',','.'));let unit=m[2].toLowerCase();if(unit==='kg'){n*=1000;unit='g'}else if(unit==='l'){n*=1000;unit='ml'}else if(unit==='pc'||unit==='pieces')unit='pcs';return n+unit};
export function suggestCategory(item,examples=[]){
 const name=String(item?.product_name||item?.name||'');
 const brand=String(item?.brand||item?.brands||'');
 for(const [category,re] of rules){if(re.test(name+' '+brand))return {category,confidence:'keyword',reason:'Matched product name or brand',source:'local rules'}}
 // Nearest labeled examples can identify house brands absent from the dictionary.
 const words=new Set(terms(name+' '+brand).filter(w=>!/[0-9]/.test(w)));
 const neighbors=[];
 for(const example of examples){
  if(example===item||example.active===false||!CATEGORY_ORDER.includes(example.category)||example.category==='Other')continue;
  const label=new Set(terms(example.name).filter(w=>!/[0-9]/.test(w)));
  const shared=[...words].filter(w=>label.has(w)).length;
  const similarity=shared/(words.size+label.size-shared||1);
  if(shared>=2&&similarity>=.5)neighbors.push({category:example.category,similarity});
 }
 neighbors.sort((a,b)=>b.similarity-a.similarity);
 if(neighbors.length&&neighbors.filter(n=>n.similarity>=neighbors[0].similarity-.1).every(n=>n.category===neighbors[0].category))
  return {category:neighbors[0].category,confidence:'learned',reason:'Similar owner-labeled products',source:'catalog'};
 const existing=String(item?.category||'').trim();
 if(CATEGORY_ORDER.includes(existing))return {category:existing,confidence:'existing',reason:'Owner-selected category',source:'catalog'};
 return {category:'Other',confidence:'unknown',reason:'No reliable category clue',source:'local rules'};
}
export function categoryOf(p){const existing=String(p?.category||'').trim();return CATEGORY_ORDER.includes(existing)?existing:suggestCategory(p).category}
const searchNormalize=value=>normalize(value).replace(/\bice\s+cream\b/g,'icecream').replace(/\bsorbetes\b/g,'icecream').replace(/\bbigas\b/g,'rice').replace(/\bharina\b/g,'flour').replace(/\bitlog\b/g,'egg').replace(/\bgatas\b/g,'milk');
export function groupCatalog(items,search='',category='All'){
 const q=searchNormalize(search),words=q.split(' ').filter(Boolean);
 const list=(Array.isArray(items)?items:[]).filter(x=>x?.active!==false).filter(x=>{
  const c=categoryOf(x);if(category!=='All'&&c!==category)return false;
  if(!words.length)return true;
  const hay=searchNormalize([x.name,x.brand,x.sku,x.barcode,x.pack_size,...(x.aliases||[])].join(' '));
  return words.every(w=>hay.includes(w));
 }).sort((a,b)=>categoryOf(a).localeCompare(categoryOf(b))||String(a.name).localeCompare(String(b.name),undefined,{numeric:true}));
 const groups=new Map(CATEGORY_ORDER.map(x=>[x,[]]));for(const p of list)groups.get(categoryOf(p)).push(p);
 return CATEGORY_ORDER.filter(key=>groups.get(key).length).map(key=>({category:key,products:groups.get(key)}));
}
export function completeDiscovery(item,query,catalog=[]){
 const name=String(item?.product_name||'').trim(),barcode=String(item?.code||'').trim(),size=pack(item?.quantity||name),source=String(item?.source_url||'');
 const brand=String(item?.brands||'').trim(),picture=String(item?.image_url||item?.image_front_small_url||'');
 const nameSize=pack(name);if(nameSize&&size&&nameSize!==size)return false;
 const url=(value)=>{try{const u=new URL(value);return u.protocol==='https:'&&!!u.hostname}catch{return false}};
 if(name.length<6||terms(name).length<2||!url(source))return false;
 // Only product records from the official structured database can be
 // auto-queued for Owner review. Guides, scraped websites, and general web
 // search snippets are never auto-saved as factual product evidence.
 if(item?.source!=='Open Food Facts')return false;
 if(!/^https:\/\/world\.openfoodfacts\.org\/product\/\d{8,14}(?:[/?#].*)?$/i.test(source))return false;
 if(!size&&!/^\d{8,14}$/.test(barcode))return false;
 if(!brand&&!url(picture)&&!item?.public_price?.price)return false;
 if(item.public_price?.kind==='ai_reference'&&!barcode&&!brand)return false;
 const raw=String(query||'').trim();
 if(/^\d{8,14}$/.test(raw)){if(raw!==barcode)return false}else{
  // A broad name search alone cannot establish a specific store SKU.
  // Require the query to include the same canonical package size.
  if(!size||!pack(raw)||pack(raw)!==size)return false;
  const wanted=terms(raw),offered=terms(name+' '+brand);
  const overlap=wanted.filter(x=>offered.includes(x)||offered.some(y=>y.startsWith(x)||x.startsWith(y))).length;
  if(!wanted.length||overlap<Math.max(1,Math.ceil(wanted.length*.8)))return false;
  const requestedSize=pack(raw);if(requestedSize&&size&&requestedSize!==size)return false;
 }
 if(catalog.some(p=>p?.active!==false&&((barcode&&p.barcode===barcode)||(normalize(p.name)===normalize(name)&&pack(p.pack_size||p.name)===size))))return false;
 return true;
}
export const selectReviewCandidates=(results,query,catalog)=> (results||[]).filter(item=>completeDiscovery(item,query,catalog)).slice(0,8);

import {catalogSearchScore} from './business-intelligence-v168.mjs';
import {contextualQuery} from './recognition-v240.mjs';
/** Catalog categories, local label matching, and public reference filtering. */
export const CATEGORY_ORDER=['Drinks','Coffee','Milk & Creamers','Powdered Juice & Tea','Energy & Sports Drinks','Bottled Water','Malt & Breakfast Drinks','Canned Goods','Noodles','Pasta & Spaghetti','Ingredients','Seasonings','Condiments & Sauces','Snacks','Biscuits & Cookies','Candies & Chocolates','Bread & Bakery','Dairy & Chilled','Ice Cream','Cigarettes & Tobacco','Frozen Foods','Rice & Grains','Eggs & Fresh','Meat & Seafood','Personal Care','Baby Care','Cleaning Supplies','Household Essentials','Other'];
const legacyCategories={'Smoke':'Cigarettes & Tobacco','Cigarettes':'Cigarettes & Tobacco','Smoking':'Cigarettes & Tobacco','Frozen & Ice Cream':'Frozen Foods','Junk Food':'Snacks','Junkfoods':'Snacks','Powder Juices':'Powdered Juice & Tea','Powdered Juices':'Powdered Juice & Tea','Energy Drinks':'Energy & Sports Drinks','Bottled Drinks':'Drinks','Chocolate & Malt Drinks':'Malt & Breakfast Drinks','Breakfast Drinks':'Malt & Breakfast Drinks'};
const rules=[
 // Match distinctive product families before flavor words or shared brands.
 ['Ice Cream', /\b(?:ice ?creams?|sorbetes|cornet{1,2}o|selecta|aice|apa mini cones|vanilla nut chunky cup|sundae)\b/],
 ['Malt & Breakfast Drinks', /\b(?:milo|energen|ovaltine|swiss miss|choco malt)\b/],
 ['Baby Care', /\b(?:cerelac|lampein|nestogen)\b/],
 ['Snacks', /\b(?:prawn crackers|fishda|mang juan|martys?|marty s|pringles|pic a|chippy|piattos|nova cheddar|cheezy corn|mr chips|clover|snackers)\b/],
 ['Candies & Chocolates', /\b(?:kopiko (?:coffee )?candy)\b/],
 ['Milk & Creamers', /\b(?:bear brand|birch tree|coffee mate|cow bell condensarap|daisy condense|master chef condensada|condensada|condensarap|condensed milk|powdered milk|evaporated (?:full cream )?milk|evaporada|evaporated liquid creamer|liquid creamer|non dairy creamer|all purpose cream|dairy creamer)\b/],
 ['Pasta & Spaghetti', /\b(?:royal (?:rich (?:and )?thick |cheesy celebration)|spaghetti|macaroni|pasta (?:noodles|pack))\b/],
 ['Canned Goods', /\b(?:mega sardines|sardines?|tuna|corned beef|beef loaf|meat ?loaf|whole kernel corn|fruit cocktail|mixed fruits?|mix fruit|pineapple (?:slices|tidbits)|green peas)\b/],
 ['Condiments & Sauces', /\b(?:chicken spread|soy sauce|fish sauce|patis|toyo|sukang puti|vinegar|oyster sauce|oysterrific|neneng durian|durian (?:jam|preserve[ds]?)|sweet chili sauce)\b/],
 ['Dairy & Chilled', /\b(?:yakult|star margarine|margarine|yogurt|yoghurt)\b/],
 ['Drinks', /\b(?:vitamilk|soy ?milk drink|juicy lemon|koolers)\b/],
 ['Frozen Foods', /\b(?:squid balls?|fish balls?|kikiam|frozen dumplings?)\b/],
 ['Cleaning Supplies', /\b(?:perla (?:bar|laundry)|laundry soap)\b/],
 ['Personal Care', /\b(?:sisters? (?:napkin|panty liner)|sanitary napkins?|panty liners?)\b/],
 ['Bread & Bakery', /\b(?:doowee donut|doughnuts?|donuts?|quake vanilla thrilla)\b/],
 ['Biscuits & Cookies', /\b(?:honey graham|graham crackers?)\b/],
 ['Ingredients', /\b(?:raisins?|raisind|calumet|crispy fry|breading mix|pancake(?: ?(?:and )?w(?:a)?ffle)? mix)\b/],
 ['Rice & Grains', /\b(?:young master|molave youngs milling)\b/],
 ['Coffee', /\b(?:san mig sugar free|san mig super coffee)\b/],
 ['Cigarettes & Tobacco',/\b(?:cigarettes?|tobacco|yosi|sigarilyo|smokes?)\b/],
 ['Condiments & Sauces',/\b(?:mayonnaise|mayo|sandwich spread|dressing|tomato sauce|ketchup|banana ketchup|hot sauce|pasta sauce|sweet chili sauce)\b/],
 ['Ice Cream', /\b(ice ?creams?|sorbetes|gelato|sorbet|popsicles?|ice pops?|cornet{1,2}o|selecta (?:birthday|3 ?in ?1)|aice (?:chocolate crispy|coffee crispy|orange|taro|watermelon|ice)|frozen desserts?)\b/],
 ['Powdered Juice & Tea', /\b(?:powdered (?:juice|iced? tea)|juice powder|instant (?:juice|tea)|drink mix|fruit drink powder|tang|nestea|eight o clock|iced tea sachet|juice sachet)\b/],
 ['Energy & Sports Drinks', /\b(?:energy drinks?|sports? drinks?|cobra(?: energy)?|sting(?: energy)?|red bull|gatorade|pocari sweat|extra joss|lipovitan|powerade)\b/],
 ['Bottled Water', /\b(?:mineral water|purified water|drinking water|spring water|nature s spring|wilkins|absolute water|summit bottled water|distilled water)\b/],
 ['Malt & Breakfast Drinks', /\b(?:milo(?: sachet| powder| drink| choco)?|energen|ovaltine|swiss miss|chocolate milk powder|choco malt|malt drink|hot chocolate powder|cocoa drink mix|breakfast cereals? drink)\b/],
 ['Baby Care', /\b(?:pampers|huggies|mamypoko|baby wipes|baby diaper|baby shampoo|baby soap|baby powder|eq diaper|baby care|nestogen)\b/],
 ['Household Essentials', /\b(?:sanicare|paper towels?|aluminum foil|cling wrap|food wrap|reynolds foil|baygon|mosquito coil|eveready|energizer|batter(?:y|ies)|matches|garbage bags?)\b/],
 ['Biscuits & Cookies', /\b(?:biscuits?|cookies?|crackers?|skyflakes|rebisco|hansel|cream o|oreo|fita|magic flakes|presto wafer|butter coconut|bingo biscuit|nissin wafer)\b/],
 ['Snacks', /\b(?:kopiko coffee candy|kopiko candy|fishda|mang juan|martys?|pringles|pic a)\b/],
 ['Candies & Chocolates', /\b(?:cand(?:y|ies)|chocolates?|mentos|choc nut|cloud 9|goya chocolate|hany|flat tops|nips|toblerone|cadbury|lollipops?|maxx candy)\b/],
 ['Frozen Foods', /\bfrozen\b/],
 ['Cleaning Supplies', /\b(detergent|dishwashing|laundry|bleach|fabric softener|dish soap|zonrox|downy|ariel|tide|surf|breeze|cleaner|disinfectant)\b/],
 ['Personal Care', /\b(shampoo|soap|toothpaste|toothbrush|colgate|deodorant|lotion|conditioner|feminine|diapers?|tissue|alcohol|sanitary)\b/],
 ['Noodles', /\b(noodles?|pancit|pansit|canton|lucky me|payless|yakisoba|ramen|bihon|sotanghon|misua|instant mami|indomie|mi sedaap|quickchow|maggi perisa|lm (?:beef|chicken))\b/],
 ['Canned Goods', /\b(canned|sardines?|tuna|corned beef|meat loaf|meatloaf|spam|vienna sausage|555|argentina|luncheon meat|pineapple tidbits|pineapple slices|green peas)\b/],
 ['Ingredients', /\b(flour|harina|sugar|asukal|baking (?:powder|soda|calumet)|pancake (?:and )?waffle mix|pancake mix|yeast|cornstarch|starch|cooking oil|vegetable oil|shortening|vanilla extract|gelatin|coco mama)\b/],
 ['Bread & Bakery', /\b(bread|loaf|pandesal|pan de sal|cake|buns?|ensaymada|mamon|hopia|pastry)\b/],
 ['Snacks', /\b(chips|chippy|piattos|nova|crackers?|cand(?:y|ies)|wafers?|peanuts?|nuts|chicharon|potato crisps?|snacks?|junk ?foods?|marshmallows?|biscuits?|cookies?|cheezy corn|corn crunch|martys)\b/],
 ['Dairy & Chilled', /\b(?:coffee mate|non dairy creamer|margarine|evaporada|evaporated milk|all purpose cream|dairy creamer)\b/],
 ['Coffee', /\b(coffee|kap[eé]|kopiko|great taste|nescafe|espresso|cappuccino|latte|instant kape)\b/],
 ['Drinks', /\b(coke|coca ?cola|pepsi|sprite|royal|fanta|mountain dew|7 ?up|juice|soft ?drinks?|soda|water|milo|tea|drinks?|gatorade|c2|zesto|yakult|nestea|red bull|pocari sweat|lipovitan|tru orange|tang|extra joss)\b/],
 ['Dairy & Chilled', /\b(milk|cheese|butter|yogurt|yoghurt|margarine|evaporated|condensed|fresh cream|vitamilk)\b/],
 ['Seasonings', /\b(seasoning|asin|salt|pepper|sinigang|magic sarap|ajinomoto|msg|patis|fish sauce|soy sauce|toyo|suka|sukang|vinegar|bouillon|knorr cube|oyster sauce|tamarind mix|soup mix|mama sita|mayonnaise)\b/],
 ['Eggs & Fresh', /\b(eggs?|itlog|vegetables?|fruits?|onions?|potatoes?|carrots?|tomatoes?|garlic|ginger|bananas?|saging)\b/i],
 ['Meat & Seafood', /\b(chicken|beef|pork|meat|fish|shrimp|prawns?|seafood|manok|baboy|baka)\b/i],
 ['Rice & Grains', /\b(rice|bigas|malagkit|sinandomeng|dinorado|oats|oatmeal|cereal|cornflakes|munggo|beans|grains?)\b/],
 ['Snacks', /\bchocolate\b/]
];
const normalize=s=>String(s||'').normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const storedCategory=p=>legacyCategories[p?.category]||String(p?.category||'').trim();
const terms=s=>normalize(s).split(/\s+/).filter(w=>w.length>=3&&!['the','with','and','for','one','per','pack','pcs','original','classic','regular','philippines','sari'].includes(w));
const pack=s=>{const m=String(s||'').match(/(\d+(?:[.,]\d+)?)\s*(kg|g|ml|l|pcs?|pieces)\b/i);if(!m)return '';let n=Number(m[1].replace(',','.'));let unit=m[2].toLowerCase();if(unit==='kg'){n*=1000;unit='g'}else if(unit==='l'){n*=1000;unit='ml'}else if(unit==='pc'||unit==='pieces')unit='pcs';return n+unit};
export function suggestCategory(item,examples=[]){
 const name=String(item?.product_name||item?.name||'');
 const brand=String(item?.brand||item?.brands||'');
 const existing=storedCategory(item);
 if(item?.category_manual&&CATEGORY_ORDER.includes(existing))
  return {category:existing,confidence:'existing',reason:'Owner-selected category',source:'catalog'};
 const label=normalize(name+' '+brand).replace(/\b(?:zero sugar|sugar free|no sugar)\b/g,'');
 // Tobacco brand-only names are ambiguous with food brands. For these labels,
 // require a packet size typical of a cigarette pack, not a seafood can.
 if(/\b(?:san marino (?:orig|original)|fort m[ea]nth?ol|platinum (?:gold|red)|cannon menthol|modern)\b/.test(label)&&
  /^(?:10|12|20|25|30)\s*(?:s|sticks?|cigarettes?|pcs)?$/i.test(String(item.pack_size||'').trim()))
  return {category:'Cigarettes & Tobacco',confidence:'pack-and-label',reason:'Tobacco label + pack size',source:'local rules'};

 for(const [category,re] of rules){if(re.test(label))return {category,confidence:'keyword',reason:'Matched product name or brand',source:'local rules'}}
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
 if(CATEGORY_ORDER.includes(existing))return {category:existing,confidence:'existing',reason:'Owner-selected category',source:'catalog'};
 return {category:'Other',confidence:'unknown',reason:'No reliable category clue',source:'local rules'};
}
export function categoryOf(p){return suggestCategory(p).category}
const searchNormalize=value=>normalize(value).replace(/\bice\s+cream\b/g,'icecream').replace(/\bsorbetes\b/g,'icecream').replace(/\bbigas\b/g,'rice').replace(/\bharina\b/g,'flour').replace(/\bitlog\b/g,'egg').replace(/\bgatas\b/g,'milk');
const displayKey=p=>{
 if(!p||p.active===false||p.merged_into)return '';
 const price=Number(p.selling_price),unit=normalize(p.unit);
 if(!Number.isFinite(price)||!unit)return '';
 const code=String(p.barcode||'').trim();
 const barcode=/^(?:\d{8}|\d{12,14})$/.test(code)?
   (code.length===8?code:code.padStart(14,'0')):'';
 const name=normalize(p.name).replace(/\b\d+(?:[.,]\d+)?\s*(?:kg|g|ml|l|pcs?|pieces?)\b/g,'').trim();
 const size=pack(p.pack_size||p.name),brand=normalize(p.brand);
 if(barcode)return 'barcode:'+barcode+'|'+size+'|'+unit+'|'+price+'|'+brand;
 if(name.length>=8&&size&&brand)return 'label:'+name+'|'+size+'|'+brand+'|'+unit+'|'+price;
 return '';
};
const displayQuality=p=>
  (p.merged_skus?.length||0)+2*Number(Boolean(p.barcode))+
  3*Number(Boolean(p.image_url))+3*Number(Boolean(p.brand))+
  2*Number(Boolean(p.pack_size))+Number(Boolean(p.description))+
  3*Number(Boolean(p.metadata_source));
/** Show one preferred row for exact same-variant/same-price copies.
 * Different prices, unit sizes, brands, or ambiguous identities remain distinct.
 * Sales, inventory, and original database records are not modified here.
 */
export function bestCatalogDisplay(items=[]){
 const matches=new Map(),standalone=[];
 for(const p of Array.isArray(items)?items:[]){
  if(!p||p.active===false||p.merged_into)continue;
  const key=displayKey(p);
  if(!key){standalone.push(p);continue}
  if(!matches.has(key))matches.set(key,[]);
  matches.get(key).push(p);
 }
 for(const group of matches.values()){
  if(group.length===1){standalone.push(group[0]);continue}
  group.sort((a,b)=>displayQuality(b)-displayQuality(a)||
    String(a.created_at||'').localeCompare(String(b.created_at||''))||
    String(a.id||'').localeCompare(String(b.id||'')));
  const retained=group[0];
  const aliases=[...new Set(group.flatMap(row=>[row.name,...(row.aliases||[])]))].filter(Boolean);
  const skus=[...new Set(group.flatMap(row=>[row.sku,...(row.merged_skus||[])]))].filter(Boolean);
  standalone.push({...retained,aliases,merged_skus:skus});
 }
 return standalone;
}
export function groupCatalog(items,search='',category='All'){
 const q=searchNormalize(search),words=q.split(' ').filter(Boolean);
 const candidates=bestCatalogDisplay(items).filter(x=>category==='All'||categoryOf(x)===category);
 const original=candidates.filter(x=>!words.length||catalogSearchScore(x,search)>0),expanded=contextualQuery(search);
 const list=(original.length||!words.length||expanded===search?original:candidates.filter(x=>catalogSearchScore(x,expanded)>0)).sort((a,b)=>categoryOf(a).localeCompare(categoryOf(b))||String(a.name).localeCompare(String(b.name),undefined,{numeric:true}));
 const groups=new Map(CATEGORY_ORDER.map(x=>[x,[]]));for(const p of list)groups.get(categoryOf(p)).push(p);
 return [...groups.keys()].sort((a,b)=>a.localeCompare(b,undefined,{sensitivity:'base'})).filter(key=>groups.get(key).length).map(key=>({category:key,products:groups.get(key)}));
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

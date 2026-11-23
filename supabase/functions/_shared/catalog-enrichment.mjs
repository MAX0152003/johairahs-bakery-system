import { suggestCategory } from '../../../catalog-tools.js';
import { inferredCatalogPatch } from '../../../catalog-smart-v61.mjs';
import { barcodeEquivalent, canonicalPack, stripProductPack, validGtin } from '../../../product-tools.js';
import { barcodeForms } from './barcode-references.mjs';
import { verifiedIdentityFor } from '../../../verified-catalog-identity-v74.mjs';
import { inspectCatalogImage, isBetterCatalogPhoto, safeCatalogImage, isDeprecatedCatalogImage } from './catalog-photo-quality.mjs';

const sources = [
  ['Open Food Facts', 'openfoodfacts.org'],
  ['Open Products Facts', 'openproductsfacts.org'],
];
const fields = 'code,product_name,product_name_en,generic_name,brands,quantity,categories,last_modified_t';
const headers = { Accept: 'application/json', 'User-Agent': 'JohairahsBakeryEnrichment/2.0' };
const catalogReferenceApis=['https://johairahs-bakery-ai-preview.onrender.com/api/public-image','https://johairahs-bakery-system.vercel.app/api/public-image'];
const clean = (value, limit = 180) => String(value ?? '').replace(/[\x00-\x1f\x7f]/g, '').trim().slice(0, limit);
const norm = value => clean(value, 400).normalize('NFKD').toLowerCase()
  .replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const label = value => norm(stripProductPack(value));
const brandOf = ref => clean(ref?.brands, 100).split(',')[0].trim();
const valid = code => validGtin(code) && !/^0+$/.test(code);
const same = (a, b) => valid(a) && valid(b) && barcodeEquivalent(a, b);

const examples = {
  'Drinks': 'soda fruit juice and ready to drink beverages',
  'Powdered Juice & Tea': 'instant powdered fruit juice Tang Nestea powdered iced tea sachet drink mix',
  'Energy & Sports Drinks': 'energy drinks and rehydration sports drinks Cobra Sting Gatorade Pocari Sweat',
  'Bottled Water': 'purified mineral and spring bottled drinking water',
  'Chocolate & Malt Drinks': 'malt chocolate drink powder Milo Ovaltine cocoa drink mix',
  'Coffee': 'ground coffee beans espresso instant coffee latte and coffee creamer sachets',
  'Canned Goods': 'canned tuna sardines corned beef luncheon meat and preserved foods in tins',
  'Noodles': 'instant ramen pancit canton dried noodles soup cups',
  'Ingredients': 'baking flour starch cocoa sugar cooking oil baking powder and yeast',
  'Seasonings': 'soy sauce salt condiments vinegar bouillon and recipe seasoning',
  'Snacks': 'potato chips crisps corn chips crunchy snacks and peanuts',
  'Biscuits & Cookies': 'sandwich biscuits wafer biscuits cookies crackers oat cookies',
  'Candies & Chocolates': 'chocolate bars chocolate candy mints lollipops chewy sweets',
  'Bread & Bakery': 'fresh bread pandesal buns pastries and cakes',
  'Dairy & Chilled': 'refrigerated milk cream cheese yogurt butter and margarine',
  'Ice Cream': 'frozen ice cream ice cream cones sorbet ice pops frozen dairy dessert',
  'Frozen Foods': 'frozen ready meals frozen fries frozen mixed vegetables and packaged frozen food',
  'Rice & Grains': 'raw white rice oats dry beans grains and cereal',
  'Eggs & Fresh': 'fresh eggs vegetables fruit and produce',
  'Meat & Seafood': 'raw chicken pork beef fish and seafood',
  'Personal Care': 'toothpaste shampoo grooming soap hygiene and cosmetics',
  'Baby Care': 'diapers baby wipes infant toiletries and baby powder',
  'Household Essentials': 'batteries tissue foil paper towels mosquito repellents food wrap',
  'Cleaning Supplies': 'laundry detergent dishwashing cleaners and disinfectants',
};

export function createCatalogClassifier(embed) {
  if (!embed) return null;
  let anchors;
  return async labelText => {
    if (!labelText || norm(labelText).length < 8) return '';
    try {
      anchors ??= (async () => {
        const entries = [];
        for (const [category, context] of Object.entries(examples)) entries.push([category, await embed(context)]);
        return entries;
      })().catch(error => { anchors = undefined; throw error; });
      const query = await embed(labelText);
      const scores = (await anchors).map(([category, vector]) => ({
        category, similarity: vector.reduce((sum, number, i) => sum + number * (query[i] || 0), 0),
      })).sort((a, b) => b.similarity - a.similarity);
      const [first, second] = scores;
      return first?.similarity >= 0.72 && first.similarity - second.similarity >= 0.06 ? first.category : '';
    } catch { return ''; }
  };
}

function listedPack(size, name) {
  const packs = [canonicalPack(size), canonicalPack(name)].filter(Boolean);
  return packs.find(pack => /^\d+x/.test(pack)) || packs[0] || '';
}

function compatibleBrand(a, b) {
  return !a || !b || norm(a) === norm(b);
}

function typoEquivalent(a,b){
 const x=label(a).replace(/\s+/g,''),y=label(b).replace(/\s+/g,'');
 if(x===y)return true;
 if(Math.min(x.length,y.length)<15||Math.abs(x.length-y.length)>3)return false;
 let previous=Array.from({length:y.length+1},(_,i)=>i);
 for(let i=1;i<=x.length;i++){
  const current=[i];
  for(let j=1;j<=y.length;j++)
   current[j]=Math.min(previous[j]+1,current[j-1]+1,previous[j-1]+(x[i-1]===y[j-1]?0:1));
  previous=current;
 }
 return previous[y.length]<=3&&previous[y.length]/Math.max(x.length,y.length)<=.18;
}
function compatibleName(a, b) {
  const first = label(a), second = label(b);
  if (!first || !second) return false;
  if (first === second) return true;
  const words = first.split(' ').filter(word => word.length > 1);
  return words.length >= 2 && words.every(word => second.split(' ').includes(word));
}

export function isVerifiedCatalogReference(product, ref, hint = '') {
  const code = clean(ref.code, 20), stored = clean(product.barcode, 20);
  if (!valid(code) || (stored && !same(stored, code)) || (hint && !same(hint, code))) return false;
  const size = listedPack(product.pack_size, product.name), found = listedPack(ref.quantity, ref.product_name);
  if (size && found && size !== found) return false;
  if (!compatibleBrand(product.brand, brandOf(ref))) return false;
  const exactCode = same(stored, code);
  if (exactCode) return compatibleName(product.name, ref.product_name) ||
    compatibleName(product.name, ref.product_name_en) || compatibleName(product.name, ref.generic_name) ||
    typoEquivalent(product.name,ref.product_name) || typoEquivalent(product.name,ref.product_name_en) ||
    /^(unknown|unidentified|product|item)( \d+)?$/.test(label(product.name));
  const named = label(product.name).replace(/\s/g, '');
  return Boolean(size && size === found && named.length >= 6 &&
    [ref.product_name, ref.product_name_en].some(name => label(name).replace(/\s/g, '') === named));
}

async function findSource([source, domain], code, query, fetcher) {
  const request = async path => {
    const reply = await fetcher('https://world.' + domain + path, { headers, signal: AbortSignal.timeout(2600) });
    if (reply.status === 404) return {};
    if (!reply.ok) throw Error('Source unavailable');
    return reply.json();
  };
  if (code) {
    const forms = barcodeForms(code);
    for (const form of forms) {
      const value = await request('/api/v2/product/' + form + '.json?fields=' + fields);
      if (value.product && same(code, value.product.code)) return [{ ...value.product, source, domain }];
    }
    return [];
  }
  const parameters = new URLSearchParams({
    search_terms: query, search_simple: '1', action: 'process', json: '1', page_size: '20', fields,
  });
  const value = await request('/cgi/search.pl?' + parameters);
  return (Array.isArray(value.products) ? value.products : []).slice(0, 20).map(row => ({ ...row, source, domain }));
}

function verifiedSourcePage(value) {
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.port || url.username || url.password) return '';
    if (/^world\.open(?:food|products|beauty|petfood)facts\.org$/.test(url.hostname) && /^\/product\/\d{8,14}(\/|$)/.test(url.pathname)) return url.href;
    if (url.hostname === 'www.daily.com.ph' && /^\/categories\/p\/\d+-[a-z0-9-]+\.html$/i.test(url.pathname)) return url.href;
    if (url.hostname === 'store.iloilosupermart.com' && /^\/product\/[a-z0-9-]+\/?$/i.test(url.pathname)) return url.href;
    if (url.hostname === 'www.citimartdelivery.com.ph' && /^\/products\/\d{4,12}\/?$/.test(url.pathname) && !url.search) return url.href;
    if (url.hostname === 'staluciagrocers.com' && /^\/products\/[a-z0-9-]{5,170}\/?$/i.test(url.pathname) && !url.search) return url.href;
    if (url.hostname === 'www.lazada.com.ph' && /^\/products\/(?:pdp-i\d+|[a-z0-9-]+-i\d+(?:-s\d+)?)\.html$/i.test(url.pathname) && !url.search) return url.href;
    if (url.hostname === 'www.emmaflordrug.com' && /^\/product-page\/[a-z0-9-]+\/?$/i.test(url.pathname)) return url.href;
    if (url.hostname === 'www.merrymartwholesale.com' && /^\/products\/[a-z0-9-]+\/?$/i.test(url.pathname)) return url.href;
    if (url.hostname === 'www.selectaphilippines.com' && /^\/p\/[a-z0-9-]+\.html\/0?\d{12,14}$/i.test(url.pathname)) return url.href;
    if (url.hostname === 'www.milo.com.ph' && url.pathname==='/powder-sachet-24g') return url.href;
  } catch { /* The response must contain a supported product page. */ }
  return '';
}

async function retailerPhoto(product, fetcher) {
  const size = listedPack(product.pack_size, product.name);
  if (!size || label(product.name).split(' ').length < 2) return null;
  const code = valid(product.barcode) ? product.barcode : '';
  const params = new URLSearchParams({ name: product.name, brand: product.brand || '',
    pack: product.pack_size || '', barcode: code, fields: 'image', fast: '1' });
  for (const api of catalogReferenceApis) {
    try {
      const reply=await fetcher(api+'?'+params,{headers,signal:AbortSignal.timeout(12500)});
      if(!reply.ok)continue;
      const ref=await reply.json(),url=safeCatalogImage(ref.image_url);
      const sourceUrl=verifiedSourcePage(ref.image_source_url);
      if(!url||!sourceUrl||!['barcode','name_and_pack_size'].includes(ref.image_match_basis))continue;
      return {url,sourceUrl,sourceName:clean(ref.image_source,80)||'Public product directory',
        listedName:clean(ref.reference_name,160),listedBrand:clean(ref.reference_brand,80),
        listedPack:clean(ref.reference_pack,50),matchBasis:ref.image_match_basis};
    }catch{ /* Trusted fallback remains available. */ }
  }
  return null;
}


// Authoritative retail/manufacturer metadata must be recoverable even when
// nobody supplies an image. An image lookup may time out without blocking
// Owner-approved catalog names, brands, variants, or category corrections.
const metadataSources=new Set([
 'Nestlé MILO','Selecta Philippines','Iloilo Supermart',
 'Emmaflor Drugstore','MerryMart Wholesale','Citimart Delivery','Sta. Lucia Grocers'
]);
const metadataSearchAPI='https://johairahs-bakery-ai-preview.onrender.com/api/public-search';
const variantWords=value=>label(value).split(' ').filter(word=>
 word.length>=3&&!['the','and','for','with','product','original','regular','pack','pieces','piece',
 'sachet','powder','powdered','drink','classic'].includes(word));

export function matchVerifiedCatalogMetadata(product,row){
 if(!metadataSources.has(row?.source))return null;
 const sourceUrl=verifiedSourcePage(row.source_url||row.image_source_url);
 if(!sourceUrl||!clean(row.product_name,170))return null;
 const before=listedPack(product.pack_size,product.name);
 const after=listedPack(row.quantity,row.product_name);
 if(before&&after&&before!==after)return null;
 // Reject wholesale case names as a retail item: the 72-bottle case has a
 // different SKU and a different meaning from a single 100mL bottle.
 if(/\b(?:case includes|72 pcs|case of|box of|wholesale case)\b/i.test(row.product_name))return null;
 const currentCode=clean(product.barcode,20),otherCode=clean(row.code,20);
 if(valid(currentCode)&&valid(otherCode)&&!same(currentCode,otherCode))return null;
 const exact=valid(currentCode)&&valid(otherCode)&&same(currentCode,otherCode);
 const currentWords=variantWords(product.name),offeredWords=variantWords(row.product_name);
 const shared=currentWords.filter(word=>offeredWords.includes(word)).length;
 const enoughName=currentWords.length>0&&shared>=Math.min(2,currentWords.length)&&
   shared/currentWords.length>=.76;
 if(!enoughName&&!/^(unknown|unidentified|product|item)\s*\d*$/i.test(clean(product.name)))return null;
 // Without an exact barcode, a single common brand token is not enough to
 // identify a flavor or variant. Require two meaningful words or the same name.
 if(!exact&&(!before||!after||before!==after||!enoughName||
   (currentWords.length<2&&label(product.name)!==label(row.product_name))))return null;
 if(product.brand&&row.brands){
  const stored=norm(product.brand),proposed=norm(row.brands);
  if(!exact&&!compatibleBrand(stored,proposed)&&!proposed.includes(stored)&&!stored.includes(proposed))
   return null;
 }
 return {name:clean(row.product_name,180),brand:clean(row.brands,100),
  pack:clean(row.quantity,50),description:clean(row.description||row.generic_name,400),
  category:clean(row.categories,100),source:row.source,sourceUrl,
  match_basis:exact?'barcode':'name_and_pack_size'};
}
async function verifiedCatalogMetadata(product,fetcher){
 const name=clean(product.name,95),size=listedPack(product.pack_size,product.name);
 if(name.length<4&&!valid(product.barcode))return null;
 const query=([name,product.pack_size].filter(Boolean).join(' ')||product.barcode).slice(0,90);
 if(query.length<3)return null;
 try{
  const response=await fetcher(metadataSearchAPI+'?q='+encodeURIComponent(query),{
   headers:{Accept:'application/json'},signal:AbortSignal.timeout(11500)
  });
  if(!response.ok)return null;
  const data=await response.json();
  const candidates=(Array.isArray(data.products)?data.products:[]).slice(0,36)
   .map(row=>matchVerifiedCatalogMetadata(product,row)).filter(Boolean);
  // If two different verified pages disagree about flavor/package/title,
  // leave the approved catalog name untouched instead of guessing.
  if(!candidates.length)return null;
  candidates.sort((a,b)=>Number(b.match_basis==='barcode')-Number(a.match_basis==='barcode')||
   Number(b.source==='Nestlé MILO'||b.source==='Selecta Philippines')-
   Number(a.source==='Nestlé MILO'||a.source==='Selecta Philippines')||
   b.name.length-a.name.length);
  const best=candidates[0];
  if(candidates.some(other=>other.match_basis===best.match_basis&&
     other.source!==best.source&&
     label(other.name)!==label(best.name)&&
     !compatibleName(best.name,other.name)&&!compatibleName(other.name,best.name)))
    return null;
  return best;
 }catch{return null}
}

// Open Food/Products/Beauty Facts data is metadata-only. Only exact
// retailer page matches can supply an automatically selected product image.
async function betterCatalogPhoto(product, listing, { fetcher, allowRetail }) {
 if(!allowRetail)return null;
 const oldUrl=clean(product.image_url,700);
 const currentRetailUrl=safeCatalogImage(oldUrl);
 const retired=isDeprecatedCatalogImage(oldUrl)||
  /^https:\/\/(?:encrypted-tbn\d+\.gstatic\.com|www\.google\.com\/aclk)/i.test(oldUrl);
 // Do not replace a photo with unknown or manually chosen provenance.
 if(oldUrl&&!currentRetailUrl&&!retired)return null;
 if(oldUrl&&currentRetailUrl&&!/^https:\/\/(?:store\.iloilosupermart\.com|www\.citimartdelivery\.com\.ph|www\.emmaflordrug\.com|www\.merrymartwholesale\.com|staluciagrocers\.com|www\.lazada\.com\.ph)\//i.test(product.image_source_url||''))return null;
 if(!listing||listing.url===oldUrl||!safeCatalogImage(listing.url))return null;
 const candidate=await inspectCatalogImage(listing.url,fetcher);
 const previous=currentRetailUrl?await inspectCatalogImage(currentRetailUrl,fetcher):{unavailable:true};
 return isBetterCatalogPhoto(candidate,previous)?listing:null;
}

export async function enrichCatalogProduct(db, product, {
  hint = '', actorId = null, classify = null, fetcher = fetch, background = false, references = [],
} = {}) {
  const p = product;
  const oldCode = clean(p.barcode, 20);
  const seedCode = valid(oldCode) ? oldCode : hint;
  if (hint && oldCode && !same(hint, oldCode)) return { updated: false, reason: 'Barcode mismatch' };
  if (!background && p.metadata_enriched_at && Date.now() - Date.parse(p.metadata_enriched_at) < 12 * 60 * 1000) {
    return { updated: false, reason: 'Recently updated' };
  }
  // Run retailer photo search concurrently with public metadata validation.
  const retailPhotoJob=retailerPhoto(p,fetcher).catch(()=>null);

  const hasPack = Boolean(listedPack(p.pack_size, p.name));
  const productQuery = [label(p.name), p.pack_size].filter(Boolean).join(' ').slice(0, 100);
  const batch = seedCode || hasPack ? await Promise.allSettled(sources.map(source => findSource(source, seedCode, productQuery, fetcher))) : [];
  const matches = batch.flatMap(part => part.status === 'fulfilled' ? part.value : [])
    .filter(ref => isVerifiedCatalogReference(p, ref, hint))
    .sort((a, b) => Number(Boolean(b.image_front_url)) - Number(Boolean(a.image_front_url)) ||
      Number(Boolean(brandOf(b))) - Number(Boolean(brandOf(a))));
  const distinct = new Set(matches.map(ref => barcodeForms(String(ref.code)).at(-1)));
  if (!seedCode && distinct.size > 1) matches.length = 0;
  const ref = matches[0];
  const sourceUrl = ref ? 'https://world.' + ref.domain + '/product/' + ref.code : '';
  const next = {}, changes = {};
  const set = (key, value) => {
    if (value === null || value === undefined || String(value).trim() === '' || String(p[key] ?? '') === String(value)) return;
    next[key] = value;
    changes[key] = { from: p[key] ?? null, to: value };
  };

  const local = inferredCatalogPatch(p, references);
  // Only recognisable name prefixes from the Owner's brand list and explicit
  // printed pack quantities can be filled without a verified barcode record.
  if (local.patch.brand) set('brand', local.patch.brand);
  if (local.patch.pack_size) set('pack_size', local.patch.pack_size);

  // Priority 1: fix catalog identity, not its picture. Sources are still
  // checked when product photos are unavailable or not presentable.
  // Verified product identity is checked even when an Owner-provided brand
  // looks complete. An unlinked photo or missing evidence is still incomplete.
  const needsInfo = !clean(p.brand)||!clean(p.pack_size)||!clean(p.description)||
    !clean(p.metadata_source)||!clean(p.metadata_source_url)||
    !clean(p.image_source_url)||/\s{2,}|\(r\)|^([a-z][^A-Z]*)$/.test(clean(p.name));
  const verifiedMetadata = background&&needsInfo
    ? await verifiedCatalogMetadata(p,fetcher):null;
  if(verifiedMetadata){
   const base=clean(p.name),candidate=verifiedMetadata.name;
   const sameLabel=label(base)===label(candidate);
   const detailedName=candidate.length>base.length+3;
   const cleanupCase=sameLabel&&candidate!==base&&candidate!==candidate.toLowerCase();
   if((detailedName||cleanupCase)&&candidate!==base){
    set('name',candidate);
    set('aliases',[...new Set([...(Array.isArray(p.aliases)?p.aliases:[]),base])].filter(Boolean).slice(0,20));
   }
   if(verifiedMetadata.brand&&(!clean(p.brand)||(verifiedMetadata.match_basis==='barcode'&&norm(p.brand)!==norm(verifiedMetadata.brand)))) set('brand',verifiedMetadata.brand);
   if(!clean(p.pack_size)&&verifiedMetadata.pack)set('pack_size',verifiedMetadata.pack);
   if(!clean(p.description)&&verifiedMetadata.description.length>=12)
    set('description',verifiedMetadata.description);
   // A verified, product-specific URL is useful independently of whether
   // the existing Owner-entered name was already correct.
   if(!clean(p.metadata_source_url)||Object.keys(changes).length){
    set('metadata_source',verifiedMetadata.source);
    set('metadata_source_url',verifiedMetadata.sourceUrl);
   }
  }

  if (ref) {
    const stamp = Number(ref.last_modified_t);
    const timestamp = stamp > 0 && stamp < 4102444800 ? new Date(stamp * 1000).toISOString() : null;
    const newer = timestamp && (!p.metadata_source_updated_at || Date.parse(timestamp) > Date.parse(p.metadata_source_updated_at));
    const sourceOwned = ref.source === p.metadata_source;
    if (!oldCode) {
      const { data: existing, error } = await db.from('products').select('id').eq('barcode', String(ref.code)).maybeSingle();
      if (!error && !existing) set('barcode', String(ref.code));
    }
    if ((!clean(p.brand) || sourceOwned && newer) && !local.patch.brand)
      set('brand', brandOf(ref));
    if (!clean(p.pack_size)) set('pack_size', clean(ref.quantity, 50));
    const sourceName = clean(ref.product_name_en || ref.product_name);
    const previousName = clean(p.name);
    const safeRename = label(sourceName) === label(previousName) ||
      (sourceOwned && newer && compatibleName(previousName, sourceName)) ||
      /^(unknown|unidentified|product|item)( \d+)?$/.test(label(previousName));
    const noisy = /\s{2,}|\(r\)|\bflavour\b.*\bflavour\b/i.test(previousName) ||
      (previousName===previousName.toLowerCase() && /[a-z]/.test(previousName));
    // Only a verified same-barcode, same-variant official reference may
    // supply a canonical product name; preserve previous names as aliases.
    const exactBarcode=oldCode&&same(oldCode,ref.code);
    const oldWords=new Set(label(previousName).split(' ').filter(x=>x.length>=4));
    const newWords=label(sourceName).split(' ').filter(x=>x.length>=4);
    const overlap=newWords.filter(x=>oldWords.has(x)).length/Math.max(newWords.length,oldWords.size,1);
    const variantSafe=exactBarcode&&overlap>=.48;
    if (sourceName && (safeRename||variantSafe) && sourceName !== previousName &&
       (sourceName.length>previousName.length || noisy || variantSafe ||
        /^(unknown|unidentified|product|item)( \d+)?$/.test(label(previousName)))) {
      set('name',sourceName);
      set('aliases',[...new Set([...(Array.isArray(p.aliases)?p.aliases:[]),previousName])]
        .filter(Boolean).slice(0,20));
    }
    if (!clean(p.description) || sourceOwned && newer && clean(ref.generic_name).length > clean(p.description).length) {
      set('description', clean(ref.generic_name, 400));
    }
    if (Object.keys(changes).length || !clean(p.metadata_source_url)) {
      set('metadata_source',ref.source);
      set('metadata_source_url',sourceUrl);
      if(timestamp) next.metadata_source_updated_at=timestamp;
    }
  }

  // An Owner-uploaded photo always wins over an external retailer listing.
  const { data: ownerPhotos, error: ownerPhotosError } = await db.from('product_photos')
    .select('id').eq('product_id',p.id).limit(1);
  const mayUpdatePhoto = !ownerPhotosError && !ownerPhotos?.length;
  // Priority 2: photo recovery. Never allow a slow or unavailable image
  // source to hold verified names/brands/descriptions hostage.
  const verifiedRetailListing = await retailPhotoJob;
  const photo = mayUpdatePhoto
    ? await betterCatalogPhoto(p, verifiedRetailListing, { fetcher, allowRetail: true })
    : null;
  if (photo) {
    set('image_url', photo.url);
    set('image_source_url', photo.sourceUrl);
  }
  // Manufacturer-specific photographs recovered by a validated GTIN.
  // Never overwrite the Owner's own photo, manually sourced content, or a
  // different product variant; check real image bytes and dimensions.
  const manufacturerPhoto = mayUpdatePhoto ? verifiedIdentityFor(p) : null;
  if(manufacturerPhoto?.image_url && safeCatalogImage(manufacturerPhoto.image_url) &&
     (!clean(p.image_url)||isDeprecatedCatalogImage(p.image_url)||
       /^https:\/\/(?:encrypted-tbn\d+\.gstatic\.com|www\.google\.com\/aclk)/i.test(p.image_url))){
    const dimensions=await inspectCatalogImage(manufacturerPhoto.image_url,fetcher);
    if(dimensions?.width>=140&&dimensions?.height>=140&&
       Math.max(dimensions.width,dimensions.height)>=320){
      set('image_url',manufacturerPhoto.image_url);
      set('image_source_url',manufacturerPhoto.source_url);
    }
  }

  // More complete retailer product names may replace abbreviated names only
  // when a verified listing has the same package, brand and all meaningful
  // original identity tokens. Preserve the old spelling as a search alias.
  if(verifiedRetailListing?.listedName){
   const listedName=verifiedRetailListing.listedName;
   const existingPack=listedPack(p.pack_size,p.name);
   const webPack=listedPack(verifiedRetailListing.listedPack,listedName);
   const beforeName=label(p.name),afterName=label(listedName);
   const wanted=beforeName.split(' ').filter(x=>x.length>=3);
   const offered=afterName.split(' ');
   const shared=wanted.filter(x=>offered.includes(x)).length;
   const strictOverlap=wanted.length>=2&&shared/wanted.length>=.86;
   const samePack=Boolean(existingPack&&webPack&&existingPack===webPack);
   const sameBrand=compatibleBrand(p.brand,verifiedRetailListing.listedBrand)||
     (p.brand&&afterName.includes(label(p.brand)));
   const richer=listedName.length>clean(p.name).length+5&&!afterName.includes('case includes');
   const reliableStore=['Nestlé MILO','Selecta Philippines','Iloilo Supermart','Citimart Delivery','Emmaflor Drugstore','MerryMart Wholesale','Sta. Lucia Grocers']
     .includes(verifiedRetailListing.sourceName);
   // The exact validated barcode can correct a stale variant adjective while
   // preserving the old name as a search alias. Never use this shortcut on
   // name-only matches, mismatched pack sizes, or different flavors.
   const sameGTIN=verifiedRetailListing.matchBasis==='barcode';
   const sourceBackedRename=sameGTIN&&shared>=2&&beforeName!==afterName;
   if(reliableStore&&samePack&&sameBrand&&((strictOverlap&&richer)||sourceBackedRename)){
    set('name',listedName);
    set('aliases',[...new Set([...(Array.isArray(p.aliases)?p.aliases:[]),p.name])]
      .filter(Boolean).slice(0,20));
    set('metadata_source','Verified retailer catalog');
    set('metadata_source_url',verifiedRetailListing.sourceUrl);
   }
   if(!clean(p.brand)&&verifiedRetailListing.listedBrand&&samePack&&strictOverlap)
    set('brand',verifiedRetailListing.listedBrand);
  }
  if (!p.category_manual) {
    const local = suggestCategory({ ...p, ...next });
    const evidence = ref && suggestCategory({ name: ref.product_name_en || ref.product_name, brand: brandOf(ref) });
    const category = ['keyword','pack-and-label'].includes(local.confidence) ? local.category : evidence?.confidence === 'keyword' ? evidence.category :
      local.confidence === 'existing' ? local.category :
      await classify?.(clean([p.name, p.brand, next.description || p.description, ref?.categories].filter(Boolean).join(' '), 340));
    set('category', category);
  }

  // Source-backed identity memory: exact validated GTIN and compatible pack
  // take precedence over stale Owner-entered labels and weaker search output.
  // Preserve the old label for search, never modify costs, prices or stock.
  const learned = verifiedIdentityFor(p);
  if(learned){
    for(const key of ['name','brand']){
      if(clean(p[key])!==learned[key])set(key,learned[key]);
      else if(Object.hasOwn(next,key)&&next[key]!==p[key]){
        delete next[key];delete changes[key];
      }
    }
    if(!clean(p.pack_size))set('pack_size',learned.pack_size);
    if(!clean(p.description))set('description',learned.description);
    if(!p.category_manual){
      if(p.category!==learned.category)set('category',learned.category);
      else if(Object.hasOwn(next,'category')&&next.category!==p.category){
        delete next.category;delete changes.category;
      }
    }
    if(clean(p.name)!==learned.name){
      const aliases=[...new Set([...(Array.isArray(p.aliases)?p.aliases:[]),p.name])]
        .filter(Boolean).slice(0,20);
      set('aliases',aliases);
    }
    const identityCorrection=['name','brand','pack_size','category','description']
      .some(key=>Object.hasOwn(changes,key));
    if(identityCorrection||!clean(p.metadata_source_url)){
      set('metadata_source','Verified GTIN reference library');
      set('metadata_source_url',learned.source_url);
    }
  }

  if (!Object.keys(changes).length) {
    return { updated: false, retry: batch.length > 0 && batch.every(result => result.status === 'rejected'),
      reason: 'No better verified catalog details found' };
  }

  // A concurrent Owner edit wins. The patch never includes a selling price or inventory field.
  next.metadata_enriched_at = new Date().toISOString();
  let update = db.from('products').update(next).eq('id', p.id).eq('active', true);
  update = p.updated_at ? update.eq('updated_at', p.updated_at) : update.is('updated_at', null);
  const { data: saved, error } = await update
    .select('id,name,brand,barcode,pack_size,aliases,category,category_manual,description,image_url,image_source_url,selling_price,metadata_source')
    .maybeSingle();
  if (error || !saved) return { updated: false, retry: true, reason: 'Product changed during enrichment' };
  const source = learned && (changes.name||changes.brand||changes.category||changes.metadata_source_url||changes.image_url) ? 'Verified GTIN reference library' :
    photo?.sourceName || ref?.source || verifiedMetadata?.source ||
    (local.evidence.length?'Curated brand + label analyzer':'Catalog categorization');
  const audit = await db.from('catalog_enrichment_events').insert({
    product_id: p.id, actor_id: actorId, source_name: source,
    source_url: (learned&&(changes.name||changes.brand||changes.category||changes.metadata_source_url||changes.image_url)?learned.source_url:null) || photo?.sourceUrl || verifiedMetadata?.sourceUrl || sourceUrl || '', source_barcode: learned?.code || ref?.code || null, changes,
  });
  if(Object.hasOwn(next,'image_url') && (photo||manufacturerPhoto?.image_url===next.image_url)){
    const history=await db.from('catalog_photo_changes_v65').insert({
      product_id:p.id,old_image_url:p.image_url||null,old_source_url:p.image_source_url||null,
      new_image_url:next.image_url,new_source_url:next.image_source_url||null,changed_by:actorId||null,action:'apply',origin:actorId?'signed-in-user':'background'
    });
    if(history.error)console.error('catalog_photo_history',history.error.code);
  }
  if (audit.error) console.error('catalog_enrichment_audit', audit.error.code);
  return { updated: true, product: saved, fields: Object.keys(changes), source };
}

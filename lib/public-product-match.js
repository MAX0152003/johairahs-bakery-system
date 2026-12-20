'use strict';

const clean = (value, max = 180) => String(value ?? '').replace(/[\x00-\x1f\x7f]/g, '').trim().slice(0, max);
const normalize = value => clean(value, 500).toLowerCase().normalize('NFKD')
  .replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const codePattern = /^(?:\d{8}|\d{12,14})$/;
const sizePattern = /\b(?:(\d+)\s*[x×]\s*)?(\d+(?:[.,/]\d+)?)\s*(kg|g|grams?|mg|ml|l|liters?|litres?|oz|lbs?|pcs?|pieces?|sachets?)\b(?:\s*[x×]\s*(\d+)\b|\s+(\d+)\s*['’]?s\b)?/i;

function validBarcode599(value){const s=String(value||'');if(!codePattern.test(s)||/^0+$/.test(s))return false;let sum=0,weight=3;for(let i=s.length-2;i>=0;i--){sum+=Number(s[i])*weight;weight=4-weight;}return (10-sum%10)%10===Number(s.at(-1));}
function sameBarcode(a, b) {
  const x = clean(a, 20), y = clean(b, 20);
  return validBarcode599(x) && validBarcode599(y) && (x === y ||
    (x.length !== 8 && y.length !== 8 && x.padStart(14, '0') === y.padStart(14, '0')));
}

function firstSize(value) {
  const match=String(value || '').match(sizePattern);
  return match?.[5]?`${match[5]} x ${match[2]} ${match[3]}`:clean(match?.[0],48);
}

function packKey(value) {
  const m = String(value || '').match(sizePattern);
  if (!m) return '';
  const [amount, denominator = '1'] = m[2].replace(',', '.').split('/');
  let qty = Number(amount) / Number(denominator), unit = m[3].toLowerCase();
  if (!Number.isFinite(qty) || qty <= 0) return '';
  if (unit === 'kg') { qty *= 1000; unit = 'g'; }
  if (unit === 'l' || unit.startsWith('lit')) { qty *= 1000; unit = 'ml'; }
  if (unit.startsWith('gram')) unit = 'g';
  if (unit === 'lbs') unit = 'lb';
  if (unit.startsWith('pc') || unit.startsWith('piece')) unit = 'pcs';
  if (unit === 'sachet') unit = 'sachets';
  const count = Number(m[1] || m[4] || m[5] || 1);
  qty = Number(qty.toPrecision(12));
  return count > 1 ? `${count}x${qty}${unit}` : `${qty}${unit}`;
}

const productSize = product => {
  const combined = [product.quantity, product.product_name, product.product_pack].map(firstSize).filter(Boolean);
  return combined.find(size => /^\d+\s*[x×]/i.test(size) || /[x×]\s*\d+$/i.test(size)) || combined[0] || '';
};
const stripSize = value => clean(value, 500).replace(sizePattern, ' ').replace(/\s+/g, ' ').trim();
const nameKey = value => normalize(stripSize(value))
  .replace(/\bcoke\b/g, 'coca cola').replace(/\bicecream\b/g, 'ice cream')
  .replace(/\beggs\b/g, 'egg').replace(/\bcrackers\b/g, 'cracker')
  .replace(/\bbiscuits\b/g, 'biscuit').replace(/\bnoodles\b/g, 'noodle');

function names(product) {
  const title = nameKey(product.product_name);
  const keys = new Set([title]);
  for (const rawBrand of String(product.brands || '').split(',')) {
    const brand = nameKey(rawBrand);
    if (brand && !(` ${title} `).includes(` ${brand} `)) keys.add(`${brand} ${title}`);
  }
  return keys;
}

function matchIdentity(a, b) {
  const leftSize = packKey(productSize(a)), rightSize = packKey(productSize(b));
  if (leftSize && rightSize && leftSize !== rightSize) return '';
  if (a.code && b.code) return sameBarcode(a.code, b.code) ? 'barcode' : '';
  if (!leftSize || leftSize !== rightSize) return '';
  const aBrands = normalize(a.brands).split(' ').filter(Boolean);
  const bBrands = normalize(b.brands).split(' ').filter(Boolean);
  if (aBrands.length && bBrands.length && !aBrands.some(x => bBrands.includes(x))) return '';
  const bNames = names(b);
  return [...names(a)].some(name => name.length >= 4 && bNames.has(name)) ? 'name_and_pack_size' : '';
}

function oneEditApart(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (a.length === b.length) {
    return a.slice(i + 1) === b.slice(i + 1) ||
      (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
  }
  return a.length > b.length ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
}

function score(name, query) {
  const title = nameKey(name), wanted = nameKey(query);
  if (!title || !wanted) return 0;
  const size = packKey(query), listed = packKey(name);
  if (size && listed && size !== listed) return 0;
  const words = [...new Set(wanted.split(' ').filter(word => word.length >= 2))];
  const productWords = title.split(' ');
  let total = 0;
  for (const word of words) {
    if (productWords.includes(word)) total += 35;
    else if (/^[a-z]{4,}$/.test(word) && productWords.some(candidate => candidate.startsWith(word))) total += 19;
    else if (/^[a-z]{5,}$/.test(word) && productWords.some(candidate => /^[a-z]{4,}$/.test(candidate) &&
      (oneEditApart(word, candidate) || (word.endsWith('s') && oneEditApart(word.slice(0, -1), candidate))))) total += 5;
    else return 0;
  }
  if (!words.length) return 0;
  return total + (title === wanted ? 130 : title.startsWith(wanted) ? 75 : 0) + (size && size === listed ? 75 : 0);
}

function httpsUrl(value) {
  try {
    const raw = String(value || '');
    const url = new URL(raw);
    return raw.length <= 700 && url.protocol === 'https:' && !url.username && !url.password && !url.port ? url.href : '';
  } catch { return ''; }
}

// Automated discovery still only trusts photo addresses originating from
// audited retailer/manufacturer sources. Manual owner-supplied images are
// accepted from any public HTTPS host through the separate photo resolver.
const imageHosts = new Set([
 'store.iloilosupermart.com','static.wixstatic.com',
 'ddmmw-assets.s3.ap-southeast-1.amazonaws.com','assets.unileversolutions.com','www.milo.com.ph',
 'cdn.store-assets.com','media.staluciagrocers.com','ph-live-01.slatic.net',
 // Public Food Facts photos were previously discarded by the allowlist.
 'images.openfoodfacts.org','images.openbeautyfacts.org',
 'images.openpetfoodfacts.org','images.openproductsfacts.org',
 // Read-only image references returned by UPCitemdb public barcode lookup.
 'm.media-amazon.com','images-na.ssl-images-amazon.com','cdn.shopify.com',
 'i5.walmartimages.com','i.ebayimg.com',
 // Exact first-party product image hosts for public PH retailer references.
 'www.watsons.com.ph','www.waltermartdelivery.com.ph',
 'www.mercurydrug.com','www.puregold.com.ph',
 'www.robinsonssupermarket.com.ph'
]);
function publicImageUrl(value) {
 const url = httpsUrl(value);
 if (!url) return '';
 const { hostname, pathname } = new URL(url);
 if (!imageHosts.has(hostname)) return '';
 if (hostname.startsWith('images.open') && hostname.endsWith('facts.org') && !pathname.startsWith('/images/products/')) return '';
 if (hostname === 'm.media-amazon.com' && !pathname.startsWith('/images/')) return '';
 if (hostname === 'images-na.ssl-images-amazon.com' && !pathname.startsWith('/images/')) return '';
 if (hostname === 'cdn.shopify.com' && !['/s/files/','/files/','/products/'].some(prefix => pathname.startsWith(prefix))) return '';
 if (hostname === 'store.iloilosupermart.com' && !pathname.startsWith('/wp-content/uploads/')) return '';
 if (hostname === 'static.wixstatic.com' && !pathname.startsWith('/media/')) return '';
 if (hostname === 'ddmmw-assets.s3.ap-southeast-1.amazonaws.com' && !pathname.startsWith('/products/')) return '';
 if (hostname === 'assets.unileversolutions.com' && !/^\/v1\/\d+\.(?:png|webp|jpg)$/i.test(pathname)) return '';
 if (hostname === 'www.milo.com.ph' && !pathname.startsWith('/sites/default/files/')) return '';
 if (hostname === 'cdn.store-assets.com' && !/^\/s\/377840\/i\/\d+\.(?:jpe?g|png|webp)$/i.test(pathname)) return '';
 if (hostname === 'media.staluciagrocers.com' && !/^\/products\/\d{8,14}-[A-Za-z0-9_-]+\.(?:jpe?g|png|webp)$/i.test(pathname)) return '';
 if (hostname === 'ph-live-01.slatic.net' && !/^\/p\/[a-f0-9]{32}\.(?:jpe?g|png|webp)$/i.test(pathname)) return '';
 return url;
}

module.exports = { clean, codePattern, firstSize, packKey, productSize, stripSize,
  sameBarcode, matchIdentity, score, httpsUrl, publicImageUrl };

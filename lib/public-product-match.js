'use strict';

const clean = (value, max = 180) => String(value ?? '').replace(/[\x00-\x1f\x7f]/g, '').trim().slice(0, max);
const normalize = value => clean(value, 500).toLowerCase().normalize('NFKD')
  .replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const codePattern = /^(?:\d{8}|\d{12,14})$/;
const sizePattern = /\b(?:(\d+)\s*[x×]\s*)?(\d+(?:[.,]\d+)?)\s*(kg|g|grams?|mg|ml|l|liters?|litres?|oz|pcs?|pieces?|sachets?)\b(?:\s*[x×]\s*(\d+)\b|\s+(\d+)\s*['’]?s\b)?/i;

function sameBarcode(a, b) {
  const x = clean(a, 20), y = clean(b, 20);
  return codePattern.test(x) && codePattern.test(y) && (x === y ||
    (x.length !== 8 && y.length !== 8 && x.padStart(14, '0') === y.padStart(14, '0')));
}

function firstSize(value) {
  const match=String(value || '').match(sizePattern);
  return match?.[5]?`${match[5]} x ${match[2]} ${match[3]}`:clean(match?.[0],48);
}

function packKey(value) {
  const m = String(value || '').match(sizePattern);
  if (!m) return '';
  let qty = Number(m[2].replace(',', '.')), unit = m[3].toLowerCase();
  if (unit === 'kg') { qty *= 1000; unit = 'g'; }
  if (unit === 'l' || unit.startsWith('lit')) { qty *= 1000; unit = 'ml'; }
  if (unit.startsWith('gram')) unit = 'g';
  if (unit.startsWith('pc') || unit.startsWith('piece')) unit = 'pcs';
  if (unit === 'sachet') unit = 'sachets';
  const count = Number(m[1] || m[4] || m[5] || 1);
  return count > 1 ? `${count}x${qty}${unit}` : `${qty}${unit}`;
}

const productSize = product => {
  const combined = [product.quantity, product.product_name, product.product_pack].map(firstSize).filter(Boolean);
  return combined.find(size => /^\d+\s*[x×]/i.test(size) || /[x×]\s*\d+$/i.test(size)) || combined[0] || '';
};
const stripSize = value => clean(value, 500).replace(sizePattern, ' ').replace(/\s+/g, ' ').trim();
const nameKey = value => normalize(stripSize(value)).replace(/\bcoke\b/g, 'coca cola');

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

function score(name, query) {
  const title = nameKey(name), wanted = nameKey(query);
  if (!title || !wanted) return 0;
  const size = packKey(query), listed = packKey(name);
  if (size && listed && size !== listed) return 0;
  const words = wanted.split(' ').filter(word => word.length >= 2);
  const productWords = title.split(' ');
  const matched = words.filter(word => productWords.some(candidate => candidate === word || (word.length >= 4 && candidate.startsWith(word)))).length;
  if (!words.length || matched < Math.ceil(words.length * .8)) return 0;
  return matched * 12 + (matched === words.length ? 80 : 0) + (title === wanted ? 100 : 0) +
    (title.startsWith(wanted) ? 60 : 0) + (size && size === listed ? 45 : 0);
}

function httpsUrl(value) {
  try {
    const raw = String(value || '');
    const url = new URL(raw);
    return raw.length <= 700 && url.protocol === 'https:' && !url.username && !url.password && !url.port ? url.href : '';
  } catch { return ''; }
}

const imageHosts = new Set(['images.openfoodfacts.org', 'static.openfoodfacts.org',
  'images.openbeautyfacts.org', 'static.openbeautyfacts.org', 'images.openpetfoodfacts.org', 'static.openpetfoodfacts.org', 'images.openproductsfacts.org',
  'static.openproductsfacts.org', 'www.daily.com.ph']);
function publicImageUrl(value) {
  const url = httpsUrl(value);
  if (!url) return '';
  const { hostname, pathname } = new URL(url);
  if (!imageHosts.has(hostname)) return '';
  if (hostname === 'www.daily.com.ph' && !pathname.startsWith('/images/com_hikashop/upload/')) return '';
  return url;
}

module.exports = { clean, codePattern, firstSize, packKey, productSize, stripSize,
  sameBarcode, matchIdentity, score, httpsUrl, publicImageUrl };

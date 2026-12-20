const gtin = /^(?:\d{8}|\d{12,14})$/;
function validGtin(value) {
  const code = String(value ?? '').trim();
  if (!gtin.test(code) || /^0+$/.test(code)) return false;
  const digits = [...code].map(Number);
  const check = digits.pop();
  let sum = 0, weight = 3;
  for (let index = digits.length - 1; index >= 0; index--) {
    sum += digits[index] * weight;
    weight = weight === 3 ? 1 : 3;
  }
  return (10 - sum % 10) % 10 === check;
}
const text = (value, limit = 130) => String(value ?? '').replace(/[\x00-\x1f\x7f]/g, '').trim().slice(0, limit);
const label = value => text(value, 240).normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const packPattern = /\b(?:(\d+)\s*[x×]\s*)?(\d+(?:[.,/]\d+)?)\s*(kg|mg|g|ml|l|oz|lbs?|pcs?|pieces?|sachets?)\b(?:\s*[x×]\s*(\d+)\b|\s+(\d+)\s*['’]?s\b)?/i;
const headers = { Accept: 'application/json', 'User-Agent': 'JohairahsBakery/1.0 (https://johairahs-bakery-ai-preview.onrender.com)' };
const fields = 'code,product_name,product_name_en,brands,quantity,image_front_url,image_front_small_url,countries_tags';
const facts = [
  ['Open Food Facts', 'openfoodfacts.org'], ['Open Beauty Facts', 'openbeautyfacts.org'],
  ['Open Products Facts', 'openproductsfacts.org'], ['Open Pet Food Facts', 'openpetfoodfacts.org'],
];

export function barcodeForms(value) {
  const code = String(value ?? '').trim();
  if (!validGtin(code)) return [];
  if (code.length === 8) return [code];
  const canonical = code.padStart(14, '0');
  return [...new Set([code, ...[12, 13, 14].map(length => canonical.slice(-length))
    .filter(form => form.padStart(14, '0') === canonical)])];
}

function pack(value) {
  const match = text(value, 240).match(packPattern);
  if (!match) return '';
  const [, prefix, size, unit, postfix, count] = match;
  const [numerator, denominator = '1'] = size.replace(',', '.').split('/');
  let amount = Number(numerator) / Number(denominator);
  if (!Number.isFinite(amount) || amount <= 0) return '';
  let measure = unit.toLowerCase();
  if (measure === 'kg' || measure === 'l') {
    amount *= 1000;
    measure = measure === 'kg' ? 'g' : 'ml';
  }
  if (/^(pc|piece)/.test(measure)) measure = 'pcs';
  if (measure === 'lbs') measure = 'lb';
  return `${prefix || postfix || count || '1'}x${Number(amount.toPrecision(12))}${measure}`;
}

const productPack = row => {
  const sizes = [pack(row.quantity), pack(row.product_name)].filter(Boolean);
  return sizes.find(size => !size.startsWith('1x')) || sizes[0] || '';
};
const productLabel = row => [row.brands, row.product_name, row.quantity].filter(Boolean).join(' ');
const words = value => [...new Set(label(text(value, 240).replace(packPattern, ' ')).split(' ').filter(word => word.length >= 2))];
const coverage = (wanted, actual) => wanted.filter(word => actual.includes(word)).length / Math.max(wanted.length, 1);

function factsReference(product, source, domain) {
  const code = text(product?.code, 14);
  const product_name = text(product?.product_name_en) || text(product?.product_name);
  if (!validGtin(code) || !product_name) return null;
  const source_url = `https://world.${domain}/product/${code}`;
  let image_url = '';
  for (const image of [product.image_front_url, product.image_front_small_url]) {
    try {
      const url = new URL(image);
      if (url.origin === `https://images.${domain}` && !url.username && !url.password) {
        image_url = url.href;
        break;
      }
    } catch { /* An image is optional. */ }
  }
  return { code, product_name, brands: text(product.brands, 80), quantity: text(product.quantity, 55),
    source, source_url, image_url, country_ph: product.countries_tags?.includes('en:philippines') === true };
}

async function lookupFacts(forms, [source, domain], fetcher) {
  for (const code of forms) {
    const response = await fetcher(`https://world.${domain}/api/v2/product/${code}.json?fields=${fields}`, {
      headers, signal: AbortSignal.timeout(2800),
    });
    if (response.status === 404) continue;
    if (!response.ok) return [];
    const result = await response.json();
    const row = factsReference(result.product, source, domain);
    if (row && forms.includes(row.code)) return [row];
  }
  return [];
}

async function lookupWikidata(forms, fetcher) {
  const values = forms.map(code => `"${code}"`).join(' ');
  const query = `SELECT ?item ?code ?name WHERE { VALUES ?code { ${values} }
    ?item wdt:P3962 ?code; rdfs:label ?name. FILTER(LANG(?name) = "en") } LIMIT 5`;
  const response = await fetcher('https://query.wikidata.org/sparql?' + new URLSearchParams({ query }), {
    headers: { ...headers, Accept: 'application/sparql-results+json' }, signal: AbortSignal.timeout(4500),
  });
  if (!response.ok) return [];
  const result = await response.json();
  return (result.results?.bindings ?? []).flatMap(row => {
    const code = text(row.code?.value, 14);
    const product_name = text(row.name?.value);
    const id = String(row.item?.value ?? '').match(/^https?:\/\/www\.wikidata\.org\/entity\/(Q\d+)$/)?.[1];
    if (!forms.includes(code) || !product_name || !id) return [];
    return [{ code, product_name, brands: '', quantity: '', source: 'Wikidata', source_url: `https://www.wikidata.org/wiki/${id}` }];
  });
}

async function lookupLabel(hint, fetcher) {
  const [source, domain] = facts[0];
  const params = new URLSearchParams({ q: hint, page_size: '18', fields });
  const response = await fetcher(`https://search.${domain}/search?${params}`, { headers, signal: AbortSignal.timeout(4800) });
  if (!response.ok) return [];
  const result = await response.json();
  return (result.hits ?? result.products ?? []).map(product => factsReference(product, source, domain)).filter(Boolean);
}

export function chooseBarcodeReferences(rows, forms, hint = '', similarities = new Map()) {
  const exact = rows.filter(row => forms.includes(row.code));
  const wanted = words(hint);
  const hintPack = pack(hint);
  const candidates = exact.length ? exact : rows.filter(row => {
    const named = words(productLabel(row));
    return wanted.length >= 2 && coverage(wanted, named) >= .8 && (!hintPack || productPack(row) === hintPack);
  });
  const ranking = row => (row.source === 'Wikidata' ? 0 : 24) + Number(Boolean(row.image_url)) * 12 +
    Number(Boolean(productPack(row))) * 10 + Number(Boolean(row.country_ph)) * 8 +
    coverage(wanted, words(productLabel(row))) * 20 + (similarities.get(row) ?? 0) * 10;
  const ranked = candidates.slice().sort((a, b) => ranking(b) - ranking(a));
  const distinct = new Map();
  for (const row of ranked) {
    const key = [label(text(row.product_name).replace(packPattern, ' ')), label(row.brands), productPack(row)].join(':');
    if (!distinct.has(key)) distinct.set(key, row);
  }
  const options = [...distinct.values()];
  if (!options.length) return { status: 'retry', candidates: [] };
  const best = options[0];
  const conflict = options.slice(1).some(row => {
    const left = productPack(best), right = productPack(row);
    const a = words(productLabel(best)), b = words(productLabel(row));
    const brandA = words(best.brands), brandB = words(row.brands);
    const differentBrands = brandA.length > 0 && brandB.length > 0 && coverage(brandA, brandB) === 0;
    return differentBrands || Boolean(left && right && left !== right) || Math.max(coverage(a, b), coverage(b, a)) < .6;
  });
  const isReference = exact.length > 0 && !conflict;
  return { status: isReference ? 'reference' : 'possible', candidates: options.slice(0, isReference ? 1 : 3) };
}

export async function recheckBarcode({ barcode, hint, attempts }, { fetcher = fetch, embed } = {}) {
  const forms = barcodeForms(barcode);
  if (!forms.length) return { status: 'retry', candidates: [] };
  const queries = facts.map(source => lookupFacts(forms, source, fetcher));
  if (attempts >= 2) queries.push(lookupWikidata(forms, fetcher));
  if (hint) queries.push(lookupLabel(hint, fetcher));
  const results = await Promise.allSettled(queries);
  const rows = results.flatMap(result => result.status === 'fulfilled' ? result.value : []);
  const evidence = chooseBarcodeReferences(rows, forms, hint);
  if (!embed || evidence.candidates.length < 2 || !hint) return evidence;
  try {
    const query = await embed(hint);
    const scores = await Promise.all(evidence.candidates.map(async row => {
      const vector = await embed(productLabel(row));
      return [row, vector.reduce((sum, value, index) => sum + value * (query[index] || 0), 0)];
    }));
    return chooseBarcodeReferences(evidence.candidates, forms, hint, new Map(scores));
  } catch { return evidence; }
}

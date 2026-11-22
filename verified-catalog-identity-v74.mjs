/** Evidence-backed corrections recovered from approved catalog research.
 * Exact GTIN + compatible package are required. This is a curated reference
 * memory, NOT unsupervised model training and NEVER a pricing source.
 * Every edit is audited by catalog-enrichment; the previously entered name is
 * preserved as a searchable alias. New entries need a verifiable product page.
 */
import { validGtin, canonicalPack, barcodeEquivalent } from './product-tools.js';

const records = [
  { code:'4807770270116',name:'Lucky Me! Itnok Chicken with Egg Instant Mami 50g',
    brand:'Lucky Me!',pack_size:'50g',category:'Noodles',
    description:'Instant noodle soup, chicken with egg flavor, 50g.',
    source_url:'https://pinoyfood.de/shop/instant-noodles-soups/lucky-me-itnok-chicken-with-egg-50/' },
  { code:'4800016635250',name:"Jack 'n Jill Pic-A BBQ Overload Snack Mix 90g",
    brand:"Jack 'n Jill",pack_size:'90g',category:'Snacks',
    description:'BBQ Overload snack mix, 90g.',
    source_url:'https://www.foodpanda.ph/shop/fu8i/ever-supermarket-santolan/category/b602a59e-3d4a-4212-87e7-d618e5b06ab5' },
  { code:'4808647210099',name:'Calumet Double-Acting Baking Powder 50g',
    brand:'Calumet',pack_size:'50g',category:'Ingredients',
    description:'Double-acting baking powder, 50g.',
    source_url:'https://store.iloilosupermart.com/product/calumet-baking-powder-50g/' },
  { code:'8885013130058',name:'Aice Chocolate Crispy Stick 60g',
    brand:'Aice',pack_size:'60g',category:'Ice Cream',
    description:'Vanilla and milk-flavored ice cream with two chocolate layers, 60g.',
    source_url:'https://aice.co.id/products/stick/chocolate-crispy',
    image_url:'https://aice.co.id/cfind/convert/webp/thumb/images/cover_w420_h388_choco-crispy-420-x-388.png.webp' },
];
const byCode = new Map(records.map(row=>[row.code,Object.freeze(row)]));
export function verifiedIdentityFor(product) {
  const code=String(product?.barcode||'').trim();
  if(!validGtin(code))return null;
  const match=byCode.get(code) || records.find(row=>barcodeEquivalent(code,row.code));
  if(!match)return null;
  const currentPack=canonicalPack(product?.pack_size || product?.name);
  const trustedPack=canonicalPack(match.pack_size);
  // Do not silently rewrite a conflicting flavor or package. A barcode scan
  // with contradictory packaging is flagged for a later source check.
  if(currentPack&&trustedPack&&currentPack!==trustedPack)return null;
  return match;
}

// Owner approved these two presentation masks. The locked source and revision are never edited.
const reviewed = Object.freeze({
  "a527f2fb-7518-4a91-b3ca-2fdf1120c134": {
    "name": "Nature Spring Distilled Drinking Water 10Liters",
    "brand": "Nature's Spring",
    "pack_size": "10L",
    "barcode": "4800049720244",
    "image_url": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSe995lKeN_pZu9UVRuVJGp8v2Ljj4AuZsvkhj0aJ97oA&s=10",
    "photo_revision": "90b1f39a-7c61-4c3d-b760-eeec3d74be89",
    "asset": "/catalog-locked-photo-v1007-a527f2fb-7518-4a91-b3ca-2fdf1120c134.svg",
    "sourceSHA256": "a8512bf0c3a26d7d9581c7969a772a166dc7a34d244c31ed267841596d7f235e"
  },
  "a6bcf91a-8980-4ef4-b3a1-02cd5d019dac": {
    "name": "15000585 Nutella Chocolate",
    "brand": "Nutella",
    "pack_size": "200g",
    "barcode": "80051671",
    "image_url": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQVs_D31puk-YELqDNIduqJODWrjuhEySMbWWQK1vRY_w&s=10",
    "photo_revision": "b71c283f-ec8c-4866-9207-36912acdeacd",
    "asset": "/catalog-locked-photo-v1007-a6bcf91a-8980-4ef4-b3a1-02cd5d019dac.svg",
    "sourceSHA256": "b345413cbd577ac1d59d97d13ab8415dd33220895c84abb545ac86056b939645"
  }
});
export function lockedPhotoDisplayPath(product, source) {
 if (!product || product.active !== true || product.merged_into || product.image_url_locked !== true) return '';
 const item = Object.hasOwn(reviewed,product.id) && reviewed[product.id];
 if (!item || source !== item.image_url) return '';
 if (!['name','brand','pack_size','barcode','image_url','photo_revision'].every(key => String(product[key] ?? '') === item[key])) return '';
 return item.asset;
}

// Reviewed presentation masks. The locked source and revision are never edited.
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
  },
  "b5376cc1-4d9a-4f0f-9eea-f85a831dd7bd": {
    "name": "Roger's Tru-Mayo All Purpose Dressing",
    "brand": "Rogers",
    "pack_size": "1.8 liters",
    "barcode": "4800473001124",
    "image_url": "https://shopsuki.ph/cdn/shop/files/4800473001124_800x.jpg?v=1700734392",
    "photo_revision": "f164d99a-5a94-4839-b334-469d13244467",
    "asset": "/catalog-locked-photo-v1014-b5376cc1-4d9a-4f0f-9eea-f85a831dd7bd.svg",
    "sourceSHA256": "cff7bb3323458d54a2020cbf5be1c82eb95a668064c43661910c4da64767cfe2"
  },
  "d229bdc8-cb61-43c9-8827-f297c5b2ac96": {
    "name": "Roger's Tru-Mayo All Purpose Dressing 3.5L",
    "brand": "Roger's",
    "pack_size": "3.5 L",
    "barcode": "4800473001117",
    "image_url": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTjNsqTKuOx0GBoNXjp7Tzo7FlkZ7gNYqchH7ISZtXc8Q&s=10",
    "photo_revision": "4e153ca4-e0a5-4243-8532-70e57446e32c",
    "asset": "/catalog-locked-photo-v1014-d229bdc8-cb61-43c9-8827-f297c5b2ac96.svg",
    "sourceSHA256": "b05aeb2816ee5208c038ea185de6360fc639f8e5c08148b9840c4b0905e9b2bb"
  }
});
export function lockedPhotoDisplayPath(product, source) {
 if (!product || product.active !== true || product.merged_into || product.image_url_locked !== true) return '';
 const item = Object.hasOwn(reviewed,product.id) && reviewed[product.id];
 if (!item || source !== item.image_url) return '';
 if (!['name','brand','pack_size','barcode','image_url','photo_revision'].every(key => String(product[key] ?? '') === item[key])) return '';
 return item.asset;
}

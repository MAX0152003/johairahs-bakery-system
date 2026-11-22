/** V57 curated directory matcher.
 * Returns owner-provided brand/product names, NOT verified retail SKUs.
 * No barcode, image, unit cost or price is inferred from these references.
 */
export function rankBrandDirectory(rows,query,limit=9){
 const norm=s=>String(s||'').normalize('NFKD').toLowerCase()
  .replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim();
 const wanted=norm(query);
 if(wanted.length<2||/^\d{8,14}$/.test(wanted)||!Array.isArray(rows))return [];
 const words=wanted.split(' ').filter(Boolean);
 const scored=[];
 for(const ref of rows){
  const brand=norm(ref.brand),line=norm(ref.product_line),name=norm([ref.brand,ref.product_line].filter(Boolean).join(' '));
  const segment=norm(ref.segment),group=norm(ref.department);
  const all=norm(ref.search_terms||name+' '+segment);
  if(!all)return;
  let score=0;
  if(line&&line===wanted)score=500;
  else if(name===wanted)score=485;
  else if(brand===wanted)score=450;
  else if(line&&line.startsWith(wanted))score=430;
  else if(name.startsWith(wanted))score=400;
  else if(brand.startsWith(wanted))score=365;
  else if(name.includes(wanted))score=315;
  else if(words.every(w=>name.split(' ').includes(w)))score=275;
  else if(words.every(w=>all.split(' ').some(token=>token.startsWith(w))))score=120;
  else if(segment.includes(wanted))score=45;
  else if(group.includes(wanted))score=20;
  if(score)scored.push({ref,score});
 }
 return scored.sort((a,b)=>b.score-a.score||
  (a.ref.product_line?1:0)-(b.ref.product_line?1:0)||
  a.ref.brand.localeCompare(b.ref.brand)).slice(0,Math.max(0,Math.min(Number(limit)||9,100))).map(x=>x.ref);
}

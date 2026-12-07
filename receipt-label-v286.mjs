// Local-only OCR geometry: enlarge actual detected labels, never infer missing digits.
const normalize=s=>String(s||'').normalize('NFKC').replace(/[–—]/g,'-');
const patterns={ref:/\b(?:re\s*f(?:erence)?|ret|rel)\s*[.,]?\s*(?:n[0o]\.?|number|#)|\btransaction\s+(?:reference|id)\b/i,amount:/\b(?:total\s+amount(?:\s+sent|\s+received)?|amount(?:\s+sent|\s+received|\s+transferred)?|cash\s+in\s+amount)\b/i,time:/\b(?:transaction\s+date|date\s*(?:and|&|\/)\s*time|date\/time|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d{1,2})\b/i};
function validBox(b,w,h){return b&&[b.x0,b.y0,b.x1,b.y1].every(Number.isFinite)&&b.x0>=0&&b.y0>=0&&b.x1<=w+1&&b.y1<=h+1&&b.x1>b.x0&&b.y1>b.y0}
export function labelRegions(blocks,w,h,missing=['ref','amount','time']){
 if(!Array.isArray(blocks)||!w||!h)return [];
 const lines=blocks.flatMap(b=>(b.paragraphs||[]).flatMap(p=>p.lines||[])).filter(l=>validBox(l.bbox,w,h)&&String(l.text||'').trim()).sort((a,b)=>a.bbox.y0-b.bbox.y0||a.bbox.x0-b.bbox.x0).slice(0,300);
 const out=[];for(const field of missing){const matches=lines.filter(l=>patterns[field]?.test(normalize(l.text)));for(const line of matches.slice(0,2)){const b=line.bbox,lh=b.y1-b.y0;const x0=Math.max(0,b.x0-Math.max(lh*.8,w*.035)),x1=Math.min(w,Math.max(b.x1+lh*1.4,w*.96)),y0=Math.max(0,b.y0-lh*.5),y1=Math.min(h,b.y1+lh*2.3);if(x1-x0<10||y1-y0<8)continue;out.push({field,region:[x0/w,y0/h,x1/w,y1/h],mode:'6'})}}
 return out.slice(0,3);
}
export function labelCrop(source,region,factory=()=>document.createElement('canvas')){const [l,t,r,b]=region,w=source.width,h=source.height,x=Math.floor(l*w),y=Math.floor(t*h),cw=Math.max(1,Math.ceil(r*w)-x),ch=Math.max(1,Math.ceil(b*h)-y);const scale=Math.min(3.5,1700/cw,600/ch),ww=Math.round(cw*scale)||1,hh=Math.round(ch*scale)||1;const c=factory();c.width=ww+28;c.height=hh+28;const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.imageSmoothingQuality='high';ctx.drawImage(source,x,y,cw,ch,14,14,ww,hh);return c}
// Accept only digits transcribed next to an explicit label, including line wrapping.
// Do not normalize letters into digits, use unlabeled numbers, or include date/phone values.
export function labeledReferenceCandidates(raw){
 const s=normalize(raw).replace(/\r/g,'');const lines=s.split('\n');const values=new Set();
 for(let i=0;i<lines.length;i++){const line=lines[i],match=line.match(patterns.ref);if(!match)continue;let rest=line.slice(match.index+match[0].length).replace(/^[\s.:#-]+/,'').trim();let nextIndex=i+1;if(!rest&&nextIndex<lines.length)rest=lines[nextIndex++].trim();if(/^[0-9][0-9 \t-]*$/.test(rest)&&nextIndex<lines.length){const next=lines[nextIndex].trim();if(rest.replace(/\D/g,'').length<13&&/^[0-9][0-9 \t-]*$/.test(next)&&rest.replace(/\D/g,'').length+next.replace(/\D/g,'').length===13)rest+=' '+next;}
 const candidate=rest.match(/^((?:\d[ \t-]*){12}\d)(?![ \t-]*\d|[a-z0-9])/i);if(candidate)values.add(candidate[1].replace(/\D/g,''))}
 return [...values];
}
export function reconcileLabeledReference(readings,raws){const full=new Map();for(const raw of raws){for(const ref of new Set(labeledReferenceCandidates(raw)))full.set(ref,(full.get(ref)||0)+1)}if(full.size!==1)return '';const [ref,count]=[...full][0];const prior=readings.filter(Boolean);if(prior.some(v=>v!==ref&&(v.length>=13||!(ref.startsWith(v)||ref.endsWith(v)))))return '';if(prior.some(v=>v!==ref)&&count<2)return '';return ref}

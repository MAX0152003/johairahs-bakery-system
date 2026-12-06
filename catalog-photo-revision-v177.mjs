// V177: the source URL and saved revision are distinct. Never change a
// signed or owner-provided URL on disk merely to invalidate a display cache.
export function basePhotoUrl(value){return String(value||'').replace(/#jhb-photo-rev=[a-z0-9]+$/i,'')}
export function photoRevision(value){return String(value||'').match(/#jhb-photo-rev=([a-z0-9]+)$/i)?.[1]||''}
export function revisedPhotoUrl(url,product){
 const source=basePhotoUrl(url);
 if(!source||!product?.image_url_locked||!product.updated_at)return source;
 const stamp=Date.parse(product.updated_at);if(!Number.isFinite(stamp))return source;
 return source.split('#')[0]+'#jhb-photo-rev='+stamp.toString(36);
}
export function approvedPhotoChoice(product,uploaded='',recovered=''){
 const manual=String(product?.image_url||'');
 if(product?.image_url_locked&&manual)return manual;
 return uploaded||manual||recovered||'';
}

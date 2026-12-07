// V177: the source URL and saved revision are distinct. Never change a
// signed or owner-provided URL on disk merely to invalidate a display cache.
export function basePhotoUrl(value){return String(value||'').replace(/#jhb-photo-rev=[a-z0-9]+$/i,'')}
export function photoRevision(value){return String(value||'').match(/#jhb-photo-rev=([a-z0-9]+)$/i)?.[1]||''}
export function revisedPhotoUrl(url,product){
 const source=basePhotoUrl(url);
 if(!source||!product?.image_url_locked)return source;
 const saved=String(product.photo_revision||'').replace(/-/g,'');
 if(/^[a-f0-9]{32}$/i.test(saved))return source.split('#')[0]+'#jhb-photo-rev='+saved;
 // Legacy locks without an explicit revision retain their source identity.
 // Price edits and metadata updates must not invalidate photo storage.
 return source;
}
export function approvedPhotoChoice(product,uploaded='',recovered=''){
 const manual=String(product?.image_url||'');
 if(product?.image_url_locked&&manual)return manual;
 return uploaded||manual||recovered||'';
}

// The database stores the chosen external URL unchanged. Only a matching,
// owner-locked immutable copy of that exact revision may be used.
export function matchingPhotoBackupPath(product){
 if(!product?.image_url_locked||!product.image_url||!product.photo_revision)return '';
 const path=String(product.image_backup_path||''),parts=path.split('/');
 if(parts.length!==3||!/^[a-f0-9-]{36}$/i.test(parts[0])||parts[1]!==String(product.id)||parts[2]!=='manual-'+product.photo_revision+'.png')return '';
 return path;
}

// A stored copy of an approved source is not a manual owner lock or an identity claim.
export function matchingAutoPhotoBackupPath(product){
 if(!product||product.image_url_locked||!product.image_url||product.auto_image_backup_source!==product.image_url)return '';
 const revision=String(product.auto_image_backup_revision||''),path=String(product.auto_image_backup_path||''),parts=path.split('/');
 if(!/^[a-f0-9-]{36}$/i.test(revision)||parts.length!==3||!/^[a-f0-9-]{36}$/i.test(parts[0])||parts[1]!==String(product.id)||parts[2]!=='auto-'+revision+'.png')return '';
 return path;
}
export function matchingStoredPhotoPath(product){return matchingPhotoBackupPath(product)||matchingAutoPhotoBackupPath(product);}

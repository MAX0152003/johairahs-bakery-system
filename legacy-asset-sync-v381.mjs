// Same-account private backups. Never overwrite, publish or replace approved catalog images.
export const BACKUP_BUCKET='catalog-asset-backups-v381';
const MAX=32*1024*1024,uuid=/^[a-f0-9-]{36}$/i,types=['image/png','image/jpeg','image/webp'];
export function backupPath(uid,id,kind,hash=''){return uuid.test(uid||'')&&uuid.test(id||'')&&['edit','mesh','spin'].includes(kind)&&(!hash||/^[a-f0-9]{64}$/.test(hash))?uid+'/'+id+'/'+kind+(hash?'-'+hash:'')+'.bin':null}
export async function assetDigest(blob){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await blob.arrayBuffer())),v=>v.toString(16).padStart(2,'0')).join('')}
export function backupCandidates(entries,kind){const valid=new RegExp('^'+kind+'(?:-[a-f0-9]{64})?[.]bin$');return entries.filter(x=>typeof x.name==='string'&&valid.test(x.name)).sort((a,b)=>String(b.created_at||'').localeCompare(String(a.created_at||''))||a.name.localeCompare(b.name)).map(x=>x.name)}
const validImage=b=>b instanceof Blob&&types.includes(b.type)&&b.size>0&&b.size<=5*1024*1024;
function validMesh(m){return Array.isArray(m?.vertices)&&m.vertices.length>=3&&m.vertices.length<=30000&&m.vertices.every(v=>Array.isArray(v)&&v.length===3&&v.every(x=>Number.isFinite(x)&&Math.abs(x)<=2))&&Array.isArray(m.faces)&&m.faces.length>0&&m.faces.length<=45000&&m.faces.every(f=>Array.isArray(f)&&f.length===3&&f.every(i=>Number.isInteger(i)&&i>=0&&i<m.vertices.length))}
export async function packLegacy(kind,value){
 let parts,meta;
 if(kind==='mesh'){if(!validMesh(value))throw Error('Invalid mesh');parts=[new Blob([JSON.stringify(value)],{type:'application/json'})]}
 else if(kind==='edit'){if(!validImage(value))throw Error('Invalid edit');parts=[value]}
 else if(kind==='spin'){if(!Array.isArray(value)||value.length<8||value.length>36||!value.every(validImage))throw Error('Invalid sequence');parts=value}
 else throw Error('Unknown asset');
 if(parts.reduce((n,b)=>n+b.size,0)>MAX)throw Error('Asset too large');
 meta=new TextEncoder().encode(JSON.stringify({version:1,kind,parts:parts.map(b=>({size:b.size,type:b.type}))}));
 const header=new Uint8Array(4);new DataView(header.buffer).setUint32(0,meta.length);
 return new Blob([header,meta,...parts],{type:'application/octet-stream'});
}
export async function unpackLegacy(kind,blob){
 if(!(blob instanceof Blob)||blob.size<6||blob.size>MAX+8192)throw Error('Invalid backup size');
 const len=new DataView(await blob.slice(0,4).arrayBuffer()).getUint32(0);if(len<2||len>8192||len+4>blob.size)throw Error('Invalid header');
 const meta=JSON.parse(await blob.slice(4,4+len).text());if(meta.version!==1||meta.kind!==kind||!Array.isArray(meta.parts)||meta.parts.length<1||meta.parts.length>36)throw Error('Invalid backup');
 let offset=4+len;const parts=[];for(const p of meta.parts){if(!Number.isInteger(p.size)||p.size<1||p.size>MAX||offset+p.size>blob.size)throw Error('Invalid part');parts.push(blob.slice(offset,offset+p.size,p.type));offset+=p.size}if(offset!==blob.size)throw Error('Invalid length');
 if(kind==='mesh'&&parts.length===1){const m=JSON.parse(await parts[0].text());if(validMesh(m))return m}
 if(kind==='edit'&&parts.length===1&&validImage(parts[0]))return parts[0];
 if(kind==='spin'&&parts.length>=8&&parts.every(validImage))return parts;
 throw Error('Invalid backup content');
}
export function createLegacySync({bucket,read,write,current,uid,allowed}){
 const attempted=new Map(),pending=new Map(),backed=new Set();
 async function sync(id,kind,{restore=true}={}){
  const path=backupPath(uid,id,kind);if(!path||!current()||!allowed(id))return undefined;
  if(pending.has(path))return pending.get(path);
  const task=(async()=>{const local=await read(id,kind);if(!current()||!allowed(id))return undefined;
   if(local!=null){
    const last=attempted.get(path)||0;
    if(!backed.has(path)&&Date.now()-last>300000){
     attempted.set(path,Date.now());
     try{const packed=await packLegacy(kind,local),hash=await assetDigest(packed),target=backupPath(uid,id,kind,hash);
      if(current()&&allowed(id)){const result=await bucket.upload(target,packed,{contentType:'application/octet-stream',upsert:false});
       if(!result.error||String(result.error.statusCode)==='409'||String(result.error.message).toLowerCase().includes('already exists'))backed.add(path);
      }
     }catch{}
    }
    return current()?local:undefined;
   }
   if(!restore)return undefined;
   try{let names=[];if(typeof bucket.list==='function'){const result=await bucket.list(uid+'/'+id,{limit:100,search:kind,sortBy:{column:'created_at',order:'desc'}});if(!result.error&&Array.isArray(result.data))names=backupCandidates(result.data,kind)}
    if(!current()||!allowed(id))return undefined;
    if(!names.includes(kind+'.bin'))names.push(kind+'.bin');
    // Prefer recent immutable revisions, but retain every conflicting backup.
    for(const name of names.slice(0,5)){
     if(!current()||!allowed(id))return undefined;
     const {data,error}=await bucket.download(uid+'/'+id+'/'+name);if(error||!data||!current()||!allowed(id))continue;
     try{const hash=name.match(/-([a-f0-9]{64})[.]bin$/)?.[1];if(hash&&await assetDigest(data)!==hash)continue;const value=await unpackLegacy(kind,data);
      if(!current()||!allowed(id))return undefined;const existing=await read(id,kind);if(existing!=null)return existing;if(current()&&allowed(id)){await write(id,kind,value);return current()?value:undefined}
     }catch{}
    }
   }catch{}return undefined;
  })();pending.set(path,task);try{return await task}finally{pending.delete(path)}
 }
 return {sync,isBackedUp:(id,kind)=>backed.has(backupPath(uid,id,kind))};
}

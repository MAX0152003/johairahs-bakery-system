// Keep visible images alive; evict only unreferenced object URLs.
export function trimVisualCache(map,inUse,limit=96,revoke=URL.revokeObjectURL){
 const active=new Set(inUse),refs=new Map();let count=0,blobs=0;
 for(const value of map.values())if(typeof value==='string'&&value.startsWith('blob:')){blobs++;refs.set(value,(refs.get(value)||0)+1);}
 for(const [key,value] of map){if(blobs<=limit)break;if(active.has(value)||typeof value!=='string'||!value.startsWith('blob:'))continue;map.delete(key);blobs--;const n=refs.get(value)-1;refs.set(value,n);if(n===0){revoke(value);count++;}}
 return count;
}
export function canWarmMedia({visible=true,busy=false,scanning=false,saveData=false,connection='',page='',modal=false}={}){
 return visible&&!busy&&!scanning&&!saveData&&!['slow-2g','2g'].includes(connection)&&!['gcash','receipts','checkout'].includes(page)&&!modal;
}

// Keep visible images alive; evict only unreferenced object URLs.
export function trimVisualCache(map,inUse,limit=96,revoke=URL.revokeObjectURL){
 const active=new Set(inUse);let count=0;
 for(const [key,value] of map){if([...map.values()].filter(v=>String(v).startsWith('blob:')).length<=limit)break;if(active.has(value)||!String(value).startsWith('blob:'))continue;map.delete(key);if(typeof value==='string'&&value.startsWith('blob:')&&![...map.values()].includes(value)){revoke(value);count++}}
 return count;
}
export function canWarmMedia({visible=true,busy=false,scanning=false,saveData=false,connection='',page='',modal=false}={}){
 return visible&&!busy&&!scanning&&!saveData&&!['slow-2g','2g'].includes(connection)&&!['gcash','receipts','checkout'].includes(page)&&!modal;
}

'use strict';
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),target=path.join(root,'retail-bundle-v410.css');
function buildRetailCss(){
 const urls=JSON.parse(fs.readFileSync(path.join(root,'retail-style-sources-v410.json'),'utf8'));
 const blocks=urls.map((url,i)=>{
  if(!/^\/[a-zA-Z0-9_.-]+\.css(?:\?v=\d+)?$/.test(url))throw Error('Invalid stylesheet URL: '+url);
  const name=url.slice(1).split('?')[0];
  const css=fs.readFileSync(path.join(root,name),'utf8').replace(/^\uFEFF/,'').replace(/^\s*@charset\s+["'][^"']+["'];\s*/i,'').trimEnd();
  if(i>0&&/^\s*@import\b/m.test(css))throw Error('Late CSS import must be resolved before bundling: '+name);
  return '\n/* source: '+name+' */\n'+css+'\n';
 });
 const output='/* Generated retail stylesheet V410. Source cascade preserved. */\n'+blocks.join('');
 if(!fs.existsSync(target)||fs.readFileSync(target,'utf8')!==output)fs.writeFileSync(target,output);
 return {sources:urls.length,bytes:Buffer.byteLength(output),output};
}
if(require.main===module){const result=buildRetailCss();console.log('Retail CSS bundle: '+result.sources+' sources, '+result.bytes+' bytes')}
module.exports={buildRetailCss};

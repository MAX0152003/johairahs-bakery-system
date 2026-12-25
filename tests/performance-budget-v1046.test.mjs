import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=path.resolve(fileURLToPath(new URL('..',import.meta.url)));
const stat=file=>fs.statSync(path.join(root,file));
const publicRoot=path.join(root,'public');
const publicFiles=fs.readdirSync(publicRoot,{recursive:true}).filter(name=>fs.statSync(path.join(publicRoot,name)).isFile());
const sizes=publicFiles.map(name=>({name,size:fs.statSync(path.join(publicRoot,name)).size}));

test('core app and generated retail CSS stay within the cold-load budget',()=>{
  assert.ok(stat('app.js').size<800_000,'app.js exceeded 800 KB');
  assert.ok(stat('retail-bundle-v410.css').size<1_100_000,'retail CSS exceeded 1.1 MB');
});

test('public asset output stays bounded and excludes server-only or model-weight files',()=>{
  assert.ok(publicFiles.length<=1000,'public asset count exceeded 1000');
  assert.deepEqual(publicFiles.filter(name=>/\.(?:onnx|pt|pth|safetensors)$/i.test(name)),[]);
  assert.deepEqual(publicFiles.filter(name=>/(^|\/)(?:api|supabase|tests|node_modules|\.git)(?:\/|$)|(^|\/)\.env(?:$|\.)/i.test(name)),[]);
  assert.ok(Math.max(...sizes.map(item=>item.size))<20_000_000,'a single public asset exceeded 20 MB');
});

test('Python photo processing remains on the small runtime dependency set',()=>{
  const requirements=fs.readFileSync(path.join(root,'requirements.txt'),'utf8');
  assert.match(requirements,/onnxruntime/);
  assert.match(requirements,/numpy/);
  assert.match(requirements,/Pillow/);
  assert.doesNotMatch(requirements,/torch|transformers|rembg/i);
});

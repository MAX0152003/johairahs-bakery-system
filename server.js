'use strict';
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const search=require('./api/public-search.js');
const aiWorkforce=require('./api/ai-workforce.js');
const freeProductAI=require('./api/free-product-ai.js');
const publicImage=require('./api/public-image.js');
const resolveImage=require('./api/resolve-image.js');
const imageProxy=require('./api/image-proxy.js');
const sourceHealth=require('./api/source-health.js');
const priceTrends=require('./api/price-trends.js');
const chatgptReadiness=require('./api/chatgpt-readiness.js');
const root=__dirname;
const barcodeDist=require('./scripts/barcode-browser-assets.cjs');
// Generate once before serving; all hosts running npm build receive the same cascade.
const retailCss=require('./scripts/build-retail-css-v410.cjs').buildRetailCss();
console.log('Retail CSS ready: '+retailCss.sources+' sources, '+retailCss.bytes+' bytes');
const mime={'.txt':'text/plain; charset=utf-8','.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.glb':'model/gltf-binary','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.ico':'image/x-icon','.webmanifest':'application/manifest+json'};
http.createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://localhost');
  // Public, read-only search endpoints also support the separate static preview.
  if(['/api/public-search','/api/public-image','/api/resolve-image','/api/price-trends','/api/source-health'].includes(url.pathname)){
   res.setHeader('Access-Control-Allow-Origin','*');
   res.setHeader('Access-Control-Allow-Methods','GET, OPTIONS');
   res.setHeader('Access-Control-Allow-Headers','Accept, Content-Type');
   res.setHeader('X-Content-Type-Options','nosniff');
   if(req.method==='OPTIONS'){res.statusCode=204;return res.end();}
  }
  if(url.pathname==='/api/image-proxy'){req.query={url:url.searchParams.get('url')||'',cutout:url.searchParams.get('cutout')||'',rev:url.searchParams.get('rev')||''};return await imageProxy(req,res)}
  if(url.pathname==='/api/source-health')return await sourceHealth(req,res);
  if(url.pathname==='/api/price-trends'){req.query={barcode:url.searchParams.get('barcode')||''};return await priceTrends(req,res)}
  if(url.pathname==='/api/chatgpt-readiness')return await chatgptReadiness(req,res);
  if(url.pathname==='/api/public-image'){req.query=Object.fromEntries(url.searchParams);return await publicImage(req,res)}
  if(url.pathname==='/api/resolve-image'){req.query={url:url.searchParams.get('url')||''};return await resolveImage(req,res)}
  if(url.pathname==='/api/ai-workforce')return await aiWorkforce(req,res);
  // Render must expose the same authenticated free-only AI endpoint as Vercel.
  if(url.pathname==='/api/free-product-ai'){
   if(req.method!=='POST')return await freeProductAI(req,res);
   const max=560000;
   const reply=(code,status)=>{res.writeHead(code,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify({status}));};
   if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||'')){req.resume();return reply(415,'invalid_content_type')}
   if(Number(req.headers['content-length']||0)>max){req.resume();return reply(413,'payload_too_large')}
   const chunks=[];let size=0;
   for await(const chunk of req){size+=chunk.length;if(size>max){reply(413,'payload_too_large');return;}chunks.push(chunk)}
   try{req.body=JSON.parse(Buffer.concat(chunks).toString('utf8'))}catch{return reply(400,'invalid_json')}
   return await freeProductAI(req,res);
  }
  if(url.pathname==='/api/public-search'){
   req.query={q:url.searchParams.get('q')||''};
   return await search(req,res);
  }
  // Lightweight liveness response for diagnosis. No auth, sessions or store
  // data; this cannot disable Render free-tier sleeping.
  if(url.pathname==='/healthz'){
   if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405);return res.end();}
   res.writeHead(200,{'Content-Type':'application/json; charset=utf-8',
    'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
   return res.end(req.method==='HEAD'?'':JSON.stringify({status:'ok',service:'johairahs-bakery',uptimeSeconds:Math.floor(process.uptime())}));
  }
  if(url.pathname.startsWith('/api/')){res.writeHead(404,{'Content-Type':'application/json'});return res.end(JSON.stringify({error:'API endpoint not configured on preview'}));}
  if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405);return res.end();}
  const asset=decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname);
  // Only the app's root-level public assets are part of the preview site.
  const model=/^\/assets\/verified-models\/[a-zA-Z0-9_-]+\.glb$/.test(asset);
  // Serve only content-addressed catalog image binaries; the audit manifest remains private.
  const catalogImage=/^\/(?:catalog-repaired-assets|catalog-verified-v566)\/[a-f0-9-]{36}-[a-f0-9]{12}\.webp$/.test(asset);
  if((!model&&!catalogImage&&!/^\/[a-zA-Z0-9][a-zA-Z0-9_.-]*$/.test(asset))||(!model&&path.extname(asset)==='.glb')||!mime[path.extname(asset)]){
   res.writeHead(404);return res.end('Not found');
  }
  if(path.extname(asset)==='.txt'&&!Object.hasOwn(barcodeDist,asset.slice(1))){res.writeHead(404);return res.end('Not found');}
  const file=path.join(root,Object.hasOwn(barcodeDist,asset.slice(1))?barcodeDist[asset.slice(1)]:asset);
  let stat;try{stat=fs.statSync(file)}catch{res.writeHead(404);return res.end('Not found')}
  if(!stat.isFile()){res.writeHead(404);return res.end('Not found')}
  res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':(url.pathname==='/'||url.pathname==='/index.html')?'no-cache, max-age=0':'public, max-age=120','X-Content-Type-Options':'nosniff'});
  if(req.method==='HEAD')return res.end();
  fs.createReadStream(file).pipe(res);
 }catch(e){if(!res.headersSent)res.writeHead(500,{'Content-Type':'application/json'});res.end(JSON.stringify({error:'Server request failed'}));}
}).listen(Number(process.env.PORT)||10000,'0.0.0.0',()=>console.log('Johairah preview listening'));

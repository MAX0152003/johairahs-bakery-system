'use strict';
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const search=require('./api/public-search.js');
const hybridDiscovery=require('./api/hybrid-discovery.js');
const aiWorkforce=require('./api/ai-workforce.js');
const publicImage=require('./api/public-image.js');
const imageProxy=require('./api/image-proxy.js');
const sourceHealth=require('./api/source-health.js');
const chatgptReadiness=require('./api/chatgpt-readiness.js');
const root=__dirname;
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.ico':'image/x-icon','.webmanifest':'application/manifest+json'};
http.createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://localhost');
  if(url.pathname==='/api/image-proxy'){req.query={url:url.searchParams.get('url')||''};return await imageProxy(req,res)}
  if(url.pathname==='/api/source-health')return await sourceHealth(req,res);
  if(url.pathname==='/api/chatgpt-readiness')return await chatgptReadiness(req,res);
  if(url.pathname==='/api/public-image'){req.query={name:url.searchParams.get('name')||'',pack:url.searchParams.get('pack')||'',barcode:url.searchParams.get('barcode')||''};return await publicImage(req,res)}
  if(url.pathname==='/api/ai-workforce')return await aiWorkforce(req,res);
  if(url.pathname==='/api/hybrid-discovery'){req.query={q:url.searchParams.get('q')||''};return await hybridDiscovery(req,res)}
  if(url.pathname==='/api/public-search'){
   req.query={q:url.searchParams.get('q')||''};
   return await search(req,res);
  }
  if(url.pathname.startsWith('/api/')){res.writeHead(404,{'Content-Type':'application/json'});return res.end(JSON.stringify({error:'API endpoint not configured on preview'}));}
  if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405);return res.end();}
  let file=path.resolve(root,'.'+decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname));
  if(!file.startsWith(root+path.sep)){res.writeHead(403);return res.end();}
  let stat;try{stat=fs.statSync(file)}catch{res.writeHead(404);return res.end('Not found')}
  if(!stat.isFile()){res.writeHead(404);return res.end('Not found')}
  res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':url.pathname==='/index.html'?'no-cache':'public, max-age=120','X-Content-Type-Options':'nosniff'});
  if(req.method==='HEAD')return res.end();
  fs.createReadStream(file).pipe(res);
 }catch(e){if(!res.headersSent)res.writeHead(500,{'Content-Type':'application/json'});res.end(JSON.stringify({error:'Server request failed'}));}
}).listen(Number(process.env.PORT)||10000,'0.0.0.0',()=>console.log('Johairah preview listening'));

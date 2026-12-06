// Real DOM/browser smoke test; synthetic receipts only, no auth or live payments.
const {createServer}=require('node:http'),{readFileSync,statSync}=require('node:fs'),{resolve,extname}=require('node:path'),{spawn}=require('node:child_process'),assert=require('node:assert/strict');
const root=resolve(__dirname,'..'),mime={'.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.html':'text/html'};
const fixture=`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/ui-receipt-editor-v185.css?v=185"><link rel="stylesheet" href="/roadmap-ui-v195.css?v=195"><div id="host"></div><pre id="result">PENDING</pre><script type="module">
import {editReceipt} from '/receipt-editor-v185.mjs?v=195';
try{
 const source=document.createElement('canvas');source.width=400;source.height=600;const ctx=source.getContext('2d');ctx.fillStyle='#222';ctx.fillRect(0,0,400,600);ctx.fillStyle='#fff';ctx.fillRect(60,40,280,520);ctx.fillStyle='#111';ctx.font='20px sans-serif';ctx.fillText('SYNTHETIC RECEIPT',75,100);
 const blob=await new Promise(ok=>source.toBlob(ok,'image/png')),job=editReceipt(document.querySelector('#host'),blob);
 let d;for(let i=0;i<100;i++){d=document.querySelector('dialog[open]');if(d)break;await new Promise(ok=>setTimeout(ok,30));}
 if(!d)throw Error('Editor not opened');
 d.querySelector('[data-detect]').click();if(d.querySelector('[data-perspective]').getAttribute('aria-pressed')!=='true')throw Error('Document edge suggestion not activated');
 d.querySelector('[data-clarity]').click();if(d.getBoundingClientRect().width>innerWidth)throw Error('Editor overflow');
 d.querySelector('[data-apply]').click();const result=await job;
 if(!result||result.original!==blob||result.file===blob)throw Error('Original not preserved or no edited output');
 const pic=await createImageBitmap(result.file);if(pic.width>=400||pic.height>=600||pic.width<200||pic.height<400)throw Error('Unexpected corrected output '+pic.width+'x'+pic.height);pic.close();
 document.querySelector('#result').textContent='PASS';
}catch(e){document.querySelector('#result').textContent='FAIL '+e.message}
</script>`;
const server=createServer((req,res)=>{try{const p=new URL(req.url,'http://localhost').pathname;if(p==='/__browser_smoke'){res.setHeader('Content-Type','text/html');return res.end(fixture);}const file=resolve(root,'.'+p);if(!file.startsWith(root+'/')||!statSync(file).isFile())throw Error('not found');res.setHeader('Content-Type',mime[extname(file)]||'application/octet-stream');res.end(readFileSync(file));}catch{res.statusCode=404;res.end('not found')}});
function smoke(port,width){return new Promise((ok,fail)=>{const browser=process.env.CHROME_BIN||'google-chrome',p=spawn(browser,['--headless','--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--no-first-run','--disable-background-networking','--window-size='+width+',800','--virtual-time-budget=15000','--dump-dom','http://127.0.0.1:'+port+'/__browser_smoke']);let out='',err='';const timer=setTimeout(()=>{p.kill();fail(Error('Browser timed out'))},45000);p.stdout.on('data',v=>out+=v);p.stderr.on('data',v=>err+=v);p.on('error',e=>{clearTimeout(timer);fail(e)});p.on('close',code=>{clearTimeout(timer);try{assert.equal(code,0,err.slice(-500));assert.match(out,/<pre id="result">PASS<\/pre>/);console.log('Browser smoke passed at '+width+'px');ok()}catch(e){fail(e)}});})}
server.listen(0,'127.0.0.1',async()=>{try{for(const w of [360,768,1280])await smoke(server.address().port,w)}catch(e){console.error(e);process.exitCode=1}finally{server.close()}});

'use strict';
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const names=["photo-analyzer-v196.mjs","catalog-artwork-v172.mjs","catalog-photo-v175.mjs","catalog-artifacts-v177.mjs","catalog-normalize-v176.mjs","catalog-zoom-v173.mjs","cutout-integrity-v170.mjs","product-tools.js"];
function bundle(names,read){
 let code="'use strict';\n// Generated from the shared browser image engine. Do not edit directly.\nconst modules=Object.create(null);\n";
 for(const name of names){let src=read(name),exports=[];src=src.replace(/^import\s+\{([^}]+)\}\s+from\s+['"]\.\/([^'"]+)['"];?\s*$/gm,(_,vars,dependency)=>"const {"+vars+"}=modules["+JSON.stringify(dependency)+"];");
 src=src.replace(/^export\s+(?=(?:async\s+)?function\s+([A-Za-z_$][\w$]*)|const\s+([A-Za-z_$][\w$]*))/gm,(_,fn,variable)=>{exports.push(fn||variable);return ""});
 if(/^(?:import|export)\s/m.test(src))throw Error("unsupported module syntax: "+name);
 code+="\nmodules["+JSON.stringify(name)+"]=(()=>{\n"+src.trimEnd()+"\nreturn {"+exports.join(",")+"};\n})();\n";
 }
 return code+"\nmodule.exports={...modules['product-tools.js'],...modules['cutout-integrity-v170.mjs']};\n";
}
const output=bundle(names,name=>fs.readFileSync(path.join(root,name),'utf8'));
if(require.main===module)fs.writeFileSync(path.join(root,'lib/catalog-image-engine.cjs'),output);
module.exports={output};

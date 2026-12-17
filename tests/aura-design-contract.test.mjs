import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const tokens=[{"canvas":"#f7f7f7","paper":"#ffffff","well":"#ededef","ink":"#1d1f21","muted":"#525459","rule":"#d4d5d8","accent":"#b21f2d","on":"#fffffe","active":"#f9e7e9","stage":"#f0f0f2","nav":"#f1f1f3","shadow":"#21212629","gold":"#841b27","stage-edge":"#b1b2b7"},{"canvas":"#18191b","paper":"#222326","well":"#2e2f33","ink":"#f6f6f7","muted":"#cbccd1","rule":"#525357","accent":"#ff8792","on":"#211316","active":"#492b31","stage":"#292a2e","nav":"#1e1f21","shadow":"#0b0c0d66","gold":"#ffadb6","stage-edge":"#717278"}];
const pairs=[["ink","canvas"],["ink","paper"],["ink","well"],["muted","canvas"],["muted","paper"],["muted","well"],["on","accent"],["ink","active"],["accent","canvas"],["ink","nav"],["muted","nav"],["ink","stage"]];
const mapping={"canvas":"neutral","paper":"surface","well":"surface-well","ink":"on-surface","muted":"secondary","rule":"border","accent":"primary","on":"on-primary","active":"selected","stage":"stage","stage-edge":"stage-edge","nav":"navigation","gold":"tertiary"};
function lum(hex){const a=hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return .2126*a[0]+.7152*a[1]+.0722*a[2]}
test('documented color tokens match runtime and contrast pairs',()=>{const md=read('DESIGN.md'),css=read('ui-aura-v988.css');for(const [i,p] of tokens.entries()){for(const [key,k] of Object.entries(mapping)){assert.ok(md.includes('  '+(i?'dark-':'')+k+': "'+p[key].toUpperCase()+'"'));assert.ok(css.includes((key==='gold'?'--aura-gold':'--rb-'+key)+':'+p[key]));}for(const [a,b] of pairs){const x=lum(p[a]),y=lum(p[b]);assert.ok((Math.max(x,y)+.05)/(Math.min(x,y)+.05)>=4.5,a+' '+b)}}assert.match(read('AGENTS.md'),/DESIGN\.md/);assert.match(read('package.json'),/designmd lint DESIGN\.md/)});

test('the reference red action has readable text and control outlines in both modes',()=>{
 const css=read('ui-aura-v988.css');
 for(const [fill,text,outline,canvas] of [['#b21f2d','#fffffe','#838489','#f7f7f7'],['#b21f2d','#fffffe','#85868d','#18191b']]){
  assert.ok(css.includes('--brand-action:'+fill+';--brand-on-action:'+text));
  for(const [a,b,limit] of [[fill,text,4.5],[outline,canvas,3]]){
   const x=lum(a),y=lum(b);assert.ok((Math.max(x,y)+.05)/(Math.min(x,y)+.05)>=limit,a+' against '+b);
  }
 }
});

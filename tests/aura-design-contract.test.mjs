import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const tokens=[{"canvas":"#f7f3ed","paper":"#fffdf8","well":"#efe6da","ink":"#30231b","muted":"#695448","rule":"#d9c8b7","accent":"#714b2d","on":"#fff8ed","active":"#ead9c6","stage":"#f2e4d2","nav":"#f1e8dd","shadow":"#3e271c29","gold":"#9a6036","stage-edge":"#c8ac91"},{"canvas":"#211a16","paper":"#2b221c","well":"#382b23","ink":"#fff3e4","muted":"#d5bfa9","rule":"#665040","accent":"#f7d8a8","on":"#2c1b12","active":"#513827","stage":"#38291f","nav":"#281e18","shadow":"#100b0866","gold":"#d29a63","stage-edge":"#8f684d"}];
const pairs=[["ink","canvas"],["ink","paper"],["ink","well"],["muted","canvas"],["muted","paper"],["muted","well"],["on","accent"],["ink","active"],["accent","canvas"],["ink","nav"],["muted","nav"],["ink","stage"]];
const mapping={"canvas":"neutral","paper":"surface","well":"surface-well","ink":"on-surface","muted":"secondary","rule":"border","accent":"primary","on":"on-primary","active":"selected","stage":"stage","stage-edge":"stage-edge","nav":"navigation","gold":"tertiary"};
function lum(hex){const a=hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return .2126*a[0]+.7152*a[1]+.0722*a[2]}
test('documented color tokens match runtime and contrast pairs',()=>{const md=read('DESIGN.md'),css=read('ui-aura-v988.css');for(const [i,p] of tokens.entries()){for(const [key,k] of Object.entries(mapping)){assert.ok(md.includes('  '+(i?'dark-':'')+k+': "'+p[key].toUpperCase()+'"'));assert.ok(css.includes((key==='gold'?'--aura-gold':'--rb-'+key)+':'+p[key]));}for(const [a,b] of pairs){const x=lum(p[a]),y=lum(p[b]);assert.ok((Math.max(x,y)+.05)/(Math.min(x,y)+.05)>=4.5,a+' '+b)}}assert.match(read('AGENTS.md'),/DESIGN\.md/);assert.match(read('package.json'),/designmd lint DESIGN\.md/)});

test('logo pigment drives the action, with a distinct readable pair in each mode',()=>{
 const css=read('ui-aura-v988.css'),logo=read('icon.svg');
 for(const shade of ['#714b2d','#f7d8a8','#d29a63']) assert.ok(logo.includes(shade)&&css.includes(shade),shade);
 for(const [fill,text,outline,canvas] of [['#714b2d','#fff8ed','#9b7b62','#f7f3ed'],['#f7d8a8','#2c1b12','#a48268','#211a16']]){
  assert.ok(css.includes('--brand-action:'+fill+';--brand-on-action:'+text));
  for(const [a,b,limit] of [[fill,text,4.5],[outline,canvas,3]]){
   const x=lum(a),y=lum(b);assert.ok((Math.max(x,y)+.05)/(Math.min(x,y)+.05)>=limit,a+' against '+b);
  }
 }
});

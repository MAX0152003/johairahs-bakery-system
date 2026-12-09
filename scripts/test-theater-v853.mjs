import assert from 'node:assert/strict';
import fs from 'node:fs';
import {arcPose853,chooseArc853} from '../scenes-v840.mjs';
const slides=Array.from({length:10},(_,i)=>({category:'C'+i,tone:'forest',products:[{id:'a'+i},{id:'b'+i}]}));
const chosen=chooseArc853(slides);assert.equal(chosen.length,7);assert.equal(new Set(chosen.map(x=>x.category)).size,7);assert.equal(chooseArc853([]).length,0);
for(let focus=0;focus<7;focus++){assert.equal(arcPose853(focus,focus,7).scale,1);const poses=Array.from({length:7},(_,i)=>arcPose853(i,focus,7));assert.equal(new Set(poses.map(p=>p.distance)).size,7);assert.ok(poses.every(p=>Math.abs(p.distance)<=3&&p.scale>=.43))}
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8'),a=read('app.js'),c=read('ui-retail-v410.css'),s=read('scenes-v840.mjs'),w=read('sw.js');
for(const x of ['referenceTheater853(slides,mode)','data-arc-open853','data-arc-range853','data-spin853','referenceFinale853','bindTheater853(document.querySelector'])assert.ok(a.includes(x),x);
for(const x of ['.theater853','.arc-card853','.story-scene853','.spin-scene853','.store-finale853','prefers-reduced-motion:reduce'])assert.ok(c.includes(x),x);
assert.ok(s.includes('Math.abs(dx)<44'));assert.ok(Number(w.match(/APP_BUILD='(\d+)'/)?.[1])>=853);assert.ok(w.includes('/scenes-v840.mjs?v=85300'));console.log('V853 theater selection, seven-slot arc geometry, photo tilt and real detail integration passed');

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {workspaceFor,pagesFor,homeFor} from '../workspace-v104.mjs';

const app=fs.readFileSync(new URL('../app.js',import.meta.url),'utf8');
const section=(start,end)=>app.slice(app.indexOf(start),app.indexOf(end,app.indexOf(start)));

test('Staff cannot acquire Owner or Admin workspace through a stored preference',()=>{
  for(const preference of ['owner','admin','staff','invalid',null]) {
    assert.equal(workspaceFor('staff',preference),'staff');
    assert.equal(homeFor('staff',preference),'lookup');
  }
  for(const page of ['dashboard','sales','pricing','suppliers','receipts','compare','team','discoveries','inventory','admin']) {
    assert.equal(pagesFor('staff','owner').includes(page),false);
  }
});

test('Owner and Admin workspaces remain separate navigation modes',()=>{
  assert.equal(homeFor('owner','owner'),'dashboard');
  assert.equal(homeFor('owner','admin'),'admin');
  assert.ok(pagesFor('owner','owner').includes('sales'));
  assert.equal(pagesFor('owner','admin').includes('sales'),false);
  for(const page of ['products','inventory','receipts','suppliers','compare','team']) {
    assert.ok(pagesFor('owner','admin').includes(page));
  }
});

test('workspace switching and switch control are Owner-only',()=>{
  const switching=section('function switchWorkspace(){','function workspaceSwitch(){');
  const control=section('function workspaceSwitch(){','window.JohairahBrandDirectory');
  assert.match(switching,/if\(!owner\(\)\|\|state\.busy\)return/);
  assert.match(switching,/state\.workspace=next/);
  assert.match(control,/if\(!owner\(\)\)return ''/);
  assert.match(control,/data-workspace-switch/);
});

test('Vite rail components do not retain ignored Next.js client directives',()=>{
  for(const path of ['components/ui/product-rail-gallery.tsx','components/ui/team-lanyard-rail.tsx']) {
    const source=fs.readFileSync(new URL('../'+path,import.meta.url),'utf8');
    assert.doesNotMatch(source,/^\s*["']use client["'];/);
  }
});

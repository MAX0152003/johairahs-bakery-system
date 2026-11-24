import test from 'node:test';
import assert from 'node:assert/strict';
import {workspaceFor,pagesFor,homeFor,operationCounts} from '../workspace-v104.mjs';
test('workspace preference does not grant staff owner access',()=>{assert.equal(workspaceFor('staff','owner'),'staff');assert.equal(workspaceFor('staff','admin'),'staff');assert.equal(homeFor('staff','owner'),'lookup');assert.ok(!pagesFor('staff','owner').includes('dashboard'));});
test('owner switches between different menus without changing role',()=>{assert.equal(homeFor('owner','admin'),'admin');assert.equal(homeFor('owner','owner'),'dashboard');assert.ok(pagesFor('owner','admin').includes('products'));assert.ok(!pagesFor('owner','admin').includes('sales'));assert.ok(pagesFor('owner','owner').includes('sales'));});
test('operations count excludes archived and merged products',()=>{assert.deepEqual(operationCounts({products:[{id:1,active:true},{id:2,active:false},{id:3,merged_into:1}],stock:[{product_id:1,on_hand:2},{product_id:2,on_hand:1}],staffEstimateRecords:[{status:'pending',submission_action:'explicit_staff_estimate'},{status:'pending',submission_action:'preview'}],purchases:[{status:'draft'}],team:[{role:'staff',active:true}]}),{products:1,reviews:1,receipts:1,low:1,staff:1});});

test('owner menu has only five pages and purchasing/team are admin-only navigation',()=>{assert.deepEqual(pagesFor('owner','owner'),['dashboard','sales','pricing','gcash','profile']);for(const p of ['receipts','suppliers','compare','team','discoveries','inventory'])assert.ok(pagesFor('owner','admin').includes(p));});

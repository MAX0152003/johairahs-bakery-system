import test from 'node:test';import assert from 'node:assert/strict';import {gcashStatusTiles,gcashCycleLabel} from '../gcash-v103.js';
const fixture={"received":428000,"claimed_money":300000,"verified_count":3,"fees":6000,"unclaimed":1,"claimed":1,"cycle_start":"2026-11-23T16:00:00Z","cycle_end":"2026-11-28T16:00:00Z"};
test('claimed money replaces verified count',()=>assert.deepEqual(gcashStatusTiles(fixture),[["Total Received Money","₱4,280.00","total"],["Total Claimed Money","₱3,000.00","money"],["Claimed Fees","₱60.00","money"],["Unclaimed",1,"count"],["Claimed",1,"count"]]));
test('zero and missing claimed total',()=>{assert.equal(gcashStatusTiles({...fixture,claimed_money:0})[1][1],'₱0.00');assert.equal(gcashStatusTiles({...fixture,claimed_money:undefined})[1][1],'—');});
test('Philippine cycle boundary',()=>assert.ok(gcashCycleLabel(fixture).includes('Nov 29')));

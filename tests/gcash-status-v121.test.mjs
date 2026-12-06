import test from 'node:test';import assert from 'node:assert/strict';import {gcashStatusTiles,gcashCycleLabel} from '../gcash-v103.js';
const fixture={"received":428000,"unclaimed_amount":28000,"claimed_money":300000,"fees":6000,"unclaimed":1,"claimed":1,"cycle_start":"2026-11-23T16:00:00Z","cycle_end":"2026-11-28T16:00:00Z"};
test('six status cards',()=>assert.deepEqual(gcashStatusTiles(fixture),[["Received · this cycle","₱4,280.00","money"],["Total Unclaimed Money · all cycles","₱280.00","money"],["Total Claimed Money","₱3,000.00","money"],["Claimed Fees","₱60.00","money"],["Unclaimed · this cycle",1,"count"],["Claimed",1,"count"]]));
test('cycle boundary',()=>assert.ok(gcashCycleLabel(fixture).includes('Nov 29')));

import assert from 'node:assert/strict';
import {parseGCashStatement} from '../gcash-v103.js';
const lines1=['GCash Transaction History','Date and Time Description Reference No. Debit Credit Balance','STARTING BALANCE 100.00','2026-11-18 02:10 AM Transfer from sender to recipient 0000000000001 50.00 150.00','2026-11-18 09:42 AM Buy Load 0000000000002 31.00 119.00'];
const lines2=['Date and Time Description Reference No. Debit Credit Balance','Received GCash from bank','2026-11-23 12:32 AM 0000000000003 100.00 219.00','invno:bankreference','ENDING BALANCE 219.00','Total Debit 31.00','Total Credit 150.00'];
const page=(lines,split=false)=>lines.flatMap((str,j)=>(split?str.split(' '):[str]).map((word,k)=>({str:word,transform:[6,0,0,6,60+k*12,720-j*12]})));
for(const split of [false,true]){
 const r=parseGCashStatement([page(lines1,split),page(lines2,split)]);
 assert.equal(r.rows.length,2);assert.equal(r.skipped,1);assert.equal(r.rows[0].ref,'0000000000001');assert.equal(r.rows[1].time,'2026-11-23T00:32');assert.equal(r.rows.reduce((n,r)=>n+Number(r.amount),0),150);
}
const bad=parseGCashStatement([page(lines1),page(lines2.map(s=>s==='Total Credit 150.00'?'Total Credit 151.00':s))]);
assert.equal(bad.rows.length,0);assert.match(bad.warning,/reconciliation failed/);
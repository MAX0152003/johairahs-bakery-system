import assert from 'node:assert/strict';
import {gcashTransactionDetails,receiptScanFields} from '../gcash-v103.js';
const sample="Transaction Details\nTransfer from 09123456789 to\n09987654321\nAmount\n+2,500.00\nDate & Time\nNov 23, 2026 8:34PM\n1234567890123 (0)";
const f=receiptScanFields(sample);assert.equal(f.ref,'1234567890123');assert.equal(f.amount,'2500.00');assert.equal(f.time,'2026-11-23T20:34');assert.equal(f.recipientNumber,'09987654321');assert.equal(gcashTransactionDetails(sample.replace('+2,500.00','-2,500.00')).amount,'');assert.equal(gcashTransactionDetails(sample+'\n2234567890123').ref,'');

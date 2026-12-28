import test from 'node:test';
import assert from 'node:assert/strict';
import {gcashTransactionDetails,receiptScanFields} from '../gcash-v103.js';

const receipt=`Transaction Details
Transaction Reference Number
MBACC2612281201079333452
3
Transaction Name
Fund Transfer to Other Bank via InstaPay from Savings Account
Transaction Date and Time
Monday, December 28, 2026: 12:01:07 PM
Transfer From
SA : 0376660150
Transfer To
GCASH : 09562976775
Recipient Name
johaira h mariano
Amount PHP 1,000.00
Purpose
Pay`;

test('photographed InstaPay details joins a wrapped alphanumeric reference and extracts labeled fields',()=>{
 const parsed=gcashTransactionDetails(receipt);
 assert.equal(parsed.ref,'MBACC26122812010793334523');
 assert.equal(parsed.amount,'1000.00');
 assert.equal(parsed.recipientName,'johaira h mariano');
 assert.equal(parsed.recipientNumber,'09562976775');
 assert.equal(parsed.fromAccount,'0376660150');
 assert.equal(parsed.time,'2026-12-28T12:01:07');
});

test('receipt form mapping keeps the extracted details fields',()=>{
 const parsed=receiptScanFields(receipt);
 assert.equal(parsed.transactionDetails,true);
 assert.equal(parsed.ref,'MBACC26122812010793334523');
 assert.equal(parsed.amount,'1000.00');
 assert.equal(parsed.recipientName,'johaira h mariano');
 assert.equal(parsed.recipientNumber,'09562976775');
 assert.equal(parsed.time,'2026-12-28T12:01:07');
});

test('conflicting references and amounts remain unresolved',()=>{
 const parsed=gcashTransactionDetails(receipt+'\nTransaction Reference Number\nMBACC26122812010793334524\nAmount PHP 900.00');
 assert.equal(parsed.ref,'');
 assert.equal(parsed.amount,'');
});

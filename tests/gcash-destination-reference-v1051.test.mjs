import test from 'node:test';
import assert from 'node:assert/strict';
import {extractTransactionReference,gcashTransactionDetails,receivingComparison} from '../gcash-v103.js';

test('reassembles an alphanumeric InstaPay reference wrapped across OCR lines',()=>{
 const text='Transaction Details\\nTransaction Reference Number\\nMBACC26122101079333452\\n3\\nTransaction Name\\nFund Transfer to Other Bank via InstaPay\\nTransaction Date and Time\\nMonday, December 28, 2026 12:01:07 PM\\nTransfer From\\nSA : 0376660150\\nTransfer To\\nGCASH : 09562976775\\nRecipient Name\\njohaira h mariano\\nAmount\\nPHP 1,000.00';
 assert.equal(extractTransactionReference(text),'MBACC261221010793334523');
 const parsed=gcashTransactionDetails(text);
 assert.equal(parsed.ref,'MBACC261221010793334523');
 assert.equal(parsed.recipientNumber,'09562976775');
 assert.equal(parsed.amount,'1000.00');
});

test('does not guess a reference when complete OCR candidates conflict',()=>{
 const text='Transaction Reference Number\\nMBACC261221010793334523\\nTransaction Reference Number\\nMBACC261221010793334524';
 assert.equal(extractTransactionReference(text),'');
});

test('compares normalized destination numbers against the configured receiving account',()=>{
 assert.equal(receivingComparison('09562976775','09562676775'),'mismatch');
 assert.equal(receivingComparison('+63 956 267 6775','09562676775'),'match');
 assert.equal(receivingComparison('','09562676775'),'unknown');
});

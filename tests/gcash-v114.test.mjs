import test from 'node:test';import assert from 'node:assert/strict';import {gcashPage} from '../gcash-v103.js';
test('optional recipient checks and manual reference workflow',()=>{const html=gcashPage(false);assert.ok(html.includes('Recipient GCash number on receipt'));assert.ok(!/name="time"[^>]*required/.test(html));assert.ok(!/name="recipientNumber"[^>]*required/.test(html));});

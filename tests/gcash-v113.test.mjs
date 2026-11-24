import test from 'node:test';import assert from 'node:assert/strict';import {gcashPage} from '../gcash-v103.js';
test('receipt contact is supplemental',()=>{const html=gcashPage(false);assert.ok(html.includes('Sender / receipt contact number'));assert.ok(!html.includes('gcRecipientWarning'));assert.ok(!/name="time"[^>]*required/.test(html));});

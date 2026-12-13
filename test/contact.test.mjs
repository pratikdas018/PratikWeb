import assert from 'node:assert/strict';
import test from 'node:test';
import { CONTACT_EMAIL, contactMailto, contactTemplateParams, contactDeliveryError, validateContact } from '../src/lib/contact.js';

test('contact payload keeps the visitor reply address and fixed portfolio inbox', () => {
  const params = contactTemplateParams({ name: '  Ada  ', email: ' ada@example.com ', message: '  Let us talk.  ' });
  assert.equal(params.to_email, CONTACT_EMAIL);
  assert.equal(params.reply_to, 'ada@example.com');
  assert.equal(params.from_email, CONTACT_EMAIL);
  assert.equal(params.email, CONTACT_EMAIL);
  assert.equal(params.user_name, 'Ada');
  assert.equal(params.message, 'Let us talk.');
  assert.equal(params.subject, 'Portfolio enquiry from Ada');
});

test('contact validation rejects malformed and oversized inputs', () => {
  const valid = { name: 'Ada', email: 'ada@example.com', message: 'A project opportunity.' };
  assert.equal(validateContact(valid), '');
  assert.match(validateContact({ ...valid, name: ' ' }), /name/);
  assert.match(validateContact({ ...valid, email: 'invalid' }), /email/);
  assert.match(validateContact({ ...valid, message: 'short' }), /message/);
  assert.match(validateContact({ ...valid, message: 'x'.repeat(5001) }), /message/);
});

test('provider and network failures have safe visitor messages', () => {
  assert.match(contactDeliveryError({ status: 412, text: 'Gmail_API: Invalid grant. Please reconnect your Gmail account' }), /mail service needs reconnection/);
  assert.match(contactDeliveryError({ status: 429, text: 'quota' }), /wait a moment/);
  assert.match(contactDeliveryError(new TypeError('Failed to fetch')), /Could not reach/);
});

test('failed delivery can open a prefilled email with the complete message', () => {
  const url = new URL(contactMailto({ name: 'Ada', email: 'ada@example.com', message: 'Hello & welcome!\nA second line.' }));
  assert.equal(url.protocol, 'mailto:');
  assert.equal(url.pathname, CONTACT_EMAIL);
  assert.equal(url.searchParams.get('subject'), 'Portfolio enquiry from Ada');
  assert.match(url.searchParams.get('body'), /Hello & welcome!\nA second line/);
  assert.match(url.searchParams.get('body'), /Reply to: ada@example.com/);
});

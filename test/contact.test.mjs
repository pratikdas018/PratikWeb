import assert from 'node:assert/strict';
import test from 'node:test';
import { CONTACT_EMAIL, contactMailto, contactTemplateParams } from '../src/lib/contact.js';

test('contact payload keeps the visitor reply address and fixed portfolio inbox', () => {
  const params = contactTemplateParams({ name: '  Ada  ', email: ' ada@example.com ', message: '  Let us talk.  ' });
  assert.equal(params.to_email, CONTACT_EMAIL);
  assert.equal(params.reply_to, 'ada@example.com');
  assert.equal(params.user_name, 'Ada');
  assert.equal(params.message, 'Let us talk.');
  assert.equal(params.subject, 'Portfolio enquiry from Ada');
});

test('failed delivery can open a prefilled email with the complete message', () => {
  const url = new URL(contactMailto({ name: 'Ada', email: 'ada@example.com', message: 'Hello & welcome!\nA second line.' }));
  assert.equal(url.protocol, 'mailto:');
  assert.equal(url.pathname, CONTACT_EMAIL);
  assert.equal(url.searchParams.get('subject'), 'Portfolio enquiry from Ada');
  assert.match(url.searchParams.get('body'), /Hello & welcome!\nA second line/);
  assert.match(url.searchParams.get('body'), /Reply to: ada@example.com/);
});

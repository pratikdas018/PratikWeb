import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { resolveAssistantApiUrl } from '../src/lib/assistantConfig.js';

test('production uses an HTTPS Render API URL and normalizes common settings', () => {
  const expected = 'https://portfolio-assistant-backend-z9me.onrender.com/api';
  for (const value of [expected, expected + '/', '  ' + expected + ' ', 'https://portfolio-assistant-backend-z9me.onrender.com']) assert.equal(resolveAssistantApiUrl(value, { production: true }), expected);
});
test('production builds reject missing, relative, insecure and malformed API settings', () => {
  for (const value of [undefined, '', '/api', 'http://example.com/api', 'https://example.com/wrong', 'https://secret@example.com/api', 'https://example.com/api?token=secret', 'javascript:alert(1)']) assert.throws(() => resolveAssistantApiUrl(value, { production: true }));
  assert.equal(resolveAssistantApiUrl(undefined), '/api');
  assert.equal(resolveAssistantApiUrl('http://localhost:8080/'), 'http://localhost:8080/api');
});
test('Vercel deployment settings use the verified build and preserve microphone access', async () => {
  const config = JSON.parse(await fs.readFile(new URL('../vercel.json', import.meta.url), 'utf8'));
  assert.equal(config.buildCommand, 'npm run verify'); assert.equal(config.outputDirectory, 'dist');
  const headers = config.headers.find((item) => item.source === '/(.*)').headers;
  assert.equal(headers.find((item) => item.key === 'X-Content-Type-Options').value, 'nosniff');
  assert.match(headers.find((item) => item.key === 'Permissions-Policy').value, /microphone=\(self\)/);
});
test('published resume, portrait, favicon and canonical URL exist', async () => {
  const resume = await fs.readFile(new URL("../public/pratik's Resume.pdf", import.meta.url));
  assert.equal(resume.subarray(0, 4).toString(), '%PDF');
  for (const name of ['profile.jpg', 'logo.jpg']) assert.ok((await fs.stat(new URL('../public/' + name, import.meta.url))).size > 0);
  const html = await fs.readFile(new URL('../index.html', import.meta.url), 'utf8');
  assert.ok(html.includes('https://pratik-web.vercel.app/'));
});

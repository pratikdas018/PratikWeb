// Checks public deployment endpoints without generating AI responses or speech.
import assert from 'node:assert/strict';
const frontend = 'https://pratik-web.vercel.app';
const backend = 'https://portfolio-assistant-backend-z9me.onrender.com';
let failures = 0;
const check = async (name, run) => {
  try { await run(); console.log(`PASS ${name}`); }
  catch (error) { failures++; console.error(`FAIL ${name}: ${error.message}`); }
};
const request = (path, options = {}) => fetch(`${backend}${path}`, { ...options, headers: { Origin: frontend, ...options.headers }, signal: AbortSignal.timeout(45000) });

await check('Vercel page and resume are online', async () => {
  const page = await fetch(frontend, { signal: AbortSignal.timeout(45000) }); assert.equal(page.status, 200);
  const html = await page.text(); assert.match(html, /Pratik Chandra Das/);
  assert.equal(page.headers.get('x-content-type-options'), 'nosniff', 'Deploy the Vercel security-header configuration');
  const resume = await fetch(`${frontend}/pratik's%20Resume.pdf`, { signal: AbortSignal.timeout(45000) });
  assert.equal(resume.status, 200);
  const bytes = new Uint8Array(await resume.arrayBuffer()); assert.equal(new TextDecoder().decode(bytes.slice(0, 4)), '%PDF');
});
await check('Vercel serves the current voice-enabled frontend', async () => {
  const html = await (await fetch(frontend, { signal: AbortSignal.timeout(45000) })).text();
  const script = html.match(/src="(\/assets\/[^\"]+\.js)"/);
  assert.ok(script, 'No Vite entry script found');
  const entry = await (await fetch(`${frontend}${script[1]}`, { signal: AbortSignal.timeout(45000) })).text();
  const assistant = entry.match(/PortfolioAssistant-[a-zA-Z0-9_-]+\.js/);
  assert.ok(assistant, 'No assistant bundle found');
  const code = await (await fetch(`${frontend}/assets/${assistant[0]}`, { signal: AbortSignal.timeout(45000) })).text();
  assert.ok(code.includes('/voice/speak') && code.includes('Finish & answer'), 'Frontend still serves an older assistant; redeploy Vercel');
});
await check('Render runs the current snapshot-based release', async () => {
  const response = await request('/api/health'); assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.knowledge?.status, 'ready', 'Old release or unavailable portfolio snapshot; redeploy the backend');
  assert.equal(body.knowledge.projects, 9);
  assert.equal(body.providers?.gemini, 'configured', 'Set GEMINI_API_KEY in Render');
  assert.equal(body.providers?.deepgram, 'configured', 'Set DEEPGRAM_API_KEY in Render');
  assert.equal(response.headers.get('access-control-allow-origin'), frontend);
});
await check('Render suggestions use algoloom', async () => {
  const response = await request('/api/suggestions'); assert.equal(response.status, 200);
  const { suggestions } = await response.json(); assert.ok(suggestions.some((item) => item.includes('algoloom')), 'Old suggestions; redeploy the backend');
});
await check('Vercel can preflight chat and voice requests', async () => {
  for (const path of ['/api/chat', '/api/voice/speak', '/api/voice/transcribe']) {
    const response = await request(path, { method: 'OPTIONS', headers: { 'Access-Control-Request-Method': 'POST', 'Access-Control-Request-Headers': 'content-type' } });
    assert.equal(response.status, 204); assert.equal(response.headers.get('access-control-allow-origin'), frontend);
  }
});
await check('Chat and natural speech routes validate requests without calling providers', async () => {
  for (const path of ['/api/chat', '/api/voice/speak']) {
    const response = await request(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
    assert.equal(response.status, 400, `${path} must exist and reject an empty request`);
  }
});
await check('Unapproved website origins are rejected', async () => {
  const response = await request('/api/suggestions', { headers: { Origin: 'https://untrusted.example' } });
  assert.equal(response.status, 403); assert.equal(response.headers.get('access-control-allow-origin'), null);
});
if (failures) { console.error(`${failures} deployment checks failed. Local files do not update hosted services until you push and redeploy both repositories.`); process.exitCode = 1; }
else console.log('Public deployment checks passed. Test the actual microphone, speakers, and one AI explanation on your own device.');

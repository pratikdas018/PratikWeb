// Local browser regression review. All speech providers and API responses are mocked.
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import http from 'node:http';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
import { PORTFOLIO } from '../src/data/portfolio.js';
import { answerPortfolioQuestion, sourcesForContext, voicePortfolioAnswer } from '../src/lib/portfolioKnowledge.js';

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const root = path.resolve(process.env.REVIEW_DIST_PATH || 'dist-review');
const temporary = await fs.mkdtemp(path.join(os.tmpdir(), 'pratik-assistant-review-'));
const requests = []; let behavior = 'ok'; let transcriptions = 0;
const speechRequests = []; let speechBehavior = 'ok';
const event = (name, payload) => `event: ${name}\r\ndata: ${JSON.stringify(payload)}\r\n\r\n`;
const server = http.createServer(async (req, res) => {
  try {
    if (req.url === '/api/suggestions') { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify({ suggestions: ['His CGPA?', 'Explain algoloom'] })); return; }
    if (req.url === '/api/voice/transcribe') { for await (const _chunk of req) { /* Consume audio. */ } transcriptions++; res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify({ transcript: 'His CGPA?' })); return; }
    if (req.url === '/api/voice/speak') {
      let raw = ''; for await (const chunk of req) raw += chunk;
      speechRequests.push(JSON.parse(raw));
      if (speechBehavior === 'failure') { res.writeHead(503); res.end('{}'); return; }
      const respond = () => { res.setHeader('Content-Type', 'audio/mpeg'); res.end(Buffer.from([73, 68, 51, 1, 2, 3])); };
      if (speechBehavior === 'slow') { const timer = setTimeout(respond, 700); res.once('close', () => clearTimeout(timer)); }
      else respond();
      return;
    }
    if (req.url === '/api/chat') {
      let raw = ''; for await (const chunk of req) raw += chunk;
      const body = JSON.parse(raw); requests.push(body);
      if (behavior === 'offline') { res.writeHead(503); res.end('{}'); return; }
      const result = answerPortfolioQuestion(body.message, body.history, PORTFOLIO, { fallback: true });
      const documents = sourcesForContext(result.context, PORTFOLIO);
      const metadata = { answerMode: 'portfolio', sources: documents.map(({ source, title }) => ({ source, title })), projectCards: documents.flatMap((doc) => doc.project ? [doc.project] : []) };
      const answer = body.mode === 'voice' ? voicePortfolioAnswer(result, PORTFOLIO) : result.answer;
      res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8' });
      res.write(event('metadata', metadata));
      if (behavior === 'slow') {
        const timer = setTimeout(() => res.end(event('delta', { text: 'STALE ANSWER' }) + event('done', metadata)), 900);
        res.once('close', () => clearTimeout(timer)); return;
      }
      if (behavior === 'truncated') { res.end(event('delta', { text: 'INCOMPLETE STREAM' })); return; }
      res.end(event('delta', { text: answer }) + event('done', metadata)); return;
    }
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    const filename = path.resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname));
    if (!filename.startsWith(root + path.sep)) { res.writeHead(403); res.end(); return; }
    const data = await fs.readFile(filename);
    const type = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp' }[path.extname(filename)] || 'application/octet-stream';
    res.setHeader('Content-Type', type); res.end(data);
  } catch { res.writeHead(404); res.end(); }
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
const chromePath = process.env.CHROME_PATH || (process.platform === 'win32' ? 'C:/Program Files/Google/Chrome/Application/chrome.exe' : '/usr/bin/google-chrome');
const chrome = spawn(chromePath, ['--headless=new', '--disable-gpu', '--disable-dev-shm-usage', '--no-first-run', '--no-default-browser-check', '--remote-debugging-port=0', `--user-data-dir=${temporary}`, 'about:blank'], { windowsHide: true, stdio: 'ignore' });
let chromeError;
chrome.on('error', (error) => { chromeError = error; });
let socket;
const pending = new Map(); let id = 0; let session; const exceptions = [];
const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
  const requestId = ++id;
  const timer = setTimeout(() => { pending.delete(requestId); reject(new Error(`CDP timeout: ${method}`)); }, 10000);
  pending.set(requestId, { resolve, reject, timer });
  socket.send(JSON.stringify({ id: requestId, method, params, ...(sessionId ? { sessionId } : {}) }));
});
const call = (method, params = {}) => send(method, params, session);
const evaluate = async (expression) => {
  const result = await call('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
  return result.result.value;
};
const waitFor = async (expression) => {
  for (let attempt = 0; attempt < 100; attempt++) { if (await evaluate(expression)) return; await delay(50); }
  throw new Error(`UI condition failed: ${expression}`);
};
const click = async (selector) => evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`);
const submit = async (text) => {
  await evaluate(`(() => {const el=document.querySelector('#assistant-input');Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(el,${JSON.stringify(text)});el.dispatchEvent(new Event('input',{bubbles:true}));})()`);
  await waitFor(`!document.querySelector('[aria-label="Send message"]').disabled`);
  await click('[aria-label="Send message"]');
};
const text = () => evaluate(`document.querySelector('.assistant-panel').innerText`);
const mocks = `
window.__speech=[];window.__deliveries=[];window.__recognitionStarts=0;window.__tracksStopped=0;window.__micMode='ok';window.__audioPlays=[];window.__audioPauses=0;window.__holdAudio=false;window.__blockAudio=false;window.__revokedUrls=0;
const revoke=URL.revokeObjectURL.bind(URL);URL.revokeObjectURL=(url)=>{window.__revokedUrls++;revoke(url);};
window.Audio=class{constructor(src){this.src=src;this.playbackRate=1;}play(){if(window.__blockAudio)return Promise.reject(new DOMException('Autoplay blocked','NotAllowedError'));window.__audioPlays.push({src:this.src,rate:this.playbackRate});if(!window.__holdAudio)this.timer=setTimeout(()=>this.onended?.(),100);return Promise.resolve();}pause(){window.__audioPauses++;clearTimeout(this.timer);}removeAttribute(){}};
class Recognition {start(){window.__recognition=this;window.__recognitionStarts++;}stop(){queueMicrotask(()=>this.onend?.());}abort(){}emit(text,final){const r=[{transcript:text}];r.isFinal=final;this.onresult?.({results:[r]});}end(){this.onend?.();}error(value){this.onerror?.({error:value});}}
window.SpeechRecognition=Recognition;
window.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};
Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{getVoices:()=>[{name:'Local English',lang:'en-IN'},{name:'Microsoft Natural English',lang:'en-US'}],cancel(){},speak(utterance){window.__speech.push(utterance.text);window.__deliveries.push({rate:utterance.rate,pitch:utterance.pitch,voice:utterance.voice?.name});setTimeout(()=>utterance.onend?.(),10);}}});
Object.defineProperty(navigator,'mediaDevices',{configurable:true,value:{async getUserMedia(){if(window.__micMode==='denied')throw new DOMException('Denied','NotAllowedError');if(window.__micMode==='pending')await new Promise(r=>window.__resolveMic=r);return{getTracks:()=>[{stop(){window.__tracksStopped++;}}]};}}});
window.MediaRecorder=class{static isTypeSupported(){return true;}constructor(stream,options){window.__recorder=this;this.mimeType=options?.mimeType||'audio/webm';this.state='inactive';}start(){this.state='recording';}stop(){this.state='inactive';queueMicrotask(()=>{this.ondataavailable?.({data:new Blob(['mock audio'],{type:this.mimeType})});this.onstop?.();});}};
`;
try {
  let port;
  for (let attempt = 0; attempt < 80; attempt++) { if (chromeError) throw new Error(`Chrome could not start. Set CHROME_PATH to its executable. ${chromeError.code}`); try { port = (await fs.readFile(path.join(temporary, 'DevToolsActivePort'), 'utf8')).split('\n'); break; } catch { await delay(100); } }
  if (!port) throw new Error('Chrome did not start');
  socket = new WebSocket(`ws://127.0.0.1:${port[0]}${port[1]}`);
  await new Promise((resolve, reject) => { socket.addEventListener('open', resolve, { once: true }); socket.addEventListener('error', reject, { once: true }); });
  socket.addEventListener('message', ({ data }) => {
    const message = JSON.parse(data);
    if (message.id) { const task = pending.get(message.id); if (task) { clearTimeout(task.timer); pending.delete(message.id); if (message.error) task.reject(new Error(message.error.message)); else task.resolve(message.result); } }
    if (message.method === 'Runtime.exceptionThrown') exceptions.push(message.params.exceptionDetails.text);
    if (message.method === 'Fetch.requestPaused') {
      const url = message.params.request.url;
      const method = url.startsWith(origin) || url.startsWith('data:') ? 'Fetch.continueRequest' : 'Fetch.failRequest';
      send(method, { requestId: message.params.requestId, ...(method === 'Fetch.failRequest' ? { errorReason: 'BlockedByClient' } : {}) }, message.sessionId).catch(() => {});
    }
  });
  const target = await send('Target.createTarget', { url: 'about:blank' });
  session = (await send('Target.attachToTarget', { targetId: target.targetId, flatten: true })).sessionId;
  await call('Page.enable'); await call('Runtime.enable'); await call('Fetch.enable', { patterns: [{ urlPattern: '*' }] });
  await call('Page.addScriptToEvaluateOnNewDocument', { source: mocks });
  await call('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
  await call('Page.navigate', { url: origin });
  await waitFor(`!!document.querySelector('.assistant-launcher')`);
  assert.equal(await evaluate(`(()=>{const sections=Array.from(document.querySelectorAll('main > section[id]')).map(section=>section.id);return sections.indexOf('experience')<sections.indexOf('projects');})()`), true);
  const previousTheme = await evaluate('document.documentElement.dataset.theme');
  await click('.theme-toggle');
  await waitFor(`document.documentElement.dataset.theme!==${JSON.stringify(previousTheme)}`);
  const savedTheme = await evaluate('document.documentElement.dataset.theme');
  await call('Page.reload'); await waitFor(`!!document.querySelector('.assistant-launcher')`);
  assert.equal(await evaluate('document.documentElement.dataset.theme'), savedTheme);
  if (savedTheme === 'dark') await click('.theme-toggle');
  console.log('PASS experience priority and persistent light/dark themes');
  await evaluate(`Array.from(document.querySelectorAll('.project-filters button')).find(button=>button.innerText==='Desktop').click()`);
  await waitFor(`document.querySelectorAll('.work-card').length===2`);
  await evaluate(`(()=>{const input=document.querySelector('.project-search input');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,'SnapScroll');input.dispatchEvent(new Event('input',{bubbles:true}));})()`);
  await waitFor(`document.querySelectorAll('.work-card').length===1`);
  await click('.project-artwork-button'); await waitFor(`!!document.querySelector('[aria-modal="true"]')`);
  assert.match(await evaluate(`document.querySelector('#case-study-title').innerText`), /SnapScroll/);
  await call('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
  await call('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
  await waitFor(`!document.querySelector('[aria-modal="true"]')`);
  await evaluate(`(()=>{const input=document.querySelector('.project-search input');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,'no-such-project');input.dispatchEvent(new Event('input',{bubbles:true}));})()`);
  await waitFor(`!!document.querySelector('.project-empty')`); await click('.project-empty button');
  await waitFor(`document.querySelectorAll('.work-card').length===9`);
  console.log('PASS project filtering, search, empty state and keyboard-accessible case studies');
  assert.equal(await evaluate(`document.querySelector('.contact-form').checkValidity()`), false);
  const pdf = await evaluate(`fetch("/pratik's Resume.pdf").then(response=>response.arrayBuffer()).then(buffer=>new TextDecoder().decode(buffer.slice(0,4)))`);
  assert.equal(pdf, '%PDF');
  console.log('PASS contact validation and downloadable resume');
  await call('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await click('[aria-label="Open navigation"]'); await waitFor(`!!document.querySelector('#mobile-navigation')`);
  assert.match(await evaluate(`document.querySelector('#mobile-navigation a').innerText`), /Experience/);
  await click('#mobile-navigation a'); await waitFor(`!document.querySelector('#mobile-navigation')`);
  assert.equal(await evaluate('document.documentElement.scrollWidth<=window.innerWidth'), true);
  await call('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
  await evaluate('window.scrollTo(0,0)');
  console.log('PASS mobile navigation and responsive page layout');
  await click('.assistant-launcher'); await waitFor(`!!document.querySelector('#assistant-input')`);
  await submit('His CGPA?'); await waitFor(`document.querySelector('[role="log"]').innerText.includes('7.52')`);
  assert.equal(requests.at(-1).mode, 'chat');
  console.log('PASS typed chat uses confirmed CGPA');
  await submit('Explain SnapScroll'); await waitFor(`document.querySelector('[role="log"]').innerText.includes('WPF')`);
  await submit('What is its tech stack?'); await waitFor(`!document.querySelector('[aria-label="Send message"]').disabled || document.querySelector('[role="log"]').getAttribute('aria-busy')==='false'`);
  assert.ok(requests.at(-1).history.some((item) => item.content === 'Explain SnapScroll'));
  assert.match(await text(), /SnapScroll is built with/);
  console.log('PASS project follow-up preserves conversation context');
  await click('.assistant-tabs button:nth-child(2)');
  let count = requests.length;
  await click('[aria-label="Start voice recording"]');
  await evaluate(`window.__recognition.emit('What is his',false);window.__recognition.end()`);
  await delay(350);
  assert.ok(await evaluate(`!!document.querySelector('[aria-label="Finish question"]')`));
  assert.equal(requests.length, count);
  await click('[aria-label="Finish question"]');
  await waitFor(`document.querySelector('.assistant-error')?.innerText.includes('end of your question')`);
  assert.equal(requests.length, count);
  console.log('PASS pauses resume listening, and unfinished speech never submits');
  const starts = await evaluate('window.__recognitionStarts');
  const speechCount = await evaluate('window.__speech.length');
  await click('[aria-label="Start voice recording"]');
  assert.ok(await evaluate('window.__recognition.continuous'));
  await evaluate(`window.__recognition.emit('His internship',true);window.__recognition.end()`);
  await waitFor(`window.__recognitionStarts>=${starts + 2}`);
  assert.equal(requests.length, count);
  assert.equal(await evaluate('window.__speech.length'), speechCount);
  await evaluate(`window.__recognition.emit('dates?',true)`);
  await delay(150); assert.equal(requests.length, count);
  assert.ok(!(await text()).includes('The answer'));
  await call('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await delay(150);
  assert.equal(await evaluate(`(()=>{const finish=document.querySelector('.voice-finish').getBoundingClientRect();const panel=document.querySelector('.assistant-panel').getBoundingClientRect();return finish.bottom<panel.bottom&&finish.top>panel.top;})()`), true);
  const listeningScreenshot = await call('Page.captureScreenshot', { format: 'png' });
  await fs.writeFile(path.join(temporary, 'voice-listening-mobile.png'), Buffer.from(listeningScreenshot.data, 'base64'));
  await call('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
  await evaluate(`const finish=document.querySelector('[aria-label="Finish question"]');finish.click();finish.click();`);
  await waitFor(`document.querySelector('.voice-response')?.innerText.includes('April 2025 to June 2026')`);
  await waitFor(`window.__audioPlays.length>0`);
  assert.equal(requests.length, count + 1); assert.equal(requests.at(-1).mode, 'voice');
  assert.equal(requests.at(-1).message, 'His internship dates?');
  assert.doesNotMatch(speechRequests.at(-1).text, /https?:|\*\*/);
  assert.equal(speechRequests.at(-1).style, 'lively');
  assert.equal(await evaluate('window.__audioPlays.at(-1).rate'), 1);
  assert.equal(await evaluate('window.__speech.length'), 0);
  console.log('PASS complete multi-part question sends once, only after Finish, and uses neural audio');
  await click('.voice-style button:nth-child(2)');
  await evaluate(`Array.from(document.querySelectorAll('button')).find(b=>b.innerText.includes('Play again')).click()`);
  await waitFor(`window.__audioPlays.length>1`);
  assert.equal(speechRequests.at(-1).style, 'calm');
  await waitFor(`document.querySelector('.voice-heading h4').innerText!="Here's the story"`);
  const cachedRequests = speechRequests.length;
  const plays = await evaluate('window.__audioPlays.length');
  await evaluate(`Array.from(document.querySelectorAll('button')).find(b=>b.innerText.includes('Play again')).click()`);
  await waitFor(`window.__audioPlays.length>${plays}`);
  assert.equal(speechRequests.length, cachedRequests);
  console.log('PASS Calm voice selection and cached instant replay');
  count = requests.length;
  await click('[aria-label="Start voice recording"]');
  await evaluate(`window.__recognition.onresult({results:[Object.assign([{transcript:'What is his'}],{isFinal:true}),Object.assign([{transcript:'CGPA?'}],{isFinal:true})]})`);
  await delay(100); assert.equal(requests.length, count);
  await click('.voice-finish');
  await waitFor(`document.querySelector('.voice-response')?.innerText.includes('7.52')`);
  assert.equal(requests.at(-1).message, 'What is his CGPA?');
  console.log('PASS continuous recognition joins all finalized sentences before sending');
  count = requests.length;
  await click('[aria-label="Start voice recording"]'); await evaluate(`window.__recognition.error('network')`);
  await waitFor(`document.querySelector('.assistant-voice h4').innerText==='Listening to you'`);
  assert.equal(transcriptions, 0); assert.equal(requests.length, count);
  await click('[aria-label="Finish question"]');
  await waitFor(`document.querySelector('.voice-response')?.innerText.includes('7.52')`);
  assert.equal(transcriptions, 1); assert.equal(requests.length, count + 1);
  await waitFor(`window.__audioPlays.length>2`);
  assert.ok(await evaluate('window.__tracksStopped>0'));
  console.log('PASS recognition failure falls back to recording and releases microphone');
  count = requests.length;
  await click('[aria-label="Start voice recording"]'); await evaluate(`window.__recognition.error('network')`);
  await waitFor(`document.querySelector('.assistant-voice h4').innerText==='Listening to you'`);
  await evaluate(`window.__recorder.stop()`);
  await waitFor(`document.querySelector('.assistant-error')?.innerText.includes('ended early')`);
  assert.equal(transcriptions, 1); assert.equal(requests.length, count);
  console.log('PASS unexpected recorder stop cannot trigger transcription or an answer');
  await evaluate(`window.__micMode='pending'`);
  const stoppedTracks = await evaluate('window.__tracksStopped');
  await click('[aria-label="Start voice recording"]'); await evaluate(`window.__recognition.error('network')`);
  await waitFor(`typeof window.__resolveMic==='function'`);
  await evaluate(`Array.from(document.querySelectorAll('.voice-turn-actions button')).find(b=>b.innerText==='Cancel').click();window.__resolveMic();window.__micMode='ok'`);
  await waitFor(`window.__tracksStopped>${stoppedTracks}`);
  assert.equal(requests.length, count);
  console.log('PASS cancelling pending microphone permission releases late audio tracks');
  speechBehavior = 'failure';
  await click('[aria-label="Start voice recording"]');
  await evaluate(`window.__recognition.emit('Does he know PostgreSQL?',true)`);
  await click('.voice-finish');
  await waitFor(`window.__deliveries.length>0`);
  const fallback = await evaluate('window.__deliveries.at(-1)');
  assert.equal(fallback.rate, 0.96); assert.equal(fallback.voice, 'Microsoft Natural English');
  console.log('PASS neural service failure falls back to device speech');
  speechBehavior = 'slow';
  const audioBeforeCancel = await evaluate('window.__audioPlays.length');
  await click('[aria-label="Start voice recording"]');
  await evaluate(`window.__recognition.emit('What is his name?',true)`);
  await click('.voice-finish');
  await waitFor(`document.querySelector('.voice-heading h4').innerText==='Getting your voice reply ready'`);
  await click('[aria-label="Close assistant"]'); await delay(800);
  assert.equal(await evaluate('window.__audioPlays.length'), audioBeforeCancel);
  await click('.assistant-launcher');
  console.log('PASS closing during speech generation prevents late playback');
  speechBehavior = 'ok';
  await evaluate(`window.__holdAudio=true`);
  const beforeInterrupt = await evaluate('window.__audioPlays.length');
  await click('[aria-label="Start voice recording"]'); await evaluate(`window.__recognition.emit('What is his role?',true)`); await click('.voice-finish');
  await waitFor(`window.__audioPlays.length>${beforeInterrupt}`);
  const pauses = await evaluate('window.__audioPauses');
  await click('[aria-label="Start voice recording"]');
  assert.ok(await evaluate(`window.__audioPauses>${pauses}`));
  await evaluate(`window.__holdAudio=false`);
  await evaluate(`Array.from(document.querySelectorAll('.voice-turn-actions button')).find(b=>b.innerText==='Cancel').click()`);
  console.log('PASS starting a new question immediately stops neural playback');
  await evaluate(`window.__blockAudio=true`);
  const beforeBlocked = await evaluate('window.__audioPlays.length');
  const deviceBeforeBlocked = await evaluate('window.__deliveries.length');
  await click('[aria-label="Start voice recording"]'); await evaluate(`window.__recognition.emit('Where is he based?',true)`); await click('.voice-finish');
  await waitFor(`document.querySelector('.assistant-error')?.innerText.includes('Tap Play again')`);
  const requestsBeforeReplay = speechRequests.length;
  assert.equal(await evaluate('window.__deliveries.length'), deviceBeforeBlocked);
  await evaluate(`window.__blockAudio=false;Array.from(document.querySelectorAll('button')).find(b=>b.innerText.includes('Play again')).click()`);
  await waitFor(`window.__audioPlays.length>${beforeBlocked}`);
  assert.equal(speechRequests.length, requestsBeforeReplay);
  console.log('PASS autoplay restrictions show a replay action and reuse generated audio');
  await click('[aria-label="Start voice recording"]'); await evaluate(`window.__recognition.error('not-allowed')`);
  await waitFor(`document.querySelector('.assistant-error')?.innerText.includes('permission')`);
  await click('.assistant-tabs button:first-child'); await submit('Does he know PostgreSQL?');
  await waitFor(`document.querySelector('[role="log"]').innerText.includes('Yes. PostgreSQL')`);
  console.log('PASS denied microphone leaves text chat usable');
  behavior = 'slow'; await submit('Explain algoloom'); await waitFor(`document.querySelector('[role="log"]').getAttribute('aria-busy')==='true'`);
  await click('[aria-label="Clear chat"]'); await delay(1000);
  assert.doesNotMatch(await text(), /STALE ANSWER|algoloom is built/);
  assert.equal(await evaluate(`document.querySelector('[role="log"]').getAttribute('aria-busy')`), 'false');
  console.log('PASS clearing an active reply cancels it without stale content');
  behavior = 'truncated'; await submit('His CGPA?');
  await waitFor(`document.querySelector('[role="log"]').innerText.includes('Saved portfolio facts')`);
  assert.match(await text(), /7\.52/); assert.doesNotMatch(await text(), /INCOMPLETE STREAM/);
  console.log('PASS interrupted stream falls back to complete local facts');
  behavior = 'offline'; await submit('Explain Drop Day');
  await waitFor(`document.querySelector('[role="log"]').innerText.includes('Zustand')`);
  console.log('PASS offline backend retains all project information');
  await call('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await delay(250);
  assert.equal(await evaluate(`document.documentElement.scrollWidth<=window.innerWidth`), true);
  const screenshot = await call('Page.captureScreenshot', { format: 'png' });
  await fs.writeFile(path.join(temporary, 'assistant-mobile.png'), Buffer.from(screenshot.data, 'base64'));
  if (await evaluate(`document.documentElement.dataset.theme!=='dark'`)) await click('.theme-toggle');
  await waitFor(`document.documentElement.classList.contains('dark')&&!document.documentElement.classList.contains('light')`);
  const darkScreenshot = await call('Page.captureScreenshot', { format: 'png' });
  await fs.writeFile(path.join(temporary, 'assistant-mobile-dark.png'), Buffer.from(darkScreenshot.data, 'base64'));
  assert.deepEqual(exceptions, []);
  console.log('PASS mobile layout, both themes, and no browser exceptions');
  console.log(`Screenshots: ${temporary}`);
} finally {
  socket?.close(); chrome.kill(); server.closeAllConnections(); await new Promise((resolve) => server.close(resolve));
}

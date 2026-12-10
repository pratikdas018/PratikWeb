import test from 'node:test';
import assert from 'node:assert/strict';
import { PORTFOLIO } from '../src/data/portfolio.js';
import { answerPortfolioQuestion, analyzeQuestion, projectName, portfolioDocuments, toSpeechText, voicePortfolioAnswer, OUT_OF_SCOPE } from '../src/lib/portfolioKnowledge.js';
import { readAssistantStream } from '../src/services/assistantStream.js';
import { selectSpeechVoice, splitSpeech, VOICE_STYLES } from '../src/lib/speechReply.js';

const answer = (question, history = []) => answerPortfolioQuestion(question, history, PORTFOLIO, { fallback: true }).answer;
const cases = [
  ['Who is Pratik?', /Pratik Chandra Das/],
  ['What is his name?', /^Pratik Chandra Das$/],
  ['What is his role?', /Full Stack Developer/],
  ['When did he graduate?', /2022.*2026/],
  ['What are his achievements?', /80%[\s\S]*95%/],
  ['How did he improve the Chrome extension?', /80%/],
  ['What can he bring to our team?', /AIKING SOLUTIONS/],
  ['His portfolio website?', /pratik-web.vercel.app/],
  ['Tell me all about him', /7\.52/],
  ['What is his CGPA?', /7\.52/],
  ['Where did he study?', /Institute|University|College/i],
  ['Education', /2022.*2026/],
  ['What is his email?', /developedwithpratik@gmail\.com/],
  ['Phone', /6294327566/],
  ['Where is he based?', /Kolkata/],
  ['His LinkedIn?', /linkedin\.com\/in\/pratik018/],
  ['His GitHub profile?', /github\.com\/pratikdas018/],
  ['Resume', /Resume\.pdf/],
  ['What is his internship period?', /April 2025 - June 2026/],
  ['When did he work at AIKING?', /April 2025 - June 2026/],
  ['What did he do at his internship?', /Chrome extension/],
  ['Is he available for remote work?', /remote/i],
  ['Certifications', /Zscaler/i],
  ['Does he know PostgreSQL?', /Yes\. PostgreSQL/],
  ['Does he have experience with React?', /Yes\. React/],
  ['Does he have experience in Node.js?', /Yes\. Node/],
  ['Does Pratik know C++?', /Yes\. C\+\+/],
  ['Does he know C#?', /Yes\. C#/],
  ['Does he know Rust?', /isn.t explicitly listed/],
  ['What databases does he use?', /PostgreSQL/],
  ['Explain algo loom', /algoloom/],
  ['Explain CodeSight', /algoloom/],
  ['Explain snap scroll', /SnapScroll/],
  ['Does SnapScroll use WPF?', /Yes\. SnapScroll uses WPF/],
  ['Does SnapScroll use React?', /isn.t explicitly documented/],
  ['Compare algoloom and SnapScroll', /SnapScroll[\s\S]*WPF/],
  ['What projects use Redis?', /API Monitoring/],
  ['What projects use Next.js?', /Drop Day/],
  ['What is his salary?', /isn.t documented/],
  ['What is his notice period?', /isn.t documented/],
  ['What are his hobbies?', /isn.t documented/],
];
for (const [question, expected] of cases) test(`portfolio: ${question}`, () => assert.match(answer(question), expected));

for (const project of PORTFOLIO.projects) test(`complete project: ${projectName(project)}`, () => {
  const text = answer(`Explain ${projectName(project)}`);
  assert.ok(text.includes(project.description));
  for (const tech of project.tech) assert.ok(text.includes(tech));
  assert.ok(text.includes(project.github));
});

test('all nine projects and all certifications are in the canonical catalog', () => {
  assert.equal(PORTFOLIO.projects.length, 9);
  assert.equal(PORTFOLIO.certifications.length, 3);
  const documents = portfolioDocuments(PORTFOLIO);
  assert.equal(documents.filter((doc) => doc.project).length, 9);
  assert.ok(answer('Projects').includes('Drop Day'));
  assert.doesNotMatch(JSON.stringify(documents), /7\.54|April 2026 - June 2026/);
});
test('follow-ups use the last project, but a new topic overrides it', () => {
  const history = [{ role: 'user', content: 'Tell me about SnapScroll' }, { role: 'assistant', content: 'SnapScroll overview' }];
  assert.match(answer('What is its tech stack?', history), /WPF/);
  assert.match(answer('And its features?', history), /SnapScroll features/);
  assert.match(answer('What is his CGPA?', history), /7\.52/);
  assert.match(answer('Compare it with algoloom', history), /SnapScroll/);
});
test('complex project architecture and recruiter fit use AI with a grounded fallback', () => {
  for (const question of ['Explain how algoloom works', 'Why should we hire Pratik?']) {
    assert.equal(answerPortfolioQuestion(question, [], PORTFOLIO).handled, false);
    assert.ok(answer(question).length > 100);
  }
});
for (const question of ['What is React?', 'How does Redis work?', 'Write me a Python script', 'What is the weather?', 'Who is the president?']) test(`scope: ${question}`, () => {
  const history = [{ role: 'user', content: 'Tell me about algoloom' }];
  assert.equal(answer(question, history), OUT_OF_SCOPE);
});
test('speech removes links and Markdown without losing visible facts', () => {
  const spoken = toSpeechText('**Pratik**\n- CGPA: 7.52/10\n[Resume](https://example.com/resume.pdf)');
  assert.match(spoken, /7\.52 out of 10/);
  assert.doesNotMatch(spoken, /https|\*|\[|\]/);
});
test('spoken technology names preserve C# and C++ and avoid reading punctuation', () => {
  assert.equal(toSpeechText('## Stack\nC#, C++, Node.js, Next.js, React.js, algoloom'), 'Stack. C sharp, C plus plus, Node J S, Next J S, React, Algo Loom');
});
test('natural English voices outrank older local voices, with safe fallback', () => {
  const natural = { name: 'Microsoft Natural English', lang: 'en-US' };
  assert.equal(selectSpeechVoice([{ name: 'Local English', lang: 'en-IN' }, natural]), natural);
  assert.equal(selectSpeechVoice([]), undefined);
  assert.equal(selectSpeechVoice([{ name: 'French', lang: 'fr-FR' }]), undefined);
});
test('speech groups short sentences and keeps decimal facts intact', () => {
  const chunks = splitSpeech('His CGPA is 7.52/10. He works with Node.js. Ask about his projects.');
  assert.equal(chunks.length, 1);
  assert.match(chunks[0], /7\.52\/10/);
  assert.deepEqual(splitSpeech(''), []);
  assert.ok(VOICE_STYLES.lively.rate > VOICE_STYLES.calm.rate);
});
test('voice summarizes broad lists and keeps specific facts unchanged', () => {
  const projects = answerPortfolioQuestion('Projects', [], PORTFOLIO);
  const spoken = voicePortfolioAnswer(projects, PORTFOLIO);
  assert.ok(spoken.split(/\s+/).length < 100);
  for (const project of PORTFOLIO.projects) assert.ok(spoken.includes(projectName(project)));
  const degree = answerPortfolioQuestion('His CGPA?', [], PORTFOLIO);
  assert.match(voicePortfolioAnswer(degree, PORTFOLIO), /7\.52\/10/);
});
test('voice answers use conversational facts instead of headings and resume bullets', () => {
  for (const question of ['Who is Pratik?', 'His internship dates?', 'Does he know PostgreSQL?', 'Explain Drop Day', 'His achievements?', 'Certifications']) {
    const result = answerPortfolioQuestion(question, [], PORTFOLIO, { fallback: true });
    const spoken = voicePortfolioAnswer(result, PORTFOLIO);
    assert.doesNotMatch(spoken, /\*\*|^\s*[-#]/m);
  }
  assert.match(voicePortfolioAnswer(answerPortfolioQuestion('His internship dates?', [], PORTFOLIO), PORTFOLIO), /April 2025 to June 2026/);
  assert.match(voicePortfolioAnswer(answerPortfolioQuestion('Does he know PostgreSQL?', [], PORTFOLIO), PORTFOLIO), /Yes, he works with PostgreSQL/);
  const filtered = voicePortfolioAnswer(answerPortfolioQuestion('What projects use Redis?', [], PORTFOLIO), PORTFOLIO);
  assert.match(filtered, /API Monitoring/); assert.doesNotMatch(filtered, /SnapScroll|Drop Day/);
});
test('neural speech chunks stay within the provider limit, including long tokens', () => {
  for (const text of ['A short sentence. '.repeat(500), 'x'.repeat(4001)]) {
    const chunks = splitSpeech(text, 1800);
    assert.ok(chunks.length > 1);
    assert.ok(chunks.every((chunk) => chunk.length <= 1800));
    assert.equal(chunks.join('').replace(/\s/g, ''), text.replace(/\s/g, ''));
  }
});
test('a new topic does not accidentally inherit a project', () => {
  assert.equal(analyzeQuestion('Tell me his work experience', [{ role: 'user', content: 'algoloom' }], PORTFOLIO).topic, 'experience');
});

const event = (name, payload, newline = '\n') => `event: ${name}${newline}data: ${JSON.stringify(payload)}${newline}${newline}`;
const responseFrom = (chunks) => new Response(new ReadableStream({ start(controller) { for (const chunk of chunks) controller.enqueue(chunk); controller.close(); } }));
for (const newline of ['\n', '\r\n', '\r']) test(`SSE survives every byte boundary with ${JSON.stringify(newline)}`, async () => {
  const bytes = new TextEncoder().encode(event('metadata', { sources: [] }, newline) + event('delta', { text: 'Pratik \u2014 7.52/10' }, newline) + event('done', { answerMode: 'portfolio' }, newline));
  for (let split = 1; split < bytes.length; split++) {
    let text = ''; let completed = false;
    await readAssistantStream(responseFrom([bytes.slice(0, split), bytes.slice(split)]), { onDelta: (delta) => { text += delta; }, onDone: () => { completed = true; } });
    assert.equal(text, 'Pratik \u2014 7.52/10'); assert.equal(completed, true);
  }
});
test('SSE replacement discards a failed partial model answer', async () => {
  let text = '';
  const bytes = new TextEncoder().encode(event('delta', { text: 'partial wrong reply' }) + event('replace', { text: 'verified reply' }) + event('done', {}));
  await readAssistantStream(responseFrom([bytes]), { onDelta: (delta) => { text += delta; }, onReplace: (replacement) => { text = replacement; } });
  assert.equal(text, 'verified reply');
});
for (const [name, stream] of [['truncated', event('delta', { text: 'partial' })], ['error', event('error', { message: 'Please retry' })], ['invalid JSON', 'event: delta\ndata: broken\n\n']]) test(`SSE rejects ${name}`, async () => {
  const response = responseFrom([new TextEncoder().encode(stream)]);
  await assert.rejects(readAssistantStream(response));
  assert.equal(response.body.locked, false);
});

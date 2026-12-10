export async function readAssistantStream(response, handlers = {}) {
  if (!response.body) throw new Error('The assistant did not return a response stream.');
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let completed = false;

  const dispatch = (event) => {
    const lines = event.split(/\r\n|\r|\n/);
    const name = lines.find((line) => line.startsWith('event:'))?.slice(6).trim();
    const data = lines.filter((line) => line.startsWith('data:')).map((line) => line.slice(5).replace(/^ /, '')).join('\n');
    if (!name || !data) return;
    let payload;
    try { payload = JSON.parse(data); } catch { throw new Error('The assistant returned an invalid response. Please try again.'); }
    if (name === 'error') throw new Error(payload.message || 'The assistant could not complete this response.');
    if (name === 'delta') handlers.onDelta?.(typeof payload.text === 'string' ? payload.text : '');
    else if (name === 'replace') handlers.onReplace?.(typeof payload.text === 'string' ? payload.text : '');
    else if (name === 'metadata') handlers.onMetadata?.(payload);
    else if (name === 'done') { completed = true; handlers.onDone?.(payload); }
  };

  try {
    while (!completed) {
      const { value, done } = await reader.read();
      buffer += done ? decoder.decode() : decoder.decode(value, { stream: true });
      let separator;
      while ((separator = /\r?\n\r?\n|\r\r/.exec(buffer))) {
        dispatch(buffer.slice(0, separator.index));
        buffer = buffer.slice(separator.index + separator[0].length);
        if (completed) break;
      }
      if (done) { if (!completed && buffer.trim()) dispatch(buffer); break; }
    }
    if (!completed) throw new Error('The connection ended before the answer was complete.');
  } finally {
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}

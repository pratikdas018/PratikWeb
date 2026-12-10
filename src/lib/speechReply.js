export const VOICE_STYLES = {
  lively: { label: 'Lively', rate: 1.03, pitch: 1 },
  calm: { label: 'Calm', rate: 0.96, pitch: 1 },
};

export const selectSpeechVoice = (voices) => voices.filter((voice) => /^en(?:-|_)/i.test(voice.lang)).map((voice) => ({
  voice,
  score: (/natural|neural|online/i.test(voice.name || '') ? 100 : 0)
    + (/google/i.test(voice.name || '') ? 35 : 0)
    + (/en-IN/i.test(voice.lang) ? 25 : /en-GB/i.test(voice.lang) ? 15 : 10)
    + (voice.default ? 5 : 0),
})).sort((a, b) => b.score - a.score)[0]?.voice;

// Keep decimals and names such as Node.js together, and avoid tiny utterances
// between each sentence so the selected voice can maintain its natural rhythm.
export const splitSpeech = (text, maxLength = 260) => {
  const sentences = text.match(/[\s\S]+?(?:[!?]+(?=\s|$)|\.(?=\s|$)|$)/g) || [];
  const chunks = []; let chunk = '';
  for (const sentence of sentences) {
    for (const word of sentence.trim().split(/\s+/).filter(Boolean)) {
      if (chunk && chunk.length + word.length + 1 > maxLength) { chunks.push(chunk); chunk = ''; }
      if (word.length > maxLength) {
        if (chunk) { chunks.push(chunk); chunk = ''; }
        for (let start = 0; start < word.length; start += maxLength) chunks.push(word.slice(start, start + maxLength));
        continue;
      }
      chunk += `${chunk ? ' ' : ''}${word}`;
    }
  }
  if (chunk) chunks.push(chunk);
  return chunks;
};

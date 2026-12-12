export const VOICE_PAUSE_MS = 1100;

// Analyse locally; audio remains in the existing recorder until the turn ends.
export function monitorVoiceSilence(stream, onPause) {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return null;
  const context = new AudioContext();
  const source = context.createMediaStreamSource(stream);
  const analyser = context.createAnalyser();
  analyser.fftSize = 2048;
  source.connect(analyser);
  const samples = new Float32Array(analyser.fftSize);
  let speechMs = 0;
  let lastSpeech = performance.now();
  let previous = lastSpeech;
  let stopped = false;
  const timer = setInterval(() => {
    if (stopped || context.state !== 'running') return;
    analyser.getFloatTimeDomainData(samples);
    const now = performance.now();
    const rms = Math.sqrt(samples.reduce((sum, value) => sum + value * value, 0) / samples.length);
    if (rms > 0.018) { speechMs += Math.min(now - previous, 100); lastSpeech = now; }
    previous = now;
    if (speechMs >= 250 && now - lastSpeech >= VOICE_PAUSE_MS) { stop(); onPause(); }
  }, 80);
  function stop() {
    if (stopped) return;
    stopped = true;
    clearInterval(timer);
    source.disconnect();
    analyser.disconnect();
    context.close().catch(() => {});
  }
  context.resume().catch(stop);
  return stop;
}

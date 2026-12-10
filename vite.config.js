import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import process from 'node:process'
import { resolveAssistantApiUrl } from './src/lib/assistantConfig.js'

// https://vite.dev/config/
export default defineConfig(({ command, mode }) => {
  const environment = loadEnv(mode, process.cwd(), 'VITE_');
  if (Object.keys(environment).some((name) => /^VITE_.*(?:GEMINI|DEEPGRAM|INGEST|SECRET)/i.test(name))) {
    throw new Error('Provider secrets belong in the backend environment, never in VITE_ variables.');
  }
  const apiUrl = mode === 'review' ? '/api' : resolveAssistantApiUrl(environment.VITE_CHAT_API_URL, { production: command === 'build' });
  return {
  define: { 'import.meta.env.VITE_CHAT_API_URL': JSON.stringify(apiUrl) },
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
  };
})

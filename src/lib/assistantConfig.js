export function resolveAssistantApiUrl(value, { production = false } = {}) {
  const input = typeof value === 'string' ? value.trim() : '';
  if (!input || input === '/api') {
    if (production) throw new Error('Set VITE_CHAT_API_URL to your HTTPS Render URL ending in /api before building for production.');
    return '/api';
  }
  let url;
  try { url = new URL(input); } catch { throw new Error('VITE_CHAT_API_URL must be an HTTP API URL.'); }
  if (!['http:', 'https:'].includes(url.protocol) || (production && url.protocol !== 'https:') || url.username || url.password || url.search || url.hash) {
    throw new Error('VITE_CHAT_API_URL must use HTTPS in production, without credentials, query parameters, or fragments.');
  }
  const pathname = url.pathname.replace(/\/+$/, '');
  if (pathname && pathname !== '/api') throw new Error('VITE_CHAT_API_URL must point to the backend /api route.');
  return `${url.origin}/api`;
}

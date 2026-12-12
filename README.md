# Pratik Chandra Das Portfolio

React portfolio for Pratik Chandra Das with a lazy-loaded chat and voice assistant. API credentials stay in the separate Express backend.

## Frontend Stack

- React 19
- Vite
- Tailwind CSS
- Framer Motion
- Lucide React
- EmailJS
- React Markdown

## AI Assistant

The chatbot is mounted in `src/components/PortfolioAssistant.jsx` and uses `src/services/portfolioAssistantApi.js` for streamed API calls.

On a new visit, the assistant opens with a short welcome and suggested questions. Dismissing it keeps it closed for the rest of that browser tab's session; visitors can reopen it from the launcher.

Portfolio facts live in `src/data/portfolio.js`. The page, local fallback answers, and backend snapshot use this same data. After editing profile facts, projects, skills, experience, education, or certifications, run `npm run sync:assistant`. This updates `../portfolio-assistant-backend/knowledge/portfolio.json` and the generated answering helper. Sync also runs before `npm run dev` and `npm run build` when the sibling backend exists. Deploy the generated backend files with backend changes; an isolated frontend build does not update an already deployed API.

Both chat and voice keep conversation context. Direct factual questions use verified data; detailed questions go through the AI API with that data as context. If the API or model fails, the assistant uses the same current portfolio facts locally. Unknown personal details are explicitly marked as undocumented.

Voice uses browser speech recognition, falling back to microphone recording and server-side transcription when browser recognition is unavailable or fails. Tap the microphone, ask the complete question, then tap **Finish & answer**. Pauses and browser recognition restarts never submit a question automatically. Only finalized speech is sent, and a one-minute recording limit cancels instead of sending an incomplete query. Replies use conversational text and Deepgram Aura-2 neural speech through the backend: Thalia for Lively and Athena for Calm. Playback keeps the voice's natural speed and pitch, supports replay and interruption, and caches the last audio clip in memory for instant replay. Text is split into requests under the provider's 2,000-character limit. If neural speech is unavailable, the best available English device voice reads the same answer. Voice needs microphone permission and a secure context (HTTPS or localhost); neural speech and recording fallback use the backend's Deepgram key. No provider key is sent to the browser.

Run `npm test` for knowledge and streaming regression tests, `npm run lint`, and `npm run build` for production validation. Run the backend's tests separately in its repository. Browser microphone and speech output should also be checked on the devices you plan to support.

Frontend responsibilities:

- Floating chatbot button
- Responsive chat panel
- Suggested questions
- Streaming response rendering
- Markdown rendering
- Copy button
- Clear chat
- Conversation history in local storage
- Source references
- Project cards
- Dark and light mode styling aligned with the existing portfolio

Backend responsibilities live in the separate sibling project:

```text
../portfolio-assistant-backend
```

## Contact form

The form sends directly through EmailJS using the configured service and template in `src/App.jsx`. Its template parameters include `user_name`, `user_email`, `message`, `reply_to`, and `to_email`. Configure the EmailJS template recipient as `developedwithpratik@gmail.com`, and use `{{reply_to}}` for replies. If direct delivery fails, the form preserves the visitor's text and offers a prefilled email they can send from their own email app; opening that draft does not send it automatically.

If you see a delivery error, check that the EmailJS service is connected, the template is active, and the browser's Network response from EmailJS identifies the failure. Confirm the production website origin is allowed in your EmailJS account. A browser mock verifies the success and failure UI paths, but only a real test from your own account can confirm inbox delivery. [EmailJS contact form documentation](https://www.emailjs.com/docs/tutorial/creating-contact-form/)

## Local Setup

Frontend:

```bash
npm ci
# Copy .env.example to .env only if you do not already have a local .env.
npm run dev
```

Backend:

```bash
cd ../portfolio-assistant-backend
npm ci
# Keep your existing .env; use .env.example only as a template.
npm run dev
```

Open `http://localhost:5173`.

## Environment Variables

Frontend:

```text
VITE_CHAT_API_URL=/api
```

Backend variables are documented in `../portfolio-assistant-backend/README.md`.

## Deployment

Use the [deployment guide](docs/DEPLOYMENT.md) for your existing Vercel and Render services. It includes exact environment settings, verification commands, deployment order, and rollback steps.

Vercel frontend:

1. Deploy this React project to Vercel.
2. Set `VITE_CHAT_API_URL=https://portfolio-assistant-backend-z9me.onrender.com/api` for Production, then redeploy. The production build requires an HTTPS API URL.

Render backend:

1. Deploy `../portfolio-assistant-backend`.
2. Set the working Gemini and Deepgram keys in Render, `FRONTEND_ORIGIN=https://pratik-web.vercel.app`, and `TRUST_PROXY_HOPS=1`. Leave vector search disabled unless Qdrant is intentionally configured.
3. Deploy the generated portfolio snapshot after changing facts. Rebuild the Qdrant index only when intentionally updating semantic search.

## Contact

- Email: developedwithpratik@gmail.com
- LinkedIn: https://www.linkedin.com/in/pratik018
- GitHub: https://github.com/pratikdas018

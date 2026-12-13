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

The form sends directly through EmailJS using `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_CONTACT_TEMPLATE_ID`, and `VITE_EMAILJS_PUBLIC_KEY`. Set them in your local `.env` and in Vercel for each deployment environment before building. Vite embeds these public values in browser code; environment variables do not make them secret. Its parameters include `user_name`, `user_email`, `message`, `reply_to`, `from_email`, and `to_email`. In EmailJS, set **To Email** to `developedwithpratik@gmail.com`, **From Email** to the connected Gmail account (or the default address of the service), and **Reply-To** to `{{reply_to}}`. Do not put `{{user_email}}`, `{{email}}`, or `{{reply_to}}` in **From Email**. The form validates input, limits repeat sends, and keeps the visitor's text with a prefilled email fallback if delivery fails. Opening that draft does not send it automatically. Never add private keys, SMTP credentials or Gmail passwords to the frontend.

On December 13, 2026, one synthetic request returned HTTP 412 with `Gmail_API: Invalid grant. Please reconnect your Gmail account`. Restore the Gmail authorization in **EmailJS → Email Services → the service used by the contact template**, then use **Test Service** and confirm the test email arrives. Check the template remains active and uses the intended service. If the production site fails after local delivery works, check EmailJS origin restrictions for `https://pratik-web.vercel.app`. The browser regression test mocks successful and failed sends; it cannot verify real inbox delivery. Send one test from the deployed form after reconnecting. [EmailJS email service documentation](https://www.emailjs.com/docs/user-guide/connecting-email-services/)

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
VITE_EMAILJS_SERVICE_ID=<EmailJS service ID>
VITE_EMAILJS_CONTACT_TEMPLATE_ID=<EmailJS template ID>
VITE_EMAILJS_PUBLIC_KEY=<EmailJS public key>
```

Backend variables are documented in `../portfolio-assistant-backend/README.md`.

## Deployment

Use the [deployment guide](docs/DEPLOYMENT.md) for your existing Vercel and Render services. It includes exact environment settings, verification commands, deployment order, and rollback steps.

Vercel frontend:

1. Deploy this React project to Vercel.
2. Set `VITE_CHAT_API_URL=https://portfolio-assistant-backend-z9me.onrender.com/api` and the three `VITE_EMAILJS_...` values in Vercel for Production, then redeploy. The production build requires an HTTPS API URL. Without the EmailJS settings, the contact form offers its prefilled email fallback.

Render backend:

1. Deploy `../portfolio-assistant-backend`.
2. Set the working Gemini and Deepgram keys in Render, `FRONTEND_ORIGIN=https://pratik-web.vercel.app`, and `TRUST_PROXY_HOPS=1`. Leave vector search disabled unless Qdrant is intentionally configured.
3. Deploy the generated portfolio snapshot after changing facts. Rebuild the Qdrant index only when intentionally updating semantic search.

## Contact

- Email: developedwithpratik@gmail.com
- LinkedIn: https://www.linkedin.com/in/pratik018
- GitHub: https://github.com/pratikdas018

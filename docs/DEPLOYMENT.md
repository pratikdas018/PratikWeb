# Deploying the portfolio on Vercel and Render

Production URLs:

- Portfolio: https://pratik-web.vercel.app
- Backend: https://portfolio-assistant-backend-z9me.onrender.com
- Backend API base: https://portfolio-assistant-backend-z9me.onrender.com/api
- Readiness endpoint: https://portfolio-assistant-backend-z9me.onrender.com/api/health

## 1. Prepare both repositories

In the frontend repository:

```powershell
npm.cmd run sync:assistant
npm.cmd run verify
npm.cmd run test:browser
```

In `portfolio-assistant-backend`:

```powershell
npm.cmd run verify
npm.cmd run test:production
```

`verify` runs lint and automated tests. Frontend verification also builds the production site. Backend verification validates the complete knowledge catalog without calling AI services or rebuilding Qdrant. `test:production` creates an isolated copy without real keys, installs production dependencies only, checks readiness and SSE responses, then removes that temporary copy. Browser tests build a separate `dist-review` directory and use mocked speech, microphone, chat, and audio providers. They cannot verify your physical microphone or speaker quality.

Run `git status` in each repository, then commit and push the intended changes to each service's connected deployment branch. Include new source files, lockfiles, tests, CI workflows, and deployment configuration. In the backend, **include `knowledge/portfolio.json` and `src/services/portfolioKnowledge.shared.js`**. These generated files are required at runtime. Updating only the frontend repository does not update Render's knowledge.

`.env`, `.env.production`, and other real environment files are ignored. The `.env.example` files contain safe templates. Do not copy a template over an existing `.env` containing working keys.

## 2. Update the existing Render service first

Open Render Dashboard, select **portfolio-assistant-backend-z9me**, then check its Settings and Environment. Do not create another service.

| Setting | Value |
| --- | --- |
| Runtime | Node |
| Node major | 22 (`.node-version` and `package.json` pin it) |
| Build command | `npm ci --include=dev && npm run verify && npm prune --omit=dev` |
| Start command | `npm start` |
| Health check path | `/api/health` |
| Root directory | The directory containing the backend `package.json`; blank for a dedicated backend repository |

If an old `NODE_VERSION` variable exists, set it to `22` or remove it so `.node-version` takes effect. Render environment variables take precedence over the file. [Render runtime documentation](https://render.com/docs/node-version)

Set these environment variables:

```dotenv
NODE_ENV=production
FRONTEND_ORIGIN=https://pratik-web.vercel.app
TRUST_PROXY_HOPS=1
GEMINI_CHAT_MODEL=gemini-3.5-flash-lite
REQUEST_TIMEOUT_MS=45000
CHAT_RATE_LIMIT_WINDOW_MS=60000
CHAT_RATE_LIMIT_MAX=30
ENABLE_VECTOR_SEARCH=false
ENABLE_INGEST_API=false
```

Also set **`GEMINI_API_KEY`** and **`DEEPGRAM_API_KEY`** to your working secret values in Render's Environment panel. Editing the local `.env` does not update Render. The Gemini key enables detailed AI explanations; the Deepgram key enables neural speech and recorded-audio transcription.

Allow Render to supply `PORT`; the server listens on `0.0.0.0` and respects that value. [Render web service requirements](https://render.com/docs/web-services)

Keep vector search disabled unless you have configured a reachable Qdrant service and intentionally populated its index. Current profile facts and contextual AI explanations use the packaged snapshot without Qdrant. To enable semantic discovery later, set `ENABLE_VECTOR_SEARCH=true` and configure `QDRANT_URL`, `QDRANT_API_KEY`, `QDRANT_COLLECTION`, `GEMINI_EMBEDDING_MODEL`, and `GEMINI_EMBEDDING_DIMENSIONS` consistently with your index. Full ingestion rebuilds the configured collection; it is not part of a normal build or deploy.

Keep remote ingestion disabled. If you intentionally enable its HTTP endpoint, the API requires a unique ingestion secret of at least 32 characters. Prefer the CLI for intentional index maintenance.

Save the environment changes and deploy the latest backend commit. Wait for Render's build, tests, and health check to pass. [Render health checks](https://render.com/docs/health-checks)

The health response should contain:

```json
{
  "status": "ok",
  "knowledge": { "status": "ready", "schemaVersion": 1, "projects": 9 },
  "providers": {
    "gemini": "configured",
    "deepgram": "configured",
    "vectorSearch": "disabled"
  }
}
```

`configured` means a value is present, not that the provider has accepted it. The readiness endpoint does not spend API quota, check key prefixes, contact Qdrant, or create remote collections. A missing or invalid snapshot causes startup/readiness failure.

## 3. Update the existing Vercel project

In Vercel, select the project serving **pratik-web.vercel.app**.

Under **Settings → Environment Variables**, set this for **Production**:

```dotenv
VITE_CHAT_API_URL=https://portfolio-assistant-backend-z9me.onrender.com/api
```

If you use Preview deployments, either connect them to a staging backend or add their exact preview origins to a staging backend's `FRONTEND_ORIGIN`. Production CORS does not allow every `*.vercel.app` preview URL automatically.

Under Build and Deployment settings:

| Setting | Value |
| --- | --- |
| Framework | Vite |
| Node major | 22.x |
| Install command | `npm ci` |
| Build command | `npm run verify` |
| Output directory | `dist` |
| Root directory | Directory containing the frontend `package.json` |

`vercel.json` contains these build settings and safe browser headers. Clear any conflicting dashboard command override. Do not set the backend's Gemini, Deepgram, or ingestion keys in `VITE_` variables; frontend build variables are public. The build rejects missing/insecure production API URLs and provider secrets placed in common `VITE_` names.

Redeploy after saving the variable. Vite embeds this URL during the build, so changing the setting without a new deployment does not update existing JavaScript. The Vite development `/api` proxy is not deployed to Vercel. [Vite on Vercel](https://vercel.com/docs/frameworks/frontend/vite)

## 4. Verify the actual deployed versions

From the frontend repository:

```powershell
npm.cmd run check:live
```

This checks the published page and resume, current health response, renamed project suggestions, CORS, and route validation. It submits empty validation requests only; it does not generate model answers, synthesize audio, send email, or rebuild an index. A failure means the deployment/settings still need attention even if all local tests pass.

Then open https://pratik-web.vercel.app in a fresh browser tab:

1. Confirm Experience appears before Projects. Switch themes, reload, and confirm the selection persists.
2. Filter/search projects, open a case study, close it with Escape, and download the resume.
3. Ask **“What is his CGPA?”** → 7.52/10. Ask **“His internship dates?”** → April 2025–June 2026.
4. Ask **“Explain how algoloom works”**. In browser Network, inspect the `/api/chat` SSE `done` event. `answerMode: "ai"` confirms a completed model response; `portfolio`, `fallback`, and `local` indicate other answer paths. A visible reply alone does not prove Gemini was called.
5. In Voice, allow microphone access, ask the entire question, pause, then tap **Finish & answer**. Confirm no reply starts before finishing. Check the `/api/voice/speak` response is audio and the voice plays. Test Lively, Calm, replay, mute, cancellation, and starting another question while audio plays.
6. Test on your actual phone, including a denied microphone permission and a slow/offline connection. Device permissions, autoplay rules, and installed fallback voices vary.
7. Check the contact form on your own account. EmailJS delivery has not been exercised by automated tests; confirm your service/template and allowed website origins in EmailJS, then send one intentional test message yourself.

If a voice route returns 404, the backend is still on an older commit. If the browser reports CORS errors, compare the exact website origin with Render's `FRONTEND_ORIGIN`. If Gemini returns 401, update the Render key; if it returns 404 for an old model, check `GEMINI_CHAT_MODEL`.

## 5. Keep the recruiter experience reliable

The first Render request observed during this audit took about 24 seconds. This is an observation, not proof of your compute plan. Render free services can spin down after inactivity and have production limitations; an always-on paid instance avoids that free-service sleep behaviour. [Render free-service limits](https://render.com/docs/free)

Rate limiting currently uses an in-memory store for one API instance. If you scale to multiple instances, use a shared rate-limit store and set provider spending limits appropriate to your traffic. This release has regression and browser checks, not a sustained production load test.

For later content changes: edit `src/data/portfolio.js`, run `npm run sync:assistant`, verify both repositories, and deploy both generated backend files alongside the frontend change. GitHub Actions now runs tests and dependency audits for each repository.

For rollback, choose the last successful deployment in Render and Vercel. Keep the frontend and backend API contract compatible. Environment-variable changes may need to be reverted separately from code deployments.

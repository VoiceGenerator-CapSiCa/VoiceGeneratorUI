# Sinhala Caption AI UI

Next.js + React + TypeScript web application for the Sinhala Caption AI platform.

The UI communicates only with the versioned API (`/api/v1`) over HTTPS and receives long-running job updates through the API job-status boundary. It never accesses PostgreSQL, Redis, private object storage, FFmpeg, or the Python AI service directly.

## Planned feature boundaries

- Authentication and account management.
- Dashboard and project history.
- Direct media upload using API-issued signed URLs.
- Processing progress and retry states.
- Sinhala-safe caption editor with video preview and waveform.
- Subtitle and rendered-video export.
- Subscription and usage views.

See [docs/FRONTEND_ARCHITECTURE.md](docs/FRONTEND_ARCHITECTURE.md) for the UI structure and state-management rules.

## Local development

```bash
npm install
npm run dev
```

Set `NEXT_PUBLIC_API_BASE_URL` in `.env.local`:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000/api/v1
```

Run the API first, then start the UI:

```powershell
cd ..\VoiceGeneratorAPI
npm run dev

cd ..\VoiceGeneratorUI
npm install
npm run dev
```

Open `http://localhost:5173/login`, create an account, and then use Create Captions. The flow creates a project, requests presigned upload URLs, uploads directly to object storage, starts the transcription job, polls the job boundary, and opens the caption editor when the worker completes.

For browser uploads, the S3-compatible bucket must allow `PUT` from the UI origin and expose the `ETag` response header. The API must also have `WEB_ORIGIN` set to the exact UI origin so session cookies can be sent with credentials.

## Deploy to Vercel

This repository is a standalone Next.js application and can be deployed to Vercel without a custom server or `vercel.json` file. Vercel should detect:

- Framework preset: `Next.js`
- Install command: `npm ci`
- Build command: `npm run build`
- Output directory: Next.js default
- Node.js: `22.x` or newer

Before deploying, the API must be hosted at a public HTTPS URL. The browser cannot use the local API URL after deployment. In the Vercel project settings, add this Production and Preview environment variable:

```env
NEXT_PUBLIC_API_BASE_URL=https://api.example.com/api/v1
```

Replace the example URL with the real public API URL. Do not put database passwords, storage secrets, Redis URLs, or Google AI keys in the UI environment; `NEXT_PUBLIC_*` values are exposed to the browser.

The API deployment must set `WEB_ORIGIN` to the exact deployed UI origin, for example `https://creator.lk`, and must allow credentials in its CORS configuration. The S3-compatible bucket CORS policy must allow `PUT` from every UI origin that will upload media and expose the `ETag` header. Use HTTPS for both the UI and API in production.

### Deploy through the Vercel dashboard

1. Push this repository to GitHub.
2. In Vercel, choose **Add New → Project** and import `VoiceGeneratorUI`.
3. Keep the detected Next.js settings.
4. Add `NEXT_PUBLIC_API_BASE_URL` under **Settings → Environment Variables** for Production and Preview.
5. Deploy, then set the production domain under **Settings → Domains**.
6. Update the API `WEB_ORIGIN` to the final domain and redeploy the API.

### Deploy with the Vercel CLI

On Windows PowerShell:

```powershell
cd "D:\Caption generator\code\VoiceGeneratorUI"
npm.cmd install -g vercel@latest
vercel login
vercel link
vercel env add NEXT_PUBLIC_API_BASE_URL production
vercel env add NEXT_PUBLIC_API_BASE_URL preview
vercel --prod
```

Enter the public API URL, including `/api/v1`, when prompted for the environment variable. For a preview deployment, use `vercel` without `--prod`. Vercel creates preview deployments automatically for branches and pull requests when the GitHub repository is connected.

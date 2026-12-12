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

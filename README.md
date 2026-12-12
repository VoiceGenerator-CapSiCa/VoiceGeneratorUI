# Sinhala Caption AI UI

Next.js + React + TypeScript web application for the Sinhala Caption AI platform.

The UI communicates only with the versioned API (`/api/v1`) over HTTPS and receives long-running job updates through Server-Sent Events. It never accesses PostgreSQL, Redis, private object storage, FFmpeg, or the Python AI service directly.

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

The current workspace screens use typed demo data while the API contracts are being implemented. Set `NEXT_PUBLIC_API_BASE_URL` in `.env.local` when connecting the API.

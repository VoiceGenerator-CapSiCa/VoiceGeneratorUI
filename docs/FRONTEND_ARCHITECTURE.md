# Frontend Architecture

## Principles

- Organize by product feature, not by a single global folder of unrelated components.
- Keep server state (projects, jobs, captions, exports) separate from local UI state (dialogs, selection, playback position).
- Keep API types generated from the API contract; do not duplicate request/response models by hand.
- Treat upload progress, SSE status, retries, and cancellation as explicit state machines.
- Keep the caption editor responsive by virtualizing long caption lists and updating only affected segments.
- Store time as milliseconds in application state and format only at the display/export boundary.
- Test Sinhala combining characters, copy/paste, cursor movement, line wrapping, and browser rendering.

## Feature structure

```text
src/
  app/                 router, providers, app-level error boundary
  components/          small reusable presentation components
  features/
    auth/
    dashboard/
    projects/
    media-upload/
    processing/
    caption-editor/
    exports/
    subscriptions/
  lib/                 API client, SSE client, formatting, telemetry
  styles/              design tokens and global styles
  test/                test setup and fixtures
```

Each feature owns its views, components, hooks, validation, and tests. Cross-feature dependencies should use explicit public exports rather than importing internal files.

## Data flow

```text
Route → feature query/mutation → API client → API
                         ▲          │
                         └── SSE status events
```

The UI treats the API as the source of truth. After reconnecting to SSE, it refetches the current job state and does not assume that an event was received.

## Editor rules

- Keep an immutable server snapshot and a local draft.
- Debounce autosave, but flush on navigation/unload where possible.
- Send revision/version information with edits to detect conflicts.
- Make selection, playback, and caption focus keyboard accessible.
- Seek the player from caption selection and update the active caption from playback time without rerendering the entire editor.
- Preview and export must use the same caption timing/style model.

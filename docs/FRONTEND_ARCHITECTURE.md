# Frontend Architecture

The UI uses Next.js App Router with React Server Components by default. The workspace shell is a shared route-group layout; only navigation state and controls that require browser APIs are client components.

## Principles

- Organize by product feature, not by a single global folder of unrelated components.
- Keep server state (projects, jobs, captions, exports) separate from local UI state (dialogs, selection, playback position).
- Keep API types generated from the API contract; do not duplicate request/response models by hand.
- Treat upload progress, SSE status, retries, and cancellation as explicit state machines.
- Keep the caption editor responsive by virtualizing long caption lists and updating only affected segments.
- Store time as milliseconds in application state and format only at the display/export boundary.
- Test Sinhala combining characters, copy/paste, cursor movement, line wrapping, and browser rendering.

## Route structure

```text
src/app/
  layout.tsx                    root metadata and global styles
  page.tsx                      redirect to the workspace dashboard
  (workspace)/
    layout.tsx                  shared sidebar and top bar
    dashboard/page.tsx
    projects/page.tsx
    create-captions/page.tsx
    templates/page.tsx
    usage/page.tsx
    settings/page.tsx
```

The route group keeps the shared workspace layout out of the URL while allowing the screens to share navigation, metadata, loading/error boundaries, and future authentication guards.

## Feature structure

```text
src/
  app/                 App Router layouts, pages, metadata, and global styles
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
  lib/                 typed API client, SSE client, demo fixtures, formatting, telemetry
  styles/              design tokens and global styles
  test/                test setup and fixtures
```

Each feature owns its views, components, hooks, validation, and tests. Cross-feature dependencies should use explicit public exports rather than importing internal files.

## Rendering and data flow

```text
Route → feature query/mutation → API client → API
                         ▲          │
                         └── SSE status events
```

Pages and stable demo fixtures are server-rendered. Interactive upload, template selection, settings, and active-navigation behavior are isolated in client components. When the API is connected, the UI treats it as the source of truth. After reconnecting to SSE, it refetches the current job state and does not assume that an event was received.

## Editor rules

- Keep an immutable server snapshot and a local draft.
- Debounce autosave, but flush on navigation/unload where possible.
- Send revision/version information with edits to detect conflicts.
- Make selection, playback, and caption focus keyboard accessible.
- Seek the player from caption selection and update the active caption from playback time without rerendering the entire editor.
- Preview and export must use the same caption timing/style model.

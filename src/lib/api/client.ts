import { getMediaContentType } from "@/lib/media-policy";
import type { CaptionStyle } from "@/lib/caption-style";

export type ApiSuccess<T> = { success: true; data: T };
export type ApiFailure = { success: false; error: { code: string; message: string; details?: unknown } };
export type ApiResponse<T> = ApiSuccess<T> | ApiFailure;
export type User = { id: string; email: string; displayName: string; role: string; createdAt: string };
export type Project = { id: string; userId: string; name: string; status: "DRAFT" | "PROCESSING" | "READY" | "FAILED" | "ARCHIVED"; createdAt: string; updatedAt: string; mediaAssets: MediaAsset[]; _count?: { captionDocuments: number; exports: number } };
export type MediaAsset = { id: string; projectId: string; originalFileName: string; storageKey: string; contentType: string; sizeBytes: string; durationMs?: string | null; audioStorageKey?: string | null; audioPreparationStatus?: "PENDING" | "PROCESSING" | "READY" | "FAILED"; audioDurationMs?: string | null; metadata?: { validationError?: { message?: string } } | null; audioDiagnostics?: { error?: { message?: string } } | null; status: "PENDING_UPLOAD" | "UPLOADING" | "VALIDATING" | "UPLOADED" | "PROCESSING" | "READY" | "FAILED"; uploadedAt?: string | null };
export type ProcessingJob = { id: string; type: "TRANSCRIBE" | "GENERATE_CAPTIONS" | "EXPORT"; status: "QUEUED" | "ACTIVE" | "COMPLETED" | "FAILED" | "CANCELLED"; progress: number; currentStage?: string | null; projectId: string; transcriptionId?: string | null };
export type TranscriptionProvider = "WHISPER" | "GOOGLE_GEMINI";
export type ExportFormat = "SRT" | "VTT" | "TXT" | "JSON" | "MP4";
export type ExportRecord = { id: string; format: ExportFormat; status: "QUEUED" | "PROCESSING" | "COMPLETED" | "FAILED"; storageKey?: string | null; contentType?: string | null; errorCode?: string | null; completedAt?: string | null };
export type CaptionSegment = { id: string; sequence: number; text: string; startMs: number; endMs: number; speakerId?: string | null; isEdited?: boolean };
export type CaptionDocument = { id: string; projectId: string; version: number; style?: CaptionStyle | null; segments: CaptionSegment[] };
export type MediaPlayback = { playbackUrl: string; audioPlaybackUrl: string | null; contentType: string; durationMs: string | null };

const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3000/api/v1";

export class ApiError extends Error {
  public constructor(public readonly code: string, message: string, public readonly status: number, public readonly details?: unknown) { super(message); this.name = "ApiError"; }
}

export async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${apiBaseUrl}${path}`, { ...init, credentials: "include", cache: "no-store", headers: { Accept: "application/json", ...(init?.body !== undefined ? { "Content-Type": "application/json" } : {}), ...init?.headers } });
  if (response.status === 204) return undefined as T;
  const payload = await response.json() as ApiResponse<T>;
  if (!response.ok || !payload.success) {
    if (payload.success) throw new ApiError("HTTP_ERROR", `Request failed with status ${response.status}.`, response.status);
    throw new ApiError(payload.error.code, payload.error.message, response.status, payload.error.details);
  }
  return payload.data;
}

export function apiUrl(path: string): string { return `${apiBaseUrl}${path}`; }

export const authApi = {
  me: () => apiRequest<{ user: User }>("/auth/me"),
  login: (email: string, password: string) => apiRequest<{ user: User }>("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }),
  register: (email: string, password: string, displayName: string) => apiRequest<{ user: User }>("/auth/register", { method: "POST", body: JSON.stringify({ email, password, displayName }) }),
  updateProfile: (displayName: string) => apiRequest<{ user: User }>("/auth/me", { method: "PATCH", body: JSON.stringify({ displayName }) }),
  logout: () => apiRequest<void>("/auth/logout", { method: "POST" })
};

export const projectsApi = {
  list: () => apiRequest<{ items: Project[]; nextCursor: string | null }>("/projects"),
  get: (projectId: string) => apiRequest<{ project: Project & { captionDocuments?: CaptionDocument[]; jobs?: ProcessingJob[] } }>(`/projects/${encodeURIComponent(projectId)}`),
  create: (name: string) => apiRequest<{ project: Project }>("/projects", { method: "POST", body: JSON.stringify({ name }) }),
  delete: (projectId: string) => apiRequest<void>(`/projects/${encodeURIComponent(projectId)}`, { method: "DELETE" })
};

export type UploadProgress = { uploadedBytes: number; totalBytes: number; percent: number };

export async function uploadMedia(projectId: string, file: File, options: { onProgress?: (progress: UploadProgress) => void; onFinalizing?: () => void; signal?: AbortSignal } = {}): Promise<MediaAsset> {
  const intent = await apiRequest<{ mediaAsset: MediaAsset; partSizeBytes: number; parts: Array<{ partNumber: number; url: string }> }>(`/projects/${encodeURIComponent(projectId)}/media/upload-intents`, { method: "POST", body: JSON.stringify({ fileName: file.name, contentType: getMediaContentType(file), sizeBytes: file.size, partSizeBytes: 10 * 1024 * 1024 }), signal: options.signal });
  const completedParts: Array<{ partNumber: number; etag: string }> = [];
  let uploadedBytes = 0;
  for (const part of intent.parts) {
    const start = (part.partNumber - 1) * intent.partSizeBytes;
    const chunk = file.slice(start, Math.min(start + intent.partSizeBytes, file.size));
    let etag = "";
    let lastError: unknown;
    for (let attempt = 1; attempt <= 3; attempt += 1) {
      try {
        const uploadResponse = await fetch(part.url, { method: "PUT", body: chunk, signal: options.signal });
        if (!uploadResponse.ok) throw new Error(`Media part ${part.partNumber} failed with status ${uploadResponse.status}.`);
        etag = uploadResponse.headers.get("ETag") ?? "";
        if (!etag) throw new Error("Object storage did not return an ETag. Configure CORS to expose ETag.");
        break;
      } catch (error: unknown) {
        lastError = error;
        if (options.signal?.aborted || attempt === 3) throw error;
        await new Promise((resolve) => window.setTimeout(resolve, 500 * attempt));
      }
    }
    if (!etag) throw lastError instanceof Error ? lastError : new Error(`Media part ${part.partNumber} failed to upload.`);
    completedParts.push({ partNumber: part.partNumber, etag });
    uploadedBytes += chunk.size;
    options.onProgress?.({ uploadedBytes, totalBytes: file.size, percent: Math.round((uploadedBytes / file.size) * 100) });
  }
  options.onFinalizing?.();
  return (await apiRequest<{ mediaAsset: MediaAsset }>(`/projects/${encodeURIComponent(projectId)}/media/${encodeURIComponent(intent.mediaAsset.id)}/complete`, { method: "POST", body: JSON.stringify({ parts: completedParts }), signal: options.signal })).mediaAsset;
}

export async function getMediaAsset(projectId: string, mediaAssetId: string): Promise<MediaAsset> {
  return (await apiRequest<{ mediaAsset: MediaAsset }>(`/projects/${encodeURIComponent(projectId)}/media/${encodeURIComponent(mediaAssetId)}`)).mediaAsset;
}

export const mediaApi = {
  playback: (projectId: string, mediaAssetId: string) => apiRequest<MediaPlayback>(`/projects/${encodeURIComponent(projectId)}/media/${encodeURIComponent(mediaAssetId)}/playback`)
};

export async function waitForMediaReady(projectId: string, mediaAssetId: string, options: { signal?: AbortSignal; timeoutMs?: number } = {}): Promise<MediaAsset> {
  const deadline = Date.now() + (options.timeoutMs ?? 5 * 60 * 1000);
  while (Date.now() < deadline) {
    const mediaAsset = await getMediaAsset(projectId, mediaAssetId);
    if (mediaAsset.status === "READY" && mediaAsset.audioPreparationStatus === "READY") return mediaAsset;
    if (mediaAsset.status === "FAILED") throw new ApiError("MEDIA_VALIDATION_FAILED", mediaAsset.metadata?.validationError?.message ?? "The uploaded media failed validation. Please choose a valid media file.", 422);
    if (mediaAsset.audioPreparationStatus === "FAILED") throw new ApiError("AUDIO_PREPARATION_FAILED", mediaAsset.audioDiagnostics?.error?.message ?? "The media audio could not be prepared for transcription.", 422);
    if (options.signal?.aborted) throw new DOMException("Upload cancelled.", "AbortError");
    await new Promise((resolve) => window.setTimeout(resolve, 1500));
  }
  throw new ApiError("MEDIA_VALIDATION_TIMEOUT", "Media validation took too long. Please check the project status and try again.", 408);
}

export async function startTranscription(projectId: string, mediaAssetId: string, languageMode: "SINHALA" | "ENGLISH" | "SINHALA_ENGLISH" | "AUTO", options: { provider?: TranscriptionProvider; googleApiKey?: string } = {}) {
  return apiRequest<{ job: ProcessingJob; transcription: { id: string } }>(`/projects/${projectId}/transcriptions`, {
    method: "POST",
    headers: { "Idempotency-Key": crypto.randomUUID() },
    body: JSON.stringify({ mediaAssetId, languageMode, generateWordTimes: true, provider: options.provider ?? "WHISPER", ...(options.googleApiKey ? { googleApiKey: options.googleApiKey } : {}) })
  });
}

export const jobsApi = { get: (jobId: string) => apiRequest<{ job: ProcessingJob }>(`/jobs/${jobId}`) };
export const captionsApi = {
  get: (projectId: string) => apiRequest<{ document: CaptionDocument }>(`/projects/${projectId}/captions`),
  update: (projectId: string, documentId: string, version: number, segments: CaptionSegment[], style: CaptionStyle) => apiRequest<{ document: CaptionDocument }>(`/projects/${projectId}/captions/${documentId}`, { method: "PATCH", body: JSON.stringify({ version, style, segments: segments.map((segment) => ({ text: segment.text, startMs: segment.startMs, endMs: segment.endMs, speakerId: segment.speakerId })) }) }),
  createFromTranscription: (projectId: string, transcriptionId: string) => apiRequest<{ document: CaptionDocument }>(`/projects/${projectId}/captions/from-transcription/${transcriptionId}`, { method: "POST" })
};
export const exportsApi = {
  create: (projectId: string, documentId: string, format: ExportFormat) => apiRequest<{ export: ExportRecord; job: ProcessingJob }>(`/projects/${projectId}/exports`, { method: "POST", body: JSON.stringify({ documentId, format }) }),
  get: (projectId: string, exportId: string) => apiRequest<{ export: ExportRecord; downloadUrl: string | null }>(`/projects/${projectId}/exports/${exportId}`)
};

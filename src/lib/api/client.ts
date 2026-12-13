export type ApiSuccess<T> = { success: true; data: T };
export type ApiFailure = { success: false; error: { code: string; message: string; details?: unknown } };
export type ApiResponse<T> = ApiSuccess<T> | ApiFailure;
export type User = { id: string; email: string; displayName: string; role: string; createdAt: string };
export type Project = { id: string; userId: string; name: string; status: "DRAFT" | "PROCESSING" | "READY" | "FAILED" | "ARCHIVED"; createdAt: string; updatedAt: string; mediaAssets: MediaAsset[]; _count?: { captionDocuments: number; exports: number } };
export type MediaAsset = { id: string; projectId: string; originalFileName: string; storageKey: string; contentType: string; sizeBytes: string; status: "PENDING_UPLOAD" | "UPLOADED" | "PROCESSING" | "READY" | "FAILED"; uploadedAt?: string | null };
export type ProcessingJob = { id: string; type: "TRANSCRIBE" | "GENERATE_CAPTIONS" | "EXPORT"; status: "QUEUED" | "ACTIVE" | "COMPLETED" | "FAILED" | "CANCELLED"; progress: number; currentStage?: string | null; projectId: string; transcriptionId?: string | null };
export type CaptionSegment = { id: string; sequence: number; text: string; startMs: number; endMs: number; speakerId?: string | null; isEdited?: boolean };
export type CaptionDocument = { id: string; projectId: string; version: number; segments: CaptionSegment[] };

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
  create: (name: string) => apiRequest<{ project: Project }>("/projects", { method: "POST", body: JSON.stringify({ name }) })
};

export async function uploadMedia(projectId: string, file: File): Promise<MediaAsset> {
  const intent = await apiRequest<{ mediaAsset: MediaAsset; partSizeBytes: number; parts: Array<{ partNumber: number; url: string }> }>(`/projects/${projectId}/media/upload-intents`, { method: "POST", body: JSON.stringify({ fileName: file.name, contentType: file.type, sizeBytes: file.size, partSizeBytes: 10 * 1024 * 1024 }) });
  const completedParts: Array<{ partNumber: number; etag: string }> = [];
  for (const part of intent.parts) {
    const start = (part.partNumber - 1) * intent.partSizeBytes;
    const uploadResponse = await fetch(part.url, { method: "PUT", body: file.slice(start, Math.min(start + intent.partSizeBytes, file.size)) });
    if (!uploadResponse.ok) throw new Error(`Media part ${part.partNumber} failed to upload.`);
    const etag = uploadResponse.headers.get("ETag");
    if (!etag) throw new Error("Object storage did not return an ETag.");
    completedParts.push({ partNumber: part.partNumber, etag });
  }
  return (await apiRequest<{ mediaAsset: MediaAsset }>(`/projects/${projectId}/media/${intent.mediaAsset.id}/complete`, { method: "POST", body: JSON.stringify({ parts: completedParts }) })).mediaAsset;
}

export async function startTranscription(projectId: string, mediaAssetId: string, languageMode: "SINHALA" | "SINHALA_ENGLISH") {
  return apiRequest<{ job: ProcessingJob; transcription: { id: string } }>(`/projects/${projectId}/transcriptions`, { method: "POST", headers: { "Idempotency-Key": crypto.randomUUID() }, body: JSON.stringify({ mediaAssetId, languageMode, generateWordTimes: true }) });
}

export const jobsApi = { get: (jobId: string) => apiRequest<{ job: ProcessingJob }>(`/jobs/${jobId}`) };
export const captionsApi = {
  get: (projectId: string) => apiRequest<{ document: CaptionDocument }>(`/projects/${projectId}/captions`),
  update: (projectId: string, documentId: string, version: number, segments: CaptionSegment[]) => apiRequest<{ document: CaptionDocument }>(`/projects/${projectId}/captions/${documentId}`, { method: "PATCH", body: JSON.stringify({ version, segments: segments.map((segment) => ({ text: segment.text, startMs: segment.startMs, endMs: segment.endMs, speakerId: segment.speakerId })) }) }),
  createFromTranscription: (projectId: string, transcriptionId: string) => apiRequest<{ document: CaptionDocument }>(`/projects/${projectId}/captions/from-transcription/${transcriptionId}`, { method: "POST" })
};
export const exportsApi = { create: (projectId: string, documentId: string, format: "SRT" | "VTT" | "JSON") => apiRequest<{ export: { id: string }; job: ProcessingJob }>(`/projects/${projectId}/exports`, { method: "POST", body: JSON.stringify({ documentId, format }) }) };

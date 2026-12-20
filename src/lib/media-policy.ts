export const MAX_MEDIA_SIZE_BYTES = 5 * 1024 * 1024 * 1024;

const mediaContentTypes = {
  mp4: "video/mp4",
  mov: "video/quicktime",
  mkv: "video/x-matroska",
  webm: "video/webm",
  mp3: "audio/mpeg",
  wav: "audio/wav",
  m4a: "audio/mp4"
} as const;

export type MediaExtension = keyof typeof mediaContentTypes;

export function getMediaExtension(fileName: string): MediaExtension | null {
  const extension = fileName.toLowerCase().split(".").at(-1);
  return extension && extension in mediaContentTypes ? extension as MediaExtension : null;
}

export function getMediaContentType(file: File): string {
  const extension = getMediaExtension(file.name);
  return extension ? mediaContentTypes[extension] : file.type || "application/octet-stream";
}

export function validateMediaFile(file: File): string | null {
  const extension = getMediaExtension(file.name);
  if (!extension) return "Unsupported file format. Choose MP4, MOV, MKV, WEBM, MP3, WAV or M4A.";
  if (file.size <= 0) return "The selected file is empty.";
  if (file.size > MAX_MEDIA_SIZE_BYTES) return "Media files must be smaller than 5 GB.";
  return null;
}

export const mediaAcceptAttribute = ".mp4,.mov,.mkv,.webm,.mp3,.wav,.m4a,video/mp4,video/quicktime,video/x-matroska,video/webm,audio/mpeg,audio/wav,audio/mp4";

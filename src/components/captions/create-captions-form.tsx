"use client";

import { ChangeEvent, DragEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { CloudUpload, Eye, EyeOff, Sparkles } from "lucide-react";
import { ApiError, projectsApi, startTranscription, uploadMedia, waitForMediaReady } from "@/lib/api/client";
import { mediaAcceptAttribute, validateMediaFile } from "@/lib/media-policy";

export function CreateCaptionsForm() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [projectName, setProjectName] = useState("");
  const [language, setLanguage] = useState("si-en");
  const [googleApiKey, setGoogleApiKey] = useState("");
  const [showGoogleApiKey, setShowGoogleApiKey] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStage, setUploadStage] = useState<"uploading" | "finalizing" | "validating" | null>(null);
  const [error, setError] = useState("");

  function acceptFile(nextFile: File | undefined) {
    if (!nextFile) return;
    const validationError = validateMediaFile(nextFile);
    if (validationError) {
      setFile(null);
      setError(validationError);
      return;
    }
    setFile(nextFile);
    setUploadProgress(0);
    setError("");
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    acceptFile(event.target.files?.[0]);
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    acceptFile(event.dataTransfer.files[0]);
  }

  async function generateCaptions() {
    if (!file || !projectName.trim() || !googleApiKey.trim() || busy) return;
    setBusy(true); setError("");
    try {
      const { project } = await projectsApi.create(projectName.trim());
      setUploadStage("uploading");
      const mediaAsset = await uploadMedia(project.id, file, {
        onProgress: ({ percent }) => setUploadProgress(percent),
        onFinalizing: () => setUploadStage("finalizing")
      });
      setUploadStage("validating");
      const validatedMedia = await waitForMediaReady(project.id, mediaAsset.id);
      const languageMode = language === "si"
        ? "SINHALA"
        : language === "en"
          ? "ENGLISH"
          : language === "auto"
            ? "AUTO"
            : "SINHALA_ENGLISH";
      const { job } = await startTranscription(project.id, validatedMedia.id, languageMode, { provider: "GOOGLE_GEMINI", googleApiKey: googleApiKey.trim() });
      sessionStorage.setItem("creatorlk:processing", JSON.stringify({ projectId: project.id, jobId: job.id, fileName: file.name }));
      router.push(`/projects/${project.id}/processing`);
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : cause instanceof Error ? cause.message : "Unable to start caption generation.");
    } finally { setBusy(false); setUploadStage(null); }
  }

  return (
    <div className="create-card">
      <div
        className={`upload-dropzone${isDragging ? " is-dragging" : ""}${file ? " has-file" : ""}`}
        onDragEnter={(event) => { event.preventDefault(); setIsDragging(true); }}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
      >
        <span className="upload-icon"><CloudUpload size={20} /></span>
        {file ? <strong>{file.name}</strong> : <strong>Drag and drop your media here</strong>}
        <span>{file ? `${Math.max(1, Math.round(file.size / 1024))} KB selected` : "MP4, MOV, MKV, WebM, MP3, WAV or M4A"}</span>
        <label className="button button-secondary browse-button">
          {file ? "Replace file" : "Browse files"}
          <input type="file" accept={mediaAcceptAttribute} onChange={handleFileChange} />
        </label>
      </div>

      <div className="form-grid">
        <label className="field">
          <span>Project name</span>
          <input value={projectName} onChange={(event) => setProjectName(event.target.value)} placeholder="e.g. Weekend travel vlog" />
        </label>
        <label className="field">
          <span>Spoken language</span>
          <select value={language} onChange={(event) => setLanguage(event.target.value)}>
            <option value="si-en">Sinhala + English</option>
            <option value="si">Sinhala</option>
            <option value="en">English</option>
            <option value="auto">Auto detect</option>
          </select>
        </label>
        <label className="field google-key-field">
          <span>Google AI API key</span>
          <span className="secret-field">
            <input
              type={showGoogleApiKey ? "text" : "password"}
              value={googleApiKey}
              onChange={(event) => setGoogleApiKey(event.target.value)}
              placeholder="Paste your Google AI Studio key"
              autoComplete="off"
              spellCheck={false}
            />
            <button className="secret-toggle" type="button" aria-label={showGoogleApiKey ? "Hide Google AI API key" : "Show Google AI API key"} onClick={() => setShowGoogleApiKey((visible) => !visible)}>
              {showGoogleApiKey ? <EyeOff size={14} /> : <Eye size={14} />}
            </button>
          </span>
          <small className="field-hint">Your key is used for this caption job and encrypted before it is queued.</small>
        </label>
      </div>

      <div className="create-card-footer">
        <p>{uploadStage === "validating" ? "Validating the uploaded media and preparing audio in background workers…" : "Google AI transcribes the prepared audio and creates timestamped caption blocks."}</p>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="button button-primary" type="button" disabled={!file || !projectName.trim() || !googleApiKey.trim() || busy} onClick={() => void generateCaptions()}>
          <Sparkles size={15} /> {busy
            ? uploadStage === "validating"
              ? "Validating media…"
              : uploadStage === "finalizing"
                ? "Finalizing upload…"
                : `Uploading ${uploadProgress}%`
            : "Generate captions"}
        </button>
      </div>
    </div>
  );
}

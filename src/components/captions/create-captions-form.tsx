"use client";

import { ChangeEvent, DragEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { CloudUpload, Sparkles } from "lucide-react";
import { ApiError, projectsApi, startTranscription, uploadMedia } from "@/lib/api/client";

export function CreateCaptionsForm() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [projectName, setProjectName] = useState("");
  const [language, setLanguage] = useState("si-en");
  const [isDragging, setIsDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function acceptFile(nextFile: File | undefined) {
    if (!nextFile) return;
    setFile(nextFile);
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
    if (!file || !projectName.trim() || busy) return;
    setBusy(true); setError("");
    try {
      const { project } = await projectsApi.create(projectName.trim());
      const mediaAsset = await uploadMedia(project.id, file);
      const languageMode = language === "si" ? "SINHALA" : "SINHALA_ENGLISH";
      const { job } = await startTranscription(project.id, mediaAsset.id, languageMode);
      sessionStorage.setItem("creatorlk:processing", JSON.stringify({ projectId: project.id, jobId: job.id, fileName: file.name }));
      router.push(`/projects/${project.id}/processing`);
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : cause instanceof Error ? cause.message : "Unable to start caption generation.");
    } finally { setBusy(false); }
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
        <span>{file ? `${Math.max(1, Math.round(file.size / 1024))} KB selected` : "MP4, MOV, WebM, MP3, WAV or M4A"}</span>
        <label className="button button-secondary browse-button">
          {file ? "Replace file" : "Browse files"}
          <input type="file" accept="video/*,audio/*,.m4a" onChange={handleFileChange} />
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
          </select>
        </label>
      </div>

      <div className="create-card-footer">
        <p>Prototype transcription uses sample captions.</p>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="button button-primary" type="button" disabled={!file || !projectName.trim() || busy} onClick={() => void generateCaptions()}>
          <Sparkles size={15} /> {busy ? "Uploading…" : "Generate captions"}
        </button>
      </div>
    </div>
  );
}

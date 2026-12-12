"use client";

import { ChangeEvent, DragEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, CloudUpload, Sparkles } from "lucide-react";

export function CreateCaptionsForm() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [projectName, setProjectName] = useState("");
  const [language, setLanguage] = useState("si-en");
  const [isDragging, setIsDragging] = useState(false);
  const [isGenerated, setIsGenerated] = useState(false);

  function acceptFile(nextFile: File | undefined) {
    if (!nextFile) return;
    setFile(nextFile);
    setIsGenerated(false);
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    acceptFile(event.target.files?.[0]);
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    acceptFile(event.dataTransfer.files[0]);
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
        <button className="button button-primary" type="button" disabled={!file || !projectName.trim()} onClick={() => { setIsGenerated(true); router.push("/projects/ella-travel-vlog/processing"); }}>
          {isGenerated ? <><Check size={15} /> Captions generated</> : <><Sparkles size={15} /> Generate captions</>}
        </button>
      </div>
    </div>
  );
}

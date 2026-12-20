"use client";

import Link from "next/link";
import { ArrowLeft, ChevronDown, Download, Merge, Plus, Redo2, Scissors, Trash2, Undo2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError, captionsApi, exportsApi, mediaApi, projectsApi, type ExportFormat, type MediaPlayback, type Project } from "@/lib/api/client";
import { captionPresets, hexToRgba } from "@/lib/caption-style";
import type { CaptionStyle } from "@/lib/caption-style";
import { useEditorStore } from "@/stores/editor-store";
import { VideoPreview } from "./video-preview";
import { WaveformTimeline } from "./waveform-timeline";

type SaveStatus = "idle" | "unsaved" | "saving" | "saved" | "conflict" | "error";
type ExportStatus = "idle" | "queued" | "processing" | "completed" | "failed";

export function EditorView({ projectId }: { projectId: string }) {
  const [project, setProject] = useState<Project | null>(null);
  const [playback, setPlayback] = useState<MediaPlayback | null>(null);
  const [currentTimeMs, setCurrentTimeMs] = useState(0);
  const [seekToMs, setSeekToMs] = useState<number | null>(null);
  const [durationMs, setDurationMs] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
  const [exportFormat, setExportFormat] = useState<ExportFormat>("SRT");
  const [exportStatus, setExportStatus] = useState<ExportStatus>("idle");
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [error, setError] = useState("");
  const captionRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const documentId = useEditorStore((state) => state.documentId);
  const segments = useEditorStore((state) => state.segments);
  const style = useEditorStore((state) => state.style);
  const selectedId = useEditorStore((state) => state.selectedId);
  const dirty = useEditorStore((state) => state.dirty);
  const setDocument = useEditorStore((state) => state.setDocument);
  const setSelectedId = useEditorStore((state) => state.setSelectedId);
  const updateStyle = useEditorStore((state) => state.updateStyle);
  const updateSegment = useEditorStore((state) => state.updateSegment);
  const addSegment = useEditorStore((state) => state.addSegment);
  const deleteSelected = useEditorStore((state) => state.deleteSelected);
  const splitSelected = useEditorStore((state) => state.splitSelected);
  const mergeSelected = useEditorStore((state) => state.mergeSelected);
  const undo = useEditorStore((state) => state.undo);
  const redo = useEditorStore((state) => state.redo);

  useEffect(() => {
    let cancelled = false;
    void Promise.all([projectsApi.get(projectId), captionsApi.get(projectId)]).then(async ([projectResult, captionResult]) => {
      if (cancelled) return;
      setProject(projectResult.project);
      setDocument(captionResult.document);
      const mediaAsset = projectResult.project.mediaAssets.find((asset) => asset.status === "READY") ?? projectResult.project.mediaAssets[0];
      if (mediaAsset) {
        try {
          const mediaPlayback = await mediaApi.playback(projectId, mediaAsset.id);
          if (!cancelled) {
            setPlayback(mediaPlayback);
            if (mediaPlayback.durationMs) setDurationMs(Number(mediaPlayback.durationMs));
          }
        } catch {
          if (!cancelled) setError("The captions loaded, but the media preview is unavailable.");
        }
      }
    }).catch((cause) => {
      if (!cancelled) setError(cause instanceof ApiError ? cause.message : "Unable to open this project.");
    });
    return () => { cancelled = true; };
  }, [projectId, setDocument]);

  const selectedCaption = segments.find((caption) => caption.id === selectedId) ?? segments[0];
  const activeCaption = segments.find((caption) => currentTimeMs >= caption.startMs && currentTimeMs < caption.endMs);
  const activeId = activeCaption?.id ?? selectedCaption?.id ?? "";
  const totalDurationMs = durationMs || segments.at(-1)?.endMs || 1;

  useEffect(() => {
    if (isPlaying && activeId && activeId !== selectedId) setSelectedId(activeId);
  }, [activeId, isPlaying, selectedId, setSelectedId]);

  useEffect(() => {
    if (!isPlaying || !activeId) return;
    captionRefs.current[activeId]?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [activeId, isPlaying]);

  const persistCaptions = useCallback(async () => {
    const state = useEditorStore.getState();
    if (!state.documentId || !state.dirty) return;
    const snapshot = state.segments.map((segment) => ({ ...segment }));
    const snapshotStyle = { ...state.style };
    setSaveStatus("saving");
    setError("");
    try {
      const result = await captionsApi.update(projectId, state.documentId, state.version, snapshot, snapshotStyle);
      useEditorStore.getState().acknowledgeSave(result.document, snapshot, snapshotStyle);
      setSaveStatus("saved");
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 409) {
        setSaveStatus("conflict");
        setError("This document changed elsewhere. Reload it before saving your edits.");
      } else {
        setSaveStatus("error");
        setError(cause instanceof ApiError ? cause.message : "Unable to save caption changes.");
      }
    }
  }, [projectId]);

  useEffect(() => {
    if (!dirty) return;
    const timer = window.setTimeout(() => { void persistCaptions(); }, 900);
    return () => window.clearTimeout(timer);
  }, [dirty, persistCaptions, segments]);

  function updateTiming(id: string, field: "startMs" | "endMs", value: string) {
    const seconds = Number(value);
    if (Number.isFinite(seconds)) updateSegment(id, { [field]: Math.max(0, Math.round(seconds * 1000)) });
  }

  function selectCaption(id: string) {
    setSelectedId(id);
    const caption = segments.find((segment) => segment.id === id);
    if (caption) setSeekToMs(caption.startMs);
  }

  function seekTo(timeMs: number) {
    setSeekToMs(timeMs);
    setCurrentTimeMs(timeMs);
  }

  function applyPreset(presetId: string) {
    const preset = captionPresets.find((candidate) => candidate.id === presetId);
    if (preset) updateStyle({ ...preset.style });
  }

  function setStyleValue<Key extends keyof CaptionStyle>(key: Key, value: CaptionStyle[Key]) {
    updateStyle({ [key]: value } as Partial<CaptionStyle>);
  }

  async function exportCaptions() {
    if (!documentId) return;
    await persistCaptions();
    if (useEditorStore.getState().dirty) return;
    setExportStatus("queued");
    setDownloadUrl(null);
    setError("");
    try {
      const queued = await exportsApi.create(projectId, documentId, exportFormat);
      for (let attempt = 0; attempt < 300; attempt += 1) {
        await delay(1_000);
        const result = await exportsApi.get(projectId, queued.export.id);
        if (result.export.status === "COMPLETED") {
          setExportStatus("completed");
          setDownloadUrl(result.downloadUrl);
          return;
        }
        if (result.export.status === "FAILED") throw new Error("The export worker could not generate this file.");
        setExportStatus(result.export.status === "PROCESSING" ? "processing" : "queued");
      }
      throw new Error("The export is taking longer than expected. Check the project exports later.");
    } catch (cause) {
      setExportStatus("failed");
      setError(cause instanceof ApiError ? cause.message : "Unable to queue export.");
    }
  }

  if (error && !project) return <section className="editor-panel empty-state"><h1>Unable to open editor</h1><p>{error}</p><Link className="button button-primary" href="/projects">Back to projects</Link></section>;
  if (!project || !documentId) return <section className="editor-panel empty-state"><p>Loading your captions…</p></section>;

  return <div className="editor-page">
    <div className="editor-heading">
      <div className="editor-title"><Link className="back-link" href="/projects"><ArrowLeft size={17} /></Link><div><h1>{project.name}</h1><p>Sinhala + English · {segments.length} captions</p></div></div>
      <div className="editor-actions"><span className={`save-message save-${saveStatus}`} role="status">{saveStatus === "saving" ? "Saving…" : saveStatus === "saved" && !dirty ? "Saved" : saveStatus === "conflict" ? "Conflict" : saveStatus === "error" ? "Save failed" : dirty ? "Unsaved changes" : ""}</span><button className="button button-secondary" type="button" onClick={() => void persistCaptions()} disabled={!dirty || saveStatus === "saving"}>Save</button><span className="export-controls"><select value={exportFormat} onChange={(event) => setExportFormat(event.target.value as ExportFormat)} aria-label="Export format"><option value="SRT">SRT</option><option value="VTT">VTT</option><option value="TXT">TXT</option><option value="JSON">JSON</option><option value="MP4">MP4 with captions</option></select><button className="button button-primary" type="button" onClick={() => void exportCaptions()} disabled={exportStatus === "queued" || exportStatus === "processing"}><Download size={14} /> {exportStatus === "queued" ? "Queued…" : exportStatus === "processing" ? "Generating…" : `Export ${exportFormat}`}</button></span>{downloadUrl && <a className="export-download-link" href={downloadUrl} target="_blank" rel="noreferrer">Download {exportFormat}</a>}</div>
    </div>
    {error && <div className="editor-inline-error" role="alert">{error}{saveStatus === "conflict" && <button type="button" onClick={() => window.location.reload()}>Reload</button>}</div>}
    <div className="editor-toolbar" role="toolbar" aria-label="Caption editing actions"><button type="button" onClick={addSegment}><Plus size={14} /> Add</button><button type="button" onClick={splitSelected}><Scissors size={14} /> Split</button><button type="button" onClick={mergeSelected}><Merge size={14} /> Merge</button><button type="button" onClick={deleteSelected}><Trash2 size={14} /> Delete</button><span className="editor-toolbar-divider" /><button type="button" onClick={undo}><Undo2 size={14} /> Undo</button><button type="button" onClick={redo}><Redo2 size={14} /> Redo</button></div>
    <div className="editor-grid">
      <section className="editor-panel caption-panel"><h2>Captions</h2><div className="caption-list">{segments.map((caption) => <div className={`caption-item${caption.id === activeId ? " is-selected" : ""}`} key={caption.id} ref={(node) => { captionRefs.current[caption.id] = node; }} onClick={() => selectCaption(caption.id)}><div className="caption-item-heading"><button type="button" className="caption-select-button" onClick={() => selectCaption(caption.id)}>{caption.id === activeId ? "Active" : `Caption ${caption.sequence + 1}`}</button><span>{formatTime(caption.startMs)} — {formatTime(caption.endMs)}</span></div><textarea value={caption.text} onChange={(event) => updateSegment(caption.id, { text: event.target.value })} aria-label={`Caption ${caption.sequence + 1}`} /><div className="caption-timing-fields"><label>Start <input type="number" min="0" step="0.1" value={(caption.startMs / 1000).toFixed(1)} onChange={(event) => updateTiming(caption.id, "startMs", event.target.value)} /></label><label>End <input type="number" min="0" step="0.1" value={(caption.endMs / 1000).toFixed(1)} onChange={(event) => updateTiming(caption.id, "endMs", event.target.value)} /></label></div></div>)}</div></section>
      <section className="editor-panel preview-panel"><h2>Preview</h2><VideoPreview src={playback?.playbackUrl ?? null} contentType={playback?.contentType ?? "video/mp4"} style={style} seekToMs={seekToMs ?? selectedCaption?.startMs ?? null} captionText={activeCaption?.text} onTimeUpdate={setCurrentTimeMs} onDuration={setDurationMs} onPlaybackChange={setIsPlaying} /><div className="player-state"><span>{formatTime(currentTimeMs)} / {formatTime(totalDurationMs)}</span><span>{isPlaying ? "Playing" : "Paused"}</span></div></section>
      <section className="editor-panel style-panel"><h2>Caption style</h2><div className="style-template-grid">{captionPresets.map((preset) => <button className={`style-template${style.preset === preset.id ? " is-selected" : ""}`} key={preset.id} type="button" onClick={() => applyPreset(preset.id)}><span className={`template-preview ${preset.tone}`}><span>{preset.preview}</span></span><strong>{preset.name}</strong></button>)}</div><label className="editor-field"><span>Font family</span><span className="select-wrap"><select value={style.fontFamily} onChange={(event) => setStyleValue("fontFamily", event.target.value as CaptionStyle["fontFamily"])}><option>Inter</option><option>Noto Sans Sinhala</option><option>Arial</option></select><ChevronDown size={14} /></span></label><label className="editor-field"><span>Size · {style.fontSize}px</span><input type="range" min="12" max="64" value={style.fontSize} onChange={(event) => setStyleValue("fontSize", Number(event.target.value))} /></label><div className="style-two-columns"><label className="editor-field"><span>Text colour</span><input className="colour-picker" type="color" value={style.textColor} onChange={(event) => setStyleValue("textColor", event.target.value)} /></label><label className="editor-field"><span>Background</span><input className="colour-picker" type="color" value={style.backgroundColor} onChange={(event) => setStyleValue("backgroundColor", event.target.value)} /></label></div><label className="editor-field"><span>Background opacity · {Math.round(style.backgroundOpacity * 100)}%</span><input type="range" min="0" max="1" step="0.05" value={style.backgroundOpacity} onChange={(event) => setStyleValue("backgroundOpacity", Number(event.target.value))} /></label><div className="style-two-columns"><label className="editor-field"><span>Position</span><span className="select-wrap"><select value={style.position} onChange={(event) => setStyleValue("position", event.target.value as CaptionStyle["position"])}><option value="bottom">Bottom</option><option value="center">Center</option><option value="top">Top</option></select><ChevronDown size={14} /></span></label><label className="editor-field"><span>Alignment</span><span className="select-wrap"><select value={style.alignment} onChange={(event) => setStyleValue("alignment", event.target.value as CaptionStyle["alignment"])}><option value="left">Left</option><option value="center">Center</option><option value="right">Right</option></select><ChevronDown size={14} /></span></label></div><div className="style-checkboxes"><label><input type="checkbox" checked={style.fontWeight === 700} onChange={(event) => setStyleValue("fontWeight", event.target.checked ? 700 : 400)} /> Bold</label><label><input type="checkbox" checked={style.italic} onChange={(event) => setStyleValue("italic", event.target.checked)} /> Italic</label><label><input type="checkbox" checked={style.outline} onChange={(event) => setStyleValue("outline", event.target.checked)} /> Outline</label><label><input type="checkbox" checked={style.shadow} onChange={(event) => setStyleValue("shadow", event.target.checked)} /> Shadow</label></div><div className="style-two-columns"><label className="editor-field"><span>Line spacing</span><input type="range" min="0.8" max="2" step="0.1" value={style.lineSpacing} onChange={(event) => setStyleValue("lineSpacing", Number(event.target.value))} /></label><label className="editor-field"><span>Animation</span><span className="select-wrap"><select value={style.animation} onChange={(event) => setStyleValue("animation", event.target.value as CaptionStyle["animation"])}><option value="none">None</option><option value="fade">Fade</option><option value="pop">Pop</option><option value="karaoke">Karaoke</option></select><ChevronDown size={14} /></span></label></div><div className={`editor-style-sample preview-caption preview-${style.preset} caption-animation-${style.animation}`} style={{ fontFamily: style.fontFamily, fontSize: `${Math.max(12, style.fontSize * .65)}px`, color: style.textColor, backgroundColor: hexToRgba(style.backgroundColor, style.backgroundOpacity), fontWeight: style.fontWeight, fontStyle: style.italic ? "italic" : "normal", lineHeight: style.lineSpacing, textAlign: style.alignment, textShadow: style.shadow ? `0 2px ${style.shadowBlur}px rgb(0 0 0 / 40%)` : "none", WebkitTextStroke: style.outline ? `${style.outlineWidth}px ${style.outlineColor}` : "0 transparent", top: style.position === "top" ? "10px" : style.position === "center" ? "calc(50% - 20px)" : "auto", bottom: style.position === "bottom" ? "10px" : "auto" }}>{selectedCaption?.text ?? "Caption preview"}</div></section>
    </div>
    <WaveformTimeline url={playback?.audioPlaybackUrl ?? playback?.playbackUrl ?? null} durationMs={totalDurationMs} segments={segments} activeId={activeId} onSeek={seekTo} onSelect={selectCaption} />
  </div>;
}

function formatTime(milliseconds: number): string { const totalSeconds = Math.max(0, Math.floor(milliseconds / 1000)); return `${Math.floor(totalSeconds / 60).toString().padStart(2, "0")}:${(totalSeconds % 60).toString().padStart(2, "0")}`; }
function delay(milliseconds: number): Promise<void> { return new Promise((resolve) => window.setTimeout(resolve, milliseconds)); }

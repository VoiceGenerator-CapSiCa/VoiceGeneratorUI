"use client";

import Link from "next/link";
import { ArrowLeft, ChevronDown, Download, Pause, Play, Volume2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { ApiError, captionsApi, exportsApi, projectsApi, type CaptionDocument, type Project } from "@/lib/api/client";
import { templates } from "@/lib/demo-data";

const waveform = Array.from({ length: 140 }, (_, index) => 26 + Math.abs(Math.sin(index * 0.7)) * 49 + (index % 7) * 2);

export function EditorView({ projectId }: { projectId: string }) {
  const [project, setProject] = useState<Project | null>(null);
  const [document, setDocument] = useState<CaptionDocument | null>(null);
  const [selectedId, setSelectedId] = useState("");
  const [selectedTemplate, setSelectedTemplate] = useState("minimal-white");
  const [fontSize, setFontSize] = useState(24);
  const [background, setBackground] = useState("Dark");
  const [position, setPosition] = useState("Bottom");
  const [isPlaying, setIsPlaying] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    void Promise.all([projectsApi.get(projectId), captionsApi.get(projectId)]).then(([projectResult, captionResult]) => { setProject(projectResult.project); setDocument(captionResult.document); setSelectedId(captionResult.document.segments[0]?.id ?? ""); }).catch((cause) => setError(cause instanceof ApiError ? cause.message : "Unable to load this project."));
  }, [projectId]);

  const selectedCaption = document?.segments.find((caption) => caption.id === selectedId) ?? document?.segments[0];
  const selectedTemplateData = templates.find((template) => template.id === selectedTemplate) ?? templates[0]!;
  const captionBarWidths = useMemo(() => (document?.segments ?? []).map((caption) => ({ ...caption, width: `${Math.max(12, ((caption.endMs - caption.startMs) / Math.max(1, document?.segments.at(-1)?.endMs ?? 1)) * 100)}%` })), [document]);

  function updateCaption(id: string, text: string) { setDocument((current) => current ? { ...current, segments: current.segments.map((caption) => caption.id === id ? { ...caption, text } : caption) } : current); }
  async function saveCaptions() { if (!document || saving) return; setSaving(true); setMessage(""); try { const result = await captionsApi.update(projectId, document.id, document.version, document.segments); setDocument(result.document); setMessage("Saved"); } catch (cause) { setError(cause instanceof ApiError ? cause.message : "Unable to save captions."); } finally { setSaving(false); } }
  async function exportCaptions() { if (!document) return; try { await exportsApi.create(projectId, document.id, "SRT"); setMessage("Export queued"); } catch (cause) { setError(cause instanceof ApiError ? cause.message : "Unable to queue export."); } }

  if (error) return <section className="editor-panel empty-state"><h1>Unable to open editor</h1><p>{error}</p><Link className="button button-primary" href="/projects">Back to projects</Link></section>;
  if (!document || !project) return <section className="editor-panel empty-state"><p>Loading your captions…</p></section>;

  return <div className="editor-page">
    <div className="editor-heading"><div className="editor-title"><Link className="back-link" href="/projects"><ArrowLeft size={17} /></Link><div><h1>{project.name}</h1><p>Sinhala + English · {document.segments.length} captions</p></div></div><div className="editor-actions">{message && <span className="save-message">{message}</span>}<button className="button button-secondary" type="button" onClick={() => void saveCaptions()} disabled={saving}>{saving ? "Saving…" : "Save"}</button><button className="button button-primary" type="button" onClick={() => void exportCaptions()}><Download size={14} /> Export SRT</button></div></div>
    <div className="editor-grid">
      <section className="editor-panel caption-panel"><h2>Captions</h2><div className="caption-list">{document.segments.map((caption) => <button className={`caption-item${caption.id === selectedId ? " is-selected" : ""}`} key={caption.id} type="button" onClick={() => setSelectedId(caption.id)}><span className="caption-time">{formatTime(caption.startMs)} — {formatTime(caption.endMs)}</span><textarea value={caption.text} onChange={(event) => updateCaption(caption.id, event.target.value)} onClick={(event) => event.stopPropagation()} aria-label={`Caption ${caption.sequence + 1}`} /></button>)}</div></section>
      <section className="editor-panel preview-panel"><h2>Preview</h2><div className="video-preview"><div className="preview-scenery"><span className="sun" /><span className="hill hill-back" /><span className="hill hill-front" /><span className="river" /><span className="house house-one" /><span className="house house-two" /></div>{selectedCaption && <span className={`preview-caption preview-${selectedTemplateData.tone}`} style={{ fontSize: `${Math.max(16, fontSize * .65)}px`, bottom: position === "Bottom" ? "20px" : "auto", top: position === "Top" ? "20px" : "auto" }}>{selectedCaption.text}</span>}</div><div className="player-controls"><button className="player-play" type="button" onClick={() => setIsPlaying((current) => !current)} aria-label={isPlaying ? "Pause preview" : "Play preview"}>{isPlaying ? <Pause size={14} /> : <Play size={14} />}</button><span>00:00 / media</span><Volume2 size={14} /></div></section>
      <section className="editor-panel style-panel"><h2>Caption style</h2><div className="style-template-grid">{templates.map((template) => <button className={`style-template${selectedTemplate === template.id ? " is-selected" : ""}`} key={template.id} type="button" onClick={() => setSelectedTemplate(template.id)}><span className={`template-preview ${template.tone}`}><span>{template.preview}</span></span><strong>{template.name}</strong></button>)}</div><label className="editor-field"><span>Font</span><span className="select-wrap"><select defaultValue="Noto Sans Sinhala"><option>Noto Sans Sinhala</option><option>Inter</option><option>Arial</option></select><ChevronDown size={14} /></span></label><label className="editor-field"><span>Size · {fontSize}px</span><input type="range" min="16" max="36" value={fontSize} onChange={(event) => setFontSize(Number(event.target.value))} /></label><div className="style-two-columns"><label className="editor-field"><span>Colour</span><input className="colour-picker" type="color" defaultValue="#ffffff" /></label><label className="editor-field"><span>Background</span><span className="select-wrap"><select value={background} onChange={(event) => setBackground(event.target.value)}><option>Dark</option><option>Transparent</option><option>Light</option></select><ChevronDown size={14} /></span></label></div><label className="editor-field"><span>Position</span><span className="select-wrap"><select value={position} onChange={(event) => setPosition(event.target.value)}><option>Bottom</option><option>Center</option><option>Top</option></select><ChevronDown size={14} /></span></label></section>
    </div>
    <section className="editor-panel timeline-panel"><div className="timeline-heading"><h2>Timeline</h2><span>00:00</span></div><div className="timeline-ruler"><span>00:00</span><span>00:20</span><span>00:40</span><span>01:01</span><span>01:21</span></div><div className="waveform" aria-label="Audio waveform">{waveform.map((height, index) => <span key={index} style={{ height: `${height}%` }} />)}</div><div className="caption-bars">{captionBarWidths.map((caption, index) => <span key={caption.id} className={index === 0 ? "is-active" : ""} style={{ width: caption.width }}>{caption.text}</span>)}</div></section>
  </div>;
}

function formatTime(milliseconds: number): string { const seconds = Math.floor(milliseconds / 1000); return `${Math.floor(seconds / 60).toString().padStart(2, "0")}:${(seconds % 60).toString().padStart(2, "0")}`; }

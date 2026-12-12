"use client";

import Link from "next/link";
import { ArrowLeft, ChevronDown, Download, Pause, Play, Volume2 } from "lucide-react";
import { useMemo, useState } from "react";
import { templates } from "@/lib/demo-data";

type Caption = { id: string; start: string; end: string; text: string };

const initialCaptions: Caption[] = [
  { id: "caption-1", start: "00:00", end: "00:04", text: "ආයුබෝවන්! Welcome to Ella." },
  { id: "caption-2", start: "00:04", end: "00:08", text: "Next stop, පුංචි ශ්‍රී ලංකාවේ." },
  { id: "caption-3", start: "00:08", end: "00:12", text: "මේ view එක හරිම ලස්සනයි." },
  { id: "caption-4", start: "00:12", end: "00:16", text: "See you on the next adventure!" }
];

const waveform = Array.from({ length: 140 }, (_, index) => 26 + Math.abs(Math.sin(index * 0.7)) * 49 + (index % 7) * 2);

export function EditorView() {
  const [captions, setCaptions] = useState(initialCaptions);
  const [selectedId, setSelectedId] = useState(initialCaptions[0]!.id);
  const [selectedTemplate, setSelectedTemplate] = useState("minimal-white");
  const [fontSize, setFontSize] = useState(24);
  const [background, setBackground] = useState("Dark");
  const [position, setPosition] = useState("Bottom");
  const [isPlaying, setIsPlaying] = useState(false);
  const selectedCaption = captions.find((caption) => caption.id === selectedId) ?? initialCaptions[0]!;
  const selectedTemplateData = templates.find((template) => template.id === selectedTemplate) ?? templates[0]!;
  const captionBarWidths = useMemo(() => captions.map((caption) => ({ ...caption, width: `${Math.max(12, (Number(caption.end.slice(-2)) - Number(caption.start.slice(-2))) * 4)}%` })), [captions]);

  function updateCaption(id: string, text: string) {
    setCaptions((current) => current.map((caption) => caption.id === id ? { ...caption, text } : caption));
  }

  return (
    <div className="editor-page">
      <div className="editor-heading">
        <div className="editor-title">
          <Link className="back-link" href="/projects"><ArrowLeft size={17} /></Link>
          <div><h1>26</h1><p>Sinhala + English · 4 captions</p></div>
        </div>
        <button className="button button-primary" type="button"><Download size={14} /> Export</button>
      </div>

      <div className="editor-grid">
        <section className="editor-panel caption-panel">
          <h2>Captions</h2>
          <div className="caption-list">
            {captions.map((caption) => (
              <button className={`caption-item${caption.id === selectedId ? " is-selected" : ""}`} key={caption.id} type="button" onClick={() => setSelectedId(caption.id)}>
                <span className="caption-time">{caption.start} — {caption.end}</span>
                <textarea value={caption.text} onChange={(event) => updateCaption(caption.id, event.target.value)} onClick={(event) => event.stopPropagation()} aria-label={`Caption from ${caption.start} to ${caption.end}`} />
              </button>
            ))}
          </div>
        </section>

        <section className="editor-panel preview-panel">
          <h2>Preview</h2>
          <div className="video-preview">
            <div className="preview-scenery"><span className="sun" /><span className="hill hill-back" /><span className="hill hill-front" /><span className="river" /><span className="house house-one" /><span className="house house-two" /></div>
            <span className={`preview-caption preview-${selectedTemplateData.tone}`} style={{ fontSize: `${Math.max(16, fontSize * .65)}px`, bottom: position === "Bottom" ? "20px" : "auto", top: position === "Top" ? "20px" : "auto" }}>{selectedCaption.text}</span>
          </div>
          <div className="player-controls"><button className="player-play" type="button" onClick={() => setIsPlaying((current) => !current)} aria-label={isPlaying ? "Pause preview" : "Play preview"}>{isPlaying ? <Pause size={14} /> : <Play size={14} />}</button><span>00:00 / 01:21</span><Volume2 size={14} /></div>
        </section>

        <section className="editor-panel style-panel">
          <h2>Caption style</h2>
          <div className="style-template-grid">
            {templates.map((template) => <button className={`style-template${selectedTemplate === template.id ? " is-selected" : ""}`} key={template.id} type="button" onClick={() => setSelectedTemplate(template.id)}><span className={`template-preview ${template.tone}`}><span>{template.preview}</span></span><strong>{template.name}</strong></button>)}
          </div>
          <label className="editor-field"><span>Font</span><span className="select-wrap"><select defaultValue="Noto Sans Sinhala"><option>Noto Sans Sinhala</option><option>Inter</option><option>Arial</option></select><ChevronDown size={14} /></span></label>
          <label className="editor-field"><span>Size · {fontSize}px</span><input type="range" min="16" max="36" value={fontSize} onChange={(event) => setFontSize(Number(event.target.value))} /></label>
          <div className="style-two-columns"><label className="editor-field"><span>Colour</span><input className="colour-picker" type="color" defaultValue="#ffffff" /></label><label className="editor-field"><span>Background</span><span className="select-wrap"><select value={background} onChange={(event) => setBackground(event.target.value)}><option>Dark</option><option>Transparent</option><option>Light</option></select><ChevronDown size={14} /></span></label></div>
          <label className="editor-field"><span>Position</span><span className="select-wrap"><select value={position} onChange={(event) => setPosition(event.target.value)}><option>Bottom</option><option>Center</option><option>Top</option></select><ChevronDown size={14} /></span></label>
          <div className="style-checkboxes"><label><input type="checkbox" /> Outline</label><label><input type="checkbox" /> Shadow</label></div>
        </section>
      </div>

      <section className="editor-panel timeline-panel">
        <div className="timeline-heading"><h2>Timeline</h2><span>00:00</span></div>
        <div className="timeline-ruler"><span>00:00</span><span>00:20</span><span>00:40</span><span>01:01</span><span>01:21</span></div>
        <div className="waveform" aria-label="Audio waveform">{waveform.map((height, index) => <span key={index} style={{ height: `${height}%` }} />)}</div>
        <div className="caption-bars">{captionBarWidths.map((caption, index) => <span key={caption.id} className={index === 0 ? "is-active" : ""} style={{ width: caption.width }}>{caption.text}</span>)}</div>
      </section>
    </div>
  );
}

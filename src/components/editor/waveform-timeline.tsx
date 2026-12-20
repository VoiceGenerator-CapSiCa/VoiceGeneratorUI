"use client";

import { useEffect, useMemo, useRef } from "react";
import type { CaptionSegment } from "@/lib/api/client";

type WaveformTimelineProps = {
  url: string | null;
  durationMs: number;
  segments: CaptionSegment[];
  activeId: string;
  onSeek: (timeMs: number) => void;
  onSelect: (id: string) => void;
};

export function WaveformTimeline({ url, durationMs, segments, activeId, onSeek, onSelect }: WaveformTimelineProps) {
  const waveformRef = useRef<HTMLDivElement | null>(null);
  const timelineDuration = Math.max(durationMs, segments.at(-1)?.endMs ?? 1, 1);
  const bars = useMemo(() => segments.map((segment) => ({
    ...segment,
    left: `${(segment.startMs / timelineDuration) * 100}%`,
    width: `${Math.max(0.8, ((segment.endMs - segment.startMs) / timelineDuration) * 100)}%`
  })), [segments, timelineDuration]);

  useEffect(() => {
    if (!waveformRef.current || !url) return;
    let destroyed = false;
    let destroyWaveform: (() => void) | undefined;
    void import("wavesurfer.js").then(({ default: WaveSurfer }) => {
      if (destroyed || !waveformRef.current) return;
      const wavesurfer = WaveSurfer.create({
        container: waveformRef.current,
        url,
        height: 70,
        waveColor: "#a69bef",
        progressColor: "#5a48e9",
        cursorColor: "#3527b7",
        normalize: true,
        interact: true
      });
      wavesurfer.on("interaction", (time) => onSeek(Math.round(time * 1000)));
      destroyWaveform = () => wavesurfer.destroy();
    }).catch(() => undefined);
    return () => {
      destroyed = true;
      destroyWaveform?.();
    };
  }, [onSeek, url]);

  return <section className="editor-timeline-card">
    <div className="editor-timeline-heading"><strong>Timeline</strong><span>{formatTimelineTime(durationMs)}</span></div>
    <div className="editor-waveform-shell">
      <div ref={waveformRef} className="editor-waveform" aria-label="Audio waveform" />
      <div className="editor-caption-regions" aria-label="Caption timeline">
        {bars.map((segment) => <button
          className={`editor-caption-region${segment.id === activeId ? " is-active" : ""}`}
          key={segment.id}
          type="button"
          style={{ left: segment.left, width: segment.width }}
          title={segment.text}
          onClick={() => { onSelect(segment.id); onSeek(segment.startMs); }}
        />)}
      </div>
    </div>
  </section>;
}

function formatTimelineTime(milliseconds: number): string {
  const seconds = Math.max(0, Math.floor(milliseconds / 1000));
  return `${Math.floor(seconds / 60).toString().padStart(2, "0")}:${(seconds % 60).toString().padStart(2, "0")}`;
}

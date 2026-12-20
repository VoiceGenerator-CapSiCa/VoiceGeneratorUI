"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { selectPlayback, selectTime, usePlayer } from "@videojs/react";
import { Video, VideoPlayer, VideoSkin } from "@videojs/react/video";
import { hexToRgba, type CaptionStyle } from "@/lib/caption-style";

type VideoPreviewProps = {
  src: string | null;
  contentType: string;
  style: CaptionStyle;
  seekToMs: number | null;
  captionText?: string;
  onTimeUpdate: (timeMs: number) => void;
  onDuration: (durationMs: number) => void;
  onPlaybackChange: (playing: boolean) => void;
};

export function VideoPreview(props: VideoPreviewProps) {
  return <div className="editor-video-shell">
    <VideoPlayer>
      <VideoSkin>
        <Video src={props.src ?? undefined} playsInline />
      </VideoSkin>
      <VideoBridge {...props} />
    </VideoPlayer>
    {props.captionText && <div className={`editor-video-caption caption-animation-${props.style.animation}`} style={captionStyleToCss(props.style)}>{props.captionText}</div>}
    {!props.src && <div className="editor-media-placeholder">The original media preview will appear here when storage is configured.</div>}
  </div>;
}

function captionStyleToCss(style: CaptionStyle): CSSProperties {
  return {
    fontFamily: style.fontFamily,
    fontSize: `${style.fontSize}px`,
    color: style.textColor,
    backgroundColor: hexToRgba(style.backgroundColor, style.backgroundOpacity),
    fontWeight: style.fontWeight,
    fontStyle: style.italic ? "italic" : "normal",
    lineHeight: style.lineSpacing,
    textAlign: style.alignment,
    textShadow: style.shadow ? `0 2px ${style.shadowBlur}px rgb(0 0 0 / 40%)` : "none",
    WebkitTextStroke: style.outline ? `${style.outlineWidth}px ${style.outlineColor}` : "0 transparent",
    top: style.position === "top" ? "12px" : style.position === "center" ? "calc(50% - 20px)" : "auto",
    bottom: style.position === "bottom" ? "42px" : "auto"
  };
}

function VideoBridge({ seekToMs, onTimeUpdate, onDuration, onPlaybackChange }: Omit<VideoPreviewProps, "src" | "contentType" | "captionText">) {
  const time = usePlayer(selectTime);
  const playback = usePlayer(selectPlayback);
  const lastSeekRef = useRef<number | null>(null);

  useEffect(() => {
    if (!time) return;
    onTimeUpdate(Math.round(time.currentTime * 1000));
    if (Number.isFinite(time.duration) && time.duration > 0) onDuration(Math.round(time.duration * 1000));
  }, [onDuration, onTimeUpdate, time, time?.currentTime, time?.duration]);

  useEffect(() => {
    if (playback) onPlaybackChange(!playback.paused);
  }, [onPlaybackChange, playback, playback?.paused]);

  useEffect(() => {
    if (!time || seekToMs === null || seekToMs === lastSeekRef.current) return;
    lastSeekRef.current = seekToMs;
    void time.seek(seekToMs / 1000);
  }, [seekToMs, time]);

  return null;
}

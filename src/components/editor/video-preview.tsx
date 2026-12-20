"use client";

import { useEffect, useRef } from "react";
import { selectPlayback, selectTime, usePlayer } from "@videojs/react";
import { Video, VideoPlayer, VideoSkin } from "@videojs/react/video";

type VideoPreviewProps = {
  src: string | null;
  contentType: string;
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
    {props.captionText && <div className="editor-video-caption">{props.captionText}</div>}
    {!props.src && <div className="editor-media-placeholder">The original media preview will appear here when storage is configured.</div>}
  </div>;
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

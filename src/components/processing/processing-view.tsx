"use client";

import Link from "next/link";
import { Check, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError, jobsApi, type ProcessingJob } from "@/lib/api/client";

const steps = [
  { label: "Uploading", complete: true },
  { label: "Extracting Audio", complete: true },
  { label: "Google AI Transcription", active: true },
  { label: "Generating Timestamps" },
  { label: "Preparing Captions" }
];

export function ProcessingView({ projectId }: { projectId: string }) {
  const router = useRouter();
  const [job, setJob] = useState<ProcessingJob | null>(null);
  const [error, setError] = useState("");
  const [processingSession] = useState(() => {
    if (typeof window === "undefined") return null;
    const stored = sessionStorage.getItem("creatorlk:processing");
    return stored ? JSON.parse(stored) as { projectId?: string; jobId?: string } : null;
  });

  useEffect(() => {
    const details = processingSession ?? {};
    if (details.projectId === projectId && details.jobId) {
      let active = true;
      const poll = async () => {
        try {
          const result = await jobsApi.get(details.jobId!);
          if (!active) return;
          setJob(result.job);
          if (result.job.status === "COMPLETED") { sessionStorage.removeItem("creatorlk:processing"); router.replace(`/projects/${projectId}/editor`); return; }
          if (result.job.status === "FAILED" || result.job.status === "CANCELLED") { setError("Caption generation failed. Please try again."); return; }
          window.setTimeout(() => void poll(), 1500);
        } catch (cause) { if (active) setError(cause instanceof ApiError ? cause.message : "Unable to read processing status."); }
      };
      void poll();
      return () => { active = false; };
    }
  }, [projectId, processingSession, router]);

  if (error || !processingSession?.jobId || processingSession.projectId !== projectId) {
    return (
      <section className="processing-card processing-cancelled">
        <p className="eyebrow">02 / Transcribe &amp; generate</p>
        <h1>Caption generation cancelled</h1>
        <p className="processing-file">Uploaded media</p>
        <p className="processing-note">{error || "This processing session could not be found. Start a new upload."}</p>
        <Link className="button button-primary" href="/create-captions">Back to upload</Link>
      </section>
    );
  }

  return (
    <section className="processing-card">
      <p className="eyebrow">02 / Transcribe &amp; generate</p>
      <h1>Preparing your captions</h1>
      <p className="processing-file">Uploaded media</p>
      <div className="processing-wave" aria-label="Audio processing waveform">
        {Array.from({ length: 35 }, (_, index) => <span key={index} style={{ height: `${12 + Math.abs(Math.sin(index * 0.65)) * 42}px` }} />)}
      </div>
      <div className="processing-progress"><span style={{ width: `${job?.progress ?? 0}%` }} /></div>
      <div className="processing-percent">{job?.progress ?? 0}%</div>
      <div className="processing-steps">
        {steps.map((step, index) => {
          const complete = (job?.progress ?? 0) >= (index + 1) * 20;
          const active = !complete && (job?.currentStage?.toLowerCase().includes(step.label.split(" ")[0].toLowerCase()) || (job?.status === "ACTIVE" && index === 2));
          return <div className={`processing-step${active ? " is-active" : ""}`} key={step.label}>
            <span className={`step-marker${complete ? " is-complete" : ""}`}>{complete ? <Check size={11} /> : index + 1}</span>
            <span>{step.label}</span>
            {active ? <small>In progress</small> : null}
          </div>;
        })}
      </div>
      <Link className="button button-secondary processing-cancel" href="/create-captions"><X size={13} /> Leave processing</Link>
    </section>
  );
}

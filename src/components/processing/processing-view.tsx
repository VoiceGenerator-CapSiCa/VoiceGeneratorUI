"use client";

import Link from "next/link";
import { Check, X } from "lucide-react";
import { useState } from "react";

const steps = [
  { label: "Uploading", complete: true },
  { label: "Extracting Audio", complete: true },
  { label: "Recognizing Speech", active: true },
  { label: "Generating Timestamps" },
  { label: "Preparing Captions" }
];

export function ProcessingView() {
  const [cancelled, setCancelled] = useState(false);

  if (cancelled) {
    return (
      <section className="processing-card processing-cancelled">
        <p className="eyebrow">02 / Transcribe &amp; generate</p>
        <h1>Caption generation cancelled</h1>
        <p className="processing-file">27.mp4</p>
        <p className="processing-note">Your original media is safe. You can start this project again whenever you are ready.</p>
        <Link className="button button-primary" href="/create-captions">Back to upload</Link>
      </section>
    );
  }

  return (
    <section className="processing-card">
      <p className="eyebrow">02 / Transcribe &amp; generate</p>
      <h1>Preparing your captions</h1>
      <p className="processing-file">27.mp4</p>
      <div className="processing-wave" aria-label="Audio processing waveform">
        {Array.from({ length: 35 }, (_, index) => <span key={index} style={{ height: `${12 + Math.abs(Math.sin(index * 0.65)) * 42}px` }} />)}
      </div>
      <div className="processing-progress"><span /></div>
      <div className="processing-percent">48%</div>
      <div className="processing-steps">
        {steps.map((step, index) => (
          <div className={`processing-step${step.active ? " is-active" : ""}`} key={step.label}>
            <span className={`step-marker${step.complete ? " is-complete" : ""}`}>{step.complete ? <Check size={11} /> : index + 1}</span>
            <span>{step.label}</span>
            {step.active ? <small>In progress</small> : null}
          </div>
        ))}
      </div>
      <button className="button button-secondary processing-cancel" type="button" onClick={() => setCancelled(true)}><X size={13} /> Cancel</button>
    </section>
  );
}

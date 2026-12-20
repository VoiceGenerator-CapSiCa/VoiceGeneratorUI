"use client";

import Link from "next/link";
import { ArrowDown, ArrowRight, AudioWaveform, Check, ChevronDown, CirclePlay, Download, Languages, Scissors, SlidersHorizontal, Sparkles, Subtitles, Upload, Volume2 } from "lucide-react";
import { useEffect, useState } from "react";

const previewCaptions = [
  { time: "0:00", sinhala: "අද අපි යන්නේ ඇල්ලට.", english: "Today, we’re heading to Ella." },
  { time: "0:08", sinhala: "මේ තමයි ආරුක්කු නවයේ පාලම.", english: "This is the Nine Arch Bridge." },
  { time: "0:16", sinhala: "මේ දර්ශනය හරිම ලස්සනයි!", english: "What a beautiful view!" }
];

const featureCards = [
  { icon: Sparkles, tone: "violet", title: "Sinhala-first transcription", text: "Create a timed Sinhala transcript instead of starting with a blank timeline." },
  { icon: Languages, tone: "teal", title: "Made for mixed speech", text: "Keep Sinhala and English together when speakers switch languages mid-sentence." },
  { icon: SlidersHorizontal, tone: "violet", title: "Fine-tune every line", text: "Edit caption text and preview how every line looks before you export." },
  { icon: Subtitles, tone: "teal", title: "Styles for every story", text: "Choose a caption preset that fits your tutorial, vlog, or short-form video." },
  { icon: AudioWaveform, tone: "violet", title: "See the rhythm", text: "Use a visual timeline to follow the audio and find the caption you want to edit." },
  { icon: Download, tone: "teal", title: "Take your captions anywhere", text: "Download standard SRT subtitles for YouTube and other video editors." }
];

const workflowSteps = [
  { number: "01", icon: Upload, title: "Upload", text: "Start with the clip you want to caption." },
  { number: "02", icon: AudioWaveform, title: "Transcribe", text: "Turn speech into timed Sinhala and English captions." },
  { number: "03", icon: Scissors, title: "Edit", text: "Polish the wording and find a style that feels right." },
  { number: "04", icon: Download, title: "Export", text: "Download your subtitles and get ready to share." }
];

const presets = [
  { name: "Studio Clean", description: "White type · dark backdrop", tone: "clean" },
  { name: "Creator Pop", description: "Indigo highlight · bold type", tone: "pop" },
  { name: "Island Glow", description: "Turquoise highlight · navy type", tone: "glow" }
];

const faqs = [
  { question: "Can I caption videos that mix Sinhala and English?", answer: "Yes. creator.lk is designed for Sinhala and English code-switching, so both languages can stay together in one caption document." },
  { question: "Can I edit captions before exporting?", answer: "Yes. Open the editor, update any caption line, preview the result, and save your changes before exporting." },
  { question: "Which subtitle format can I export?", answer: "You can export standard SRT subtitles that work with YouTube and most popular video editors." },
  { question: "Do I need an account to try the demo?", answer: "You need an account to upload your own media, but you can explore the product workflow after creating a free workspace." }
];

function BrandMark() {
  return <span className="landing-brand-mark" aria-hidden="true"><span /><span /><span /><span /><span /></span>;
}

function EditorPreview({ activeCaption, compact = false }: { activeCaption: number; compact?: boolean }) {
  return (
    <div className={`landing-editor-preview${compact ? " is-compact" : ""}`}>
      <div className="landing-editor-toolbar">
        <div className="landing-window-dots" aria-hidden="true"><i /><i /><i /></div>
        <div className="landing-editor-title"><BrandMark /> <strong>Ella Travel Vlog</strong></div>
        <div className="landing-editor-status"><span /> {compact ? "Sample project" : "SRT downloaded"}</div>
        <span className="landing-export"><Download size={13} /> Export SRT</span>
      </div>
      <div className="landing-editor-body">
        <div className="landing-video-pane">
          <div className="landing-scene" aria-label="Animated Ella travel preview">
            <span className="landing-scene-label">PREVIEW</span>
            <span className="landing-scene-sun" />
            <span className="landing-scene-mountain landing-scene-mountain-back" />
            <span className="landing-scene-mountain landing-scene-mountain-front" />
            <span className="landing-scene-river" />
            <span className="landing-scene-train"><i /><i /><i /><i /></span>
            <span className="landing-preview-caption">
              <strong>{previewCaptions[activeCaption].sinhala}</strong>
              <small>{previewCaptions[activeCaption].english}</small>
            </span>
          </div>
          <div className="landing-player"><CirclePlay size={16} /><span>0:{String(activeCaption * 8).padStart(2, "0")} / 0:24</span><div className="landing-player-track"><span style={{ width: `${24 + activeCaption * 31}%` }} /></div><Volume2 size={14} /></div>
        </div>
        <div className="landing-caption-pane">
          <div className="landing-caption-pane-heading"><span><Subtitles size={13} /> Captions</span><span> Sinhala + English <ChevronDown size={13} /></span></div>
          {previewCaptions.map((caption, index) => <button className={`landing-caption-row${index === activeCaption ? " is-active" : ""}`} key={caption.time} type="button"><small>{caption.time}</small><span>{caption.sinhala}<br /><em>{caption.english}</em></span></button>)}
        </div>
      </div>
      <div className="landing-timeline">
        <div className="landing-time-ruler"><span>0:00</span><span>0:04</span><span>0:08</span><span>0:12</span><span>0:16</span><span>0:20</span><span>0:24</span></div>
        <div className="landing-waveform" aria-label="Animated audio waveform">{Array.from({ length: 64 }, (_, index) => <i key={index} style={{ height: `${18 + Math.abs(Math.sin(index * .9)) * 68}%` }} />)}</div>
      </div>
    </div>
  );
}

export function LandingPage() {
  const [activeCaption, setActiveCaption] = useState(0);
  const [billing, setBilling] = useState<"monthly" | "yearly">("monthly");
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => setActiveCaption((current) => (current + 1) % previewCaptions.length), 2400);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const elements = document.querySelectorAll<HTMLElement>(".landing-reveal");
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => { if (entry.isIntersecting) entry.target.classList.add("is-visible"); }), { threshold: .12 });
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  return <main className="landing-page">
    <header className="landing-header">
      <div className="landing-nav landing-container">
        <Link className="landing-brand" href="/"><BrandMark /><strong>creator<span>.lk</span></strong></Link>
        <nav className="landing-nav-links" aria-label="Marketing navigation">
          <a href="#features">Features</a>
          <a href="#how-it-works">How It Works</a>
          <a href="#pricing">Pricing</a>
        </nav>
        <div className="landing-nav-actions"><Link href="/login">Login</Link><Link className="landing-button landing-button-primary" href="/signup">Get Started <ArrowRight size={15} /></Link></div>
      </div>
    </header>

    <section className="landing-hero">
      <div className="landing-hero-grid" aria-hidden="true" />
      <span className="landing-orbit landing-orbit-one" aria-hidden="true" />
      <span className="landing-orbit landing-orbit-two" aria-hidden="true" />
      <span className="landing-floating-chip landing-floating-chip-left"><Subtitles size={14} /> සිංහල</span>
      <span className="landing-floating-chip landing-floating-chip-right"><AudioWaveform size={14} /> Sinhala + English</span>
      <div className="landing-container landing-hero-content">
        <span className="landing-eyebrow"><Sparkles size={14} /> AI-powered Sinhala captions</span>
        <h1>Your Sinhala videos,<br /><span>captions made effortless.</span></h1>
        <p>Create accurate Sinhala and Sinhala-English subtitles in minutes.<br />Transcribe, fine-tune, and export from one simple studio.</p>
        <div className="landing-hero-actions"><Link className="landing-button landing-button-primary" href="/signup">Start Creating Free <ArrowRight size={15} /></Link><a className="landing-button landing-button-secondary" href="#editor-showcase"><CirclePlay size={15} /> Watch Demo</a></div>
        <div className="landing-trust-row"><span><Check size={13} /> No credit card required</span><span><Check size={13} /> Built for Sinhala creators</span></div>
        <div className="landing-hero-preview landing-reveal is-visible"><EditorPreview activeCaption={activeCaption} /></div>
        <a className="landing-explore-link" href="#features">Explore creator.lk <ArrowDown size={15} /></a>
      </div>
    </section>

    <section className="landing-section landing-features" id="features">
      <div className="landing-container landing-section-heading landing-reveal"><span className="landing-eyebrow">Features</span><h2>Everything your captions<br />need.</h2><p>From your first transcript to the final export, keep your entire caption workflow in one place.</p></div>
      <div className="landing-container landing-feature-grid">{featureCards.map((feature, index) => { const Icon = feature.icon; return <article className="landing-feature-card landing-reveal" style={{ animationDelay: `${index * 70}ms` }} key={feature.title}><span className={`landing-feature-icon ${feature.tone}`}><Icon size={18} /></span><h3>{feature.title}</h3><p>{feature.text}</p></article>; })}</div>
    </section>

    <section className="landing-section landing-how" id="how-it-works">
      <div className="landing-container landing-section-heading landing-reveal"><span className="landing-eyebrow">How it works</span><h2>From clip to captions in four<br />steps.</h2><p>A simple workflow that leaves you more time to make your next video.</p></div>
      <div className="landing-container landing-workflow-grid">{workflowSteps.map((step, index) => { const Icon = step.icon; return <article className="landing-workflow-card landing-reveal" style={{ animationDelay: `${index * 90}ms` }} key={step.number}><div><span className="landing-feature-icon violet"><Icon size={17} /></span><b>{step.number}</b></div><h3>{step.title}</h3><p>{step.text}</p></article>; })}</div>
    </section>

    <section className="landing-section landing-showcase" id="editor-showcase">
      <div className="landing-container landing-showcase-grid landing-reveal"><div className="landing-showcase-copy"><span className="landing-eyebrow">Editor showcase</span><h2>Every word, right<br />where it belongs.</h2><p>Jump to any caption, polish the Sinhala or English, and see it in context before you export.</p><div className="landing-showcase-stats"><span><b>2</b>Caption languages</span><span><b>3</b>Subtitle presets</span></div><Link className="landing-button landing-button-primary" href="/signup">Try the editor <ArrowRight size={15} /></Link></div><EditorPreview activeCaption={activeCaption} compact /></div>
    </section>

    <section className="landing-section landing-presets"><div className="landing-container landing-section-heading landing-reveal"><span className="landing-eyebrow">Subtitle presets</span><h2>Give your captions a look of<br />their own.</h2><p>Pick a style to apply it to the sample editor.</p></div><div className="landing-container landing-preset-grid">{presets.map((preset, index) => <article className={`landing-preset-card landing-reveal${index === 0 ? " is-selected" : ""}`} style={{ animationDelay: `${index * 100}ms` }} key={preset.name}><div className={`landing-preset-image ${preset.tone}`}><span>{previewCaptions[1].sinhala}</span></div><div><h3>{preset.name}</h3><p>{preset.description}</p></div>{index === 0 ? <span className="landing-preset-check"><Check size={13} /></span> : null}</article>)}</div></section>

    <section className="landing-section landing-pricing" id="pricing"><div className="landing-container landing-section-heading landing-reveal"><span className="landing-eyebrow">Pricing</span><h2>A plan for every kind of<br />creator.</h2><p>Start free and explore plans for a bigger captioning workflow.</p></div><div className="landing-billing-toggle landing-reveal"><button className={billing === "monthly" ? "is-active" : ""} type="button" onClick={() => setBilling("monthly")}>Monthly</button><button className={billing === "yearly" ? "is-active" : ""} type="button" onClick={() => setBilling("yearly")}>Yearly</button></div><div className="landing-container landing-pricing-grid">{([["Free", "$0", "For your first few captions.", ["Explore the sample editor", "Sinhala and English captions", "Download SRT subtitles"], "Start free", ""], ["Creator", billing === "monthly" ? "$12" : "$9", "For creators who publish regularly.", ["Everything in Free", "120 transcription minutes per month", "All subtitle presets"], "Explore Creator", "popular"], ["Studio", billing === "monthly" ? "$29" : "$24", "For teams with more to caption.", ["Everything in Creator", "500 transcription minutes per month", "Priority support"], "Explore Studio", ""]] as Array<[string, string, string, string[], string, string]>).map(([name, price, description, benefits, action, tone]) => <article className={`landing-price-card landing-reveal${tone ? " is-popular" : ""}`} key={name}><div className="landing-price-head"><h3>{name}</h3>{tone ? <span>Most popular</span> : null}</div><p>{description}</p><strong>{price}<small>/ month</small></strong><em>{billing === "yearly" && name !== "Free" ? "Billed yearly" : name === "Free" ? "Free to try" : "Billed monthly"}</em><ul>{benefits.map((benefit) => <li key={benefit}><Check size={14} />{benefit}</li>)}</ul><Link className={`landing-button ${tone ? "landing-button-primary" : "landing-button-secondary"}`} href="/signup">{action} <ArrowRight size={15} /></Link></article>)}</div></section>

    <section className="landing-section landing-faq" id="faq"><div className="landing-container landing-section-heading landing-reveal"><span className="landing-eyebrow">FAQ</span><h2>Good to know.</h2><p>A few answers before you start captioning.</p></div><div className="landing-faq-list landing-reveal">{faqs.map((faq, index) => <div className={`landing-faq-item${openFaq === index ? " is-open" : ""}`} key={faq.question}><button type="button" aria-expanded={openFaq === index} onClick={() => setOpenFaq(openFaq === index ? -1 : index)}><span>{faq.question}</span><ChevronDown size={16} /></button>{openFaq === index ? <p>{faq.answer}</p> : null}</div>)}</div></section>

    <section className="landing-cta-section"><div className="landing-container landing-cta landing-reveal"><Sparkles size={22} /><h2>Let every word be seen.</h2><p>Create Sinhala captions your audience can follow, with or without sound.</p><Link className="landing-button landing-button-light" href="/signup">Start Creating Free <ArrowRight size={15} /></Link></div></section>
    <footer className="landing-footer"><div className="landing-container"><Link className="landing-brand" href="/"><BrandMark /><strong>creator<span>.lk</span></strong></Link><nav><a href="#features">Features</a><a href="#how-it-works">How It Works</a><a href="#pricing">Pricing</a><a href="#faq">FAQ</a></nav><span>© 2026 creator.lk</span></div></footer>
  </main>;
}

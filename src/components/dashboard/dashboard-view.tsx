import Link from "next/link";
import { ArrowRight, AudioWaveform, Download, FolderOpen, Sparkles } from "lucide-react";
import { projects } from "@/lib/demo-data";
import { ProjectTable } from "@/components/projects/project-table";

export function DashboardView() {
  return (
    <div className="dashboard-page page-stack">
      <div className="welcome-heading">
        <p className="eyebrow"><span className="eyebrow-dot" /> Creator workspace</p>
        <h1>Welcome back, Anjali!</h1>
        <p>Pick up where you left off or start something new in your caption studio.</p>
      </div>

      <section className="hero-card" aria-labelledby="hero-title">
        <div className="hero-copy">
          <span className="hero-kicker"><Sparkles size={12} /> AI caption studio</span>
          <h2 id="hero-title">Give every story a voice.</h2>
          <p>Turn your audio or video into accurate Sinhala and Sinhala-English captions in minutes.</p>
          <Link className="button button-primary" href="/create-captions">Upload media <ArrowRight size={15} /></Link>
        </div>
        <div className="hero-art" aria-hidden="true">
          <span className="orbit orbit-one" />
          <span className="orbit orbit-two" />
          <span className="hero-cross cross-one">＋</span>
          <span className="hero-cross cross-two">＋</span>
          <span className="hero-dot dot-one" />
          <span className="hero-dot dot-two" />
          <span className="caption-chip sinhala-chip"><AudioWaveform size={13} /> සතුටින්!</span>
          <span className="caption-chip english-chip"><AudioWaveform size={13} /> Hello, world!</span>
        </div>
      </section>

      <section className="stats-grid" aria-label="Workspace summary">
        <StatCard icon={<FolderOpen size={17} />} tone="violet" label="Total projects" value="03" detail="In your workspace" />
        <StatCard icon={<AudioWaveform size={17} />} tone="teal" label="Minutes transcribed" value="28.6" detail="of 100 monthly minutes" />
        <StatCard icon={<Download size={17} />} tone="orange" label="Exports completed" value="01" detail="Across all formats" />
      </section>

      <section className="section-block">
        <div className="section-heading">
          <div>
            <h2>Recent projects</h2>
            <p>Continue or revisit your latest work.</p>
          </div>
          <Link className="button button-secondary" href="/projects">View all projects <ArrowRight size={14} /></Link>
        </div>
        <ProjectTable projects={projects} />
      </section>
    </div>
  );
}

function StatCard({ icon, tone, label, value, detail }: { icon: React.ReactNode; tone: string; label: string; value: string; detail: string }) {
  return (
    <div className="stat-card">
      <span className={`stat-icon stat-icon-${tone}`}>{icon}</span>
      <div>
        <p>{label}</p>
        <strong>{value}</strong>
        <small>{detail}</small>
      </div>
    </div>
  );
}

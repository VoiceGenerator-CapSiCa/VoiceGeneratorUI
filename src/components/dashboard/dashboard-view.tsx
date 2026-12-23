"use client";

import Link from "next/link";
import { ArrowRight, AudioWaveform, Download, FolderOpen, Sparkles } from "lucide-react";

import { useEffect, useState } from "react";
import { projectsApi, type Project } from "@/lib/api/client";
import { toProjectTableItem } from "@/lib/project-view";
import { ProjectTable } from "@/components/projects/project-table";
import { useWorkspaceUser } from "@/components/workspace/workspace-user-context";

export function DashboardView() {
  const [projects, setProjects] = useState<Project[]>([]);
  const { user } = useWorkspaceUser();
  useEffect(() => {
    void projectsApi.list().then((projectResult) => { setProjects(projectResult.items); });
  }, []);
  const deleteProject = async (projectId: string) => {
    await projectsApi.delete(projectId);
    setProjects((current) => current.filter((project) => project.id !== projectId));
  };
  return (
    <div className="dashboard-page page-stack">
      <div className="welcome-heading">
        <p className="eyebrow"><span className="eyebrow-dot" /> Creator workspace</p>
        <h1>Welcome back, {user?.displayName ?? "Creator"}!</h1>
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
        <StatCard icon={<FolderOpen size={17} />} tone="violet" label="Total projects" value={String(projects.length).padStart(2, "0")} detail="In your workspace" />
        <StatCard icon={<AudioWaveform size={17} />} tone="teal" label="Minutes transcribed" value="—" detail="Usage tracking coming soon" />
        <StatCard icon={<Download size={17} />} tone="orange" label="Exports completed" value="—" detail="Across all formats" />
      </section>

      <section className="section-block">
        <div className="section-heading">
          <div>
            <h2>Recent projects</h2>
            <p>Continue or revisit your latest work.</p>
          </div>
          <Link className="button button-secondary" href="/projects">View all projects <ArrowRight size={14} /></Link>
        </div>
        <ProjectTable projects={projects.slice(0, 5).map(toProjectTableItem)} onDeleteProject={deleteProject} />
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

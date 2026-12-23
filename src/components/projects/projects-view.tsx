"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { ApiError, projectsApi, type Project } from "@/lib/api/client";
import { toProjectTableItem } from "@/lib/project-view";
import { PageHeader } from "@/components/workspace/page-header";
import { ProjectTable } from "./project-table";

export function ProjectsView() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [error, setError] = useState("");
  useEffect(() => { void projectsApi.list().then((result) => setProjects(result.items)).catch((cause) => setError(cause instanceof ApiError ? cause.message : "Unable to load projects.")); }, []);
  const deleteProject = async (projectId: string) => {
    await projectsApi.delete(projectId);
    setProjects((current) => current.filter((project) => project.id !== projectId));
  };
  return <div className="page-stack page-narrow-wide">
    <PageHeader title="My projects" description={`${projects.length} projects in your workspace.`} action={<Link className="button button-primary" href="/create-captions"><Plus size={15} /> Create Project</Link>} />
    {error ? <p className="form-error" role="alert">{error}</p> : <ProjectTable projects={projects.map(toProjectTableItem)} onDeleteProject={deleteProject} />}
  </div>;
}

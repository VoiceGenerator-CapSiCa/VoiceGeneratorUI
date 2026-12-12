import Link from "next/link";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/workspace/page-header";
import { ProjectTable } from "@/components/projects/project-table";
import { projects } from "@/lib/demo-data";

export default function ProjectsPage() {
  return (
    <div className="page-stack page-narrow-wide">
      <PageHeader title="My projects" description="3 projects in your workspace." action={<Link className="button button-primary" href="/create-captions"><Plus size={15} /> Create Project</Link>} />
      <ProjectTable projects={projects} />
    </div>
  );
}

import { MoreHorizontal } from "lucide-react";
import Link from "next/link";
import type { Project } from "@/lib/demo-data";

export function ProjectTable({ projects }: { projects: Project[] }) {
  return (
    <div className="project-table-wrap">
      <table className="project-table">
        <thead>
          <tr>
            <th>Project name</th>
            <th>Language</th>
            <th>Status</th>
            <th>Last edited</th>
            <th><span className="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          {projects.map((project) => (
            <tr key={project.id}>
              <td>
                <div className={`project-thumb ${project.thumbnail}`} aria-hidden="true"><span /></div>
                <div className="project-name"><Link href={`/projects/${project.id}/editor`}><strong>{project.name}</strong></Link><small>{project.duration}</small></div>
              </td>
              <td>{project.language}</td>
              <td><StatusBadge status={project.status} /></td>
              <td>{project.lastEdited}</td>
              <td><button className="table-action" type="button" aria-label={`More actions for ${project.name}`}><MoreHorizontal size={16} /></button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function StatusBadge({ status }: { status: Project["status"] }) {
  return <span className={`status-badge status-${status.toLowerCase()}`}><span />{status}</span>;
}

import type { Project } from "@/lib/api/client";
import type { ProjectTableItem } from "@/components/projects/project-table";

export function toProjectTableItem(project: Project): ProjectTableItem {
  return {
    id: project.id,
    name: project.name,
    duration: project.mediaAssets[0]?.originalFileName ?? "Media pending",
    language: "Sinhala + English",
    status: project.status === "READY" ? "Ready" : project.status === "PROCESSING" ? "Processing" : project.status === "FAILED" ? "Failed" : project.status === "ARCHIVED" ? "Draft" : "Draft",
    lastEdited: new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(project.updatedAt)),
    thumbnail: "thumb-forest"
  };
}

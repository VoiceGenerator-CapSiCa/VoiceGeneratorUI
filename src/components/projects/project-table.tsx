"use client";

import { MoreHorizontal, Trash2, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
export type ProjectTableItem = {
  id: string;
  name: string;
  duration: string;
  language: string;
  status: "Ready" | "Draft" | "Exported" | "Processing" | "Failed";
  lastEdited: string;
  thumbnail: string;
};

export function ProjectTable({ projects, onDeleteProject }: { projects: ProjectTableItem[]; onDeleteProject: (projectId: string) => Promise<void> }) {
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<ProjectTableItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const closeMenu = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setOpenMenuId(null);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenMenuId(null);
    };
    document.addEventListener("pointerdown", closeMenu);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeMenu);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setIsDeleting(true);
    setDeleteError("");
    try {
      await onDeleteProject(pendingDelete.id);
      setPendingDelete(null);
    } catch (cause) {
      setDeleteError(cause instanceof Error ? cause.message : "Unable to delete this project.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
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
              <td>
                <div className="project-actions" ref={openMenuId === project.id ? menuRef : undefined}>
                  <button className="table-action" type="button" aria-label={`More actions for ${project.name}`} aria-expanded={openMenuId === project.id} onClick={() => setOpenMenuId((current) => current === project.id ? null : project.id)}><MoreHorizontal size={16} /></button>
                  {openMenuId === project.id ? <div className="project-action-menu" role="menu">
                    <Link href={`/projects/${project.id}/editor`} role="menuitem" onClick={() => setOpenMenuId(null)}>Open editor</Link>
                    <button type="button" role="menuitem" className="project-delete-action" onClick={() => { setOpenMenuId(null); setDeleteError(""); setPendingDelete(project); }}><Trash2 size={13} /> Delete</button>
                  </div> : null}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
      {pendingDelete ? <div className="modal-backdrop" role="presentation">
        <section className="delete-dialog" role="alertdialog" aria-modal="true" aria-labelledby="delete-project-title" aria-describedby="delete-project-description">
          <button className="dialog-close" type="button" aria-label="Close delete dialog" onClick={() => setPendingDelete(null)} disabled={isDeleting}><X size={17} /></button>
          <span className="delete-dialog-icon"><Trash2 size={18} /></span>
          <h2 id="delete-project-title">Delete project?</h2>
          <p id="delete-project-description">This will permanently delete <strong>{pendingDelete.name}</strong>, its captions, and all media files from storage. This action cannot be undone.</p>
          {deleteError ? <p className="form-error" role="alert">{deleteError}</p> : null}
          <div className="dialog-actions"><button className="button button-secondary" type="button" onClick={() => setPendingDelete(null)} disabled={isDeleting}>Cancel</button><button className="button button-danger" type="button" onClick={() => void confirmDelete()} disabled={isDeleting}>{isDeleting ? "Deleting…" : "Delete project"}</button></div>
        </section>
      </div> : null}
    </>
  );
}

function StatusBadge({ status }: { status: ProjectTableItem["status"] }) {
  return <span className={`status-badge status-${status.toLowerCase()}`}><span />{status}</span>;
}

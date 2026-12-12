import type { ReactNode } from "react";
import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";

export function WorkspaceShell({ children }: { children: ReactNode }) {
  return (
    <div className="workspace-shell">
      <Sidebar />
      <div className="workspace-main">
        <Topbar />
        <main className="workspace-content">{children}</main>
      </div>
    </div>
  );
}

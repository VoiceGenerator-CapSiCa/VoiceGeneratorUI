"use client";

import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { authApi } from "@/lib/api/client";
import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";

export function WorkspaceShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    void authApi.me().then(() => { if (active) setReady(true); }).catch(() => { router.replace(`/login?next=${encodeURIComponent(pathname)}`); });
    return () => { active = false; };
  }, [pathname, router]);

  if (!ready) return <div className="workspace-loading">Loading your workspace…</div>;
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

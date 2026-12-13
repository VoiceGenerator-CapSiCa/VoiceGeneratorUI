"use client";

import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { authApi, type User } from "@/lib/api/client";
import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";
import { WorkspaceUserProvider } from "./workspace-user-context";

export function WorkspaceShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    let active = true;
    void authApi.me().then(({ user: currentUser }) => {
      if (active) {
        setUser(currentUser);
        setReady(true);
      }
    }).catch(() => { router.replace(`/login?next=${encodeURIComponent(pathname)}`); });
    return () => { active = false; };
  }, [pathname, router]);

  if (!ready || !user) return <div className="workspace-loading">Loading your workspace…</div>;
  return (
    <WorkspaceUserProvider user={user} setUser={setUser}>
      <div className="workspace-shell">
        <Sidebar />
        <div className="workspace-main">
          <Topbar />
          <main className="workspace-content">{children}</main>
        </div>
      </div>
    </WorkspaceUserProvider>
  );
}

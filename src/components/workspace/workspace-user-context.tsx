"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { User } from "@/lib/api/client";

type WorkspaceUserContextValue = {
  user: User;
  setUser: (user: User) => void;
};

const WorkspaceUserContext = createContext<WorkspaceUserContextValue | null>(null);

export function WorkspaceUserProvider({ user, setUser, children }: WorkspaceUserContextValue & { children: ReactNode }) {
  return <WorkspaceUserContext.Provider value={{ user, setUser }}>{children}</WorkspaceUserContext.Provider>;
}

export function useWorkspaceUser() {
  const context = useContext(WorkspaceUserContext);
  if (!context) throw new Error("useWorkspaceUser must be used inside WorkspaceUserProvider.");
  return context;
}

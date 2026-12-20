"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Captions,
  CircleHelp,
  FolderOpen,
  Gauge,
  LayoutDashboard,
  PanelsTopLeft,
  Settings,
  Sparkles
} from "lucide-react";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/projects", label: "My Projects", icon: FolderOpen },
  { href: "/create-captions", label: "Create Captions", icon: Captions },
  { href: "/templates", label: "Templates", icon: PanelsTopLeft },
  { href: "/usage", label: "Usage & Plan", icon: Gauge },
  { href: "/settings", label: "Settings", icon: Settings }
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sidebar">
      <Link className="brand" href="/dashboard" aria-label="creator.lk dashboard">
        <span className="brand-mark" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
          <span />
        </span>
        <span className="brand-copy">
          <strong>creator.lk</strong>
          <small>Sinhala Caption<br />Studio</small>
        </span>
      </Link>

      <div className="sidebar-content">
        <p className="sidebar-label">Workspace</p>
        <nav className="sidebar-nav" aria-label="Workspace navigation">
          {navItems.map(({ href, label, icon: Icon }) => {
            const isProjectEditor = href === "/create-captions" && pathname.startsWith("/projects/");
            const isActive = pathname === href || isProjectEditor || (href === "/dashboard" && pathname === "/");
            return (
              <Link className={`nav-item${isActive ? " is-active" : ""}`} href={href} key={href}>
                <Icon size={15} strokeWidth={1.8} aria-hidden="true" />
                <span>{label}</span>
                {isActive ? <span className="nav-active-indicator" aria-hidden="true" /> : null}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="sidebar-bottom">
        <div className="plan-card">
          <div className="plan-heading"><Sparkles size={13} /> <strong>Free plan</strong></div>
          <div className="plan-meta"><span>28.6 / 100 min</span><span>29%</span></div>
          <div className="progress-track"><span style={{ width: "29%" }} /></div>
          <Link href="/usage">View plan <span aria-hidden="true">↗</span></Link>
        </div>
        <Link className="support-link" href="/settings"><CircleHelp size={14} /> Help &amp; support</Link>
      </div>
    </aside>
  );
}

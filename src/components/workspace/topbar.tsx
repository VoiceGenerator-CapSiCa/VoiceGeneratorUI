import Link from "next/link";
import { Bell, ChevronDown, Command, PanelLeftClose, Plus, Search } from "lucide-react";

export function Topbar() {
  return (
    <header className="topbar">
      <button className="icon-button sidebar-toggle" type="button" aria-label="Collapse sidebar">
        <PanelLeftClose size={15} />
      </button>
      <label className="search-box">
        <Search size={14} aria-hidden="true" />
        <input type="search" placeholder="Search projects..." aria-label="Search projects" />
        <span className="shortcut"><Command size={10} /> K</span>
      </label>
      <div className="topbar-actions">
        <button className="icon-button notification-button" type="button" aria-label="Notifications">
          <Bell size={16} />
          <span aria-hidden="true" />
        </button>
        <button className="profile-button" type="button" aria-label="Open profile menu">
          <span className="avatar">AP</span>
          <ChevronDown size={13} />
        </button>
        <Link className="button button-primary topbar-create" href="/create-captions">
          <Plus size={15} strokeWidth={2.2} /> Create Project
        </Link>
      </div>
    </header>
  );
}

"use client";

import Link from "next/link";
import { Bell, ChevronDown, Command, PanelLeftClose, Plus, Search, Settings, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useWorkspaceUser } from "./workspace-user-context";

function getInitials(displayName: string) {
  const words = displayName.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words.at(-1)?.[0] ?? ""}`.toUpperCase();
}

export function Topbar() {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const { user } = useWorkspaceUser();
  const displayName = user?.displayName?.trim() || "Creator";
  const initials = getInitials(displayName);

  useEffect(() => {
    if (!isProfileOpen && !isNotificationsOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsProfileOpen(false);
        setIsNotificationsOpen(false);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isNotificationsOpen, isProfileOpen]);

  const toggleProfile = () => {
    setIsNotificationsOpen(false);
    setIsProfileOpen((open) => !open);
  };

  const toggleNotifications = () => {
    setIsProfileOpen(false);
    setIsNotificationsOpen((open) => !open);
  };

  return (
    <>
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
          <button className="icon-button notification-button" type="button" aria-label="Open notifications" aria-expanded={isNotificationsOpen} aria-haspopup="dialog" onClick={toggleNotifications}>
            <Bell size={16} />
            <span aria-hidden="true" />
          </button>
          <button className="profile-button" type="button" aria-label="Open profile" aria-expanded={isProfileOpen} aria-haspopup="dialog" onClick={toggleProfile}>
            <span className="avatar" aria-hidden="true">{initials}</span>
            <ChevronDown size={13} />
          </button>
          <Link className="button button-primary topbar-create" href="/create-captions">
            <Plus size={15} strokeWidth={2.2} /> Create Project
          </Link>
        </div>
      </header>

      {isProfileOpen ? (
        <div className="profile-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setIsProfileOpen(false); }}>
          <section className="profile-modal" role="dialog" aria-modal="true" aria-labelledby="profile-modal-title">
            <div className="profile-modal-heading">
              <h2 id="profile-modal-title">Profile</h2>
              <button className="profile-modal-close" type="button" aria-label="Close profile" onClick={() => setIsProfileOpen(false)}>
                <X size={18} />
              </button>
            </div>
            <p className="profile-modal-name">{displayName}</p>
            <p className="profile-modal-meta">Creator workspace · Free plan</p>
            <Link className="profile-settings-link" href="/settings" onClick={() => setIsProfileOpen(false)}>
              <Settings size={15} /> Profile settings
            </Link>
          </section>
        </div>
      ) : null}

      {isNotificationsOpen ? (
        <div className="profile-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setIsNotificationsOpen(false); }}>
          <section className="profile-modal notification-modal" role="dialog" aria-modal="true" aria-labelledby="notification-modal-title">
            <div className="profile-modal-heading">
              <h2 id="notification-modal-title">Notifications</h2>
              <button className="profile-modal-close" type="button" aria-label="Close notifications" onClick={() => setIsNotificationsOpen(false)}>
                <X size={18} />
              </button>
            </div>
            <p className="notification-message">Your workspace is ready. Open a sample project or upload your own media to get started.</p>
          </section>
        </div>
      ) : null}
    </>
  );
}

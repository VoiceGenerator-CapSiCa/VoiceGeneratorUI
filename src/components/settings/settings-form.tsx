"use client";

import { useState, type FormEvent } from "react";
import { Check } from "lucide-react";
import { ApiError, authApi } from "@/lib/api/client";
import { useWorkspaceUser } from "@/components/workspace/workspace-user-context";

export function SettingsForm() {
  const { user, setUser } = useWorkspaceUser();
  const [displayName, setDisplayName] = useState(user.displayName);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setSaved(false);
    setError(null);

    try {
      const result = await authApi.updateProfile(displayName);
      setUser(result.user);
      setDisplayName(result.user.displayName);
      setSaved(true);
    } catch (requestError: unknown) {
      setError(requestError instanceof ApiError ? requestError.message : "Unable to update your display name.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="settings-card" onSubmit={handleSubmit}>
      <label className="field">
        <span>Display name</span>
        <input required minLength={2} maxLength={80} value={displayName} onChange={(event) => { setDisplayName(event.target.value); setSaved(false); setError(null); }} />
      </label>
      {error ? <p className="form-error">{error}</p> : null}
      <div className="settings-footer">
        <p>Changes are saved to your account.</p>
        <button className="button button-primary" type="submit" disabled={saving}>{saving ? "Saving..." : saved ? <><Check size={14} /> Saved</> : "Save changes"}</button>
      </div>
    </form>
  );
}

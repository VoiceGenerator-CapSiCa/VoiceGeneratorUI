"use client";

import { useState } from "react";
import { Check } from "lucide-react";

export function SettingsForm() {
  const [displayName, setDisplayName] = useState("Anjali Perera");
  const [saved, setSaved] = useState(false);

  return (
    <form className="settings-card" onSubmit={(event) => { event.preventDefault(); setSaved(true); }}>
      <label className="field">
        <span>Display name</span>
        <input value={displayName} onChange={(event) => { setDisplayName(event.target.value); setSaved(false); }} />
      </label>
      <div className="settings-footer">
        <p>Changes apply to this session only.</p>
        <button className="button button-primary" type="submit">{saved ? <><Check size={14} /> Saved</> : "Save changes"}</button>
      </div>
    </form>
  );
}

"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { templates } from "@/lib/demo-data";

export function TemplateGrid() {
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <div className="template-grid">
      {templates.map((template) => (
        <button className={`template-card${selected === template.id ? " is-selected" : ""}`} key={template.id} type="button" onClick={() => setSelected(template.id)}>
          <span className={`template-preview ${template.tone}`}><span>{template.preview}</span></span>
          <span className="template-name">{template.name}</span>
          {selected === template.id ? <span className="template-check"><Check size={12} /></span> : null}
        </button>
      ))}
    </div>
  );
}

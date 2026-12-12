export type ProjectStatus = "Ready" | "Draft" | "Exported";

export type Project = {
  id: string;
  name: string;
  duration: string;
  language: string;
  status: ProjectStatus;
  lastEdited: string;
  thumbnail: string;
};

export const projects: Project[] = [
  {
    id: "ella-travel-vlog",
    name: "Ella Travel Vlog",
    duration: "08:18",
    language: "Sinhala + English",
    status: "Ready",
    lastEdited: "Today",
    thumbnail: "thumb-forest"
  },
  {
    id: "sunset-stories",
    name: "Sunset Stories — Episode 01",
    duration: "13:16",
    language: "Sinhala",
    status: "Draft",
    lastEdited: "Yesterday",
    thumbnail: "thumb-sunset"
  },
  {
    id: "colombo-street-food",
    name: "Colombo Street Food Tour",
    duration: "07:02",
    language: "Sinhala + English",
    status: "Exported",
    lastEdited: "Dec 9",
    thumbnail: "thumb-city"
  }
];

export const templates = [
  { id: "minimal-white", name: "Minimal White", tone: "minimal-white", preview: "Aa" },
  { id: "bold-creator", name: "Bold Creator", tone: "bold-creator", preview: "Aa" },
  { id: "modern-outline", name: "Modern Outline", tone: "modern-outline", preview: "Aa" },
  { id: "highlight-style", name: "Highlight Style", tone: "highlight-style", preview: "Aa" }
] as const;

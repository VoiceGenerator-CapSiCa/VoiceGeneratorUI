export type CaptionStyle = {
  preset: string;
  fontFamily: "Inter" | "Noto Sans Sinhala" | "Arial";
  fontSize: number;
  textColor: string;
  backgroundColor: string;
  backgroundOpacity: number;
  outline: boolean;
  outlineWidth: number;
  outlineColor: string;
  shadow: boolean;
  shadowBlur: number;
  position: "top" | "center" | "bottom";
  alignment: "left" | "center" | "right";
  fontWeight: 400 | 600 | 700;
  italic: boolean;
  lineSpacing: number;
  animation: "none" | "fade" | "pop" | "karaoke";
};

export const DEFAULT_CAPTION_STYLE: CaptionStyle = {
  preset: "minimal-white", fontFamily: "Inter", fontSize: 24, textColor: "#ffffff",
  backgroundColor: "#10182d", backgroundOpacity: 0.88, outline: false, outlineWidth: 0,
  outlineColor: "#10182d", shadow: true, shadowBlur: 4, position: "bottom", alignment: "center",
  fontWeight: 600, italic: false, lineSpacing: 1.2, animation: "none"
};

export const captionPresets: ReadonlyArray<{ id: string; name: string; tone: string; preview: string; style: CaptionStyle }> = [
  { id: "minimal-white", name: "Minimal White", tone: "minimal-white", preview: "Aa", style: DEFAULT_CAPTION_STYLE },
  { id: "bold-creator", name: "Bold Creator", tone: "bold-creator", preview: "Aa", style: { ...DEFAULT_CAPTION_STYLE, preset: "bold-creator", fontSize: 28, fontWeight: 700, backgroundColor: "#5544df", backgroundOpacity: 0.95, animation: "pop" } },
  { id: "modern-outline", name: "Modern Outline", tone: "modern-outline", preview: "Aa", style: { ...DEFAULT_CAPTION_STYLE, preset: "modern-outline", backgroundOpacity: 0.18, outline: true, outlineWidth: 2 } },
  { id: "highlight-style", name: "Highlight Style", tone: "highlight-style", preview: "Aa", style: { ...DEFAULT_CAPTION_STYLE, preset: "highlight-style", textColor: "#10243c", backgroundColor: "#2ed1ba", backgroundOpacity: 0.95, fontWeight: 700, animation: "karaoke" } }
];

export function normalizeCaptionStyle(value: unknown): CaptionStyle {
  if (!value || typeof value !== "object") return DEFAULT_CAPTION_STYLE;
  const candidate = value as Partial<CaptionStyle>;
  return {
    ...DEFAULT_CAPTION_STYLE, ...candidate,
    preset: typeof candidate.preset === "string" ? candidate.preset : DEFAULT_CAPTION_STYLE.preset,
    fontFamily: isFontFamily(candidate.fontFamily) ? candidate.fontFamily : DEFAULT_CAPTION_STYLE.fontFamily,
    position: isPosition(candidate.position) ? candidate.position : DEFAULT_CAPTION_STYLE.position,
    alignment: isAlignment(candidate.alignment) ? candidate.alignment : DEFAULT_CAPTION_STYLE.alignment,
    animation: isAnimation(candidate.animation) ? candidate.animation : DEFAULT_CAPTION_STYLE.animation,
    fontWeight: isFontWeight(candidate.fontWeight) ? candidate.fontWeight : DEFAULT_CAPTION_STYLE.fontWeight
  };
}

function isFontFamily(value: unknown): value is CaptionStyle["fontFamily"] { return value === "Inter" || value === "Noto Sans Sinhala" || value === "Arial"; }
function isPosition(value: unknown): value is CaptionStyle["position"] { return value === "top" || value === "center" || value === "bottom"; }
function isAlignment(value: unknown): value is CaptionStyle["alignment"] { return value === "left" || value === "center" || value === "right"; }
function isAnimation(value: unknown): value is CaptionStyle["animation"] { return value === "none" || value === "fade" || value === "pop" || value === "karaoke"; }
function isFontWeight(value: unknown): value is CaptionStyle["fontWeight"] { return value === 400 || value === 600 || value === 700; }

export function hexToRgba(hex: string, opacity: number): string {
  const normalized = /^#[0-9a-f]{6}$/i.test(hex) ? hex.slice(1) : "10182d";
  const red = Number.parseInt(normalized.slice(0, 2), 16);
  const green = Number.parseInt(normalized.slice(2, 4), 16);
  const blue = Number.parseInt(normalized.slice(4, 6), 16);
  return `rgb(${red} ${green} ${blue} / ${Math.min(1, Math.max(0, opacity))})`;
}

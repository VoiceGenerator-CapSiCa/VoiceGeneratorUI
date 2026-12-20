import { create } from "zustand";
import type { CaptionDocument, CaptionSegment } from "@/lib/api/client";
import { DEFAULT_CAPTION_STYLE, normalizeCaptionStyle, type CaptionStyle } from "@/lib/caption-style";

type EditorState = {
  documentId: string;
  version: number;
  segments: CaptionSegment[];
  style: CaptionStyle;
  selectedId: string;
  past: CaptionSegment[][];
  future: CaptionSegment[][];
  dirty: boolean;
  setDocument: (document: CaptionDocument) => void;
  setSelectedId: (id: string) => void;
  updateStyle: (patch: Partial<CaptionStyle>) => void;
  updateSegment: (id: string, patch: Partial<Pick<CaptionSegment, "text" | "startMs" | "endMs">>) => void;
  addSegment: () => void;
  deleteSelected: () => void;
  splitSelected: () => void;
  mergeSelected: () => void;
  undo: () => void;
  redo: () => void;
  acknowledgeSave: (document: CaptionDocument, savedSegments: CaptionSegment[], savedStyle: CaptionStyle) => void;
};

const copySegments = (segments: CaptionSegment[]): CaptionSegment[] => segments.map((segment) => ({ ...segment }));
const equalSegments = (left: CaptionSegment[], right: CaptionSegment[]): boolean => JSON.stringify(left) === JSON.stringify(right);
const newId = (): string => globalThis.crypto?.randomUUID?.() ?? `caption-${Date.now()}-${Math.random().toString(16).slice(2)}`;

function resequence(segments: CaptionSegment[]): CaptionSegment[] {
  return segments.map((segment, sequence) => ({ ...segment, sequence }));
}

export const useEditorStore = create<EditorState>((set) => ({
  documentId: "",
  version: 1,
  segments: [],
  style: DEFAULT_CAPTION_STYLE,
  selectedId: "",
  past: [],
  future: [],
  dirty: false,

  setDocument: (document) => set({
    documentId: document.id,
    version: document.version,
    segments: copySegments(document.segments),
    style: normalizeCaptionStyle(document.style),
    selectedId: document.segments[0]?.id ?? "",
    past: [],
    future: [],
    dirty: false
  }),

  setSelectedId: (id) => set({ selectedId: id }),

  updateStyle: (patch) => set((state) => {
    const next = { ...state.style, ...patch };
    if (JSON.stringify(next) === JSON.stringify(state.style)) return state;
    return { style: next, dirty: true };
  }),

  updateSegment: (id, patch) => set((state) => {
    const next = state.segments.map((segment) => segment.id === id ? { ...segment, ...patch } : segment);
    if (equalSegments(next, state.segments)) return state;
    return { segments: next, past: [...state.past.slice(-49), copySegments(state.segments)], future: [], dirty: true };
  }),

  addSegment: () => set((state) => {
    const last = state.segments.at(-1);
    const startMs = last?.endMs ?? 0;
    const segment: CaptionSegment = { id: newId(), sequence: state.segments.length, text: "New caption", startMs, endMs: startMs + 1_000, isEdited: true };
    return { segments: [...state.segments, segment], selectedId: segment.id, past: [...state.past.slice(-49), copySegments(state.segments)], future: [], dirty: true };
  }),

  deleteSelected: () => set((state) => {
    const index = state.segments.findIndex((segment) => segment.id === state.selectedId);
    if (index < 0) return state;
    const next = resequence(state.segments.filter((segment) => segment.id !== state.selectedId));
    return { segments: next, selectedId: next[Math.min(index, next.length - 1)]?.id ?? "", past: [...state.past.slice(-49), copySegments(state.segments)], future: [], dirty: true };
  }),

  splitSelected: () => set((state) => {
    const index = state.segments.findIndex((segment) => segment.id === state.selectedId);
    const selected = state.segments[index];
    if (!selected) return state;
    const words = selected.text.replace(/\s+/g, " ").trim().split(" ");
    if (words.length < 2 || selected.endMs - selected.startMs < 2) return state;
    const splitIndex = Math.ceil(words.length / 2);
    const splitMs = Math.round((selected.startMs + selected.endMs) / 2);
    const first: CaptionSegment = { ...selected, text: words.slice(0, splitIndex).join(" "), endMs: splitMs, isEdited: true };
    const second: CaptionSegment = { ...selected, id: newId(), text: words.slice(splitIndex).join(" "), startMs: splitMs, isEdited: true };
    const next = resequence([...state.segments.slice(0, index), first, second, ...state.segments.slice(index + 1)]);
    return { segments: next, selectedId: first.id, past: [...state.past.slice(-49), copySegments(state.segments)], future: [], dirty: true };
  }),

  mergeSelected: () => set((state) => {
    const index = state.segments.findIndex((segment) => segment.id === state.selectedId);
    const current = state.segments[index];
    const nextSegment = state.segments[index + 1];
    if (!current || !nextSegment) return state;
    const merged: CaptionSegment = { ...current, text: `${current.text.trim()} ${nextSegment.text.trim()}`.trim(), endMs: Math.max(current.endMs, nextSegment.endMs), isEdited: true };
    const next = resequence([...state.segments.slice(0, index), merged, ...state.segments.slice(index + 2)]);
    return { segments: next, selectedId: merged.id, past: [...state.past.slice(-49), copySegments(state.segments)], future: [], dirty: true };
  }),

  undo: () => set((state) => {
    const previous = state.past.at(-1);
    if (!previous) return state;
    return { segments: copySegments(previous), past: state.past.slice(0, -1), future: [copySegments(state.segments), ...state.future].slice(0, 50), selectedId: previous[0]?.id ?? "", dirty: true };
  }),

  redo: () => set((state) => {
    const next = state.future[0];
    if (!next) return state;
    return { segments: copySegments(next), future: state.future.slice(1), past: [...state.past.slice(-49), copySegments(state.segments)], selectedId: next[0]?.id ?? "", dirty: true };
  }),

  acknowledgeSave: (document, savedSegments, savedStyle) => set((state) => ({
    documentId: document.id,
    version: document.version,
    ...(equalSegments(state.segments, savedSegments) && JSON.stringify(state.style) === JSON.stringify(savedStyle)
      ? { segments: copySegments(document.segments), style: normalizeCaptionStyle(document.style), dirty: false }
      : { dirty: true })
  }))
}));

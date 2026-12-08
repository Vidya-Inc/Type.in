import type { FontStyle, InkColor, Note, PaperTint, Settings } from '../types';
import { DEFAULT_SETTINGS, FONT_ORDER, INK_ORDER, MAX_CHARS, PAPER_ORDER } from './theme';

const NOTES_KEY = 'type-in:notes:v1';
const SETTINGS_KEY = 'type-in:settings:v1';

function isValidFont(val: unknown): val is FontStyle {
  return typeof val === 'string' && FONT_ORDER.includes(val as FontStyle);
}

function isValidPaper(val: unknown): val is PaperTint {
  return typeof val === 'string' && PAPER_ORDER.includes(val as PaperTint);
}

function isValidInk(val: unknown): val is InkColor {
  return typeof val === 'string' && INK_ORDER.includes(val as InkColor);
}

function safeReadStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeWriteStorage(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore quota or privacy-mode storage errors safely
  }
}

function normalizeNote(raw: unknown): Note | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  if (typeof obj.id !== 'string' || !obj.id.trim()) return null;
  if (typeof obj.text !== 'string') return null;

  const text = obj.text.slice(0, MAX_CHARS);
  if (text.trim().length === 0) return null;

  const now = Date.now();
  const createdAt = typeof obj.createdAt === 'number' && Number.isFinite(obj.createdAt) ? obj.createdAt : now;
  const updatedAt = typeof obj.updatedAt === 'number' && Number.isFinite(obj.updatedAt) ? obj.updatedAt : createdAt;

  return {
    id: obj.id,
    text,
    font: isValidFont(obj.font) ? obj.font : DEFAULT_SETTINGS.defaultFont,
    paper: isValidPaper(obj.paper) ? obj.paper : DEFAULT_SETTINGS.defaultPaper,
    ink: isValidInk(obj.ink) ? obj.ink : DEFAULT_SETTINGS.defaultInk,
    createdAt,
    updatedAt,
  };
}

export function loadNotes(): Note[] {
  const raw = safeReadStorage(NOTES_KEY);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map(normalizeNote)
      .filter((note): note is Note => note !== null)
      .sort((a, b) => b.updatedAt - a.updatedAt);
  } catch {
    return [];
  }
}

export function saveNotes(notes: Note[]): void {
  const clean = notes
    .filter((n) => n.text.trim().length > 0)
    .map((n) => ({ ...n, text: n.text.slice(0, MAX_CHARS) }))
    .sort((a, b) => b.updatedAt - a.updatedAt);
  safeWriteStorage(NOTES_KEY, JSON.stringify(clean));
}

export function upsertNote(note: Note): Note[] {
  const existing = loadNotes().filter((n) => n.id !== note.id);
  if (note.text.trim().length === 0) {
    saveNotes(existing);
    return existing;
  }
  const normalized: Note = {
    ...note,
    text: note.text.slice(0, MAX_CHARS),
  };
  const next = [normalized, ...existing].sort((a, b) => b.updatedAt - a.updatedAt);
  saveNotes(next);
  return next;
}

export function deleteNote(id: string): Note[] {
  const next = loadNotes().filter((n) => n.id !== id);
  saveNotes(next);
  return next;
}

export function clearAllNotes(): Note[] {
  saveNotes([]);
  return [];
}

export function loadSettings(): Settings {
  const raw = safeReadStorage(SETTINGS_KEY);
  if (!raw) return { ...DEFAULT_SETTINGS };
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return { ...DEFAULT_SETTINGS };
    const obj = parsed as Record<string, unknown>;
    return {
      lamp: typeof obj.lamp === 'boolean' ? obj.lamp : DEFAULT_SETTINGS.lamp,
      sound: typeof obj.sound === 'boolean' ? obj.sound : DEFAULT_SETTINGS.sound,
      grain: typeof obj.grain === 'boolean' ? obj.grain : DEFAULT_SETTINGS.grain,
      defaultFont: isValidFont(obj.defaultFont) ? obj.defaultFont : DEFAULT_SETTINGS.defaultFont,
      defaultPaper: isValidPaper(obj.defaultPaper) ? obj.defaultPaper : DEFAULT_SETTINGS.defaultPaper,
      defaultInk: isValidInk(obj.defaultInk) ? obj.defaultInk : DEFAULT_SETTINGS.defaultInk,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: Settings): void {
  safeWriteStorage(SETTINGS_KEY, JSON.stringify(settings));
}

export function resetSettings(): Settings {
  const fresh = { ...DEFAULT_SETTINGS };
  saveSettings(fresh);
  return fresh;
}

export function createNoteId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `note-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

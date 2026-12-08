export type FontStyle = 'typewriter' | 'normal' | 'calligraphy';

export type PaperTint = 'lavender' | 'cream' | 'sage' | 'slate' | 'white';

export type InkColor = 'charcoal' | 'sepia' | 'midnight' | 'plum';

export type Screen = 'home' | 'studio' | 'editor';

export interface Note {
  id: string;
  text: string;
  font: FontStyle;
  paper: PaperTint;
  ink: InkColor;
  createdAt: number;
  updatedAt: number;
}

export interface Settings {
  lamp: boolean;
  sound: boolean;
  grain: boolean;
  defaultFont: FontStyle;
  defaultPaper: PaperTint;
  defaultInk: InkColor;
}

export interface FontSpec {
  id: FontStyle;
  label: string;
  family: string;
  canvasFamily: string;
  sizePx: number;
  weight: number;
  lineHeightPx: number;
  paddingXPx: number;
  sample: string;
}

export interface PaperSpec {
  id: PaperTint;
  label: string;
  light: string;
  dark: string;
  hintLight: string;
  hintDark: string;
  surfaceLight: string;
  surfaceDark: string;
  borderLight: string;
  borderDark: string;
}

export interface InkSpec {
  id: InkColor;
  label: string;
  light: string;
  lamp: string;
  beam: string;
}

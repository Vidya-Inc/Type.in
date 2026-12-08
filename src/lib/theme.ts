import type {
  FontSpec,
  FontStyle,
  InkColor,
  InkSpec,
  PaperSpec,
  PaperTint,
  Settings,
} from '../types';

export const MAX_CHARS = 3000;
export const LINE_HEIGHT_PX = 30;
export const PAGE_PADDING_X = 36;
export const TACTILE_EASE = [0.22, 1, 0.36, 1] as const;

export const CHROME = {
  rail: '#1E1D21',
  railHighlight: '#525058',
  lampBackdrop: '#0D0B0F',
  lampCarriage: '#352D38',
  ledAmberGreen: '#A3E635',
  ledDark: '#2E2C33',
  ledGreen: '#4ADE80',
  ledAmber: '#FBBF24',
  ledRed: '#F87171',
} as const;

export const FONTS: Record<FontStyle, FontSpec> = {
  typewriter: {
    id: 'typewriter',
    label: 'Typewriter',
    family: '"Courier Prime", monospace',
    canvasFamily: '"Courier Prime"',
    sizePx: 18,
    weight: 400,
    lineHeightPx: LINE_HEIGHT_PX,
    paddingXPx: PAGE_PADDING_X,
    sample: 'Typewriter',
  },
  normal: {
    id: 'normal',
    label: 'Normal',
    family: '"Inter", sans-serif',
    canvasFamily: '"Inter"',
    sizePx: 17,
    weight: 400,
    lineHeightPx: LINE_HEIGHT_PX,
    paddingXPx: PAGE_PADDING_X,
    sample: 'Normal',
  },
  calligraphy: {
    id: 'calligraphy',
    label: 'Calligraphy',
    family: '"Dancing Script", cursive',
    canvasFamily: '"Dancing Script"',
    sizePx: 23,
    weight: 500,
    lineHeightPx: LINE_HEIGHT_PX,
    paddingXPx: PAGE_PADDING_X,
    sample: 'Calligraphy',
  },
};

export const FONT_ORDER: FontStyle[] = ['typewriter', 'normal', 'calligraphy'];

export const PAPERS: Record<PaperTint, PaperSpec> = {
  lavender: {
    id: 'lavender',
    label: 'Lavender Blush',
    light: '#E9D9EC',
    dark: '#2A232D',
    hintLight: '#6E6373',
    hintDark: '#A394AA',
    surfaceLight: 'rgba(255, 255, 255, 0.42)',
    surfaceDark: 'rgba(53, 45, 56, 0.72)',
    borderLight: 'rgba(31, 27, 36, 0.11)',
    borderDark: 'rgba(232, 220, 235, 0.14)',
  },
  cream: {
    id: 'cream',
    label: 'Warm Cream',
    light: '#F1E8D2',
    dark: '#2D2822',
    hintLight: '#756A5B',
    hintDark: '#ACA090',
    surfaceLight: 'rgba(255, 252, 245, 0.5)',
    surfaceDark: 'rgba(56, 49, 41, 0.72)',
    borderLight: 'rgba(45, 40, 34, 0.11)',
    borderDark: 'rgba(241, 232, 210, 0.14)',
  },
  sage: {
    id: 'sage',
    label: 'Sage Mist',
    light: '#D7E2D4',
    dark: '#222A25',
    hintLight: '#5D6C5D',
    hintDark: '#93A496',
    surfaceLight: 'rgba(247, 252, 246, 0.46)',
    surfaceDark: 'rgba(44, 54, 48, 0.72)',
    borderLight: 'rgba(34, 42, 37, 0.11)',
    borderDark: 'rgba(215, 226, 212, 0.14)',
  },
  slate: {
    id: 'slate',
    label: 'Slate',
    light: '#CDD3DB',
    dark: '#23272F',
    hintLight: '#5D6572',
    hintDark: '#96A0AE',
    surfaceLight: 'rgba(245, 248, 252, 0.46)',
    surfaceDark: 'rgba(46, 51, 61, 0.72)',
    borderLight: 'rgba(35, 39, 47, 0.11)',
    borderDark: 'rgba(205, 211, 219, 0.14)',
  },
  white: {
    id: 'white',
    label: 'Pure White',
    light: '#FFFFFF',
    dark: '#252429',
    hintLight: '#6E6B73',
    hintDark: '#9B98A3',
    surfaceLight: 'rgba(242, 241, 245, 0.85)',
    surfaceDark: 'rgba(49, 47, 54, 0.74)',
    borderLight: 'rgba(31, 27, 36, 0.12)',
    borderDark: 'rgba(255, 255, 255, 0.14)',
  },
};

export const PAPER_ORDER: PaperTint[] = ['lavender', 'cream', 'sage', 'slate', 'white'];

export const INKS: Record<InkColor, InkSpec> = {
  charcoal: {
    id: 'charcoal',
    label: 'Charcoal',
    light: '#1F1B24',
    lamp: '#E8DCEB',
    beam: '#FFF6FF',
  },
  sepia: {
    id: 'sepia',
    label: 'Sepia',
    light: '#6B4427',
    lamp: '#E6CDB2',
    beam: '#FFF0DE',
  },
  midnight: {
    id: 'midnight',
    label: 'Midnight Blue',
    light: '#1E2F6B',
    lamp: '#C5D1F5',
    beam: '#EEF2FF',
  },
  plum: {
    id: 'plum',
    label: 'Plum',
    light: '#6A2461',
    lamp: '#E5BFE0',
    beam: '#FFE8FC',
  },
};

export const INK_ORDER: InkColor[] = ['charcoal', 'sepia', 'midnight', 'plum'];

export const DEFAULT_SETTINGS: Settings = {
  lamp: false,
  sound: true,
  grain: true,
  defaultFont: 'typewriter',
  defaultPaper: 'lavender',
  defaultInk: 'charcoal',
};

export function getPaperBg(paper: PaperTint, lamp: boolean): string {
  const spec = PAPERS[paper];
  return lamp ? spec.dark : spec.light;
}

export function getHintColor(paper: PaperTint, lamp: boolean): string {
  const spec = PAPERS[paper];
  return lamp ? spec.hintDark : spec.hintLight;
}

export function getSurfaceBg(paper: PaperTint, lamp: boolean): string {
  const spec = PAPERS[paper];
  return lamp ? spec.surfaceDark : spec.surfaceLight;
}

export function getBorderColor(paper: PaperTint, lamp: boolean): string {
  const spec = PAPERS[paper];
  return lamp ? spec.borderDark : spec.borderLight;
}

export function getInkHex(ink: InkColor, lamp: boolean, inBeam = false): string {
  const spec = INKS[ink];
  if (!lamp) return spec.light;
  return inBeam ? spec.beam : spec.lamp;
}

export function getPageTextStyle(font: FontStyle): {
  fontFamily: string;
  fontSize: string;
  fontWeight: number;
  lineHeight: string;
  paddingLeft: string;
  paddingRight: string;
} {
  const spec = FONTS[font];
  return {
    fontFamily: spec.family,
    fontSize: `${spec.sizePx}px`,
    fontWeight: spec.weight,
    lineHeight: `${spec.lineHeightPx}px`,
    paddingLeft: `${spec.paddingXPx}px`,
    paddingRight: `${spec.paddingXPx}px`,
  };
}

export function cycleValue<T>(order: readonly T[], current: T): T {
  const idx = order.indexOf(current);
  if (idx === -1) return order[0];
  return order[(idx + 1) % order.length];
}

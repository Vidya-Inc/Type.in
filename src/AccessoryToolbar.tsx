import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckIcon,
  CloseIcon,
  CollapseChevronIcon,
  FontAaIcon,
  InkDropIcon,
  LampIcon,
  PaperSheetIcon,
  SaveBoxIcon,
  SlidersIcon,
  StampIcon,
} from './components/icons';
import { Switch } from './components/Switch';
import {
  FONTS,
  FONT_ORDER,
  INKS,
  PAPERS,
  TACTILE_EASE,
  getBorderColor,
  getInkHex,
} from './lib/theme';
import type { FontStyle, InkColor, PaperTint, Settings } from './types';

type PopoverKind = 'stamps' | 'font' | 'quick' | null;

const STAMP_EMOJIS = [
  '🌸',
  '🌺',
  '🌻',
  '🌼',
  '🌷',
  '🍃',
  '🌹',
  '💐',
  '🌿',
  '🍂',
  '✨',
  '🌙',
  '⭐',
  '🕊️',
  '💌',
  '☕',
  '🖋️',
  '📜',
  '❤️',
  '🖤',
];

interface AccessoryToolbarProps {
  font: FontStyle;
  paper: PaperTint;
  ink: InkColor;
  settings: Settings;
  canSave: boolean;
  onSaveToBox: () => void;
  onInsertStamp: (emoji: string) => void;
  onSelectFont: (font: FontStyle) => void;
  onCyclePaper: () => void;
  onCycleInk: () => void;
  onToggleLamp: () => void;
  onUpdateSettings: (patch: Partial<Settings>) => void;
  onResetLook: () => void;
  onCollapsedChange?: (collapsed: boolean) => void;
}

export const AccessoryToolbar: React.FC<AccessoryToolbarProps> = ({
  font,
  paper,
  ink,
  settings,
  canSave,
  onSaveToBox,
  onInsertStamp,
  onSelectFont,
  onCyclePaper,
  onCycleInk,
  onToggleLamp,
  onUpdateSettings,
  onResetLook,
  onCollapsedChange,
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const [openPopover, setOpenPopover] = useState<PopoverKind>(null);
  const [savePulse, setSavePulse] = useState(false);
  const [resetDone, setResetDone] = useState(false);

  const lamp = settings.lamp;
  const pillBg = lamp ? 'rgba(32, 26, 35, 0.88)' : 'rgba(255, 255, 255, 0.72)';
  const popoverBg = lamp ? 'rgba(26, 21, 29, 0.96)' : 'rgba(255, 255, 255, 0.94)';
  const textColor = lamp ? '#E8DCEB' : '#1F1B24';
  const mutedColor = lamp ? '#A394AA' : '#6E6373';
  const borderColor = getBorderColor(paper, lamp);

  // Prevent toolbar taps from stealing focus / closing the mobile keyboard
  const keepKeyboardFocus = (e: React.SyntheticEvent) => {
    e.preventDefault();
  };

  const toggleCollapsed = () => {
    const next = !collapsed;
    setCollapsed(next);
    if (next) setOpenPopover(null);
    onCollapsedChange?.(next);
  };

  const togglePopover = (kind: PopoverKind) => {
    setOpenPopover((prev) => (prev === kind ? null : kind));
  };

  const handleSaveTap = () => {
    onSaveToBox();
    setSavePulse(true);
    window.setTimeout(() => setSavePulse(false), 680);
  };

  const handleResetTap = () => {
    onResetLook();
    setResetDone(true);
    window.setTimeout(() => setResetDone(false), 1200);
  };

  const iconBtnClass =
    'relative flex h-[32px] w-[32px] shrink-0 items-center justify-center rounded-full transition-colors duration-200 focus:outline-none active:scale-95';

  return (
    <div className="pointer-events-none relative flex w-full flex-col items-center px-2">
      {/* Popovers */}
      <AnimatePresence>
        {openPopover && !collapsed && (
          <motion.div
            key={openPopover}
            initial={{ opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.97 }}
            transition={{ duration: 0.2, ease: TACTILE_EASE }}
            onPointerDown={keepKeyboardFocus}
            onMouseDown={keepKeyboardFocus}
            className="pointer-events-auto mb-2 w-full max-w-[360px] rounded-2xl p-3 shadow-xl backdrop-blur-xl"
            style={{
              backgroundColor: popoverBg,
              color: textColor,
              border: `1px solid ${borderColor}`,
            }}
          >
            {openPopover === 'stamps' && (
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-[0.14em]" style={{ color: mutedColor }}>
                    Ink Stamps
                  </span>
                  <button
                    type="button"
                    tabIndex={-1}
                    onPointerDown={keepKeyboardFocus}
                    onMouseDown={keepKeyboardFocus}
                    onClick={() => setOpenPopover(null)}
                    className="rounded-full p-1 opacity-70 hover:opacity-100"
                    aria-label="Close stamps"
                  >
                    <CloseIcon size={14} />
                  </button>
                </div>
                <div className="grid grid-cols-10 gap-1">
                  {STAMP_EMOJIS.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      tabIndex={-1}
                      onPointerDown={keepKeyboardFocus}
                      onMouseDown={keepKeyboardFocus}
                      onClick={() => onInsertStamp(emoji)}
                      className="flex h-8 w-full items-center justify-center rounded-lg text-[17px] transition-transform active:scale-90 hover:bg-black/5 dark:hover:bg-white/10"
                      aria-label={`Insert ${emoji}`}
                    >
                      <span className="ink-emoji">{emoji}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {openPopover === 'font' && (
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-[0.14em]" style={{ color: mutedColor }}>
                    Page Font
                  </span>
                  <button
                    type="button"
                    tabIndex={-1}
                    onPointerDown={keepKeyboardFocus}
                    onMouseDown={keepKeyboardFocus}
                    onClick={() => setOpenPopover(null)}
                    className="rounded-full p-1 opacity-70 hover:opacity-100"
                    aria-label="Close font picker"
                  >
                    <CloseIcon size={14} />
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {FONT_ORDER.map((id) => {
                    const spec = FONTS[id];
                    const active = font === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        tabIndex={-1}
                        onPointerDown={keepKeyboardFocus}
                        onMouseDown={keepKeyboardFocus}
                        onClick={() => {
                          onSelectFont(id);
                          setOpenPopover(null);
                        }}
                        className="flex flex-col items-center justify-center rounded-xl px-2 py-2.5 text-center transition-all"
                        style={{
                          backgroundColor: active
                            ? lamp
                              ? 'rgba(255, 246, 255, 0.14)'
                              : 'rgba(31, 27, 36, 0.09)'
                            : 'transparent',
                          border: `1px solid ${active ? textColor : borderColor}`,
                        }}
                      >
                        <span
                          className="leading-[26px]"
                          style={{
                            fontFamily: spec.family,
                            fontSize: `${Math.min(spec.sizePx + 2, 23)}px`,
                            fontWeight: spec.weight,
                          }}
                        >
                          Aa
                        </span>
                        <span
                          className="mt-0.5 text-[10px] uppercase tracking-[0.06em]"
                          style={{ color: mutedColor }}
                        >
                          {spec.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {openPopover === 'quick' && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-[0.14em]" style={{ color: mutedColor }}>
                    Quick Settings
                  </span>
                  <button
                    type="button"
                    tabIndex={-1}
                    onPointerDown={keepKeyboardFocus}
                    onMouseDown={keepKeyboardFocus}
                    onClick={() => setOpenPopover(null)}
                    className="rounded-full p-1 opacity-70 hover:opacity-100"
                    aria-label="Close quick settings"
                  >
                    <CloseIcon size={14} />
                  </button>
                </div>

                <div
                  className="flex items-center justify-between text-[13px]"
                  onPointerDown={keepKeyboardFocus}
                  onMouseDown={keepKeyboardFocus}
                >
                  <span>Mechanical Sound</span>
                  <Switch
                    checked={settings.sound}
                    onChange={(sound) => onUpdateSettings({ sound })}
                    label="Sound"
                    lamp={lamp}
                  />
                </div>

                <div
                  className="flex items-center justify-between text-[13px]"
                  onPointerDown={keepKeyboardFocus}
                  onMouseDown={keepKeyboardFocus}
                >
                  <span>Paper Grain</span>
                  <Switch
                    checked={settings.grain}
                    onChange={(grain) => onUpdateSettings({ grain })}
                    label="Paper Grain"
                    lamp={lamp}
                  />
                </div>

                <div className="pt-1">
                  <button
                    type="button"
                    tabIndex={-1}
                    onPointerDown={keepKeyboardFocus}
                    onMouseDown={keepKeyboardFocus}
                    onClick={handleResetTap}
                    className="w-full rounded-xl py-2 text-[12px] font-bold uppercase tracking-[0.12em] transition-opacity hover:opacity-85"
                    style={{
                      border: `1px solid ${borderColor}`,
                      backgroundColor: lamp
                        ? 'rgba(255, 255, 255, 0.05)'
                        : 'rgba(31, 27, 36, 0.04)',
                    }}
                  >
                    {resetDone ? 'Look Reset' : 'Reset Look'}
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Frosted rounded pill */}
      <motion.div
        layout
        transition={{ duration: 0.24, ease: TACTILE_EASE }}
        onPointerDown={keepKeyboardFocus}
        onMouseDown={keepKeyboardFocus}
        className="pointer-events-auto flex items-center rounded-full px-1.5 py-1 shadow-lg backdrop-blur-xl"
        style={{
          backgroundColor: pillBg,
          color: textColor,
          border: `1px solid ${borderColor}`,
          boxShadow: lamp
            ? '0 8px 24px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.08)'
            : '0 8px 24px rgba(31, 27, 36, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.6)',
        }}
      >
        {/* 1. Collapse / Expand */}
        <button
          type="button"
          tabIndex={-1}
          onPointerDown={keepKeyboardFocus}
          onMouseDown={keepKeyboardFocus}
          onClick={toggleCollapsed}
          className={iconBtnClass}
          title={collapsed ? 'Expand toolbar' : 'Collapse toolbar'}
          aria-label={collapsed ? 'Expand toolbar' : 'Collapse toolbar'}
        >
          <CollapseChevronIcon size={16} collapsed={collapsed} />
        </button>

        {!collapsed && (
          <div className="flex items-center gap-[2px] sm:gap-1">
            {/* 2. Save to Box (check pulse) */}
            <button
              type="button"
              tabIndex={-1}
              disabled={!canSave}
              onPointerDown={keepKeyboardFocus}
              onMouseDown={keepKeyboardFocus}
              onClick={handleSaveTap}
              className={`${iconBtnClass} disabled:opacity-35`}
              title="Save to Box"
              aria-label="Save to Box"
            >
              <motion.span
                animate={savePulse ? { scale: [1, 1.25, 1] } : { scale: 1 }}
                transition={{ duration: 0.35, ease: TACTILE_EASE }}
                className="flex items-center justify-center"
                style={{ color: savePulse ? (lamp ? '#4ADE80' : '#15803D') : 'inherit' }}
              >
                {savePulse ? <CheckIcon size={16} /> : <SaveBoxIcon size={16} />}
              </motion.span>
            </button>

            {/* 3. Ink Stamps */}
            <button
              type="button"
              tabIndex={-1}
              onPointerDown={keepKeyboardFocus}
              onMouseDown={keepKeyboardFocus}
              onClick={() => togglePopover('stamps')}
              className={iconBtnClass}
              style={{
                backgroundColor:
                  openPopover === 'stamps'
                    ? lamp
                      ? 'rgba(255,255,255,0.14)'
                      : 'rgba(31,27,36,0.1)'
                    : 'transparent',
              }}
              title="Ink Stamps"
              aria-label="Ink Stamps"
            >
              <StampIcon size={16} />
            </button>

            {/* 4. Font (Aa) */}
            <button
              type="button"
              tabIndex={-1}
              onPointerDown={keepKeyboardFocus}
              onMouseDown={keepKeyboardFocus}
              onClick={() => togglePopover('font')}
              className={iconBtnClass}
              style={{
                backgroundColor:
                  openPopover === 'font'
                    ? lamp
                      ? 'rgba(255,255,255,0.14)'
                      : 'rgba(31,27,36,0.1)'
                    : 'transparent',
              }}
              title={`Font: ${FONTS[font].label}`}
              aria-label="Change font"
            >
              <FontAaIcon size={16} />
            </button>

            {/* 5. Paper tint cycle */}
            <button
              type="button"
              tabIndex={-1}
              onPointerDown={keepKeyboardFocus}
              onMouseDown={keepKeyboardFocus}
              onClick={onCyclePaper}
              className={iconBtnClass}
              title={`Paper: ${PAPERS[paper].label}`}
              aria-label={`Cycle paper tint (${PAPERS[paper].label})`}
            >
              <PaperSheetIcon size={16} />
              <span
                className="absolute bottom-[4px] right-[4px] h-[6px] w-[6px] rounded-full border border-black/25"
                style={{ backgroundColor: lamp ? PAPERS[paper].dark : PAPERS[paper].light }}
              />
            </button>

            {/* 6. Ink color cycle */}
            <button
              type="button"
              tabIndex={-1}
              onPointerDown={keepKeyboardFocus}
              onMouseDown={keepKeyboardFocus}
              onClick={onCycleInk}
              className={iconBtnClass}
              title={`Ink: ${INKS[ink].label}`}
              aria-label={`Cycle ink color (${INKS[ink].label})`}
            >
              <InkDropIcon size={16} />
              <span
                className="absolute bottom-[4px] right-[4px] h-[6px] w-[6px] rounded-full border border-white/40"
                style={{ backgroundColor: getInkHex(ink, lamp, false) }}
              />
            </button>

            {/* 7. Desk Lamp */}
            <button
              type="button"
              tabIndex={-1}
              onPointerDown={keepKeyboardFocus}
              onMouseDown={keepKeyboardFocus}
              onClick={onToggleLamp}
              className={iconBtnClass}
              style={{
                color: lamp ? '#FBBF24' : textColor,
                backgroundColor: lamp ? 'rgba(251, 191, 36, 0.14)' : 'transparent',
              }}
              title={lamp ? 'Turn off Desk Lamp' : 'Turn on Desk Lamp'}
              aria-label="Toggle Desk Lamp"
            >
              <LampIcon size={16} active={lamp} />
            </button>

            {/* 8. Studio quick settings */}
            <button
              type="button"
              tabIndex={-1}
              onPointerDown={keepKeyboardFocus}
              onMouseDown={keepKeyboardFocus}
              onClick={() => togglePopover('quick')}
              className={iconBtnClass}
              style={{
                backgroundColor:
                  openPopover === 'quick'
                    ? lamp
                      ? 'rgba(255,255,255,0.14)'
                      : 'rgba(31,27,36,0.1)'
                    : 'transparent',
              }}
              title="Quick settings"
              aria-label="Studio quick settings"
            >
              <SlidersIcon size={16} />
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
};

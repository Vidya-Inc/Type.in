import React, { useState } from 'react';
import { Paper } from './components/Paper';
import { Switch } from './components/Switch';
import { CheckIcon } from './components/icons';
import {
  FONTS,
  FONT_ORDER,
  INKS,
  INK_ORDER,
  PAPERS,
  PAPER_ORDER,
  getBorderColor,
  getHintColor,
  getInkHex,
  getSurfaceBg,
} from './lib/theme';
import type { Settings } from './types';

interface StudioViewProps {
  settings: Settings;
  noteCount: number;
  onUpdateSettings: (patch: Partial<Settings>) => void;
  onToggleLamp: () => void;
  onResetSettings: () => void;
  onEraseAllNotes: () => void;
}

export const StudioView: React.FC<StudioViewProps> = ({
  settings,
  noteCount,
  onUpdateSettings,
  onToggleLamp,
  onResetSettings,
  onEraseAllNotes,
}) => {
  const [confirmErase, setConfirmErase] = useState(false);
  const [resetNotice, setResetNotice] = useState(false);

  const lamp = settings.lamp;
  const inkHex = getInkHex(settings.defaultInk, lamp, false);
  const hintColor = getHintColor(settings.defaultPaper, lamp);
  const borderColor = getBorderColor(settings.defaultPaper, lamp);
  const surfaceBg = getSurfaceBg(settings.defaultPaper, lamp);

  const handleResetClick = () => {
    setConfirmErase(false);
    onResetSettings();
    setResetNotice(true);
    window.setTimeout(() => setResetNotice(false), 1500);
  };

  const handleEraseClick = () => {
    if (noteCount === 0) return;
    if (!confirmErase) {
      setConfirmErase(true);
      return;
    }
    onEraseAllNotes();
    setConfirmErase(false);
  };

  return (
    <Paper
      paper={settings.defaultPaper}
      lamp={lamp}
      grain={settings.grain}
      className="flex h-full w-full flex-col"
    >
      <div className="relative z-10 flex-1 overflow-y-auto px-6 pb-8 pt-7">
        <header className="mb-6">
          <h1
            className="text-[22px] font-bold uppercase tracking-[0.24em]"
            style={{ color: inkHex }}
          >
            STUDIO
          </h1>
          <p className="mt-1 text-[13px]" style={{ color: hintColor }}>
            Lighting, mechanics and paper defaults.
          </p>
        </header>

        <div className="space-y-5">
          {/* Toggles */}
          <section
            className="divide-y rounded-2xl px-4"
            style={{
              backgroundColor: surfaceBg,
              border: `1px solid ${borderColor}`,
              borderColor,
            }}
          >
            <div className="flex items-center justify-between py-3.5" style={{ borderColor }}>
              <div>
                <div className="text-[14px] font-bold" style={{ color: inkHex }}>
                  Desk Lamp
                </div>
                <div className="text-[12px]" style={{ color: hintColor }}>
                  Spotlight dark mode
                </div>
              </div>
              <Switch
                checked={settings.lamp}
                onChange={() => onToggleLamp()}
                label="Desk Lamp"
                lamp={lamp}
              />
            </div>

            <div className="flex items-center justify-between py-3.5" style={{ borderColor }}>
              <div>
                <div className="text-[14px] font-bold" style={{ color: inkHex }}>
                  Sound
                </div>
                <div className="text-[12px]" style={{ color: hintColor }}>
                  Synthesized keystrokes & bell
                </div>
              </div>
              <Switch
                checked={settings.sound}
                onChange={(sound) => onUpdateSettings({ sound })}
                label="Sound"
                lamp={lamp}
              />
            </div>

            <div className="flex items-center justify-between py-3.5" style={{ borderColor }}>
              <div>
                <div className="text-[14px] font-bold" style={{ color: inkHex }}>
                  Paper Grain
                </div>
                <div className="text-[12px]" style={{ color: hintColor }}>
                  Subtle fibrous texture
                </div>
              </div>
              <Switch
                checked={settings.grain}
                onChange={(grain) => onUpdateSettings({ grain })}
                label="Paper Grain"
                lamp={lamp}
              />
            </div>
          </section>

          {/* Default Font Picker */}
          <section>
            <h2
              className="mb-2 text-[11px] font-bold uppercase tracking-[0.16em]"
              style={{ color: hintColor }}
            >
              Default Font
            </h2>
            <div className="grid grid-cols-3 gap-2">
              {FONT_ORDER.map((id) => {
                const spec = FONTS[id];
                const active = settings.defaultFont === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onUpdateSettings({ defaultFont: id })}
                    className="flex flex-col items-center justify-center overflow-hidden rounded-2xl px-1.5 py-3 transition-all"
                    style={{
                      backgroundColor: surfaceBg,
                      color: inkHex,
                      border: active ? `1.5px solid ${inkHex}` : `1px solid ${borderColor}`,
                      boxShadow: active ? '0 4px 12px rgba(0,0,0,0.08)' : 'none',
                    }}
                  >
                    <span
                      className="leading-[28px]"
                      style={{
                        fontFamily: spec.family,
                        fontSize: `${Math.min(spec.sizePx + 2, 24)}px`,
                        fontWeight: spec.weight,
                      }}
                    >
                      Aa
                    </span>
                    <span className="mt-1 text-[10px] uppercase tracking-[0.06em]" style={{ color: hintColor }}>
                      {spec.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Default Paper Picker */}
          <section>
            <h2
              className="mb-2 text-[11px] font-bold uppercase tracking-[0.16em]"
              style={{ color: hintColor }}
            >
              Default Paper
            </h2>
            <div className="grid grid-cols-2 gap-2">
              {PAPER_ORDER.map((id) => {
                const spec = PAPERS[id];
                const active = settings.defaultPaper === id;
                const swatch = lamp ? spec.dark : spec.light;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onUpdateSettings({ defaultPaper: id })}
                    className={`flex items-center gap-2 rounded-2xl px-2.5 py-2.5 text-left transition-all ${
                      id === 'white' ? 'col-span-2' : ''
                    }`}
                    style={{
                      backgroundColor: surfaceBg,
                      color: inkHex,
                      border: active ? `1.5px solid ${inkHex}` : `1px solid ${borderColor}`,
                    }}
                  >
                    <span
                      className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border"
                      style={{
                        backgroundColor: swatch,
                        borderColor: id === 'white' && !lamp ? 'rgba(31, 27, 36, 0.24)' : borderColor,
                      }}
                    >
                      {active && <CheckIcon size={11} />}
                    </span>
                    <span className="text-[11px] font-bold leading-tight">{spec.label}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Default Ink Picker */}
          <section>
            <h2
              className="mb-2 text-[11px] font-bold uppercase tracking-[0.16em]"
              style={{ color: hintColor }}
            >
              Default Ink
            </h2>
            <div className="grid grid-cols-2 gap-2">
              {INK_ORDER.map((id) => {
                const spec = INKS[id];
                const active = settings.defaultInk === id;
                const swatch = getInkHex(id, lamp, false);
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onUpdateSettings({ defaultInk: id })}
                    className="flex items-center gap-2 rounded-2xl px-2.5 py-2.5 text-left transition-all"
                    style={{
                      backgroundColor: surfaceBg,
                      color: inkHex,
                      border: active ? `1.5px solid ${inkHex}` : `1px solid ${borderColor}`,
                    }}
                  >
                    <span
                      className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full"
                      style={{
                        backgroundColor: swatch,
                        color: lamp ? '#0D0B0F' : '#FFFFFF',
                      }}
                    >
                      {active && <CheckIcon size={11} />}
                    </span>
                    <span className="text-[11px] font-bold leading-tight">{spec.label}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Reset & Erase Actions */}
          <section className="space-y-2.5 pt-1">
            <button
              type="button"
              onClick={handleResetClick}
              className="w-full rounded-2xl px-4 py-3 text-[12px] font-bold uppercase tracking-[0.14em] transition-opacity hover:opacity-85"
              style={{
                backgroundColor: surfaceBg,
                color: inkHex,
                border: `1px solid ${borderColor}`,
              }}
            >
              {resetNotice ? 'Look and settings reset' : 'Reset look and settings'}
            </button>

            <button
              type="button"
              disabled={noteCount === 0}
              onClick={handleEraseClick}
              onBlur={() => setConfirmErase(false)}
              className="w-full rounded-2xl px-4 py-3 text-[12px] font-bold uppercase tracking-[0.14em] transition-colors disabled:opacity-40"
              style={{
                backgroundColor: confirmErase ? '#DC2626' : surfaceBg,
                color: confirmErase ? '#FFFFFF' : lamp ? '#F87171' : '#B91C1C',
                border: confirmErase ? '1px solid #DC2626' : `1px solid ${borderColor}`,
              }}
            >
              {confirmErase
                ? `Tap again to erase ${noteCount} ${noteCount === 1 ? 'page' : 'pages'}`
                : 'Erase all saved pages'}
            </button>
          </section>
        </div>
      </div>
    </Paper>
  );
};

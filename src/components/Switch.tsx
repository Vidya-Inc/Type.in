import React from 'react';
import { motion } from 'framer-motion';
import { TACTILE_EASE } from '../lib/theme';

interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  lamp: boolean;
}

export const Switch: React.FC<SwitchProps> = ({ checked, onChange, label, lamp }) => {
  const trackBg = checked
    ? lamp
      ? '#4ADE80'
      : '#1F1B24'
    : lamp
      ? 'rgba(232, 220, 235, 0.16)'
      : 'rgba(31, 27, 36, 0.16)';

  const thumbBg = checked
    ? lamp
      ? '#0D0B0F'
      : '#FFFFFF'
    : lamp
      ? '#E8DCEB'
      : '#FFFFFF';

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className="relative inline-flex h-[28px] w-[48px] shrink-0 cursor-pointer items-center rounded-full p-[3px] focus:outline-none focus-visible:ring-2 focus-visible:ring-current/40"
      style={{
        backgroundColor: trackBg,
        boxShadow: 'inset 0 1px 2px rgba(0, 0, 0, 0.24)',
        transition: 'background-color 240ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      <motion.span
        layout
        transition={{
          duration: 0.24,
          ease: TACTILE_EASE,
        }}
        className="block h-[22px] w-[22px] rounded-full shadow-sm"
        style={{
          backgroundColor: thumbBg,
          marginLeft: checked ? 'auto' : '0',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.28)',
        }}
      />
    </button>
  );
};

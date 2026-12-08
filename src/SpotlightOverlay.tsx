import React from 'react';
import { motion } from 'framer-motion';
import { segmentInkText } from './lib/ink';
import { TACTILE_EASE, getInkHex, getPageTextStyle } from './lib/theme';
import type { FontStyle, InkColor } from './types';

interface SpotlightOverlayProps {
  active: boolean;
  beamX: number;
  beamY: number;
  text: string;
  font: FontStyle;
  ink: InkColor;
  textTranslateY: number;
  emptyPrompt?: boolean;
}

export const SpotlightOverlay: React.FC<SpotlightOverlayProps> = ({
  active,
  beamX,
  beamY,
  text,
  font,
  ink,
  textTranslateY,
}) => {
  if (!active) return null;

  const textStyle = getPageTextStyle(font);
  const beamInkHex = getInkHex(ink, true, true);
  const segments = segmentInkText(text);

  // ~35deg conic beam fanning upward from carriage's live x position + warm striker pool
  // 0deg is straight up in CSS conic-gradient; 336deg..24deg gives ~35deg core with soft feathered edges
  const coneMask = `conic-gradient(
    from 336deg at ${beamX}px ${beamY + 14}px,
    transparent 0deg,
    rgba(0, 0, 0, 0.28) 9deg,
    rgba(0, 0, 0, 0.96) 24deg,
    rgba(0, 0, 0, 0.28) 39deg,
    transparent 48deg
  )`;

  // Rich night-lamp ambient dim across the entire page EXCEPT inside the spotlight cone & striker pool
  const ambientDim = `conic-gradient(
    from 0deg at ${beamX}px ${beamY + 14}px,
    rgba(7, 5, 10, 0) 0deg,
    rgba(7, 5, 10, 0.04) 11deg,
    rgba(7, 5, 10, 0.44) 20deg,
    rgba(7, 5, 10, 0.68) 29deg,
    rgba(7, 5, 10, 0.74) 90deg,
    rgba(7, 5, 10, 0.78) 180deg,
    rgba(7, 5, 10, 0.74) 270deg,
    rgba(7, 5, 10, 0.68) 331deg,
    rgba(7, 5, 10, 0.44) 340deg,
    rgba(7, 5, 10, 0.04) 349deg,
    rgba(7, 5, 10, 0) 360deg
  )`;

  const glowGradient = `conic-gradient(
    from 336deg at ${beamX}px ${beamY + 14}px,
    transparent 0deg,
    rgba(255, 240, 218, 0.06) 9deg,
    rgba(255, 246, 232, 0.2) 24deg,
    rgba(255, 240, 218, 0.06) 39deg,
    transparent 48deg
  )`;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
    >
      {/* Dim the entire page except the spotlight cone */}
      <div
        className="absolute inset-0"
        style={{
          background: ambientDim,
        }}
      />

      {/* Soft depth falloff at outer edges while keeping illuminated cone clear */}
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(ellipse 70% 85% at ${beamX}px ${Math.max(100, beamY - 120)}px, rgba(7, 5, 10, 0) 24%, rgba(7, 5, 10, 0.22) 72%, rgba(7, 5, 10, 0.42) 100%)`,
        }}
      />

      {/* Warm screen-blended conic glow */}
      <div
        className="absolute inset-0"
        style={{
          background: glowGradient,
          mixBlendMode: 'screen',
          filter: 'blur(10px)',
        }}
      />

      {/* Brighter text inside the ~35deg beam */}
      {text.length > 0 && (
        <div
          className="absolute inset-0"
          style={{
            maskImage: coneMask,
            WebkitMaskImage: coneMask,
          }}
        >
          <motion.div
            animate={{ y: textTranslateY }}
            transition={{ duration: 0.22, ease: TACTILE_EASE }}
            className="whitespace-pre-wrap break-words"
            style={{
              ...textStyle,
              color: beamInkHex,
              overflowWrap: 'break-word',
            }}
          >
            {segments.map((seg, idx) =>
              seg.isEmoji ? (
                <span key={idx} className="ink-emoji">
                  {seg.value}
                </span>
              ) : (
                <React.Fragment key={idx}>{seg.value}</React.Fragment>
              )
            )}
          </motion.div>
        </div>
      )}
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { CHROME } from './lib/theme';

interface TypewriterCarriageProps {
  targetX: number;
  containerWidth: number;
  lamp: boolean;
  strikeTick?: number;
  onLiveXChange?: (liveX: number) => void;
  className?: string;
}

const CARRIAGE_WIDTH = 56;
const CARRIAGE_HEIGHT = 24;
const RAIL_END_MARGIN = 12;

export function clampCarriageX(rawX: number, containerWidth: number): number {
  const half = CARRIAGE_WIDTH / 2;
  const minX = RAIL_END_MARGIN + half;
  const maxX = Math.max(minX, containerWidth - RAIL_END_MARGIN - half);
  return Math.min(maxX, Math.max(minX, rawX));
}

export const TypewriterCarriage: React.FC<TypewriterCarriageProps> = ({
  targetX,
  containerWidth,
  lamp,
  strikeTick = 0,
  onLiveXChange,
  className = '',
}) => {
  const clampedTarget = clampCarriageX(targetX, containerWidth || 360);
  const rawX = useMotionValue(clampedTarget);
  const springX = useSpring(rawX, {
    stiffness: 420,
    damping: 34,
    mass: 0.75,
  });

  const [striking, setStriking] = useState(false);

  useEffect(() => {
    rawX.set(clampedTarget);
  }, [clampedTarget, rawX]);

  useEffect(() => {
    if (!onLiveXChange) return;
    onLiveXChange(springX.get());
    const unsub = springX.on('change', (val) => {
      onLiveXChange(val);
    });
    return unsub;
  }, [springX, onLiveXChange]);

  useEffect(() => {
    if (strikeTick <= 0) return;
    setStriking(true);
    const id = window.setTimeout(() => {
      setStriking(false);
    }, 45);
    return () => window.clearTimeout(id);
  }, [strikeTick]);

  const pillBg = lamp
    ? CHROME.lampCarriage
    : 'linear-gradient(180deg, #323037 0%, #232127 55%, #19181C 100%)';

  return (
    <div
      className={`pointer-events-none relative w-full select-none ${className}`}
      style={{ height: '32px' }}
      aria-hidden="true"
    >
      {/* Full-width 10px cylindrical metal rail with dark end caps */}
      <div
        className="absolute inset-x-0 top-[11px] flex items-center"
        style={{ height: '10px' }}
      >
        {/* Left end cap */}
        <div
          className="h-[12px] w-[10px] shrink-0 rounded-r-[3px]"
          style={{
            background: 'linear-gradient(180deg, #2D2B31 0%, #141316 100%)',
            boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.14), 1px 1px 2px rgba(0,0,0,0.45)',
          }}
        />
        {/* Cylindrical metal rail */}
        <div
          className="h-[10px] flex-1"
          style={{
            background: `linear-gradient(180deg, #17161A 0%, ${CHROME.railHighlight} 28%, ${CHROME.rail} 64%, #111013 100%)`,
            boxShadow: '0 2px 5px rgba(0, 0, 0, 0.36)',
          }}
        />
        {/* Right end cap */}
        <div
          className="h-[12px] w-[10px] shrink-0 rounded-l-[3px]"
          style={{
            background: 'linear-gradient(180deg, #2D2B31 0%, #141316 100%)',
            boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.14), -1px 1px 2px rgba(0,0,0,0.45)',
          }}
        />
      </div>

      {/* 56x24px pill carriage centered on springX */}
      <motion.div
        className="absolute top-[4px]"
        style={{
          x: springX,
          marginLeft: -CARRIAGE_WIDTH / 2,
          width: CARRIAGE_WIDTH,
          height: CARRIAGE_HEIGHT,
        }}
      >
        {/* T-shaped striker on top: moves down 3px in 45ms on keystroke and springs back */}
        <motion.div
          animate={{ y: striking ? 3 : 0 }}
          transition={
            striking
              ? { duration: 0.045, ease: 'easeOut' }
              : { type: 'spring', stiffness: 520, damping: 24, mass: 0.45 }
          }
          className="absolute top-[-7px]"
          style={{ left: '50%', marginLeft: '-7px', width: '14px', height: '9px' }}
        >
          {/* T-bar top */}
          <div
            className="mx-auto h-[3px] w-[14px] rounded-[1.5px]"
            style={{
              background: lamp
                ? 'linear-gradient(180deg, #F3EBF5 0%, #9E92A3 100%)'
                : 'linear-gradient(180deg, #74717C 0%, #3E3C44 100%)',
              boxShadow: '0 1px 2px rgba(0, 0, 0, 0.4)',
            }}
          />
          {/* T-stem */}
          <div
            className="mx-auto h-[6px] w-[3px]"
            style={{
              background: lamp
                ? 'linear-gradient(90deg, #B8ACBE 0%, #6A5E70 100%)'
                : 'linear-gradient(90deg, #56545D 0%, #2B2A30 100%)',
            }}
          />
        </motion.div>

        {/* Carriage pill body with bevel and shadow */}
        <div
          className="relative flex h-full w-full items-center rounded-full px-[8px]"
          style={{
            background: pillBg,
            border: lamp
              ? '1px solid rgba(255, 246, 255, 0.16)'
              : '1px solid rgba(255, 255, 255, 0.12)',
            boxShadow: lamp
              ? 'inset 0 1px 0 rgba(255, 255, 255, 0.2), inset 0 -2px 3px rgba(0, 0, 0, 0.45), 0 6px 14px rgba(0, 0, 0, 0.65)'
              : 'inset 0 1px 0 rgba(255, 255, 255, 0.22), inset 0 -2px 3px rgba(0, 0, 0, 0.45), 0 4px 10px rgba(0, 0, 0, 0.34)',
          }}
        >
          {/* Three 4px LEDs on the pill's left */}
          <div className="flex items-center gap-[3.5px]">
            <span
              className="block h-[4px] w-[4px] rounded-full"
              style={{
                backgroundColor: lamp ? CHROME.ledGreen : CHROME.ledAmberGreen,
                boxShadow: lamp
                  ? `0 0 6px 1.5px ${CHROME.ledGreen}`
                  : `0 0 3px ${CHROME.ledAmberGreen}`,
              }}
            />
            <span
              className="block h-[4px] w-[4px] rounded-full"
              style={{
                backgroundColor: lamp ? CHROME.ledAmber : CHROME.ledDark,
                boxShadow: lamp ? `0 0 6px 1.5px ${CHROME.ledAmber}` : 'none',
              }}
            />
            <span
              className="block h-[4px] w-[4px] rounded-full"
              style={{
                backgroundColor: lamp ? CHROME.ledRed : CHROME.ledDark,
                boxShadow: lamp ? `0 0 6px 1.5px ${CHROME.ledRed}` : 'none',
              }}
            />
          </div>

          {/* Subtle knurled grip indent on right */}
          <div className="ml-auto flex items-center gap-[2px] opacity-35">
            <span className="h-[8px] w-[1px] rounded-full bg-white/60" />
            <span className="h-[8px] w-[1px] rounded-full bg-white/60" />
          </div>
        </div>
      </motion.div>
    </div>
  );
};

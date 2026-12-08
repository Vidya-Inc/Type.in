import React, { useEffect } from 'react';
import { AnimatePresence, motion, useAnimationControls } from 'framer-motion';
import { TACTILE_EASE, getPaperBg } from '../lib/theme';
import type { PaperTint } from '../types';

const GRAIN_SVG_DATA_URI = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180' viewBox='0 0 180 180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E")`;

interface PaperProps {
  paper: PaperTint;
  lamp: boolean;
  grain: boolean;
  scrolledUp?: boolean;
  folded?: boolean;
  foldPulseTick?: number;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

export const Paper: React.FC<PaperProps> = ({
  paper,
  lamp,
  grain,
  scrolledUp = false,
  folded = false,
  foldPulseTick = 0,
  className = '',
  style,
  children,
}) => {
  const bg = getPaperBg(paper, lamp);
  const showCurvedTop = scrolledUp || folded;
  const flapControls = useAnimationControls();

  useEffect(() => {
    if (!folded || foldPulseTick <= 0) return;
    void flapControls.start({
      rotateX: [0, -14, 2, 0],
      transition: { duration: 0.34, ease: TACTILE_EASE },
    });
  }, [foldPulseTick, folded, flapControls]);

  return (
    <div
      className={`overflow-clip-box relative ${className}`}
      style={{
        backgroundColor: bg,
        borderTopLeftRadius: showCurvedTop ? '28px' : '0px',
        borderTopRightRadius: showCurvedTop ? '28px' : '0px',
        transition:
          'background-color 320ms cubic-bezier(0.22, 1, 0.36, 1), border-radius 320ms cubic-bezier(0.22, 1, 0.36, 1)',
        ...style,
      }}
    >
      {children}

      {/* Top-down 3D paper fold flap when user starts typing */}
      <AnimatePresence>
        {folded && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-20"
            style={{ perspective: '900px', height: '56px' }}
          >
            {/* Folded paper lip curling down from the top edge */}
            <motion.div
              initial={{ rotateX: -85, y: -12, opacity: 0.35 }}
              animate={{ rotateX: 0, y: 0, opacity: 1 }}
              exit={{ rotateX: -75, y: -8, opacity: 0 }}
              transition={{ duration: 0.44, ease: TACTILE_EASE }}
              style={{ transformOrigin: 'top center' }}
            >
              <motion.div
                animate={flapControls}
                style={{
                  transformOrigin: 'top center',
                  height: '24px',
                  borderTopLeftRadius: '28px',
                  borderTopRightRadius: '28px',
                  background: lamp
                    ? 'linear-gradient(180deg, rgba(255, 246, 255, 0.14) 0%, rgba(255, 246, 255, 0.05) 60%, rgba(13, 11, 15, 0.32) 100%)'
                    : 'linear-gradient(180deg, rgba(255, 255, 255, 0.56) 0%, rgba(255, 255, 255, 0.18) 62%, rgba(31, 27, 36, 0.09) 100%)',
                  borderBottom: lamp
                    ? '1px solid rgba(255, 246, 255, 0.12)'
                    : '1px solid rgba(31, 27, 36, 0.11)',
                  boxShadow: lamp
                    ? '0 4px 12px rgba(0, 0, 0, 0.42)'
                    : '0 4px 10px rgba(31, 27, 36, 0.12)',
                }}
              />
            </motion.div>

            {/* Crease drop shadow below the folded flap */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.32, ease: TACTILE_EASE }}
              className="h-8 w-full"
              style={{
                background: lamp
                  ? 'linear-gradient(180deg, rgba(13, 11, 15, 0.44) 0%, rgba(13, 11, 15, 0.14) 12px, rgba(13, 11, 15, 0) 32px)'
                  : 'linear-gradient(180deg, rgba(13, 11, 15, 0.14) 0%, rgba(13, 11, 15, 0.04) 12px, rgba(13, 11, 15, 0) 32px)',
              }}
            />
          </div>
        )}
      </AnimatePresence>

      {/* Inner shadow gradient simulating paper curving over a platen when scrolled up */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-20 h-14"
        style={{
          opacity: scrolledUp ? 1 : 0,
          background:
            'linear-gradient(180deg, rgba(13, 11, 15, 0.28) 0%, rgba(13, 11, 15, 0.1) 20px, rgba(13, 11, 15, 0) 56px)',
          transition: 'opacity 320ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      />

      {/* Tiled SVG fractal-noise paper grain overlay */}
      {grain && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30"
          style={{
            backgroundImage: GRAIN_SVG_DATA_URI,
            backgroundRepeat: 'repeat',
            backgroundSize: '180px 180px',
            opacity: 0.06,
          }}
        />
      )}
    </div>
  );
};

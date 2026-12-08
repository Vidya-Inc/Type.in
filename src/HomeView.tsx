import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { TypewriterCarriage } from './TypewriterCarriage';
import { Paper } from './components/Paper';
import { CloseIcon, PlusIcon, TrashIcon } from './components/icons';
import { segmentInkText } from './lib/ink';
import {
  FONTS,
  TACTILE_EASE,
  getBorderColor,
  getHintColor,
  getInkHex,
  getPaperBg,
} from './lib/theme';
import { useSize } from './lib/useSize';
import type { Note, Settings } from './types';

interface HomeViewProps {
  notes: Note[];
  settings: Settings;
  onNewPage: () => void;
  onOpenNote: (note: Note) => void;
  onDeleteNote: (id: string) => void;
}

function formatNoteDate(timestamp: number): string {
  try {
    return new Intl.DateTimeFormat(undefined, {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(timestamp));
  } catch {
    return '';
  }
}

export const HomeView: React.FC<HomeViewProps> = ({
  notes,
  settings,
  onNewPage,
  onOpenNote,
  onDeleteNote,
}) => {
  const [containerRef, size] = useSize<HTMLDivElement>();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const lamp = settings.lamp;
  const inkHex = getInkHex(settings.defaultInk, lamp, false);
  const hintColor = getHintColor(settings.defaultPaper, lamp);
  const borderColor = getBorderColor(settings.defaultPaper, lamp);
  const width = size.width || 390;
  const latestNote = notes[0] ?? null;

  const handleDeleteTap = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (confirmDeleteId === id) {
      onDeleteNote(id);
      setConfirmDeleteId(null);
      if (notes.length <= 1) {
        setDrawerOpen(false);
      }
    } else {
      setConfirmDeleteId(id);
    }
  };

  const renderPreviewText = (note: Note, maxLines = 3) => {
    const fontSpec = FONTS[note.font];
    const noteInk = getInkHex(note.ink, lamp, false);
    const segments = segmentInkText(note.text);
    return (
      <p
        className="overflow-hidden whitespace-pre-wrap break-words text-left"
        style={{
          fontFamily: fontSpec.family,
          fontSize: `${fontSpec.sizePx}px`,
          fontWeight: fontSpec.weight,
          lineHeight: `${fontSpec.lineHeightPx}px`,
          color: noteInk,
          display: '-webkit-box',
          WebkitLineClamp: maxLines,
          WebkitBoxOrient: 'vertical',
        }}
      >
        {segments.map((seg, i) =>
          seg.isEmoji ? (
            <span key={i} className="ink-emoji">
              {seg.value}
            </span>
          ) : (
            <React.Fragment key={i}>{seg.value}</React.Fragment>
          )
        )}
      </p>
    );
  };

  return (
    <div ref={containerRef} className="relative flex h-full w-full flex-col overflow-hidden">
      <Paper
        paper={settings.defaultPaper}
        lamp={lamp}
        grain={settings.grain}
        className="flex flex-1 flex-col"
      >
        {/* Top-left branding */}
        <header className="relative z-10 px-6 pt-7">
          <h1
            className="text-[22px] font-bold uppercase tracking-[0.24em]"
            style={{ color: inkHex }}
          >
            TYPE IN
          </h1>
          <p className="mt-1 text-[13px]" style={{ color: hintColor }}>
            A blank page is waiting.
          </p>
        </header>

        {/* Tappable blank page + centered carriage on rail */}
        <div
          onClick={onNewPage}
          className="relative z-10 flex flex-1 cursor-pointer flex-col items-center justify-center"
        >
          <div className="mb-2 flex flex-col items-center">
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={(e) => {
                e.stopPropagation();
                onNewPage();
              }}
              aria-label="New page"
              className="flex h-10 w-10 items-center justify-center rounded-full transition-colors hover:bg-black/5 dark:hover:bg-white/5"
              style={{ color: inkHex }}
            >
              <PlusIcon size={22} strokeWidth={1.7} />
            </motion.button>
          </div>

          <div className="w-full">
            <TypewriterCarriage
              targetX={width / 2}
              containerWidth={width}
              lamp={lamp}
            />
          </div>
        </div>

        {/* Tilted card stack if notes exist */}
        {latestNote && (
          <div className="relative z-10 px-6 pb-5">
            <button
              type="button"
              onClick={() => {
                setConfirmDeleteId(null);
                setDrawerOpen(true);
              }}
              className="group relative mx-auto block w-full max-w-[330px] text-left focus:outline-none"
              aria-label={`Open saved pages (${notes.length})`}
            >
              {/* Back tilted card(s) */}
              {notes.length > 1 && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-2xl transition-transform duration-300 ease-tactile group-hover:-rotate-3"
                  style={{
                    transform: 'rotate(-3.2deg) translateY(3px)',
                    backgroundColor: getPaperBg(notes[1]?.paper ?? latestNote.paper, lamp),
                    border: `1px solid ${borderColor}`,
                    boxShadow: lamp
                      ? '0 6px 18px rgba(0, 0, 0, 0.5)'
                      : '0 6px 18px rgba(31, 27, 36, 0.1)',
                  }}
                />
              )}

              {/* Front tilted latest note card */}
              <motion.div
                whileHover={{ y: -2, rotate: 0.6 }}
                whileTap={{ scale: 0.985 }}
                transition={{ duration: 0.24, ease: TACTILE_EASE }}
                className="pointer-events-none relative rounded-2xl p-4"
                style={{
                  transform: 'rotate(1.4deg)',
                  backgroundColor: getPaperBg(latestNote.paper, lamp),
                  border: `1px solid ${borderColor}`,
                  boxShadow: lamp
                    ? '0 10px 26px rgba(0, 0, 0, 0.62)'
                    : '0 10px 26px rgba(31, 27, 36, 0.14)',
                }}
              >
                <div className="mb-1.5 flex items-center justify-between text-[11px] uppercase tracking-[0.14em]" style={{ color: hintColor }}>
                  <span>Latest Page</span>
                  <span>
                    {notes.length} {notes.length === 1 ? 'page' : 'pages'}
                  </span>
                </div>
                {renderPreviewText(latestNote, 2)}
              </motion.div>
            </button>
          </div>
        )}
      </Paper>

      {/* Bottom drawer for saved notes */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={() => {
              setConfirmDeleteId(null);
              setDrawerOpen(false);
            }}
            className="absolute inset-0 z-40 flex items-end bg-black/45 backdrop-blur-[2px]"
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.32, ease: TACTILE_EASE }}
              onClick={(e) => {
                e.stopPropagation();
                setConfirmDeleteId(null);
              }}
              className="flex max-h-[78%] w-full flex-col rounded-t-[28px] px-5 pb-5 pt-4 shadow-2xl"
              style={{
                backgroundColor: lamp ? '#1A161D' : '#FAF6FB',
                color: lamp ? '#E8DCEB' : '#1F1B24',
                borderTop: `1px solid ${borderColor}`,
              }}
            >
              {/* Handle & header */}
              <div className="mx-auto mb-3 h-1 w-10 rounded-full opacity-25" style={{ backgroundColor: 'currentColor' }} />
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <h2 className="text-[14px] font-bold uppercase tracking-[0.18em]">
                    Saved Pages
                  </h2>
                  <p className="text-[12px]" style={{ color: hintColor }}>
                    {notes.length} {notes.length === 1 ? 'page' : 'pages'} in box
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-black/5 dark:hover:bg-white/10"
                  aria-label="Close drawer"
                >
                  <CloseIcon size={17} />
                </button>
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto pr-0.5">
                {notes.map((note) => {
                  const isConfirming = confirmDeleteId === note.id;
                  const cardBg = getPaperBg(note.paper, lamp);
                  const cardHint = getHintColor(note.paper, lamp);
                  const cardBorder = getBorderColor(note.paper, lamp);

                  return (
                    <div
                      key={note.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => {
                        setDrawerOpen(false);
                        onOpenNote(note);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setDrawerOpen(false);
                          onOpenNote(note);
                        }
                      }}
                      className="cursor-pointer rounded-2xl p-4 transition-transform active:scale-[0.99]"
                      style={{
                        backgroundColor: cardBg,
                        border: `1px solid ${cardBorder}`,
                      }}
                    >
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <span className="text-[11px]" style={{ color: cardHint }}>
                          {formatNoteDate(note.updatedAt)} · {FONTS[note.font].label}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => handleDeleteTap(e, note.id)}
                          aria-label={isConfirming ? 'Confirm delete page' : 'Delete page'}
                          className="flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.08em] transition-colors"
                          style={{
                            backgroundColor: isConfirming
                              ? '#DC2626'
                              : lamp
                                ? 'rgba(255, 255, 255, 0.08)'
                                : 'rgba(31, 27, 36, 0.07)',
                            color: isConfirming ? '#FFFFFF' : cardHint,
                          }}
                        >
                          <TrashIcon size={13} />
                          {isConfirming && <span>Confirm</span>}
                        </button>
                      </div>
                      {renderPreviewText(note, 3)}
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

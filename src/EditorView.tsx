import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useAnimationControls } from 'framer-motion';
import { AccessoryToolbar } from './AccessoryToolbar';
import { SpotlightOverlay } from './SpotlightOverlay';
import { TypewriterCarriage } from './TypewriterCarriage';
import { Paper } from './components/Paper';
import { ArrowLeftIcon, DownloadIcon, ShareIcon } from './components/icons';
import { downloadNoteCard, shareNoteCard } from './exportCard';
import { segmentInkText } from './lib/ink';
import {
  CHROME,
  INK_ORDER,
  MAX_CHARS,
  PAGE_PADDING_X,
  PAPER_ORDER,
  TACTILE_EASE,
  cycleValue,
  getHintColor,
  getInkHex,
  getPageTextStyle,
} from './lib/theme';
import { useSize, useVisualViewport } from './lib/useSize';
import { soundEngine } from './soundEngine';
import type { FontStyle, InkColor, Note, PaperTint, Settings } from './types';

interface EditorViewProps {
  note: Note;
  settings: Settings;
  onChangeNote: (note: Note) => void;
  onSaveNote: (note: Note) => void;
  onBackHome: (latestNote: Note) => void;
  onToggleLamp: () => void;
  onUpdateSettings: (patch: Partial<Settings>) => void;
  onResetLook: () => void;
}

const TOP_BAR_HEIGHT = 52;
const TOP_TEXT_OFFSET = 44;

export const EditorView: React.FC<EditorViewProps> = ({
  note,
  settings,
  onChangeNote,
  onSaveNote,
  onBackHome,
  onToggleLamp,
  onUpdateSettings,
  onResetLook,
}) => {
  const [frameRef, frameSize] = useSize<HTMLDivElement>();
  const vv = useVisualViewport();

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const paperViewportRef = useRef<HTMLDivElement>(null);
  const mirrorRef = useRef<HTMLDivElement>(null);
  const caretMarkerRef = useRef<HTMLSpanElement>(null);
  const noteRef = useRef<Note>(note);
  noteRef.current = note;

  const [selectionIndex, setSelectionIndex] = useState<number>(note.text.length);
  const [caretPos, setCaretPos] = useState<{ left: number; top: number }>({
    left: PAGE_PADDING_X,
    top: 0,
  });
  const [mirrorHeight, setMirrorHeight] = useState<number>(30);
  const [strikeTick, setStrikeTick] = useState<number>(0);
  const [foldPulseTick, setFoldPulseTick] = useState<number>(0);
  const dropControls = useAnimationControls();
  const [liveBeamX, setLiveBeamX] = useState<number>(PAGE_PADDING_X);
  const [toolbarCollapsed, setToolbarCollapsed] = useState<boolean>(false);
  const [fontTick, setFontTick] = useState<number>(0);
  const [busyExport, setBusyExport] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Re-measure caret when fonts finish loading
  useEffect(() => {
    const fontsApi = typeof document !== 'undefined' ? document.fonts : undefined;
    if (!fontsApi) return;

    let cancelled = false;
    const bump = () => {
      if (!cancelled) setFontTick((t) => t + 1);
    };

    void fontsApi.ready.then(bump);
    fontsApi.addEventListener?.('loadingdone', bump);
    return () => {
      cancelled = true;
      fontsApi.removeEventListener?.('loadingdone', bump);
    };
  }, []);

  // Explicitly ensure current page font is loaded and re-measured
  useEffect(() => {
    const fontsApi = typeof document !== 'undefined' ? document.fonts : undefined;
    if (!fontsApi) return;
    const specMap: Record<FontStyle, string> = {
      typewriter: '400 18px "Courier Prime"',
      normal: '400 17px "Inter"',
      calligraphy: '500 23px "Dancing Script"',
    };
    void fontsApi.load(specMap[note.font]).then(() => {
      setFontTick((t) => t + 1);
    });
  }, [note.font]);

  const measureCaret = useCallback(() => {
    const marker = caretMarkerRef.current;
    const mirror = mirrorRef.current;
    if (!marker || !mirror) return;
    const left = marker.offsetLeft;
    const top = marker.offsetTop;
    const scrollH = mirror.scrollHeight;
    setCaretPos((prev) =>
      prev.left === left && prev.top === top ? prev : { left, top }
    );
    setMirrorHeight(scrollH);
  }, []);

  useEffect(() => {
    setSelectionIndex(note.text.length);
  }, [note.id]);

  useLayoutEffect(() => {
    measureCaret();
    if (paperViewportRef.current && paperViewportRef.current.scrollTop !== 0) {
      paperViewportRef.current.scrollTop = 0;
    }
    if (textareaRef.current && textareaRef.current.scrollTop !== 0) {
      textareaRef.current.scrollTop = 0;
    }
  }, [note.text, note.font, selectionIndex, frameSize.width, fontTick, measureCaret]);

  // Debounced autosave while typing
  useEffect(() => {
    const timer = window.setTimeout(() => {
      onSaveNote(noteRef.current);
    }, 220);
    return () => window.clearTimeout(timer);
  }, [note.text, note.font, note.paper, note.ink, onSaveNote]);

  // Save on page hide / visibility change / unmount
  useEffect(() => {
    const handleSaveNow = () => {
      onSaveNote(noteRef.current);
    };
    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        handleSaveNow();
      }
    };
    window.addEventListener('pagehide', handleSaveNow);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.removeEventListener('pagehide', handleSaveNow);
      document.removeEventListener('visibilitychange', handleVisibility);
      handleSaveNow();
    };
  }, [onSaveNote]);

  // Layout coordinates
  const frameW = frameSize.width || 390;
  const effectiveH = vv.keyboardOpen
    ? Math.min(frameSize.height || vv.height, vv.height)
    : frameSize.height || vv.height || 720;

  const toolbarHeight = toolbarCollapsed ? 42 : 44;
  const toolbarBottom = 12;
  const toolbarTop = effectiveH - toolbarHeight - toolbarBottom;

  // Keep max rail at ~58% of height, or just above toolbar when on-screen keyboard is open.
  // Start typing from the top-left corner and follow the active line down until maxRailY,
  // then feed the paper upward so the active line always sits above the striker.
  const maxRailY = vv.keyboardOpen
    ? Math.max(TOP_BAR_HEIGHT + 84, toolbarTop - 38)
    : Math.round(effectiveH * 0.58);

  const topLineScreenY = TOP_BAR_HEIGHT + TOP_TEXT_OFFSET;
  const naturalLineY = topLineScreenY + caretPos.top;
  const railY = Math.min(naturalLineY + 34, maxRailY);

  const strikerLineY = railY - 34;
  const globalTextY = strikerLineY - caretPos.top;
  const hasStartedTyping = note.text.length > 0;
  const scrolledUp = globalTextY < topLineScreenY - 4;
  const paperTopY = hasStartedTyping || scrolledUp ? TOP_BAR_HEIGHT : 0;
  const localTextY = globalTextY - paperTopY;

  const lamp = settings.lamp;
  const inkHex = getInkHex(note.ink, lamp, false);
  const hintColor = getHintColor(note.paper, lamp);
  const textStyle = getPageTextStyle(note.font);
  const hasText = note.text.trim().length > 0;
  const isEmpty = note.text.length === 0;
  const segments = segmentInkText(note.text);

  const syncSelection = () => {
    const ta = textareaRef.current;
    if (!ta) return;
    setSelectionIndex(ta.selectionStart ?? note.text.length);
  };

  const triggerPaperDrop = useCallback(() => {
    void dropControls.start({
      y: [-18, 2, 0],
      transition: { duration: 0.42, ease: TACTILE_EASE },
    });
  }, [dropControls]);

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const raw = e.target.value;
    const nextText = raw.slice(0, MAX_CHARS);
    const prevText = note.text;

    if (nextText.length > prevText.length) {
      const added = nextText.slice(prevText.length);
      if (prevText.length === 0) {
        triggerPaperDrop();
      }
      if (added.includes('\n')) {
        soundEngine.playReturn();
        setFoldPulseTick((t) => t + 1);
      } else if (added === ' ') {
        soundEngine.playSpace();
      } else {
        soundEngine.playKey();
      }
      setStrikeTick((t) => t + 1);
    } else if (nextText.length < prevText.length) {
      soundEngine.playKey();
      setStrikeTick((t) => t + 1);
    }

    const caret = Math.min(nextText.length, e.target.selectionStart ?? nextText.length);
    setSelectionIndex(caret);
    onChangeNote({
      ...note,
      text: nextText,
      updatedAt: Date.now(),
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter') {
      if (note.text.length >= MAX_CHARS) {
        e.preventDefault();
        return;
      }
    }
  };

  const handleInsertStamp = (emoji: string) => {
    const ta = textareaRef.current;
    const start = ta ? ta.selectionStart : selectionIndex;
    const end = ta ? ta.selectionEnd : selectionIndex;
    const before = note.text.slice(0, start);
    const after = note.text.slice(end);
    const remaining = MAX_CHARS - (before.length + after.length);
    if (remaining <= 0) return;

    const insertion = emoji.slice(0, remaining);
    const nextText = (before + insertion + after).slice(0, MAX_CHARS);
    const nextCaret = before.length + insertion.length;

    if (note.text.length === 0) {
      triggerPaperDrop();
    }
    soundEngine.playKey();
    setStrikeTick((t) => t + 1);
    setSelectionIndex(nextCaret);

    onChangeNote({
      ...note,
      text: nextText,
      updatedAt: Date.now(),
    });

    requestAnimationFrame(() => {
      if (textareaRef.current) {
        textareaRef.current.focus({ preventScroll: true });
        textareaRef.current.setSelectionRange(nextCaret, nextCaret);
      }
    });
  };

  const handleDownload = async () => {
    if (!hasText || busyExport) return;
    setBusyExport(true);
    try {
      await downloadNoteCard(note, settings);
      showToast('Saved as JPG');
    } catch {
      showToast('Export failed');
    } finally {
      setBusyExport(false);
    }
  };

  const handleShare = async () => {
    if (!hasText || busyExport) return;
    setBusyExport(true);
    try {
      const outcome = await shareNoteCard(note, settings);
      if (outcome === 'downloaded') {
        showToast('Saved as JPG');
      }
    } catch {
      showToast('Share failed');
    } finally {
      setBusyExport(false);
    }
  };

  const handleSelectFont = (nextFont: FontStyle) => {
    onChangeNote({ ...note, font: nextFont, updatedAt: Date.now() });
    onUpdateSettings({ defaultFont: nextFont });
  };

  const handleCyclePaper = () => {
    const nextPaper: PaperTint = cycleValue(PAPER_ORDER, note.paper);
    onChangeNote({ ...note, paper: nextPaper, updatedAt: Date.now() });
    onUpdateSettings({ defaultPaper: nextPaper });
  };

  const handleCycleInk = () => {
    const nextInk: InkColor = cycleValue(INK_ORDER, note.ink);
    onChangeNote({ ...note, ink: nextInk, updatedAt: Date.now() });
    onUpdateSettings({ defaultInk: nextInk });
  };

  const handleResetLook = () => {
    onResetLook();
    onChangeNote({
      ...note,
      font: 'typewriter',
      paper: 'lavender',
      ink: 'charcoal',
      updatedAt: Date.now(),
    });
  };

  const focusEditorIfIdle = () => {
    const ta = textareaRef.current;
    if (!ta) return;
    if (document.activeElement !== ta) {
      ta.focus({ preventScroll: true });
      const end = note.text.length;
      ta.setSelectionRange(end, end);
      setSelectionIndex(end);
    }
  };

  const safeStart = Math.max(0, Math.min(selectionIndex, note.text.length));
  const beforeCaret = note.text.slice(0, safeStart);
  const afterCaret = note.text.slice(safeStart);

  const topChromeColor = lamp || hasStartedTyping || scrolledUp ? '#E8DCEB' : inkHex;
  const topChromeMuted =
    lamp || hasStartedTyping || scrolledUp ? 'rgba(232, 220, 235, 0.72)' : hintColor;

  return (
    <div
      ref={frameRef}
      className="relative flex w-full flex-col overflow-hidden"
      style={{
        height: vv.keyboardOpen ? `${vv.height}px` : '100%',
        backgroundColor: lamp || hasStartedTyping || scrolledUp ? CHROME.lampBackdrop : 'transparent',
        transition: 'background-color 320ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      {/* Top Bar */}
      <header
        className="relative z-40 flex shrink-0 items-center justify-between px-4"
        style={{
          height: `${TOP_BAR_HEIGHT}px`,
          color: topChromeColor,
          transition: 'color 260ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        <button
          type="button"
          onClick={() => {
            onSaveNote(noteRef.current);
            onBackHome(noteRef.current);
          }}
          aria-label="Back to Home"
          className="flex h-9 w-9 items-center justify-center rounded-full transition-colors hover:bg-black/5 dark:hover:bg-white/10"
        >
          <ArrowLeftIcon size={20} />
        </button>

        <div
          className="text-[12px] tracking-[0.06em]"
          style={{ color: topChromeMuted }}
          aria-live="polite"
        >
          {note.text.length.toLocaleString('en-US')} / 3,000
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={!hasText || busyExport}
            onClick={handleDownload}
            aria-label="Download JPG"
            title="Download JPG"
            className="flex h-9 w-9 items-center justify-center rounded-full transition-opacity hover:bg-black/5 disabled:cursor-not-allowed disabled:opacity-30 dark:hover:bg-white/10"
          >
            <DownloadIcon size={18} />
          </button>

          <button
            type="button"
            disabled={!hasText || busyExport}
            onClick={handleShare}
            aria-label="Share JPG"
            title="Share"
            className="flex h-9 w-9 items-center justify-center rounded-full transition-opacity hover:bg-black/5 disabled:cursor-not-allowed disabled:opacity-30 dark:hover:bg-white/10"
          >
            <ShareIcon size={18} />
          </button>
        </div>
      </header>

      {/* Paper Sheet Region — drops down smoothly from top as typing begins */}
      <motion.div
        ref={paperViewportRef}
        initial={{ y: -22, opacity: 0.94 }}
        animate={{
          top: paperTopY,
          y: 0,
          opacity: 1,
        }}
        transition={{
          top: { duration: 0.38, ease: TACTILE_EASE },
          y: { duration: 0.36, ease: TACTILE_EASE },
          opacity: { duration: 0.24 },
        }}
        className="overflow-clip-box absolute inset-x-0 bottom-0"
        onScroll={(e) => {
          if (e.currentTarget.scrollTop !== 0) {
            e.currentTarget.scrollTop = 0;
          }
        }}
        onClick={focusEditorIfIdle}
      >
        <motion.div animate={dropControls} className="h-full w-full">
          <Paper
            paper={note.paper}
            lamp={lamp}
            grain={settings.grain}
            scrolledUp={scrolledUp}
            folded={hasStartedTyping}
            foldPulseTick={foldPulseTick}
            className="h-full w-full"
          >
          {/* Empty-state prompts that fade out on first keystroke */}
          <AnimatePresence>
            {isEmpty && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22, ease: TACTILE_EASE }}
                className="pointer-events-none absolute inset-0 z-10"
              >
                <p
                  className="pointer-events-none absolute inset-x-9 text-[13px]"
                  style={{
                    top: `${Math.max(12, strikerLineY - paperTopY - 28)}px`,
                    color: hintColor,
                  }}
                >
                  Need a first line?
                </p>
                <p
                  className="pointer-events-none absolute inset-x-9"
                  style={{
                    ...textStyle,
                    paddingLeft: 0,
                    paddingRight: 0,
                    top: `${strikerLineY - paperTopY}px`,
                    color: hintColor,
                    opacity: 0.72,
                  }}
                >
                  Begin here.
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Moving paper text & interactive textarea */}
          <motion.div
            animate={{ y: localTextY }}
            transition={{ duration: 0.22, ease: TACTILE_EASE }}
            className="absolute inset-x-0 top-0"
          >
            {/* Visible Ink Layer */}
            <div
              aria-hidden="true"
              className="pointer-events-none whitespace-pre-wrap break-words"
              style={{
                ...textStyle,
                color: inkHex,
                overflowWrap: 'break-word',
                minHeight: `${Math.max(48, mirrorHeight + 24)}px`,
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
            </div>

            {/* Interactive transparent textarea aligned 1:1 with ink layer */}
            <textarea
              ref={textareaRef}
              value={note.text}
              onChange={handleTextChange}
              onKeyDown={handleKeyDown}
              onSelect={syncSelection}
              onClick={(e) => {
                e.stopPropagation();
                syncSelection();
              }}
              onKeyUp={syncSelection}
              onScroll={(e) => {
                if (e.currentTarget.scrollTop !== 0) {
                  e.currentTarget.scrollTop = 0;
                }
              }}
              maxLength={MAX_CHARS}
              spellCheck={false}
              autoCapitalize="sentences"
              aria-label="Typewriter page"
              className="absolute inset-0 z-20 w-full resize-none overflow-hidden border-0 bg-transparent outline-none whitespace-pre-wrap break-words"
              style={{
                ...textStyle,
                color: 'transparent',
                caretColor: getInkHex(note.ink, lamp, lamp),
                overflowWrap: 'break-word',
                height: `${Math.max(48, mirrorHeight + 24)}px`,
              }}
            />
          </motion.div>

          {/* Desk Lamp Spotlight Overlay (beam tracks live carriage x) */}
          <SpotlightOverlay
            active={lamp}
            beamX={liveBeamX}
            beamY={railY - paperTopY + 6}
            text={note.text}
            font={note.font}
            ink={note.ink}
            textTranslateY={localTextY}
          />

          {/* Hidden Caret Mirror with identical metrics */}
          <div
            ref={mirrorRef}
            aria-hidden="true"
            className="pointer-events-none invisible absolute inset-x-0 top-0 whitespace-pre-wrap break-words"
            style={{
              ...textStyle,
              overflowWrap: 'break-word',
            }}
          >
            <span>{beforeCaret}</span>
            <span ref={caretMarkerRef} className="inline">
              {'\u200B'}
            </span>
            <span>{afterCaret}</span>
          </div>
        </Paper>
        </motion.div>
      </motion.div>

      {/* Typewriter Rail & Moving Printhead Carriage */}
      <motion.div
        animate={{ top: railY }}
        transition={{ duration: 0.22, ease: TACTILE_EASE }}
        className="pointer-events-none absolute inset-x-0 z-30"
      >
        <TypewriterCarriage
          targetX={caretPos.left}
          containerWidth={frameW}
          lamp={lamp}
          strikeTick={strikeTick}
          onLiveXChange={setLiveBeamX}
        />
      </motion.div>

      {/* Floating Accessory Toolbar */}
      <div
        className="pointer-events-none absolute inset-x-0 z-40"
        style={{ bottom: `${toolbarBottom}px` }}
      >
        <AccessoryToolbar
          font={note.font}
          paper={note.paper}
          ink={note.ink}
          settings={settings}
          canSave={hasText}
          onSaveToBox={() => {
            onSaveNote(noteRef.current);
            showToast('Saved to box');
          }}
          onInsertStamp={handleInsertStamp}
          onSelectFont={handleSelectFont}
          onCyclePaper={handleCyclePaper}
          onCycleInk={handleCycleInk}
          onToggleLamp={onToggleLamp}
          onUpdateSettings={onUpdateSettings}
          onResetLook={handleResetLook}
          onCollapsedChange={setToolbarCollapsed}
        />
      </div>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.22, ease: TACTILE_EASE }}
            className="pointer-events-none absolute left-1/2 top-14 z-50 -translate-x-1/2 whitespace-nowrap rounded-full px-4 py-1.5 text-[12px] font-bold tracking-[0.06em] shadow-lg"
            style={{
              backgroundColor: lamp ? '#FFF6FF' : '#1F1B24',
              color: lamp ? '#0D0B0F' : '#FFFFFF',
            }}
            role="status"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

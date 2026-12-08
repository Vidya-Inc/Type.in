import { useEffect, useRef, useState } from 'react';

export interface ElementSize {
  width: number;
  height: number;
}

export function useSize<T extends HTMLElement>(): [React.RefObject<T>, ElementSize] {
  const ref = useRef<T>(null);
  const [size, setSize] = useState<ElementSize>({ width: 0, height: 0 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const update = () => {
      const rect = el.getBoundingClientRect();
      setSize((prev) =>
        Math.abs(prev.width - rect.width) < 0.5 && Math.abs(prev.height - rect.height) < 0.5
          ? prev
          : { width: rect.width, height: rect.height }
      );
    };

    update();

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(update);
      observer.observe(el);
      return () => observer.disconnect();
    }

    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  return [ref, size];
}

export interface VisualViewportState {
  height: number;
  offsetTop: number;
  keyboardOpen: boolean;
  keyboardInset: number;
}

export function useVisualViewport(): VisualViewportState {
  const baseHeightRef = useRef<number>(
    typeof window !== 'undefined' ? window.innerHeight : 760
  );

  const readState = (): VisualViewportState => {
    if (typeof window === 'undefined') {
      return { height: 760, offsetTop: 0, keyboardOpen: false, keyboardInset: 0 };
    }
    const vv = window.visualViewport;
    const layoutHeight = window.innerHeight;
    if (layoutHeight > baseHeightRef.current) {
      baseHeightRef.current = layoutHeight;
    }
    if (!vv) {
      return {
        height: layoutHeight,
        offsetTop: 0,
        keyboardOpen: false,
        keyboardInset: 0,
      };
    }

    const referenceHeight = Math.max(layoutHeight, baseHeightRef.current);
    const diff = referenceHeight - vv.height;
    const keyboardOpen = diff > 110;
    const keyboardInset = keyboardOpen ? Math.max(0, layoutHeight - vv.height - vv.offsetTop) : 0;

    return {
      height: vv.height,
      offsetTop: vv.offsetTop,
      keyboardOpen,
      keyboardInset,
    };
  };

  const [state, setState] = useState<VisualViewportState>(readState);

  useEffect(() => {
    const onUpdate = () => {
      setState(readState());
    };

    const vv = window.visualViewport;
    vv?.addEventListener('resize', onUpdate);
    vv?.addEventListener('scroll', onUpdate);
    window.addEventListener('resize', onUpdate);

    return () => {
      vv?.removeEventListener('resize', onUpdate);
      vv?.removeEventListener('scroll', onUpdate);
      window.removeEventListener('resize', onUpdate);
    };
  }, []);

  return state;
}

export interface InkSegment {
  value: string;
  isEmoji: boolean;
}

const EMOJI_TEST_RE = /\p{Extended_Pictographic}/u;
const EMOJI_SPLIT_RE = /(\p{Extended_Pictographic}(?:\u200D\p{Extended_Pictographic}|\uFE0F|\p{Emoji_Modifier})*)/gu;

interface GraphemeSegmenter {
  segment(input: string): Iterable<{ segment: string }>;
}

let cachedSegmenter: GraphemeSegmenter | null | undefined;

function getSegmenter(): GraphemeSegmenter | null {
  if (cachedSegmenter !== undefined) return cachedSegmenter;
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    try {
      const SegmenterCtor = (
        Intl as unknown as {
          Segmenter: new (
            locale?: string,
            options?: { granularity: 'grapheme' }
          ) => GraphemeSegmenter;
        }
      ).Segmenter;
      cachedSegmenter = new SegmenterCtor(undefined, { granularity: 'grapheme' });
      return cachedSegmenter;
    } catch {
      cachedSegmenter = null;
      return null;
    }
  }
  cachedSegmenter = null;
  return null;
}

export function isEmojiGrapheme(grapheme: string): boolean {
  return EMOJI_TEST_RE.test(grapheme);
}

/**
 * Splits text into contiguous plain-text and emoji runs so both DOM ink layers
 * and the 2x canvas JPG exporter render stamped emoji uniformly.
 */
export function segmentInkText(text: string): InkSegment[] {
  if (!text) return [];

  const segmenter = getSegmenter();
  if (!segmenter) {
    const out: InkSegment[] = [];
    let lastIndex = 0;
    EMOJI_SPLIT_RE.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = EMOJI_SPLIT_RE.exec(text)) !== null) {
      if (match.index > lastIndex) {
        out.push({ value: text.slice(lastIndex, match.index), isEmoji: false });
      }
      out.push({ value: match[0], isEmoji: true });
      lastIndex = match.index + match[0].length;
    }
    if (lastIndex < text.length) {
      out.push({ value: text.slice(lastIndex), isEmoji: false });
    }
    return out;
  }

  const out: InkSegment[] = [];
  let buffer = '';
  let bufferIsEmoji = false;

  for (const { segment } of segmenter.segment(text)) {
    const emoji = isEmojiGrapheme(segment);
    if (buffer.length === 0) {
      buffer = segment;
      bufferIsEmoji = emoji;
    } else if (emoji === bufferIsEmoji) {
      buffer += segment;
    } else {
      out.push({ value: buffer, isEmoji: bufferIsEmoji });
      buffer = segment;
      bufferIsEmoji = emoji;
    }
  }

  if (buffer.length > 0) {
    out.push({ value: buffer, isEmoji: bufferIsEmoji });
  }

  return out;
}

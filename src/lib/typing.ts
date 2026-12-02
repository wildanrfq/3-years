export const TYPEWRITER_INITIAL_DELAY_MS = 300;

/**
 * Returns the per-character typewriter delay in milliseconds matching the love letter speed.
 */
export function getTypingCharDelay(ch: string): number {
  if (ch === '.' || ch === '!' || ch === '?') return 420;
  if (ch === ',') return 220;
  if (ch === ' ') return 36;
  return 42 + Math.round(Math.random() * 24);
}

/**
 * Splits text into visual grapheme units so multi-codepoint emojis (e.g. heart + FE0F) type intact.
 */
export function splitTypingUnits(text: string): string[] {
  const SegmenterCtor = (
    Intl as unknown as {
      Segmenter?: new (
        locale?: string,
        opts?: { granularity: 'grapheme' }
      ) => { segment: (input: string) => Iterable<{ segment: string }> };
    }
  ).Segmenter;

  if (SegmenterCtor) {
    const segmenter = new SegmenterCtor('en', { granularity: 'grapheme' });
    return Array.from(segmenter.segment(text), (s) => s.segment);
  }

  const raw = Array.from(text);
  const units: string[] = [];
  for (const ch of raw) {
    if (ch === '\uFE0F' || ch === '\uFE0E' || ch === '\u200D') {
      if (units.length > 0) {
        units[units.length - 1] += ch;
        continue;
      }
    }
    units.push(ch);
  }
  return units;
}

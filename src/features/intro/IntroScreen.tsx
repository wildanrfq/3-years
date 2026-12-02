import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { content } from '../../config/content';
import { Mascot } from '../../components/Mascot';
import { SquishyButton } from '../../components/SquishyButton';
import { GreenFlower } from '../../components/GreenFlower';
import { BlinkingCaret } from '../../components/BlinkingCaret';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { ThemeMode } from '../../hooks/useTheme';
import { GENTLE_EASE } from '../../lib/motion';
import {
  getTypingCharDelay,
  splitTypingUnits,
  TYPEWRITER_INITIAL_DELAY_MS,
} from '../../lib/typing';

const AmbientScene = lazy(() => import('../../three/AmbientScene'));

interface IntroScreenProps {
  partnerName: string;
  myName: string;
  siteTitle: string;
  theme: ThemeMode;
  onStart: () => void;
}

export function IntroScreen({
  partnerName,
  myName,
  siteTitle,
  theme,
  onStart,
}: IntroScreenProps) {
  const reducedMotion = useReducedMotion();
  const fullDescription = useMemo(
    () =>
      content.intro.description
        .replace('{myName}', myName)
        .replace('{partnerName}', partnerName),
    [myName, partnerName]
  );
  const units = useMemo(() => splitTypingUnits(fullDescription), [fullDescription]);
  const [typedCount, setTypedCount] = useState<number>(() =>
    reducedMotion ? units.length : 0
  );
  const timerRef = useRef<number | null>(null);

  const finishTyping = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setTypedCount(units.length);
  }, [units.length]);

  useEffect(() => {
    if (reducedMotion) {
      setTypedCount(units.length);
      return;
    }

    let pos = 0;
    let cancelled = false;
    setTypedCount(0);

    const step = () => {
      if (cancelled) return;
      if (pos < units.length) {
        const ch = units[pos];
        pos += 1;
        setTypedCount(pos);
        timerRef.current = window.setTimeout(step, getTypingCharDelay(ch));
      }
    };

    timerRef.current = window.setTimeout(step, TYPEWRITER_INITIAL_DELAY_MS);
    return () => {
      cancelled = true;
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [reducedMotion, units]);

  const isTyping = typedCount < units.length;
  const visibleDescription = isTyping ? units.slice(0, typedCount).join('') : fullDescription;

  return (
    <main className="relative flex min-h-dvh w-full items-center justify-center overflow-hidden px-4 pb-12 pt-20 sm:pt-14">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-sage-100/70 via-sage-50 to-sage-100/80"
      />
      <Suspense fallback={null}>
        <AmbientScene theme={theme} variant="intro" />
      </Suspense>
      {!reducedMotion && (
        <motion.div
          aria-hidden="true"
          animate={{ scale: [1, 1.08, 1], opacity: [0.4, 0.62, 0.4] }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute top-28 h-72 w-72 rounded-full bg-sage-200/50 blur-3xl"
        />
      )}

      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reducedMotion ? 0.3 : 0.78, ease: GENTLE_EASE }}
        className="relative z-10 flex w-full max-w-md flex-col items-center rounded-[32px] border border-sage-200/90 bg-cream/95 px-6 py-8 text-center shadow-sage-lg"
      >
        <GreenFlower
          variant="sprig"
          className="pointer-events-none absolute -left-3 -top-3 h-14 w-14 -rotate-12 opacity-85"
        />
        <GreenFlower
          variant="rosette"
          className="pointer-events-none absolute -bottom-3 -right-3 h-11 w-11 opacity-85"
        />
        <Mascot
          mood="happy"
          size="lg"
          message={content.intro.mascotGreeting.replace('{partnerName}', partnerName)}
        />

        <span className="mt-4 inline-flex items-center gap-1.5 rounded-pill bg-sage-100 px-3.5 py-1 text-xs font-bold text-sage-700">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{siteTitle}</span>
        </span>

        <h1 className="mt-3 font-display text-3xl font-semibold leading-tight text-sage-900 sm:text-4xl">
          {content.intro.heading}
        </h1>

        <p
          onClick={isTyping ? finishTyping : undefined}
          className={`relative mt-3 w-full text-sm leading-relaxed text-sage-700 sm:text-base ${
            isTyping ? 'cursor-pointer' : ''
          }`}
        >
          <span className="invisible select-none" aria-hidden="true">
            {fullDescription}
          </span>
          <span className="sr-only">{fullDescription}</span>
          <span aria-hidden="true" className="absolute inset-x-0 top-0 block text-center">
            {visibleDescription}
            {isTyping && <BlinkingCaret />}
          </span>
        </p>

        <div className="mt-7 flex w-full flex-col items-center gap-3">
          <SquishyButton onClick={onStart} className="w-full max-w-[240px] text-base">
            <span>{content.intro.startButton}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </SquishyButton>
        </div>
      </motion.section>
    </main>
  );
}

/**
 * WebGL globe (cobe) after intersection; use in Astro with `client:visible` (or
 * `client:idle` for above-the-fold). Respects prefers-reduced-motion.
 */
import { useEffect, useMemo, useRef, useState } from 'react';

import { Globe } from '@/components/ui/globe';
import { bridgewaresGlobeConfig } from '@/lib/globe-config';
import { cn } from '@/lib/utils';

type Size = 'compact' | 'hero' | 'section';

const sizeMaxClass: Record<Size, string> = {
  compact: 'max-w-[280px]',
  hero: 'max-w-[min(100%,520px)]',
  section: 'max-w-[min(100%,640px)]',
};

export default function ExportGlobe({
  size = 'section',
  className,
}: {
  size?: Size;
  className?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduceMotion(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || reduceMotion) return;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) setVisible(true);
      },
      { rootMargin: '120px', threshold: 0.05 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [reduceMotion]);

  const config = useMemo(() => bridgewaresGlobeConfig, []);

  if (reduceMotion) {
    return (
      <div
        ref={rootRef}
        className={cn(
          'relative mx-auto flex aspect-square items-center justify-center rounded-full bg-gradient-to-br from-teal-900/30 via-teal-800/20 to-stone-900/40 ring-1 ring-teal-700/30',
          sizeMaxClass[size],
          className
        )}
        aria-hidden
      >
        <span className="px-6 text-center text-sm font-medium text-teal-100/90">
          Global export footprint
        </span>
      </div>
    );
  }

  return (
    <div
      ref={rootRef}
      className={cn(
        'relative mx-auto aspect-square w-full',
        sizeMaxClass[size],
        className
      )}
    >
      {visible ? (
        <Globe
          config={config}
          className="relative inset-auto mx-auto max-h-full max-w-full"
        />
      ) : (
        <div
          className="absolute inset-0 animate-pulse rounded-full bg-teal-950/20"
          aria-hidden
        />
      )}
    </div>
  );
}

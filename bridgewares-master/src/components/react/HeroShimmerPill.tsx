import { motion } from 'motion/react';

import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

export default function HeroShimmerPill({ children }: { children: string }) {
  const reduce = usePrefersReducedMotion();

  return (
    <motion.div
      className="relative inline-flex items-center gap-2 overflow-hidden rounded-full border border-white/15 bg-white/5 px-5 py-2 text-sm font-medium text-teal-100 backdrop-blur-md"
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={reduce ? undefined : { opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
    >
      {!reduce && (
        <motion.div
          className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-white/20 to-transparent"
          aria-hidden
          animate={{ x: ['0%', '280%'] }}
          transition={{
            duration: 2.8,
            repeat: Infinity,
            ease: 'linear',
          }}
        />
      )}
      <svg
        className="relative z-[1] h-4 w-4 shrink-0 text-teal-300"
        fill="currentColor"
        viewBox="0 0 20 20"
        aria-hidden
      >
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
      </svg>
      <span className="relative z-[1]">{children}</span>
    </motion.div>
  );
}

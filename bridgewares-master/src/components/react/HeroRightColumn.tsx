import { cn } from '@/lib/utils';

export default function HeroRightColumn({
  mosaicImages,
}: {
  mosaicImages: string[];
}) {
  const tiles = mosaicImages.slice(0, 6);

  return (
    <div className={cn('relative space-y-6')}>
      {tiles.length > 0 ? (
        <div
          className={cn(
            'relative mx-auto grid min-w-0 max-w-md grid-cols-3 gap-2 overflow-hidden rounded-xl border border-white/10 bg-stone-950/50 p-2 backdrop-blur-sm sm:gap-2.5 sm:p-2.5'
          )}
          aria-hidden
        >
          {tiles.map((src) => (
            <div
              key={src}
              className={cn(
                'relative aspect-square min-h-0 min-w-0 isolate overflow-hidden rounded-xl border border-white/15 bg-gradient-to-b from-stone-800/50 to-stone-950/70 ring-1 ring-black/30'
              )}
            >
              <div className="absolute inset-0 overflow-hidden rounded-[inherit] p-2 sm:p-2.5">
                <div className="flex h-full w-full items-center justify-center">
                  <img
                    src={src}
                    alt=""
                    width={320}
                    height={320}
                    className="max-h-full max-w-full object-contain object-center opacity-[0.98] [clip-path:inset(0_round_10px)]"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      <div className="relative rounded-3xl border border-white/10 bg-white/[0.06] p-8 backdrop-blur-md md:p-10">
        <h2 className="font-display text-2xl font-normal text-white">
          Why buyers work with us
        </h2>
        <ul className="mt-8 space-y-4">
          <li className="flex gap-4 rounded-xl border border-white/10 bg-white/[0.04] p-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-teal-500/20 text-teal-200">
              <svg
                className="h-5 w-5"
                fill="currentColor"
                viewBox="0 0 20 20"
                aria-hidden
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div>
              <p className="font-medium text-white">Specification-led supply</p>
              <p className="mt-0.5 text-sm text-stone-400">
                Grades, QC, and docs aligned to your market
              </p>
            </div>
          </li>
          <li className="flex gap-4 rounded-xl border border-white/10 bg-white/[0.04] p-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-teal-500/20 text-teal-200">
              <svg
                className="h-5 w-5"
                fill="currentColor"
                viewBox="0 0 20 20"
                aria-hidden
              >
                <path d="M10.394 2.08a1 1 0 00-.788 0l-7 3a1 1 0 000 1.84L5.25 8.051a.999.999 0 01.356-.257l4-1.714a1 1 0 11.788 1.838L7.667 9.088l1.94.831a1 1 0 00.787 0l7-3a1 1 0 000-1.838l-7-3zM3.31 9.397L5 10.12v4.102a8.969 8.969 0 00-1.05-.174 1 1 0 01-.89-.89 11.115 11.115 0 01.25-3.762zM9.3 16.573A9.026 9.026 0 007 14.935v-3.957l1.818.78a3 3 0 002.364 0l5.508-2.361a11.026 11.026 0 01.25 3.762 1 1 0 01-.89.89 8.968 8.968 0 00-5.35 2.524 1 1 0 01-1.4 0zM6 18a1 1 0 001-1v-2.065a8.935 8.935 0 00-2-.712V17a1 1 0 001 1z" />
              </svg>
            </div>
            <div>
              <p className="font-medium text-white">UK & India coordination</p>
              <p className="mt-0.5 text-sm text-stone-400">
                Responsive desks for export programmes
              </p>
            </div>
          </li>
          <li className="flex gap-4 rounded-xl border border-white/10 bg-white/[0.04] p-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-teal-500/20 text-teal-200">
              <svg
                className="h-5 w-5"
                fill="currentColor"
                viewBox="0 0 20 20"
                aria-hidden
              >
                <path
                  fillRule="evenodd"
                  d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div>
              <p className="font-medium text-white">Global reach</p>
              <p className="mt-0.5 text-sm text-stone-400">
                Serving buyers across major consumption regions
              </p>
            </div>
          </li>
        </ul>
      </div>
    </div>
  );
}

import { cn } from '@/lib/utils';

type Stat = {
  icon: string;
  value: string;
  label: string;
  description: string;
  delay: string;
};

function parseTicker(raw: string): {
  prefix: string;
  n: number;
  suffix: string;
  decimals: number;
} | null {
  if (raw === '25+') return { prefix: '', n: 25, suffix: '+', decimals: 0 };
  if (raw === '1,000+')
    return { prefix: '', n: 1000, suffix: '+', decimals: 0 };
  if (raw === '$50M+') return { prefix: '$', n: 50, suffix: 'M+', decimals: 0 };
  if (raw === '95%') return { prefix: '', n: 95, suffix: '%', decimals: 0 };
  return null;
}

function StatValue({ raw, className }: { raw: string; className?: string }) {
  const p = parseTicker(raw);
  if (!p) {
    return (
      <span
        className={cn(
          'font-display text-4xl font-normal text-teal-900',
          className
        )}
      >
        {raw}
      </span>
    );
  }
  const num = Intl.NumberFormat('en-US', {
    minimumFractionDigits: p.decimals,
    maximumFractionDigits: p.decimals,
  }).format(p.n);
  return (
    <span
      className={cn(
        'inline-flex items-baseline justify-center gap-0 font-display text-4xl font-normal text-teal-900 tabular-nums',
        className
      )}
    >
      {p.prefix ? <span className="select-none">{p.prefix}</span> : null}
      <span className="tabular-nums">{num}</span>
      <span className="select-none">{p.suffix}</span>
    </span>
  );
}

export default function StatisticsMotion({
  statistics,
}: {
  statistics: Stat[];
}) {
  return (
    <section
      className="border-y border-stone-200 bg-stone-50 py-24"
      aria-labelledby="stats-heading"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-14 text-center md:text-left">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-800">
            At a glance
          </p>
          <h2
            id="stats-heading"
            className="mt-3 font-display text-3xl font-normal text-stone-900 md:text-4xl"
          >
            Scale you can plan against
          </h2>
          <p className="mt-3 max-w-3xl text-stone-600">
            Indicative reach across markets and programmes — exact figures
            confirmed under NDA for active buyers.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {statistics.map((stat) => (
            <article
              key={stat.label}
              className={cn(
                'rounded-2xl border border-stone-200 bg-white p-8 text-center shadow-sm transition hover:border-teal-800/25 hover:shadow-md',
                stat.delay && `animate-fade-in-up ${stat.delay}`
              )}
            >
              <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-xl bg-teal-900/10 text-teal-900">
                <svg
                  className="h-7 w-7"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.75"
                    d={stat.icon}
                  />
                </svg>
              </div>
              <p>
                <StatValue raw={stat.value} />
              </p>
              <p className="mt-2 text-base font-semibold text-stone-900">
                {stat.label}
              </p>
              <p className="mt-1.5 text-sm text-stone-600">
                {stat.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

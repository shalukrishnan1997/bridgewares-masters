import ExportGlobe from '@/components/react/ExportGlobe';
import { DotPattern } from '@/components/ui/dot-pattern';

export default function SubcategoryIntro({
  title,
  description,
  quoteHref,
}: {
  title: string;
  description: string;
  /** Prefilled request-quote URL, e.g. /request-quote?product=... */
  quoteHref?: string;
}) {
  return (
    <div className="relative mb-10 overflow-hidden rounded-3xl border border-stone-200/90 bg-gradient-to-br from-stone-50 via-white to-teal-50/25 px-6 py-8 sm:px-8">
      <DotPattern
        className="text-teal-800/12 [mask-image:radial-gradient(ellipse_at_center,black,transparent_80%)]"
        width={18}
        height={18}
        cr={1}
      />
      <div className="relative z-[1] flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
        <div className="max-w-3xl">
          <h1 className="font-display text-4xl font-normal tracking-tight text-stone-900 md:text-5xl">
            {title}
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-stone-600">
            {description}
          </p>
          {quoteHref ? (
            <div className="mt-6">
              <a
                href={quoteHref}
                className="inline-flex rounded-full bg-teal-900 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800"
              >
                Request a quote for this range
              </a>
            </div>
          ) : null}
        </div>
        <div className="flex shrink-0 justify-center md:pt-2">
          <ExportGlobe size="compact" />
        </div>
      </div>
    </div>
  );
}

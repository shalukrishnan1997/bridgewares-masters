import { BorderBeam } from '@/components/ui/border-beam';
import ExportGlobe from '@/components/react/ExportGlobe';
import { DotPattern } from '@/components/ui/dot-pattern';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { cn } from '@/lib/utils';

export type CategoryCard = {
  href: string;
  title: string;
  shortDescription: string;
  cover: string | null;
};

export default function CategoryCardGrid({
  eyebrow = 'Commodities',
  title,
  description,
  categories,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  categories: CategoryCard[];
}) {
  const reduce = usePrefersReducedMotion();

  return (
    <>
      <div className="relative overflow-hidden rounded-3xl border border-stone-200/90 bg-gradient-to-br from-stone-50 via-white to-teal-50/30 px-6 py-10 sm:px-10 sm:py-12">
        <DotPattern
          className="text-teal-800/15 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]"
          width={20}
          height={20}
          cr={1.25}
        />
        <div className="relative z-[1] flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-800">
              {eyebrow}
            </p>
            <h1 className="mt-3 font-display text-4xl font-normal tracking-tight text-stone-900 md:text-5xl">
              {title}
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-stone-600">
              {description}
            </p>
          </div>
          <div className="flex shrink-0 justify-center lg:justify-end">
            <ExportGlobe size="compact" />
          </div>
        </div>
      </div>

      <div className="mt-14 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {categories.map((cat) => (
          <a
            key={cat.href}
            href={cat.href}
            className={cn(
              'group relative flex flex-col overflow-hidden rounded-2xl border border-stone-200/90 bg-white shadow-sm transition hover:border-teal-800/30 hover:shadow-md'
            )}
          >
            {!reduce && (
              <BorderBeam
                size={80}
                duration={12}
                borderWidth={1.5}
                colorFrom="#0d9488"
                colorTo="#0f766e"
                className="rounded-2xl"
              />
            )}
            {cat.cover ? (
              <div className="relative z-[1] aspect-square overflow-hidden bg-stone-100">
                <img
                  src={cat.cover}
                  alt={`${cat.title} — export catalogue category`}
                  width={960}
                  height={600}
                  className="h-full w-full object-contain transition duration-500 group-hover:scale-[1.03]"
                  loading="lazy"
                  decoding="async"
                />
              </div>
            ) : null}
            <div className="relative z-[1] flex flex-1 flex-col p-8">
              <h2 className="font-display text-2xl text-stone-900 group-hover:text-teal-900">
                {cat.title}
              </h2>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-stone-600">
                {cat.shortDescription}
              </p>
              <span className="mt-6 text-sm font-semibold text-teal-800">
                Explore category →
              </span>
            </div>
          </a>
        ))}
      </div>
    </>
  );
}

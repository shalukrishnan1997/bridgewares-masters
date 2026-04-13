import { BorderBeam } from '@/components/ui/border-beam';
import ExportGlobe from '@/components/react/ExportGlobe';
import { DotPattern } from '@/components/ui/dot-pattern';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { cn } from '@/lib/utils';

export type SubcategoryCard = {
  href: string;
  title: string;
  shortDescription: string;
  productCount: number;
  cover: string | null;
};

export default function SubcategoryCardGrid({
  title,
  longDescription,
  items,
}: {
  title: string;
  longDescription: string;
  items: SubcategoryCard[];
}) {
  const reduce = usePrefersReducedMotion();

  return (
    <>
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
              {longDescription}
            </p>
          </div>
          <div className="flex shrink-0 justify-center md:pt-2">
            <ExportGlobe size="compact" />
          </div>
        </div>
      </div>

      <h2 className="text-sm font-semibold uppercase tracking-wider text-stone-500">
        Subcategories
      </h2>
      <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((sub) => (
          <li key={sub.href}>
            <a
              href={sub.href}
              className={cn(
                'group relative block overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition hover:border-teal-800/25 hover:shadow-md'
              )}
            >
              {!reduce && (
                <BorderBeam
                  size={70}
                  duration={11}
                  borderWidth={1.5}
                  colorFrom="#0d9488"
                  colorTo="#134e4a"
                  className="rounded-2xl"
                />
              )}
              {sub.cover ? (
                <div className="relative z-[1] aspect-square overflow-hidden bg-stone-100">
                  <img
                    src={sub.cover}
                    alt={`${sub.title} — products in this export subcategory`}
                    width={960}
                    height={960}
                    className="h-full w-full object-contain object-center transition duration-500 group-hover:scale-[1.03]"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
              ) : null}
              <div className="relative z-[1] p-6">
                <span className="font-display text-xl text-stone-900 group-hover:text-teal-900">
                  {sub.title}
                </span>
                <p className="mt-2 line-clamp-2 text-sm text-stone-600">
                  {sub.shortDescription}
                </p>
                <span className="mt-4 inline-block text-sm font-medium text-teal-800">
                  {sub.productCount} products →
                </span>
              </div>
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}

import { BorderBeam } from '@/components/ui/border-beam';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { cn } from '@/lib/utils';

type Item = {
  href: string;
  title: string;
  shortDescription: string;
  cover: string | null;
};

export default function HomeCatalogueGrid({
  productCount,
  categories,
}: {
  productCount: number;
  categories: Item[];
}) {
  const reduce = usePrefersReducedMotion();

  return (
    <section className="bg-white py-24" id="products">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <p className="text-center text-xs font-semibold uppercase tracking-[0.2em] text-teal-800">
          Catalogue
        </p>
        <h2 className="mt-3 text-center font-display text-4xl font-normal text-stone-900 md:text-5xl">
          Indian commodities for export
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-center text-lg text-stone-600">
          Eleven major categories, {productCount} product pages — each outlines
          how we support bulk and specification-led supply.
        </p>
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {categories.map((cat) => (
            <a
              key={cat.href}
              href={cat.href}
              className={cn(
                'group relative overflow-hidden rounded-2xl border border-stone-200 bg-stone-50/50 transition hover:border-teal-800/30 hover:bg-white hover:shadow-md'
              )}
            >
              {!reduce && (
                <BorderBeam
                  size={64}
                  duration={14}
                  borderWidth={1.5}
                  colorFrom="#0d9488"
                  colorTo="#115e59"
                  className="rounded-2xl"
                />
              )}
              {cat.cover ? (
                <div className="relative z-[1] aspect-square overflow-hidden bg-stone-100">
                  <img
                    src={cat.cover}
                    alt={`${cat.title} — Indian agro commodity range for B2B export`}
                    width={960}
                    height={600}
                    className="h-full w-full object-contain transition duration-500 group-hover:scale-[1.03]"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
              ) : null}
              <div className="relative z-[1] p-6">
                <h3 className="font-display text-xl text-stone-900 group-hover:text-teal-900">
                  {cat.title}
                </h3>
                <p className="mt-2 line-clamp-2 text-sm text-stone-600">
                  {cat.shortDescription}
                </p>
                <span className="mt-4 inline-block text-sm font-semibold text-teal-800">
                  Explore →
                </span>
              </div>
            </a>
          ))}
        </div>
        <div className="mt-12 text-center">
          <a
            href="/products"
            className="inline-flex rounded-full border-2 border-teal-900 px-8 py-3 text-sm font-semibold text-teal-900 transition-colors hover:bg-teal-900 hover:text-white"
          >
            Full catalogue index
          </a>
        </div>
      </div>
    </section>
  );
}

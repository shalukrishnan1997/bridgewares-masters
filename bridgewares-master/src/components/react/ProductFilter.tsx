import { useMemo, useState } from 'react';

function ProductMediaPlaceholder({ label }: { label: string }) {
  return (
    <div
      className="flex h-full min-h-[8rem] w-full items-center justify-center bg-gradient-to-br from-stone-200/90 to-stone-300/70 text-stone-500"
      role="img"
      aria-label={label}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width={64}
        height={64}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.25}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="opacity-55"
        aria-hidden
      >
        <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
        <circle cx="9" cy="9" r="2" />
        <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
      </svg>
    </div>
  );
}

export type FilterProduct = {
  href: string;
  title: string;
  description: string;
  image?: string;
};

type Props = {
  products: FilterProduct[];
  placeholder?: string;
};

export default function ProductFilter({
  products,
  placeholder = 'Search products…',
}: Props) {
  const [q, setQ] = useState('');

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return products;
    return products.filter(
      (p) =>
        p.title.toLowerCase().includes(s) ||
        p.description.toLowerCase().includes(s)
    );
  }, [products, q]);

  return (
    <div className="mb-10">
      <label htmlFor="product-filter" className="sr-only">
        Filter products
      </label>
      <input
        id="product-filter"
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={placeholder}
        className="w-full max-w-md rounded-xl border border-stone-200/90 bg-white px-4 py-3 text-sm text-stone-900 shadow-sm outline-none transition-shadow placeholder:text-stone-400 focus:border-teal-800 focus:shadow-[0_0_0_3px_rgba(15,118,110,0.12)]"
      />
      <p className="mt-2 text-sm text-stone-500">
        Showing {filtered.length} of {products.length}
      </p>
      {filtered.length === 0 && (
        <p className="mt-6 text-sm text-stone-600">
          No products match your search. Try a different keyword.
        </p>
      )}
      <ul
        className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 [grid-template-columns:repeat(auto-fill,minmax(280px,1fr))]"
        data-reveal-stagger=""
      >
        {filtered.map((p) => (
          <li key={p.href} className="min-w-0">
            <a
              href={p.href}
              className="group flex h-full flex-col overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-sm ring-1 ring-stone-900/[0.04] transition-all duration-300 hover:border-teal-800/35 hover:shadow-lg hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2"
            >
              <div className="relative aspect-square shrink-0 overflow-hidden bg-stone-100">
                {p.image ? (
                  <img
                    src={p.image}
                    alt={p.title}
                    width={960}
                    height={600}
                    className="h-full w-full object-contain transition duration-500 group-hover:scale-[1.03]"
                    loading="lazy"
                    decoding="async"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 320px"
                  />
                ) : (
                  <ProductMediaPlaceholder
                    label={`${p.title} — image coming soon`}
                  />
                )}
              </div>
              <div className="flex flex-1 flex-col border-t border-stone-100/90 bg-white p-6">
                <span className="font-display text-lg font-normal leading-snug text-stone-900 transition-colors group-hover:text-teal-900">
                  {p.title}
                </span>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-stone-600 line-clamp-3">
                  {p.description}
                </p>
                <span className="mt-4 inline-flex items-center text-sm font-semibold text-teal-800">
                  View details
                  <svg
                    className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-0.5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </span>
              </div>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

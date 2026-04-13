import { useCallback, useEffect, useId, useRef, useState } from 'react';

import HeaderProductSearch from '@/components/react/HeaderProductSearch';
import { BorderBeam } from '@/components/ui/border-beam';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import type { ProductSearchIndexItem } from '@/types/catalog';

export type NavTreeItem = {
  slug: string;
  title: string;
  subcategories: { slug: string; title: string }[];
};

type Props = {
  navTree: NavTreeItem[];
  searchIndex: ProductSearchIndexItem[];
};

const metalNavItem: NavTreeItem = {
  slug: 'metal',
  title: 'Metal Scrap',
  subcategories: [
    { slug: 'hms1', title: 'HMS 1' },
    { slug: 'hms2', title: 'HMS 2' },
    { slug: 'mix', title: 'HMS 1 & 2 Mix' },
    { slug: 'shredded', title: 'Shredded Scrap' },
  ],
};

export default function SiteHeader({ navTree, searchIndex }: Props) {
  const reduceMotion = usePrefersReducedMotion();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [expandedCat, setExpandedCat] = useState<string | null>(null);
  const [desktopOpen, setDesktopOpen] = useState<string | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const navId = useId();

  const clearClose = useCallback(() => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  }, []);

  const scheduleClose = useCallback(() => {
    clearClose();
    closeTimer.current = setTimeout(() => setDesktopOpen(null), 160);
  }, [clearClose]);

  useEffect(() => {
    return () => clearClose();
  }, [clearClose]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const navTreeWithoutMetal = navTree.filter((cat) => cat.slug !== 'metal');
  const spicesIndex = navTreeWithoutMetal.findIndex((cat) => cat.slug === 'spices');
  const productNavTree = [...navTreeWithoutMetal];
  if (spicesIndex >= 0) {
    productNavTree.splice(spicesIndex + 1, 0, metalNavItem);
  } else {
    productNavTree.push(metalNavItem);
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-stone-200/80 bg-white/90 backdrop-blur-md">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 lg:h-[4.25rem] items-center justify-between">
          <a
            href="/"
            className="flex items-center gap-2 text-stone-900"
            onMouseEnter={() => setDesktopOpen(null)}
          >
            <span className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-lg bg-teal-900 text-sm font-bold text-white">
              {!reduceMotion && (
                <BorderBeam
                  size={40}
                  duration={8}
                  borderWidth={1}
                  colorFrom="#5eead4"
                  colorTo="#0f766e"
                  className="rounded-lg"
                />
              )}
              <span className="relative z-[1]">B</span>
            </span>
            <span className="font-display text-xl font-normal tracking-tight">
              Bridgewares
            </span>
          </a>

          <nav
            className="hidden md:flex items-center gap-1 lg:gap-2"
            aria-label="Primary"
            onMouseLeave={scheduleClose}
          >
            <a
              href="/"
              className="rounded-lg px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100 hover:text-teal-900"
            >
              Home
            </a>
            <div className="relative" onMouseEnter={() => clearClose()}>
              <a
                href="/products"
                className="rounded-lg px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100 hover:text-teal-900"
                aria-expanded={desktopOpen === 'products'}
                aria-haspopup="true"
                onMouseEnter={() => {
                  clearClose();
                  setDesktopOpen('products');
                }}
                onFocus={() => {
                  clearClose();
                  setDesktopOpen('products');
                }}
              >
                Products
              </a>
              {desktopOpen === 'products' && (
                <div
                  className="absolute left-1/2 top-full z-50 mt-0 w-[min(90vw,56rem)] -translate-x-1/2 pt-2"
                  onMouseEnter={clearClose}
                >
                  <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xl shadow-stone-900/10">
                    <div className="grid grid-cols-2 gap-x-8 gap-y-6 lg:grid-cols-3">
                      {productNavTree.map((cat) => (
                        <div key={cat.slug}>
                          <a
                            href={`/products/${cat.slug}`}
                            className="font-display text-base text-stone-900 hover:text-teal-900"
                          >
                            {cat.title}
                          </a>
                          <ul className="mt-2 space-y-1 border-t border-stone-100 pt-2">
                            {cat.subcategories.slice(0, 8).map((sub) => (
                              <li key={sub.slug}>
                                <a
                                  href={`/products/${cat.slug}/${sub.slug}`}
                                  className="text-sm text-stone-600 hover:text-teal-800"
                                >
                                  {sub.title}
                                </a>
                              </li>
                            ))}
                            {cat.subcategories.length > 8 && (
                              <li>
                                <a
                                  href={`/products/${cat.slug}`}
                                  className="text-xs font-medium text-teal-800"
                                >
                                  All in {cat.title} →
                                </a>
                              </li>
                            )}
                          </ul>
                        </div>
                      ))}
                    </div>
                    <div className="mt-6 flex justify-end border-t border-stone-100 pt-4">
                      <a
                        href="/products"
                        className="text-sm font-semibold text-teal-900 hover:underline"
                      >
                        View full catalogue →
                      </a>
                    </div>
                  </div>
                </div>
              )}
            </div>
            <a
              href="/#services"
              className="rounded-lg px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100 hover:text-teal-900"
              onMouseEnter={() => setDesktopOpen(null)}
            >
              Services
            </a>
            <a
              href="/about"
              className="rounded-lg px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100 hover:text-teal-900"
              onMouseEnter={() => setDesktopOpen(null)}
            >
              About
            </a>
            <a
              href="/certifications"
              className="rounded-lg px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100 hover:text-teal-900"
              onMouseEnter={() => setDesktopOpen(null)}
            >
              Certifications
            </a>
            <a
              href="/markets"
              className="rounded-lg px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100 hover:text-teal-900"
              onMouseEnter={() => setDesktopOpen(null)}
            >
              Markets
            </a>
            <a
              href="/export-logistics"
              className="rounded-lg px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100 hover:text-teal-900"
              onMouseEnter={() => setDesktopOpen(null)}
            >
              Logistics
            </a>
            <a
              href="/metal-scrap-trading"
              className="rounded-lg px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100 hover:text-teal-900"
              onMouseEnter={() => setDesktopOpen(null)}
            >
              Metal Trading
            </a>
            <a
              href="/request-quote"
              className="rounded-lg px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100 hover:text-teal-900"
              onMouseEnter={() => setDesktopOpen(null)}
            >
              Contact
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <HeaderProductSearch
              items={searchIndex}
              onSearchOpen={() => setDesktopOpen(null)}
            />
            <div className="hidden md:flex items-center">
              <a
                href="/request-quote"
                className="rounded-full bg-teal-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800"
              >
                Request a quote
              </a>
            </div>
            <button
              type="button"
              className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg border border-stone-200 text-stone-800"
              aria-expanded={mobileOpen}
              aria-controls={navId}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              onClick={() => setMobileOpen((o) => !o)}
            >
              {mobileOpen ? '✕' : '☰'}
            </button>
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div
          id={navId}
          className="md:hidden fixed inset-0 top-16 z-40 overflow-y-auto bg-white px-4 pb-10 pt-4"
        >
          <div className="flex flex-col gap-1">
            <a
              href="/"
              className="rounded-lg px-3 py-3 text-base font-medium text-stone-800 hover:bg-stone-50"
              onClick={() => setMobileOpen(false)}
            >
              Home
            </a>
            <a
              href="/products"
              className="rounded-lg px-3 py-3 text-base font-medium text-stone-800 hover:bg-stone-50"
              onClick={() => setMobileOpen(false)}
            >
              All products
            </a>
            {productNavTree.map((cat) => (
              <div key={cat.slug} className="border-t border-stone-100 pt-2">
                <button
                  type="button"
                  className="flex w-full items-center justify-between rounded-lg px-3 py-3 text-left text-base font-semibold text-stone-900"
                  onClick={() =>
                    setExpandedCat((c) => (c === cat.slug ? null : cat.slug))
                  }
                  aria-expanded={expandedCat === cat.slug}
                >
                  {cat.title}
                  <span className="text-stone-400">
                    {expandedCat === cat.slug ? '−' : '+'}
                  </span>
                </button>
                {expandedCat === cat.slug && (
                  <ul className="ml-2 space-y-1 pb-2">
                    <li>
                      <a
                        href={`/products/${cat.slug}`}
                        className="block rounded-lg px-3 py-2 text-sm text-teal-900"
                        onClick={() => setMobileOpen(false)}
                      >
                        Overview →
                      </a>
                    </li>
                    {cat.subcategories.map((sub) => (
                      <li key={sub.slug}>
                        <a
                          href={`/products/${cat.slug}/${sub.slug}`}
                          className="block rounded-lg px-3 py-2 text-sm text-stone-600 hover:bg-stone-50"
                          onClick={() => setMobileOpen(false)}
                        >
                          {sub.title}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
            <a
              href="/#services"
              className="rounded-lg px-3 py-3 text-base font-medium text-stone-800 hover:bg-stone-50"
              onClick={() => setMobileOpen(false)}
            >
              Services
            </a>
            <a
              href="/about"
              className="rounded-lg px-3 py-3 text-base font-medium text-stone-800 hover:bg-stone-50"
              onClick={() => setMobileOpen(false)}
            >
              About
            </a>
            <a
              href="/certifications"
              className="rounded-lg px-3 py-3 text-base font-medium text-stone-800 hover:bg-stone-50"
              onClick={() => setMobileOpen(false)}
            >
              Certifications
            </a>
            <a
              href="/export-logistics"
              className="rounded-lg px-3 py-3 text-base font-medium text-stone-800 hover:bg-stone-50"
              onClick={() => setMobileOpen(false)}
            >
              Export & logistics
            </a>
            <a
              href="/markets"
              className="rounded-lg px-3 py-3 text-base font-medium text-stone-800 hover:bg-stone-50"
              onClick={() => setMobileOpen(false)}
            >
              Markets
            </a>
            <a
              href="/metal-scrap-trading"
              className="rounded-lg px-3 py-3 text-base font-medium text-stone-800 hover:bg-stone-50"
              onClick={() => setMobileOpen(false)}
            >
              Metal & scrap trading
            </a>
            <a
              href="/request-quote"
              className="mt-2 rounded-full bg-teal-900 px-4 py-3 text-center text-base font-semibold text-white"
              onClick={() => setMobileOpen(false)}
            >
              Request a quote
            </a>
          </div>
        </div>
      )}
    </header>
  );
}

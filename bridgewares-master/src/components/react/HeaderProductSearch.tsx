import { Search } from 'lucide-react';
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';

import { cn } from '@/lib/utils';
import type { ProductSearchIndexItem } from '@/types/catalog';

const MAX_PANEL_HEIGHT = 'min(50vh,22rem)';

type Props = {
  items: ProductSearchIndexItem[];
  /** Close parent UI (e.g. products mega-menu) when search opens */
  onSearchOpen?: () => void;
};

function itemMatches(query: string, item: ProductSearchIndexItem): boolean {
  return (
    item.title.toLowerCase().includes(query) ||
    item.description.toLowerCase().includes(query) ||
    item.categoryTitle.toLowerCase().includes(query) ||
    item.subcategoryTitle.toLowerCase().includes(query)
  );
}

export default function HeaderProductSearch({ items, onSearchOpen }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [q, setQ] = useState('');
  const [highlighted, setHighlighted] = useState(-1);
  const [modalOpen, setModalOpen] = useState(false);
  const baseId = useId();
  const listId = `${baseId}-list`;
  const inputId = `${baseId}-input`;

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return [];
    return items.filter((p) => itemMatches(s, p));
  }, [items, q]);

  const open = useCallback(() => {
    onSearchOpen?.();
    dialogRef.current?.showModal();
    setModalOpen(true);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => inputRef.current?.focus());
    });
  }, [onSearchOpen]);

  const close = useCallback(() => {
    dialogRef.current?.close();
  }, []);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    const onDialogClose = () => {
      setQ('');
      setHighlighted(-1);
      setModalOpen(false);
      triggerRef.current?.focus();
    };
    dlg.addEventListener('close', onDialogClose);
    return () => dlg.removeEventListener('close', onDialogClose);
  }, []);

  useEffect(() => {
    const onPageLoad = () => dialogRef.current?.close();
    document.addEventListener('astro:page-load', onPageLoad);
    return () => document.removeEventListener('astro:page-load', onPageLoad);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (!t) return;
      const tag = t.tagName;
      if (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        t.isContentEditable
      ) {
        return;
      }
      e.preventDefault();
      open();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  useEffect(() => {
    setHighlighted(-1);
  }, [q]);

  /** Programmatic click so ClientRouter handles navigation (avoids `astro:transitions/client` in this island). */
  const go = useCallback(
    (href: string) => {
      close();
      const a = document.createElement('a');
      a.href = href;
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      a.remove();
    },
    [close]
  );

  const onInputKeyDown = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (filtered.length === 0) return;
      setHighlighted((i) => (i < filtered.length - 1 ? i + 1 : 0));
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (filtered.length === 0) return;
      setHighlighted((i) => (i <= 0 ? filtered.length - 1 : i - 1));
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      if (filtered.length === 0) return;
      const idx = highlighted >= 0 ? highlighted : 0;
      go(filtered[idx]!.href);
    }
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-stone-200 text-stone-700 transition hover:bg-stone-100 hover:text-teal-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2 md:h-9 md:w-9"
        aria-expanded={modalOpen}
        aria-haspopup="dialog"
        aria-controls={baseId}
        onClick={() => open()}
      >
        <span className="sr-only">Search products</span>
        <Search className="h-[1.125rem] w-[1.125rem]" aria-hidden />
      </button>

      <dialog
        ref={dialogRef}
        id={baseId}
        className={cn(
          'w-[min(100vw-2rem,28rem)] max-w-[calc(100vw-2rem)] rounded-2xl border border-stone-200 bg-white p-0 shadow-xl shadow-stone-900/15',
          '[&::backdrop]:bg-stone-900/25',
          'fixed top-16 left-1/2 z-[60] -translate-x-1/2 lg:top-[4.25rem]'
        )}
        onClick={(e) => {
          if (e.target === dialogRef.current) close();
        }}
      >
        <div className="flex max-h-[min(90vh,32rem)] flex-col overflow-hidden">
          <div className="border-b border-stone-100 p-4">
            <label htmlFor={inputId} className="sr-only">
              Search products
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400"
                aria-hidden
              />
              <input
                ref={inputRef}
                id={inputId}
                type="search"
                role="combobox"
                aria-expanded={filtered.length > 0}
                aria-controls={listId}
                aria-autocomplete="list"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={onInputKeyDown}
                placeholder="Search products…"
                autoComplete="off"
                className="w-full rounded-xl border border-stone-200 bg-stone-50/80 py-2.5 pl-10 pr-3 text-sm text-stone-900 outline-none placeholder:text-stone-400 focus:border-teal-800 focus:bg-white focus:ring-2 focus:ring-teal-800/15"
              />
            </div>
            <p className="mt-2 text-xs text-stone-500">
              <span className="hidden sm:inline">Press </span>
              <kbd className="rounded border border-stone-200 bg-stone-100 px-1 py-0.5 font-mono text-[0.65rem] text-stone-600">
                /
              </kbd>
              <span className="hidden sm:inline"> anywhere to open</span>
            </p>
          </div>

          <div
            className="min-h-0 flex-1 overflow-y-auto p-2"
            style={{ maxHeight: MAX_PANEL_HEIGHT }}
          >
            {q.trim() === '' ? (
              <p className="px-3 py-6 text-center text-sm text-stone-500">
                Start typing to find a product in the catalogue.
              </p>
            ) : filtered.length === 0 ? (
              <p className="px-3 py-6 text-center text-sm text-stone-600">
                No products match &ldquo;{q.trim()}&rdquo;. Try another keyword.
              </p>
            ) : (
              <ul id={listId} role="listbox" aria-label="Product results">
                {filtered.map((p, i) => (
                  <li key={p.href} role="presentation">
                    <a
                      role="option"
                      tabIndex={-1}
                      aria-selected={highlighted === i}
                      href={p.href}
                      className={cn(
                        'block rounded-xl px-3 py-2.5 text-left transition',
                        highlighted === i
                          ? 'bg-teal-900/10 ring-1 ring-teal-800/25'
                          : 'hover:bg-stone-50'
                      )}
                      onMouseEnter={() => setHighlighted(i)}
                      onFocus={() => setHighlighted(i)}
                      onClick={() => close()}
                    >
                      <span className="font-display text-sm font-normal text-stone-900">
                        {p.title}
                      </span>
                      <span className="mt-0.5 block text-xs text-stone-500">
                        {p.categoryTitle} · {p.subcategoryTitle}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="border-t border-stone-100 px-4 py-2 text-center text-xs text-stone-400">
            <kbd className="font-mono">Esc</kbd> to close
          </div>
        </div>
      </dialog>
    </>
  );
}

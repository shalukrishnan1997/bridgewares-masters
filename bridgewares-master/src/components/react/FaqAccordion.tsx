import { useId, useState } from 'react';

export type FaqItem = {
  question: string;
  answer: string;
  /** Optional inline links shown after the answer (trusted site navigation only). */
  links?: { href: string; label: string }[];
};

type Props = { items: FaqItem[] };

export default function FaqAccordion({ items }: Props) {
  const baseId = useId();
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div className="mx-auto max-w-3xl divide-y divide-stone-200 rounded-2xl border border-stone-200 bg-white px-2 shadow-sm">
      {items.map((item, i) => {
        const id = `${baseId}-${i}`;
        const isOpen = open === i;
        return (
          <div key={id} className="px-4 py-1">
            <h3 className="text-base font-semibold text-stone-900">
              <button
                type="button"
                className="flex w-full items-center justify-between gap-4 py-4 text-left"
                aria-expanded={isOpen}
                aria-controls={`${id}-panel`}
                id={`${id}-btn`}
                onClick={() => setOpen(isOpen ? null : i)}
              >
                <span>{item.question}</span>
                <span className="shrink-0 text-stone-400" aria-hidden="true">
                  {isOpen ? '−' : '+'}
                </span>
              </button>
            </h3>
            <div
              id={`${id}-panel`}
              role="region"
              aria-labelledby={`${id}-btn`}
              hidden={!isOpen}
              className={
                isOpen
                  ? 'pb-4 text-sm leading-relaxed text-stone-600'
                  : 'hidden'
              }
            >
              <p>{item.answer}</p>
              {item.links && item.links.length > 0 ? (
                <p className="mt-3 text-sm">
                  <span className="text-stone-500">Related: </span>
                  {item.links.map((link, li) => (
                    <span key={link.href}>
                      {li > 0 ? ' · ' : null}
                      <a
                        href={link.href}
                        className="font-medium text-teal-800 underline underline-offset-2 hover:text-teal-900"
                      >
                        {link.label}
                      </a>
                    </span>
                  ))}
                </p>
              ) : null}
            </div>
          </div>
        );
      })}
    </div>
  );
}

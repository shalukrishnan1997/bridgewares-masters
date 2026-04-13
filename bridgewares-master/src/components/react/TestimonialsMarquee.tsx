import { Marquee } from '@/components/ui/marquee';
import { cn } from '@/lib/utils';

type Item = {
  quote: string;
  author: string;
  role: string;
  company?: string;
};

export default function TestimonialsMarquee({
  testimonials,
  highlightImage,
  highlightImageAlt = '',
  className,
}: {
  testimonials: Item[];
  highlightImage?: string;
  highlightImageAlt?: string;
  className?: string;
}) {
  if (testimonials.length === 0) return null;

  return (
    <section
      className={cn('border-y border-stone-200 bg-white py-24', className)}
      aria-label="Client testimonials"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <p className="text-center text-xs font-semibold uppercase tracking-[0.2em] text-teal-800 lg:text-left">
          Client perspective
        </p>

        <div
          className={cn(
            'mx-auto mt-10 gap-10 lg:mx-0',
            highlightImage
              ? 'max-w-6xl lg:grid lg:grid-cols-2 lg:items-stretch'
              : ''
          )}
        >
          {highlightImage ? (
            <div className="relative mb-10 overflow-hidden rounded-2xl border border-stone-200 bg-stone-100 shadow-sm lg:mb-0 lg:order-2">
              <img
                src={highlightImage}
                alt={highlightImageAlt}
                width={960}
                height={600}
                className="aspect-square w-full object-contain"
                loading="lazy"
                decoding="async"
              />
            </div>
          ) : null}

          <div
            className={cn(
              'relative overflow-hidden rounded-2xl border border-stone-200 bg-stone-50/80 py-8 pl-4 pr-2 md:pl-8',
              highlightImage && 'lg:order-1'
            )}
          >
            <Marquee
              vertical
              pauseOnHover
              className="max-h-[420px] [--duration:48s] [--gap:2rem]"
            >
              {testimonials.map((t) => (
                <figure
                  key={`${t.author}-${t.quote.slice(0, 24)}`}
                  className="w-[min(100%,520px)] shrink-0 px-4"
                >
                  <svg
                    className="mb-6 h-9 w-9 text-teal-900/20"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden
                  >
                    <path d="M11.192 15.757c0-.88-.23-1.618-.69-2.217-.326-.412-.768-.683-1.327-.812-.55-.128-1.07-.137-1.54-.028-.16-.95.1-1.956.645-2.94.905-1.64 2.818-2.943 4.62-3.069v-2c-4.842.304-9.125 4.946-9.125 10.64 0 3.842 2.708 5.943 5.76 5.943 3.294 0 5.657-2.808 5.657-5.517zm9.608 0c0-.88-.23-1.618-.69-2.217-.326-.412-.768-.683-1.327-.812-.55-.128-1.07-.137-1.54-.028-.16-.95.1-1.956.645-2.94.905-1.64 2.818-2.943 4.62-3.069v-2c-4.842.304-9.125 4.946-9.125 10.64 0 3.842 2.708 5.943 5.76 5.943 3.294 0 5.657-2.808 5.657-5.517z" />
                  </svg>
                  <blockquote>
                    <p className="text-lg leading-relaxed text-stone-700 md:text-xl">
                      “{t.quote}”
                    </p>
                  </blockquote>
                  <figcaption className="mt-6">
                    <cite className="not-italic">
                      <span className="font-semibold text-stone-900">
                        {t.author}
                      </span>
                      <span className="mt-1 block text-sm text-stone-600">
                        {t.role}
                        {t.company ? ` · ${t.company}` : ''}
                      </span>
                    </cite>
                  </figcaption>
                </figure>
              ))}
            </Marquee>
          </div>
        </div>
      </div>
    </section>
  );
}

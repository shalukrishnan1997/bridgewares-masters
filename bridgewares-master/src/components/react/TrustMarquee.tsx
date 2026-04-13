import { Marquee } from '@/components/ui/marquee';
import { cn } from '@/lib/utils';

export default function TrustMarquee({
  items,
  className,
}: {
  items: string[];
  className?: string;
}) {
  return (
    <div
      className={cn(
        'border-y border-stone-200 bg-stone-50/80 py-3 [--duration:55s]',
        className
      )}
    >
      <Marquee pauseOnHover className="[--gap:3rem]">
        {items.map((label) => (
          <span
            key={label}
            className="mx-4 inline-flex items-center gap-2 text-sm font-medium text-stone-700"
          >
            <span
              className="h-1.5 w-1.5 shrink-0 rounded-full bg-teal-600"
              aria-hidden
            />
            {label}
          </span>
        ))}
      </Marquee>
    </div>
  );
}

import { Marquee } from '@/components/ui/marquee';

const DEFAULT_ITEMS = [
  'Rice',
  'Spices',
  'Pulses',
  'Oil seeds',
  'Coffee',
  'Cereals',
  'Dry fruits',
  'Dehydrated ingredients',
  'Food chemicals',
  'Metals',
  'Animal feed',
  'Crude drugs',
  'Private label',
];

export default function FooterMarquee({
  items = DEFAULT_ITEMS,
}: {
  items?: string[];
}) {
  return (
    <div className="border-b border-white/10 bg-teal-900/30 py-2 [--duration:70s]">
      <Marquee pauseOnHover className="[--gap:2.5rem]">
        {items.map((label) => (
          <span
            key={label}
            className="text-xs font-medium uppercase tracking-wider text-teal-100/80"
          >
            {label}
          </span>
        ))}
      </Marquee>
    </div>
  );
}

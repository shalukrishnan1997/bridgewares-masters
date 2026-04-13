import { DotPattern } from '@/components/ui/dot-pattern';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

export default function ContactCtaDots() {
  const reduce = usePrefersReducedMotion();

  return (
    <DotPattern
      width={22}
      height={22}
      cr={1}
      glow={!reduce}
      className="pointer-events-none absolute inset-0 h-full w-full text-teal-200/25 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]"
    />
  );
}

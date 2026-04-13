import { BorderBeam } from '@/components/ui/border-beam';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

export default function OperationsImageFrame({
  src,
  alt,
}: {
  src: string;
  alt: string;
}) {
  const reduce = usePrefersReducedMotion();

  return (
    <div className="relative mx-auto w-full max-w-2xl overflow-hidden rounded-2xl border border-teal-600/25 bg-teal-950/30 shadow-[0_20px_50px_-20px_rgba(15,118,110,0.35)]">
      {!reduce && (
        <BorderBeam
          size={96}
          duration={16}
          borderWidth={1.5}
          colorFrom="#5eead4"
          colorTo="#0f766e"
          className="rounded-2xl"
        />
      )}
      <img
        src={src}
        alt={alt}
        width={960}
        height={540}
        className="relative z-[1] aspect-video w-full object-contain"
        loading="lazy"
        decoding="async"
      />
    </div>
  );
}

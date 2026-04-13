import { BorderBeam } from '@/components/ui/border-beam';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

type Service = {
  title: string;
  description: string;
  icon: string;
  features: string[];
};

export default function ServicesMotionGrid({
  title = 'How we support B2B buyers',
  subtitle = 'Export coordination, specification discipline, and documentation aligned to your market — from enquiry through shipment.',
  badge = 'Services',
  services,
}: {
  title?: string;
  subtitle?: string;
  badge?: string;
  services: Service[];
}) {
  const reduce = usePrefersReducedMotion();

  return (
    <section className="border-y border-stone-200 bg-white py-24" id="services">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-14">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-800">
            {badge}
          </p>
          <h2 className="mt-3 font-display text-3xl font-normal text-stone-900 md:text-4xl">
            {title}
          </h2>
          <p className="mt-3 max-w-3xl text-stone-600">{subtitle}</p>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          {services.map((service) => (
            <article
              key={service.title}
              className="relative overflow-hidden rounded-2xl border border-stone-200 bg-stone-50/40 p-8 transition hover:border-teal-800/20 hover:bg-white hover:shadow-md lg:p-10"
            >
              {!reduce && (
                <BorderBeam
                  size={100}
                  duration={10}
                  borderWidth={1.5}
                  colorFrom="#0d9488"
                  colorTo="#115e59"
                />
              )}
              <div className="relative z-[1] flex h-14 w-14 items-center justify-center rounded-xl bg-teal-900 text-white">
                <svg
                  className="h-7 w-7"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden
                >
                  <path d={service.icon} />
                </svg>
              </div>
              <h3 className="relative z-[1] mt-6 font-display text-2xl font-normal text-stone-900">
                {service.title}
              </h3>
              <p className="relative z-[1] mt-3 leading-relaxed text-stone-600">
                {service.description}
              </p>
              <ul className="relative z-[1] mt-6 space-y-3">
                {service.features.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-start gap-3 text-stone-700"
                  >
                    <svg
                      className="mt-0.5 h-5 w-5 shrink-0 text-teal-800"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                      aria-hidden
                    >
                      <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span className="text-sm leading-relaxed sm:text-base">
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

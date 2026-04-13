import ExportGlobe from '@/components/react/ExportGlobe';

export default function ProductExportAside({
  contactHref = '/request-quote',
}: {
  contactHref?: string;
}) {
  return (
    <aside className="flex flex-col items-center gap-5 rounded-2xl border border-stone-200 bg-gradient-to-b from-teal-50/80 to-white p-6 text-center shadow-sm md:items-stretch md:text-left">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-800">
        Export
      </p>
      <div className="flex justify-center md:justify-start">
        <ExportGlobe size="compact" />
      </div>
      <p className="text-sm leading-relaxed text-stone-600">
        Specification-led supply and export documentation — share your
        destination, grade, and volumes for a tailored quote.
      </p>
      <a
        href={contactHref}
        className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-teal-700 to-teal-900 px-6 py-3 text-center text-sm font-semibold text-white shadow-md transition hover:from-teal-600 hover:to-teal-800 hover:shadow-lg"
      >
        Request a quote
      </a>
    </aside>
  );
}

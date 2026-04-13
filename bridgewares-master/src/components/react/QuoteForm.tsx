import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { getTurnstileSiteKey } from '@/lib/turnstile-public';

const TURNSTILE_SITE_KEY = getTurnstileSiteKey();

const productFieldClass =
  'mt-1.5 w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-stone-900 outline-none ring-teal-800/0 transition focus:border-teal-700 focus:ring-2 focus:ring-teal-800/20';

const selectFieldClass = `${productFieldClass} appearance-none bg-[length:1rem_1rem] bg-[right_0.75rem_center] bg-no-repeat pr-10 [background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2378716c'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E")]`;

const LIMITS = {
  product: 300,
  volume: 200,
  destination: 200,
  certs: 300,
  timeline: 200,
  message: 8000,
} as const;

const VOLUME_PRESETS = [
  { value: '', label: 'Choose a band (optional)' },
  { value: 'sample', label: 'Sample / trial quantity' },
  { value: 'lt1fcl', label: '< 1 FCL per year' },
  { value: '1to5fcl', label: '1–5 FCL per year' },
  { value: '5plusfcl', label: '5+ FCL per year' },
  { value: 'ongoing_mt', label: 'Ongoing programme (metric tonnes per month)' },
  { value: 'other', label: 'Other — describe below' },
] as const;

const VOLUME_LABEL: Record<string, string> = {
  sample: 'Sample / trial quantity',
  lt1fcl: '< 1 FCL per year',
  '1to5fcl': '1–5 FCL per year',
  '5plusfcl': '5+ FCL per year',
  ongoing_mt: 'Ongoing programme (metric tonnes per month)',
  other: 'Other',
};

const TIMELINE_OPTIONS = [
  { value: '', label: 'Timeline (optional)' },
  { value: 'ASAP', label: 'ASAP' },
  { value: 'Within 1 month', label: 'Within 1 month' },
  { value: '1–3 months', label: '1–3 months' },
  { value: '3–6 months', label: '3–6 months' },
  { value: '6+ months / planning', label: '6+ months / planning' },
  { value: 'Not sure yet', label: 'Not sure yet' },
] as const;

const INCOTERM_OPTIONS = [
  { value: '', label: 'Incoterm (optional)' },
  { value: 'Not sure yet', label: 'Not sure yet' },
  { value: 'EXW', label: 'EXW' },
  { value: 'FOB', label: 'FOB' },
  { value: 'CFR', label: 'CFR' },
  { value: 'CIF', label: 'CIF' },
  { value: 'DAP', label: 'DAP' },
  { value: 'DDP', label: 'DDP' },
  { value: 'To discuss', label: 'To discuss' },
] as const;

const REGION_OPTIONS = [
  { value: '', label: 'Region (optional)' },
  { value: 'Europe', label: 'Europe' },
  { value: 'UK', label: 'UK' },
  { value: 'Middle East', label: 'Middle East' },
  { value: 'North America', label: 'North America' },
  { value: 'Asia-Pacific', label: 'Asia-Pacific' },
  { value: 'Africa', label: 'Africa' },
  { value: 'Other', label: 'Other' },
] as const;

const CERT_OPTIONS = [
  { id: 'halal', label: 'Halal' },
  { id: 'kosher', label: 'Kosher' },
  { id: 'organic', label: 'Organic' },
  { id: 'coa', label: 'COA / spec sheet' },
  { id: 'third_party', label: 'Third-party inspection (e.g. SGS)' },
  { id: 'none_yet', label: 'None yet / to be confirmed' },
] as const;

const OTHER_PRODUCT = '__other__' as const;

function sliceField(value: string, max: number): string {
  return value.trim().slice(0, max);
}

function mergeTimeline(incoterm: string, timeline: string): string {
  const i = incoterm.trim();
  const t = timeline.trim();
  const parts: string[] = [];
  if (i && i !== 'Not sure yet') parts.push(i);
  if (t && t !== 'Not sure yet') parts.push(t);
  if (parts.length > 0) return parts.join(' · ');
  if (i || t) return i || t;
  return '';
}

function buildVolume(preset: string, detail: string): string {
  const d = detail.trim();
  if (!preset) return sliceField(d, LIMITS.volume);
  if (preset === 'other') {
    return sliceField(d || 'Other', LIMITS.volume);
  }
  const label = VOLUME_LABEL[preset] ?? preset;
  if (!d) return sliceField(label, LIMITS.volume);
  return sliceField(`${label} — ${d}`, LIMITS.volume);
}

function buildDestination(region: string, detail: string): string {
  const r = region.trim();
  const d = detail.trim();
  if (r && d) return sliceField(`${r} — ${d}`, LIMITS.destination);
  if (r) return sliceField(r, LIMITS.destination);
  return sliceField(d, LIMITS.destination);
}

function buildCerts(
  selected: Record<string, boolean>,
  otherText: string
): string {
  const labels: string[] = CERT_OPTIONS.filter((c) => selected[c.id]).map(
    (c) => c.label
  );
  const o = otherText.trim();
  if (o) labels.push(o);
  return sliceField(labels.join(', '), LIMITS.certs);
}

export type QuoteProductOption = {
  value: string;
  group: string;
  label: string;
};

type TurnstileParams = {
  sitekey: string;
  callback?: (token: string) => void;
  'error-callback'?: () => void;
  'expired-callback'?: () => void;
  theme?: 'light' | 'dark' | 'auto';
  size?: 'normal' | 'compact';
};

type TurnstileApi = {
  render: (container: HTMLElement, params: TurnstileParams) => string;
  reset: (widgetId: string) => void;
  remove: (widgetId: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

function TurnstileBox({
  siteKey,
  onToken,
  resetSignal,
}: {
  siteKey: string;
  onToken: (token: string) => void;
  resetSignal: number;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    onToken('');
  }, [resetSignal, onToken]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let cancelled = false;
    let widgetId: string | null = null;
    let scriptEl: HTMLScriptElement | null = null;
    let onScriptLoad: (() => void) | null = null;

    const removeWidget = () => {
      if (widgetId && window.turnstile) {
        try {
          window.turnstile.remove(widgetId);
        } catch {
          /* ignore */
        }
      }
      widgetId = null;
    };

    const renderWidget = () => {
      if (cancelled || !el || !window.turnstile) return;
      removeWidget();
      widgetId = window.turnstile.render(el, {
        sitekey: siteKey,
        theme: 'light',
        size: 'normal',
        callback: (token) => onToken(token),
        'error-callback': () => onToken(''),
        'expired-callback': () => onToken(''),
      });
    };

    const run = () => {
      if (window.turnstile) {
        renderWidget();
        return;
      }
      const existing = document.querySelector(
        'script[src^="https://challenges.cloudflare.com/turnstile/v0/api.js"]'
      ) as HTMLScriptElement | null;
      if (existing) {
        onScriptLoad = () => renderWidget();
        if (existing.dataset.loaded === '1' || window.turnstile) {
          renderWidget();
        } else {
          existing.addEventListener('load', onScriptLoad);
        }
        scriptEl = existing;
        return;
      }
      const script = document.createElement('script');
      script.src =
        'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.async = true;
      onScriptLoad = () => {
        script.dataset.loaded = '1';
        renderWidget();
      };
      script.addEventListener('load', onScriptLoad);
      document.head.appendChild(script);
      scriptEl = script;
    };

    run();

    return () => {
      cancelled = true;
      if (scriptEl && onScriptLoad) {
        scriptEl.removeEventListener('load', onScriptLoad);
      }
      removeWidget();
    };
  }, [siteKey, onToken, resetSignal]);

  return <div ref={containerRef} className="min-h-[65px]" />;
}

export default function QuoteForm({
  productSelectOptions = [],
}: {
  productSelectOptions?: QuoteProductOption[];
}) {
  const reduceMotion = usePrefersReducedMotion();
  const [productPath, setProductPath] = useState('');
  const [productCustom, setProductCustom] = useState('');
  const [volumePreset, setVolumePreset] = useState('');
  const [volumeDetail, setVolumeDetail] = useState('');
  const [destinationRegion, setDestinationRegion] = useState('');
  const [destinationDetail, setDestinationDetail] = useState('');
  const [certSelected, setCertSelected] = useState<Record<string, boolean>>({});
  const [certsOther, setCertsOther] = useState('');
  const [timelineChoice, setTimelineChoice] = useState('');
  const [incotermChoice, setIncotermChoice] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [turnstileReset, setTurnstileReset] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const pathToLabel = useMemo(() => {
    const m = new Map<string, string>();
    for (const o of productSelectOptions) {
      m.set(o.value, o.label);
    }
    return m;
  }, [productSelectOptions]);

  const groupedProducts = useMemo(() => {
    const m = new Map<string, QuoteProductOption[]>();
    for (const o of productSelectOptions) {
      if (!m.has(o.group)) m.set(o.group, []);
      m.get(o.group)!.push(o);
    }
    return m;
  }, [productSelectOptions]);

  const onTurnstileToken = useCallback((t: string) => {
    setTurnstileToken(t);
  }, []);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const pre = q.get('product')?.trim() ?? '';
    if (!pre || productSelectOptions.length === 0) return;
    const match = productSelectOptions.find(
      (o) => o.label === pre || o.label.startsWith(`${pre} (`)
    );
    if (match) {
      setProductPath(match.value);
      setProductCustom('');
    } else {
      setProductPath(OTHER_PRODUCT);
      setProductCustom(pre);
    }
  }, [productSelectOptions]);

  const bumpTurnstile = useCallback(() => {
    setTurnstileToken('');
    setTurnstileReset((n) => n + 1);
  }, []);

  const toggleCert = useCallback((id: string) => {
    setCertSelected((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const onSubmit = useCallback(
    async (e: { preventDefault(): void; currentTarget: HTMLFormElement }) => {
      e.preventDefault();
      setFormError(null);

      if (!turnstileToken) {
        setFormError('Please complete the verification step.');
        return;
      }

      let productOut = '';
      if (productPath && productPath !== OTHER_PRODUCT) {
        productOut = pathToLabel.get(productPath) ?? '';
      } else if (productPath === OTHER_PRODUCT) {
        productOut = productCustom.trim();
      }

      if (!productOut) {
        setFormError(
          'Please choose a catalogue product or describe your product under “Other / not listed”.'
        );
        return;
      }

      if (volumePreset === 'other' && !volumeDetail.trim()) {
        setFormError('Please add a short note for target volume (Other).');
        return;
      }

      const form = e.currentTarget;
      const fd = new FormData(form);
      const get = (k: string) => (fd.get(k)?.toString() ?? '').trim();

      const payload = {
        name: get('name'),
        email: get('email'),
        company: get('company'),
        phone: get('phone'),
        product: sliceField(productOut, LIMITS.product),
        volume: buildVolume(volumePreset, volumeDetail),
        destination: buildDestination(destinationRegion, destinationDetail),
        certs: buildCerts(certSelected, certsOther),
        timeline: sliceField(
          mergeTimeline(incotermChoice, timelineChoice),
          LIMITS.timeline
        ),
        message: sliceField(get('message'), LIMITS.message),
        turnstileToken,
      };

      setSubmitting(true);
      try {
        const res = await fetch('/api/quote', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = (await res.json().catch(() => ({}))) as { error?: string };

        if (!res.ok) {
          setFormError(data.error || 'Something went wrong. Please try again.');
          bumpTurnstile();
          return;
        }

        window.location.href = '/quote-thanks';
      } catch {
        setFormError('Network error. Please try again.');
        bumpTurnstile();
      } finally {
        setSubmitting(false);
      }
    },
    [
      turnstileToken,
      bumpTurnstile,
      productPath,
      productCustom,
      pathToLabel,
      volumePreset,
      volumeDetail,
      destinationRegion,
      destinationDetail,
      certSelected,
      certsOther,
      incotermChoice,
      timelineChoice,
    ]
  );

  const showCustomProductField =
    productSelectOptions.length === 0 || productPath === OTHER_PRODUCT;

  return (
    <form
      onSubmit={onSubmit}
      className="relative mt-10 space-y-5 rounded-2xl border border-stone-200 bg-stone-50/50 p-6 sm:p-8"
    >
      <p className="text-sm text-stone-600">
        Submit the form — we will reply from{' '}
        <span className="font-medium text-stone-800">info@bridgewares.com</span>
        .
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium text-stone-800">
          Name *
          <input
            required
            name="name"
            type="text"
            autoComplete="name"
            className={productFieldClass}
          />
        </label>
        <label className="block text-sm font-medium text-stone-800">
          Work email *
          <input
            required
            name="email"
            type="email"
            autoComplete="email"
            className={productFieldClass}
          />
        </label>
        <label className="block text-sm font-medium text-stone-800">
          Company *
          <input
            required
            name="company"
            type="text"
            autoComplete="organization"
            className={productFieldClass}
          />
        </label>
        <label className="block text-sm font-medium text-stone-800">
          Phone
          <input
            name="phone"
            type="tel"
            autoComplete="tel"
            className={productFieldClass}
          />
        </label>
      </div>

      <div className="space-y-2">
        <span className="block text-sm font-medium text-stone-800">
          Product / grade *
        </span>
        {productSelectOptions.length > 0 ? (
          <select
            required
            value={productPath}
            onChange={(e) => {
              const v = e.target.value;
              setProductPath(v);
              if (v !== OTHER_PRODUCT) setProductCustom('');
            }}
            className={selectFieldClass}
            aria-label="Choose product from catalogue"
          >
            <option value="" disabled>
              Choose from catalogue…
            </option>
            {Array.from(groupedProducts.entries()).map(([group, opts]) => (
              <optgroup key={group} label={group}>
                {opts.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </optgroup>
            ))}
            <option value={OTHER_PRODUCT}>
              Other / not listed — describe below
            </option>
          </select>
        ) : null}
        {showCustomProductField && (
          <label className="block text-sm font-medium text-stone-800">
            {productSelectOptions.length > 0
              ? 'Describe product / grade *'
              : 'Product / grade *'}
            <input
              type="text"
              value={productCustom}
              onChange={(e) => setProductCustom(e.target.value)}
              required={
                productPath === OTHER_PRODUCT ||
                productSelectOptions.length === 0
              }
              autoComplete="off"
              placeholder="e.g. grade, end use, private label"
              className={productFieldClass}
            />
          </label>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium text-stone-800">
          Target volume
          <select
            value={volumePreset}
            onChange={(e) => setVolumePreset(e.target.value)}
            className={selectFieldClass}
            aria-label="Target volume band"
          >
            {VOLUME_PRESETS.map((o) => (
              <option key={o.value || 'empty'} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-medium text-stone-800">
          Volume details
          <input
            type="text"
            value={volumeDetail}
            onChange={(e) => setVolumeDetail(e.target.value)}
            placeholder="e.g. 2×20ft FCL, pack size"
            className={productFieldClass}
            autoComplete="off"
          />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium text-stone-800">
          Region
          <select
            value={destinationRegion}
            onChange={(e) => setDestinationRegion(e.target.value)}
            className={selectFieldClass}
            aria-label="Destination region"
          >
            {REGION_OPTIONS.map((o) => (
              <option key={o.value || 'empty'} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-medium text-stone-800">
          Country / port
          <input
            type="text"
            value={destinationDetail}
            onChange={(e) => setDestinationDetail(e.target.value)}
            placeholder="Country, city, or port"
            className={productFieldClass}
            autoComplete="shipping country-name"
          />
        </label>
      </div>

      <fieldset className="space-y-3 rounded-xl border border-stone-200 bg-white/60 p-4">
        <legend className="text-sm font-medium text-stone-800">
          Certificates / third-party inspection
        </legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {CERT_OPTIONS.map((c) => (
            <label
              key={c.id}
              className="flex cursor-pointer items-center gap-2 text-sm text-stone-800"
            >
              <input
                type="checkbox"
                checked={!!certSelected[c.id]}
                onChange={() => toggleCert(c.id)}
                className="size-4 rounded border-stone-300 text-teal-900 focus:ring-teal-800/30"
              />
              {c.label}
            </label>
          ))}
        </div>
        <label className="block text-sm font-medium text-stone-800">
          Other (please specify)
          <input
            type="text"
            value={certsOther}
            onChange={(e) => setCertsOther(e.target.value)}
            placeholder="Additional certifications or requirements"
            className={productFieldClass}
            autoComplete="off"
          />
        </label>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium text-stone-800">
          Incoterm
          <select
            value={incotermChoice}
            onChange={(e) => setIncotermChoice(e.target.value)}
            className={selectFieldClass}
            aria-label="Preferred incoterm"
          >
            {INCOTERM_OPTIONS.map((o) => (
              <option key={o.value || 'empty'} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-medium text-stone-800">
          Timeline
          <select
            value={timelineChoice}
            onChange={(e) => setTimelineChoice(e.target.value)}
            className={selectFieldClass}
            aria-label="Purchase timeline"
          >
            {TIMELINE_OPTIONS.map((o) => (
              <option key={o.value || 'empty'} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="block text-sm font-medium text-stone-800">
        Additional details
        <textarea name="message" rows={4} className={productFieldClass} />
      </label>

      <div className="pt-1">
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-stone-500">
          Verification
        </p>
        <TurnstileBox
          siteKey={TURNSTILE_SITE_KEY}
          onToken={onTurnstileToken}
          resetSignal={turnstileReset}
        />
      </div>

      <AnimatePresence mode="wait">
        {formError ? (
          <motion.p
            key={formError}
            role="alert"
            initial={reduceMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -4 }}
            transition={{
              duration: reduceMotion ? 0 : 0.26,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="text-sm text-red-700"
          >
            {formError}
          </motion.p>
        ) : null}
      </AnimatePresence>

      <motion.button
        type="submit"
        disabled={submitting || !turnstileToken}
        whileTap={
          reduceMotion || submitting || !turnstileToken
            ? undefined
            : { scale: 0.98 }
        }
        transition={{ type: 'spring', stiffness: 500, damping: 28 }}
        className="inline-flex rounded-full bg-teal-900 px-8 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800 disabled:pointer-events-none disabled:opacity-50"
      >
        {submitting ? 'Sending…' : 'Submit enquiry'}
      </motion.button>
    </form>
  );
}

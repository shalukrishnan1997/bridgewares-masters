/// <reference types="astro/client" />

declare module 'cloudflare:workers' {
  /** Populated from Wrangler vars and secrets at runtime */
  export const env: Record<string, string | undefined>;
}

interface ImportMetaEnv {
  readonly PUBLIC_TURNSTILE_SITE_KEY?: string;
  readonly PUBLIC_SITE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

export type ManagementTeamContact = {
  /** Primary office / routing label (must match how you want enquiries directed). */
  desk: string;
  /** Shared inbox; use `mailtoForDirector` for a subject line naming this person. */
  email: string;
  /**
   * Primary direct line (individual routing), aligned with `Footer.astro` and the public site
   * leadership `wa.me` links — not only the generic India/UK desk pair.
   */
  phone: string;
  /** Optional public profile; omit if not published. */
  linkedinUrl?: string;
};

export type ManagementTeamMember = {
  name: string;
  role: string;
  bio: string;
  contact: ManagementTeamContact;
  /** Catalogue-style path under `src/assets/images/` (mirrored at `/images/...`). */
  image: string;
};

/**
 * Leadership on /about — phones are the per-director lines from `Footer.astro` / public site
 * (not the shared desk totals only). Update `linkedinUrl` when you publish real profiles.
 *
 * Portraits live in `src/assets/images/site/team/`. Full-res files were restored from git
 * (`26e61f8` — before the Sept 2025 redesign removed `public/images/team/`). If you only
 * have tiny thumbs, `pnpm run site:team-portraits` can upscale as a last resort.
 */
export const managementTeam: ManagementTeamMember[] = [
  {
    name: 'Vimal Hari',
    role: 'Director',
    bio: 'Leads strategic growth and innovation across global trade operations, with a focus on scalable B2B programmes.',
    contact: {
      desk: 'United Kingdom',
      email: 'info@bridgewares.com',
      phone: '+44 07404979307',
    },
    image: '/images/site/team/vimal-hari.webp',
  },
  {
    name: 'Saranya Hari',
    role: 'Director',
    bio: 'Drives operational excellence and quality standards across sourcing, documentation, and shipment execution.',
    contact: {
      desk: 'India',
      email: 'info@bridgewares.com',
      phone: '+91 90438 72363',
    },
    image: '/images/site/team/saranya-hari.webp',
  },
  {
    name: 'Mohan',
    role: 'Director',
    bio: 'Spearheads business development and long-term partnerships with importers, distributors, and brands.',
    contact: {
      desk: 'United Kingdom',
      email: 'info@bridgewares.com',
      phone: '+44 7710 660314',
    },
    image: '/images/site/team/mohan.webp',
  },
  {
    name: 'Muthu Krishnan',
    role: 'Director',
    bio: 'Oversees strategic initiatives and market expansion, including emerging and high-growth trade corridors.',
    contact: {
      desk: 'India',
      email: 'info@bridgewares.com',
      phone: '+91 95001 14552',
    },
    image: '/images/site/team/muthu-krishnan.webp',
  },
];

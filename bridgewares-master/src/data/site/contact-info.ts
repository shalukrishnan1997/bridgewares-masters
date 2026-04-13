/** Shared contact blocks for ContactCTA, footer-adjacent pages, and JSON-LD alignment. */

export const mailHref =
  'mailto:info@bridgewares.com?subject=Bridgewares%20B2B%20enquiry';

export const contactInfoForCta = [
  {
    icon: 'M3 8l7.89 4.26c.67.36 1.45.36 2.12 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z',
    label: 'Email',
    value: 'info@bridgewares.com',
    bgColor: 'bg-teal-500/15',
    iconColor: 'text-teal-200',
    type: 'email',
  },
  {
    icon: 'M4 3a2 2 0 00-2 2v14a2 2 0 002 2h16a2 2 0 002-2V5a2 2 0 00-2-2H4zm0 2h16v4H4V5zm0 6h7v8H4v-8zm9 0h7v8h-7v-8z',
    label: 'United Kingdom',
    phone: '+44 07404979307, +44 7710 660314',
    address: '121 Bath Road, Slough, Berkshire, SL1 3UW, United Kingdom',
    bgColor: 'bg-teal-500/15',
    iconColor: 'text-teal-200',
    type: 'location',
  },
  {
    icon: 'M4 3a2 2 0 00-2 2v14a2 2 0 002 2h16a2 2 0 002-2V5a2 2 0 00-2-2H4zm0 2h16v4H4V5zm0 6h7v8H4v-8zm9 0h7v8h-7v-8z',
    label: 'India',
    phone: '+91 97908 29711, +91 86800 00022',
    address:
      '1/694, Valaiyapathi Salai, Mogappair East, Chennai – 600 037, India',
    bgColor: 'bg-teal-500/15',
    iconColor: 'text-teal-200',
    type: 'location',
  },
];

export type EngagementLink = {
  title: string;
  description: string;
  href: string;
};

export const engagementLinks: EngagementLink[] = [
  {
    title: 'Request a quote',
    description: 'Dedicated enquiry page with checklist',
    href: '/request-quote',
  },
  {
    title: 'Product catalogue',
    description: 'Browse categories and specifications',
    href: '/products',
  },
  {
    title: 'Export & logistics',
    description: 'MOQ, documentation, and shipping overview',
    href: '/export-logistics',
  },
  {
    title: 'Email the desk',
    description: 'info@bridgewares.com',
    href: mailHref,
  },
];

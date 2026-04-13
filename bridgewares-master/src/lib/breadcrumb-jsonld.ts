/** Build schema.org BreadcrumbList for JSON-LD (absolute `item` URLs). */

export type BreadcrumbCrumb = {
  name: string;
  /** Path beginning with / */
  path: string;
};

export function breadcrumbStructuredData(
  origin: string,
  crumbs: BreadcrumbCrumb[]
): Record<string, unknown> {
  const base = origin.replace(/\/$/, '');
  return {
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => {
      const path = c.path.startsWith('/') ? c.path : `/${c.path}`;
      return {
        '@type': 'ListItem',
        position: i + 1,
        name: c.name,
        item: `${base}${path === '/' ? '/' : path}`,
      };
    }),
  };
}

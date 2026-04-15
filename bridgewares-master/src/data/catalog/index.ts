import type {
  BreadcrumbItem,
  CatalogCategory,
  CatalogProduct,
  CatalogRoot,
  CatalogSubcategory,
  ProductSearchIndexItem,
} from '../../types/catalog';
import raw from './catalog.generated.json';

const catalog = raw as CatalogRoot;

export function getCategories(): CatalogCategory[] {
  return catalog.categories;
}

export function getCategory(slug: string): CatalogCategory | undefined {
  return catalog.categories.find((c) => c.slug === slug);
}

export function getSubcategory(
  categorySlug: string,
  subSlug: string
): CatalogSubcategory | undefined {
  const cat = getCategory(categorySlug);
  return cat?.subcategories.find((s) => s.slug === subSlug);
}

export function getProduct(
  categorySlug: string,
  subSlug: string,
  productSlug: string
): CatalogProduct | undefined {
  const sub = getSubcategory(categorySlug, subSlug);
  return sub?.products.find((p) => p.slug === productSlug);
}

export function getNavTree(): {
  slug: string;
  title: string;
  subcategories: { slug: string; title: string }[];
}[] {
  const navItems = catalog.categories.map((c) => ({
    slug: c.slug,
    title: c.title,
    subcategories: c.subcategories.map((s) => ({
      slug: s.slug,
      title: s.title,
    })),
  }));

  // Keep dropdown placement stable: show Metal Scrap right after Indian Spices.
  const metalIndex = navItems.findIndex((item) => item.slug === 'metal');
  const spicesIndex = navItems.findIndex(
    (item) => item.slug === 'spices'
  );
  if (metalIndex !== -1 && spicesIndex !== -1 && metalIndex !== spicesIndex + 1) {
    const [metalItem] = navItems.splice(metalIndex, 1);
    navItems.splice(spicesIndex + 1, 0, metalItem!);
  }

  return navItems;
}

export function getProductSearchIndex(): ProductSearchIndexItem[] {
  const out: ProductSearchIndexItem[] = [];
  for (const cat of catalog.categories) {
    for (const sub of cat.subcategories) {
      for (const p of sub.products) {
        out.push({
          href: `/products/${cat.slug}/${sub.slug}/${p.slug}`,
          title: p.title,
          description: p.shortDescription,
          categoryTitle: cat.title,
          subcategoryTitle: sub.title,
        });
      }
    }
  }
  return out;
}

export function breadcrumbsForCategory(cat: CatalogCategory): BreadcrumbItem[] {
  return [
    { label: 'Home', href: '/' },
    { label: 'Products', href: '/products' },
    { label: cat.title, href: `/products/${cat.slug}` },
  ];
}

export function breadcrumbsForSubcategory(
  cat: CatalogCategory,
  sub: CatalogSubcategory
): BreadcrumbItem[] {
  return [
    ...breadcrumbsForCategory(cat),
    { label: sub.title, href: `/products/${cat.slug}/${sub.slug}` },
  ];
}

export function breadcrumbsForProduct(
  cat: CatalogCategory,
  sub: CatalogSubcategory,
  product: CatalogProduct
): BreadcrumbItem[] {
  return [
    ...breadcrumbsForSubcategory(cat, sub),
    {
      label: product.title,
      href: `/products/${cat.slug}/${sub.slug}/${product.slug}`,
    },
  ];
}

/** First available product image in a category (for cards / OG). */
export function getCategoryCoverImage(
  cat: CatalogCategory
): string | undefined {
  if (cat.image) return cat.image;
  for (const sub of cat.subcategories) {
    const img = sub.products[0]?.image;
    if (img) return img;
  }
  return undefined;
}

/** First product image in a subcategory (for cards / OG). */
export function getSubcategoryCoverImage(
  sub: CatalogSubcategory
): string | undefined {
  return sub.products.find((p) => p.image)?.image;
}

/** One cover image per category, in catalogue order (for hero mosaic, etc.). */
export function getHomeHeroMosaicImages(
  categories: CatalogCategory[],
  max = 6
): string[] {
  const covers = categories
    .map((cat) => ({
      slug: cat.slug,
      image: getCategoryCoverImage(cat),
    }))
    .filter((item): item is { slug: string; image: string } => Boolean(item.image));

  const out = covers.slice(0, max);
  const hasMetal = out.some((item) => item.slug === 'metal');
  const metal = covers.find((item) => item.slug === 'metal');
  if (!hasMetal && metal && out.length > 0) {
    out[out.length - 1] = metal;
  }
  return out.map((item) => item.image);
}

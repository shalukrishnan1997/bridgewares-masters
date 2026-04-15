export interface CatalogProduct {
  slug: string;
  title: string;
  shortDescription: string;
  longDescription: string;
  seoTitle: string;
  seoDescription: string;
  /** Local WebP path under /images/...; populated by the catalogue image download script */
  image: string;
}

export interface CatalogSubcategory {
  slug: string;
  title: string;
  shortDescription: string;
  longDescription: string;
  /**
   * When true, the parent category page subcategory card shows a visual placeholder
   * instead of the first product image.
   */
  listingCoverPlaceholder?: boolean;
  products: CatalogProduct[];
}

export interface CatalogCategory {
  slug: string;
  title: string;
  /** Optional category-level placeholder/cover image path */
  image?: string;
  shortDescription: string;
  longDescription: string;
  subcategories: CatalogSubcategory[];
}

export interface CatalogRoot {
  categories: CatalogCategory[];
}

export interface BreadcrumbItem {
  label: string;
  href: string;
}

/** Flat row for global header search (build-time index). */
export interface ProductSearchIndexItem {
  href: string;
  title: string;
  description: string;
  categoryTitle: string;
  subcategoryTitle: string;
}

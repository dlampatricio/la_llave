import {
  fetchCategories,
  fetchCategoryCounts,
  fetchProducts,
} from "@/lib/db";
import { normalizeText } from "@/lib/utils";
import type { MockProduct } from "@/data/catalog";

export type ProductWithCategory = MockProduct;

export type CategoryWithCount = {
  id: string;
  name: string;
  slug: string;
  imageUrl: string | null;
  sortOrder: number;
  _count: { products: number };
};

async function categoriesWithCounts(): Promise<CategoryWithCount[]> {
  const [categories, counts] = await Promise.all([
    fetchCategories(),
    fetchCategoryCounts(),
  ]);
  return categories.map((c) => ({
    ...c,
    _count: { products: counts[c.id]?.products ?? 0 },
  }));
}

export async function getHomeData() {
  const [categories, products] = await Promise.all([
    categoriesWithCounts(),
    fetchProducts(),
  ]);

  return {
    categories: categories
      .filter((c) => c._count.products > 0)
      .slice(0, 8),
    featured: products.filter((p) => p.active && p.featured),
    onSale: products.filter((p) => p.active && p.onSale),
  };
}

export async function getProducts(params: {
  q?: string;
  category?: string;
  onSale?: boolean;
  order?: string;
  page?: number;
  pageSize?: number;
}) {
  const { q, category, onSale, order = "recent", page = 1, pageSize = 12 } = params;

  const [products, categories] = await Promise.all([
    fetchProducts(),
    categoriesWithCounts(),
  ]);

  let filtered = products.filter((p) => p.active);

  if (q) {
    const needle = normalizeText(q);
    filtered = filtered.filter(
      (p) =>
        normalizeText(p.name).includes(needle) ||
        normalizeText(p.sku ?? "").includes(needle) ||
        normalizeText(p.description ?? "").includes(needle),
    );
  }
  if (category) filtered = filtered.filter((p) => p.category.slug === category);
  if (onSale) filtered = filtered.filter((p) => p.onSale);

  const sorted = [...filtered].sort((a, b) => {
    if (order === "price-asc") return a.price - b.price;
    if (order === "price-desc") return b.price - a.price;
    return b.createdAt.localeCompare(a.createdAt);
  });

  const total = sorted.length;
  const productsPage = sorted.slice((page - 1) * pageSize, page * pageSize);

  return { products: productsPage, total, categories, page, pageSize };
}

export async function getProductBySlug(slug: string) {
  const products = await fetchProducts();
  return products.find((p) => p.slug === slug && p.active) ?? null;
}

export async function getRelatedProducts(product: ProductWithCategory, take = 4) {
  const products = await fetchProducts();
  return products.filter(
    (p) => p.active && p.category.id === product.category.id && p.id !== product.id,
  ).slice(0, take);
}

export async function getCategories() {
  return categoriesWithCounts();
}

export async function getAllProducts() {
  return fetchProducts();
}

export async function getCategoryList(): Promise<{
  id: string;
  name: string;
  slug: string;
}[]> {
  const categories = await fetchCategories();
  return categories.map((c) => ({ id: c.id, name: c.name, slug: c.slug }));
}

import {
  fetchServiceCategories,
  fetchServiceCounts,
  fetchServices,
} from "@/lib/db";
import { normalizeText } from "@/lib/utils";
import type { MockService } from "@/data/services";

export type ServiceWithCategory = MockService;

export type ServiceCategoryWithCount = {
  id: string;
  name: string;
  slug: string;
  imageUrl: string | null;
  sortOrder: number;
  _count: { services: number };
};

async function serviceCategoriesWithCounts(): Promise<ServiceCategoryWithCount[]> {
  const [categories, counts] = await Promise.all([
    fetchServiceCategories(),
    fetchServiceCounts(),
  ]);
  return categories.map((c) => ({
    ...c,
    _count: { services: counts[c.id]?.services ?? 0 },
  }));
}

export async function getHomeServices() {
  const [categories, services] = await Promise.all([
    serviceCategoriesWithCounts(),
    fetchServices(),
  ]);

  return {
    categories: categories
      .filter((c) => c._count.services > 0)
      .slice(0, 8),
    featured: services.filter((s) => s.active && s.featured),
  };
}

export async function getServices(params: {
  q?: string;
  category?: string;
  order?: string;
  page?: number;
  pageSize?: number;
}) {
  const { q, category, order = "recent", page = 1, pageSize = 12 } = params;

  const [services, categories] = await Promise.all([
    fetchServices(),
    serviceCategoriesWithCounts(),
  ]);

  let filtered = services.filter((s) => s.active);

  if (q) {
    const needle = normalizeText(q);
    filtered = filtered.filter(
      (s) =>
        normalizeText(s.name).includes(needle) ||
        normalizeText(s.category.name).includes(needle) ||
        normalizeText(s.description ?? "").includes(needle),
    );
  }
  if (category) filtered = filtered.filter((s) => s.category.slug === category);

  const sorted = [...filtered].sort((a, b) => {
    if (order === "price-asc") return (a.priceFrom ?? Number.MAX_SAFE_INTEGER) - (b.priceFrom ?? Number.MAX_SAFE_INTEGER);
    if (order === "price-desc") return (b.priceFrom ?? -1) - (a.priceFrom ?? -1);
    return b.createdAt.localeCompare(a.createdAt);
  });

  const total = sorted.length;
  const servicesPage = sorted.slice((page - 1) * pageSize, page * pageSize);

  return { services: servicesPage, total, categories, page, pageSize };
}

export async function getServiceBySlug(slug: string) {
  const services = await fetchServices();
  return services.find((s) => s.slug === slug && s.active) ?? null;
}

export async function getRelatedServices(service: ServiceWithCategory, take = 4) {
  const services = await fetchServices();
  return services.filter(
    (s) => s.active && s.category.id === service.category.id && s.id !== service.id,
  ).slice(0, take);
}

export async function getServiceCategories() {
  return serviceCategoriesWithCounts();
}

export async function getAllServices() {
  return fetchServices();
}

export async function getServiceCategoryList(): Promise<{
  id: string;
  name: string;
  slug: string;
}[]> {
  const categories = await fetchServiceCategories();
  return categories.map((c) => ({ id: c.id, name: c.name, slug: c.slug }));
}

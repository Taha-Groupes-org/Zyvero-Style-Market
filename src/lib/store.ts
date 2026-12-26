import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const PRODUCT_FIELDS =
  "id,name,slug,price,compare_at_price,image_url,stock,category_id,description,is_featured,categories(name,slug)" as const;
export const PAGE_SIZE = 24;
export type ProductFilters = {
  categoryId?: string | undefined;
  search?: string | undefined;
  sort?: "latest" | "price-asc" | "price-desc" | "name";
  inStock?: boolean;
  maxPrice?: number | undefined;
  favorites?: string[] | undefined;
  page?: number;
};

export function searchPattern(input: string) {
  return (
    "%" +
    input
      .trim()
      .slice(0, 80)
      .replace(/[\\%_]/g, "\\$&") +
    "%"
  );
}

export const productsQuery = (filters: ProductFilters = {}) =>
  queryOptions({
    queryKey: ["products", "catalog", filters],
    staleTime: 45_000,
    gcTime: 180_000,
    queryFn: async ({ signal }) => {
      if (filters.favorites && filters.favorites.length === 0) return { items: [], total: 0 };
      let q = supabase
        .from("products")
        .select(PRODUCT_FIELDS, { count: "exact" })
        .eq("is_active", true);
      if (filters.categoryId) q = q.eq("category_id", filters.categoryId);
      if (filters.search) q = q.ilike("name", searchPattern(filters.search));
      if (filters.inStock) q = q.gt("stock", 0);
      if (filters.maxPrice !== undefined) q = q.lte("price", filters.maxPrice);
      if (filters.favorites) q = q.in("id", filters.favorites.slice(0, 100));
      if (filters.sort === "price-asc") q = q.order("price", { ascending: true });
      else if (filters.sort === "price-desc") q = q.order("price", { ascending: false });
      else if (filters.sort === "name") q = q.order("name", { ascending: true });
      else q = q.order("created_at", { ascending: false });
      const start = Math.max(0, (filters.page ?? 1) - 1) * PAGE_SIZE;
      const { data, error, count } = await q
        .order("id", { ascending: true })
        .range(start, start + PAGE_SIZE - 1)
        .abortSignal(signal);
      if (error) throw error;
      return { items: data ?? [], total: count ?? 0 };
    },
  });

export const featuredQuery = () =>
  queryOptions({
    queryKey: ["products", "featured"],
    staleTime: 60_000,
    gcTime: 180_000,
    queryFn: async ({ signal }) => {
      const { data, error } = await supabase
        .from("products")
        .select(PRODUCT_FIELDS)
        .eq("is_active", true)
        .order("is_featured", { ascending: false })
        .order("created_at", { ascending: false })
        .order("id")
        .limit(4)
        .abortSignal(signal);
      if (error) throw error;
      return data ?? [];
    },
  });
export const productQuery = (slug: string) =>
  queryOptions({
    queryKey: ["products", "detail", slug],
    staleTime: 30_000,
    gcTime: 180_000,
    queryFn: async ({ signal }) => {
      const { data, error } = await supabase
        .from("products")
        .select(PRODUCT_FIELDS)
        .eq("is_active", true)
        .eq("slug", slug)
        .abortSignal(signal)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });
export const relatedQuery = (categoryId: string | null | undefined, id: string | undefined) =>
  queryOptions({
    queryKey: ["products", "related", categoryId, id],
    staleTime: 60_000,
    gcTime: 180_000,
    enabled: !!categoryId && !!id,
    queryFn: async ({ signal }) => {
      if (!categoryId || !id) return [];
      const { data, error } = await supabase
        .from("products")
        .select(PRODUCT_FIELDS)
        .eq("is_active", true)
        .eq("category_id", categoryId)
        .neq("id", id)
        .order("created_at", { ascending: false })
        .limit(4)
        .abortSignal(signal);
      if (error) throw error;
      return data ?? [];
    },
  });
export const categoriesQuery = () =>
  queryOptions({
    queryKey: ["categories"],
    staleTime: 300_000,
    gcTime: 600_000,
    queryFn: async ({ signal }) => {
      const { data, error } = await supabase
        .from("categories")
        .select("id,name,slug,description,sort_order")
        .order("sort_order")
        .abortSignal(signal);
      if (error) throw error;
      return data;
    },
  });

export const contentQuery = () =>
  queryOptions({
    queryKey: ["site_content"],
    staleTime: 300_000,
    gcTime: 600_000,
    queryFn: async ({ signal }) => {
      const { data, error } = await supabase
        .from("site_content")
        .select("key, value")
        .abortSignal(signal);
      if (error) throw error;
      return Object.fromEntries(data.map((r) => [r.key, r.value])) as {
        hero_title?: string;
        hero_subtitle?: string;
        announcement?: string;
        about_text?: string;
      };
    },
  });

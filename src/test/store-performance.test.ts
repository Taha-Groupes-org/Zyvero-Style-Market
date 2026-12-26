import { describe, expect, it, vi, beforeEach } from "vitest";
const mock = vi.hoisted(() => ({
  from: vi.fn(),
  chain: {
    select: vi.fn(),
    eq: vi.fn(),
    neq: vi.fn(),
    gt: vi.fn(),
    lte: vi.fn(),
    in: vi.fn(),
    ilike: vi.fn(),
    order: vi.fn(),
    range: vi.fn(),
    limit: vi.fn(),
    abortSignal: vi.fn(),
    maybeSingle: vi.fn(),
    then: vi.fn(),
  },
}));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: mock.from } }));
import {
  productsQuery,
  featuredQuery,
  productQuery,
  relatedQuery,
  searchPattern,
  PAGE_SIZE,
} from "@/lib/store";
const run = async (q: any) => q.queryFn({ signal: new AbortController().signal });
beforeEach(() => {
  vi.clearAllMocks();
  mock.from.mockReturnValue(mock.chain);
  for (const [k, v] of Object.entries(mock.chain)) if (k !== "then") v.mockReturnValue(mock.chain);
  mock.chain.then.mockImplementation((resolve: any) =>
    resolve({ data: [], error: null, count: 48 }),
  );
});
describe("bounded storefront reads", () => {
  it("requests exactly 24 entries on each catalogue page, with server-side filters", async () => {
    const res = await run(
      productsQuery({
        page: 2,
        search: "bracelet",
        inStock: true,
        maxPrice: 200,
        categoryId: "cat",
        sort: "price-asc",
      }),
    );
    expect(PAGE_SIZE).toBe(24);
    expect(res.total).toBe(48);
    expect(mock.chain.range).toHaveBeenCalledWith(24, 47);
    expect(mock.chain.select).toHaveBeenCalledWith(expect.not.stringContaining("*"), {
      count: "exact",
    });
    expect(mock.chain.ilike).toHaveBeenCalledWith("name", "%bracelet%");
    expect(mock.chain.eq).toHaveBeenCalledWith("category_id", "cat");
    expect(mock.chain.gt).toHaveBeenCalledWith("stock", 0);
    expect(mock.chain.lte).toHaveBeenCalledWith("price", 200);
    expect(mock.chain.order).toHaveBeenCalledWith("price", { ascending: true });
  });
  it("skips a database request for an empty favorites list", async () => {
    expect(await run(productsQuery({ favorites: [] }))).toEqual({ items: [], total: 0 });
    expect(mock.from).not.toHaveBeenCalled();
  });
  it("limits home selection to 4 items, and detail to one exact slug", async () => {
    await run(featuredQuery());
    expect(mock.chain.limit).toHaveBeenCalledWith(4);
    await run(productQuery("my-product"));
    expect(mock.chain.eq).toHaveBeenCalledWith("slug", "my-product");
    expect(mock.chain.maybeSingle).toHaveBeenCalled();
    await run(relatedQuery("cat", "product"));
    expect(mock.chain.neq).toHaveBeenCalledWith("id", "product");
    expect(mock.chain.limit).toHaveBeenCalledWith(4);
  });
  it("escapes wildcard input and bounds the query length", () => {
    expect(searchPattern("  50%_  ")).toBe("%50\\%\\_%");
    expect(searchPattern("a".repeat(100))).toHaveLength(82);
  });
});

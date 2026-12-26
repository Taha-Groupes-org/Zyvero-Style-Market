import { render, screen, fireEvent, within, waitFor } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import React from "react";
import { CartProvider, useCart } from "@/lib/cart";
import { ProductCard } from "@/components/site/ProductCard";
vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, ...props }: any) => (
    <a href="#" aria-label={props["aria-label"]} onClick={props.onClick}>
      {children}
    </a>
  ),
  createFileRoute: () => (options: any) => ({
    options,
    useSearch: () => ({}),
    useParams: () => ({ slug: "lunettes-test" }),
  }),
}));
const data = vi.hoisted(() => ({
  products: [
    {
      id: "1",
      slug: "lunettes-test",
      name: "Lunettes test",
      description: "Monture",
      price: 250,
      compare_at_price: 300,
      image_url: null,
      stock: 2,
      is_featured: true,
      categories: { name: "Lunettes", slug: "lunettes" },
    },
    {
      id: "2",
      slug: "bracelet-test",
      name: "Bracelet test",
      description: "Bracelet",
      price: 120,
      compare_at_price: null,
      image_url: null,
      stock: 0,
      categories: { name: "Bracelets", slug: "bracelets" },
    },
    {
      id: "3",
      slug: "bague-test",
      name: "Bague test",
      description: "Bague",
      price: 90,
      compare_at_price: null,
      image_url: null,
      stock: 3,
      categories: { name: "Accessoires", slug: "accessoires" },
    },
  ],
  categories: [
    { id: "a", slug: "lunettes", name: "Lunettes" },
    { id: "b", slug: "bracelets", name: "Bracelets" },
  ],
}));
vi.mock("@/lib/store", () => ({
  PAGE_SIZE: 24,
  productsQuery: (filters: any) => ({ queryKey: ["products", filters] }),
  categoriesQuery: () => ({ queryKey: ["categories"] }),
  contentQuery: () => ({ queryKey: ["content"] }),
}));
vi.mock("@tanstack/react-query", () => ({
  useQuery: ({ queryKey }: any) => {
    if (queryKey[0] !== "products")
      return {
        data: queryKey[0] === "categories" ? data.categories : {},
        isLoading: false,
        isError: false,
        isSuccess: true,
      };
    const f = queryKey[1] ?? {};
    let list = data.products.filter(
      (p) =>
        (!f.search || p.name.toLowerCase().includes(f.search.toLowerCase())) &&
        (!f.inStock || p.stock > 0) &&
        (f.maxPrice === undefined || p.price <= f.maxPrice) &&
        (!f.favorites || f.favorites.includes(p.id)),
    );
    if (f.sort === "price-asc") list.sort((a, b) => a.price - b.price);
    if (f.sort === "price-desc") list.sort((a, b) => b.price - a.price);
    return {
      data: { items: list.slice(((f.page ?? 1) - 1) * 24, (f.page ?? 1) * 24), total: list.length },
      isLoading: false,
      isError: false,
      isSuccess: true,
    };
  },
}));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
import { Route as ShopRoute } from "@/routes/shop";
const Shop = ShopRoute.options.component!;
function Counter() {
  const c = useCart();
  return (
    <div data-testid="cart">
      {c.count}|{c.total}
      <button onClick={() => c.setQty("1", 20)}>Set max</button>
      <button onClick={() => c.remove("1")}>Remove</button>
    </div>
  );
}
describe("Zyvéro storefront", () => {
  beforeEach(() => localStorage.clear());
  it("adds a product, keeps real total and caps stock on the product card", () => {
    render(
      <CartProvider>
        <ProductCard p={data.products[0]!} />
        <Counter />
      </CartProvider>,
    );
    const buy = screen.getByRole("button", { name: "Ajouter" });
    fireEvent.click(buy);
    fireEvent.click(buy);
    expect(screen.getByTestId("cart")).toHaveTextContent("2|500");
    expect(screen.getByRole("button", { name: "Quantité maximale" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Remove" }));
    expect(screen.getByTestId("cart")).toHaveTextContent("0|0");
  });
  it("disables the sold-out item", () => {
    render(
      <CartProvider>
        <ProductCard p={data.products[1]!} />
      </CartProvider>,
    );
    expect(screen.getByRole("button", { name: "Épuisé" })).toBeDisabled();
  });
  it("searches and sorts catalogue items and filters availability", async () => {
    render(
      <CartProvider>
        <Shop />
      </CartProvider>,
    );
    expect(screen.getAllByRole("article")).toHaveLength(3);
    fireEvent.change(screen.getByRole("textbox", { name: "Rechercher un produit" }), {
      target: { value: "bracelet" },
    });
    await waitFor(() => expect(screen.getAllByRole("article")).toHaveLength(1));
    fireEvent.click(screen.getByRole("button", { name: "Effacer la recherche" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "En stock uniquement" }));
    expect(screen.getAllByRole("article")).toHaveLength(2);
    fireEvent.change(screen.getByRole("combobox", { name: "Trier les produits" }), {
      target: { value: "price-asc" },
    });
    expect(within(screen.getAllByRole("article")[0]!).getByText("Bague test")).toBeInTheDocument();
    fireEvent.change(screen.getByRole("combobox", { name: "Budget maximum" }), {
      target: { value: "100" },
    });
    expect(screen.getAllByRole("article")).toHaveLength(1);
  });
  it("persists and removes a favorite locally", async () => {
    const { unmount } = render(
      <CartProvider>
        <ProductCard p={data.products[0]!} />
      </CartProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Ajouter Lunettes test aux favoris" }));
    expect(
      screen.getByRole("button", { name: "Retirer Lunettes test des favoris" }),
    ).toHaveAttribute("aria-pressed", "true");
    await waitFor(() => expect(localStorage.getItem("zyvero-favorites-v1")).toContain('"1"'));
    unmount();
    render(
      <CartProvider>
        <ProductCard p={data.products[0]!} />
      </CartProvider>,
    );
    fireEvent.click(
      await screen.findByRole("button", { name: "Retirer Lunettes test des favoris" }),
    );
    expect(
      screen.getByRole("button", { name: "Ajouter Lunettes test aux favoris" }),
    ).toBeInTheDocument();
  });
});

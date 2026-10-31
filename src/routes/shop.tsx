import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { categoriesQuery, productsQuery } from "@/lib/store";
import { ProductCard } from "@/components/site/ProductCard";
import { useReveal } from "@/hooks/use-reveal";

export const Route = createFileRoute("/shop")({
  validateSearch: z.object({ cat: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "Boutique — Zyvéro" },
      { name: "description", content: "Toutes les lunettes, bracelets et accessoires Zyvéro." },
      { property: "og:title", content: "Boutique Zyvéro" },
      { property: "og:description", content: "Lunettes, bracelets et accessoires de style." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Shop,
});

function Shop() {
  const { cat } = Route.useSearch();
  const { data: products = [], isLoading } = useQuery(productsQuery());
  const { data: categories = [] } = useQuery(categoriesQuery());
  const list = cat ? products.filter((p) => p.categories?.slug === cat) : products;
  useReveal([list.length, cat]);

  return (
    <div className="mx-auto max-w-7xl px-6 pt-44 pb-28">
      <h1 className="animate-fade-up text-6xl md:text-7xl">Boutique</h1>
      <div className="mt-10 flex flex-wrap gap-3">
        <Chip active={!cat} to={undefined} label="Tout" />
        {categories.map((c) => (
          <Chip key={c.id} active={cat === c.slug} to={c.slug} label={c.name} />
        ))}
      </div>
      {isLoading ? (
        <p className="mt-16 text-muted-foreground">Chargement…</p>
      ) : list.length === 0 ? (
        <p className="mt-16 text-muted-foreground">Aucun produit pour le moment.</p>
      ) : (
        <div key={cat ?? "all"} className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((p, i) => (
            <ProductCard key={p.id} p={p} delay={(i % 3) * 100} />
          ))}
        </div>
      )}
    </div>
  );
}

function Chip({ active, to, label }: { active: boolean; to?: string; label: string }) {
  return (
    <Link
      to="/shop"
      search={to ? { cat: to } : {}}
      className={`border px-6 py-2 text-xs tracking-[0.25em] uppercase transition-all duration-300 ${
        active ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-primary hover:text-primary"
      }`}
    >
      {label}
    </Link>
  );
}

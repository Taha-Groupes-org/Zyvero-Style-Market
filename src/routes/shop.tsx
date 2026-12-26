import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { categoriesQuery, productsQuery } from "@/lib/store";
import { ProductCard } from "@/components/site/ProductCard";
import { useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";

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
  const query = useQuery(productsQuery());
  const { data: categories = [] } = useQuery(categoriesQuery());
  const [term, setTerm] = useState("");
  const [sort, setSort] = useState("latest");
  const [inStock, setInStock] = useState(false);
  const search = term.trim().toLocaleLowerCase("fr");
  const list = (query.data ?? []).filter(
    (p) =>
      (!cat || p.categories?.slug === cat) &&
      (!inStock || p.stock > 0) &&
      (!search ||
        [p.name, p.description, p.categories?.name].some((v) =>
          v?.toLocaleLowerCase("fr").includes(search),
        )),
  );
  if (sort === "price-asc") list.sort((a, b) => Number(a.price) - Number(b.price));
  if (sort === "price-desc") list.sort((a, b) => Number(b.price) - Number(a.price));
  if (sort === "name") list.sort((a, b) => a.name.localeCompare(b.name, "fr"));
  return (
    <div className="z-container z-page">
      <div className="z-breadcrumb">
        <Link to="/">Accueil</Link>
        <span>/</span>Boutique
      </div>
      <div className="z-page-heading z-entry">
        <p className="z-kicker">La collection</p>
        <h1>Boutique.</h1>
        <p>Explorez nos lunettes, bracelets et accessoires.</p>
      </div>
      <div className="z-shop-tools">
        <div className="z-search-field">
          <Search size={20} />
          <input
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="Rechercher un produit…"
            aria-label="Rechercher un produit"
          />
          {term && (
            <button
              className="z-icon-button"
              aria-label="Effacer la recherche"
              onClick={() => setTerm("")}
            >
              <X size={18} />
            </button>
          )}
        </div>
        <div className="z-sort">
          <SlidersHorizontal size={18} />
          <select
            aria-label="Trier les produits"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="latest">Nouveautés</option>
            <option value="price-asc">Prix croissant</option>
            <option value="price-desc">Prix décroissant</option>
            <option value="name">Nom A–Z</option>
          </select>
        </div>
      </div>
      <div className="z-filter-row">
        <div className="z-chips">
          <Link to="/shop" search={{}} className={`z-chip ${!cat ? "z-chip-active" : ""}`}>
            Tout
          </Link>
          {categories.map((c) => (
            <Link
              key={c.id}
              to="/shop"
              search={{ cat: c.slug }}
              className={`z-chip ${cat === c.slug ? "z-chip-active" : ""}`}
            >
              {c.name}
            </Link>
          ))}
        </div>
        <label className="z-stock-filter">
          <input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} />{" "}
          En stock uniquement
        </label>
      </div>
      {!query.isLoading && !query.isError && (
        <p className="z-result-count" role="status">
          {list.length} produit{list.length !== 1 ? "s" : ""}
        </p>
      )}
      {query.isLoading ? (
        <div className="z-product-grid" aria-label="Chargement des produits">
          {[0, 1, 2, 3].map((i) => (
            <div className="z-skeleton" key={i} />
          ))}
        </div>
      ) : query.isError ? (
        <div className="z-state">
          <p>Impossible de charger les produits.</p>
          <button className="z-button" onClick={() => query.refetch()}>
            Réessayer
          </button>
        </div>
      ) : list.length ? (
        <div className="z-product-grid">
          {list.map((p, i) => (
            <ProductCard key={p.id} p={p} delay={(i % 4) * 60} />
          ))}
        </div>
      ) : (
        <div className="z-state">
          <Search size={34} />
          <h2>Aucun résultat</h2>
          <p>Essayez une autre recherche ou modifiez les filtres.</p>
          <Link
            to="/shop"
            search={{}}
            className="z-button z-button-outline"
            onClick={() => {
              setTerm("");
              setInStock(false);
              setSort("latest");
            }}
          >
            Réinitialiser les filtres
          </Link>
        </div>
      )}
    </div>
  );
}

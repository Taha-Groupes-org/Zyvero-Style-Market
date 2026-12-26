import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { categoriesQuery, productsQuery, PAGE_SIZE, type ProductFilters } from "@/lib/store";
import { useCart } from "@/lib/cart";
import { ProductCard } from "@/components/site/ProductCard";
import { useState, useEffect } from "react";
import { Search, SlidersHorizontal, X, Heart, ChevronLeft, ChevronRight } from "lucide-react";

export const Route = createFileRoute("/shop")({
  validateSearch: z.object({ cat: z.string().optional(), fav: z.boolean().optional() }),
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
  const { cat, fav } = Route.useSearch();
  return (
    <Catalogue key={`${cat ?? "all"}:${Boolean(fav)}`} cat={cat} favoritesOnly={Boolean(fav)} />
  );
}
function Catalogue({ cat, favoritesOnly }: { cat?: string | undefined; favoritesOnly: boolean }) {
  const { saved, ready } = useCart();
  const categoriesQueryResult = useQuery(categoriesQuery());
  const categories = categoriesQueryResult.data ?? [];
  const category = categories.find((c) => c.slug === cat);
  const [term, setTerm] = useState("");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<NonNullable<ProductFilters["sort"]>>("latest");
  const [inStock, setInStock] = useState(false);
  const [maxPrice, setMaxPrice] = useState<number | undefined>(undefined);
  const [page, setPage] = useState(1);
  useEffect(() => {
    const id = setTimeout(() => {
      setSearch(term.trim());
    }, 220);
    return () => clearTimeout(id);
  }, [term]);
  const unknownCategory = !!cat && categoriesQueryResult.isSuccess && !category;
  const query = useQuery({
    ...productsQuery({
      categoryId: category?.id,
      search: search || undefined,
      sort,
      inStock,
      maxPrice,
      favorites: favoritesOnly ? saved : undefined,
      page,
    }),
    enabled: (!cat || !!category) && (!favoritesOnly || ready),
  });
  const list = query.data?.items ?? [];
  const total = query.data?.total ?? 0;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const loading =
    (!unknownCategory && query.isLoading) ||
    (!!cat && categoriesQueryResult.isLoading) ||
    (favoritesOnly && !ready);
  const error = query.isError || (!!cat && categoriesQueryResult.isError);
  function reset() {
    setTerm("");
    setSearch("");
    setSort("latest");
    setInStock(false);
    setMaxPrice(undefined);
    setPage(1);
  }
  function changePage(next: number) {
    setPage(next);
    document
      .getElementById("z-catalogue-results")
      ?.scrollIntoView({ block: "start", behavior: "instant" });
  }
  return (
    <div className="z-container z-page">
      <div className="z-breadcrumb">
        <Link to="/">Accueil</Link>
        <span>/</span>
        <Link to="/shop" search={{}}>
          Boutique
        </Link>
        {favoritesOnly && (
          <>
            <span>/</span>Favoris
          </>
        )}
      </div>
      <div className="z-page-heading z-entry">
        <p className="z-kicker">La collection</p>
        <h1>{favoritesOnly ? "Mes favoris." : category?.name || "Boutique."}</h1>
        <p>
          {favoritesOnly
            ? "Retrouvez les pièces que vous avez enregistrées sur cet appareil."
            : "Explorez nos lunettes, bracelets et accessoires."}
        </p>
      </div>
      <div className="z-shop-tools">
        <div className="z-search-field">
          <Search size={20} />
          <input
            value={term}
            onChange={(e) => {
              setTerm(e.target.value);
              setPage(1);
            }}
            maxLength={80}
            placeholder="Rechercher par nom…"
            aria-label="Rechercher un produit"
          />
          {term && (
            <button
              className="z-icon-button"
              aria-label="Effacer la recherche"
              onClick={() => {
                setTerm("");
                setSearch("");
                setPage(1);
              }}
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
            onChange={(e) => {
              setSort(e.target.value as NonNullable<ProductFilters["sort"]>);
              setPage(1);
            }}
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
          <Link
            to="/shop"
            search={{}}
            className={`z-chip ${!cat && !favoritesOnly ? "z-chip-active" : ""}`}
          >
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
          <Link
            to="/shop"
            search={{ fav: true }}
            className={`z-chip z-chip-fav ${favoritesOnly ? "z-chip-active" : ""}`}
          >
            <Heart size={15} /> Favoris ({saved.length})
          </Link>
        </div>
        <div className="z-filter-options">
          <label className="z-stock-filter">
            <input
              type="checkbox"
              checked={inStock}
              onChange={(e) => {
                setInStock(e.target.checked);
                setPage(1);
              }}
            />{" "}
            En stock uniquement
          </label>
          <label className="z-price-filter">
            Budget
            <select
              aria-label="Budget maximum"
              value={maxPrice ?? ""}
              onChange={(e) => {
                setMaxPrice(e.target.value ? Number(e.target.value) : undefined);
                setPage(1);
              }}
            >
              <option value="">Tous les prix</option>
              {[100, 200, 300, 500, 1000].map((price) => (
                <option key={price} value={price}>
                  ≤ {price} MAD
                </option>
              ))}
            </select>
          </label>
          {(search || inStock || maxPrice !== undefined || sort !== "latest") && (
            <button className="z-text-link" type="button" onClick={reset}>
              Effacer les filtres
            </button>
          )}
        </div>
      </div>
      <div
        id="z-catalogue-results"
        className="z-catalogue-results"
        aria-busy={loading || query.isFetching}
      >
        {!loading && !error && (
          <p className="z-result-count" role="status">
            {unknownCategory ? 0 : total} produit{total !== 1 ? "s" : ""}
            {query.isFetching ? " · Actualisation…" : ""}
          </p>
        )}
        {error ? (
          <div className="z-state">
            <p>Impossible de charger les produits.</p>
            <button
              className="z-button"
              onClick={() => {
                if (cat && categoriesQueryResult.isError) categoriesQueryResult.refetch();
                else query.refetch();
              }}
            >
              Réessayer
            </button>
          </div>
        ) : loading ? (
          <div className="z-product-grid" aria-label="Chargement des produits">
            {Array.from({ length: 8 }, (_, i) => (
              <div className="z-skeleton" key={i} />
            ))}
          </div>
        ) : unknownCategory ? (
          <div className="z-state">
            <h2>Collection introuvable</h2>
            <Link to="/shop" search={{}} className="z-button">
              Toute la boutique
            </Link>
          </div>
        ) : list.length ? (
          <>
            <div className="z-product-grid">
              {list.map((p) => (
                <ProductCard key={p.id} p={p} />
              ))}
            </div>
            {pages > 1 && (
              <nav className="z-pagination" aria-label="Pages du catalogue">
                <button
                  className="z-button z-button-outline"
                  disabled={page <= 1}
                  onClick={() => changePage(page - 1)}
                >
                  <ChevronLeft size={17} /> Précédent
                </button>
                <span>
                  Page {page} / {pages}
                </span>
                <button
                  className="z-button z-button-outline"
                  disabled={page >= pages}
                  onClick={() => changePage(page + 1)}
                >
                  Suivant <ChevronRight size={17} />
                </button>
              </nav>
            )}
          </>
        ) : (
          <div className="z-state">
            {favoritesOnly && !saved.length ? <Heart size={38} /> : <Search size={34} />}
            <h2>{favoritesOnly && !saved.length ? "Aucun favori" : "Aucun résultat"}</h2>
            <p>
              {favoritesOnly && !saved.length
                ? "Touchez le cœur d’un produit pour le retrouver ici."
                : "Essayez une autre recherche ou modifiez les filtres."}
            </p>
            {page > 1 ? (
              <button className="z-button" onClick={() => changePage(1)}>
                Revenir à la première page
              </button>
            ) : (
              <Link to="/shop" search={{}} className="z-button z-button-outline" onClick={reset}>
                Voir toute la boutique
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

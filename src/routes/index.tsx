import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, ArrowUpRight, Truck, Wallet, ShoppingBag } from "lucide-react";
import { categoriesQuery, contentQuery, productsQuery } from "@/lib/store";
import { ProductCard } from "@/components/site/ProductCard";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Zyvéro — Lunettes, bracelets & accessoires de style" },
      {
        name: "description",
        content:
          "Découvrez Zyvéro : lunettes signature, bracelets et accessoires façonnés pour briller.",
      },
      { property: "og:title", content: "Zyvéro — Maison d'accessoires" },
      {
        property: "og:description",
        content: "Lunettes, bracelets et accessoires de style. Paiement à la livraison.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

const categoryImages: Record<string, string> = {
  lunettes: "/images/cateye.jpg",
  bracelets: "/images/bracelet.jpg",
  accessoires: "/images/ring.jpg",
};
const defaultCategories = [
  { id: "lunettes", slug: "lunettes", name: "Lunettes" },
  { id: "bracelets", slug: "bracelets", name: "Bracelets" },
  { id: "accessoires", slug: "accessoires", name: "Accessoires" },
];

function Home() {
  const query = useQuery(productsQuery());
  const products = query.data ?? [];
  const { data: categories } = useQuery(categoriesQuery());
  const { data: content } = useQuery(contentQuery());
  const featured = products.filter((p) => p.is_featured);
  const picks = (featured.length ? featured : products).slice(0, 4);
  return (
    <>
      <section className="z-container z-hero">
        <div className="z-hero-content z-entry">
          <p className="z-kicker">
            <span /> Maison d’accessoires
          </p>
          <h1>{content?.hero_title || "Voir le monde autrement"}</h1>
          <p className="z-hero-description">
            {content?.hero_subtitle ||
              "Lunettes, bracelets et accessoires. Des détails qui expriment votre style."}
          </p>
          <div className="z-hero-actions">
            <Link to="/shop" className="z-button">
              Explorer la boutique <ArrowRight size={19} />
            </Link>
            <Link to="/about" className="z-text-link">
              Découvrir la maison <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
        <div className="z-hero-visual">
          <img
            src="/images/hero.jpg"
            alt="Portrait de mode avec lunettes Zyvéro"
            width={1600}
            height={1008}
            fetchPriority="high"
          />
          <div className="z-hero-caption">
            <span>ZYVÉRO</span>
            <span>STYLE MARKET</span>
          </div>
        </div>
      </section>
      <div className="z-container z-benefits">
        <div>
          <Truck />
          <span>Livraison au Maroc</span>
        </div>
        <div>
          <Wallet />
          <span>Paiement à la livraison</span>
        </div>
        <div>
          <ShoppingBag />
          <Link to="/shop">
            Découvrez les collections <ArrowUpRight size={14} />
          </Link>
        </div>
      </div>
      <section className="z-container z-section">
        <div className="z-section-heading">
          <div>
            <p className="z-kicker">Les collections</p>
            <h2>À chacun son style.</h2>
          </div>
          <Link to="/shop" className="z-text-link">
            Toute la boutique <ArrowRight size={17} />
          </Link>
        </div>
        <div className="z-category-grid">
          {(categories?.length ? categories : defaultCategories).map((c, i) => (
            <Link
              key={c.id}
              to="/shop"
              search={{ cat: c.slug }}
              className="z-category-card z-entry"
              style={{ animationDelay: `${Math.min(i * 80, 240)}ms` }}
            >
              <img
                src={categoryImages[c.slug] || "/images/aviator.jpg"}
                alt=""
                width={600}
                height={650}
                loading="lazy"
              />
              <div className="z-category-caption">
                <h3>{c.name}</h3>
                <span>
                  <ArrowUpRight size={22} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
      <section className="z-featured">
        <div className="z-container z-section">
          <div className="z-section-heading">
            <div>
              <p className="z-kicker">Sélection Zyvéro</p>
              <h2>Pièces signature.</h2>
            </div>
            <Link to="/shop" className="z-text-link">
              Voir les produits <ArrowRight size={17} />
            </Link>
          </div>
          {query.isLoading ? (
            <div className="z-product-grid" aria-label="Chargement des produits">
              {[0, 1, 2, 3].map((i) => (
                <div className="z-skeleton" key={i} />
              ))}
            </div>
          ) : query.isError ? (
            <div className="z-state">
              <p>Impossible de charger les produits.</p>
              <button className="z-button z-button-outline" onClick={() => query.refetch()}>
                Réessayer
              </button>
            </div>
          ) : picks.length ? (
            <div className="z-product-grid">
              {picks.map((p, i) => (
                <ProductCard key={p.id} p={p} delay={i * 65} />
              ))}
            </div>
          ) : (
            <div className="z-state">
              <p>Aucun produit disponible pour le moment.</p>
              <Link to="/shop" className="z-button z-button-outline">
                Consulter la boutique
              </Link>
            </div>
          )}
        </div>
      </section>
      <section className="z-container z-story z-section">
        <img
          src="/images/bracelet.jpg"
          alt="Détail d’un bracelet"
          loading="lazy"
          width={800}
          height={1000}
        />
        <div>
          <p className="z-kicker">La maison</p>
          <h2>Le style se joue dans les détails.</h2>
          <p>
            {content?.about_text ||
              "Des accessoires choisis pour leur caractère, à porter au quotidien."}
          </p>
          <Link to="/about" className="z-button z-button-outline">
            Notre histoire <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </>
  );
}

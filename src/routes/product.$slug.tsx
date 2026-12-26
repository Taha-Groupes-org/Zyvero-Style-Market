import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { ArrowLeft, ArrowRight, ImageOff, ShoppingBag, Truck, Wallet, Heart } from "lucide-react";
import { productQuery, relatedQuery } from "@/lib/store";
import { ProductCard } from "@/components/site/ProductCard";
import { formatMAD, useCart } from "@/lib/cart";

export const Route = createFileRoute("/product/$slug")({
  head: () => ({
    meta: [
      { title: "Produit — Zyvéro" },
      { name: "description", content: "Découvrez cette pièce Zyvéro." },
      { property: "og:title", content: "Zyvéro" },
      { property: "og:description", content: "Pièce signature Zyvéro." },
      { property: "og:type", content: "product" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProductPage,
});

function ProductPage() {
  const { slug } = Route.useParams();
  const query = useQuery(productQuery(slug));
  const p = query.data;
  const related = useQuery(relatedQuery(p?.category_id, p?.id)).data ?? [];
  const { add, items, saved, toggleSaved } = useCart();
  if (query.isLoading)
    return (
      <div className="z-container z-state" role="status">
        Chargement…
      </div>
    );
  if (query.isError)
    return (
      <div className="z-container z-state">
        <p>Impossible de charger le produit.</p>
        <button className="z-button" onClick={() => query.refetch()}>
          Réessayer
        </button>
      </div>
    );
  if (!p)
    return (
      <div className="z-container z-state">
        <h1>Produit introuvable</h1>
        <Link to="/shop" className="z-button">
          <ArrowLeft size={18} /> Retour à la boutique
        </Link>
      </div>
    );
  const discount = Number(p.compare_at_price) > Number(p.price);
  const qty = items.find((i) => i.id === p.id)?.qty ?? 0;
  const limit = qty >= Math.min(p.stock, 20) || (qty === 0 && items.length >= 30);

  return (
    <div className="z-container z-page">
      <div className="z-breadcrumb">
        <Link to="/">Accueil</Link>
        <span>/</span>
        <Link to="/shop">Boutique</Link>
        <span>/</span>
        {p.name}
      </div>
      <section className="z-product-detail">
        <div className="z-detail-image">
          {p.image_url ? (
            <img
              src={p.image_url}
              alt={p.name}
              width={800}
              height={1000}
              fetchPriority="high"
              decoding="async"
            />
          ) : (
            <div className="z-no-image">
              <ImageOff size={40} /> Image indisponible
            </div>
          )}
        </div>
        <div className="z-detail-info z-entry">
          <Link to="/shop" className="z-text-link">
            <ArrowLeft size={17} /> Retour à la boutique
          </Link>
          <p className="z-kicker">{p.categories?.name}</p>
          <h1>{p.name}</h1>
          <div className="z-price z-detail-price">
            <strong>{formatMAD(Number(p.price))}</strong>
            {discount && <del>{formatMAD(Number(p.compare_at_price))}</del>}
          </div>
          <p className={`z-availability ${p.stock > 0 ? "" : "z-soldout"}`}>
            <span />
            {p.stock > 0 ? `${p.stock} en stock` : "Rupture de stock"}
          </p>
          <p className="z-detail-description">{p.description}</p>
          <button
            className="z-button"
            disabled={p.stock <= 0 || limit}
            onClick={() => {
              add({ id: p.id, name: p.name, price: Number(p.price), image_url: p.image_url });
              toast.success("Ajouté au panier");
            }}
          >
            <ShoppingBag size={20} />{" "}
            {p.stock <= 0 ? "Épuisé" : limit ? "Quantité maximale" : "Ajouter au panier"}
            <ArrowRight size={19} />
          </button>
          <button
            className="z-button z-button-outline"
            type="button"
            aria-pressed={saved.includes(p.id)}
            onClick={() => toggleSaved(p.id)}
          >
            <Heart size={18} fill={saved.includes(p.id) ? "currentColor" : "none"} />
            {saved.includes(p.id) ? "Retirer des favoris" : "Ajouter aux favoris"}
          </button>
          <Link to="/cart" className="z-button z-button-outline">
            Voir mon panier
          </Link>
          <div className="z-detail-promises">
            <span>
              <Truck size={20} /> Livraison partout au Maroc
            </span>
            <span>
              <Wallet size={20} /> Paiement à la livraison
            </span>
          </div>
        </div>
      </section>
      {related.length > 0 && (
        <section className="z-section">
          <div className="z-section-heading">
            <h2>Dans le même univers.</h2>
          </div>
          <div className="z-product-grid">
            {related.map((p) => (
              <ProductCard key={p.id} p={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

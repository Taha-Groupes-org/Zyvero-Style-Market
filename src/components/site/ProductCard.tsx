import { Link } from "@tanstack/react-router";
import { Plus, ImageOff, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { formatMAD, useCart } from "@/lib/cart";

type P = {
  id: string;
  name: string;
  slug: string;
  price: number;
  compare_at_price: number | null;
  image_url: string | null;
  stock: number;
  categories?: { name: string } | null;
};
export function ProductCard({ p, delay = 0 }: { p: P; delay?: number }) {
  const { add, items } = useCart();
  const qty = items.find((i) => i.id === p.id)?.qty ?? 0;
  const soldOut = p.stock <= 0;
  const atLimit = qty >= Math.min(p.stock, 20);
  const discount = Number(p.compare_at_price) > Number(p.price);
  return (
    <article
      className="z-product-card z-entry"
      style={{ animationDelay: `${Math.min(delay, 240)}ms` }}
    >
      <Link
        to="/product/$slug"
        params={{ slug: p.slug }}
        className="z-product-image"
        aria-label={p.name}
      >
        {p.image_url ? (
          <img src={p.image_url} loading="lazy" width={600} height={720} alt={p.name} />
        ) : (
          <div className="z-no-image">
            <ImageOff size={30} />
            <span>Image indisponible</span>
          </div>
        )}
        {soldOut ? (
          <span className="z-product-badge">Épuisé</span>
        ) : discount ? (
          <span className="z-product-badge z-offer">Offre</span>
        ) : null}
      </Link>
      <div className="z-product-info">
        <span className="z-product-category">{p.categories?.name}</span>
        <Link to="/product/$slug" params={{ slug: p.slug }}>
          <h3>{p.name}</h3>
        </Link>
        <div className="z-price">
          <strong>{formatMAD(Number(p.price))}</strong>
          {discount && <del>{formatMAD(Number(p.compare_at_price))}</del>}
        </div>
      </div>
      <button
        type="button"
        className="z-button z-button-card"
        disabled={soldOut || atLimit}
        onClick={() => {
          add({ id: p.id, name: p.name, price: Number(p.price), image_url: p.image_url });
          toast.success(`${p.name} ajouté au panier`);
        }}
      >
        {soldOut ? (
          "Épuisé"
        ) : atLimit ? (
          "Quantité maximale"
        ) : (
          <>
            <ShoppingBag size={16} /> Ajouter <Plus size={16} />
          </>
        )}
      </button>
    </article>
  );
}

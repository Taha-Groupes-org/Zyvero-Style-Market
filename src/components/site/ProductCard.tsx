import { Link } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { formatMAD, useCart } from "@/lib/cart";

type P = {
  id: string;
  name: string;
  slug: string;
  price: number;
  compare_at_price: number | null;
  image_url: string | null;
  categories?: { name: string } | null;
};

export function ProductCard({ p, delay = 0 }: { p: P; delay?: number }) {
  const { add } = useCart();
  return (
    <div className="reveal group" style={{ transitionDelay: `${delay}ms` }}>
      <Link to="/product/$slug" params={{ slug: p.slug }} className="relative block overflow-hidden bg-card">
        <img
          src={p.image_url ?? "/images/aviator.jpg"}
          alt={p.name}
          loading="lazy"
          width={800}
          height={1000}
          className="aspect-[4/5] w-full object-cover transition-transform duration-[1.4s] ease-out group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-fade opacity-0 transition-opacity duration-700 group-hover:opacity-100" />
        {p.compare_at_price && Number(p.compare_at_price) > Number(p.price) && (
          <span className="absolute top-4 left-4 bg-primary px-3 py-1 text-[10px] font-bold tracking-[0.2em] text-primary-foreground uppercase">
            Offre
          </span>
        )}
        <button
          onClick={(e) => {
            e.preventDefault();
            add({ id: p.id, name: p.name, price: Number(p.price), image_url: p.image_url });
            toast.success(`${p.name} ajouté au panier`);
          }}
          className="absolute right-4 bottom-4 flex h-12 w-12 translate-y-6 items-center justify-center rounded-full bg-primary text-primary-foreground opacity-0 shadow-gold transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100 hover:scale-110"
          aria-label="Ajouter au panier"
        >
          <Plus className="h-5 w-5" />
        </button>
      </Link>
      <div className="mt-4 flex items-start justify-between gap-4">
        <div>
          <p className="text-[10px] tracking-[0.3em] text-muted-foreground uppercase">{p.categories?.name}</p>
          <h3 className="mt-1 text-xl">{p.name}</h3>
        </div>
        <div className="text-right text-sm">
          <p className="text-primary">{formatMAD(Number(p.price))}</p>
          {p.compare_at_price && (
            <p className="text-muted-foreground line-through">{formatMAD(Number(p.compare_at_price))}</p>
          )}
        </div>
      </div>
    </div>
  );
}

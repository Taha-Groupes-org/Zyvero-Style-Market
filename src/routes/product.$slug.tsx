import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { ArrowLeft } from "lucide-react";
import { productsQuery } from "@/lib/store";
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
  const { data: products = [], isLoading } = useQuery(productsQuery());
  const { add } = useCart();
  const p = products.find((x) => x.slug === slug);

  if (isLoading) return <div className="pt-44 text-center text-muted-foreground">Chargement…</div>;
  if (!p)
    return (
      <div className="pt-44 pb-28 text-center">
        <p className="text-3xl">Produit introuvable</p>
        <Link to="/shop" className="mt-6 inline-block text-primary">Retour à la boutique</Link>
      </div>
    );

  return (
    <div className="mx-auto grid max-w-7xl gap-14 px-6 pt-40 pb-28 md:grid-cols-2">
      <div className="overflow-hidden animate-in fade-in zoom-in-95 duration-1000">
        <img src={p.image_url ?? "/images/aviator.jpg"} alt={p.name} width={800} height={1000} className="aspect-[4/5] w-full object-cover transition-transform duration-[2s] hover:scale-105" />
      </div>
      <div className="flex flex-col justify-center">
        <Link to="/shop" className="mb-8 inline-flex items-center gap-2 text-xs tracking-[0.2em] text-muted-foreground uppercase hover:text-primary">
          <ArrowLeft className="h-4 w-4" /> Boutique
        </Link>
        <p className="animate-fade-up text-xs tracking-[0.4em] text-primary uppercase">{p.categories?.name}</p>
        <h1 className="mt-4 animate-fade-up text-6xl [animation-delay:100ms]">{p.name}</h1>
        <div className="mt-6 flex animate-fade-up items-baseline gap-4 [animation-delay:200ms]">
          <span className="text-3xl text-primary">{formatMAD(Number(p.price))}</span>
          {p.compare_at_price && <span className="text-muted-foreground line-through">{formatMAD(Number(p.compare_at_price))}</span>}
        </div>
        <p className="mt-8 animate-fade-up leading-relaxed text-foreground/75 [animation-delay:300ms]">{p.description}</p>
        <p className="mt-4 text-sm text-muted-foreground">{p.stock > 0 ? `${p.stock} en stock` : "Rupture de stock"}</p>
        <button
          disabled={p.stock <= 0}
          onClick={() => {
            add({ id: p.id, name: p.name, price: Number(p.price), image_url: p.image_url });
            toast.success("Ajouté au panier");
          }}
          className="mt-10 animate-fade-up bg-gold py-5 text-sm font-semibold tracking-[0.3em] text-primary-foreground uppercase shadow-gold transition-all duration-500 [animation-delay:400ms] hover:bg-right disabled:opacity-40"
        >
          Ajouter au panier
        </button>
        <p className="mt-6 text-xs tracking-[0.2em] text-muted-foreground uppercase">Paiement à la livraison · Livraison partout au Maroc</p>
      </div>
    </div>
  );
}

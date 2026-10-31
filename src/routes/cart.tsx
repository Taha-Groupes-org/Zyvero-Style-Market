import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { Minus, Plus, Trash2, CheckCircle2 } from "lucide-react";
import { formatMAD, useCart } from "@/lib/cart";
import { placeOrder } from "@/lib/orders.functions";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "Panier & commande — Zyvéro" },
      { name: "description", content: "Finalisez votre commande Zyvéro, paiement à la livraison." },
      { property: "og:title", content: "Panier Zyvéro" },
      { property: "og:description", content: "Finalisez votre commande Zyvéro." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CartPage,
});

const field = "w-full border border-input bg-transparent px-4 py-3 text-sm outline-none transition-colors focus:border-primary";

function CartPage() {
  const { items, setQty, remove, total, clear } = useCart();
  const submit = useServerFn(placeOrder);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    try {
      const res = await submit({
        data: {
          name: String(f.get("name")),
          email: String(f.get("email")),
          phone: String(f.get("phone")),
          city: String(f.get("city")),
          address: String(f.get("address")),
          notes: String(f.get("notes") || ""),
          items: items.map((i) => ({ id: i.id, qty: i.qty })),
        },
      });
      setDone(res.orderNumber);
      clear();
    } catch {
      toast.error("Vérifiez vos informations et réessayez.");
    } finally {
      setBusy(false);
    }
  }

  if (done)
    return (
      <div className="mx-auto max-w-xl px-6 pt-48 pb-32 text-center">
        <CheckCircle2 className="mx-auto h-16 w-16 animate-in zoom-in text-primary duration-700" />
        <h1 className="mt-8 animate-fade-up text-5xl">Merci !</h1>
        <p className="mt-4 text-muted-foreground">Votre commande <span className="text-primary">{done}</span> est confirmée. Nous vous appelons pour la livraison.</p>
        <Link to="/shop" className="mt-10 inline-block text-sm tracking-[0.3em] text-primary uppercase">Continuer</Link>
      </div>
    );

  return (
    <div className="mx-auto max-w-7xl px-6 pt-44 pb-28">
      <h1 className="animate-fade-up text-6xl">Panier</h1>
      {items.length === 0 ? (
        <div className="mt-12">
          <p className="text-muted-foreground">Votre panier est vide.</p>
          <Link to="/shop" className="mt-6 inline-block text-primary">Découvrir la boutique</Link>
        </div>
      ) : (
        <div className="mt-12 grid gap-14 lg:grid-cols-[1fr_420px]">
          <div className="divide-y divide-border border-y border-border">
            {items.map((i) => (
              <div key={i.id} className="flex animate-in fade-in slide-in-from-left-4 items-center gap-6 py-6">
                <img src={i.image_url ?? "/images/aviator.jpg"} alt={i.name} className="h-28 w-24 object-cover" />
                <div className="flex-1">
                  <p className="text-xl font-display">{i.name}</p>
                  <p className="text-sm text-primary">{formatMAD(i.price)}</p>
                </div>
                <div className="flex items-center border border-border">
                  <button className="p-2 hover:text-primary" onClick={() => setQty(i.id, i.qty - 1)} aria-label="Moins"><Minus className="h-4 w-4" /></button>
                  <span className="w-8 text-center text-sm">{i.qty}</span>
                  <button className="p-2 hover:text-primary" onClick={() => setQty(i.id, i.qty + 1)} aria-label="Plus"><Plus className="h-4 w-4" /></button>
                </div>
                <button onClick={() => remove(i.id)} className="p-2 text-muted-foreground hover:text-destructive" aria-label="Retirer"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
          <form onSubmit={onSubmit} className="space-y-4 border border-border bg-card p-8">
            <h2 className="text-3xl">Livraison</h2>
            <input name="name" required minLength={2} placeholder="Nom complet" className={field} />
            <input name="email" type="email" required placeholder="Email" className={field} />
            <input name="phone" required minLength={6} placeholder="Téléphone" className={field} />
            <input name="city" required placeholder="Ville" className={field} />
            <input name="address" required minLength={5} placeholder="Adresse" className={field} />
            <textarea name="notes" placeholder="Note (optionnel)" rows={2} className={field} />
            <div className="border border-primary/40 p-4 text-sm">
              <p className="font-semibold text-primary">Paiement à la livraison</p>
              <p className="text-muted-foreground">Vous payez en espèces à la réception.</p>
            </div>
            <div className="flex justify-between border-t border-border pt-4 text-lg">
              <span>Total</span>
              <span className="text-primary">{formatMAD(total)}</span>
            </div>
            <button disabled={busy} className="w-full bg-gold py-4 text-sm font-semibold tracking-[0.3em] text-primary-foreground uppercase shadow-gold transition-all hover:bg-right disabled:opacity-50">
              {busy ? "Envoi…" : "Confirmer la commande"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

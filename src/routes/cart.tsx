import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import {
  Minus,
  Plus,
  Trash2,
  CheckCircle2,
  ShoppingBag,
  ImageOff,
  Wallet,
  ArrowRight,
} from "lucide-react";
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

function CartPage() {
  const { items, setQty, remove, total, clear } = useCart();
  const submit = useServerFn(placeOrder);
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (busy || items.length === 0) return;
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
      void qc.invalidateQueries({ queryKey: ["products"] });
    } catch {
      toast.error("Vérifiez vos informations et les quantités disponibles, puis réessayez.");
    } finally {
      setBusy(false);
    }
  }

  if (done)
    return (
      <div className="z-container z-state z-order-success">
        <CheckCircle2 size={54} />
        <h1>Merci !</h1>
        <p>
          Votre commande <strong>{done}</strong> a été enregistrée. Nous vous appelons pour la
          livraison.
        </p>
        <Link to="/shop" className="z-button">
          Continuer mes achats <ArrowRight size={18} />
        </Link>
      </div>
    );
  return (
    <div className="z-container z-page">
      <div className="z-breadcrumb">
        <Link to="/">Accueil</Link>
        <span>/</span>Panier
      </div>
      <div className="z-page-heading z-entry">
        <p className="z-kicker">Votre sélection</p>
        <h1>Mon panier.</h1>
        <p>{items.reduce((n, i) => n + i.qty, 0)} article(s)</p>
      </div>
      {!items.length ? (
        <div className="z-state">
          <ShoppingBag size={44} />
          <h2>Votre panier est vide.</h2>
          <p>Découvrez les pièces de la collection Zyvéro.</p>
          <Link to="/shop" className="z-button">
            Explorer la boutique <ArrowRight size={18} />
          </Link>
        </div>
      ) : (
        <div className="z-cart-layout">
          <div className="z-cart-list">
            <h2>Articles</h2>
            {items.map((i) => (
              <article className="z-cart-item" key={i.id}>
                <div className="z-cart-image">
                  {i.image_url ? (
                    <img src={i.image_url} alt={i.name} loading="lazy" decoding="async" />
                  ) : (
                    <div className="z-no-image">
                      <ImageOff size={24} />
                    </div>
                  )}
                </div>
                <div className="z-cart-item-info">
                  <h3>{i.name}</h3>
                  <p>{formatMAD(i.price)}</p>
                  <div className="z-stepper">
                    <button
                      type="button"
                      disabled={busy || i.qty <= 1}
                      onClick={() => setQty(i.id, i.qty - 1)}
                      aria-label={`Diminuer la quantité de ${i.name}`}
                    >
                      <Minus size={16} />
                    </button>
                    <span>{i.qty}</span>
                    <button
                      type="button"
                      disabled={busy || i.qty >= 20}
                      onClick={() => setQty(i.id, i.qty + 1)}
                      aria-label={`Augmenter la quantité de ${i.name}`}
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                </div>
                <div className="z-cart-item-end">
                  <strong>{formatMAD(i.price * i.qty)}</strong>
                  <button
                    type="button"
                    className="z-icon-button"
                    disabled={busy}
                    onClick={() => remove(i.id)}
                    aria-label={`Retirer ${i.name}`}
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </article>
            ))}
            <Link to="/shop" className="z-text-link">
              Continuer mes achats <ArrowRight size={17} />
            </Link>
          </div>
          <form onSubmit={onSubmit} className="z-checkout">
            <h2>Livraison</h2>
            <label className="z-field">
              Nom complet
              <input
                name="name"
                autoComplete="name"
                required
                minLength={2}
                maxLength={100}
                placeholder="Votre nom"
              />
            </label>
            <label className="z-field">
              E-mail
              <input
                name="email"
                type="email"
                autoComplete="email"
                required
                maxLength={255}
                placeholder="nom@exemple.com"
              />
            </label>
            <label className="z-field">
              Téléphone
              <input
                name="phone"
                type="tel"
                autoComplete="tel"
                required
                minLength={6}
                maxLength={30}
                placeholder="06…"
              />
            </label>
            <label className="z-field">
              Ville
              <input
                name="city"
                autoComplete="address-level2"
                required
                minLength={2}
                maxLength={80}
                placeholder="Votre ville"
              />
            </label>
            <label className="z-field">
              Adresse
              <input
                name="address"
                autoComplete="street-address"
                required
                minLength={5}
                maxLength={300}
                placeholder="Adresse de livraison"
              />
            </label>
            <label className="z-field">
              Note (optionnel)
              <textarea name="notes" rows={2} maxLength={500} />
            </label>
            <div className="z-payment">
              <Wallet size={23} />
              <div>
                <strong>Paiement à la livraison</strong>
                <p>Vous payez en espèces à la réception.</p>
              </div>
            </div>
            <div className="z-cart-total">
              <span>Total des articles</span>
              <strong>{formatMAD(total)}</strong>
            </div>
            <button type="submit" className="z-button" disabled={busy}>
              {busy ? "Envoi en cours…" : "Confirmer la commande"} <ArrowRight size={18} />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

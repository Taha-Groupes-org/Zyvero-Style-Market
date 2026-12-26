import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ShoppingBag, Menu, X, Search, ArrowUpRight, Heart } from "lucide-react";
import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart";
import { contentQuery } from "@/lib/store";

const links = [
  { to: "/", label: "Accueil" },
  { to: "/shop", label: "Boutique" },
  { to: "/about", label: "La maison" },
] as const;

export function Header() {
  const { count, saved } = useCart();
  const { data: content } = useQuery(contentQuery());
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, []);
  return (
    <header className="z-header">
      <a className="z-skip" href="#main-content">
        Aller au contenu
      </a>
      <div className="z-announcement">
        {content?.announcement || "Zyvéro · Maison d’accessoires"}
      </div>
      <nav className="z-container z-nav" aria-label="Navigation principale">
        <Link to="/" className="z-logo" onClick={() => setOpen(false)}>
          ZYVÉRO<span>STYLE MARKET</span>
        </Link>
        <div className="z-nav-links">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              activeOptions={{ exact: l.to === "/" }}
              activeProps={{ className: "z-nav-active" }}
            >
              {l.label}
            </Link>
          ))}
        </div>
        <div className="z-nav-actions">
          <Link
            to="/shop"
            search={{}}
            className="z-icon-button"
            aria-label="Rechercher"
            onClick={() => setOpen(false)}
          >
            <Search size={21} />
          </Link>
          <Link
            to="/shop"
            search={{ fav: true }}
            className="z-icon-button z-favorite-nav"
            aria-label={`Favoris, ${saved.length} articles`}
            onClick={() => setOpen(false)}
          >
            <Heart size={21} />
            {saved.length > 0 && <span className="z-favorite-count">{saved.length}</span>}
          </Link>
          <Link
            to="/cart"
            className="z-bag"
            aria-label={`Panier, ${count} articles`}
            onClick={() => setOpen(false)}
          >
            <ShoppingBag size={19} />
            <span className="z-bag-label">Panier</span>
            <span className="z-count">{count}</span>
          </Link>
          <button
            className="z-icon-button z-mobile-toggle"
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
            aria-expanded={open}
            aria-controls="z-mobile-menu"
          >
            {open ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </nav>
      {open && (
        <nav id="z-mobile-menu" aria-label="Navigation mobile" className="z-mobile-menu">
          {links.map((l) => (
            <Link key={l.to} to={l.to} onClick={() => setOpen(false)}>
              {l.label}
              <ArrowUpRight size={18} />
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}

export function Footer() {
  return (
    <footer className="z-footer">
      <div className="z-container z-footer-grid">
        <div>
          <Link to="/" className="z-logo">
            ZYVÉRO<span>STYLE MARKET</span>
          </Link>
          <p>Lunettes, bracelets et accessoires de style.</p>
        </div>
        <div>
          <h2>Explorer</h2>
          {links.map((l) => (
            <Link key={l.to} to={l.to}>
              {l.label}
            </Link>
          ))}
        </div>
        <div>
          <h2>Votre commande</h2>
          <Link to="/cart">Mon panier</Link>
          <p>
            Livraison partout au Maroc
            <br />
            Paiement à la livraison
          </p>
        </div>
      </div>
      <div className="z-container z-footer-bottom">
        © {new Date().getFullYear()} Zyvéro Style Market. Tous droits réservés.
      </div>
    </footer>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { categoriesQuery, contentQuery, productsQuery } from "@/lib/store";
import { ProductCard } from "@/components/site/ProductCard";
import { useReveal } from "@/hooks/use-reveal";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Zyvéro — Lunettes, bracelets & accessoires de style" },
      { name: "description", content: "Découvrez Zyvéro : lunettes signature, bracelets et accessoires façonnés pour briller." },
      { property: "og:title", content: "Zyvéro — Maison d'accessoires" },
      { property: "og:description", content: "Lunettes, bracelets et accessoires de style. Paiement à la livraison." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

const catImages: Record<string, string> = {
  lunettes: "/images/cateye.jpg",
  bracelets: "/images/bracelet.jpg",
  accessoires: "/images/ring.jpg",
};

function Home() {
  const { data: products = [] } = useQuery(productsQuery());
  const { data: categories = [] } = useQuery(categoriesQuery());
  const { data: content } = useQuery(contentQuery());
  useReveal([products.length, categories.length]);
  const featured = products.filter((p) => p.is_featured).slice(0, 4);

  return (
    <>
      <section className="relative flex h-screen min-h-[640px] items-end overflow-hidden">
        <img src="/images/hero.jpg" alt="Zyvéro" width={1600} height={1008} className="absolute inset-0 h-full w-full animate-slow-zoom object-cover" />
        <div className="absolute inset-0 bg-fade" />
        <div className="relative mx-auto w-full max-w-7xl px-6 pb-24">
          <p className="animate-fade-up text-xs tracking-[0.5em] text-primary uppercase">Collection Automne 2026</p>
          <h1 className="mt-6 max-w-4xl animate-fade-up text-6xl leading-[0.95] [animation-delay:150ms] md:text-8xl">
            {content?.hero_title ?? "Voir le monde autrement"}
          </h1>
          <p className="mt-6 max-w-lg animate-fade-up text-lg text-foreground/75 [animation-delay:300ms]">
            {content?.hero_subtitle}
          </p>
          <Link
            to="/shop"
            className="group mt-10 inline-flex animate-fade-up items-center gap-4 bg-gold px-10 py-4 text-sm font-semibold tracking-[0.25em] text-primary-foreground uppercase shadow-gold transition-all duration-500 [animation-delay:450ms] hover:gap-6 hover:bg-right"
          >
            Découvrir <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-28">
        <div className="reveal flex items-end justify-between">
          <h2 className="text-5xl md:text-6xl">Univers</h2>
          <Link to="/shop" className="text-sm tracking-[0.2em] text-primary uppercase hover:underline">Tout voir</Link>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {categories.map((c, i) => (
            <Link
              key={c.id}
              to="/shop"
              search={{ cat: c.slug }}
              className="reveal group relative block overflow-hidden"
              style={{ transitionDelay: `${i * 120}ms` }}
            >
              <img src={catImages[c.slug] ?? "/images/aviator.jpg"} alt={c.name} loading="lazy" width={800} height={1000} className="aspect-[3/4] w-full object-cover transition-transform duration-[1.6s] group-hover:scale-110" />
              <div className="absolute inset-0 bg-fade" />
              <div className="absolute bottom-8 left-8">
                <h3 className="text-4xl">{c.name}</h3>
                <p className="mt-2 max-h-0 overflow-hidden text-sm text-muted-foreground opacity-0 transition-all duration-700 group-hover:max-h-10 group-hover:opacity-100">
                  {c.description}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-y border-border bg-card py-28">
        <div className="mx-auto max-w-7xl px-6">
          <h2 className="reveal text-5xl md:text-6xl">Pièces <em className="text-gold">signature</em></h2>
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((p, i) => (
              <ProductCard key={p.id} p={p} delay={i * 100} />
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-6 py-32 text-center">
        <p className="reveal font-display text-4xl leading-snug italic md:text-5xl">“{content?.about_text}”</p>
        <Link to="/about" className="reveal mt-10 inline-block text-sm tracking-[0.3em] text-primary uppercase hover:underline">
          Notre histoire
        </Link>
      </section>
    </>
  );
}

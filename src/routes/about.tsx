import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { contentQuery } from "@/lib/store";
import { ArrowRight } from "lucide-react";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "La Maison — Zyvéro" },
      { name: "description", content: "L'histoire et la vision de la maison Zyvéro." },
      { property: "og:title", content: "La Maison Zyvéro" },
      { property: "og:description", content: "L'histoire et la vision de Zyvéro." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: About,
});

function About() {
  const { data: content } = useQuery(contentQuery());
  return (
    <div className="z-container z-page">
      <div className="z-breadcrumb">
        <Link to="/">Accueil</Link>
        <span>/</span>La maison
      </div>
      <section className="z-story z-section">
        <img
          src="/images/bracelet-640.webp"
          alt="Bracelet Zyvéro"
          decoding="async"
          width={640}
          height={1000}
        />
        <div className="z-entry">
          <p className="z-kicker">La maison Zyvéro</p>
          <h1>Le style se joue dans les détails.</h1>
          <p>{content?.about_text}</p>
          <p>
            Chaque monture, chaque maille est choisie pour sa présence : des pièces qui ne suivent
            pas la tendance, elles la posent.
          </p>
          <Link to="/shop" className="z-button">
            Découvrir la boutique <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </div>
  );
}

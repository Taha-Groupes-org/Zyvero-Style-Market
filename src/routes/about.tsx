import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { contentQuery } from "@/lib/store";
import { useReveal } from "@/hooks/use-reveal";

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
  useReveal([content]);
  return (
    <div className="mx-auto max-w-5xl px-6 pt-44 pb-28">
      <h1 className="animate-fade-up text-6xl md:text-8xl">La <em className="text-gold">Maison</em></h1>
      <div className="mt-16 grid items-center gap-12 md:grid-cols-2">
        <img src="/images/bracelet.jpg" alt="Atelier Zyvéro" loading="lazy" width={800} height={1000} className="reveal aspect-[4/5] w-full object-cover" />
        <div className="reveal space-y-6 text-lg leading-relaxed text-foreground/80">
          <p>{content?.about_text}</p>
          <p>Chaque monture, chaque maille est choisie pour sa présence : des pièces qui ne suivent pas la tendance, elles la posent.</p>
        </div>
      </div>
    </div>
  );
}

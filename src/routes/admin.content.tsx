import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/admin/content")({ component: AdminContent });

const fields = [
  ["hero_title", "Titre principal (accueil)"],
  ["hero_subtitle", "Sous-titre (accueil)"],
  ["announcement", "Bandeau d'annonce"],
  ["about_text", "Texte « La Maison »"],
] as const;

function AdminContent() {
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ["admin", "content"],
    queryFn: async () => Object.fromEntries(((await supabase.from("site_content").select("*")).data ?? []).map((r) => [r.key, r.value])) as Record<string, string>,
  });

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const rows = fields.map(([key]) => ({ key, value: String(f.get(key) ?? "") }));
    const { error } = await supabase.from("site_content").upsert(rows);
    if (error) { toast.error(error.message); return; }
    toast.success("Contenu publié");
    qc.invalidateQueries({ queryKey: ["site_content"] });
    qc.invalidateQueries({ queryKey: ["admin", "content"] });
  }

  if (!data) return null;
  return (
    <div className="max-w-2xl">
      <h1 className="text-4xl">Contenu du site</h1>
      <form onSubmit={save} className="mt-8 space-y-5">
        {fields.map(([key, label]) => (
          <label key={key} className="block text-xs tracking-[0.15em] text-muted-foreground uppercase">
            {label}
            <textarea name={key} defaultValue={data[key] ?? ""} rows={key === "about_text" ? 4 : 2} className="mt-2 w-full border border-input bg-transparent px-3 py-2 text-sm normal-case tracking-normal text-foreground outline-none focus:border-primary" />
          </label>
        ))}
        <button className="bg-gold px-8 py-3 text-xs font-semibold tracking-[0.2em] text-primary-foreground uppercase">Enregistrer</button>
      </form>
    </div>
  );
}

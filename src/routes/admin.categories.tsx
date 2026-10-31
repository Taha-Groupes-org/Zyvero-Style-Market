import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/admin/categories")({ component: AdminCategories });

const field = "border border-input bg-transparent px-3 py-2 text-sm outline-none focus:border-primary";
const slugify = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

function AdminCategories() {
  const qc = useQueryClient();
  const { data: cats = [] } = useQuery({
    queryKey: ["admin", "categories"],
    queryFn: async () => (await supabase.from("categories").select("*").order("sort_order")).data ?? [],
  });
  const refresh = () => { qc.invalidateQueries({ queryKey: ["admin"] }); qc.invalidateQueries({ queryKey: ["categories"] }); };

  async function add(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const name = String(f.get("name")).trim();
    if (!name) return;
    const { error } = await supabase.from("categories").insert({ name, slug: slugify(name), description: String(f.get("description") || ""), sort_order: cats.length + 1 });
    if (error) { toast.error(error.message); return; }
    form.reset();
    toast.success("Catégorie ajoutée");
    refresh();
  }
  async function update(id: string, patch: { name?: string; description?: string }) {
    const { error } = await supabase.from("categories").update(patch).eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.success("Enregistré");
    refresh();
  }
  async function del(id: string) {
    if (!confirm("Supprimer cette catégorie ? Les produits resteront sans catégorie.")) return;
    const { error } = await supabase.from("categories").delete().eq("id", id);
    if (error) { toast.error(error.message); return; }
    refresh();
  }

  return (
    <div>
      <h1 className="text-4xl">Catégories</h1>
      <form onSubmit={add} className="mt-8 flex flex-wrap gap-3">
        <input name="name" placeholder="Nom" className={field} required />
        <input name="description" placeholder="Description" className={`${field} flex-1`} />
        <button className="bg-gold px-5 text-xs font-semibold tracking-[0.2em] text-primary-foreground uppercase">Ajouter</button>
      </form>
      <div className="mt-8 divide-y divide-border border border-border bg-card">
        {cats.map((c) => (
          <div key={c.id} className="flex flex-wrap items-center gap-3 p-4">
            <input defaultValue={c.name} onBlur={(e) => e.target.value !== c.name && update(c.id, { name: e.target.value })} className={field} />
            <input defaultValue={c.description ?? ""} onBlur={(e) => e.target.value !== (c.description ?? "") && update(c.id, { description: e.target.value })} className={`${field} flex-1`} />
            <button onClick={() => del(c.id)} className="p-2 hover:text-destructive" aria-label="Supprimer"><Trash2 className="h-4 w-4" /></button>
          </div>
        ))}
      </div>
    </div>
  );
}

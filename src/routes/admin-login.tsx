import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Lock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/admin-login")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Accès administrateur — Zyvéro" },
      { name: "description", content: "Espace privé réservé à l'administration Zyvéro." },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "Admin Zyvéro" },
      { property: "og:description", content: "Espace privé." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminLogin,
});

const field =
  "w-full rounded-lg border border-input bg-transparent px-4 py-3 text-sm outline-none focus:border-primary";

function AdminLogin() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "setup">("login");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email")).trim();
    const password = String(f.get("password"));
    setBusy(true);
    try {
      if (mode === "setup") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${window.location.origin}/admin-login` },
        });
        if (error) throw error;
        toast.success("Compte créé. Confirmez votre email puis connectez-vous.");
        setMode("login");
        return;
      }
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      const { data: ok } = await supabase.rpc("is_admin", { _user_id: data.user.id });
      if (!ok) {
        await supabase.auth.signOut();
        toast.error("Ce compte n'a pas accès à l'administration.");
        return;
      }
      navigate({ to: "/admin" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Échec de connexion");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-6">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-sm animate-fade-up space-y-5 rounded-2xl border border-border bg-card p-8 shadow-sm"
      >
        <Lock className="h-6 w-6 text-primary" />
        <p className="font-display text-3xl tracking-[0.2em] text-gold">ZYVÉRO</p>
        <h1 className="text-xl">
          {mode === "login" ? "Connexion administrateur" : "Créer le compte propriétaire"}
        </h1>
        <input
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="Email"
          className={field}
        />
        <input
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          placeholder="Mot de passe (8+ caractères)"
          className={field}
        />
        <button
          disabled={busy}
          className="w-full rounded-lg bg-gold py-3 text-sm font-semibold tracking-[0.25em] text-primary-foreground uppercase disabled:opacity-50"
        >
          {busy ? "…" : mode === "login" ? "Se connecter" : "Créer"}
        </button>
        <button
          type="button"
          onClick={() => setMode(mode === "login" ? "setup" : "login")}
          className="w-full text-xs text-muted-foreground hover:text-primary"
        >
          {mode === "login"
            ? "Première fois ? Créer le compte propriétaire"
            : "J'ai déjà un compte"}
        </button>
      </form>
    </div>
  );
}

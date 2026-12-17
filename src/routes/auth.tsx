import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { Button } from "@/components/ui/button";

const safeNext = (n: unknown) => (typeof n === "string" && n.startsWith("/") && !n.startsWith("//") ? n : "/admin/pricing");

export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>) => ({ next: typeof s["next"] === "string" ? (s["next"] as string) : undefined }),
  head: () => ({
    meta: [
      { title: "Staff sign in | CarTyres.ng" },
      { name: "description", content: "Sign in to manage CarTyres.ng prices." },
      { property: "og:title", content: "Staff sign in | CarTyres.ng" },
      { property: "og:description", content: "CarTyres.ng staff sign in." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const { next } = Route.useSearch();
  const router = useRouter();
  const go = (path: string) => router.history.push(path);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"in" | "up">("in");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (next) sessionStorage.setItem("auth-next", safeNext(next));
    const dest = () => safeNext(sessionStorage.getItem("auth-next") ?? next);
    supabase.auth.getSession().then(({ data }) => { if (data.session) go(dest()); });
    const { data: sub } = supabase.auth.onAuthStateChange((event) => { if (event === "SIGNED_IN") go(dest()); });
    return () => sub.subscription.unsubscribe();
  }, [next]); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setMsg(null);
    const res = mode === "in"
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/auth` } });
    setBusy(false);
    if (res.error) { setMsg(res.error.message); return; }
    if (mode === "up" && !res.data.session) { setMsg("Check your email to confirm your account, then sign in."); return; }
    go(safeNext(sessionStorage.getItem("auth-next") ?? next));
  };

  return (
    <div className="container-page max-w-md py-16">
      <h1 className="font-display text-3xl font-extrabold">Staff sign in</h1>
      <p className="mt-2 text-sm text-muted-foreground">For the CarTyres.ng team managing prices.</p>
      <Button type="button" variant="outline" className="mt-6 h-11 w-full"
        onClick={() => import.meta.env["VITE_INDEPENDENT_AUTH"] === "true" ? supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: window.location.origin + "/auth" } }) : lovable.auth.signInWithOAuth("google", { redirect_uri: `${window.location.origin}/auth` })}>
        Continue with Google
      </Button>
      <form onSubmit={submit} className="mt-6 space-y-3">
        <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" aria-label="Email" className="h-11 w-full rounded-md border border-border bg-background px-3" />
        <input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" aria-label="Password" className="h-11 w-full rounded-md border border-border bg-background px-3" />
        <Button type="submit" className="h-11 w-full" disabled={busy}>{mode === "in" ? "Sign in" : "Create account"}</Button>
      </form>
      {msg ? <p className="mt-3 text-sm text-destructive">{msg}</p> : null}
      <button type="button" className="mt-4 text-sm font-semibold text-primary" onClick={() => setMode(mode === "in" ? "up" : "in")}>
        {mode === "in" ? "New staff member? Create an account" : "Have an account? Sign in"}
      </button>
    </div>
  );
}

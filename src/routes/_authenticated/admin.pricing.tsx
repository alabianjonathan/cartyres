import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ExternalLink, Upload } from "lucide-react";
import { toast } from "sonner";
import readXlsxFile from "read-excel-file/browser";
import { getMyAccess, getPricingQueue, importPriceAuditFile, publishPrice } from "@/lib/admin-pricing.functions";
import { supabase } from "@/integrations/supabase/client";
import { naira } from "@/lib/format";
import { priceLabel, publicPrice } from "@/lib/pricing";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/admin/pricing")({
  head: () => ({ meta: [{ title: "Pricing review | CarTyres.ng staff" }, { name: "robots", content: "noindex" }] }),
  component: PricingAdmin,
});

type Row = Awaited<ReturnType<typeof getPricingQueue>>["rows"][number];
const FILTERS = ["Priority", "Priced low", "Priced high", "Mixed / within range", "Quote required", "Confirmed"] as const;
const signalMatch = (row: Row, f: (typeof FILTERS)[number]) =>
  f === "Priority" ? true
  : f === "Priced low" ? row.marketSignal.startsWith("Low")
  : f === "Priced high" ? row.marketSignal.startsWith("High")
  : f === "Mixed / within range" ? row.marketSignal.startsWith("Mixed")
  : f === "Quote required" ? row.marketSignal.startsWith("Quote")
  : row.priceStatus === "confirmed";

function priority(a: Row, b: Row) {
  const pa = a.marketSignal.startsWith("Low") && a.sources >= 2 ? 0 : a.marketSignal.startsWith("Low") ? 1 : 2;
  const pb = b.marketSignal.startsWith("Low") && b.sources >= 2 ? 0 : b.marketSignal.startsWith("Low") ? 1 : 2;
  if (pa !== pb) return pa - pb;
  return (b.gap ?? -Infinity) - (a.gap ?? -Infinity);
}

function PricingAdmin() {
  const access = useQuery({ queryKey: ["my-access"], queryFn: () => getMyAccess() });
  if (access.isLoading) return <div className="container-page py-16 text-muted-foreground">Checking access…</div>;
  if (!access.data?.isAdmin) {
    return (
      <div className="container-page max-w-xl py-16">
        <h1 className="font-display text-2xl font-extrabold">Staff access needed</h1>
        <p className="mt-2 text-muted-foreground">You're signed in{access.data?.email ? ` as ${access.data.email}` : ""}, but this account doesn't have pricing access yet. Ask the site owner to grant it.</p>
        <Button className="mt-4" variant="outline" onClick={() => supabase.auth.signOut().then(() => location.assign("/auth"))}>Sign out</Button>
      </div>
    );
  }
  return <Queue />;
}

function Queue() {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["pricing-queue"], queryFn: () => getPricingQueue() });
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("Priority");
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const rows = useMemo(() => (q.data?.rows ?? [])
    .filter((r) => signalMatch(r, filter))
    .filter((r) => !search || `${r.brand} ${r.size} ${r.name}`.toLowerCase().includes(search.toLowerCase()))
    .sort(priority), [q.data, filter, search]);

  const importMut = useMutation({
    mutationFn: async (file: File) => {
      const sheets = (await readXlsxFile(file)) as unknown as { sheet: string; data: unknown[][] }[];
      const get = async (name: string): Promise<unknown[][]> => sheets.find((x) => x.sheet === name)?.data ?? [];
      const d = await get("Price decisions"); const o = await get("Retail offers");
      if (!d.length) throw new Error("Couldn't find the “Price decisions” sheet");
      const c = (v: unknown) => (v === undefined || v === null ? null : typeof v === "number" ? v : String(v));
      return importPriceAuditFile({ data: {
        auditDate: new Date().toISOString().slice(0, 10),
        decisions: d.slice(1).map((r) => ({ listing: String(r[0] ?? ""), marketSignal: String(r[3] ?? ""), recommended: c(r[4]), observedLow: c(r[5]), observedHigh: c(r[6]), sources: c(r[7]), action: c(r[8]), url: c(r[9]) })),
        offers: o.slice(1).map((r) => ({ listing: String(r[0] ?? ""), source: c(r[1]), offer: c(r[2]), seller: c(r[3]), evidenceUrl: c(r[4]) })),
      } });
    },
    onSuccess: (r) => { toast.success(`Imported: ${r.matched} matched, ${r.offers} offers, ${r.issues} flagged`); qc.invalidateQueries({ queryKey: ["pricing-queue"] }); },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Import failed"),
  });

  const counts = (f: (typeof FILTERS)[number]) => (q.data?.rows ?? []).filter((r) => signalMatch(r, f)).length;

  return (
    <div className="container-page py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="eyebrow text-primary">Staff only</div>
          <h1 className="font-display text-3xl font-extrabold">Pricing review</h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">Competitor prices and recommended test prices are internal and never shown to customers. Enter the real selling price, confirm the stocked variant, then publish.</p>
        </div>
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-border px-4 py-2 text-sm font-semibold">
          <Upload className="h-4 w-4" /> {importMut.isPending ? "Importing…" : "Import audit (.xlsx)"}
          <input type="file" accept=".xlsx" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) importMut.mutate(f); e.target.value = ""; }} />
        </label>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button key={f} type="button" onClick={() => setFilter(f)}
            className={`rounded-full border px-3 py-1.5 text-sm font-semibold ${filter === f ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}>
            {f} <span className="opacity-70">({counts(f)})</span>
          </button>
        ))}
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search brand or size" aria-label="Search" className="ml-auto h-9 rounded-md border border-border bg-background px-3 text-sm" />
      </div>

      {q.isLoading ? <p className="mt-8 text-muted-foreground">Loading…</p> : q.isError ? <p className="mt-8 text-destructive">{String(q.error)}</p> : (
        <div className="mt-6 overflow-x-auto rounded-xl border border-border">
          <table className="w-full min-w-[960px] text-left text-sm">
            <thead className="bg-muted"><tr>
              <th className="p-3">Product</th><th className="p-3">Public price now</th><th className="p-3">Competitor range</th>
              <th className="p-3">Recommended test</th><th className="p-3">Sources</th><th className="p-3">Gap vs our max</th><th className="p-3"></th>
            </tr></thead>
            <tbody>
              {rows.map((r) => (
                <RowView key={r.productId} row={r} open={open === r.productId} onToggle={() => setOpen(open === r.productId ? null : r.productId)} />
              ))}
            </tbody>
          </table>
        </div>
      )}

      {q.data?.issues.length ? (
        <section className="mt-10">
          <h2 className="font-display text-xl font-bold">Rows needing review ({q.data.issues.length})</h2>
          <ul className="mt-3 divide-y divide-border rounded-xl border border-border text-sm">
            {q.data.issues.map((i, n) => <li key={n} className="p-3"><strong>{i.listing}</strong> · {i.sheet} — {i.reason}</li>)}
          </ul>
        </section>
      ) : <p className="mt-8 text-sm text-muted-foreground">No unmatched, duplicate or conflicting audit rows.</p>}
    </div>
  );
}

function RowView({ row, open, onToggle }: { row: Row; open: boolean; onToggle: () => void }) {
  const pub = publicPrice({ slug: row.slug, name: row.name, brand: { name: row.brand }, size: { display_name: row.size }, price_status: row.priceStatus, confirmed_price: row.confirmedPrice, stocked_variant: row.stockedVariant, variants: row.variants });
  return (
    <>
      <tr className="border-t border-border align-top">
        <td className="p-3"><Link to="/products/$slug" params={{ slug: row.slug }} className="font-semibold hover:text-primary">{row.brand} {row.size}</Link><div className="text-xs text-muted-foreground">{row.marketSignal}</div></td>
        <td className="p-3">{priceLabel(pub)}{row.priceStatus !== "confirmed" ? <div className="text-xs text-muted-foreground">old band {naira(row.legacyMin)}–{naira(row.legacyMax)} (hidden)</div> : null}</td>
        <td className="p-3">{row.observedLow ? `${naira(row.observedLow)} – ${naira(row.observedHigh ?? row.observedLow)}` : "—"}</td>
        <td className="p-3">{row.recommended ? naira(row.recommended) : "—"}</td>
        <td className="p-3">{row.sources}</td>
        <td className={`p-3 font-semibold ${row.gap && row.gap > 0 ? "text-success" : ""}`}>{row.gap === null ? "—" : `${row.gap > 0 ? "+" : ""}${naira(row.gap)}`}</td>
        <td className="p-3"><Button size="sm" variant={open ? "secondary" : "outline"} onClick={onToggle}>{open ? "Close" : "Review"}</Button></td>
      </tr>
      {open ? <tr className="border-t border-border bg-muted/30"><td colSpan={7} className="p-4"><Editor row={row} /></td></tr> : null}
    </>
  );
}

function Editor({ row }: { row: Row }) {
  const qc = useQueryClient();
  const initialMode = row.priceStatus === "confirmed" ? (row.variants.length > 1 ? "variants" : "fixed") : "quote";
  const [mode, setMode] = useState<"fixed" | "variants" | "quote">(initialMode);
  const [price, setPrice] = useState(row.confirmedPrice ? String(row.confirmedPrice) : "");
  const [stocked, setStocked] = useState(row.stockedVariant ?? "");
  const [variants, setVariants] = useState(row.variants.length ? row.variants.map((v) => ({ label: v.label, price: String(v.price) })) : [{ label: "", price: "" }, { label: "", price: "" }]);
  const toInt = (s: string) => { const n = Math.round(Number(s.replace(/[₦,\s]/g, ""))); return s.trim() && Number.isFinite(n) && n > 0 ? n : null; };

  const mut = useMutation({
    mutationFn: () => publishPrice({ data: {
      productId: row.productId, mode,
      price: mode === "fixed" ? toInt(price) : null,
      stockedVariant: mode === "quote" ? null : stocked.trim() || null,
      variants: mode === "variants" ? variants.flatMap((v) => { const p = toInt(v.price); return v.label.trim() && p ? [{ label: v.label.trim(), price: p }] : []; }) : [],
    } }),
    onSuccess: () => { toast.success("Published"); qc.invalidateQueries({ queryKey: ["pricing-queue"] }); },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Couldn't publish"),
  });

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
      <div className="space-y-3">
        <div className="flex gap-2">
          {(["fixed", "variants", "quote"] as const).map((m) => (
            <button key={m} type="button" onClick={() => setMode(m)} className={`rounded-md border px-3 py-1.5 text-sm font-semibold ${mode === m ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background"}`}>
              {m === "fixed" ? "Fixed price" : m === "variants" ? "Priced options" : "Quote only"}
            </button>
          ))}
        </div>
        {mode === "fixed" ? (
          <label className="block text-sm font-semibold">Selling price per tyre (₦)
            <input inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="e.g. 164000" className="mt-1 h-10 w-full rounded-md border border-border bg-background px-3 font-normal" />
            {row.recommended ? <button type="button" className="mt-1 text-xs font-semibold text-primary" onClick={() => setPrice(String(row.recommended))}>Use recommended test price ({naira(row.recommended)})</button> : null}
          </label>
        ) : null}
        {mode === "variants" ? (
          <div className="space-y-2">
            {variants.map((v, i) => (
              <div key={i} className="flex gap-2">
                <input value={v.label} onChange={(e) => setVariants(variants.map((x, j) => j === i ? { ...x, label: e.target.value } : x))} placeholder="Option (e.g. Runflat 94W)" aria-label="Option name" className="h-10 flex-1 rounded-md border border-border bg-background px-3" />
                <input value={v.price} inputMode="numeric" onChange={(e) => setVariants(variants.map((x, j) => j === i ? { ...x, price: e.target.value } : x))} placeholder="₦" aria-label="Option price" className="h-10 w-32 rounded-md border border-border bg-background px-3" />
              </div>
            ))}
            <button type="button" className="text-xs font-semibold text-primary" onClick={() => setVariants([...variants, { label: "", price: "" }])}>+ Add option</button>
          </div>
        ) : null}
        {mode !== "quote" ? (
          <label className="block text-sm font-semibold">Stocked variant confirmed (pattern, load/speed rating, year{row.brand === "Tokunbo" ? ", tread & condition" : ""})
            <input value={stocked} onChange={(e) => setStocked(e.target.value)} placeholder="e.g. Dunlop Grandtrek PT3 103H, 2025" className="mt-1 h-10 w-full rounded-md border border-border bg-background px-3 font-normal" />
          </label>
        ) : <p className="text-sm text-muted-foreground">Customers will see “Request current price” and a WhatsApp button.</p>}
        <Button onClick={() => mut.mutate()} disabled={mut.isPending}>{mut.isPending ? "Publishing…" : "Publish"}</Button>
        {row.confirmedAt ? <p className="text-xs text-muted-foreground">Last published {new Date(row.confirmedAt).toLocaleString("en-NG")}</p> : null}
      </div>
      <div>
        <div className="text-sm font-semibold">Retailer offers ({row.offers.length}) · audit {row.auditDate}</div>
        {row.actionNote ? <p className="mt-1 text-xs text-muted-foreground">{row.actionNote}</p> : null}
        <ul className="mt-2 divide-y divide-border rounded-md border border-border bg-background text-sm">
          {row.offers.length ? row.offers.map((o, i) => (
            <li key={i} className="flex items-center justify-between gap-2 p-2">
              <span>{o.source}{o.seller ? <span className="text-muted-foreground"> · {o.seller.slice(0, 60)}</span> : null}</span>
              <a href={o.evidence_url} target="_blank" rel="noopener noreferrer" className="inline-flex shrink-0 items-center gap-1 font-semibold text-primary">{naira(o.offer_price)} <ExternalLink className="h-3 w-3" /></a>
            </li>
          )) : <li className="p-2 text-muted-foreground">No offers found — get a supplier quote.</li>}
        </ul>
      </div>
    </div>
  );
}

import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

type Ctx = { supabase: any; userId: string };

async function assertAdmin({ supabase, userId }: Ctx) {
  const { data, error } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
  if (error) throw error;
  if (!data) throw new Error("Forbidden: staff access required");
}

export const getMyAccess = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    return { isAdmin: Boolean(data), email: (context.claims as { email?: string }).email ?? null };
  });

export const getPricingQueue = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context as Ctx);
    const db = context.supabase;
    const [audits, offers, issues] = await Promise.all([
      db.from("price_audits").select("product_id,audit_date,market_signal,recommended_price,observed_low,observed_high,sources,action_note,products(id,slug,name,price_status,confirmed_price,stocked_variant,price_confirmed_at,price_min,price_max,brands(name),tyre_sizes(display_name),product_variants(id,label,price,available))").limit(1000),
      db.from("price_audit_offers").select("product_id,source,offer_price,seller,evidence_url").limit(5000),
      db.from("price_audit_issues").select("sheet,listing,listing_url,reason,audit_date").order("created_at", { ascending: false }).limit(500),
    ]);
    for (const r of [audits, offers, issues]) if (r.error) throw r.error;
    const offersBy = new Map<string, { source: string; offer_price: number; seller: string | null; evidence_url: string }[]>();
    for (const o of offers.data ?? []) {
      const list = offersBy.get(o.product_id) ?? [];
      list.push({ source: o.source, offer_price: Number(o.offer_price), seller: o.seller, evidence_url: o.evidence_url });
      offersBy.set(o.product_id, list);
    }
    const rows = (audits.data ?? []).map((a: any) => {
      const p = a.products;
      const list = (offersBy.get(a.product_id) ?? []).sort((x, y) => x.offer_price - y.offer_price);
      const variants = (p.product_variants ?? []) as { id: string; label: string; price: number; available: boolean }[];
      // "Current maximum" = confirmed max if any, else legacy listed max.
      const confirmedMax = variants.length ? Math.max(...variants.map((v) => v.price)) : p.confirmed_price;
      const currentMax = p.price_status === "confirmed" && confirmedMax ? confirmedMax : p.price_max;
      const lowest = list[0]?.offer_price ?? (a.observed_low ? Number(a.observed_low) : null);
      return {
        productId: p.id, slug: p.slug, name: p.name, brand: p.brands.name, size: p.tyre_sizes.display_name,
        priceStatus: p.price_status as string, confirmedPrice: p.confirmed_price as number | null, stockedVariant: p.stocked_variant as string | null,
        confirmedAt: p.price_confirmed_at as string | null, legacyMin: p.price_min as number, legacyMax: p.price_max as number,
        variants, marketSignal: a.market_signal as string, recommended: a.recommended_price as number | null,
        observedLow: a.observed_low ? Number(a.observed_low) : null, observedHigh: a.observed_high ? Number(a.observed_high) : null,
        sources: a.sources as number, actionNote: a.action_note as string | null, auditDate: a.audit_date as string,
        offers: list, gap: lowest !== null && currentMax ? Math.round(lowest - currentMax) : null,
      };
    });
    return { rows, issues: issues.data ?? [] };
  });

export const publishPrice = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    productId: z.string().uuid(),
    mode: z.enum(["fixed", "variants", "quote"]),
    price: z.number().int().positive().max(50_000_000).nullable(),
    stockedVariant: z.string().trim().min(1, "Confirm the stocked variant").max(200).nullable(),
    variants: z.array(z.object({ label: z.string().trim().min(1).max(60), price: z.number().int().positive().max(50_000_000) })).max(10),
  }).superRefine((v, ctx) => {
    if (v.mode === "fixed" && !v.price) ctx.addIssue({ code: "custom", message: "Enter the selling price" });
    if (v.mode === "variants" && v.variants.length < 2) ctx.addIssue({ code: "custom", message: "Add at least two priced options" });
    if (v.mode !== "quote" && !v.stockedVariant) ctx.addIssue({ code: "custom", message: "Confirm the stocked variant" });
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context as Ctx);
    const db = context.supabase;
    const { error: delErr } = await db.from("product_variants").delete().eq("product_id", data.productId);
    if (delErr) throw delErr;
    if (data.mode === "variants") {
      const { error } = await db.from("product_variants").insert(data.variants.map((v) => ({ product_id: data.productId, label: v.label, price: v.price })));
      if (error) throw error;
    }
    const { error } = await db.from("products").update({
      price_status: data.mode === "quote" ? "quote" : "confirmed",
      confirmed_price: data.mode === "fixed" ? data.price : null,
      stocked_variant: data.mode === "quote" ? null : data.stockedVariant,
      price_confirmed_at: new Date().toISOString(),
      price_confirmed_by: context.userId,
      updated_at: new Date().toISOString(),
    }).eq("id", data.productId);
    if (error) throw error;
    return { ok: true };
  });

const cell = z.union([z.string(), z.number(), z.null()]).optional();
export const importPriceAuditFile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    auditDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    decisions: z.array(z.object({ listing: z.string().max(200), marketSignal: z.string().max(80), recommended: cell, observedLow: cell, observedHigh: cell, sources: cell, action: cell, url: cell })).max(5000),
    offers: z.array(z.object({ listing: z.string().max(200), source: cell, offer: cell, seller: cell, evidenceUrl: cell })).max(20000),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context as Ctx);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { applyPriceAudit } = await import("./price-audit-apply.server");
    const res = await applyPriceAudit(supabaseAdmin, data.auditDate, data.decisions, data.offers);
    return { matched: res.matched, written: res.written, skippedOlder: res.skippedOlder, offers: res.offers, issues: res.issues.length };
  });

import type { SupabaseClient } from "@supabase/supabase-js";
import { planImport, type AuditDecisionRow, type AuditOfferRow } from "./price-audit-import";

// Applies a planned audit with a privileged client. Writes audit tables only.
export async function applyPriceAudit(db: SupabaseClient, auditDate: string, decisions: AuditDecisionRow[], offers: AuditOfferRow[]) {
  const catalogue: { id: string; slug: string; brand: string; size: string }[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db.from("products").select("id,slug,brand:brands(name),size:tyre_sizes(display_name)").range(from, from + 999);
    if (error) throw error;
    for (const r of (data ?? []) as unknown as { id: string; slug: string; brand: { name: string }; size: { display_name: string } }[])
      catalogue.push({ id: r.id, slug: r.slug, brand: r.brand.name, size: r.size.display_name });
    if (!data || data.length < 1000) break;
  }
  const plan = planImport(decisions, offers, catalogue);

  const { data: existing, error: e0 } = await db.from("price_audits").select("product_id,audit_date");
  if (e0) throw e0;
  const newer = new Set((existing ?? []).filter((r) => r.audit_date > auditDate).map((r) => r.product_id));
  const audits = plan.audits.filter((a) => !newer.has(a.product_id)).map((a) => ({ ...a, audit_date: auditDate, imported_at: new Date().toISOString() }));
  const offersToWrite = plan.offers.filter((o) => !newer.has(o.product_id));

  for (let i = 0; i < audits.length; i += 200) {
    const { error } = await db.from("price_audits").upsert(audits.slice(i, i + 200), { onConflict: "product_id" });
    if (error) throw error;
  }
  for (let i = 0; i < offersToWrite.length; i += 200) {
    const { error } = await db.from("price_audit_offers").upsert(offersToWrite.slice(i, i + 200), { onConflict: "product_id,evidence_url,offer_price", ignoreDuplicates: true });
    if (error) throw error;
  }
  if (plan.issues.length) {
    const { error } = await db.from("price_audit_issues").upsert(plan.issues.map((x) => ({ ...x, audit_date: auditDate })), { onConflict: "audit_date,sheet,listing,reason", ignoreDuplicates: true });
    if (error) throw error;
  }
  return { matched: plan.audits.length, written: audits.length, skippedOlder: plan.audits.length - audits.length, offers: offersToWrite.length, issues: plan.issues };
}

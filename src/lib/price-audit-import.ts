// Pure planner for the CarTyres price-audit spreadsheet. It only produces audit
// rows (internal suggestions + competitor offers); it never writes a selling
// price, so re-imports cannot overwrite a newer manual price.

export type AuditDecisionRow = {
  listing: string; marketSignal: string; recommended?: unknown; observedLow?: unknown;
  observedHigh?: unknown; sources?: unknown; action?: unknown; url?: unknown;
};
export type AuditOfferRow = { listing: string; source?: unknown; offer?: unknown; seller?: unknown; evidenceUrl?: unknown };
export type CatalogueProduct = { id: string; slug: string; brand: string; size: string };

export type PlannedAudit = {
  product_id: string; listing: string; market_signal: string; recommended_price: number | null;
  observed_low: number | null; observed_high: number | null; sources: number; action_note: string | null;
};
export type PlannedOffer = { product_id: string; source: string; offer_price: number; seller: string | null; evidence_url: string };
export type PlannedIssue = { sheet: string; listing: string; listing_url: string | null; reason: string };

/** Blank, zero, negative or non-numeric cells become null — never ₦0. */
export function positiveNumber(value: unknown): number | null {
  if (value === null || value === undefined) return null;
  const n = typeof value === "number" ? value : Number(String(value).replace(/[₦,\s]/g, ""));
  if (String(value).trim() === "" || !Number.isFinite(n) || n <= 0) return null;
  return n;
}

const text = (v: unknown) => (v === null || v === undefined ? "" : String(v).trim());
const norm = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();

export function slugFromUrl(url: unknown): string | null {
  const m = text(url).match(/\/products\/([a-z0-9-]+)\/?(?:[?#].*)?$/i);
  return m ? m[1]!.toLowerCase() : null;
}

export function planImport(decisions: AuditDecisionRow[], offers: AuditOfferRow[], catalogue: CatalogueProduct[]) {
  const bySlug = new Map(catalogue.map((p) => [p.slug, p]));
  const audits: PlannedAudit[] = [];
  const issues: PlannedIssue[] = [];
  const listingToProduct = new Map<string, string>();
  const slugCount = new Map<string, number>();
  for (const r of decisions) { const s = slugFromUrl(r.url); if (s) slugCount.set(s, (slugCount.get(s) ?? 0) + 1); }

  for (const r of decisions) {
    const listing = text(r.listing);
    const url = text(r.url) || null;
    const slug = slugFromUrl(r.url);
    if (!listing) continue;
    if (!slug) { issues.push({ sheet: "Price decisions", listing, listing_url: url, reason: "missing listing URL" }); continue; }
    if ((slugCount.get(slug) ?? 0) > 1) { issues.push({ sheet: "Price decisions", listing, listing_url: url, reason: "duplicate listing in audit" }); continue; }
    const product = bySlug.get(slug);
    if (!product) { issues.push({ sheet: "Price decisions", listing, listing_url: url, reason: "no matching product" }); continue; }
    const l = norm(listing);
    if (!(l.startsWith(norm(product.brand) + " ") && l.endsWith(" " + norm(product.size)))) {
      issues.push({ sheet: "Price decisions", listing, listing_url: url, reason: `brand/size conflict (catalogue: ${product.brand} ${product.size})` });
      continue;
    }
    const rec = positiveNumber(r.recommended);
    audits.push({
      product_id: product.id, listing, market_signal: text(r.marketSignal) || "Quote required",
      recommended_price: rec === null ? null : Math.round(rec),
      observed_low: positiveNumber(r.observedLow), observed_high: positiveNumber(r.observedHigh),
      sources: Math.max(0, Math.round(positiveNumber(r.sources) ?? 0)), action_note: text(r.action) || null,
    });
    listingToProduct.set(norm(listing), product.id);
  }

  const plannedOffers: PlannedOffer[] = [];
  const seen = new Set<string>();
  for (const o of offers) {
    const listing = text(o.listing);
    if (!listing) continue;
    const productId = listingToProduct.get(norm(listing));
    const price = positiveNumber(o.offer);
    const url = text(o.evidenceUrl);
    if (!productId) { issues.push({ sheet: "Retail offers", listing, listing_url: null, reason: "offer for unmatched listing" }); continue; }
    if (price === null || !/^https?:\/\//.test(url)) { issues.push({ sheet: "Retail offers", listing, listing_url: url || null, reason: "offer missing price or URL" }); continue; }
    const key = `${productId}|${url}|${price}`;
    if (seen.has(key)) continue;
    seen.add(key);
    plannedOffers.push({ product_id: productId, source: text(o.source) || "Unknown", offer_price: price, seller: text(o.seller) || null, evidence_url: url });
  }
  return { audits, offers: plannedOffers, issues };
}

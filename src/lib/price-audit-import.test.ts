import { describe, expect, it } from "vitest";
import { planImport, positiveNumber } from "./price-audit-import";

const cat = [{ id: "p1", slug: "dunlop-225-65-r17", brand: "Dunlop", size: "225/65 R17" }];
const row = (o: Partial<Record<string, unknown>> = {}) => ({ listing: "Dunlop 225/65 R17", marketSignal: "Low vs all offers", recommended: 90000, observedLow: 85000, observedHigh: 95000, sources: 2, action: "", url: "https://cartyres.ng/products/dunlop-225-65-r17", ...o });

describe("price audit import", () => {
  it("never turns a blank cell into ₦0", () => {
    expect(positiveNumber("")).toBeNull();
    expect(positiveNumber(null)).toBeNull();
    expect(positiveNumber(0)).toBeNull();
    const plan = planImport([row({ recommended: "", observedLow: null })], [], cat);
    expect(plan.audits[0]!.recommended_price).toBeNull();
    expect(plan.audits[0]!.observed_low).toBeNull();
  });
  it("flags a brand or size conflict instead of matching", () => {
    const plan = planImport([row({ listing: "Dunlop 225/60 R17" })], [], cat);
    expect(plan.audits).toHaveLength(0);
    expect(plan.issues[0]!.reason).toMatch(/conflict/);
  });
  it("flags missing products and duplicates", () => {
    const plan = planImport([row({ url: "https://cartyres.ng/products/nope" }), row(), row()], [], cat);
    expect(plan.issues.map((i) => i.reason)).toEqual(["no matching product", "duplicate listing in audit", "duplicate listing in audit"]);
  });
  it("dedupes repeated offers so re-imports don't duplicate", () => {
    const offer = { listing: "Dunlop 225/65 R17", source: "Jiji", offer: 85000, seller: "x", evidenceUrl: "https://jiji.ng/a" };
    expect(planImport([row()], [offer, offer], cat).offers).toHaveLength(1);
  });
});

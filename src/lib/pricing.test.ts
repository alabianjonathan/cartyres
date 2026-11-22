import { describe, expect, it } from "vitest";
import { chargePrice, priceLabel, publicPrice, quoteWhatsAppUrl } from "./pricing";

const base = { slug: "dunlop-225-65-r17", name: "Dunlop", brand: { name: "Dunlop", slug: "dunlop" }, size: { display_name: "225/65 R17" } };

describe("public pricing rule", () => {
  it("confirmed fixed price shows ₦164,000 per tyre", () => {
    const p = publicPrice({ ...base, price_status: "confirmed", confirmed_price: 164000 });
    expect(priceLabel(p)).toBe("₦164,000 per tyre");
    expect(chargePrice(p)).toBe(164000);
  });
  it("variants show From lowest and charge the selected variant", () => {
    const p = publicPrice({ ...base, price_status: "confirmed", variants: [
      { id: "a", label: "Runflat", price: 420500, available: true },
      { id: "b", label: "Standard", price: 332000, available: true } ] });
    expect(priceLabel(p)).toBe("From ₦332,000 per tyre");
    expect(chargePrice(p)).toBeNull();
    expect(chargePrice(p, "a")).toBe(420500);
  });
  it("unverified price is quote only, even with a legacy band", () => {
    const p = publicPrice({ ...base, price_status: "unverified", confirmed_price: null });
    expect(p.mode).toBe("quote");
    expect(priceLabel(p)).toBe("Request current price");
    expect(chargePrice(p)).toBeNull();
  });
  it("tokunbo stays quote without condition details", () => {
    const t = { ...base, brand: { name: "Tokunbo", slug: "tokunbo" }, price_status: "confirmed", confirmed_price: 20000 };
    expect(publicPrice(t).mode).toBe("quote");
    expect(publicPrice({ ...t, stocked_variant: "70% tread, 2023" }).mode).toBe("fixed");
  });
  it("WhatsApp quote goes to 08167386753 with listing details", () => {
    const url = decodeURIComponent(quoteWhatsAppUrl(base));
    expect(url).toContain("wa.me/2348167386753");
    expect(url).toContain("please confirm the current price and availability of the Dunlop 225/65 R17. https://cartyres.ng/products/dunlop-225-65-r17");
  });
});

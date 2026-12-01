import { describe, expect, it } from "vitest";
import { mixProductsByBrand } from "./product-ranking";

const product = (id: string, brand: string) => ({ id, brand: { slug: brand } });

describe("homepage tyre brand mix", () => {
  it("features Michelin, Dunlop and other preferred brands instead of repeating the first brand", () => {
    const products = [
      product("austone-1", "austone"),
      product("austone-2", "austone"),
      product("bridgestone-1", "bridgestone"),
      product("continental-1", "continental"),
      product("dunlop-1", "dunlop"),
      product("michelin-1", "michelin"),
    ];

    const selected = mixProductsByBrand(products, ["michelin", "dunlop", "bridgestone", "continental", "austone"]);

    expect(selected.map((item) => item.brand.slug)).toEqual([
      "michelin",
      "dunlop",
      "bridgestone",
      "continental",
      "austone",
    ]);
  });

  it("fills missing preferred brands with one listing per available brand", () => {
    const products = [product("a", "austone"), product("b", "austone"), product("c", "goodyear")];

    expect(mixProductsByBrand(products, ["michelin", "dunlop"], 3).map((item) => item.id)).toEqual(["a", "c"]);
  });
});

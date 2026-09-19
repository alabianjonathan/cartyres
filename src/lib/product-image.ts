import premium from "@/assets/tyre-premium.jpg";
import midRange from "@/assets/tyre-mid-range.jpg";
import budget from "@/assets/tyre-budget.jpg";
import tokunbo from "@/assets/tyre-tokunbo.jpg";

const BY_KEY: Record<string, string> = {
  premium,
  "mid-range": midRange,
  budget,
  tokunbo,
};

/**
 * Illustrative tread photos by tier. Source catalogue has no product photography,
 * so these are generic and labelled as such on product pages.
 */
export const productImage = (imageKey: string | null | undefined, tier?: string) =>
  BY_KEY[imageKey ?? ""] ?? BY_KEY[(tier ?? "").toLowerCase()] ?? midRange;

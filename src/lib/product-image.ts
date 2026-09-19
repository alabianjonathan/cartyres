import universalTyre from "@/assets/universal-tyre.png";

/**
 * The source catalogue has no verified product photography, so every listing
 * uses the same neutral, unbranded tyre image rather than implying a model.
 */
export const productImage = (_imageKey?: string | null, _tier?: string) => universalTyre;

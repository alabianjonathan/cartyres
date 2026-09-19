import universalTyre from "@/assets/universal-tyre.png";

/** Uses an exact verified catalogue photo when present, otherwise the neutral tyre. */
export const productImage = (imageUrl?: string | null) => imageUrl || universalTyre;

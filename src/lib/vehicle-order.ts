export const PRIORITY_MAKES = ["toyota", "lexus", "mercedes-benz", "honda", "hyundai", "kia"] as const;

export function compareVehicleMakes(a: { slug: string; name: string }, b: { slug: string; name: string }) {
  const aIndex = PRIORITY_MAKES.findIndex((slug) => slug === a.slug);
  const bIndex = PRIORITY_MAKES.findIndex((slug) => slug === b.slug);
  const aRank = aIndex < 0 ? PRIORITY_MAKES.length : aIndex;
  const bRank = bIndex < 0 ? PRIORITY_MAKES.length : bIndex;
  return aRank - bRank || a.name.localeCompare(b.name);
}
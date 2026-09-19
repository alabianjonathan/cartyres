export const naira = (value: number) =>
  `\u20a6${Math.round(value).toLocaleString("en-NG")}`;

export const priceRange = (min: number, max: number) =>
  min === max ? naira(min) : `${naira(min)} \u2013 ${naira(max)}`;

export const sizeLabel = (width: number, aspect: number, rim: number) =>
  `${width}/${aspect} R${rim}`;

export const TAG_LABELS: Record<string, string> = {
  "wet-weather": "Wet weather grip",
  quiet: "Quiet ride",
  comfort: "Comfortable",
  durable: "Durable",
  budget: "Budget friendly",
  value: "Good value",
  "long-distance": "Long distance",
  "rough-road": "Rough roads",
  highway: "Highway driving",
  city: "City driving",
  "fuel-saving": "Fuel saving",
  performance: "Performance",
  premium: "Premium",
};

export const tagLabel = (tag: string) => TAG_LABELS[tag] ?? tag;

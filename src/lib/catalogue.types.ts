export type ProductRow = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  tier: string;
  origin: string | null;
  warranty: string | null;
  price_status: string;
  confirmed_price: number | null;
  stocked_variant: string | null;
  variants: { id: string; label: string; price: number; available: boolean }[];
  stock_status: string;
  tags: string[];
  image_key: string | null;
  image_url: string | null;
  image_source_url: string | null;
  load_index: string | null;
  speed_rating: string | null;
  brand: { name: string; slug: string; tier: string | null; origin: string | null };
  size: { display_name: string; slug: string; width: number; aspect_ratio: number; rim_diameter: number };
};

export type SizeRow = {
  id: string;
  display_name: string;
  slug: string;
  width: number;
  aspect_ratio: number;
  rim_diameter: number;
};

export type BrandRow = {
  id: string;
  name: string;
  slug: string;
  tier: string | null;
  origin: string | null;
  description: string | null;
};

export type BrandDirectoryRow = BrandRow & {
  product_count: number;
};

export type MakeRow = {
  slug: string;
  name: string;
  models: {
    slug: string;
    name: string;
    yearFrom: number | null;
    yearTo: number | null;
    sizes: Array<SizeRow & { isStandard: boolean }>;
  }[];
};

export const PRODUCT_SELECT =
  "id,name,slug,size_id,description,tier,origin,warranty,price_status,confirmed_price,stocked_variant,variants:product_variants(id,label,price,available),stock_status,tags,image_key,image_url,image_source_url,load_index,speed_rating,brand:brands(name,slug,tier,origin),size:tyre_sizes(display_name,slug,width,aspect_ratio,rim_diameter)";

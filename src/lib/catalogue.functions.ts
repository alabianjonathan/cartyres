import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { publicDb } from "./supabase-public.server";
import { PRODUCT_SELECT, type BrandDirectoryRow, type BrandRow, type MakeRow, type ProductRow, type SizeRow } from "./catalogue.types";
import { mixProductsByBrand, rankProducts, sortPrice } from "./product-ranking";
import { compareVehicleMakes } from "./vehicle-order";
import { chargePrice, publicPrice } from "./pricing";

const str = (value: unknown, fallback = "") =>
  typeof value === "string" ? value : fallback;

// Keep this payload small: it is loaded on every page. Models are fetched per
// make on demand through getMakeModels.
export const getFinderData = createServerFn({ method: "GET" }).handler(async () => {
  const db = publicDb();
  const [{ data: makes, error: makesError }, { data: sizes, error: sizesError }] = await Promise.all([
    db.from("vehicle_makes").select("slug,name").order("name"),
    db.from("tyre_sizes").select("id,display_name,slug,width,aspect_ratio,rim_diameter").order("rim_diameter").order("width"),
  ]);
  if (makesError) throw makesError;
  if (sizesError) throw sizesError;

  const makeList: MakeRow[] = (makes ?? []).map((m) => ({ slug: m.slug, name: m.name, models: [] })).sort(compareVehicleMakes);

  return { makes: makeList, sizes: (sizes ?? []) as SizeRow[] };
});

export const getMakeModels = createServerFn({ method: "GET" })
  .inputValidator((data: { makeSlug: string }) => ({
    makeSlug: z.string().trim().regex(/^[a-z0-9-]+$/).max(80).parse(data?.makeSlug),
  }))
  .handler(async ({ data }) => {
    const db = publicDb();
    const { data: make, error: makeError } = await db.from("vehicle_makes").select("id").eq("slug", data.makeSlug).maybeSingle();
    if (makeError) throw makeError;
    if (!make) return { models: [] };

    const { data: rows, error: modelsError } = await db
      .from("vehicle_models")
      .select("slug,name,year_from,year_to,vehicle_fitment(is_standard,tyre_sizes(id,display_name,slug,width,aspect_ratio,rim_diameter))")
      .eq("make_id", make.id)
      .order("name")
      .limit(1000);
    if (modelsError) throw modelsError;

    const models = (rows ?? []).map((row) => {
      const typed = row as unknown as {
        slug: string;
        name: string;
        year_from: number | null;
        year_to: number | null;
        vehicle_fitment: Array<{ is_standard: boolean; tyre_sizes: SizeRow }>;
      };
      return {
        slug: typed.slug,
        name: typed.name,
        yearFrom: typed.year_from,
        yearTo: typed.year_to,
        sizes: (typed.vehicle_fitment ?? []).map((fitment) => ({ ...fitment.tyre_sizes, isStandard: fitment.is_standard })),
      };
    });

    return { models };
  });

const HOME_FEATURED_BRANDS = ["michelin", "dunlop", "bridgestone", "continental", "austone"];

export const getHomeData = createServerFn({ method: "GET" }).handler(async () => {
  const db = publicDb();
  const [{ data: brands }, { data: sizes }, { data: vehicleModels }] = await Promise.all([
    db.from("brands").select("id,name,slug,tier,origin,description,products(id)").order("name"),
    db.from("tyre_sizes").select("id,display_name,slug,width,aspect_ratio,rim_diameter").order("rim_diameter").order("width"),
    db
      .from("vehicle_models")
      .select("slug,name,vehicle_makes(slug,name),vehicle_fitment(is_standard,tyre_sizes(display_name,slug,rim_diameter,width))")
      .in("slug", ["camry", "corolla", "rav4", "rx", "c-class", "accord", "cr-v", "sonata"]),
  ]);
  const stockedBrands = (brands ?? [])
    .filter((brand) => brand.products.length > 0)
    .map(({ products: _products, ...brand }) => brand);

  const featuredBrandIds = (brands ?? [])
    .filter((brand) => HOME_FEATURED_BRANDS.includes(brand.slug))
    .map((brand) => brand.id);
  const { data: homeProducts, error: homeProductsError } = featuredBrandIds.length
    ? await db.from("products")
        .select(PRODUCT_SELECT)
        .in("brand_id", featuredBrandIds)
        .eq("stock_status", "in_stock")
        .eq("price_status", "confirmed")
        .order("name")
        .limit(200)
    : { data: [], error: null };
  if (homeProductsError) throw homeProductsError;
  const newProducts = mixProductsByBrand(
    (homeProducts ?? []) as unknown as ProductRow[],
    HOME_FEATURED_BRANDS,
  );

  const preferredVehicles = [
    "toyota-camry", "toyota-corolla", "toyota-rav4",
    "lexus-rx",
    "mercedes-benz-c-class",
    "honda-accord", "honda-cr-v",
    "hyundai-sonata",
  ];
  const popularVehicles = (vehicleModels ?? [])
    .map((row) => {
      const typed = row as unknown as {
        slug: string;
        name: string;
        vehicle_makes: { slug: string; name: string };
        vehicle_fitment: { is_standard: boolean; tyre_sizes: { display_name: string; slug: string; rim_diameter: number; width: number } }[];
      };
      const key = `${typed.vehicle_makes.slug}-${typed.slug}`;
      const fitment = typed.vehicle_fitment ?? [];
      return {
        key,
        makeSlug: typed.vehicle_makes.slug,
        makeName: typed.vehicle_makes.name,
        modelSlug: typed.slug,
        modelName: typed.name,
        sizes: fitment
          .map((item) => ({
            displayName: item.tyre_sizes.display_name,
            slug: item.tyre_sizes.slug,
            isStandard: item.is_standard,
            rimDiameter: item.tyre_sizes.rim_diameter,
            width: item.tyre_sizes.width,
          }))
          .sort((a, b) => (Number(b.isStandard) - Number(a.isStandard)) || a.rimDiameter - b.rimDiameter || a.width - b.width),
      };
    })
    .filter((vehicle) => preferredVehicles.includes(vehicle.key) && vehicle.sizes.length > 0)
    .sort((a, b) => preferredVehicles.indexOf(a.key) - preferredVehicles.indexOf(b.key))
    .slice(0, 8);
  return {
    brands: stockedBrands as BrandRow[],
    sizes: (sizes ?? []) as SizeRow[],
    newProducts,
    tokunboProducts: [] as ProductRow[],
    popularVehicles,
  };
});

export type ProductFilters = {
  sizeSlug?: string | undefined;
  brandSlugs?: string[] | undefined;
  tiers?: string[] | undefined;
  maxPrice?: number | undefined;
  minPrice?: number | undefined;
  tags?: string[] | undefined;
  sort?: "price-asc" | "price-desc" | "brand" | undefined;
};

async function queryProducts(filters: ProductFilters) {
  const db = publicDb();
  let query = db.from("products").select(PRODUCT_SELECT);

  if (filters.sizeSlug) {
    const { data: size } = await db
      .from("tyre_sizes")
      .select("id")
      .eq("slug", filters.sizeSlug)
      .maybeSingle();
    if (!size) return [];
    query = query.eq("size_id", size.id);
  }
  if (filters.brandSlugs?.length) {
    const { data: brandIds } = await db.from("brands").select("id").in("slug", filters.brandSlugs);
    query = query.in("brand_id", (brandIds ?? []).map((b) => b.id));
  }
  if (filters.tiers?.length) query = query.in("tier", filters.tiers);
  if (filters.tags?.length) query = query.overlaps("tags", filters.tags);

  query = query.order("name");

  const rows: ProductRow[] = [];
  const pageSize = 500;
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await query.range(from, from + pageSize - 1);
    if (error) throw error;
    rows.push(...((data ?? []) as unknown as ProductRow[]));
    if (!data || data.length < pageSize) break;
  }
  const priced = rows.filter((p) => {
    if (typeof filters.maxPrice !== "number" && typeof filters.minPrice !== "number") return true;
    const v = sortPrice(p);
    if (!Number.isFinite(v)) return false;
    if (typeof filters.maxPrice === "number" && v > filters.maxPrice) return false;
    if (typeof filters.minPrice === "number" && v < filters.minPrice) return false;
    return true;
  });
  return rankProducts(priced, filters.sort);
}

export const listProducts = createServerFn({ method: "GET" })
  .inputValidator((data: ProductFilters) => z.object({
    sizeSlug: z.string().trim().regex(/^[a-z0-9-]+$/).max(80).optional(),
    brandSlugs: z.array(z.string().trim().regex(/^[a-z0-9-]+$/).max(80)).max(100).optional(),
    tiers: z.array(z.string().trim().max(40)).max(20).optional(),
    maxPrice: z.number().int().nonnegative().max(100000000).optional(),
    minPrice: z.number().int().nonnegative().max(100000000).optional(),
    tags: z.array(z.string().trim().max(80)).max(50).optional(),
    sort: z.enum(["price-asc", "price-desc", "brand"]).optional(),
  }).parse(data ?? {}))
  .handler(async ({ data }) => queryProducts(data));

export const getProduct = createServerFn({ method: "GET" })
  .inputValidator((data: { slug: string }) => ({ slug: str(data?.slug) }))
  .handler(async ({ data }) => {
    const db = publicDb();
    const { data: product } = await db
      .from("products")
      .select(PRODUCT_SELECT)
      .eq("slug", data.slug)
      .maybeSingle();
    if (!product) return null;
    const typed = product as unknown as ProductRow;

    const [{ data: sameSize }, { data: fitment }] = await Promise.all([
      db
        .from("products")
        .select(PRODUCT_SELECT)
        .eq("size_id", (product as unknown as { size_id: string }).size_id ?? "")
        .neq("slug", data.slug)
        .order("name")
        .limit(40),
      db
        .from("vehicle_fitment")
        .select("is_standard,vehicle_models(slug,name,vehicle_makes(slug,name)),tyre_sizes!inner(slug)")
        .eq("tyre_sizes.slug", typed.size.slug)
        .limit(40),
    ]);

    const vehicles = (fitment ?? []).map((row) => {
      const model = (row as unknown as {
        vehicle_models: { slug: string; name: string; vehicle_makes: { slug: string; name: string } };
      }).vehicle_models;
      return {
        makeSlug: model.vehicle_makes.slug,
        makeName: model.vehicle_makes.name,
        modelSlug: model.slug,
        modelName: model.name,
        isStandard: (row as { is_standard: boolean }).is_standard,
      };
    });

    return { product: typed, alternatives: rankProducts((sameSize ?? []) as unknown as ProductRow[]).slice(0, 6), vehicles };
  });

export const getSizePage = createServerFn({ method: "GET" })
  .inputValidator((data: { slug: string }) => ({ slug: str(data?.slug) }))
  .handler(async ({ data }) => {
    const db = publicDb();
    const { data: size } = await db
      .from("tyre_sizes")
      .select("id,display_name,slug,width,aspect_ratio,rim_diameter")
      .eq("slug", data.slug)
      .maybeSingle();
    if (!size) return null;

    const [products, { data: fitment }, { data: offers, error: offerError }] = await Promise.all([
      queryProducts({ sizeSlug: data.slug }),
      db
        .from("vehicle_fitment")
        .select("is_standard,vehicle_models(slug,name,vehicle_makes(slug,name))")
        .eq("size_id", size.id)
        .limit(40),
      db.from("external_tyre_offers")
        .select("id,name,brand_name,seller_name,price_ngn,availability,checked_at")
        .eq("size_id", size.id)
        .order("checked_at", { ascending: false })
        .limit(12),
    ]);
    if (offerError) throw offerError;

    const vehicles = (fitment ?? []).map((row) => {
      const model = (row as unknown as {
        vehicle_models: { slug: string; name: string; vehicle_makes: { slug: string; name: string } };
      }).vehicle_models;
      return {
        makeSlug: model.vehicle_makes.slug,
        makeName: model.vehicle_makes.name,
        modelSlug: model.slug,
        modelName: model.name,
        isStandard: (row as { is_standard: boolean }).is_standard,
      };
    });

    let relatedSizes: { slug: string; display_name: string; listings: number }[] = [];
    let relatedProducts: Awaited<ReturnType<typeof queryProducts>> = [];
    if (products.length === 0 && (offers ?? []).length === 0) {
      const { data: near } = await db
        .from("tyre_sizes")
        .select("id,slug,display_name,width,aspect_ratio,rim_diameter")
        .gte("rim_diameter", size.rim_diameter - 1)
        .lte("rim_diameter", size.rim_diameter + 1)
        .neq("id", size.id);
      const ids = (near ?? []).map((s) => s.id);
      if (ids.length) {
        const [{ data: p }, { data: o }] = await Promise.all([
          db.from("products").select("size_id").in("size_id", ids),
          db.from("external_tyre_offers").select("size_id").in("size_id", ids),
        ]);
        const counts = new Map<string, number>();
        for (const r of [...(p ?? []), ...(o ?? [])]) counts.set(r.size_id, (counts.get(r.size_id) ?? 0) + 1);
        const score = (s: { width: number; aspect_ratio: number; rim_diameter: number }) =>
          Math.abs(s.rim_diameter - size.rim_diameter) * 100 + Math.abs(s.width - size.width) + Math.abs(s.aspect_ratio - size.aspect_ratio) * 2;
        relatedSizes = (near ?? [])
          .filter((s) => counts.has(s.id))
          .sort((a, b) => score(a) - score(b))
          .slice(0, 8)
          .map((s) => ({ slug: s.slug, display_name: s.display_name, listings: counts.get(s.id) ?? 0 }));
        const withStock = (near ?? []).filter((s) => (p ?? []).some((r) => r.size_id === s.id)).sort((a, b) => score(a) - score(b))[0];
        if (withStock) relatedProducts = (await queryProducts({ sizeSlug: withStock.slug })).slice(0, 4);
      }
    }

    return { size: size as SizeRow, products, offers: offers ?? [], vehicles, relatedSizes, relatedProducts };

  });

export const listSizes = createServerFn({ method: "GET" }).handler(async () => {
  const db = publicDb();
  const { data } = await db
    .from("tyre_sizes")
    .select("id,display_name,slug,width,aspect_ratio,rim_diameter")
    .order("rim_diameter")
    .order("width");
  return (data ?? []) as SizeRow[];
});

export const getSizeDirectory = createServerFn({ method: "GET" }).handler(async () => {
  const db = publicDb();
  const { data: sizes, error: sizeError } = await db
    .from("tyre_sizes")
    .select("id,display_name,slug,width,aspect_ratio,rim_diameter")
    .order("rim_diameter")
    .order("width")
    .order("aspect_ratio");
  if (sizeError) throw sizeError;

  const counts = new Map<string, number>();
  const pageSize = 500;
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await db.from("products")
      .select("size_id")
      .eq("stock_status", "in_stock")
      .order("id")
      .range(from, from + pageSize - 1);
    if (error) throw error;
    for (const row of data ?? []) counts.set(row.size_id, (counts.get(row.size_id) ?? 0) + 1);
    if (!data || data.length < pageSize) break;
  }

  const externalCounts = new Map<string, number>();
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await db.from("external_tyre_offers")
      .select("size_id")
      .order("id")
      .range(from, from + pageSize - 1);
    if (error) throw error;
    for (const row of data ?? []) externalCounts.set(row.size_id, (externalCounts.get(row.size_id) ?? 0) + 1);
    if (!data || data.length < pageSize) break;
  }

  return ((sizes ?? []) as SizeRow[]).map((size) => ({
    ...size,
    inStockCount: counts.get(size.id) ?? 0,
    externalOfferCount: externalCounts.get(size.id) ?? 0,
  }));
});

export const listBrands = createServerFn({ method: "GET" }).handler(async () => {
  const db = publicDb();
  const [{ data: brands }, { data: products }] = await Promise.all([
    db.from("brands").select("id,name,slug,tier,origin,description").order("name"),
    db.from("products").select("brand_id"),
  ]);
  const counts = new Map<string, number>();
  for (const product of products ?? []) {
    counts.set(product.brand_id, (counts.get(product.brand_id) ?? 0) + 1);
  }
  return (brands ?? []).map((brand) => ({
    ...brand,
    product_count: counts.get(brand.id) ?? 0,
  })) as BrandDirectoryRow[];
});

export const getBrandPage = createServerFn({ method: "GET" })
  .inputValidator((data: { slug: string }) => ({ slug: str(data?.slug) }))
  .handler(async ({ data }) => {
    const db = publicDb();
    const { data: brand } = await db
      .from("brands")
      .select("id,name,slug,tier,origin,description")
      .eq("slug", data.slug)
      .maybeSingle();
    if (!brand) return null;
    const products = await queryProducts({ brandSlugs: [data.slug] });
    return { brand: brand as BrandRow, products };
  });

export const getVehiclePage = createServerFn({ method: "GET" })
  .inputValidator((data: { makeSlug: string; modelSlug: string }) => ({
    makeSlug: str(data?.makeSlug),
    modelSlug: str(data?.modelSlug),
  }))
  .handler(async ({ data }) => {
    const db = publicDb();
    const { data: make } = await db
      .from("vehicle_makes")
      .select("id,slug,name")
      .eq("slug", data.makeSlug)
      .maybeSingle();
    if (!make) return null;
    const { data: model } = await db
      .from("vehicle_models")
      .select("id,slug,name")
      .eq("make_id", make.id)
      .eq("slug", data.modelSlug)
      .maybeSingle();
    if (!model) return null;

    const { data: fitment } = await db
      .from("vehicle_fitment")
      .select("is_standard,tyre_sizes(id,display_name,slug,width,aspect_ratio,rim_diameter)")
      .eq("model_id", model.id);

    const sizes = (fitment ?? []).map((row) => ({
      ...((row as unknown as { tyre_sizes: SizeRow }).tyre_sizes),
      isStandard: (row as { is_standard: boolean }).is_standard,
    }));

    let products: unknown[] = [];
    if (sizes.length > 0) {
      const db2 = publicDb();
      const { data } = await db2
        .from("products")
        .select(PRODUCT_SELECT)
        .in("size_id", sizes.map((s) => s.id))
        .order("name");
      products = data ?? [];
    }

    return {
      make: { slug: make.slug, name: make.name },
      model: { slug: model.slug, name: model.name },
      sizes,
      products: rankProducts(products as ProductRow[]),
    };
  });

export const listVehiclePages = createServerFn({ method: "GET" }).handler(async () => {
  const db = publicDb();
  const rows: unknown[] = [];
  const pageSize = 1000;
  for (let from = 0; ; from += pageSize) {
    const { data } = await db
      .from("vehicle_models")
      .select("slug,name,vehicle_makes(slug,name),vehicle_fitment(is_standard,tyre_sizes(display_name,slug))")
      .order("slug")
      .range(from, from + pageSize - 1);
    rows.push(...(data ?? []));
    if (!data || data.length < pageSize) break;
  }
  return rows.map((row) => {
    const typed = row as unknown as {
      slug: string;
      name: string;
      vehicle_makes: { slug: string; name: string };
      vehicle_fitment: { is_standard: boolean; tyre_sizes: { display_name: string; slug: string } }[];
    };
    const make = typed.vehicle_makes;
    return {
      makeSlug: make.slug,
      makeName: make.name,
      modelSlug: typed.slug,
      modelName: typed.name,
      sizes: (typed.vehicle_fitment ?? []).map((item) => ({
        displayName: item.tyre_sizes.display_name,
        slug: item.tyre_sizes.slug,
        isStandard: item.is_standard,
      })),
    };
  });
});

const CURRENT_YEAR = 2026;

type VehicleTypeModel = {
  makeSlug: string;
  makeName: string;
  modelSlug: string;
  modelName: string;
  sizes: { displayName: string; slug: string; isStandard: boolean }[];
};

/** Loads the full make/model directory with recorded sizes (shared helper). */
async function loadVehicleDirectory(): Promise<VehicleTypeModel[]> {
  const db = publicDb();
  const rows: unknown[] = [];
  const pageSize = 1000;
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await db
      .from("vehicle_models")
      .select("slug,name,vehicle_makes(slug,name),vehicle_fitment(is_standard,tyre_sizes(display_name,slug))")
      .order("slug")
      .range(from, from + pageSize - 1);
    if (error) throw error;
    rows.push(...(data ?? []));
    if (!data || data.length < pageSize) break;
  }
  return rows.map((row) => {
    const typed = row as unknown as {
      slug: string;
      name: string;
      vehicle_makes: { slug: string; name: string };
      vehicle_fitment: { is_standard: boolean; tyre_sizes: { display_name: string; slug: string } }[];
    };
    return {
      makeSlug: typed.vehicle_makes.slug,
      makeName: typed.vehicle_makes.name,
      modelSlug: typed.slug,
      modelName: typed.name,
      sizes: (typed.vehicle_fitment ?? []).map((item) => ({
        displayName: item.tyre_sizes.display_name,
        slug: item.tyre_sizes.slug,
        isStandard: item.is_standard,
      })),
    };
  });
}

/** Vehicle body-type directory: type metadata plus live model counts. */
export const getVehicleTypeDirectory = createServerFn({ method: "GET" }).handler(async () => {
  const { VEHICLE_TYPES, matchVehicleTypes } = await import("./vehicle-types");
  const directory = await loadVehicleDirectory();
  const counts = new Map<string, { models: number; verified: number }>();
  for (const model of directory) {
    for (const type of matchVehicleTypes(model.makeSlug, model.modelName)) {
      const current = counts.get(type.slug) ?? { models: 0, verified: 0 };
      current.models += 1;
      if (model.sizes.length) current.verified += 1;
      counts.set(type.slug, current);
    }
  }
  return VEHICLE_TYPES.map((type) => ({
    slug: type.slug,
    name: type.name,
    plural: type.plural,
    description: type.description,
    modelCount: counts.get(type.slug)?.models ?? 0,
    verifiedCount: counts.get(type.slug)?.verified ?? 0,
  }));
});

/** Single body-type page: all matching models with their recorded sizes. */
export const getVehicleTypePage = createServerFn({ method: "GET" })
  .inputValidator((data: { typeSlug: string }) => ({
    typeSlug: z.string().trim().regex(/^[a-z0-9-]+$/).max(40).parse(data?.typeSlug),
  }))
  .handler(async ({ data }) => {
    const { getVehicleType, matchVehicleTypes } = await import("./vehicle-types");
    const type = getVehicleType(data.typeSlug);
    if (!type) return null;
    const directory = await loadVehicleDirectory();
    const models = directory
      .filter((model) => matchVehicleTypes(model.makeSlug, model.modelName).some((match) => match.slug === type.slug))
      .sort((a, b) => {
        const verifiedDelta = Number(b.sizes.length > 0) - Number(a.sizes.length > 0);
        if (verifiedDelta) return verifiedDelta;
        const makeOrder = compareVehicleMakes({ slug: a.makeSlug, name: a.makeName }, { slug: b.makeSlug, name: b.makeName });
        return makeOrder || a.modelName.localeCompare(b.modelName);
      });
    return {
      type: { slug: type.slug, name: type.name, plural: type.plural, description: type.description },
      models,
    };
  });

/**
 * Year-aware vehicle tyre page for /tyres/$make/$model/{-$year}.
 * Sizes come only from recorded fitment; when a year is given and the model
 * has year-ranged variant records, sizes are filtered to that year. Models
 * without year records return all recorded sizes with hasYearData=false.
 */
export const getCarTyreVehiclePage = createServerFn({ method: "GET" })
  .inputValidator((data: { makeSlug: string; modelSlug: string; year?: number | undefined }) => ({
    makeSlug: z.string().trim().regex(/^[a-z0-9-]+$/).max(80).parse(data?.makeSlug),
    modelSlug: z.string().trim().regex(/^[a-z0-9-]+$/).max(80).parse(data?.modelSlug),
    year: z.number().int().min(1950).max(CURRENT_YEAR + 1).optional().parse(data?.year),
  }))
  .handler(async ({ data }) => {
    const db = publicDb();
    const { data: make } = await db
      .from("vehicle_makes")
      .select("id,slug,name")
      .eq("slug", data.makeSlug)
      .maybeSingle();
    if (!make) return null;
    const { data: model } = await db
      .from("vehicle_models")
      .select("id,slug,name,year_from,year_to")
      .eq("make_id", make.id)
      .eq("slug", data.modelSlug)
      .maybeSingle();
    if (!model) return null;

    const [{ data: fitment }, { data: variants }] = await Promise.all([
      db
        .from("vehicle_fitment")
        .select("is_standard,tyre_sizes(id,display_name,slug,width,aspect_ratio,rim_diameter)")
        .eq("model_id", model.id),
      db
        .from("vehicle_fitment_variants")
        .select("size_id,year_from,year_to")
        .eq("model_id", model.id),
    ]);

    const allSizes = (fitment ?? []).map((row) => ({
      ...((row as unknown as { tyre_sizes: SizeRow }).tyre_sizes),
      isStandard: (row as { is_standard: boolean }).is_standard,
    }));

    const ranges = (variants ?? []).map((v) => ({
      sizeId: v.size_id,
      from: v.year_from ?? 1950,
      to: v.year_to ?? CURRENT_YEAR,
    }));
    const hasYearData = ranges.length > 0;

    // Distinct selectable years, clamped to a sane window.
    const yearSet = new Set<number>();
    if (hasYearData) {
      for (const range of ranges) {
        const from = Math.max(range.from, 1990);
        const to = Math.min(range.to, CURRENT_YEAR);
        for (let y = from; y <= to; y++) yearSet.add(y);
      }
    } else if (model.year_from) {
      const from = Math.max(model.year_from, 1990);
      const to = Math.min(model.year_to ?? CURRENT_YEAR, CURRENT_YEAR);
      for (let y = from; y <= to; y++) yearSet.add(y);
    }
    const years = [...yearSet].sort((a, b) => b - a);

    let sizes = allSizes;
    let yearMatched = false;
    if (data.year && hasYearData) {
      const allowed = new Set(
        ranges.filter((r) => data.year! >= r.from && data.year! <= r.to).map((r) => r.sizeId),
      );
      sizes = allSizes.filter((s) => allowed.has(s.id));
      yearMatched = sizes.length > 0;
    }

    let products: unknown[] = [];
    if (sizes.length > 0) {
      const { data: rows } = await publicDb()
        .from("products")
        .select(PRODUCT_SELECT)
        .in("size_id", sizes.map((s) => s.id))
        .order("name");
      products = rows ?? [];
    }

    return {
      make: { slug: make.slug, name: make.name },
      model: { slug: model.slug, name: model.name, yearFrom: model.year_from, yearTo: model.year_to },
      year: data.year ?? null,
      years,
      hasYearData,
      yearMatched,
      sizes,
      products: rankProducts(products as ProductRow[]),
    };
  });

export const getVehicleMakePage = createServerFn({ method: "GET" })
  .inputValidator((data: { makeSlug: string }) => ({
    makeSlug: z.string().trim().regex(/^[a-z0-9-]+$/).max(80).parse(data?.makeSlug),
  }))
  .handler(async ({ data }) => {
    const db = publicDb();
    const { data: make } = await db
      .from("vehicle_makes")
      .select("id,slug,name")
      .eq("slug", data.makeSlug)
      .maybeSingle();
    if (!make) return null;

    const rows: unknown[] = [];
    const pageSize = 1000;
    for (let from = 0; ; from += pageSize) {
      const { data: models } = await db
        .from("vehicle_models")
        .select("slug,name,year_from,year_to,vehicle_fitment(is_standard,tyre_sizes(display_name,slug))")
        .eq("make_id", make.id)
        .order("name")
        .range(from, from + pageSize - 1);
      rows.push(...(models ?? []));
      if (!models || models.length < pageSize) break;
    }

    const models = rows.map((row) => {
      const typed = row as {
        slug: string;
        name: string;
        year_from: number | null;
        year_to: number | null;
        vehicle_fitment: { is_standard: boolean; tyre_sizes: { display_name: string; slug: string } }[];
      };
      return {
        slug: typed.slug,
        name: typed.name,
        yearFrom: typed.year_from,
        yearTo: typed.year_to,
        sizes: (typed.vehicle_fitment ?? []).map((item) => ({
          displayName: item.tyre_sizes.display_name,
          slug: item.tyre_sizes.slug,
          isStandard: item.is_standard,
        })),
      };
    });

    return { make: { slug: make.slug, name: make.name }, models };
  });

/**
 * Fitment check. Only ever answers from recorded fitment data — an unknown
 * combination is reported as "needs confirmation", never guessed.
 */
export const checkFitment = createServerFn({ method: "GET" })
  .inputValidator((data: { productSlug: string; makeSlug: string; modelSlug: string }) => ({
    productSlug: str(data?.productSlug),
    makeSlug: str(data?.makeSlug),
    modelSlug: str(data?.modelSlug),
  }))
  .handler(async ({ data }) => {
    const db = publicDb();
    const { data: product } = await db
      .from("products")
      .select("slug,name,size_id,tyre_sizes(display_name,slug)")
      .eq("slug", data.productSlug)
      .maybeSingle();
    if (!product) return { status: "unknown" as const, message: "We couldn't find that tyre." };

    const { data: make } = await db
      .from("vehicle_makes")
      .select("id,name")
      .eq("slug", data.makeSlug)
      .maybeSingle();
    const { data: model } = make
      ? await db
          .from("vehicle_models")
          .select("id,name")
          .eq("make_id", make.id)
          .eq("slug", data.modelSlug)
          .maybeSingle()
      : { data: null };

    const size = (product as unknown as { tyre_sizes: { display_name: string; slug: string } }).tyre_sizes;

    if (!make || !model) {
      return {
        status: "confirm" as const,
        vehicle: `${data.makeSlug} ${data.modelSlug}`,
        size: size.display_name,
        message:
          "We don't have fitment data for that vehicle yet. Check your current tyre sidewall or your door frame sticker before ordering.",
      };
    }

    const { data: fit } = await db
      .from("vehicle_fitment")
      .select("is_standard")
      .eq("model_id", model.id)
      .eq("size_id", (product as unknown as { size_id: string }).size_id)
      .maybeSingle();

    const { data: recorded } = await db
      .from("vehicle_fitment")
      .select("is_standard,tyre_sizes(display_name,slug)")
      .eq("model_id", model.id);

    const recordedSizes = (recorded ?? []).map((row) => ({
      ...((row as unknown as { tyre_sizes: { display_name: string; slug: string } }).tyre_sizes),
      isStandard: (row as { is_standard: boolean }).is_standard,
    }));

    if (fit) {
      return {
        status: "fits" as const,
        vehicle: `${make.name} ${model.name}`,
        size: size.display_name,
        isStandard: fit.is_standard,
        recordedSizes,
        message: fit.is_standard
          ? `${size.display_name} is the standard size recorded for the ${make.name} ${model.name}.`
          : `${size.display_name} is recorded as a fitting size for the ${make.name} ${model.name}.`,
      };
    }

    if (recordedSizes.length) {
      return {
        status: "not-compatible" as const,
        vehicle: `${make.name} ${model.name}`,
        size: size.display_name,
        recordedSizes,
        message: `${size.display_name} is not among the sizes we have recorded for the ${make.name} ${model.name}.`,
      };
    }

    return {
      status: "confirm" as const,
      vehicle: `${make.name} ${model.name}`,
      size: size.display_name,
      recordedSizes,
      message:
        "We don't have recorded sizes for this model yet. Confirm the size on your tyre sidewall or door frame sticker.",
    };
  });

export const getBlogPrices = createServerFn({ method: "GET" })
  .inputValidator((data: { sizes: string[]; brands: string[] }) => ({
    sizes: z.array(z.string().regex(/^[a-z0-9-]+$/)).max(20).parse(data?.sizes),
    brands: z.array(z.string().regex(/^[a-z0-9-]+$/)).max(10).parse(data?.brands),
  }))
  .handler(async ({ data }) => {
    const db = publicDb();
    const { data: sizes, error: e1 } = await db.from("tyre_sizes").select("id,slug,display_name").in("slug", data.sizes);
    if (e1) throw e1;
    const ids = (sizes ?? []).map((s) => s.id);
    if (!ids.length) return { sizes: [], products: [] };
    const { data: products, error: e2 } = await db.from("products").select(PRODUCT_SELECT).in("size_id", ids).neq("stock_status", "out_of_stock").order("name").limit(300);
    if (e2) throw e2;
    const rows = ((products ?? []) as unknown as ProductRow[]).filter((p) => p.brand && data.brands.includes(p.brand.slug));
    return { sizes: (sizes ?? []).map((s) => ({ slug: s.slug, display_name: s.display_name })), products: rows };
  });

/** Server-side price check for the basket: the only prices an order may use. */
export const validateCart = createServerFn({ method: "POST" })
  .inputValidator((data: { lines: { slug: string; variantId: string | null }[] }) => ({
    lines: z.array(z.object({ slug: z.string().regex(/^[a-z0-9-]+$/).max(120), variantId: z.string().uuid().nullable() })).max(50).parse(data?.lines ?? []),
  }))
  .handler(async ({ data }) => {
    const db = publicDb();
    const slugs = [...new Set(data.lines.map((l) => l.slug))];
    if (!slugs.length) return [];
    const { data: rows, error } = await db.from("products").select(PRODUCT_SELECT).in("slug", slugs);
    if (error) throw error;
    const bySlug = new Map(((rows ?? []) as unknown as ProductRow[]).map((p) => [p.slug, p]));
    return data.lines.map((line) => {
      const product = bySlug.get(line.slug);
      if (!product || product.stock_status === "out_of_stock") return { ...line, status: "missing" as const, price: null, variantLabel: null };
      const price = publicPrice(product);
      if (price.mode === "quote") return { ...line, status: "quote" as const, price: null, variantLabel: null };
      const charge = chargePrice(price, line.variantId);
      if (charge === null) return { ...line, status: "needs_variant" as const, price: null, variantLabel: null };
      const variantLabel = price.mode === "variants" ? price.variants.find((v) => v.id === line.variantId)?.label ?? null : null;
      return { ...line, status: "ok" as const, price: charge, variantLabel };
    });
  });

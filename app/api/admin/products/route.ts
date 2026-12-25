import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/rebox/require-admin";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

const textOrNull = (value: unknown): string | null => {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed || null;
};

const slugify = (value: string) =>
  value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

function validOptionalNumber(
  value: unknown,
  options: { integer?: boolean; minimum?: number } = {},
) {
  if (value === null || value === undefined || value === "") return null;

  const number = Number(value);
  if (
    !Number.isFinite(number) ||
    (options.integer && !Number.isSafeInteger(number)) ||
    (options.minimum !== undefined && number < options.minimum)
  ) {
    return undefined;
  }

  return number;
}

export async function GET(request: Request) {
  const auth = await requireAdmin(request);
  if (auth.response) return auth.response;

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status") || "all";
  const search = searchParams.get("search")?.trim() || "";

  if (!["all", "active", "draft", "archived"].includes(status)) {
    return NextResponse.json({ error: "Invalid product status" }, { status: 400 });
  }

  let query = supabaseAdmin
    .from("products")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(500);

  if (status !== "all") query = query.eq("status", status);

  if (search) {
    const safeSearch = search.replace(/[,%()]/g, " ").trim();
    if (safeSearch) {
      query = query.or(
        `title.ilike.%${safeSearch}%,brand.ilike.%${safeSearch}%,slug.ilike.%${safeSearch}%`,
      );
    }
  }

  const { data: products, error } = await query;

  if (error) {
    console.error("Admin products fetch failed:", error);
    return NextResponse.json(
      { error: "Unable to retrieve products" },
      { status: 500 },
    );
  }

  const productIds = (products ?? []).map((product) => product.id);
  let variants: Record<string, unknown>[] = [];

  if (productIds.length) {
    const { data, error: variantsError } = await supabaseAdmin
      .from("product_variants")
      .select("*")
      .in("product_id", productIds)
      .order("id", { ascending: true });

    if (variantsError) {
      console.error("Admin product variants fetch failed:", variantsError);
      return NextResponse.json(
        { error: "Unable to retrieve product variants" },
        { status: 500 },
      );
    }

    variants = data ?? [];
  }

  return NextResponse.json({
    products: (products ?? []).map((product) => ({
      ...product,
      product_variants: variants.filter(
        (variant) => Number(variant.product_id) === Number(product.id),
      ),
    })),
    count: products?.length ?? 0,
  });
}

export async function POST(request: Request) {
  const auth = await requireAdmin(request);
  if (auth.response) return auth.response;

  let body: Record<string, unknown>;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const title = textOrNull(body.title);
  const brand = textOrNull(body.brand);
  const slug = slugify(textOrNull(body.slug) || title || "");
  const status = body.status === "active" ? "active" : "draft";

  if (!title) {
    return NextResponse.json({ error: "Product title is required" }, { status: 400 });
  }

  if (!slug) {
    return NextResponse.json({ error: "A valid product slug is required" }, { status: 400 });
  }

  if (!Array.isArray(body.variants) || body.variants.length === 0) {
    return NextResponse.json(
      { error: "Add at least one product variant" },
      { status: 400 },
    );
  }

  if (body.variants.length > 100) {
    return NextResponse.json(
      { error: "A product cannot have more than 100 variants" },
      { status: 400 },
    );
  }

  const categoryId = validOptionalNumber(body.category_id, {
    integer: true,
    minimum: 1,
  });

  const originalPrice = validOptionalNumber(body.original_price, { minimum: 0 });
  const warrantyMonths = validOptionalNumber(body.warranty_months, {
    integer: true,
    minimum: 0,
  });

  if (categoryId === undefined || originalPrice === undefined || warrantyMonths === undefined) {
    return NextResponse.json(
      { error: "Category, original price or warranty value is invalid" },
      { status: 400 },
    );
  }

  if (categoryId !== null) {
    const { data: category, error: categoryError } = await supabaseAdmin
      .from("categories")
      .select("id")
      .eq("id", categoryId)
      .maybeSingle();

    if (categoryError || !category) {
      return NextResponse.json({ error: "Selected category was not found" }, { status: 400 });
    }
  }

  const { data: existingSlug, error: slugError } = await supabaseAdmin
    .from("products")
    .select("id")
    .eq("slug", slug)
    .maybeSingle();

  if (slugError) {
    console.error("Product slug check failed:", slugError);
    return NextResponse.json({ error: "Unable to validate product slug" }, { status: 500 });
  }

  if (existingSlug) {
    return NextResponse.json(
      { error: "That product slug is already in use" },
      { status: 409 },
    );
  }

  const rawVariants = body.variants as Record<string, unknown>[];
  const variants: Record<string, unknown>[] = [];

  for (let index = 0; index < rawVariants.length; index += 1) {
    const item = rawVariants[index];

    if (!item || typeof item !== "object" || Array.isArray(item)) {
      return NextResponse.json({ error: `Variant ${index + 1} is invalid` }, { status: 400 });
    }

    const price = validOptionalNumber(item.price, { minimum: 0 });
    const stock = validOptionalNumber(item.stock ?? 0, {
      integer: true,
      minimum: 0,
    });
    const batteryHealth = validOptionalNumber(item.battery_health, {
      integer: true,
      minimum: 0,
    });
    const inspectionScore = validOptionalNumber(item.inspection_score, {
      integer: true,
      minimum: 0,
    });

    if (
      price === null ||
      price === undefined ||
      stock === undefined ||
      batteryHealth === undefined ||
      inspectionScore === undefined
    ) {
      return NextResponse.json(
        { error: `Variant ${index + 1} has an invalid price, stock or inspection value` },
        { status: 400 },
      );
    }

    if (batteryHealth !== null && batteryHealth > 100) {
      return NextResponse.json(
        { error: `Variant ${index + 1} battery health cannot exceed 100` },
        { status: 400 },
      );
    }

    variants.push({
      storage: textOrNull(item.storage),
      colour: textOrNull(item.colour),
      battery_health: batteryHealth,
      price,
      stock,
      image: textOrNull(item.image),
      condition: textOrNull(item.condition),
      inspection_score: inspectionScore,
      is_default: item.is_default === true,
      colour_hex: textOrNull(item.colour_hex),
      sku: textOrNull(item.sku),
    });
  }

  const defaultCount = variants.filter((variant) => variant.is_default === true).length;

  if (defaultCount > 1) {
    return NextResponse.json(
      { error: "Only one variant can be the default variant" },
      { status: 400 },
    );
  }

  if (defaultCount === 0) {
    variants[0].is_default = true;
  }

  const productPayload = {
    title,
    slug,
    brand,
    description: textOrNull(body.description),
    category_id: categoryId,
    ram: textOrNull(body.ram),
    processor: textOrNull(body.processor),
    screen_size: textOrNull(body.screen_size),
    operating_system: textOrNull(body.operating_system),
    warranty_months: warrantyMonths,
    original_price: originalPrice,
    gallery: Array.isArray(body.gallery)
      ? body.gallery.filter((item): item is string => typeof item === "string")
      : [],
    verified: body.verified === true,
    featured: body.featured === true,
    status,
  };

  const { data: product, error: productError } = await supabaseAdmin
    .from("products")
    .insert(productPayload)
    .select("*")
    .single();

  if (productError || !product) {
    console.error("Admin product creation failed:", productError);
    return NextResponse.json(
      { error: "Unable to create product" },
      { status: 500 },
    );
  }

  const variantPayload = variants.map((variant) => ({
    ...variant,
    product_id: product.id,
  }));

  const { data: createdVariants, error: variantError } = await supabaseAdmin
    .from("product_variants")
    .insert(variantPayload)
    .select("*");

  if (variantError || !createdVariants) {
    console.error("Admin variant creation failed:", variantError);

    const { error: rollbackError } = await supabaseAdmin
      .from("products")
      .delete()
      .eq("id", product.id);

    if (rollbackError) {
      console.error("Product rollback failed:", rollbackError);
    }

    return NextResponse.json(
      {
        error: rollbackError
          ? "Variant creation failed and product cleanup needs attention"
          : "Unable to create product variants. Product creation was rolled back.",
      },
      { status: 500 },
    );
  }

  return NextResponse.json(
    { product: { ...product, product_variants: createdVariants } },
    { status: 201 },
  );
}

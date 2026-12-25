import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/rebox/require-admin";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ id: string }>;
};

function numberValue(
  value: unknown,
  options: { integer?: boolean; minimum?: number } = {},
): number | null | undefined {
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

const textOrNull = (value: unknown): string | null =>
  typeof value === "string" ? value.trim() || null : null;

export async function POST(request: Request, context: RouteContext) {
  const auth = await requireAdmin(request);
  if (auth.response) return auth.response;

  const { id: rawId } = await context.params;
  const productId = Number(rawId);

  if (!Number.isSafeInteger(productId) || productId <= 0) {
    return NextResponse.json({ error: "Invalid product ID" }, { status: 400 });
  }

  let body: Record<string, unknown>;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const price = numberValue(body.price, { minimum: 0 });
  const stock = numberValue(body.stock ?? 0, { integer: true, minimum: 0 });
  const batteryHealth = numberValue(body.battery_health, {
    integer: true,
    minimum: 0,
  });
  const inspectionScore = numberValue(body.inspection_score, {
    integer: true,
    minimum: 0,
  });

  if (
    price === null ||
    price === undefined ||
    stock === undefined ||
    batteryHealth === undefined ||
    inspectionScore === undefined ||
    (batteryHealth !== null && batteryHealth > 100)
  ) {
    return NextResponse.json({ error: "Invalid price, stock or inspection values" }, { status: 400 });
  }

  const { data: product, error: productError } = await supabaseAdmin
    .from("products")
    .select("id")
    .eq("id", productId)
    .maybeSingle();

  if (productError) {
    return NextResponse.json({ error: "Unable to retrieve product" }, { status: 500 });
  }

  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  if (body.is_default === true) {
    const { error: unsetError } = await supabaseAdmin
      .from("product_variants")
      .update({ is_default: false })
      .eq("product_id", productId);

    if (unsetError) {
      return NextResponse.json({ error: "Unable to update default variant" }, { status: 500 });
    }
  }

  const { data: variant, error } = await supabaseAdmin
    .from("product_variants")
    .insert({
      product_id: productId,
      storage: textOrNull(body.storage),
      colour: textOrNull(body.colour),
      battery_health: batteryHealth,
      price,
      stock,
      image: textOrNull(body.image),
      condition: textOrNull(body.condition),
      inspection_score: inspectionScore,
      is_default: body.is_default === true,
      colour_hex: textOrNull(body.colour_hex),
      sku: textOrNull(body.sku),
    })
    .select("*")
    .single();

  if (error || !variant) {
    console.error("Variant creation failed:", error);
    return NextResponse.json({ error: "Unable to create variant" }, { status: 500 });
  }

  return NextResponse.json({ variant }, { status: 201 });
}

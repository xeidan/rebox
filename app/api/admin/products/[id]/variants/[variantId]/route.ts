import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/rebox/require-admin";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ id: string; variantId: string }>;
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

export async function PATCH(request: Request, context: RouteContext) {
  const auth = await requireAdmin(request);
  if (auth.response) return auth.response;

  const { id: rawId, variantId: rawVariantId } = await context.params;
  const productId = Number(rawId);
  const variantId = Number(rawVariantId);

  if (
    !Number.isSafeInteger(productId) ||
    productId <= 0 ||
    !Number.isSafeInteger(variantId) ||
    variantId <= 0
  ) {
    return NextResponse.json({ error: "Invalid product or variant ID" }, { status: 400 });
  }

  let body: Record<string, unknown>;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { data: existing, error: fetchError } = await supabaseAdmin
    .from("product_variants")
    .select("id, product_id")
    .eq("id", variantId)
    .eq("product_id", productId)
    .maybeSingle();

  if (fetchError) {
    return NextResponse.json({ error: "Unable to retrieve variant" }, { status: 500 });
  }

  if (!existing) {
    return NextResponse.json({ error: "Variant not found" }, { status: 404 });
  }

  const updates: Record<string, unknown> = {};

  for (const field of ["storage", "colour", "image", "condition", "colour_hex", "sku"]) {
    if (field in body) updates[field] = textOrNull(body[field]);
  }

  const numericFields = [
    { field: "price", integer: false, minimum: 0 },
    { field: "stock", integer: true, minimum: 0 },
    { field: "battery_health", integer: true, minimum: 0 },
    { field: "inspection_score", integer: true, minimum: 0 },
  ] as const;

  for (const item of numericFields) {
    if (!(item.field in body)) continue;

    const value = numberValue(body[item.field], {
      integer: item.integer,
      minimum: item.minimum,
    });

    if (value === undefined || (item.field === "price" && value === null)) {
      return NextResponse.json({ error: `Invalid ${item.field}` }, { status: 400 });
    }

    if (item.field === "battery_health" && value !== null && value > 100) {
      return NextResponse.json({ error: "Battery health cannot exceed 100" }, { status: 400 });
    }

    updates[item.field] = value;
  }

  if ("is_default" in body) {
    if (typeof body.is_default !== "boolean") {
      return NextResponse.json({ error: "Invalid default variant value" }, { status: 400 });
    }

    if (body.is_default) {
      const { error: unsetError } = await supabaseAdmin
        .from("product_variants")
        .update({ is_default: false })
        .eq("product_id", productId);

      if (unsetError) {
        return NextResponse.json({ error: "Unable to update default variant" }, { status: 500 });
      }
    }

    updates.is_default = body.is_default;
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: "No valid variant changes supplied" }, { status: 400 });
  }

  const { data: variant, error } = await supabaseAdmin
    .from("product_variants")
    .update(updates)
    .eq("id", variantId)
    .eq("product_id", productId)
    .select("*")
    .single();

  if (error || !variant) {
    console.error("Variant update failed:", error);
    return NextResponse.json({ error: "Unable to update variant" }, { status: 500 });
  }

  return NextResponse.json({ variant });
}

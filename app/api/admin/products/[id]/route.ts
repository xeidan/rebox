import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/rebox/require-admin";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ id: string }>;
};

const textOrNull = (value: unknown): string | null => {
  if (typeof value !== "string") return null;
  return value.trim() || null;
};

const slugify = (value: string) =>
  value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export async function PATCH(request: Request, context: RouteContext) {
  const auth = await requireAdmin(request);
  if (auth.response) return auth.response;

  const { id: rawId } = await context.params;
  const id = Number(rawId);

  if (!Number.isSafeInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Invalid product ID" }, { status: 400 });
  }

  let body: Record<string, unknown>;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { data: existing, error: fetchError } = await supabaseAdmin
    .from("products")
    .select("id")
    .eq("id", id)
    .maybeSingle();

  if (fetchError) {
    console.error("Product lookup failed:", fetchError);
    return NextResponse.json({ error: "Unable to retrieve product" }, { status: 500 });
  }

  if (!existing) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  const updates: Record<string, unknown> = {};

  if ("title" in body) {
    const title = textOrNull(body.title);
    if (!title) {
      return NextResponse.json({ error: "Product title cannot be empty" }, { status: 400 });
    }
    updates.title = title;
  }

  if ("slug" in body) {
    const slug = slugify(textOrNull(body.slug) || "");
    if (!slug) {
      return NextResponse.json({ error: "A valid product slug is required" }, { status: 400 });
    }

    const { data: duplicate, error } = await supabaseAdmin
      .from("products")
      .select("id")
      .eq("slug", slug)
      .neq("id", id)
      .maybeSingle();

    if (error) {
      return NextResponse.json({ error: "Unable to validate product slug" }, { status: 500 });
    }

    if (duplicate) {
      return NextResponse.json({ error: "That product slug is already in use" }, { status: 409 });
    }

    updates.slug = slug;
  }

  for (const field of [
    "brand",
    "description",
    "ram",
    "processor",
    "screen_size",
    "operating_system",
  ]) {
    if (field in body) updates[field] = textOrNull(body[field]);
  }

  for (const field of ["original_price", "warranty_months", "category_id"]) {
    if (!(field in body)) continue;

    const value = body[field];
    if (value === null || value === "") {
      updates[field] = null;
      continue;
    }

    const number = Number(value);
    const integerField = field === "warranty_months" || field === "category_id";

    if (
      !Number.isFinite(number) ||
      number < (field === "category_id" ? 1 : 0) ||
      (integerField && !Number.isSafeInteger(number))
    ) {
      return NextResponse.json({ error: `Invalid ${field}` }, { status: 400 });
    }

    updates[field] = number;
  }

  if ("category_id" in updates && updates.category_id !== null) {
    const { data: category, error } = await supabaseAdmin
      .from("categories")
      .select("id")
      .eq("id", updates.category_id)
      .maybeSingle();

    if (error || !category) {
      return NextResponse.json({ error: "Selected category was not found" }, { status: 400 });
    }
  }

  if ("status" in body) {
    if (!["active", "draft", "archived"].includes(String(body.status))) {
      return NextResponse.json({ error: "Invalid product status" }, { status: 400 });
    }
    updates.status = body.status;
  }

  for (const field of ["verified", "featured"]) {
    if (field in body) {
      if (typeof body[field] !== "boolean") {
        return NextResponse.json({ error: `Invalid ${field} value` }, { status: 400 });
      }
      updates[field] = body[field];
    }
  }

  if ("gallery" in body) {
    if (
      !Array.isArray(body.gallery) ||
      body.gallery.some((item) => typeof item !== "string")
    ) {
      return NextResponse.json({ error: "Gallery must be an array of image URLs" }, { status: 400 });
    }
    updates.gallery = body.gallery;
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: "No valid product changes supplied" }, { status: 400 });
  }

  updates.updated_at = new Date().toISOString();

  const { data: product, error } = await supabaseAdmin
    .from("products")
    .update(updates)
    .eq("id", id)
    .select("*")
    .single();

  if (error || !product) {
    console.error("Product update failed:", error);
    return NextResponse.json({ error: "Unable to update product" }, { status: 500 });
  }

  return NextResponse.json({ product });
}

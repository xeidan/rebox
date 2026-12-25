import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/rebox/require-admin";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await requireAdmin(request);
  if (auth.response) return auth.response;

  const { data, error } = await supabaseAdmin
    .from("categories")
    .select("id, title, slug, image, featured, display_order")
    .order("display_order", { ascending: true })
    .order("title", { ascending: true });

  if (error) {
    console.error("Admin categories fetch failed:", error);
    return NextResponse.json(
      { error: "Unable to retrieve categories" },
      { status: 500 },
    );
  }

  return NextResponse.json({
    categories: data ?? [],
    count: data?.length ?? 0,
  });
}

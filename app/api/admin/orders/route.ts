import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/rebox/require-admin";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function GET(request: Request) {
  const auth = await requireAdmin(request);
  if (auth.response) return auth.response;

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status") || "all";
  const search = searchParams.get("search")?.trim() || "";

  let query = supabaseAdmin
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);

  if (status !== "all") {
    query = query.eq("order_status", status);
  }

  if (search) {
    query = query.or(
      `order_number.ilike.%${search}%,recipient_name.ilike.%${search}%,recipient_phone.ilike.%${search}%`
    );
  }

  const { data: orders, error } = await query;

  if (error) {
    console.error("Admin orders fetch failed:", error);
    return NextResponse.json(
      { error: "Unable to retrieve orders" },
      { status: 500 }
    );
  }

  const orderIds = (orders || []).map((order) => order.id);

  let items: Record<string, unknown>[] = [];

  if (orderIds.length) {
    const { data, error: itemsError } = await supabaseAdmin
      .from("order_items")
      .select("*")
      .in("order_id", orderIds);

    if (itemsError) {
      console.error("Admin order items fetch failed:", itemsError);
      return NextResponse.json(
        { error: "Unable to retrieve order items" },
        { status: 500 }
      );
    }

    items = data || [];
  }

  return NextResponse.json({
    orders: orders || [],
    items,
    count: orders?.length || 0,
  });
}

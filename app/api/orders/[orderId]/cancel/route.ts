import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

type RouteContext = {
  params: Promise<{ orderId: string }>;
};

export async function POST(
  _request: Request,
  { params }: RouteContext
) {
  try {
    const { orderId } = await params;

    if (!/^[1-9]\d*$/.test(orderId)) {
      return NextResponse.json(
        { error: "Invalid order ID." },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "You must be signed in." },
        { status: 401 }
      );
    }

    const { data: customer, error: customerError } =
      await supabaseAdmin
        .from("users")
        .select("id")
        .eq("auth_user_id", user.id)
        .eq("role", "customer")
        .eq("status", "active")
        .maybeSingle();

    if (customerError || !customer) {
      return NextResponse.json(
        { error: "Customer account not found." },
        { status: 403 }
      );
    }

    const { data: order, error: orderError } = await supabaseAdmin
      .from("orders")
      .select("id, user_id")
      .eq("id", Number(orderId))
      .maybeSingle();

    if (orderError || !order) {
      return NextResponse.json(
        { error: "Order not found." },
        { status: 404 }
      );
    }

    if (order.user_id !== customer.id) {
      return NextResponse.json(
        { error: "You cannot cancel this order." },
        { status: 403 }
      );
    }

    const { data, error } = await supabaseAdmin.rpc(
      "release_checkout_order",
      {
        p_order_id: Number(orderId),
        p_expired: false,
      }
    );

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 409 }
      );
    }

    return NextResponse.json({
      success: true,
      result: data,
    });
  } catch {
    return NextResponse.json(
      { error: "An unexpected error occurred." },
      { status: 500 }
    );
  }
}

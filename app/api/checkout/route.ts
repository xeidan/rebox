import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Please sign in to continue." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const {
      items,
      idempotencyKey,
      recipientName,
      recipientPhone,
      deliveryAddress,
      deliveryCity,
      deliveryState,
      deliveryNotes,
    } = body;

    const uuidPattern =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

    if (!uuidPattern.test(idempotencyKey || "")) {
      return NextResponse.json(
        { error: "Invalid checkout request. Please try again." },
        { status: 400 }
      );
    }

    if (
      !Array.isArray(items) ||
      items.length < 1 ||
      items.length > 20
    ) {
      return NextResponse.json(
        { error: "Your cart must contain between 1 and 20 items." },
        { status: 400 }
      );
    }

    const cleanItems = items.map((item) => ({
      variant_id: item?.variantId,
      quantity: item?.quantity,
    }));

    const validItems = cleanItems.every(
      (item) =>
        Number.isSafeInteger(item.variant_id) &&
        item.variant_id > 0 &&
        Number.isSafeInteger(item.quantity) &&
        item.quantity > 0 &&
        item.quantity <= 10
    );

    if (!validItems) {
      return NextResponse.json(
        { error: "Your cart contains invalid items or quantities." },
        { status: 400 }
      );
    }

    if (
      new Set(cleanItems.map((item) => item.variant_id)).size !==
      cleanItems.length
    ) {
      return NextResponse.json(
        { error: "Your cart contains duplicate items." },
        { status: 400 }
      );
    }

    const requiredFields = [
      recipientName,
      recipientPhone,
      deliveryAddress,
      deliveryCity,
      deliveryState,
    ];

    if (
      requiredFields.some(
        (value) => typeof value !== "string" || !value.trim()
      )
    ) {
      return NextResponse.json(
        { error: "Please complete all required delivery details." },
        { status: 400 }
      );
    }

    if (
      recipientName.length > 120 ||
      recipientPhone.length > 30 ||
      deliveryAddress.length > 500 ||
      deliveryCity.length > 100 ||
      deliveryState.length > 100 ||
      (deliveryNotes && deliveryNotes.length > 500)
    ) {
      return NextResponse.json(
        { error: "One or more delivery fields are too long." },
        { status: 400 }
      );
    }

    const { error: expiryError } = await supabaseAdmin.rpc(
      "release_expired_checkout_orders"
    );

    if (expiryError) {
      console.error("Checkout expiry release failed:", expiryError);
      return NextResponse.json(
        { error: "Checkout is temporarily unavailable." },
        { status: 500 }
      );
    }

    const { data, error } = await supabaseAdmin.rpc(
      "create_checkout_order",
      {
        p_auth_user_id: user.id,
        p_idempotency_key: idempotencyKey,
        p_items: cleanItems,
        p_recipient_name: recipientName.trim(),
        p_recipient_phone: recipientPhone.trim(),
        p_delivery_address: deliveryAddress.trim(),
        p_delivery_city: deliveryCity.trim(),
        p_delivery_state: deliveryState.trim(),
        p_delivery_notes: deliveryNotes?.trim() || null,
      }
    );

    if (error) {
      console.error("Checkout order creation failed:", error);

      const message = error.message.toLowerCase();

      if (
        message.includes("stock") ||
        message.includes("available") ||
        message.includes("active") ||
        message.includes("quantity") ||
        message.includes("invalid")
      ) {
        return NextResponse.json(
          { error: "An item in your cart is unavailable. Please review your cart." },
          { status: 409 }
        );
      }

      return NextResponse.json(
        { error: "We could not create your order. Please try again." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { success: true, order: data },
      { status: 201 }
    );
  } catch (error) {
    console.error("Checkout API error:", error);

    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}

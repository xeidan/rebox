import { randomUUID } from "node:crypto";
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
    const orderId = Number(body.orderId);

    if (!Number.isSafeInteger(orderId) || orderId <= 0) {
      return NextResponse.json(
        { error: "Invalid order." },
        { status: 400 }
      );
    }

    const { data: customer, error: customerError } =
      await supabaseAdmin
        .from("users")
        .select("id, email")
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
      .select("id, user_id, order_number, total_amount, currency, payment_status, order_status, reservation_expires_at")
      .eq("id", orderId)
      .eq("user_id", customer.id)
      .maybeSingle();

    if (orderError || !order) {
      return NextResponse.json(
        { error: "Order not found." },
        { status: 404 }
      );
    }

    if (
      order.payment_status !== "pending" ||
      order.order_status !== "pending_payment" ||
      !order.reservation_expires_at ||
      new Date(order.reservation_expires_at).getTime() <= Date.now()
    ) {
      return NextResponse.json(
        { error: "This order is no longer available for payment." },
        { status: 409 }
      );
    }

    const amountKobo = Math.round(Number(order.total_amount) * 100);

    if (!Number.isSafeInteger(amountKobo) || amountKobo <= 0) {
      return NextResponse.json(
        { error: "Invalid order amount." },
        { status: 400 }
      );
    }

    const secretKey = process.env.PAYSTACK_SECRET_KEY;
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

    if (!secretKey?.startsWith("sk_test_") || !siteUrl) {
      console.error("Paystack test configuration is missing.");
      return NextResponse.json(
        { error: "Payment service is not configured." },
        { status: 503 }
      );
    }

    const reference = `REBOX_${order.id}_${randomUUID().replaceAll("-", "")}`;

    const { error: transactionError } = await supabaseAdmin
      .from("payment_transactions")
      .insert({
        order_id: order.id,
        provider: "paystack",
        reference,
        amount: order.total_amount,
        currency: "NGN",
        status: "pending",
      });

    if (transactionError) {
      console.error("Payment transaction creation failed:", transactionError);
      return NextResponse.json(
        { error: "Could not prepare payment. Please try again." },
        { status: 500 }
      );
    }

    const paystackResponse = await fetch(
      "https://api.paystack.co/transaction/initialize",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${secretKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: user.email,
          amount: amountKobo,
          currency: "NGN",
          reference,
          callback_url: `${siteUrl.replace(/\/$/, "")}/api/payments/verify`,
          metadata: {
            order_id: order.id,
            order_number: order.order_number,
          },
        }),
        cache: "no-store",
      }
    );

    const paystackData = await paystackResponse.json();

    if (!paystackResponse.ok || !paystackData.status) {
      await supabaseAdmin
        .from("payment_transactions")
        .update({
          status: "failed",
          gateway_response: paystackData,
          updated_at: new Date().toISOString(),
        })
        .eq("reference", reference);

      console.error("Paystack initialization failed:", paystackData);

      return NextResponse.json(
        { error: "Paystack could not start your payment. Please try again." },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      authorizationUrl: paystackData.data.authorization_url,
      reference,
    });
  } catch (error) {
    console.error("Payment initialization error:", error);

    return NextResponse.json(
      { error: "Unable to initialize payment." },
      { status: 500 }
    );
  }
}

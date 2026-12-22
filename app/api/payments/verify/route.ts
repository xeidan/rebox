import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";

function confirmationUrl(reference: string, siteUrl: string) {
  const url = new URL("/checkout/confirmation", siteUrl);
  url.searchParams.set("reference", reference);
  return url;
}

export async function GET(request: Request) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  const secretKey = process.env.PAYSTACK_SECRET_KEY;

  if (!siteUrl || !secretKey?.startsWith("sk_test_")) {
    return NextResponse.json(
      { error: "Payment verification is not configured." },
      { status: 503 }
    );
  }

  const requestUrl = new URL(request.url);
  const reference = requestUrl.searchParams.get("reference");

  if (!reference || reference.length > 150) {
    return NextResponse.json(
      { error: "Invalid payment reference." },
      { status: 400 }
    );
  }

  try {
    const response = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${secretKey}`,
          "Content-Type": "application/json",
        },
        cache: "no-store",
        signal: AbortSignal.timeout(15000),
      }
    );

    const result = await response.json();

    if (!response.ok || result.status !== true || !result.data) {
      console.error("Paystack verification request failed:", result);

      return NextResponse.redirect(
        confirmationUrl(reference, siteUrl)
      );
    }

    const payment = result.data;

    if (
      payment.reference !== reference ||
      payment.currency !== "NGN" ||
      !Number.isSafeInteger(payment.amount) ||
      payment.amount <= 0
    ) {
      console.error("Paystack verification data mismatch:", {
        reference,
        returnedReference: payment.reference,
        currency: payment.currency,
        amount: payment.amount,
      });

      return NextResponse.json(
        { error: "Payment verification data did not match." },
        { status: 400 }
      );
    }

    if (payment.status !== "success") {
      if (payment.status === "failed") {
        await supabaseAdmin
          .from("payment_transactions")
          .update({
            status: "failed",
            gateway_response: payment,
            updated_at: new Date().toISOString(),
          })
          .eq("reference", reference)
          .eq("provider", "paystack")
          .eq("status", "pending");
      }

      return NextResponse.redirect(
        confirmationUrl(reference, siteUrl)
      );
    }

    const { data, error } = await supabaseAdmin.rpc(
      "confirm_paystack_payment",
      {
        p_reference: reference,
        p_amount_kobo: payment.amount,
        p_transaction_id: String(payment.id),
        p_gateway_response: payment,
      }
    );

    if (error) {
      console.error("Payment confirmation database error:", error);

      return NextResponse.json(
        { error: "Payment was verified but order confirmation failed." },
        { status: 500 }
      );
    }

    if (data?.refund_required) {
      console.error("Payment requires refund review:", {
        reference,
        orderId: data.order_id,
      });
    }

    return NextResponse.redirect(
      confirmationUrl(reference, siteUrl)
    );
  } catch (error) {
    console.error("Payment verification error:", error);

    return NextResponse.json(
      { error: "Unable to verify payment at this time." },
      { status: 500 }
    );
  }
}

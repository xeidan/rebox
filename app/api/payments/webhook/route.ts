import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const secretKey = process.env.PAYSTACK_SECRET_KEY;

  if (!secretKey?.startsWith("sk_test_")) {
    console.error("Paystack webhook configuration is missing.");
    return NextResponse.json(
      { error: "Webhook is not configured." },
      { status: 503 }
    );
  }

  try {
    const signature = request.headers.get("x-paystack-signature");

    if (!signature || !/^[a-f0-9]{128}$/i.test(signature)) {
      return NextResponse.json(
        { error: "Invalid signature." },
        { status: 401 }
      );
    }

    const rawBody = await request.text();

    const expectedSignature = createHmac("sha512", secretKey)
      .update(rawBody)
      .digest("hex");

    const expectedBuffer = Buffer.from(expectedSignature, "hex");
    const receivedBuffer = Buffer.from(signature, "hex");

    if (
      expectedBuffer.length !== receivedBuffer.length ||
      !timingSafeEqual(expectedBuffer, receivedBuffer)
    ) {
      return NextResponse.json(
        { error: "Signature verification failed." },
        { status: 401 }
      );
    }

    const event = JSON.parse(rawBody);

    if (event.event !== "charge.success") {
      return NextResponse.json({ received: true });
    }

    const reference = event.data?.reference;

    if (
      typeof reference !== "string" ||
      reference.length === 0 ||
      reference.length > 150
    ) {
      return NextResponse.json(
        { error: "Invalid payment reference." },
        { status: 400 }
      );
    }

    const verificationResponse = await fetch(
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

    const verification = await verificationResponse.json();

    if (
      !verificationResponse.ok ||
      verification.status !== true ||
      !verification.data
    ) {
      console.error("Webhook payment verification failed:", verification);

      return NextResponse.json(
        { error: "Could not verify payment." },
        { status: 502 }
      );
    }

    const payment = verification.data;

    if (
      payment.status !== "success" ||
      payment.reference !== reference ||
      payment.currency !== "NGN" ||
      !Number.isSafeInteger(payment.amount) ||
      payment.amount <= 0
    ) {
      console.error("Webhook payment details did not match:", {
        reference,
        returnedReference: payment.reference,
        status: payment.status,
        currency: payment.currency,
        amount: payment.amount,
      });

      return NextResponse.json(
        { error: "Payment details did not match." },
        { status: 400 }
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
      console.error("Webhook database confirmation failed:", error);

      return NextResponse.json(
        { error: "Could not confirm payment." },
        { status: 500 }
      );
    }

    if (data?.refund_required) {
      console.error("Payment requires refund review:", {
        reference,
        orderId: data.order_id,
      });
    }

    return NextResponse.json({
      received: true,
      confirmed: true,
    });
  } catch (error) {
    console.error("Paystack webhook error:", error);

    return NextResponse.json(
      { error: "Webhook processing failed." },
      { status: 500 }
    );
  }
}

import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

type Props = {
  searchParams: Promise<{
    reference?: string;
  }>;
};

export default async function CheckoutConfirmationPage({
  searchParams,
}: Props) {
  const { reference } = await searchParams;

  if (!reference || reference.length > 150) {
    return (
      <main className="mx-auto flex min-h-[65vh] max-w-2xl items-center justify-center px-5">
        <div className="w-full rounded-3xl border border-gray-200 bg-white p-8 text-center">
          <h1 className="text-2xl font-bold text-[#211832]">
            Invalid payment reference
          </h1>
          <p className="mt-3 text-sm text-gray-600">
            We could not find the payment reference. Please check your orders
            or contact REBOX support.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex rounded-full bg-[#211832] px-6 py-3 text-sm font-semibold text-white"
          >
            Return to REBOX
          </Link>
        </div>
      </main>
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: customer } = await supabaseAdmin
    .from("users")
    .select("id")
    .eq("auth_user_id", user.id)
    .eq("role", "customer")
    .eq("status", "active")
    .maybeSingle();

  if (!customer) {
    redirect("/");
  }

  const { data: payment } = await supabaseAdmin
    .from("payment_transactions")
    .select("order_id, status, amount, currency")
    .eq("reference", reference)
    .eq("provider", "paystack")
    .maybeSingle();

  if (!payment) {
    return (
      <main className="mx-auto flex min-h-[65vh] max-w-2xl items-center justify-center px-5">
        <div className="w-full rounded-3xl border border-gray-200 bg-white p-8 text-center">
          <h1 className="text-2xl font-bold text-[#211832]">
            Payment not found
          </h1>
          <p className="mt-3 text-sm text-gray-600">
            We could not find this payment. Please contact REBOX support if
            money was deducted from your account.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex rounded-full bg-[#211832] px-6 py-3 text-sm font-semibold text-white"
          >
            Return to REBOX
          </Link>
        </div>
      </main>
    );
  }

  const { data: order } = await supabaseAdmin
    .from("orders")
    .select("order_number, user_id, payment_status, order_status, total_amount")
    .eq("id", payment.order_id)
    .eq("user_id", customer.id)
    .maybeSingle();

  if (!order) {
    return (
      <main className="mx-auto flex min-h-[65vh] max-w-2xl items-center justify-center px-5">
        <div className="w-full rounded-3xl border border-gray-200 bg-white p-8 text-center">
          <h1 className="text-2xl font-bold text-[#211832]">
            Order not found
          </h1>
          <p className="mt-3 text-sm text-gray-600">
            We could not match this payment to your account. Contact REBOX
            support if you were charged.
          </p>
        </div>
      </main>
    );
  }

  const paid = order.payment_status === "paid";
const refundRequired = payment.status === "refund_required";
const needsReview =
  refundRequired || (payment.status === "success" && !paid);

const title = paid
  ? "Payment successful"
  : refundRequired
    ? "Refund review required"
    : needsReview
      ? "Payment needs review"
      : payment.status === "failed"
        ? "Payment failed"
        : "Payment pending";

const message = paid
  ? "Your payment has been confirmed. Your order is now being processed."
  : refundRequired
    ? "Your payment was received, but the order reservation expired. Your payment requires a refund review. Please contact REBOX support."
    : needsReview
      ? "Paystack reports a successful payment, but REBOX has not confirmed the order. Our team needs to review this payment."
      : payment.status === "failed"
        ? "Your payment was not successful. If money was deducted, contact REBOX support."
        : "Your payment has not yet been confirmed. Please allow a short time for verification.";

  return (
    <main className="mx-auto flex min-h-[65vh] max-w-2xl items-center justify-center px-5 py-12">
      <div className="w-full rounded-3xl border border-gray-200 bg-white p-8 text-center shadow-sm">
        <div
          className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full text-2xl font-bold ${
            paid
              ? "bg-green-100 text-green-700"
              : needsReview
                ? "bg-amber-100 text-amber-700"
                : "bg-gray-100 text-gray-600"
          }`}
        >
          {paid ? "✓" : needsReview ? "!" : "…"}
        </div>

        <h1 className="mt-5 text-2xl font-bold text-[#211832]">
          {title}
        </h1>

        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-gray-600">
          {message}
        </p>

        <div className="mt-7 rounded-2xl bg-gray-50 p-5 text-left">
          <div className="flex justify-between gap-4 py-2 text-sm">
            <span className="text-gray-500">Order number</span>
            <span className="font-semibold text-[#211832]">
              {order.order_number}
            </span>
          </div>
          <div className="flex justify-between gap-4 py-2 text-sm">
            <span className="text-gray-500">Order total</span>
            <span className="font-semibold text-[#211832]">
              ₦{Number(order.total_amount).toLocaleString("en-NG")}
            </span>
          </div>
          <div className="flex justify-between gap-4 py-2 text-sm">
            <span className="text-gray-500">Order status</span>
            <span className="font-semibold capitalize text-[#211832]">
              {order.order_status.replaceAll("_", " ")}
            </span>
          </div>
        </div>

        <Link
          href="/"
          className="mt-7 inline-flex rounded-full bg-[#211832] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#6b50c9]"
        >
          Continue shopping
        </Link>
      </div>
    </main>
  );
}

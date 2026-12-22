"use client";

import { useState } from "react";
import Link from "next/link";
import { useCart } from "@/components/cart/cart-provider";
import { ArrowLeft, ArrowRight, ShieldCheck } from "lucide-react";

function money(value: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(value);
}

type CheckoutOrder = {
  id: number;
  order_number?: string;
};

export default function CheckoutForm() {
  const { items, ready, subtotal, clearCart } = useCart();

  const [recipientName, setRecipientName] = useState("");
  const [recipientPhone, setRecipientPhone] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [deliveryCity, setDeliveryCity] = useState("");
  const [deliveryState, setDeliveryState] = useState("");
  const [deliveryNotes, setDeliveryNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [order, setOrder] = useState<CheckoutOrder | null>(null);
  const [idempotencyKey] = useState(() => crypto.randomUUID());

  async function initializePayment(orderId: number) {
    const response = await fetch("/api/payments/initialize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId }),
    });

    const result = await response.json();

    if (!response.ok || !result.success || !result.authorizationUrl) {
      throw new Error(
        result.error || "Unable to start payment. Please try again."
      );
    }

    if (
      typeof result.authorizationUrl !== "string" ||
      !result.authorizationUrl.startsWith("https://checkout.paystack.com/")
    ) {
      throw new Error("Paystack returned an invalid checkout URL.");
    }

    clearCart();
    window.location.assign(result.authorizationUrl);
  }

  async function submitOrder(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idempotencyKey,
          items: items.map((item) => ({
            variantId: item.variantId,
            quantity: item.quantity,
          })),
          recipientName,
          recipientPhone,
          deliveryAddress,
          deliveryCity,
          deliveryState,
          deliveryNotes,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to place your order.");
      }

      const createdOrder = result.order;

      const createdOrderId = Number(
        createdOrder?.order_id ?? createdOrder?.id
      );

      if (
        !Number.isSafeInteger(createdOrderId) ||
        createdOrderId <= 0
      ) {
        throw new Error("The order was created but its ID was not returned.");
      }

      const orderData: CheckoutOrder = {
        id: createdOrderId,
        order_number:
          typeof createdOrder.order_number === "string"
            ? createdOrder.order_number
            : undefined,
      };

      setOrder(orderData);
      await initializePayment(orderData.id);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  async function retryPayment() {
    if (!order) return;

    setLoading(true);
    setError("");

    try {
      await initializePayment(order.id);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to start payment. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  if (!ready) {
    return <main className="min-h-[60vh] bg-[#f8f7fb]" />;
  }

  if (order) {
    return (
      <main className="min-h-[65vh] bg-[#f8f7fb] px-4 py-16 text-[#211a32]">
        <section className="mx-auto max-w-xl rounded-3xl border border-[#eeeaf4] bg-white p-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#f2effa] text-[#6b50c9]">
            <ShieldCheck size={30} />
          </div>

          <p className="mt-6 text-xs font-bold uppercase tracking-widest text-[#6b50c9]">
            Order created
          </p>

          <h1 className="mt-2 text-2xl font-bold">
            Your order is reserved
          </h1>

          {order.order_number && (
            <p className="mt-3 text-sm text-[#777184]">
              Order number: <strong>{order.order_number}</strong>
            </p>
          )}

          <p className="mt-4 text-sm leading-6 text-[#777184]">
            Your items are reserved for a limited time. Complete your payment
            securely through Paystack to confirm your order.
          </p>

          {error && (
            <p
              role="alert"
              className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-700"
            >
              {error}
            </p>
          )}

          <button
            type="button"
            onClick={retryPayment}
            disabled={loading}
            className="mt-8 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#211832] px-7 text-sm font-bold text-white hover:bg-[#6b50c9] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Connecting to Paystack..." : "Continue to payment"}
            {!loading && <ArrowRight size={16} />}
          </button>

          <p className="mt-4 text-xs text-[#9993a2]">
            Your order reservation is time-limited.
          </p>
        </section>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="min-h-[60vh] bg-[#f8f7fb] px-4 py-16 text-center text-[#211a32]">
        <h1 className="text-2xl font-bold">Your cart is empty</h1>
        <Link
          href="/products"
          className="mt-5 inline-block text-sm font-bold text-[#6b50c9]"
        >
          Continue shopping
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f8f7fb] px-4 py-10 text-[#211a32]">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/cart"
          className="inline-flex items-center gap-2 text-sm text-[#777184] hover:text-[#6b50c9]"
        >
          <ArrowLeft size={16} /> Back to cart
        </Link>

        <h1 className="mt-7 text-3xl font-bold">Checkout</h1>
        <p className="mt-2 text-sm text-[#898395]">
          Enter the details for your delivery.
        </p>

        <div className="mt-8 grid items-start gap-7 lg:grid-cols-[1fr_360px]">
          <form
            onSubmit={submitOrder}
            className="space-y-6 rounded-3xl border border-[#eeeaf4] bg-white p-6 sm:p-8"
          >
            <section>
              <h2 className="text-lg font-bold">Delivery details</h2>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-semibold sm:col-span-2">
                  Recipient name
                  <input
                    required
                    maxLength={120}
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    className="mt-2 h-12 w-full rounded-xl border border-[#e8e3ef] px-4 font-normal outline-none focus:border-[#6b50c9]"
                    placeholder="Full name"
                  />
                </label>

                <label className="text-sm font-semibold sm:col-span-2">
                  Phone number
                  <input
                    required
                    maxLength={30}
                    type="tel"
                    value={recipientPhone}
                    onChange={(e) => setRecipientPhone(e.target.value)}
                    className="mt-2 h-12 w-full rounded-xl border border-[#e8e3ef] px-4 font-normal outline-none focus:border-[#6b50c9]"
                    placeholder="Phone number"
                  />
                </label>

                <label className="text-sm font-semibold sm:col-span-2">
                  Street address
                  <textarea
                    required
                    maxLength={500}
                    rows={3}
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    className="mt-2 w-full rounded-xl border border-[#e8e3ef] p-4 font-normal outline-none focus:border-[#6b50c9]"
                    placeholder="House number, street and area"
                  />
                </label>

                <label className="text-sm font-semibold">
                  City
                  <input
                    required
                    maxLength={100}
                    value={deliveryCity}
                    onChange={(e) => setDeliveryCity(e.target.value)}
                    className="mt-2 h-12 w-full rounded-xl border border-[#e8e3ef] px-4 font-normal outline-none focus:border-[#6b50c9]"
                    placeholder="City"
                  />
                </label>

                <label className="text-sm font-semibold">
                  State
                  <input
                    required
                    maxLength={100}
                    value={deliveryState}
                    onChange={(e) => setDeliveryState(e.target.value)}
                    className="mt-2 h-12 w-full rounded-xl border border-[#e8e3ef] px-4 font-normal outline-none focus:border-[#6b50c9]"
                    placeholder="State"
                  />
                </label>

                <label className="text-sm font-semibold sm:col-span-2">
                  Delivery notes{" "}
                  <span className="font-normal text-[#9993a2]">
                    (optional)
                  </span>
                  <textarea
                    maxLength={500}
                    rows={2}
                    value={deliveryNotes}
                    onChange={(e) => setDeliveryNotes(e.target.value)}
                    className="mt-2 w-full rounded-xl border border-[#e8e3ef] p-4 font-normal outline-none focus:border-[#6b50c9]"
                    placeholder="Landmark or extra directions"
                  />
                </label>
              </div>
            </section>

            {error && (
              <p
                role="alert"
                className="rounded-xl bg-red-50 p-3 text-sm text-red-700"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex h-13 w-full items-center justify-center gap-2 rounded-full bg-[#211832] px-6 text-sm font-bold text-white hover:bg-[#6b50c9] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Preparing payment..." : "Proceed to payment"}
              {!loading && <ArrowRight size={16} />}
            </button>

            <p className="text-center text-xs leading-5 text-[#9993a2]">
              Secure payment is processed by Paystack.
            </p>
          </form>

          <aside className="rounded-3xl border border-[#eeeaf4] bg-white p-6 lg:sticky lg:top-28">
            <h2 className="text-lg font-bold">Order summary</h2>

            <div className="mt-5 space-y-4">
              {items.map((item) => (
                <div
                  key={item.variantId}
                  className="flex justify-between gap-4 text-sm"
                >
                  <div>
                    <p className="font-semibold">{item.title}</p>
                    <p className="mt-1 text-xs text-[#898395]">
                      {item.storage} · Qty {item.quantity}
                    </p>
                  </div>

                  <span className="shrink-0 font-semibold">
                    {money(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-6 border-t border-[#eeeaf4] pt-5">
              <div className="flex justify-between text-sm font-bold">
                <span>Subtotal</span>
                <span>{money(subtotal)}</span>
              </div>

              <div className="mt-3 flex justify-between text-sm text-[#777184]">
                <span>Delivery</span>
                <span>Confirmed later</span>
              </div>
            </div>

            <div className="mt-5 flex gap-2 rounded-xl bg-[#f7f5fb] p-3">
              <ShieldCheck
                size={17}
                className="mt-0.5 shrink-0 text-[#6b50c9]"
              />
              <p className="text-xs leading-5 text-[#777184]">
                Final prices and stock are checked securely before your order
                is created.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Order = {
  id: number;
  order_number: string;
  recipient_name: string | null;
  recipient_phone: string | null;
  delivery_address: string | null;
  delivery_city: string | null;
  delivery_state: string | null;
  total_amount: number;
  payment_status: string;
  order_status: string;
  tracking_number: string | null;
  created_at: string;
};

type OrderItem = {
  id: number;
  order_id: number;
  product_title: string | null;
  variant_storage: string | null;
  variant_colour: string | null;
  variant_condition: string | null;
  quantity: number;
  unit_price: number;
  subtotal: number;
};

const filters = [
  "all",
  "pending_payment",
  "processing",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
];

const money = (amount: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));

export default function AdminOrdersPage() {
  const router = useRouter();
  const [token, setToken] = useState("");
  const [orders, setOrders] = useState<Order[]>([]);
  const [items, setItems] = useState<OrderItem[]>([]);
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOrders = useCallback(
    async (accessToken: string, filter: string, term: string) => {
      setLoading(true);
      setError("");

      try {
        const params = new URLSearchParams({ status: filter });
        if (term.trim()) params.set("search", term.trim());

        const response = await fetch(
          `/api/admin/orders?${params.toString()}`,
          {
            headers: { Authorization: `Bearer ${accessToken}` },
            cache: "no-store",
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || "Unable to load orders");
        }

        setOrders(result.orders || []);
        setItems(result.items || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unable to load orders");
      } finally {
        setLoading(false);
      }
    },
    []
  );



  useEffect(() => {
    let mounted = true;
    const supabase = createClient();

    async function initialise() {
      const { data, error } = await supabase.auth.getSession();

      if (!mounted) return;

      const accessToken = data.session?.access_token || "";

      if (error || !accessToken) {
        router.replace("/admin/login");
        return;
      }

      setToken(accessToken);
      await loadOrders(accessToken, status, search);
    }

    initialise();

    return () => {
      mounted = false;
    };
  }, [loadOrders, router, status, search]);

  const selectedOrder = orders.find((order) => order.id === selected);
  const selectedItems = items.filter((item) => item.order_id === selected);

  return (
    <main className="min-h-screen bg-[#f7f8fa]">

      <section className="mx-auto max-w-7xl px-5 py-10">
        <div className="mb-8">
          <p className="text-sm font-medium text-purple-700">OPERATIONS</p>
          <h1 className="mt-2 text-3xl font-bold text-gray-950">
            Orders
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            View customer orders, payments and delivery details.
          </p>
        </div>

        <div className="mb-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <p className="text-sm text-gray-500">Orders shown</p>
            <p className="mt-2 text-2xl font-bold text-gray-950">
              {orders.length}
            </p>
          </div>
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <p className="text-sm text-gray-500">Paid orders shown</p>
            <p className="mt-2 text-2xl font-bold text-gray-950">
              {orders.filter((order) => order.payment_status === "paid").length}
            </p>
          </div>
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <p className="text-sm text-gray-500">Revenue from paid orders shown</p>
            <p className="mt-2 text-2xl font-bold text-gray-950">
              {money(
                orders
                  .filter((order) => order.payment_status === "paid")
                  .reduce((sum, order) => sum + Number(order.total_amount), 0)
              )}
            </p>
          </div>
        </div>

        <div className="mb-5 flex flex-col gap-3 sm:flex-row">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search order number, customer or phone..."
            className="min-w-0 flex-1 rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-purple-600"
          />
          <button
            onClick={() => loadOrders(token, status, search)}
            disabled={loading}
            className="rounded-lg bg-gray-950 px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
          >
            Search
          </button>
          <button
            onClick={() => loadOrders(token, status, search)}
            disabled={loading}
            className="rounded-lg border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 disabled:opacity-50"
          >
            Refresh
          </button>
        </div>

        <div className="mb-6 flex flex-wrap gap-2">
          {filters.map((filter) => (
            <button
              key={filter}
              onClick={() => setStatus(filter)}
              className={`rounded-lg px-4 py-2 text-sm font-semibold capitalize ${
                status === filter
                  ? "bg-gray-950 text-white"
                  : "border border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
              }`}
            >
              {filter.replaceAll("_", " ")}
            </button>
          ))}
        </div>

        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
          {loading ? (
            <div className="p-12 text-center text-sm text-gray-500">
              Loading orders...
            </div>
          ) : orders.length === 0 ? (
            <div className="p-12 text-center text-sm text-gray-500">
              No orders found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="border-b border-gray-100 bg-gray-50 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="px-5 py-4">Order</th>
                    <th className="px-5 py-4">Customer</th>
                    <th className="px-5 py-4">Amount</th>
                    <th className="px-5 py-4">Payment</th>
                    <th className="px-5 py-4">Order status</th>
                    <th className="px-5 py-4">Date</th>
                    <th className="px-5 py-4"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {orders.map((order) => (
                    <tr key={order.id} className="hover:bg-gray-50">
                      <td className="px-5 py-4 font-semibold text-gray-950">
                        {order.order_number}
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-medium text-gray-900">
                          {order.recipient_name || "—"}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          {order.recipient_phone || "—"}
                        </p>
                      </td>
                      <td className="px-5 py-4 font-medium text-gray-900">
                        {money(order.total_amount)}
                      </td>
                      <td className="px-5 py-4 capitalize">
                        {order.payment_status}
                      </td>
                      <td className="px-5 py-4 capitalize">
                        {order.order_status.replaceAll("_", " ")}
                      </td>
                      <td className="px-5 py-4 text-gray-500">
                        {new Date(order.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-5 py-4">
                        <button
                          onClick={() => setSelected(order.id)}
                          className="font-semibold text-purple-700 hover:text-purple-900"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 sm:items-center sm:p-5"
          onClick={() => setSelected(null)}
        >
          <section
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-t-2xl bg-white p-6 shadow-xl sm:rounded-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-purple-700">
                  Order details
                </p>
                <h2 className="mt-1 text-xl font-bold text-gray-950">
                  {selectedOrder.order_number}
                </h2>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-600"
              >
                Close
              </button>
            </div>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div>
                <p className="text-xs text-gray-400">Recipient</p>
                <p className="mt-1 font-medium text-gray-900">
                  {selectedOrder.recipient_name || "—"}
                </p>
                <p className="text-sm text-gray-600">
                  {selectedOrder.recipient_phone || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-400">Total paid / due</p>
                <p className="mt-1 font-semibold text-gray-900">
                  {money(selectedOrder.total_amount)}
                </p>
                <p className="text-sm capitalize text-gray-600">
                  Payment: {selectedOrder.payment_status}
                </p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-xs text-gray-400">Delivery address</p>
                <p className="mt-1 text-sm text-gray-800">
                  {[
                    selectedOrder.delivery_address,
                    selectedOrder.delivery_city,
                    selectedOrder.delivery_state,
                  ]
                    .filter(Boolean)
                    .join(", ") || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-400">Order status</p>
                <p className="mt-1 font-medium capitalize text-gray-900">
                  {selectedOrder.order_status.replaceAll("_", " ")}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-400">Tracking number</p>
                <p className="mt-1 text-sm text-gray-800">
                  {selectedOrder.tracking_number || "Not added"}
                </p>
              </div>
            </div>

            <div className="mt-7 border-t border-gray-100 pt-5">
              <h3 className="font-semibold text-gray-950">Items ordered</h3>
              {selectedItems.length === 0 ? (
                <p className="mt-3 text-sm text-gray-500">
                  No item details found.
                </p>
              ) : (
                <div className="mt-3 divide-y divide-gray-100">
                  {selectedItems.map((item) => (
                    <div key={item.id} className="py-4">
                      <p className="font-medium text-gray-900">
                        {item.product_title || "Device"}
                      </p>
                      <p className="mt-1 text-sm text-gray-500">
                        {[item.variant_storage, item.variant_colour, item.variant_condition]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                      <p className="mt-2 text-sm text-gray-700">
                        {item.quantity} × {money(item.unit_price)} ={" "}
                        {money(item.subtotal)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      )}
    </main>
  );
}

import Link from "next/link";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

const money = (value: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(value);

type DashboardMetrics = {
  total_orders: number;
  paid_revenue: number;
  pending_payments: number;
  processing_orders: number;
  completed_orders: number;
  total_customers: number;
  active_products: number;
  low_stock_variants: number;
  out_of_stock_variants: number;
};

const defaultMetrics: DashboardMetrics = {
  total_orders: 0,
  paid_revenue: 0,
  pending_payments: 0,
  processing_orders: 0,
  completed_orders: 0,
  total_customers: 0,
  active_products: 0,
  low_stock_variants: 0,
  out_of_stock_variants: 0,
};

export default async function AdminDashboardPage() {
  const [metricsResult, recentResult] = await Promise.all([
    supabaseAdmin.rpc("get_rebox_admin_dashboard_metrics"),
    supabaseAdmin
      .from("orders")
      .select(
        "id,order_number,recipient_name,total_amount,payment_status,order_status,created_at"
      )
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  if (metricsResult.error) {
    console.error("Admin dashboard metrics error:", metricsResult.error);
  }

  if (recentResult.error) {
    console.error("Admin dashboard recent orders error:", recentResult.error);
  }

  const metrics = metricsResult.data
    ? (metricsResult.data as DashboardMetrics)
    : defaultMetrics;

  const stats = [
    {
      label: "Total orders",
      value: metrics.total_orders.toLocaleString("en-NG"),
      description: "All orders placed",
    },
    {
      label: "Paid revenue",
      value: money(Number(metrics.paid_revenue)),
      description: "Total value of paid orders",
    },
    {
      label: "Pending payments",
      value: metrics.pending_payments.toLocaleString("en-NG"),
      description: "Orders awaiting payment",
    },
    {
      label: "Awaiting fulfilment",
      value: metrics.processing_orders.toLocaleString("en-NG"),
      description: "Paid orders being processed",
    },
    {
      label: "Completed orders",
      value: metrics.completed_orders.toLocaleString("en-NG"),
      description: "Paid and delivered orders",
    },
    {
      label: "Customers",
      value: metrics.total_customers.toLocaleString("en-NG"),
      description: "Registered customer accounts",
    },
    {
      label: "Active products",
      value: metrics.active_products.toLocaleString("en-NG"),
      description: "Products available for sale",
    },
    {
      label: "Low-stock variants",
      value: metrics.low_stock_variants.toLocaleString("en-NG"),
      description: "Variants with 1–5 units remaining",
      warning: metrics.low_stock_variants > 0,
    },
    {
      label: "Out of stock",
      value: metrics.out_of_stock_variants.toLocaleString("en-NG"),
      description: "Variants with zero units remaining",
      warning: metrics.out_of_stock_variants > 0,
    },
  ];

  const recentOrders = recentResult.data ?? [];

  return (
    <div>
      <div className="mb-8">
        <p className="text-xs font-semibold tracking-[0.18em] text-[#6B50C9]">
          OVERVIEW
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">
          Dashboard
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          Your REBOX business at a glance.
        </p>
      </div>

      {(metricsResult.error || recentResult.error) && (
        <div
          role="alert"
          className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          Some dashboard data could not be loaded. Check the server logs.
        </div>
      )}

      <section aria-label="Business metrics">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-semibold text-gray-900">
            Business performance
          </h2>
          <span className="text-xs text-gray-400">
            Live database figures
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-gray-200 bg-white p-5"
            >
              <p className="text-sm font-medium text-gray-500">
                {stat.label}
              </p>
              <p
                className={`mt-3 text-2xl font-bold tracking-tight ${
                  stat.warning ? "text-amber-600" : "text-gray-950"
                }`}
              >
                {stat.value}
              </p>
              <p className="mt-2 text-xs text-gray-400">
                {stat.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-8 overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
          <div>
            <h2 className="font-semibold">Recent orders</h2>
            <p className="mt-1 text-xs text-gray-400">
              Latest customer activity
            </p>
          </div>

          <Link
            href="/admin/orders"
            className="text-sm font-semibold text-[#6B50C9] hover:text-[#5740ad]"
          >
            View all
          </Link>
        </div>

        {recentResult.error ? (
          <p className="p-8 text-sm text-red-600">
            Unable to load recent orders.
          </p>
        ) : recentOrders.length === 0 ? (
          <p className="p-8 text-sm text-gray-500">
            No orders found.
          </p>
        ) : (
          <div className="divide-y divide-gray-100">
            {recentOrders.map((order) => (
              <div
                key={order.id}
                className="flex flex-wrap items-center justify-between gap-3 px-6 py-4"
              >
                <div>
                  <p className="text-sm font-semibold text-gray-900">
                    {order.order_number || `Order #${order.id}`}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    {order.recipient_name || "Customer"} ·{" "}
                    {new Date(order.created_at).toLocaleDateString("en-NG")}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-sm font-semibold text-gray-900">
                    {money(Number(order.total_amount || 0))}
                  </p>
                  <p className="mt-1 text-xs capitalize text-gray-500">
                    {order.payment_status || "Unknown"} ·{" "}
                    {(order.order_status || "unknown").replaceAll("_", " ")}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

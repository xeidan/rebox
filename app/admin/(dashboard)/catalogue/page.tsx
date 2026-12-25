"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";

type Variant = {
  id: number;
  product_id: number;
  storage: string | null;
  colour: string | null;
  battery_health: number | null;
  price: number | null;
  stock: number | null;
  image: string | null;
  condition: string | null;
  inspection_score: number | null;
  is_default: boolean | null;
  colour_hex: string | null;
  sku: string | null;
};

type Product = {
  id: number;
  title: string;
  slug: string;
  brand: string | null;
  description: string | null;
  category_id: number | null;
  status: string;
  original_price: number | null;
  ram: string | null;
  processor: string | null;
  screen_size: string | null;
  operating_system: string | null;
  warranty_months: number | null;
  verified: boolean | null;
  featured: boolean | null;
  gallery: string[] | null;
  product_variants: Variant[];
};

type Category = {
  id: number;
  title: string;
  slug: string;
};

type CatalogueRequest = {
  id: number;
  brand: string | null;
  model: string | null;
  model_number: string | null;
  category: string | null;
  details: string | null;
  status: string;
  created_at: string;
};

type Tab = "products" | "requests";

const inputClass =
  "mt-1 w-full rounded-xl border border-gray-200 bg-white px-3.5 py-3 text-sm text-gray-900 outline-none transition focus:border-[#6B50C9] focus:ring-2 focus:ring-[#6B50C9]/10";

const labelClass = "block text-xs font-semibold text-gray-600";

function money(value: number | null | undefined) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(Number(value ?? 0));
}

export default function AdminCataloguePage() {
  const [tab, setTab] = useState<Tab>("products");
  const [token, setToken] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [requests, setRequests] = useState<CatalogueRequest[]>([]);
  const [requestStatus, setRequestStatus] = useState("pending");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [busyRequest, setBusyRequest] = useState<number | null>(null);

  const [newVariant, setNewVariant] = useState({
    storage: "",
    colour: "",
    condition: "Excellent",
    battery_health: "",
    price: "",
    stock: "1",
    sku: "",
    is_default: true,
  });

  const [editingVariant, setEditingVariant] = useState<number | null>(null);
  const [variantEdit, setVariantEdit] = useState({
    price: "",
    stock: "",
    condition: "",
    battery_health: "",
    sku: "",
  });

  const request = useCallback(
    async (path: string, options: RequestInit = {}) => {
      if (!token) throw new Error("Your admin session is unavailable.");

      const response = await fetch(path, {
        ...options,
        headers: {
          Authorization: `Bearer ${token}`,
          ...(options.body ? { "Content-Type": "application/json" } : {}),
          ...options.headers,
        },
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "The request failed.");
      }

      return result;
    },
    [token],
  );

  const loadProducts = useCallback(async () => {
    const result = await request(
      `/api/admin/products?status=all&search=${encodeURIComponent(search)}`,
    );
    setProducts(result.products ?? []);
  }, [request, search]);

  const loadCategories = useCallback(async () => {
    const result = await request("/api/admin/categories");
    setCategories(result.categories ?? []);
  }, [request]);

  const loadRequests = useCallback(async () => {
    const result = await request(
      `/api/admin/catalogue-requests?status=${requestStatus}`,
    );
    setRequests(result.requests ?? []);
  }, [request, requestStatus]);

  useEffect(() => {
    let mounted = true;

    async function initialise() {
      try {
        const supabase = createClient();
        const { data, error: sessionError } = await supabase.auth.getSession();

        if (sessionError) throw sessionError;
        if (!mounted) return;

        const accessToken = data.session?.access_token ?? "";
        if (!accessToken) throw new Error("Admin session not found. Sign in again.");

        setToken(accessToken);
      } catch (err) {
        if (mounted) {
          setError(err instanceof Error ? err.message : "Unable to load admin session.");
          setLoading(false);
        }
      }
    }

    initialise();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!token) return;

    let mounted = true;

    async function load() {
      setLoading(true);
      setError("");

      try {
        if (tab === "products") {
          await Promise.all([loadProducts(), loadCategories()]);
        } else {
          await loadRequests();
        }
      } catch (err) {
        if (mounted) {
          setError(err instanceof Error ? err.message : "Unable to load catalogue.");
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }

    load();

    return () => {
      mounted = false;
    };
  }, [token, tab, loadProducts, loadCategories, loadRequests]);

  async function createProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    const form = new FormData(event.currentTarget);

    const payload = {
      title: String(form.get("title") || ""),
      brand: String(form.get("brand") || ""),
      slug: String(form.get("slug") || ""),
      category_id: form.get("category_id") || null,
      description: String(form.get("description") || ""),
      ram: String(form.get("ram") || ""),
      processor: String(form.get("processor") || ""),
      screen_size: String(form.get("screen_size") || ""),
      operating_system: String(form.get("operating_system") || ""),
      warranty_months: form.get("warranty_months") || null,
      original_price: form.get("original_price") || null,
      status: String(form.get("status") || "draft"),
      verified: form.get("verified") === "on",
      featured: form.get("featured") === "on",
      variants: [
        {
          storage: String(form.get("storage") || ""),
          colour: String(form.get("colour") || ""),
          condition: String(form.get("condition") || "Excellent"),
          battery_health: form.get("battery_health") || null,
          price: form.get("price"),
          stock: form.get("stock") || 0,
          sku: String(form.get("sku") || ""),
          is_default: true,
        },
      ],
    };

    try {
      await request("/api/admin/products", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      setMessage("Product created successfully.");
      setShowCreate(false);
      await loadProducts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create product.");
    } finally {
      setSaving(false);
    }
  }

  async function updateProductStatus(product: Product, status: string) {
    setError("");
    setMessage("");

    try {
      await request(`/api/admin/products/${product.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });

      setMessage(`${product.title} is now ${status}.`);
      await loadProducts();

      if (selectedProduct?.id === product.id) {
        setSelectedProduct({ ...product, status });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update product.");
    }
  }

  async function addVariant(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedProduct) return;

    setSaving(true);
    setError("");
    setMessage("");

    try {
      await request(`/api/admin/products/${selectedProduct.id}/variants`, {
        method: "POST",
        body: JSON.stringify({
          ...newVariant,
          battery_health: newVariant.battery_health || null,
        }),
      });

      setMessage("Variant added successfully.");
      setNewVariant({
        storage: "",
        colour: "",
        condition: "Excellent",
        battery_health: "",
        price: "",
        stock: "1",
        sku: "",
        is_default: false,
      });

      await loadProducts();
      const refreshed = await request(
        `/api/admin/products?status=all&search=${encodeURIComponent(search)}`,
      );
      const updated = (refreshed.products as Product[]).find(
        (item) => item.id === selectedProduct.id,
      );
      if (updated) setSelectedProduct(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to add variant.");
    } finally {
      setSaving(false);
    }
  }

  async function saveVariant(variantId: number) {
    if (!selectedProduct) return;

    setSaving(true);
    setError("");
    setMessage("");

    try {
      await request(
        `/api/admin/products/${selectedProduct.id}/variants/${variantId}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            price: variantEdit.price,
            stock: variantEdit.stock,
            condition: variantEdit.condition,
            battery_health: variantEdit.battery_health || null,
            sku: variantEdit.sku,
          }),
        },
      );

      setMessage("Variant updated.");
      setEditingVariant(null);
      await loadProducts();

      const refreshed = await request(
        `/api/admin/products?status=all&search=${encodeURIComponent(search)}`,
      );
      const updated = (refreshed.products as Product[]).find(
        (item) => item.id === selectedProduct.id,
      );
      if (updated) setSelectedProduct(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update variant.");
    } finally {
      setSaving(false);
    }
  }

  async function reviewRequest(id: number, action: "approve" | "reject") {
    const confirmed = window.confirm(
      action === "approve"
        ? "Approve this device request?"
        : "Reject this device request?",
    );

    if (!confirmed) return;

    setBusyRequest(id);
    setError("");
    setMessage("");

    try {
      await request("/api/admin/catalogue-requests/review", {
        method: "POST",
        body: JSON.stringify({ id, action }),
      });

      setMessage(action === "approve" ? "Request approved." : "Request rejected.");
      await loadRequests();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to review request.");
    } finally {
      setBusyRequest(null);
    }
  }

  const totalStock = products.reduce(
    (sum, product) =>
      sum +
      product.product_variants.reduce(
        (variantSum, variant) => variantSum + Number(variant.stock ?? 0),
        0,
      ),
    0,
  );

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold tracking-[0.16em] text-[#6B50C9]">
            CATALOGUE MANAGEMENT
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-gray-950">
            Catalogue
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Manage REBOX products, variants and device requests.
          </p>
        </div>

        {tab === "products" && (
          <button
            type="button"
            onClick={() => {
              setShowCreate(true);
              setSelectedProduct(null);
              setError("");
            }}
            className="rounded-xl bg-[#6B50C9] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#5940b4]"
          >
            + Add product
          </button>
        )}
      </div>

      <div className="flex gap-2 border-b border-gray-200">
        {(["products", "requests"] as const).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => {
              setTab(item);
              setError("");
              setMessage("");
            }}
            className={`border-b-2 px-4 py-3 text-sm font-semibold capitalize transition ${
              tab === item
                ? "border-[#6B50C9] text-[#6B50C9]"
                : "border-transparent text-gray-500 hover:text-gray-900"
            }`}
          >
            {item === "products" ? "Products & inventory" : "Catalogue requests"}
          </button>
        ))}
      </div>

      {message && (
        <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
          {message}
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {tab === "products" && (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-gray-200 bg-white p-5">
              <p className="text-xs font-medium text-gray-500">Total products</p>
              <p className="mt-2 text-2xl font-bold text-gray-950">{products.length}</p>
            </div>
            <div className="rounded-2xl border border-gray-200 bg-white p-5">
              <p className="text-xs font-medium text-gray-500">Active products</p>
              <p className="mt-2 text-2xl font-bold text-gray-950">
                {products.filter((product) => product.status === "active").length}
              </p>
            </div>
            <div className="rounded-2xl border border-gray-200 bg-white p-5">
              <p className="text-xs font-medium text-gray-500">Units in stock</p>
              <p className="mt-2 text-2xl font-bold text-gray-950">{totalStock}</p>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search products by name or brand..."
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#6B50C9] sm:max-w-md"
            />
            <button
              type="button"
              onClick={() => loadProducts().catch((err) => setError(err.message))}
              className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50"
            >
              Refresh
            </button>
          </div>

          {loading ? (
            <div className="rounded-2xl border border-gray-200 bg-white p-12 text-center text-sm text-gray-500">
              Loading products...
            </div>
          ) : products.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
              <p className="font-semibold text-gray-900">No products found</p>
              <p className="mt-2 text-sm text-gray-500">
                Add your first REBOX product to start building inventory.
              </p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
              <div className="hidden grid-cols-[minmax(0,2fr)_1fr_1fr_1fr_auto] gap-4 border-b border-gray-100 bg-gray-50 px-5 py-3 text-[11px] font-bold uppercase tracking-wide text-gray-400 md:grid">
                <span>Product</span>
                <span>Variants</span>
                <span>Stock</span>
                <span>Status</span>
                <span>Actions</span>
              </div>

              <div className="divide-y divide-gray-100">
                {products.map((product) => {
                  const stock = product.product_variants.reduce(
                    (sum, variant) => sum + Number(variant.stock ?? 0),
                    0,
                  );

                  return (
                    <div
                      key={product.id}
                      className="grid gap-3 px-5 py-5 md:grid-cols-[minmax(0,2fr)_1fr_1fr_1fr_auto] md:items-center md:gap-4"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-gray-950">{product.title}</p>
                        <p className="mt-1 text-xs text-gray-500">
                          {product.brand || "No brand"} · ID {product.id}
                        </p>
                      </div>
                      <div className="text-sm text-gray-700">
                        <span className="md:hidden text-xs text-gray-400">Variants: </span>
                        {product.product_variants.length}
                      </div>
                      <div className="text-sm text-gray-700">
                        <span className="md:hidden text-xs text-gray-400">Stock: </span>
                        {stock} units
                      </div>
                      <div>
                        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${
                          product.status === "active"
                            ? "bg-green-50 text-green-700"
                            : product.status === "archived"
                              ? "bg-gray-100 text-gray-500"
                              : "bg-amber-50 text-amber-700"
                        }`}>
                          {product.status}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedProduct(product);
                            setShowCreate(false);
                            setError("");
                          }}
                          className="rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700 hover:border-[#6B50C9] hover:text-[#6B50C9]"
                        >
                          Manage
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateProductStatus(
                              product,
                              product.status === "active" ? "draft" : "active",
                            )
                          }
                          className="rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50"
                        >
                          {product.status === "active" ? "Unpublish" : "Publish"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}

      {tab === "requests" && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {["pending", "added", "rejected"].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setRequestStatus(status)}
                className={`rounded-lg px-4 py-2 text-sm font-semibold capitalize ${
                  requestStatus === status
                    ? "bg-gray-950 text-white"
                    : "border border-gray-200 bg-white text-gray-600"
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="rounded-2xl border border-gray-200 bg-white p-12 text-center text-sm text-gray-500">
              Loading requests...
            </div>
          ) : requests.length === 0 ? (
            <div className="rounded-2xl border border-gray-200 bg-white p-12 text-center text-sm text-gray-500">
              No {requestStatus} catalogue requests.
            </div>
          ) : (
            <div className="divide-y divide-gray-100 overflow-hidden rounded-2xl border border-gray-200 bg-white">
              {requests.map((item) => (
                <article key={item.id} className="p-5">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row">
                    <div>
                      <h3 className="font-semibold text-gray-950">
                        {[item.brand, item.model].filter(Boolean).join(" ") || "Unnamed device"}
                      </h3>
                      <p className="mt-1 text-xs text-gray-500">
                        {item.category || "No category"} · Model: {item.model_number || "Not provided"}
                      </p>
                      {item.details && (
                        <p className="mt-3 whitespace-pre-wrap text-sm text-gray-600">
                          {item.details}
                        </p>
                      )}
                      <p className="mt-3 text-xs text-gray-400">
                        Submitted {new Date(item.created_at).toLocaleString()}
                      </p>
                    </div>

                    {requestStatus === "pending" && (
                      <div className="flex shrink-0 gap-2 sm:flex-col">
                        <button
                          type="button"
                          disabled={busyRequest !== null}
                          onClick={() => reviewRequest(item.id, "approve")}
                          className="rounded-lg bg-gray-950 px-4 py-2.5 text-xs font-semibold text-white disabled:opacity-50"
                        >
                          {busyRequest === item.id ? "Processing..." : "Approve"}
                        </button>
                        <button
                          type="button"
                          disabled={busyRequest !== null}
                          onClick={() => reviewRequest(item.id, "reject")}
                          className="rounded-lg border border-gray-200 px-4 py-2.5 text-xs font-semibold text-red-600 disabled:opacity-50"
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {showCreate && (
        <div className="rounded-2xl border border-[#ded6f3] bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-6 flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold tracking-widest text-[#6B50C9]">NEW LISTING</p>
              <h2 className="mt-1 text-xl font-bold text-gray-950">Create product</h2>
              <p className="mt-1 text-sm text-gray-500">
                Enter the product details and its first sellable variant.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-500"
            >
              Close
            </button>
          </div>

          <form onSubmit={createProduct} className="space-y-6">
            <div>
              <h3 className="mb-3 text-sm font-bold text-gray-900">Product information</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className={labelClass}>
                  Product title *
                  <input name="title" required className={inputClass} placeholder="Apple iPhone 15 Pro" />
                </label>
                <label className={labelClass}>
                  Brand
                  <input name="brand" className={inputClass} placeholder="Apple" />
                </label>
                <label className={labelClass}>
                  URL slug
                  <input name="slug" className={inputClass} placeholder="Leave blank to generate from title" />
                </label>
                <label className={labelClass}>
                  Category
                  <select name="category_id" className={inputClass} defaultValue="">
                    <option value="">Select category</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>{category.title}</option>
                    ))}
                  </select>
                </label>
                <label className={labelClass}>
                  RAM
                  <input name="ram" className={inputClass} placeholder="8GB" />
                </label>
                <label className={labelClass}>
                  Processor
                  <input name="processor" className={inputClass} placeholder="Apple A17 Pro" />
                </label>
                <label className={labelClass}>
                  Screen size
                  <input name="screen_size" className={inputClass} placeholder="6.1 inches" />
                </label>
                <label className={labelClass}>
                  Operating system
                  <input name="operating_system" className={inputClass} placeholder="iOS" />
                </label>
                <label className={labelClass}>
                  Warranty (months)
                  <input name="warranty_months" type="number" min="0" className={inputClass} />
                </label>
                <label className={labelClass}>
                  Original price (₦)
                  <input name="original_price" type="number" min="0" step="0.01" className={inputClass} />
                </label>
              </div>
              <label className={`${labelClass} mt-4`}>
                Description
                <textarea name="description" rows={4} className={inputClass} placeholder="Describe the device and its features..." />
              </label>
            </div>

            <div className="border-t border-gray-100 pt-5">
              <h3 className="mb-3 text-sm font-bold text-gray-900">First variant</h3>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <label className={labelClass}>
                  Storage
                  <input name="storage" className={inputClass} placeholder="256GB" />
                </label>
                <label className={labelClass}>
                  Colour
                  <input name="colour" className={inputClass} placeholder="Natural Titanium" />
                </label>
                <label className={labelClass}>
                  Condition
                  <select name="condition" className={inputClass} defaultValue="Excellent">
                    <option>Excellent</option>
                    <option>Very Good</option>
                    <option>Good</option>
                    <option>Fair</option>
                    <option>Brand New</option>
                  </select>
                </label>
                <label className={labelClass}>
                  Battery health (%)
                  <input name="battery_health" type="number" min="0" max="100" className={inputClass} />
                </label>
                <label className={labelClass}>
                  Selling price (₦) *
                  <input name="price" type="number" min="0" step="0.01" required className={inputClass} />
                </label>
                <label className={labelClass}>
                  Stock quantity *
                  <input name="stock" type="number" min="0" step="1" defaultValue="1" required className={inputClass} />
                </label>
                <label className={labelClass}>
                  SKU
                  <input name="sku" className={inputClass} placeholder="Optional internal SKU" />
                </label>
              </div>
            </div>

            <div className="flex flex-wrap gap-5 border-t border-gray-100 pt-5">
              <label className="flex items-center gap-2 text-sm text-gray-700">
                <input type="checkbox" name="verified" className="accent-[#6B50C9]" />
                REBOX verified
              </label>
              <label className="flex items-center gap-2 text-sm text-gray-700">
                <input type="checkbox" name="featured" className="accent-[#6B50C9]" />
                Featured product
              </label>
              <label className="flex items-center gap-2 text-sm text-gray-700">
                Publication status
                <select name="status" className="rounded-lg border border-gray-200 px-3 py-2 text-sm" defaultValue="draft">
                  <option value="draft">Draft</option>
                  <option value="active">Active</option>
                </select>
              </label>
            </div>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-[#6B50C9] px-6 py-3 text-sm font-semibold text-white disabled:opacity-50"
              >
                {saving ? "Creating..." : "Create product"}
              </button>
            </div>
          </form>
        </div>
      )}

      {selectedProduct && (
        <section className="space-y-5 rounded-2xl border border-[#ded6f3] bg-white p-5 shadow-sm sm:p-7">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
            <div>
              <p className="text-xs font-bold tracking-widest text-[#6B50C9]">PRODUCT MANAGER</p>
              <h2 className="mt-1 text-xl font-bold text-gray-950">{selectedProduct.title}</h2>
              <p className="mt-1 text-xs text-gray-500">
                {selectedProduct.brand || "No brand"} · Product ID {selectedProduct.id}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedProduct(null)}
              className="self-start rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-600"
            >
              Close manager
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl bg-gray-50 p-4">
              <p className="text-xs text-gray-500">Variants</p>
              <p className="mt-1 text-xl font-bold">{selectedProduct.product_variants.length}</p>
            </div>
            <div className="rounded-xl bg-gray-50 p-4">
              <p className="text-xs text-gray-500">Total stock</p>
              <p className="mt-1 text-xl font-bold">
                {selectedProduct.product_variants.reduce((sum, variant) => sum + Number(variant.stock ?? 0), 0)}
              </p>
            </div>
            <div className="rounded-xl bg-gray-50 p-4">
              <p className="text-xs text-gray-500">Status</p>
              <p className="mt-1 text-xl font-bold capitalize">{selectedProduct.status}</p>
            </div>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-bold text-gray-900">Existing variants</h3>
            {selectedProduct.product_variants.length === 0 ? (
              <p className="rounded-xl bg-gray-50 p-4 text-sm text-gray-500">No variants added yet.</p>
            ) : (
              <div className="space-y-3">
                {selectedProduct.product_variants.map((variant) => (
                  <div key={variant.id} className="rounded-xl border border-gray-200 p-4">
                    {editingVariant === variant.id ? (
                      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {([
                          ["price", "Price (₦)"],
                          ["stock", "Stock"],
                          ["condition", "Condition"],
                          ["battery_health", "Battery health (%)"],
                          ["sku", "SKU"],
                        ] as const).map(([field, title]) => (
                          <label key={field} className={labelClass}>
                            {title}
                            <input
                              type={field === "price" || field === "stock" || field === "battery_health" ? "number" : "text"}
                              min={field === "price" || field === "stock" || field === "battery_health" ? 0 : undefined}
                              max={field === "battery_health" ? 100 : undefined}
                              value={variantEdit[field]}
                              onChange={(event) => setVariantEdit((current) => ({
                                ...current,
                                [field]: event.target.value,
                              }))}
                              className={inputClass}
                            />
                          </label>
                        ))}
                        <div className="flex items-end gap-2">
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() => saveVariant(variant.id)}
                            className="rounded-lg bg-[#6B50C9] px-4 py-3 text-xs font-semibold text-white disabled:opacity-50"
                          >
                            {saving ? "Saving..." : "Save"}
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingVariant(null)}
                            className="rounded-lg border border-gray-200 px-4 py-3 text-xs font-semibold text-gray-600"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                        <div>
                          <p className="text-sm font-semibold text-gray-900">
                            {[variant.storage, variant.colour, variant.condition].filter(Boolean).join(" · ") || "Standard variant"}
                            {variant.is_default && (
                              <span className="ml-2 rounded-full bg-[#f0ecfb] px-2 py-1 text-[10px] text-[#6B50C9]">Default</span>
                            )}
                          </p>
                          <p className="mt-1 text-xs text-gray-500">
                            {money(variant.price)} · {variant.stock ?? 0} in stock
                            {variant.battery_health !== null ? ` · Battery ${variant.battery_health}%` : ""}
                            {variant.sku ? ` · SKU ${variant.sku}` : ""}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingVariant(variant.id);
                            setVariantEdit({
                              price: String(variant.price ?? ""),
                              stock: String(variant.stock ?? 0),
                              condition: variant.condition ?? "",
                              battery_health: String(variant.battery_health ?? ""),
                              sku: variant.sku ?? "",
                            });
                          }}
                          className="self-start rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700 hover:border-[#6B50C9] hover:text-[#6B50C9]"
                        >
                          Edit variant
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <form onSubmit={addVariant} className="border-t border-gray-100 pt-5">
            <h3 className="mb-3 text-sm font-bold text-gray-900">Add another variant</h3>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <label className={labelClass}>
                Storage
                <input value={newVariant.storage} onChange={(e) => setNewVariant({ ...newVariant, storage: e.target.value })} className={inputClass} placeholder="256GB" />
              </label>
              <label className={labelClass}>
                Colour
                <input value={newVariant.colour} onChange={(e) => setNewVariant({ ...newVariant, colour: e.target.value })} className={inputClass} placeholder="Black" />
              </label>
              <label className={labelClass}>
                Condition
                <select value={newVariant.condition} onChange={(e) => setNewVariant({ ...newVariant, condition: e.target.value })} className={inputClass}>
                  <option>Excellent</option>
                  <option>Very Good</option>
                  <option>Good</option>
                  <option>Fair</option>
                  <option>Brand New</option>
                </select>
              </label>
              <label className={labelClass}>
                Battery health (%)
                <input type="number" min="0" max="100" value={newVariant.battery_health} onChange={(e) => setNewVariant({ ...newVariant, battery_health: e.target.value })} className={inputClass} />
              </label>
              <label className={labelClass}>
                Selling price (₦) *
                <input type="number" min="0" step="0.01" required value={newVariant.price} onChange={(e) => setNewVariant({ ...newVariant, price: e.target.value })} className={inputClass} />
              </label>
              <label className={labelClass}>
                Stock quantity *
                <input type="number" min="0" step="1" required value={newVariant.stock} onChange={(e) => setNewVariant({ ...newVariant, stock: e.target.value })} className={inputClass} />
              </label>
              <label className={labelClass}>
                SKU
                <input value={newVariant.sku} onChange={(e) => setNewVariant({ ...newVariant, sku: e.target.value })} className={inputClass} />
              </label>
            </div>
            <label className="mt-4 flex items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={newVariant.is_default}
                onChange={(e) => setNewVariant({ ...newVariant, is_default: e.target.checked })}
                className="accent-[#6B50C9]"
              />
              Set as default variant
            </label>
            <button
              type="submit"
              disabled={saving}
              className="mt-4 rounded-xl bg-[#6B50C9] px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
            >
              {saving ? "Adding..." : "Add variant"}
            </button>
          </form>
        </section>
      )}
    </div>
  );
}

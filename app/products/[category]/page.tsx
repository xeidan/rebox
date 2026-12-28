import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Search, ShieldCheck, Sparkles } from "lucide-react";
import { supabase } from "@/lib/supabase";
import ProductGrid from "@/components/product/product-grid";

type Props = {
  params: Promise<{ category: string }>;
};

const KNOWN_CATEGORIES: Record<
  string,
  { title: string; description: string }
> = {
  "great-deals": {
    title: "Great Deals",
    description: "Inspected devices at our best current marketplace prices.",
  },
  smartphones: {
    title: "Smartphones",
    description: "Verified iPhone, Samsung, and Android smartphones ready to ship.",
  },
  laptops: {
    title: "Laptops",
    description: "Tested MacBooks and Windows laptops for work, study, and creation.",
  },
  tablets: {
    title: "Tablets",
    description: "Certified iPads and Android tablets for productivity and media.",
  },
  gaming: {
    title: "Gaming",
    description: "Checked consoles, handhelds, and VR gear.",
  },
  smartwatches: {
    title: "Smartwatches",
    description: "Verified Apple Watch and wearable tech.",
  },
  audio: {
    title: "Audio",
    description: "Inspected headphones, earbuds, and portable speakers.",
  },
  accessories: {
    title: "Accessories",
    description: "Chargers, cases, and essentials built for your devices.",
  },
};

const NAV_CATEGORIES = [
  { label: "All devices", href: "/products", slug: "all" },
  { label: "Great Deals", href: "/products/great-deals", slug: "great-deals" },
  { label: "Smartphones", href: "/products/smartphones", slug: "smartphones" },
  { label: "Laptops", href: "/products/laptops", slug: "laptops" },
  { label: "Tablets", href: "/products/tablets", slug: "tablets" },
  { label: "Gaming", href: "/products/gaming", slug: "gaming" },
  { label: "Smartwatches", href: "/products/smartwatches", slug: "smartwatches" },
  { label: "Audio", href: "/products/audio", slug: "audio" },
  { label: "Accessories", href: "/products/accessories", slug: "accessories" },
];

export default async function CategoryPage({ params }: Props) {
  const { category: rawSlug } = await params;
  const slug = rawSlug.toLowerCase();

  const { data: category } = await supabase
    .from("categories")
    .select("id, title, slug")
    .eq("slug", slug)
    .maybeSingle();

  const fallbackMeta = KNOWN_CATEGORIES[slug];

  if (!category && !fallbackMeta) {
    notFound();
  }

  const pageTitle = category?.title ?? fallbackMeta.title;
  const pageDescription =
    fallbackMeta?.description ?? "Browse available verified devices in this category.";

  let products: any[] = [];

  if (category?.id) {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("category_id", category.id)
      .eq("status", "active")
      .order("created_at", { ascending: false });

    if (error) {
      throw new Error("Unable to load products for this category.");
    }
    products = data ?? [];
  } else if (slug === "great-deals") {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("status", "active")
      .order("created_at", { ascending: false })
      .limit(24);

    if (error) {
      throw new Error("Unable to load great deals.");
    }
    products = data ?? [];
  }

  const productIds = products.map((product) => product.id);
  const { data: variants, error: variantsError } = productIds.length
    ? await supabase
        .from("product_variants")
        .select("*")
        .in("product_id", productIds)
    : { data: [], error: null };

  if (variantsError) {
    throw new Error("Unable to load product options for this category.");
  }

  const productsWithVariants = products.map((product) => ({
    ...product,
    product_variants: (variants ?? []).filter(
      (variant) => Number(variant.product_id) === Number(product.id),
    ),
  }));

  return (
    <main className="min-h-screen bg-[#f8f7fb] px-4 py-10 text-[#211832] sm:px-6 lg:px-8 lg:py-14">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 rounded-[2rem] border border-[#e8e3f3] bg-white p-6 shadow-[0_18px_50px_-32px_rgba(33,24,50,0.16)] sm:p-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f3f0ff] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#6b50c9]">
                <Sparkles className="h-3 w-3" />
                Rebox marketplace
              </span>

              <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#211832] sm:text-4xl">
                {pageTitle}
              </h1>

              <p className="mt-1.5 text-sm text-[#646170]">
                {pageDescription}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded-full border border-[#ebe7f4] bg-[#faf9fd] px-4 py-2 text-xs font-semibold text-[#646170]">
                {productsWithVariants.length}{" "}
                {productsWithVariants.length === 1 ? "device" : "devices"}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ebe7f4] bg-[#faf9fd] px-4 py-2 text-xs font-semibold text-[#211832]">
                <ShieldCheck className="h-4 w-4 text-[#6b50c9]" />
                Rebox Verified
              </span>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-[#f1eef6] pt-5">
            {NAV_CATEGORIES.map((cat) => {
              const active = cat.slug === slug;
              return (
                <Link
                  key={cat.slug}
                  href={cat.href}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "bg-[#6b50c9] text-white shadow-sm"
                      : "border border-[#ebe7f4] bg-[#faf9fd] text-[#646170] hover:border-[#6b50c9]/40 hover:bg-[#f3f0ff] hover:text-[#6b50c9]"
                  }`}
                >
                  {cat.label}
                </Link>
              );
            })}
          </div>
        </div>

        {productsWithVariants.length ? (
          <ProductGrid products={productsWithVariants} />
        ) : (
          <div className="rounded-[2rem] border border-dashed border-[#ded8ec] bg-white px-6 py-20 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#f3f0ff] text-[#6b50c9]">
              <Search className="h-7 w-7" />
            </div>
            <h2 className="mt-5 text-xl font-extrabold text-[#211832]">
              No {pageTitle.toLowerCase()} listed yet
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#646170]">
              Check back soon for newly inspected listings, or browse all
              available verified devices.
            </p>
            <Link
              href="/products"
              className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-[#6b50c9] px-6 text-xs font-bold text-white shadow-sm transition hover:bg-[#5a40b5]"
            >
              Browse all devices <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}

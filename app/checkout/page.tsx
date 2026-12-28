import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Lock } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import CheckoutForm from "@/components/checkout/checkout-form";

export default async function CheckoutPage() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/login");
  }

  return (
    <main className="min-h-screen bg-[#f8f7fb] px-4 py-8 text-[#211832] sm:px-6 lg:px-8 lg:py-12">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/cart"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#646170] transition hover:text-[#6b50c9]"
            >
              <ArrowLeft className="h-4 w-4" /> Back to cart
            </Link>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#211832] sm:text-4xl">
              Checkout
            </h1>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e5e0f2] bg-white px-4 py-2 text-xs font-semibold text-[#211832] shadow-sm">
            <Lock className="h-3.5 w-3.5 text-[#6b50c9]" />
            Secure checkout
          </span>
        </div>

        <CheckoutForm />
      </div>
    </main>
  );
}

import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Mail,
  Phone,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  User,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import LogoutButton from "@/components/auth/logout-button";

export default async function AccountPage() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const { data: profile, error } = await supabase
    .from("users")
    .select("full_name, email, phone, role, verified")
    .eq("auth_user_id", user.id)
    .single();

  const usingFallback = Boolean(error || !profile);

  const displayName =
    profile?.full_name ||
    (user.user_metadata?.full_name as string | undefined) ||
    (user.user_metadata?.name as string | undefined) ||
    user.email?.split("@")[0] ||
    "Rebox Member";

  const displayEmail = profile?.email || user.email || "Not provided";
  const displayPhone =
    profile?.phone ||
    (user.user_metadata?.phone as string | undefined) ||
    user.phone ||
    "Not provided";

  const isVerified = Boolean(profile?.verified || user.email_confirmed_at);

  return (
    <main className="min-h-[75vh] bg-[#f8f7fb] px-4 py-10 text-[#211832] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#6b50c9]">
              My Rebox
            </p>
            <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight text-[#211832] sm:text-4xl">
              Welcome back, {displayName.split(" ")[0]}
            </h1>
            <p className="mt-1.5 text-sm text-[#646170]">
              Manage your profile, saved cart, and device verification reports.
            </p>
          </div>
          <LogoutButton />
        </div>

        {/* Profile Card */}
        <section className="mt-8 overflow-hidden rounded-[2rem] border border-[#e8e3f3] bg-white shadow-[0_18px_50px_-32px_rgba(33,24,50,0.16)]">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#f1eef6] bg-[#faf9fd] px-6 py-5 sm:px-8">
            <div className="flex items-center gap-3.5">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#6b50c9] text-lg font-extrabold text-white shadow-sm">
                {displayName.charAt(0).toUpperCase()}
              </span>
              <div>
                <h2 className="text-base font-bold text-[#211832]">
                  {displayName}
                </h2>
                <p className="text-xs text-[#646170]">{displayEmail}</p>
              </div>
            </div>

            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold ${
                isVerified
                  ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70"
                  : "bg-[#f3f0ff] text-[#6b50c9] ring-1 ring-[#6b50c9]/20"
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {isVerified ? "Verified account" : "Active session"}
            </span>
          </div>

          <div className="p-6 sm:p-8">
            {usingFallback && (
              <div className="mb-6 flex items-start gap-3 rounded-2xl border border-[#e6e0f5] bg-[#f7f4ff] p-4 text-xs leading-relaxed text-[#4f4664]">
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#6b50c9]" />
                <p>
                  Showing details from your active login session while your full
                  customer profile syncs.
                </p>
              </div>
            )}

            <dl className="grid gap-6 sm:grid-cols-2">
              <div className="rounded-2xl border border-[#f1eef6] bg-[#faf9fd] p-4">
                <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#898493]">
                  <User className="h-3.5 w-3.5 text-[#6b50c9]" />
                  Full name
                </dt>
                <dd className="mt-2 text-sm font-bold text-[#211832]">
                  {displayName}
                </dd>
              </div>

              <div className="rounded-2xl border border-[#f1eef6] bg-[#faf9fd] p-4">
                <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#898493]">
                  <Mail className="h-3.5 w-3.5 text-[#6b50c9]" />
                  Email address
                </dt>
                <dd className="mt-2 text-sm font-bold text-[#211832]">
                  {displayEmail}
                </dd>
              </div>

              <div className="rounded-2xl border border-[#f1eef6] bg-[#faf9fd] p-4">
                <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#898493]">
                  <Phone className="h-3.5 w-3.5 text-[#6b50c9]" />
                  Phone number
                </dt>
                <dd className="mt-2 text-sm font-bold text-[#211832]">
                  {displayPhone}
                </dd>
              </div>

              <div className="rounded-2xl border border-[#f1eef6] bg-[#faf9fd] p-4">
                <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#898493]">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#6b50c9]" />
                  Account status
                </dt>
                <dd className="mt-2 text-sm font-bold text-[#211832]">
                  {isVerified ? "Email verified" : "Account active"}
                </dd>
              </div>
            </dl>
          </div>
        </section>

        {/* Quick Actions */}
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <Link
            href="/cart"
            className="group flex flex-col justify-between rounded-3xl border border-[#e8e3f3] bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-[#6b50c9]/40"
          >
            <div>
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#f3f0ff] text-[#6b50c9]">
                <ShoppingBag className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-sm font-bold text-[#211832]">
                Shopping cart
              </h3>
              <p className="mt-1 text-xs text-[#646170]">
                Review saved devices and proceed to checkout.
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#6b50c9]">
              Open cart{" "}
              <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
            </span>
          </Link>

          <Link
            href="/device"
            className="group flex flex-col justify-between rounded-3xl border border-[#e8e3f3] bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-[#6b50c9]/40"
          >
            <div>
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#f3f0ff] text-[#6b50c9]">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-sm font-bold text-[#211832]">
                Rebox Verify
              </h3>
              <p className="mt-1 text-xs text-[#646170]">
                Identify your device model, variant, and specs.
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#6b50c9]">
              Verify a device{" "}
              <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
            </span>
          </Link>

          <Link
            href="/products"
            className="group flex flex-col justify-between rounded-3xl border border-[#e8e3f3] bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-[#6b50c9]/40"
          >
            <div>
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#f3f0ff] text-[#6b50c9]">
                <Sparkles className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-sm font-bold text-[#211832]">
                Marketplace
              </h3>
              <p className="mt-1 text-xs text-[#646170]">
                Browse inspected pre-owned smartphones and laptops.
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#6b50c9]">
              Explore deals{" "}
              <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
            </span>
          </Link>
        </div>
      </div>
    </main>
  );
}

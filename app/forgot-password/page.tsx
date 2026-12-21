"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, MailCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    const redirectTo =
      `${window.location.origin}/auth/callback?next=/reset-password`;

    const { error } = await supabase.auth.resetPasswordForEmail(
      email.trim().toLowerCase(),
      { redirectTo }
    );

    setLoading(false);

    if (error) {
      setError("We could not send the reset email. Please try again.");
      return;
    }

    setSent(true);
  }

  return (
    <main className="flex min-h-[75vh] items-center justify-center bg-[#f7f6fa] px-4 py-12">
      <section className="w-full max-w-[460px] rounded-[24px] border border-[#ebe7f1] bg-white px-6 py-10 shadow-[0_24px_80px_-35px_rgba(36,22,63,0.18)] sm:px-10">
        <Link href="/login" className="inline-flex items-center gap-2 text-sm font-medium text-[#7660ba] hover:text-[#49339e]">
          <ArrowLeft size={16} /> Back to login
        </Link>

        {sent ? (
          <div className="mt-10">
            <MailCheck size={38} className="text-[#6b50c9]" />
            <h1 className="mt-6 text-3xl font-semibold tracking-tight text-[#211832]">
              Check your inbox.
            </h1>
            <p className="mt-4 text-sm leading-7 text-[#898394]">
              If an account exists for <strong className="break-all text-[#292333]">{email}</strong>, we have sent a password reset link.
            </p>
            <button
              onClick={() => router.push("/login")}
              className="mt-8 flex h-14 w-full items-center justify-center rounded-xl bg-[#6b50c9] text-sm font-semibold text-white hover:bg-[#5940b4]"
            >
              Return to login
            </button>
          </div>
        ) : (
          <>
            <h1 className="mt-10 text-3xl font-semibold tracking-tight text-[#211832]">
              Forgot your password?
            </h1>
            <p className="mt-3 text-sm leading-7 text-[#898394]">
              Enter your account email. We will send you a secure link to reset your password.
            </p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <div>
                <label htmlFor="email" className="mb-2 block text-sm font-semibold text-[#292333]">
                  Email address
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  className="h-14 w-full rounded-xl border border-[#e9e5ef] bg-[#fcfbfd] px-4 text-sm outline-none focus:border-[#8065d2] focus:bg-white focus:ring-4 focus:ring-[#6b50c9]/[0.08]"
                />
              </div>

              {error && (
                <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
                  {error}
                </p>
              )}

              <button
                disabled={loading}
                className="flex h-14 w-full items-center justify-center gap-3 rounded-xl bg-[#6b50c9] text-sm font-semibold text-white hover:bg-[#5940b4] disabled:opacity-60"
              >
                {loading ? "Sending link..." : "Send reset link"}
                {!loading && <ArrowRight size={17} />}
              </button>
            </form>
          </>
        )}
      </section>
    </main>
  );
}

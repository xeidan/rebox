"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import PasswordField from "@/components/auth/password-field";

export default function ResetPasswordPage() {
  const router = useRouter();
  const supabase = createClient();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("Your password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    setLoading(true);

    const { error } = await supabase.auth.updateUser({ password });

    setLoading(false);

    if (error) {
      setError("Your reset link may have expired. Request a new one and try again.");
      return;
    }

    setSuccess(true);
  }

  return (
    <main className="flex min-h-[75vh] items-center justify-center bg-[#f7f6fa] px-4 py-12">
      <section className="w-full max-w-[460px] rounded-[24px] border border-[#ebe7f1] bg-white px-6 py-10 shadow-[0_24px_80px_-35px_rgba(36,22,63,0.18)] sm:px-10">
        <Link href="/login" className="inline-flex items-center gap-2 text-sm font-medium text-[#7660ba] hover:text-[#49339e]">
          <ArrowLeft size={16} /> Back to login
        </Link>

        {success ? (
          <div className="mt-10">
            <CheckCircle2 size={40} className="text-[#6b50c9]" />
            <h1 className="mt-6 text-3xl font-semibold tracking-tight text-[#211832]">
              Password updated.
            </h1>
            <p className="mt-3 text-sm leading-7 text-[#898394]">
              Your password has been changed. You can now sign in with your new password.
            </p>
            <button
              onClick={() => router.replace("/login")}
              className="mt-8 flex h-14 w-full items-center justify-center rounded-xl bg-[#6b50c9] text-sm font-semibold text-white hover:bg-[#5940b4]"
            >
              Go to login
            </button>
          </div>
        ) : (
          <>
            <h1 className="mt-10 text-3xl font-semibold tracking-tight text-[#211832]">
              Create a new password.
            </h1>
            <p className="mt-3 text-sm leading-7 text-[#898394]">
              Choose a new password for your REBOX account.
            </p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <PasswordField
                value={password}
                onChange={setPassword}
                autoComplete="new-password"
                placeholder="New password"
                minLength={8}
              />

              <div>
                <label htmlFor="confirmPassword" className="mb-2 block text-sm font-semibold text-[#292333]">
                  Confirm new password
                </label>
                <input
                  id="confirmPassword"
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder="Enter your new password again"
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
                {loading ? "Updating password..." : "Update password"}
                {!loading && <ArrowRight size={17} />}
              </button>
            </form>
          </>
        )}
      </section>
    </main>
  );
}

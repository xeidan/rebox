"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"email" | "otp">("email");
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;

    async function checkAccess() {
      try {
        const supabase = createClient();
        const { data, error } = await supabase.auth.getSession();

        if (error) throw error;
        if (!active) return;

        if (data.session?.user.app_metadata?.role === "admin") {
          router.replace("/admin");
          return;
        }
      } catch {
        if (active) {
          setError("Unable to check your session. Please try again.");
        }
      } finally {
        if (active) setChecking(false);
      }
    }

    checkAccess();

    return () => {
      active = false;
    };
  }, [router]);

  async function handleSendCode(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const supabase = createClient();
      const normalizedEmail = email.trim().toLowerCase();

      const { error } = await supabase.auth.signInWithOtp({
        email: normalizedEmail,
        options: {
          shouldCreateUser: false,
        },
      });

      if (error) throw error;

      setEmail(normalizedEmail);
      setStep("otp");
      setMessage("A verification code has been sent to your email.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to send verification code."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyCode(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const supabase = createClient();

      const { data, error } = await supabase.auth.verifyOtp({
        email,
        token: code.trim(),
        type: "email",
      });

      if (error) throw error;

      if (data.user?.app_metadata?.role !== "admin") {
        await supabase.auth.signOut();
        throw new Error(
          "This account does not have administrator access."
        );
      }

      router.replace("/admin");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to verify your code."
      );
    } finally {
      setLoading(false);
    }
  }

  if (checking) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f7f7fa]">
        <p className="text-sm text-gray-500">Checking access...</p>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f7f7fa] px-5 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <p className="text-2xl font-extrabold tracking-tight text-[#6B50C9]">
            REBOX
          </p>
          <p className="mt-2 text-xs font-semibold tracking-[0.2em] text-gray-400">
            ADMINISTRATION
          </p>
        </div>

        <form
          onSubmit={step === "email" ? handleSendCode : handleVerifyCode}
          className="rounded-2xl border border-gray-200 bg-white p-7 shadow-sm sm:p-9"
        >
          <h1 className="text-2xl font-bold text-gray-950">
            {step === "email" ? "Admin sign in" : "Verify your email"}
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            {step === "email"
              ? "Enter your authorised administrator email address."
              : `Enter the verification code sent to ${email}.`}
          </p>

          {step === "email" ? (
            <>
              <label className="mb-2 mt-8 block text-sm font-medium text-gray-700">
                Email address
              </label>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#6B50C9]"
                placeholder="admin@rebox.ng"
              />
            </>
          ) : (
            <>
              <label className="mb-2 mt-8 block text-sm font-medium text-gray-700">
                Verification code
              </label>
              <input
                type="text"
                required
                inputMode="numeric"
                autoComplete="one-time-code"
                value={code}
                onChange={(event) => setCode(event.target.value)}
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm tracking-[0.3em] outline-none focus:border-[#6B50C9]"
                placeholder="Enter your code"
              />
            </>
          )}

          {error && (
            <p role="alert" className="mt-4 text-sm text-red-600">
              {error}
            </p>
          )}

          {message && (
            <p className="mt-4 text-sm text-green-700">{message}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-7 w-full rounded-lg bg-[#6B50C9] py-3.5 text-sm font-semibold text-white hover:bg-[#5940b4] disabled:opacity-50"
          >
            {loading
              ? "Please wait..."
              : step === "email"
                ? "Send verification code"
                : "Verify and sign in"}
          </button>

          {step === "otp" && (
            <button
              type="button"
              onClick={() => {
                setStep("email");
                setCode("");
                setError("");
                setMessage("");
              }}
              className="mt-4 w-full text-sm text-gray-500 hover:text-gray-800"
            >
              Use a different email address
            </button>
          )}

          <a
            href="/"
            className="mt-6 block text-center text-sm text-gray-400 hover:text-gray-700"
          >
            Return to REBOX
          </a>
        </form>
      </div>
    </main>
  );
}

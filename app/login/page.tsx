"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import PasswordField from "@/components/auth/password-field";

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [step, setStep] = useState<"email" | "password">("email");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function checkEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/auth/check-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to check email.");
      }

      if (result.registered) {
        setStep("password");
      } else {
        sessionStorage.setItem("rebox-registration-email", email.trim().toLowerCase());
        router.push("/register");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });

    setLoading(false);

    if (error) {
      setError("The password is incorrect. Please try again.");
      return;
    }

    router.replace("/account");
    router.refresh();
  }

  return (
    <main className="min-h-[75vh] bg-[#f7f6fa] px-4 py-12 sm:py-20">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-[28px] border border-[#ebe7f1] bg-white shadow-[0_24px_80px_-35px_rgba(36,22,63,0.22)] lg:min-h-[570px] lg:grid-cols-2">
        <aside className="relative hidden overflow-hidden bg-[#211832] p-12 text-white lg:flex lg:flex-col lg:justify-between">
          <div className="absolute -right-32 -top-28 h-96 w-96 rounded-full border border-white/[0.08]" />
          <div className="absolute -bottom-40 -left-24 h-[420px] w-[420px] rounded-full border border-white/[0.08]" />
          <div className="absolute bottom-20 right-10 h-64 w-64 rounded-full bg-[#6b50c9]/25 blur-[90px]" />
          <div className="relative">
            <Link href="/" className="text-2xl font-extrabold tracking-[-0.06em]">
              REBOX<span className="text-[#a995f0]">.</span>
            </Link>
            <div className="mt-24">
              <h2 className="text-[43px] font-semibold leading-[1.12] tracking-[-0.045em]">
                Good devices.
                <br />Better decisions.
                <br /><span className="text-[#b6a5f3]">Less compromise.</span>
              </h2>
              <p className="mt-6 max-w-sm text-sm leading-7 text-white/60">
                Your devices and orders, all in one place.
              </p>
            </div>
          </div>
          <p className="relative border-t border-white/10 pt-6 text-xs text-white/50">
            A smarter way to buy tech.
          </p>
        </aside>

        <section className="flex items-center px-6 py-12 sm:px-12">
          <div className="mx-auto w-full max-w-[390px]">
            {step === "email" ? (
              <>
                <h1 className="text-3xl font-semibold tracking-tight text-[#211832] sm:text-4xl">
                  Welcome to REBOX.
                </h1>
                <p className="mt-3 text-sm leading-6 text-[#898394]">
                  Enter your email to continue.
                </p>

                <form onSubmit={checkEmail} className="mt-10 space-y-6">
                  <div>
                    <label htmlFor="email" className="mb-2 block text-sm font-semibold text-[#292333]">
                      Email address
                    </label>
                    <input
                      id="email"
                      type="email"
                      required
                      autoComplete="email"
                      autoFocus
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="you@example.com"
                      className="h-14 w-full rounded-xl border border-[#e9e5ef] bg-[#fcfbfd] px-4 text-sm outline-none transition placeholder:text-[#aaa4b5] focus:border-[#8065d2] focus:bg-white focus:ring-4 focus:ring-[#6b50c9]/[0.08]"
                    />
                  </div>

                  {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}

                  <button disabled={loading} className="group flex h-14 w-full items-center justify-center gap-3 rounded-xl bg-[#6b50c9] text-sm font-semibold text-white transition hover:bg-[#5940b4] disabled:opacity-60">
                    {loading ? "Checking..." : "Continue"}
                    {!loading && <ArrowRight size={17} />}
                  </button>
                </form>
              </>
            ) : (
              <>
                <button type="button" onClick={() => { setStep("email"); setPassword(""); setError(""); }}
                  className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-[#7660ba] hover:text-[#49339e]">
                  <ArrowLeft size={16} /> Not your email? Go back
                </button>

                <p className="text-sm font-semibold text-[#8065d2]">Glad to see you back.</p>
                <h1 className="mt-3 break-all text-3xl font-semibold tracking-tight text-[#211832] sm:text-4xl">
                  Welcome back.
                </h1>
                <p className="mt-3 text-sm text-[#898394]">{email}</p>

                <form onSubmit={handleLogin} className="mt-9 space-y-6">
                  <PasswordField value={password} onChange={setPassword} autoComplete="current-password" />

                  <div className="flex justify-end -mt-3">
                    <Link
                      href="/forgot-password"
                      className="text-sm font-semibold text-[#6b50c9] hover:text-[#49339e]"
                    >
                      Forgot password?
                    </Link>
                  </div>


                  {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}

                  <button disabled={loading} className="group flex h-14 w-full items-center justify-center gap-3 rounded-xl bg-[#6b50c9] text-sm font-semibold text-white transition hover:bg-[#5940b4] disabled:opacity-60">
                    {loading ? "Signing in..." : "Log in"}
                    {!loading && <ArrowRight size={17} />}
                  </button>
                </form>
              </>
            )}

            <p className="mt-8 text-center text-sm text-[#898394]">
              By continuing, you agree to REBOX&apos;s terms and policies.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, ShieldCheck, Sparkles } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import PasswordField from "@/components/auth/password-field";

export default function RegisterPage() {
  const router = useRouter();
  const supabase = createClient();

  const [email] = useState(() =>
    typeof window !== "undefined"
      ? sessionStorage.getItem("rebox-registration-email") || ""
      : ""
  );
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  useEffect(() => {
    const savedEmail = sessionStorage.getItem("rebox-registration-email");
    if (!savedEmail) {
      router.replace("/login");
      return;
    }

    // Session storage is checked without synchronously updating React state.
    if (savedEmail !== email) {
      router.replace("/register?email_missing=true");
    }
  }, [router, email]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          first_name: firstName.trim(),
          last_name: lastName.trim(),
        },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    setLoading(false);

    if (error) {
      setError(error.message);
      return;
    }

    if (data.session) {
      sessionStorage.removeItem("rebox-registration-email");
      router.replace("/account");
      router.refresh();
      return;
    }

    setSent(true);
  }

  return (
    <main className="bg-[#f7f6fa] px-4 py-10 sm:py-16">
      <div className="mx-auto grid max-w-6xl overflow-hidden rounded-[28px] border border-[#ebe7f1] bg-white shadow-[0_24px_80px_-35px_rgba(36,22,63,0.22)] lg:min-h-[650px] lg:grid-cols-[0.92fr_1.08fr]">
        <aside className="relative hidden overflow-hidden bg-[#211832] p-12 text-white lg:flex lg:flex-col lg:justify-between">
          <div className="absolute -right-32 -top-28 h-96 w-96 rounded-full border border-white/[0.08]" />
          <div className="absolute -bottom-40 -left-24 h-[420px] w-[420px] rounded-full border border-white/[0.08]" />
          <div className="absolute bottom-20 right-10 h-64 w-64 rounded-full bg-[#6b50c9]/25 blur-[90px]" />
          <div className="relative">
            <Link href="/" className="text-2xl font-extrabold tracking-[-0.06em]">REBOX<span className="text-[#a995f0]">.</span></Link>
            <div className="mt-24 max-w-md">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#d7cafa]">
                <Sparkles size={13} /> A smarter way to buy
              </span>
              <h2 className="mt-7 text-[42px] font-semibold leading-[1.12] tracking-[-0.045em]">
                Good devices.<br />Better decisions.<br /><span className="text-[#b6a5f3]">Less compromise.</span>
              </h2>
              <p className="mt-6 max-w-sm text-sm leading-7 text-white/60">
                Just a few details to get your REBOX account ready.
              </p>
            </div>
          </div>
          <div className="relative flex items-center gap-3 border-t border-white/10 pt-6">
            <ShieldCheck size={20} className="text-[#b6a5f3]" />
            <p className="text-xs text-white/60">Your account, your control</p>
          </div>
        </aside>

        <section className="flex items-center px-6 py-10 sm:px-12 lg:px-16">
          <div className="mx-auto w-full max-w-[430px]">
            {sent ? (
              <div className="rounded-2xl border border-[#e8e1f5] bg-[#faf9fd] p-6">
                <CheckCircle2 size={30} className="text-[#6b50c9]" />
                <h1 className="mt-5 text-2xl font-semibold text-[#211832]">Verify your email.</h1>
                <p className="mt-3 text-sm leading-6 text-[#777184]">
                  We sent a confirmation link to <strong>{email}</strong>. Open it to activate your account.
                </p>
                <Link href="/login" className="mt-6 inline-flex font-semibold text-[#6b50c9]">Return to login</Link>
              </div>
            ) : (
              <>
                <h1 className="text-[32px] font-semibold tracking-[-0.045em] text-[#211832] sm:text-[38px]">
                  Create your account.
                </h1>
                <p className="mt-3 text-sm leading-6 text-[#898394]">
                  Almost there. Add your name and choose a password.
                </p>

                <div className="mt-5 rounded-xl bg-[#f7f5fb] px-4 py-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#898394]">Your email</p>
                  <p className="mt-1 break-all text-sm font-medium text-[#211832]">{email || "Loading..."}</p>
                  <button type="button" onClick={() => router.push("/login")} className="mt-2 text-xs font-semibold text-[#6b50c9]">
                    Not your email? Go back
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="mt-7 space-y-5">
                  <div>
                    <label htmlFor="firstName" className="mb-2 block text-[13px] font-semibold text-[#292333]">First name</label>
                    <input id="firstName" required autoComplete="given-name" value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="Your first name"
                      className="h-[54px] w-full rounded-xl border border-[#e9e5ef] bg-[#fcfbfd] px-4 text-sm outline-none transition placeholder:text-[#aaa4b5] focus:border-[#8065d2] focus:bg-white focus:ring-4 focus:ring-[#6b50c9]/[0.08]" />
                  </div>

                  <div>
                    <label htmlFor="lastName" className="mb-2 block text-[13px] font-semibold text-[#292333]">Last name</label>
                    <input id="lastName" required autoComplete="family-name" value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder="Your last name"
                      className="h-[54px] w-full rounded-xl border border-[#e9e5ef] bg-[#fcfbfd] px-4 text-sm outline-none transition placeholder:text-[#aaa4b5] focus:border-[#8065d2] focus:bg-white focus:ring-4 focus:ring-[#6b50c9]/[0.08]" />
                  </div>

                  <PasswordField value={password} onChange={setPassword} autoComplete="new-password" placeholder="Create a password" minLength={8} />

                  {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}

                  <button disabled={loading || !email} className="group flex h-14 w-full items-center justify-center gap-3 rounded-xl bg-[#6b50c9] text-sm font-semibold text-white transition hover:bg-[#5940b4] disabled:opacity-60">
                    {loading ? "Creating account..." : "Create account"}
                    {!loading && <ArrowRight size={17} />}
                  </button>
                </form>
              </>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { User } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type AccountMenuProps = {
  mobile?: boolean;
};

export default function AccountMenu({ mobile = false }: AccountMenuProps) {
  const [user, setUser] = useState<{ id: string; email?: string } | null>(null);
  const [fullName, setFullName] = useState("");
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const supabase = createClient();
    let mounted = true;

    async function loadUser() {
      const { data, error } = await supabase.auth.getUser();

      if (!mounted || error) return;

      setUser(
        data.user
          ? { id: data.user.id, email: data.user.email }
          : null
      );

      if (data.user) {
        const { data: profile } = await supabase
          .from("users")
          .select("full_name")
          .eq("auth_user_id", data.user.id)
          .maybeSingle();

        if (mounted) setFullName(profile?.full_name || "");
      }
    }

    void loadUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;

      const nextUser = session?.user
        ? { id: session.user.id, email: session.user.email }
        : null;

      setUser(nextUser);
      setFullName("");

      if (nextUser) {
        // Defer the profile query until the auth event has completed.
        setTimeout(async () => {
          const { data: profile } = await supabase
            .from("users")
            .select("full_name")
            .eq("auth_user_id", nextUser.id)
            .maybeSingle();

          if (mounted) setFullName(profile?.full_name || "");
        }, 0);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  async function handleLogout() {
    setLoading(true);

    const supabase = createClient();
    const { error } = await supabase.auth.signOut();

    if (error) {
      setLoading(false);
      return;
    }

    setOpen(false);
    setUser(null);
    setFullName("");
    router.refresh();
    router.push("/");
  }

  const initial =
    fullName.trim().charAt(0).toUpperCase() ||
    user?.email?.charAt(0).toUpperCase() ||
    "U";

  return (
    <div className="relative z-[60]">
      <button
        type="button"
        aria-label="Account"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className={`flex ${
          mobile ? "h-11 w-11" : "h-12 w-12"
        } shrink-0 items-center justify-center rounded-full border border-[#ececec] bg-white transition-colors hover:bg-[#fafafa]`}
      >
        {user ? (
          <span className="text-base font-semibold text-[#111111]">
            {initial}
          </span>
        ) : (
          <User className="h-5 w-5 text-[#111111]" />
        )}
      </button>

      {open && (
        <>
          <button
            type="button"
            aria-label="Close account menu"
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-[60] cursor-default"
          />

          <div className="absolute right-0 top-full z-[70] mt-3 w-64 overflow-hidden rounded-xl border border-[#ececec] bg-white py-2 text-left shadow-xl">
            {user ? (
              <>
                <div className="border-b border-[#eeeeee] px-5 py-4">
                  <p className="font-semibold text-[#17151c]">
                    {fullName || "My account"}
                  </p>
                  <p className="mt-1 truncate text-xs text-gray-500">
                    {user.email}
                  </p>
                </div>

                <Link
                  href="/account"
                  onClick={() => setOpen(false)}
                  className="block px-5 py-4 text-sm text-[#17151c] hover:bg-[#f8f7fb]"
                >
                  Profile
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loading}
                  className="w-full border-t border-[#eeeeee] px-5 py-4 text-left text-sm text-[#17151c] hover:bg-[#f8f7fb] disabled:opacity-50"
                >
                  {loading ? "Logging out..." : "Log out"}
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setOpen(false)}
                  className="block px-5 py-4 text-sm font-semibold text-[#17151c] hover:bg-[#f8f7fb]"
                >
                  Log in
                </Link>

                <Link
                  href="/register"
                  onClick={() => setOpen(false)}
                  className="block border-t border-[#eeeeee] px-5 py-4 text-sm text-[#17151c] hover:bg-[#f8f7fb]"
                >
                  Create account
                </Link>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const navigation = [
  {
    section: "WORKSPACE",
    items: [
      { label: "Overview", href: "/admin", icon: "▦" },
      { label: "Orders", href: "/admin/orders", icon: "▤" },
      { label: "Catalogue", href: "/admin/catalogue", icon: "▣" },
    ],
  },
];

export function AdminShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  async function logout() {
    if (loggingOut) return;

    setLoggingOut(true);
    setLogoutError("");

    const supabase = createClient();
    const { error } = await supabase.auth.signOut();

    if (error) {
      setLogoutError("Unable to sign out. Please try again.");
      setLoggingOut(false);
      return;
    }

    router.replace("/admin/login");
    router.refresh();
  }

  function isActive(href: string) {
    return href === "/admin"
      ? pathname === "/admin"
      : pathname.startsWith(href);
  }

  return (
    <div className="min-h-screen bg-[#f7f7fa] text-gray-950 md:flex">
      <aside className="z-30 flex w-full flex-col border-b border-gray-200 bg-white md:fixed md:inset-y-0 md:left-0 md:w-[260px] md:border-b-0 md:border-r md:border-gray-200">
        <div className="flex h-[76px] items-center border-b border-gray-100 px-6">
          <Link href="/admin" className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#6B50C9] text-lg font-bold text-white">
              R
            </span>
            <span>
              <span className="block text-lg font-extrabold tracking-tight text-gray-950">
                REBOX
              </span>
              <span className="block text-[10px] font-semibold tracking-[0.18em] text-gray-400">
                ADMIN CONSOLE
              </span>
            </span>
          </Link>
        </div>

        <nav className="flex gap-2 overflow-x-auto p-3 md:flex-1 md:flex-col md:gap-7 md:overflow-y-auto md:p-5">
          {navigation.map((group) => (
            <div key={group.section} className="md:w-full">
              <p className="hidden px-3 pb-3 text-[10px] font-bold tracking-[0.16em] text-gray-400 md:block">
                {group.section}
              </p>

              <div className="flex gap-2 md:flex-col">
                {group.items.map((item) => {
                  const active = isActive(item.href);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={`flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${
                        active
                          ? "bg-[#f0ecfb] text-[#6B50C9]"
                          : "text-gray-500 hover:bg-gray-50 hover:text-gray-950"
                      }`}
                    >
                      <span className="w-5 text-center text-base" aria-hidden="true">
                        {item.icon}
                      </span>
                      {item.label}
                      {active && (
                        <span className="ml-auto hidden h-1.5 w-1.5 rounded-full bg-[#6B50C9] md:block" />
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="hidden border-t border-gray-100 p-4 md:block">
          {logoutError && (
            <p role="alert" className="mb-3 text-xs text-red-600">
              {logoutError}
            </p>
          )}

          <button
            type="button"
            onClick={logout}
            disabled={loggingOut}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold text-gray-600 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
          >
            <span aria-hidden="true">↪</span>
            {loggingOut ? "Signing out..." : "Sign out"}
          </button>

          <Link
            href="/"
            className="mt-1 flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-gray-400 transition hover:bg-gray-50 hover:text-gray-700"
          >
            <span aria-hidden="true">↗</span>
            View storefront
          </Link>
        </div>
      </aside>

      <div className="min-w-0 flex-1 md:ml-[260px]">
        <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-gray-200 bg-white/95 px-5 backdrop-blur md:px-8">
          <div>
            <p className="text-sm font-bold text-gray-950">
              {pathname === "/admin"
                ? "Overview"
                : pathname.startsWith("/admin/orders")
                  ? "Orders"
                  : pathname.startsWith("/admin/catalogue")
                    ? "Catalogue"
                    : "Administration"}
            </p>
            <p className="mt-0.5 text-xs text-gray-400">
              REBOX operations workspace
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden rounded-full border border-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-500 sm:inline-flex">
              Administrator
            </span>
            <button
              type="button"
              onClick={logout}
              disabled={loggingOut}
              className="rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-600 transition hover:border-red-200 hover:text-red-600 disabled:opacity-50 md:hidden"
            >
              {loggingOut ? "Signing out..." : "Sign out"}
            </button>
          </div>
        </header>

        {logoutError && (
          <div role="alert" className="mx-5 mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 md:mx-8">
            {logoutError}
          </div>
        )}

        <main className="mx-auto w-full max-w-[1600px] p-5 md:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}

"use client";

import { usePathname } from "next/navigation";
import { CartProvider } from "@/components/cart/cart-provider";
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");

  if (isAdmin) {
    return <div className="min-h-screen">{children}</div>;
  }

  return (
    <CartProvider>
      <Navbar />
      <div className="flex-1">{children}</div>
      <Footer />
    </CartProvider>
  );
}

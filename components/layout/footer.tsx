import Link from "next/link";
import { ShieldCheck } from "lucide-react";

const FOOTER_LINKS = {
  Marketplace: [
    { label: "All Devices", href: "/shop" },
    { label: "Smartphones", href: "/shop?category=smartphones" },
    { label: "Laptops", href: "/shop?category=laptops" },
    { label: "Tablets", href: "/shop?category=tablets" },
  ],
  Verify: [
    { label: "Rebox Verify", href: "/device" },
    { label: "Trade-In & Swap", href: "/device" },
    { label: "Inspection Standard", href: "/device" },
  ],
  Account: [
    { label: "Sign In", href: "/login" },
    { label: "Create Account", href: "/register" },
    { label: "Your Cart", href: "/cart" },
  ],
};

export function Footer() {
  return (
    <footer className="mt-12 border-t border-[#ecebf0] bg-[#211832] text-white">
      <div className="rebox-container py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <Link href="/" className="inline-flex items-center gap-2 text-2xl font-extrabold tracking-tight">
              <span className="h-3 w-3 rounded-full bg-gradient-to-tr from-[#6b50c9] to-sky-400" />
              Rebox
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-violet-200/75">
              Verified pre-owned tech built for speed, transparency, and zero guesswork.
            </p>
            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-violet-100">
              <ShieldCheck className="h-3.5 w-3.5 text-sky-300" />
              Every device 70-point checked
            </div>
          </div>

          {Object.entries(FOOTER_LINKS).map(([heading, links]) => (
            <div key={heading}>
              <h3 className="text-xs font-bold uppercase tracking-widest text-violet-300/80">
                {heading}
              </h3>
              <ul className="mt-4 space-y-3">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-violet-100/80 transition hover:text-white"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-violet-200/60 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} Rebox. All rights reserved.</p>
          <div className="flex gap-6">
            <Link href="/" className="transition hover:text-white">Privacy</Link>
            <Link href="/" className="transition hover:text-white">Terms</Link>
            <Link href="/device" className="transition hover:text-white">Verification</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
export default Footer;

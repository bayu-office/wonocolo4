"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { primaryNav, ctaNav } from "@/config/navigation";
import { siteConfig } from "@/config/site.config";
import { Container } from "./Container";
import { Button } from "@/components/ui/Button";

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-navy-900/10 bg-white/95 backdrop-blur">
      <Container>
        <div className="flex h-16 items-center justify-between gap-4">

          {/* Logo */}
          <Link href="/" className="flex min-w-0 shrink-0 items-center gap-2.5">
            <Image
              src="/Logo-Sekolah.ico"
              alt={`Logo ${siteConfig.shortName}`}
              width={36}
              height={36}
              className="size-9 shrink-0 object-contain"
              priority
            />
            <span className="hidden truncate text-sm font-bold leading-tight text-navy-900 sm:block">
              {siteConfig.shortName}
            </span>
          </Link>

          {/* Nav links — desktop */}
          <nav aria-label="Navigasi utama" className="hidden lg:block">
            <ul className="flex items-center gap-0.5">
              {primaryNav.map((item) => {
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "relative inline-flex min-h-11 items-center px-3.5 text-sm font-medium transition-colors",
                        active
                          ? "text-navy-900 after:absolute after:bottom-0 after:left-3.5 after:right-3.5 after:h-0.5 after:rounded-full after:bg-navy-900 after:content-['']"
                          : "text-navy-500 hover:text-navy-900",
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* CTA — desktop */}
          <div className="hidden lg:block">
            <Button href={ctaNav.href} size="sm" variant="primary">
              {ctaNav.label}
            </Button>
          </div>

          {/* Hamburger — mobile */}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={open ? "Tutup menu" : "Buka menu"}
            className="grid size-11 place-items-center rounded-md text-navy-900 hover:bg-navy-900/5 lg:hidden"
          >
            {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
          </button>
        </div>
      </Container>

      {/* Mobile menu */}
      {open && (
        <div className="border-t border-navy-900/10 bg-white lg:hidden">
          <Container className="py-4">
            <nav aria-label="Navigasi mobile">
              <ul className="space-y-1">
                {primaryNav.map((item) => {
                  const active =
                    item.href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => setOpen(false)}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "block min-h-11 rounded-md px-3 py-2 text-base font-medium",
                          active
                            ? "bg-navy-50 text-navy-900 font-semibold"
                            : "text-navy-600 hover:bg-navy-50 hover:text-navy-900",
                        )}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
              <div className="mt-4">
                <Button href={ctaNav.href} variant="primary" className="w-full">
                  {ctaNav.label}
                </Button>
              </div>
            </nav>
          </Container>
        </div>
      )}
    </header>
  );
}

"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState, useRef, useEffect } from "react";
import { ChevronDown, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { primaryNav, ctaNav, type NavItem } from "@/config/navigation";
import { siteConfig } from "@/config/site.config";
import { Container } from "./Container";
import { Button } from "@/components/ui/Button";
import { QuickSearchModal } from "@/components/shared/QuickSearchModal";

function isItemActive(item: NavItem, pathname: string): boolean {
  if (item.href === "/") return pathname === "/";
  if (pathname.startsWith(item.href)) return true;
  return item.children?.some((child) => pathname.startsWith(child.href)) ?? false;
}

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setOpen(false);
    setOpenDropdown(null);
  }, [pathname]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenDropdown(null);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenDropdown(null);
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-navy-100 bg-white">
      <Container>
        <div className="flex h-16 items-center justify-between gap-4">
          <Link href="/" className="flex min-w-0 items-center gap-2.5">
            <Image
              src="/Logo-Sekolah.ico"
              alt={`Logo ${siteConfig.shortName}`}
              width={36}
              height={36}
              className="size-9 shrink-0 object-contain"
              priority
            />
            <div className="min-w-0">
              <span className="block truncate text-xs font-extrabold tracking-tight text-navy-950 sm:text-sm">
                {siteConfig.shortName}
              </span>
              <span className="block truncate text-[10px] font-medium text-navy-500 sm:text-[11px]">
                Taman, Sidoarjo
              </span>
            </div>
          </Link>

          <nav ref={navRef} aria-label="Navigasi utama" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {primaryNav.map((item) => {
                const active = isItemActive(item, pathname);
                const hasChildren = Boolean(item.children?.length);
                const isDropdownOpen = openDropdown === item.label;

                if (hasChildren && item.children) {
                  return (
                    <li
                      key={item.label}
                      className="relative"
                      onMouseEnter={() => setOpenDropdown(item.label)}
                      onMouseLeave={() => setOpenDropdown(null)}
                    >
                      <button
                        type="button"
                        aria-expanded={isDropdownOpen}
                        onClick={() =>
                          setOpenDropdown((prev) =>
                            prev === item.label ? null : item.label,
                          )
                        }
                        className={cn(
                          "relative inline-flex min-h-11 cursor-pointer items-center gap-1 rounded-lg px-3.5 text-sm font-medium transition-colors",
                          active
                            ? "font-semibold text-navy-950"
                            : "text-navy-600 hover:bg-navy-50/70 hover:text-navy-950",
                        )}
                      >
                        {item.label}
                        <ChevronDown
                          className={cn(
                            "size-3.5 transition-transform duration-200",
                            isDropdownOpen && "rotate-180",
                          )}
                          aria-hidden
                        />
                        {active && (
                          <span
                            className="absolute bottom-0 left-3.5 right-3.5 h-0.5 rounded-full bg-amber-500"
                            aria-hidden
                          />
                        )}
                      </button>

                      {isDropdownOpen && (
                        <div className="absolute left-0 top-full w-52 pt-1.5">
                          <ul className="rounded-xl border border-navy-100 bg-white p-1.5 shadow-lg">
                            {item.children.map((child) => {
                              const childActive = pathname.startsWith(child.href);
                              return (
                                <li key={child.href}>
                                  <Link
                                    href={child.href}
                                    aria-current={childActive ? "page" : undefined}
                                    className={cn(
                                      "flex min-h-10 items-center rounded-lg px-3 py-2 text-sm transition-colors",
                                      childActive
                                        ? "bg-navy-50 font-semibold text-navy-950"
                                        : "text-navy-600 hover:bg-navy-50 hover:text-navy-950",
                                    )}
                                  >
                                    {child.label}
                                  </Link>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      )}
                    </li>
                  );
                }

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "relative inline-flex min-h-11 items-center rounded-lg px-3.5 text-sm font-medium transition-colors",
                        active
                          ? "font-semibold text-navy-950 after:absolute after:bottom-0 after:left-3.5 after:right-3.5 after:h-0.5 after:rounded-full after:bg-amber-500 after:content-['']"
                          : "text-navy-600 hover:bg-navy-50/70 hover:text-navy-950",
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="hidden items-center gap-2 lg:flex">
            <QuickSearchModal />
            <Button href={ctaNav.href} size="sm" variant="primary">
              {ctaNav.label}
            </Button>
          </div>

          <div className="flex items-center gap-1 lg:hidden">
            <QuickSearchModal />
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-label={open ? "Tutup menu" : "Buka menu"}
              className="grid size-11 place-items-center rounded-lg text-navy-900 hover:bg-navy-900/5"
            >
              {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
            </button>
          </div>
        </div>
      </Container>

      {open && (
        <div className="border-t border-navy-100 bg-white lg:hidden">
          <Container className="py-4">
            <nav aria-label="Navigasi mobile">
              <ul className="space-y-1">
                {primaryNav.map((item) => {
                  const active = isItemActive(item, pathname);
                  return (
                    <li key={item.label}>
                      <Link
                        href={item.href}
                        onClick={() => setOpen(false)}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "block min-h-11 rounded-lg px-3 py-2.5 text-base font-medium",
                          active
                            ? "bg-navy-50 font-semibold text-navy-950"
                            : "text-navy-700 hover:bg-navy-50 hover:text-navy-950",
                        )}
                      >
                        {item.label}
                      </Link>
                      {item.children && item.children.length > 0 && (
                        <ul className="ml-4 mt-1 space-y-1 border-l-2 border-amber-400/60 pl-3">
                          {item.children.map((child) => {
                            const childActive = pathname.startsWith(child.href);
                            return (
                              <li key={child.href}>
                                <Link
                                  href={child.href}
                                  onClick={() => setOpen(false)}
                                  aria-current={childActive ? "page" : undefined}
                                  className={cn(
                                    "block min-h-10 rounded-lg px-3 py-2 text-sm",
                                    childActive
                                      ? "bg-navy-50 font-semibold text-navy-950"
                                      : "text-navy-600 hover:bg-navy-50 hover:text-navy-950",
                                  )}
                                >
                                  {child.label}
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      )}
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

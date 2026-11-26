"use client";

import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { footerColumns } from "@/config/navigation";
import { siteConfig } from "@/config/site.config";
import { Container } from "./Container";

const year = new Date().getFullYear();

export function Footer() {
  return (
    <footer className="border-t border-navy-800 bg-navy-950 text-white">
      <Container className="py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <p className="text-lg font-bold text-white">
              {siteConfig.shortName}
            </p>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/70">
              {siteConfig.description}
            </p>
          </div>

          {footerColumns.map((column) => (
            <div key={column.title}>
              <h3 className="text-sm font-semibold uppercase tracking-widest text-navy-300">
                {column.title}
              </h3>
              <ul className="mt-4 space-y-2">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-white/70 transition-colors hover:text-white"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 border-t border-white/10 pt-8">
          <ul className="space-y-2 text-sm text-white/70">
            <li className="flex items-start gap-2">
              <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden />
              <span>{siteConfig.address}</span>
            </li>
            {siteConfig.contact.email && (
              <li className="flex items-center gap-2">
                <Mail className="size-4 shrink-0" aria-hidden />
                <span>{siteConfig.contact.email}</span>
              </li>
            )}
            {siteConfig.contact.phone && (
              <li className="flex items-center gap-2">
                <Phone className="size-4 shrink-0" aria-hidden />
                <span>{siteConfig.contact.phone}</span>
              </li>
            )}
          </ul>
          <p className="mt-6 text-xs text-white/50">
            © {year} {siteConfig.name}. Seluruh hak cipta.
          </p>
        </div>
      </Container>
    </footer>
  );
}

"use client";

import Link from "next/link";
import Image from "next/image";
import { Mail, MapPin, Phone } from "lucide-react";
import { footerColumns } from "@/config/navigation";
import { siteConfig } from "@/config/site.config";
import { Container } from "./Container";

const year = new Date().getFullYear();

export function Footer() {
  return (
    <footer className="border-t-4 border-amber-500 bg-navy-950 text-white">
      <Container className="py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <div className="flex items-center gap-3">
              <Image
                src="/Logo-Sekolah.ico"
                alt={`Logo ${siteConfig.shortName}`}
                width={40}
                height={40}
                className="size-10 shrink-0 rounded-lg bg-white/10 p-1 object-contain"
              />
              <div>
                <p className="text-base font-extrabold tracking-tight text-white">
                  {siteConfig.shortName}
                </p>
                <p className="text-xs font-medium text-amber-300">
                  {siteConfig.name}
                </p>
              </div>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/75">
              {siteConfig.description}
            </p>
          </div>

          {footerColumns.map((column) => (
            <div key={column.title}>
              <h3 className="text-xs font-bold uppercase tracking-widest text-amber-300">
                {column.title}
              </h3>
              <ul className="mt-4 space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-white/75 transition-colors hover:text-white"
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
          <ul className="space-y-2 text-sm text-white/75">
            <li className="flex items-start gap-2">
              <MapPin className="mt-0.5 size-4 shrink-0 text-amber-400" aria-hidden />
              <span>{siteConfig.address}</span>
            </li>
            {siteConfig.contact.email && (
              <li className="flex items-center gap-2">
                <Mail className="size-4 shrink-0 text-amber-400" aria-hidden />
                <span>{siteConfig.contact.email}</span>
              </li>
            )}
            {siteConfig.contact.phone && (
              <li className="flex items-center gap-2">
                <Phone className="size-4 shrink-0 text-amber-400" aria-hidden />
                <a
                  href={`tel:${siteConfig.contact.phone.replace(/[^0-9+]/g, "")}`}
                  className="hover:text-white"
                >
                  {siteConfig.contact.phone}
                </a>
              </li>
            )}
          </ul>
          <div className="mt-4 flex flex-wrap items-center gap-4 text-xs font-medium text-white/75">
            <a
              href={siteConfig.contact.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-amber-300"
            >
              Instagram (@sdnwonocolo4)
            </a>
            <span className="text-white/25">/</span>
            <a
              href={siteConfig.contact.tiktok}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-amber-300"
            >
              TikTok (@sdnwonocolo4)
            </a>
            <span className="text-white/25">/</span>
            <a
              href={siteConfig.contact.youtube}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-amber-300"
            >
              YouTube (@sdnwonocolo4947)
            </a>
          </div>
          <p className="mt-6 text-xs text-white/50">
            &copy; {year} {siteConfig.name}. Seluruh hak cipta.
          </p>
        </div>
      </Container>
    </footer>
  );
}

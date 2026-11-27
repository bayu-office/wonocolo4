"use client";

import { useState } from "react";
import {
  Check,
  Clock,
  Copy,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import { motion } from "framer-motion";

interface ContactHubProps {
  address: string;
  phone: string | null;
  whatsappUrl: string | null;
  whatsappLabel: string | null;
  email: string | null;
  instagramUrl: string;
  tiktokUrl: string;
  youtubeUrl: string;
  mapsEmbedUrl: string | null;
}

function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={label}
      className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-md border border-navy-200 bg-background px-3 text-xs font-semibold text-navy-800 transition-colors hover:border-navy-400 hover:bg-navy-50"
    >
      {copied ? (
        <>
          <Check className="size-3.5 text-amber-600" aria-hidden />
          <span className="text-amber-700">Tersalin</span>
        </>
      ) : (
        <>
          <Copy className="size-3.5" aria-hidden />
          <span>Salin</span>
        </>
      )}
    </button>
  );
}

export function ContactHub({
  address,
  phone,
  whatsappUrl,
  whatsappLabel,
  email,
  instagramUrl,
  tiktokUrl,
  youtubeUrl,
  mapsEmbedUrl,
}: ContactHubProps) {
  const cleanTel = phone ? phone.replace(/[^0-9+]/g, "") : "";
  const resolvedMapUrl =
    mapsEmbedUrl ||
    "https://maps.google.com/maps?q=SD+Negeri+Wonocolo+4+Wonocolo+Taman+Sidoarjo&t=&z=16&ie=UTF8&iwloc=&output=embed";

  return (
    <div className="grid items-start gap-8 lg:grid-cols-12">
      {/* Left: Interactive Contact Channels */}
      <div className="space-y-4 lg:col-span-5">
        {phone && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-navy-200/80 bg-white p-5"
          >
            <div className="flex items-center gap-4">
              <span className="grid size-11 shrink-0 place-items-center rounded-md bg-navy-950 text-amber-300">
                <Phone className="size-5" aria-hidden />
              </span>
              <div>
                <p className="text-xs font-medium text-navy-500">
                  Telepon Kantor
                </p>
                <a
                  href={`tel:${cleanTel}`}
                  className="mt-0.5 block text-base font-bold text-navy-950 tabular-nums hover:text-amber-700"
                >
                  {phone}
                </a>
              </div>
            </div>
            <CopyButton value={phone} label="Salin nomor telepon" />
          </motion.div>
        )}

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-lg border border-navy-200/80 bg-white p-5"
        >
          <div className="flex items-start gap-4">
            <span className="grid size-11 shrink-0 place-items-center rounded-md bg-navy-950 text-amber-300">
              <MapPin className="size-5" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-navy-500">
                Alamat Sekolah
              </p>
              <p className="mt-1 text-sm leading-relaxed text-navy-800">
                {address}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <CopyButton value={address} label="Salin alamat sekolah" />
                <a
                  href="https://maps.google.com/?q=SD+Negeri+Wonocolo+4+Wonocolo+Taman+Sidoarjo"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-md border border-navy-200 bg-background px-3 text-xs font-semibold text-navy-800 transition-colors hover:border-navy-400 hover:bg-navy-50"
                >
                  Buka Google Maps
                  <ExternalLink className="size-3.5" aria-hidden />
                </a>
              </div>
            </div>
          </div>
        </motion.div>

        {email && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
            className="flex items-center justify-between gap-4 rounded-lg border border-navy-200/80 bg-white p-5"
          >
            <div className="flex items-center gap-4">
              <span className="grid size-11 shrink-0 place-items-center rounded-md bg-navy-950 text-amber-300">
                <Mail className="size-5" aria-hidden />
              </span>
              <div>
                <p className="text-xs font-medium text-navy-500">Email Resmi</p>
                <a
                  href={`mailto:${email}`}
                  className="mt-0.5 block text-sm font-bold text-navy-950 hover:text-amber-700"
                >
                  {email}
                </a>
              </div>
            </div>
            <CopyButton value={email} label="Salin alamat email" />
          </motion.div>
        )}

        {whatsappUrl && whatsappLabel && (
          <motion.a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
            className="flex items-center justify-between rounded-lg border border-navy-200/80 bg-white p-5 transition-colors hover:border-navy-400"
          >
            <div className="flex items-center gap-4">
              <span className="grid size-11 shrink-0 place-items-center rounded-md bg-amber-400 text-navy-950">
                <MessageCircle className="size-5" aria-hidden />
              </span>
              <div>
                <p className="text-xs font-medium text-navy-500">WhatsApp</p>
                <p className="mt-0.5 text-sm font-bold text-navy-950 tabular-nums">
                  {whatsappLabel}
                </p>
              </div>
            </div>
            <ExternalLink className="size-4 text-navy-400" aria-hidden />
          </motion.a>
        )}

        {/* Social Media Resmi */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-lg border border-navy-200/80 bg-white p-5"
        >
          <p className="text-xs font-bold uppercase tracking-wider text-navy-500">
            Media Sosial Resmi
          </p>
          <div className="mt-3 grid grid-cols-1 gap-2.5">
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex min-h-12 items-center justify-between rounded-md border border-navy-200 bg-background px-3.5 py-2.5 transition-colors hover:border-navy-950 hover:bg-navy-950 hover:text-white"
            >
              <div className="flex items-center gap-2.5">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="size-4 shrink-0 text-amber-600 group-hover:text-amber-300"
                  aria-hidden
                >
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
                <div>
                  <p className="text-xs font-bold">Instagram</p>
                  <p className="text-[11px] opacity-75">@sdnwonocolo4</p>
                </div>
              </div>
              <ExternalLink className="size-3.5 shrink-0 opacity-60" aria-hidden />
            </a>

            <a
              href={tiktokUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex min-h-12 items-center justify-between rounded-md border border-navy-200 bg-background px-3.5 py-2.5 transition-colors hover:border-navy-950 hover:bg-navy-950 hover:text-white"
            >
              <div className="flex items-center gap-2.5">
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="size-4 shrink-0 text-amber-600 group-hover:text-amber-300"
                  aria-hidden
                >
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                </svg>
                <div>
                  <p className="text-xs font-bold">TikTok</p>
                  <p className="text-[11px] opacity-75">@sdnwonocolo4</p>
                </div>
              </div>
              <ExternalLink className="size-3.5 shrink-0 opacity-60" aria-hidden />
            </a>

            <a
              href={youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex min-h-12 items-center justify-between rounded-md border border-navy-200 bg-background px-3.5 py-2.5 transition-colors hover:border-navy-950 hover:bg-navy-950 hover:text-white"
            >
              <div className="flex items-center gap-2.5">
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="size-4 shrink-0 text-amber-600 group-hover:text-amber-300"
                  aria-hidden
                >
                  <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.7 31.7 0 0 0 0 12a31.7 31.7 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.7 31.7 0 0 0 24 12a31.7 31.7 0 0 0-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z" />
                </svg>
                <div>
                  <p className="text-xs font-bold">YouTube</p>
                  <p className="text-[11px] opacity-75">@sdnwonocolo4947</p>
                </div>
              </div>
              <ExternalLink className="size-3.5 shrink-0 opacity-60" aria-hidden />
            </a>
          </div>
        </motion.div>

        {/* Jam Layanan */}
        <div className="flex items-start gap-3 rounded-lg border border-navy-200/80 bg-navy-50/70 p-4 text-xs text-navy-700">
          <Clock className="mt-0.5 size-4 shrink-0 text-amber-600" aria-hidden />
          <div>
            <p className="font-bold text-navy-950">Jam Layanan Tata Usaha</p>
            <p className="mt-0.5">Senin - Kamis: 07.00 - 14.00 WIB</p>
            <p>Jumat - Sabtu: 07.00 - 12.00 WIB</p>
          </div>
        </div>
      </div>

      {/* Right: Embedded Map */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
        className="overflow-hidden rounded-lg border border-navy-200/80 bg-white lg:col-span-7"
      >
        <div className="flex items-center justify-between border-b border-navy-100 px-5 py-3.5">
          <div>
            <h2 className="font-serif text-lg font-bold text-navy-950">
              Peta Lokasi Sekolah
            </h2>
            <p className="text-xs text-navy-500">
              Wonocolo, Kec. Taman, Kabupaten Sidoarjo
            </p>
          </div>
          <a
            href="https://maps.google.com/?q=SD+Negeri+Wonocolo+4+Wonocolo+Taman+Sidoarjo"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-semibold text-navy-800 underline decoration-amber-500 underline-offset-4 hover:text-amber-700"
          >
            Petunjuk Arah
          </a>
        </div>
        <iframe
          src={resolvedMapUrl}
          title="Lokasi SD Negeri Wonocolo 4"
          className="h-[460px] w-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </motion.div>
    </div>
  );
}

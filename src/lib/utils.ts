import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function formatWhatsAppUrl(phone: string | null | undefined) {
  if (!phone) return null;
  const digits = phone.replace(/[^0-9]/g, "");
  return `https://wa.me/${digits}`;
}

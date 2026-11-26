export const SCHOOL_PLACEHOLDERS = {
  hero: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=1400&q=85",
  school: "https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=1200&q=80",
  program: "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1200&q=80",
  facility: "https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&w=1200&q=80",
  achievement: "https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?auto=format&fit=crop&w=1200&q=80",
  article: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=1200&q=80",
  staff: "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=900&q=80",
  principal: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=900&q=80",
} as const;

export type SchoolPlaceholderKey = keyof typeof SCHOOL_PLACEHOLDERS;

export function resolveMediaUrl(
  url: string | null | undefined,
  fallbackKey: SchoolPlaceholderKey,
): string {
  const trimmed = typeof url === "string" ? url.trim() : "";
  if (!trimmed) return SCHOOL_PLACEHOLDERS[fallbackKey];

  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return trimmed;
    }
  } catch {
    // Fall back to curated school placeholder
  }

  return SCHOOL_PLACEHOLDERS[fallbackKey];
}

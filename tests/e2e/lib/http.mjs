import fs from "node:fs";
import path from "node:path";
import { MEDIA_HOSTS, PALETTE } from "./config.mjs";

export async function fetchPage(baseUrl, routePath, options = {}) {
  const timeoutMs = options.timeoutMs ?? 15000;
  const redirect = options.redirect ?? "follow";
  const targetUrl = routePath.startsWith("http")
    ? routePath
    : `${baseUrl}${routePath.startsWith("/") ? routePath : `/${routePath}`}`;

  const startedAt = performance.now();
  const response = await fetch(targetUrl, {
    redirect,
    signal: AbortSignal.timeout(timeoutMs),
    headers: {
      "user-agent": "SDN4Wonocolo-E2E/1.0",
      accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    },
  });
  const html = await response.text();
  const durationMs = Math.round(performance.now() - startedAt);

  return {
    url: targetUrl,
    finalUrl: response.url,
    status: response.status,
    ok: response.ok,
    headers: response.headers,
    html,
    text: stripHtmlToText(html),
    durationMs,
    nextError: detectNextSsrError(html),
  };
}

export function detectNextSsrError(html) {
  if (!html) return null;
  if (/id="__next_error__"/i.test(html)) {
    return "Next.js root __next_error__ boundary rendered";
  }
  if (/Application error: a (?:client|server)-side exception/i.test(html)) {
    return "Next.js Application error boundary rendered";
  }
  if (/NEXT_HTTP_ERROR_FALLBACK;5\d\d/.test(html)) {
    return "Next.js 5xx error fallback triggered";
  }
  if (/<title>\s*500[:\s-]/i.test(html)) {
    return "HTTP 500 error title rendered";
  }
  return null;
}

export function stripHtmlToText(html) {
  if (!html) return "";
  return html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
}

export function extractImageUrlsFromHtml(html) {
  const urls = new Set();
  const imgSrcRe = /<img[^>]+src=["']([^"']+)["']/gi;
  let match;
  while ((match = imgSrcRe.exec(html)) !== null) {
    urls.add(decodeNextImageUrl(match[1]));
  }
  const srcsetRe = /<img[^>]+srcset=["']([^"']+)["']/gi;
  while ((match = srcsetRe.exec(html)) !== null) {
    const candidates = match[1].split(",");
    for (const candidate of candidates) {
      const firstPart = candidate.trim().split(/\s+/)[0];
      if (firstPart) {
        urls.add(decodeNextImageUrl(firstPart));
      }
    }
  }
  return Array.from(urls);
}

export function decodeNextImageUrl(rawUrl) {
  const unescaped = rawUrl.replace(/&amp;/g, "&");
  if (unescaped.startsWith("/_next/image")) {
    try {
      const parsed = new URL(unescaped, "http://localhost");
      const inner = parsed.searchParams.get("url");
      return inner || unescaped;
    } catch {
      return unescaped;
    }
  }
  return unescaped;
}

export function isAllowedMediaUrl(rawUrl, baseOrigin = "http://localhost:3000") {
  if (!rawUrl || typeof rawUrl !== "string") return false;
  const decoded = decodeNextImageUrl(rawUrl.trim());
  if (!decoded || decoded.startsWith("data:image/")) return true;
  if (decoded.startsWith("/") && !decoded.startsWith("//")) return true;
  try {
    const parsed = new URL(decoded, baseOrigin);
    const host = parsed.hostname.toLowerCase();
    for (const banned of MEDIA_HOSTS.bannedHosts) {
      if (host === banned || host.endsWith(`.${banned}`)) {
        return false;
      }
    }
    if (baseOrigin && parsed.origin === new URL(baseOrigin).origin) {
      return true;
    }
    if (MEDIA_HOSTS.allowedExact.includes(host)) return true;
    for (const suffix of MEDIA_HOSTS.allowedSuffixes) {
      if (host.endsWith(suffix)) return true;
    }
    return false;
  } catch {
    return false;
  }
}

export function extractLinksFromHtml(html) {
  const hrefs = new Set();
  const re = /<a[^>]+href=["']([^"'#]+)["']/gi;
  let match;
  while ((match = re.exec(html)) !== null) {
    hrefs.add(match[1].replace(/&amp;/g, "&"));
  }
  return Array.from(hrefs);
}

export function verifyBlueprintR4(repoRoot = process.cwd()) {
  const blueprintPath = path.join(repoRoot, "Docs", "blueprint.md");
  if (!fs.existsSync(blueprintPath)) {
    return {
      ok: false,
      errors: [`Docs/blueprint.md not found at ${blueprintPath}`],
    };
  }
  const content = fs.readFileSync(blueprintPath, "utf8");
  const errors = [];

  if (!/Plus Jakarta Sans/i.test(content)) {
    errors.push('Missing "Plus Jakarta Sans" reference in Docs/blueprint.md');
  }
  if (!content.includes("src/app/globals.css")) {
    errors.push('Missing "src/app/globals.css" reference in Docs/blueprint.md');
  }
  if (
    !/(navy|#0A1B2A|#12314A|#2C7DA0|#F7F9FC)/i.test(content)
  ) {
    errors.push("Missing Navy-White palette references in Docs/blueprint.md");
  }
  if (!/(images\.unsplash\.com|\*\.supabase\.co)/i.test(content)) {
    errors.push(
      "Missing permitted media host documentation (images.unsplash.com / *.supabase.co) in Docs/blueprint.md",
    );
  }

  for (const banned of PALETTE.bannedBlueprintTokens) {
    if (content.toLowerCase().includes(banned.toLowerCase())) {
      errors.push(`Stale legacy token/path found in Docs/blueprint.md: "${banned}"`);
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    blueprintPath,
  };
}

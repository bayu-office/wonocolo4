import { BANNED_UNVERIFIED_CLAIMS, PALETTE } from "./config.mjs";
import { isAllowedMediaUrl } from "./http.mjs";

export function assert(condition, message) {
  if (!condition) {
    throw new Error(message || "Assertion failed");
  }
}

export function assertEqual(actual, expected, message) {
  if (actual !== expected) {
    throw new Error(
      `${message || "Equality assertion failed"} (expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)})`,
    );
  }
}

export function assertIncludes(haystack, needle, message) {
  if (typeof haystack !== "string" || !haystack.includes(needle)) {
    throw new Error(
      `${message || "Substring assertion failed"} (missing ${JSON.stringify(needle)})`,
    );
  }
}

export function checkNoConsoleOrPageErrors(diagnostics, label) {
  if (!diagnostics) return;
  if (diagnostics.exceptions.length > 0) {
    throw new Error(
      `[${label}] Uncaught JS exception(s): ${diagnostics.exceptions.slice(0, 3).join(" | ")}`,
    );
  }
  if (diagnostics.consoleErrors.length > 0) {
    throw new Error(
      `[${label}] Browser console.error(s): ${diagnostics.consoleErrors.slice(0, 3).join(" | ")}`,
    );
  }
  if (diagnostics.failedSubresources.length > 0) {
    const sample = diagnostics.failedSubresources
      .slice(0, 3)
      .map((r) => `${r.status} ${r.url}`)
      .join(" | ");
    throw new Error(`[${label}] Failed subresource request(s): ${sample}`);
  }
}

export function checkNoBannedClaims(text, label) {
  const lower = (text || "").toLowerCase();
  for (const claim of BANNED_UNVERIFIED_CLAIMS) {
    if (lower.includes(claim.toLowerCase())) {
      throw new Error(
        `[${label}] Found banned unverified claim in rendered text: "${claim}"`,
      );
    }
  }
}

export function checkNoLiteralNulls(text, label) {
  const match = /\b(null|undefined)\b/.exec(text || "");
  if (match) {
    throw new Error(
      `[${label}] Found literal "${match[1]}" leaked into visible DOM text`,
    );
  }
}

export async function checkVisualTokens(
  page,
  label,
  { checkCards = false, checkFooter = false } = {},
) {
  const result = await page.evaluateFn(
    (bannedRgb, bannedHex, opts) => {
      const bodyStyle = getComputedStyle(document.body);
      const h1 = document.querySelector("h1");
      const h1Style = h1 ? getComputedStyle(h1) : null;
      const footer = document.querySelector("footer");
      const footerStyle = footer ? getComputedStyle(footer) : null;

      const parseRgb = (str) => {
        const m = /^rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/.exec(
          str || "",
        );
        if (!m) return null;
        return {
          r: Number(m[1]),
          g: Number(m[2]),
          b: Number(m[3]),
          a: m[4] === undefined ? 1 : Number(m[4]),
        };
      };

      const relLum = (c) => {
        const norm = [c.r, c.g, c.b].map((v) => {
          const s = v / 255;
          return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * norm[0] + 0.7152 * norm[1] + 0.0722 * norm[2];
      };

      const loadedFonts = Array.from(document.fonts || []).map((f) => ({
        family: f.family,
        status: f.status,
      }));

      const legacyMatches = [];
      const sampled = Array.from(
        document.querySelectorAll(
          "body, header, nav, main, section, article, footer, h1, h2, h3, p, a, button",
        ),
      ).slice(0, 160);

      for (const el of sampled) {
        const cs = getComputedStyle(el);
        for (const prop of [
          "color",
          "backgroundColor",
          "borderTopColor",
          "outlineColor",
        ]) {
          const val = (cs[prop] || "").toLowerCase();
          if (bannedRgb.includes(val)) {
            legacyMatches.push(`${el.tagName}.${prop}=${val}`);
          }
        }
      }

      const stylesheetLeaks = [];
      for (const sheet of Array.from(document.styleSheets || [])) {
        let rules;
        try {
          rules = sheet.cssRules;
        } catch {
          continue;
        }
        if (!rules) continue;
        for (const rule of Array.from(rules)) {
          const txt = (rule.cssText || "").toLowerCase();
          for (const hex of bannedHex) {
            if (txt.includes(hex.toLowerCase())) {
              stylesheetLeaks.push(hex);
            }
          }
        }
      }

      let whiteCardCount = 0;
      let navyButtonCount = 0;
      if (opts.checkCards) {
        const cardCandidates = Array.from(
          document.querySelectorAll(
            "main article, main section div, main section a",
          ),
        ).slice(0, 220);
        for (const el of cardCandidates) {
          const r = el.getBoundingClientRect();
          if (r.width < 120 || r.height < 80) continue;
          const cs = getComputedStyle(el);
          const radius = parseFloat(cs.borderTopLeftRadius) || 0;
          if (cs.backgroundColor === "rgb(255, 255, 255)" && radius >= 12) {
            whiteCardCount += 1;
          }
        }
        const buttons = Array.from(
          document.querySelectorAll("main button, main a, header a"),
        ).slice(0, 120);
        for (const el of buttons) {
          const cs = getComputedStyle(el);
          const bg = parseRgb(cs.backgroundColor);
          const fg = parseRgb(cs.color);
          if (bg && bg.a > 0.8 && fg && relLum(bg) < 0.25 && bg.b > bg.r && relLum(fg) > 0.7) {
            navyButtonCount += 1;
          }
        }
      }

      const bodyBg = parseRgb(bodyStyle.backgroundColor);
      const bodyFg = parseRgb(bodyStyle.color);
      const footerBg = footerStyle ? parseRgb(footerStyle.backgroundColor) : null;

      return {
        bodyFont: bodyStyle.fontFamily,
        h1Font: h1Style ? h1Style.fontFamily : null,
        loadedFonts,
        bodyBg: bodyStyle.backgroundColor,
        bodyBgLum: bodyBg ? relLum(bodyBg) : null,
        bodyFg: bodyStyle.color,
        bodyFgBlueDominant: bodyFg ? bodyFg.b >= bodyFg.r : false,
        footerBg: footerStyle ? footerStyle.backgroundColor : null,
        footerBgLum: footerBg ? relLum(footerBg) : null,
        footerBlueDominant: footerBg ? footerBg.b > footerBg.r : false,
        legacyMatches,
        stylesheetLeaks: Array.from(new Set(stylesheetLeaks)),
        whiteCardCount,
        navyButtonCount,
      };
    },
    PALETTE.bannedLegacyRgb,
    PALETTE.bannedLegacyHex,
    { checkCards },
  );

  if (!/plus jakarta/i.test(result.bodyFont || "")) {
    throw new Error(
      `[${label}] body fontFamily must include "Plus Jakarta Sans", got: ${result.bodyFont}`,
    );
  }
  if (result.h1Font && !/plus jakarta/i.test(result.h1Font)) {
    throw new Error(
      `[${label}] h1 fontFamily must include "Plus Jakarta Sans", got: ${result.h1Font}`,
    );
  }
  for (const pat of PALETTE.bannedFontPatterns) {
    if (pat.test(result.bodyFont || "") || pat.test(result.h1Font || "")) {
      throw new Error(
        `[${label}] Banned legacy serif font detected (${result.bodyFont} / ${result.h1Font})`,
      );
    }
  }
  const hasLoadedJakarta = result.loadedFonts.some(
    (f) => /plus jakarta/i.test(f.family) && f.status === "loaded",
  );
  if (!hasLoadedJakarta && result.loadedFonts.length > 0) {
    throw new Error(
      `[${label}] Plus Jakarta Sans webfont did not reach loaded state: ${JSON.stringify(result.loadedFonts)}`,
    );
  }

  if (result.bodyBgLum === null || result.bodyBgLum < 0.85) {
    throw new Error(
      `[${label}] Expected light #F7F9FC/#FFFFFF canvas background, got ${result.bodyBg}`,
    );
  }
  if (!result.bodyFgBlueDominant) {
    throw new Error(
      `[${label}] Expected navy primary text color, got ${result.bodyFg}`,
    );
  }
  if (result.legacyMatches.length > 0) {
    throw new Error(
      `[${label}] Legacy banned colors in computed styles: ${result.legacyMatches.slice(0, 5).join(", ")}`,
    );
  }
  if (result.stylesheetLeaks.length > 0) {
    throw new Error(
      `[${label}] Legacy banned hex colors in active stylesheets: ${result.stylesheetLeaks.join(", ")}`,
    );
  }
  if (checkCards) {
    assert(
      result.whiteCardCount > 0,
      `[${label}] Expected white rounded card surfaces (>= 12px radius), found 0`,
    );
    assert(
      result.navyButtonCount > 0,
      `[${label}] Expected dark navy high-contrast CTA buttons, found 0`,
    );
  }
  if (checkFooter) {
    assert(
      result.footerBgLum !== null &&
        result.footerBgLum <= 0.12 &&
        result.footerBlueDominant,
      `[${label}] Expected dark navy footer (#0A1B2A), got ${result.footerBg}`,
    );
  }
  return result;
}

export async function checkWcagContrast(page, label) {
  const failures = await page.evaluateFn(() => {
    const parseRgba = (str) => {
      const m = /^rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/.exec(
        str || "",
      );
      if (!m) return null;
      return {
        r: Number(m[1]),
        g: Number(m[2]),
        b: Number(m[3]),
        a: m[4] === undefined ? 1 : Number(m[4]),
      };
    };

    const blend = (fg, bg) => {
      const a = fg.a + bg.a * (1 - fg.a);
      if (a === 0) return { r: 255, g: 255, b: 255, a: 1 };
      return {
        r: (fg.r * fg.a + bg.r * bg.a * (1 - fg.a)) / a,
        g: (fg.g * fg.a + bg.g * bg.a * (1 - fg.a)) / a,
        b: (fg.b * fg.a + bg.b * bg.a * (1 - fg.a)) / a,
        a,
      };
    };

    const relLum = (c) => {
      const ch = [c.r, c.g, c.b].map((v) => {
        const s = v / 255;
        return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
    };

    const contrastRatio = (c1, c2) => {
      const l1 = relLum(c1);
      const l2 = relLum(c2);
      return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    };

    const resolveEffectiveBg = (el) => {
      const layers = [];
      let cur = el;
      while (cur && cur.nodeType === 1) {
        const cs = getComputedStyle(cur);
        if (cs.backgroundImage && cs.backgroundImage !== "none") {
          return { skipScrim: true };
        }
        const bg = parseRgba(cs.backgroundColor);
        if (bg && bg.a > 0) {
          layers.push(bg);
          if (bg.a >= 0.99) break;
        }
        cur = cur.parentElement;
      }
      let out = { r: 255, g: 255, b: 255, a: 1 };
      for (let i = layers.length - 1; i >= 0; i -= 1) {
        out = blend(layers[i], out);
      }
      return { skipScrim: false, color: out };
    };

    const candidates = Array.from(
      document.querySelectorAll(
        "h1, h2, h3, h4, p, a, button, label, li, span, td, th",
      ),
    );
    const bad = [];

    for (const el of candidates) {
      const hasDirectText = Array.from(el.childNodes).some(
        (n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim().length > 0,
      );
      if (!hasDirectText) continue;

      const cs = getComputedStyle(el);
      if (
        cs.display === "none" ||
        cs.visibility === "hidden" ||
        parseFloat(cs.opacity) < 0.2
      ) {
        continue;
      }
      const rect = el.getBoundingClientRect();
      if (rect.width <= 2 || rect.height <= 2) continue;

      const bgInfo = resolveEffectiveBg(el);
      if (bgInfo.skipScrim) continue;

      const fgRaw = parseRgba(cs.color);
      if (!fgRaw) continue;
      const fg = fgRaw.a < 1 ? blend(fgRaw, bgInfo.color) : fgRaw;
      const ratio = contrastRatio(fg, bgInfo.color);

      const fontSize = parseFloat(cs.fontSize) || 16;
      const fontWeight = parseInt(cs.fontWeight, 10) || 400;
      const isLarge =
        fontSize >= 24 || (fontSize >= 18.66 && fontWeight >= 700);
      const threshold = isLarge ? 3.0 : 4.5;

      if (ratio < threshold) {
        bad.push({
          tag: el.tagName.toLowerCase(),
          text: el.textContent.trim().slice(0, 40),
          ratio: Number(ratio.toFixed(2)),
          threshold,
          fg: cs.color,
          bg: `rgb(${Math.round(bgInfo.color.r)}, ${Math.round(bgInfo.color.g)}, ${Math.round(bgInfo.color.b)})`,
        });
      }
    }
    return bad;
  });

  if (failures.length > 0) {
    const sample = failures
      .slice(0, 5)
      .map(
        (f) =>
          `${f.tag}("${f.text}") ratio=${f.ratio} < ${f.threshold} (${f.fg} on ${f.bg})`,
      )
      .join(" | ");
    throw new Error(`[${label}] WCAG contrast failure(s): ${sample}`);
  }
}

export async function checkNoOverflow(page, label, maxContentWidth = null) {
  const info = await page.evaluateFn((maxW) => {
    const innerWidth = window.innerWidth;
    const scrollWidth = document.documentElement.scrollWidth;
    const offenders = [];
    if (scrollWidth > innerWidth) {
      for (const el of Array.from(document.querySelectorAll("*"))) {
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.right > innerWidth + 1) {
          offenders.push({
            tag: el.tagName.toLowerCase(),
            right: Math.round(r.right),
            text: (el.textContent || "").trim().slice(0, 30),
          });
          if (offenders.length >= 5) break;
        }
      }
    }

    let maxWrapperWidth = null;
    if (maxW) {
      const contentEls = Array.from(
        document.querySelectorAll(
          "main h1, main h2, main p, main form, main article",
        ),
      );
      const widths = contentEls
        .map((el) => Math.round(el.getBoundingClientRect().width))
        .filter((w) => w > 0);
      if (widths.length > 0) {
        maxWrapperWidth = Math.max(...widths);
      }
    }

    return { innerWidth, scrollWidth, offenders, maxWrapperWidth };
  }, maxContentWidth);

  if (info.scrollWidth > info.innerWidth) {
    throw new Error(
      `[${label}] Horizontal overflow detected: scrollWidth=${info.scrollWidth} > innerWidth=${info.innerWidth}; offenders=${JSON.stringify(info.offenders)}`,
    );
  }
  if (maxContentWidth && info.maxWrapperWidth !== null) {
    assert(
      info.maxWrapperWidth <= maxContentWidth,
      `[${label}] Ultra-wide content container width ${info.maxWrapperWidth}px exceeds clamp ${maxContentWidth}px`,
    );
  }
  return info;
}

export async function checkTouchTargets(page, label, minPx = 44) {
  const violations = await page.evaluateFn((minTarget) => {
    const selectors = [
      "header button",
      "header a",
      "nav button",
      "nav a",
      "main button",
      "main [role='button']",
      "main input",
      "main select",
      "main textarea",
      "main a[href^='mailto:']",
      "main a[href^='tel:']",
      "main a[href^='https://wa.me']",
    ].join(", ");

    const bad = [];
    for (const el of Array.from(document.querySelectorAll(selectors))) {
      const cs = getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") continue;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) continue;
      if (el.closest("p")) continue;

      if (rect.height < minTarget - 0.5) {
        bad.push({
          tag: el.tagName.toLowerCase(),
          text: (el.getAttribute("aria-label") || el.textContent || "")
            .trim()
            .slice(0, 35),
          width: Math.round(rect.width),
          height: Math.round(rect.height),
        });
      }
    }
    return bad;
  }, minPx);

  if (violations.length > 0) {
    const sample = violations
      .slice(0, 5)
      .map((v) => `${v.tag}("${v.text}") ${v.width}x${v.height}px`)
      .join(" | ");
    throw new Error(
      `[${label}] Touch target(s) below ${minPx}px height: ${sample}`,
    );
  }
}

export async function checkFocusVisible(page, label, tabCount = 5) {
  await page.evaluate("document.activeElement && document.activeElement.blur()");

  let validFocusCount = 0;
  for (let i = 0; i < tabCount; i += 1) {
    await page.pressKey("Tab");
    const state = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) {
        return { tag: "BODY", focusVisible: false };
      }
      const cs = getComputedStyle(el);
      return {
        tag: el.tagName,
        text: (el.getAttribute("aria-label") || el.textContent || "")
          .trim()
          .slice(0, 30),
        focusVisible: el.matches(":focus-visible"),
        outlineStyle: cs.outlineStyle,
        outlineWidth: parseFloat(cs.outlineWidth) || 0,
        outlineColor: cs.outlineColor,
        boxShadow: cs.boxShadow,
      };
    });

    if (state.tag === "BODY") continue;
    assert(
      state.focusVisible,
      `[${label}] Tab step ${i + 1} focused <${state.tag}> ("${state.text}") without :focus-visible`,
    );
    const hasOutline =
      state.outlineStyle !== "none" && state.outlineWidth >= 2;
    const hasRingShadow = state.boxShadow && state.boxShadow !== "none";
    assert(
      hasOutline || hasRingShadow,
      `[${label}] Tab step ${i + 1} <${state.tag}> ("${state.text}") lacks visible >=2px outline or ring shadow (outline=${state.outlineStyle} ${state.outlineWidth}px)`,
    );
    assert(
      state.outlineColor !== "rgb(255, 182, 7)",
      `[${label}] Tab step ${i + 1} uses legacy gold focus ring instead of navy`,
    );
    validFocusCount += 1;
  }

  assert(
    validFocusCount > 0,
    `[${label}] Keyboard Tab navigation reached 0 focusable elements`,
  );
}

export async function checkReducedMotion(page, label) {
  const result = await page.evaluate(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const htmlScroll = getComputedStyle(document.documentElement).scrollBehavior;
    const els = Array.from(
      document.querySelectorAll("main section, main article, a, button"),
    ).slice(0, 40);
    const slowDurations = [];
    for (const el of els) {
      const cs = getComputedStyle(el);
      for (const raw of [cs.transitionDuration, cs.animationDuration]) {
        for (const part of (raw || "0s").split(",")) {
          const trimmed = part.trim();
          const sec = trimmed.endsWith("ms")
            ? parseFloat(trimmed) / 1000
            : parseFloat(trimmed) || 0;
          if (sec > 0.02) {
            slowDurations.push(`${el.tagName}:${trimmed}`);
          }
        }
      }
    }

    const invisibleSections = Array.from(
      document.querySelectorAll("main section, main h1, main h2"),
    )
      .filter((el) => parseFloat(getComputedStyle(el).opacity) < 0.99)
      .map((el) => el.tagName);

    return {
      mq,
      htmlScroll,
      slowDurations,
      invisibleSections,
    };
  });

  assert(
    result.mq === true,
    `[${label}] Emulated prefers-reduced-motion media query did not match`,
  );
  assertEqual(
    result.htmlScroll,
    "auto",
    `[${label}] Expected html scroll-behavior: auto under prefers-reduced-motion`,
  );
  assert(
    result.slowDurations.length === 0,
    `[${label}] Non-reduced motion durations found: ${result.slowDurations.slice(0, 4).join(", ")}`,
  );
  assert(
    result.invisibleSections.length === 0,
    `[${label}] Sections/headings stuck below opacity 1 under reduced motion: ${result.invisibleSections.join(", ")}`,
  );
}

export async function checkImagesHealthy(
  page,
  baseOrigin,
  label,
  { requireAtLeastOne = false } = {},
) {
  await page.scrollToBottomAndWaitImages(5000);

  const report = await page.evaluate(() => {
    const imgs = Array.from(document.querySelectorAll("img"));
    const visible = [];
    for (const img of imgs) {
      const r = img.getBoundingClientRect();
      const cs = getComputedStyle(img);
      if (cs.display === "none" || r.width === 0 || r.height === 0) continue;
      visible.push({
        src: img.getAttribute("src") || "",
        currentSrc: img.currentSrc || "",
        alt: img.getAttribute("alt"),
        complete: img.complete,
        naturalWidth: img.naturalWidth,
      });
    }
    const html = document.documentElement.outerHTML;
    return {
      totalImgs: imgs.length,
      visible,
      hasPicsum: /picsum\.photos/i.test(html),
      hasPravatar: /i\.pravatar\.cc/i.test(html),
    };
  });

  assert(
    !report.hasPicsum,
    `[${label}] Banned placeholder domain picsum.photos found in DOM`,
  );
  assert(
    !report.hasPravatar,
    `[${label}] Banned placeholder domain i.pravatar.cc found in DOM`,
  );

  if (requireAtLeastOne) {
    assert(
      report.visible.length > 0,
      `[${label}] Expected at least 1 visible <img>, found 0`,
    );
  }

  for (const img of report.visible) {
    assert(
      img.src.trim().length > 0,
      `[${label}] Empty <img src=""> detected`,
    );
    assert(
      img.complete && img.naturalWidth > 0,
      `[${label}] Broken image detected: src=${img.src} complete=${img.complete} naturalWidth=${img.naturalWidth}`,
    );
    const effective = img.currentSrc || img.src;
    assert(
      isAllowedMediaUrl(effective, baseOrigin),
      `[${label}] Image URL from disallowed domain: ${effective}`,
    );
  }
  return report;
}

export async function checkSemanticLandmarks(page, label) {
  const info = await page.evaluate(() => {
    const headers = document.querySelectorAll("header").length;
    const mains = document.querySelectorAll("main").length;
    const footers = document.querySelectorAll("footer").length;
    const h1s = document.querySelectorAll("h1").length;

    const missingAlt = [];
    for (const img of Array.from(document.querySelectorAll("img"))) {
      const r = img.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      const alt = img.getAttribute("alt");
      const hidden =
        img.getAttribute("aria-hidden") === "true" ||
        img.getAttribute("role") === "presentation";
      if (!hidden && (!alt || alt.trim().length === 0)) {
        missingAlt.push(img.getAttribute("src") || "(no src)");
      }
    }
    return { headers, mains, footers, h1s, missingAlt };
  });

  assertEqual(info.headers, 1, `[${label}] Expected exactly 1 <header>`);
  assertEqual(info.mains, 1, `[${label}] Expected exactly 1 <main>`);
  assertEqual(info.footers, 1, `[${label}] Expected exactly 1 <footer>`);
  assertEqual(info.h1s, 1, `[${label}] Expected exactly 1 <h1>`);
  assert(
    info.missingAlt.length === 0,
    `[${label}] Meaningful <img> missing non-empty alt: ${info.missingAlt.join(", ")}`,
  );
}

export async function discoverSlugs(ctx) {
  if (ctx.discoveredSlugs) {
    return ctx.discoveredSlugs;
  }

  const scanRoute = async (route, prefixRegex) => {
    if (ctx.page) {
      await ctx.page.goto(`${ctx.baseUrl}${route}`);
      const hrefs = await ctx.page.evaluate(() =>
        Array.from(document.querySelectorAll("a[href]")).map((a) =>
          a.getAttribute("href"),
        ),
      );
      return Array.from(
        new Set(
          hrefs.filter((h) => typeof h === "string" && prefixRegex.test(h)),
        ),
      );
    }
    const res = await ctx.fetch(route);
    const re = /href=["']([^"'#]+)["']/gi;
    const found = new Set();
    let m;
    while ((m = re.exec(res.html)) !== null) {
      if (prefixRegex.test(m[1])) found.add(m[1]);
    }
    return Array.from(found);
  };

  ctx.discoveredSlugs = {
    akademik: await scanRoute("/akademik", /^\/akademik\/[^/?#]+$/),
    nonAkademik: await scanRoute("/non-akademik", /^\/non-akademik\/[^/?#]+$/),
    berita: await scanRoute("/berita", /^\/berita\/[^/?#]+$/),
  };
  return ctx.discoveredSlugs;
}

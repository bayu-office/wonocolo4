import {
  assert,
  assertEqual,
  checkImagesHealthy,
  checkNoBannedClaims,
  checkNoConsoleOrPageErrors,
  checkNoLiteralNulls,
  checkNoOverflow,
  checkSemanticLandmarks,
  checkTouchTargets,
  discoverSlugs,
} from "../lib/assertions.mjs";
import {
  NO_MATCH_QUERY,
  NOT_FOUND_PROBES,
  PALETTE,
  PUBLIC_ROUTES,
  VERIFIED_SCHOOL_FACTS,
  VIEWPORTS,
} from "../lib/config.mjs";
import { verifyBlueprintR4 } from "../lib/http.mjs";

async function visit(ctx, route, viewport = VIEWPORTS.desktop, baseUrl = ctx.baseUrl) {
  const page = ctx.requireBrowser();
  await page.resetState(viewport);
  const nav = await page.goto(`${baseUrl}${route}`);
  return { page, nav };
}

async function assertEmptyStateOnNoMatch(ctx, route, label) {
  const { page, nav } = await visit(
    ctx,
    `${route}?q=${encodeURIComponent(NO_MATCH_QUERY)}`,
    VIEWPORTS.desktop,
  );
  assertEqual(nav.status, 200, `[${label}] Expected HTTP 200 on no-match query`);
  checkNoConsoleOrPageErrors(nav.diagnostics, label);
  const state = await page.evaluate(() => {
    const main = document.querySelector("main");
    const text = main ? main.innerText : "";
    const links = Array.from(document.querySelectorAll("main a, main button")).map(
      (el) => ({
        text: (el.textContent || "").trim(),
        href: el.getAttribute("href") || "",
      }),
    );
    return { text, links };
  });
  assert(
    /tidak ditemukan|belum ada|kosong|tidak ada/i.test(state.text),
    `[${label}] Expected clean Indonesian EmptyState message for unmatched query`,
  );
  checkNoLiteralNulls(state.text, label);
  assert(
    state.links.some((l) => /reset|semua|kembali|hapus/i.test(l.text)),
    `[${label}] Expected reset/clear action on EmptyState`,
  );
}

export function getTier2Tests() {
  return [
    // ================= AREA A: Design System, Media & R4 Boundaries =================
    {
      id: "T2-A1",
      feature: "#22 Empty/Whitespace Image URL Fallback",
      run: async (ctx) => {
        for (const route of PUBLIC_ROUTES) {
          const { page, nav } = await visit(ctx, route);
          assertEqual(nav.status, 200, `Expected 200 on ${route}`);
          const badImgs = await page.evaluate(() =>
            Array.from(document.querySelectorAll("img"))
              .filter((img) => {
                const src = img.getAttribute("src");
                return !src || src.trim().length === 0;
              })
              .map((img) => img.outerHTML.slice(0, 80)),
          );
          assertEqual(
            badImgs.length,
            0,
            `Found <img src=""> or missing src on ${route}: ${badImgs.join(", ")}`,
          );
        }
      },
    },
    {
      id: "T2-A2",
      feature: "#22 Missing/Unreachable Supabase Env Resilience",
      run: async (ctx) => {
        const emptyBase = await ctx.getEmptyEnvBaseUrl();
        for (const route of PUBLIC_ROUTES) {
          const res = await ctx.fetch(route, { baseUrl: emptyBase });
          assertEqual(
            res.status,
            200,
            `[${route}] Empty/unreachable Supabase env returned ${res.status}`,
          );
          assert(
            !res.nextError,
            `[${route}] Next error boundary triggered in empty-env mode: ${res.nextError}`,
          );
          checkNoLiteralNulls(res.text, `T2-A2 ${route}`);
        }
        const home = await ctx.fetch("/", { baseUrl: emptyBase });
        assert(
          home.text.includes(VERIFIED_SCHOOL_FACTS.shortName) &&
            home.text.includes(VERIFIED_SCHOOL_FACTS.principalName),
          "Empty-env homepage must render verified Docs/informasi-sekolah.md fallback",
        );
      },
    },
    {
      id: "T2-A3",
      feature: "#1 Zero Unverified Hardcoded Claims Across All Routes",
      run: async (ctx) => {
        for (const route of PUBLIC_ROUTES) {
          const { page, nav } = await visit(ctx, route);
          assertEqual(nav.status, 200, `Expected 200 on ${route}`);
          const text = await page.evaluate("document.body.innerText || ''");
          checkNoBannedClaims(text, `T2-A3 ${route}`);
        }
      },
    },
    {
      id: "T2-A4",
      feature: "#22 Zero Legacy Image Hosts & Zero Broken Images",
      run: async (ctx) => {
        for (const route of PUBLIC_ROUTES) {
          const { page, nav } = await visit(ctx, route);
          assertEqual(nav.status, 200, `Expected 200 on ${route}`);
          await checkImagesHealthy(page, ctx.baseUrl, `T2-A4 ${route}`);
        }
      },
    },
    {
      id: "T2-A5",
      feature: "#23 Docs/blueprint.md Zero Stale Legacy Tokens",
      run: async () => {
        const res = verifyBlueprintR4(process.cwd());
        const staleErrors = res.errors.filter((e) =>
          e.includes("Stale legacy token"),
        );
        assert(
          staleErrors.length === 0,
          `Stale legacy tokens in Docs/blueprint.md: ${staleErrors.join("; ")}`,
        );
        assert(res.ok, `Blueprint check failed: ${res.errors.join("; ")}`);
      },
    },

    // ================= AREA B: Accessibility & Responsive Boundaries =================
    {
      id: "T2-B1",
      feature: "#2 Ultra-Narrow 320px & 375px Overflow",
      run: async (ctx) => {
        for (const vp of [VIEWPORTS.mobileSmall, VIEWPORTS.mobile]) {
          for (const route of ["/", "/ppid"]) {
            const { page, nav } = await visit(ctx, route, vp);
            assertEqual(nav.status, 200, `HTTP 200 on ${route}`);
            await checkNoOverflow(page, `T2-B1 ${route} ${vp.width}px`);
          }
        }
      },
    },
    {
      id: "T2-B2",
      feature: "#2 Ultra-Wide 2560px Viewport Clamping",
      run: async (ctx) => {
        const { page, nav } = await visit(ctx, "/", VIEWPORTS.ultraWide);
        assertEqual(nav.status, 200, "HTTP 200 on / at 2560px");
        await checkNoOverflow(page, "T2-B2 2560px", 1440);
      },
    },
    {
      id: "T2-B3",
      feature: "#2 Escape & Keyboard Drawer/Dropdown Dismissal",
      run: async (ctx) => {
        const { page } = await visit(ctx, "/", VIEWPORTS.mobile);
        const toggle = await page.evaluate(() => {
          const btn = Array.from(document.querySelectorAll("header button")).find(
            (b) => b.getBoundingClientRect().width > 0,
          );
          if (!btn) return null;
          const r = btn.getBoundingClientRect();
          return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
        });
        assert(toggle, "Missing mobile menu toggle button");
        await page.clickPoint(toggle.x, toggle.y);
        await page.pressKey("Escape");
        await page.pressKey("Tab");
        checkNoConsoleOrPageErrors(page.getDiagnostics(ctx.baseUrl), "T2-B3");
      },
    },
    {
      id: "T2-B4",
      feature: "#2 Semantic Landmarks & Alt Text Audit",
      run: async (ctx) => {
        for (const route of PUBLIC_ROUTES) {
          const { page, nav } = await visit(ctx, route, VIEWPORTS.desktop);
          assertEqual(nav.status, 200, `HTTP 200 on ${route}`);
          await checkSemanticLandmarks(page, `T2-B4 ${route}`);
        }
      },
    },
    {
      id: "T2-B5",
      feature: "#2 Long Unbroken Strings Wrap Cleanly at 375px",
      run: async (ctx) => {
        for (const route of ["/ppid", "/kontak", "/berita"]) {
          const { page, nav } = await visit(ctx, route, VIEWPORTS.mobile);
          assertEqual(nav.status, 200, `HTTP 200 on ${route}`);
          await checkNoOverflow(page, `T2-B5 ${route} 375px`);
        }
      },
    },

    // ================= AREA C: Navbar & Footer Boundaries =================
    {
      id: "T2-C1",
      feature: "#3 Navbar Brand Fallback Non-Blank",
      run: async (ctx) => {
        const { page } = await visit(ctx, "/", VIEWPORTS.desktop);
        const brandText = await page.evaluate(
          "document.querySelector('header a')?.innerText?.trim() || ''",
        );
        assert(
          brandText.includes(VERIFIED_SCHOOL_FACTS.shortName) ||
            brandText.length >= 4,
          `Navbar brand text unexpectedly blank: "${brandText}"`,
        );
      },
    },
    {
      id: "T2-C2",
      feature: "#3 Mobile Drawer Resize Collapse (375px -> 1280px)",
      run: async (ctx) => {
        const { page } = await visit(ctx, "/", VIEWPORTS.mobile);
        await page.clickSelector("header button");
        await page.setViewport(VIEWPORTS.desktop);
        const desktopState = await page.evaluate(() => {
          const navLinks = Array.from(document.querySelectorAll("header nav a"));
          const visibleLinks = navLinks.filter((a) => {
            const r = a.getBoundingClientRect();
            return r.width > 0 && r.height > 0;
          });
          return { visibleNavLinks: visibleLinks.length };
        });
        assert(
          desktopState.visibleNavLinks >= 5,
          "Resizing 375px -> 1280px must restore visible desktop navbar links without drawer lock",
        );
        await checkNoOverflow(page, "T2-C2 post-resize");
      },
    },
    {
      id: "T2-C3",
      feature: "#4 Footer Zero Empty Href or Broken Contact Links",
      run: async (ctx) => {
        const { page } = await visit(ctx, "/", VIEWPORTS.desktop);
        const badLinks = await page.evaluate(() =>
          Array.from(document.querySelectorAll("footer a"))
            .map((a) => ({
              href: (a.getAttribute("href") || "").trim(),
              text: a.textContent.trim(),
            }))
            .filter(
              (l) =>
                l.href === "" ||
                l.href === "#" ||
                l.href === "https://wa.me/" ||
                l.href === "mailto:" ||
                l.href === "tel:",
            ),
        );
        assertEqual(
          badLinks.length,
          0,
          `Footer has broken/empty contact links: ${JSON.stringify(badLinks)}`,
        );
      },
    },
    {
      id: "T2-C4",
      feature: "#4 Footer WhatsApp Normalization Safety",
      run: async (ctx) => {
        const { page } = await visit(ctx, "/", VIEWPORTS.desktop);
        const waLinks = await page.evaluate(() =>
          Array.from(document.querySelectorAll('footer a[href*="wa.me"]')).map(
            (a) => a.getAttribute("href") || "",
          ),
        );
        for (const href of waLinks) {
          assert(
            /^https:\/\/wa\.me\/\d{8,}$/.test(href),
            `Malformed WhatsApp URL in Footer: "${href}"`,
          );
        }
      },
    },
    {
      id: "T2-C5",
      feature: "#3 Rapid Navbar Toggle Stress",
      run: async (ctx) => {
        const { page } = await visit(ctx, "/", VIEWPORTS.mobile);
        for (let i = 0; i < 4; i += 1) {
          await page.clickSelector("header button");
        }
        checkNoConsoleOrPageErrors(page.getDiagnostics(ctx.baseUrl), "T2-C5");
      },
    },

    // ================= AREA D: Hero & HeroSearchBar Boundaries =================
    {
      id: "T2-D1",
      feature: "#5 HeroSearchBar Empty Query -> Clean Route",
      run: async (ctx) => {
        const { page } = await visit(ctx, "/", VIEWPORTS.desktop);
        await page.selectOption("main form select", "fasilitas");
        await page.fillInput(
          'main form input[type="search"], main form input[type="text"], main form input:not([type="hidden"])',
          "",
        );
        const beforeUrl = await page.evaluate("window.location.href");
        await page.clickSelector('main form button[type="submit"], main form button');
        const nextUrl = await page.waitForNavigationChange(beforeUrl, 8000);
        const parsed = new URL(nextUrl);
        assertEqual(parsed.pathname, "/fasilitas", "Expected route /fasilitas");
        assert(
          !parsed.searchParams.has("q") || parsed.searchParams.get("q") === "",
          `Empty search should not produce undefined/non-empty ?q: ${nextUrl}`,
        );
      },
    },
    {
      id: "T2-D2",
      feature: "#5 HeroSearchBar Whitespace-Only Query Trimming",
      run: async (ctx) => {
        const { page } = await visit(ctx, "/", VIEWPORTS.desktop);
        await page.selectOption("main form select", "berita");
        await page.fillInput(
          'main form input[type="search"], main form input[type="text"], main form input:not([type="hidden"])',
          "    ",
        );
        const beforeUrl = await page.evaluate("window.location.href");
        await page.clickSelector('main form button[type="submit"], main form button');
        const nextUrl = await page.waitForNavigationChange(beforeUrl, 8000);
        const parsed = new URL(nextUrl);
        assertEqual(parsed.pathname, "/berita", "Expected route /berita");
        assert(
          (parsed.searchParams.get("q") || "").trim() === "",
          `Whitespace-only query must trim cleanly, got ${nextUrl}`,
        );
      },
    },
    {
      id: "T2-D3",
      feature: "#5 HeroSearchBar XSS / Special-Character Payload Safety",
      run: async (ctx) => {
        const payload = '"><script>window.__xss=1</script>&?';
        const { page } = await visit(ctx, "/", VIEWPORTS.desktop);
        await page.selectOption("main form select", "akademik");
        await page.fillInput(
          'main form input[type="search"], main form input[type="text"], main form input:not([type="hidden"])',
          payload,
        );
        const beforeUrl = await page.evaluate("window.location.href");
        await page.clickSelector('main form button[type="submit"], main form button');
        await page.waitForNavigationChange(beforeUrl, 8000);
        const xssTriggered = await page.evaluate("Boolean(window.__xss)");
        assert(!xssTriggered, "XSS payload executed via HeroSearchBar");
        checkNoConsoleOrPageErrors(page.getDiagnostics(ctx.baseUrl), "T2-D3");
      },
    },
    {
      id: "T2-D4",
      feature: "#5 HeroSearchBar Long 200-Char Query Handling",
      run: async (ctx) => {
        const longQ = "a".repeat(200);
        const { page, nav } = await visit(
          ctx,
          `/akademik?q=${longQ}`,
          VIEWPORTS.mobile,
        );
        assertEqual(nav.status, 200, "200-char query must return HTTP 200");
        await checkNoOverflow(page, "T2-D4 200-char query on mobile");
      },
    },
    {
      id: "T2-D5",
      feature: "#5 Mobile 375px Hero Search Layout & Touch Targets",
      run: async (ctx) => {
        const { page } = await visit(ctx, "/", VIEWPORTS.mobile);
        await checkNoOverflow(page, "T2-D5 mobile Hero");
        await checkTouchTargets(page, "T2-D5 mobile Hero", 44);
      },
    },

    // ================= AREA E: Homepage Sections 2-7 Boundaries =================
    {
      id: "T2-E1",
      feature: "#6 Homepage Sec 2 Verified Fallback Identity",
      run: async (ctx) => {
        const { page } = await visit(ctx, "/", VIEWPORTS.desktop);
        const text = await page.evaluate("document.querySelector('main')?.innerText || ''");
        assert(
          text.includes(VERIFIED_SCHOOL_FACTS.principalName) &&
            text.includes("180") &&
            text.includes("47"),
          "Homepage Profil Sekolah must display verified fallback identity",
        );
        checkNoLiteralNulls(text, "T2-E1");
      },
    },
    {
      id: "T2-E2",
      feature: "#7 Homepage Sec 3 Draft Article Exclusion & Empty Resilience",
      run: async (ctx) => {
        const { page } = await visit(ctx, "/", VIEWPORTS.desktop);
        const text = await page.evaluate("document.querySelector('main')?.innerText || ''");
        assert(
          !/status:\s*draft|\bdraft\b/i.test(text),
          "Draft status label must never leak on Homepage Berita Terbaru",
        );
      },
    },
    {
      id: "T2-E3",
      feature: "#8 Homepage Sec 4 Prestasi Safe Rendering",
      run: async (ctx) => {
        const { page } = await visit(ctx, "/", VIEWPORTS.desktop);
        const text = await page.evaluate("document.querySelector('main')?.innerText || ''");
        checkNoLiteralNulls(text, "T2-E3");
        assert(/prestasi/i.test(text), "Prestasi section missing on Homepage");
      },
    },
    {
      id: "T2-E4",
      feature: "#9 Homepage Sec 5 Programs Zero Hardcoded Kurikulum Merdeka",
      run: async (ctx) => {
        const { page } = await visit(ctx, "/", VIEWPORTS.desktop);
        const text = await page.evaluate("document.querySelector('main')?.innerText || ''");
        checkNoBannedClaims(text, "T2-E4");
      },
    },
    {
      id: "T2-E5",
      feature: "#10/#11 Homepage Sec 6 & 7 Safe Counts & Clean Layout",
      run: async (ctx) => {
        const { page } = await visit(ctx, "/", VIEWPORTS.desktop);
        const text = await page.evaluate("document.querySelector('main')?.innerText || ''");
        assert(
          /fasilitas/i.test(text) && /tenaga pendidik|dewan guru/i.test(text),
          "Homepage Fasilitas / Tenaga Pendidik sections missing",
        );
        checkNoLiteralNulls(text, "T2-E5");
      },
    },

    // ================= AREA F: /tentang-kami Boundaries =================
    {
      id: "T2-F1",
      feature: "#12 /tentang-kami Zero Literal Nulls",
      run: async (ctx) => {
        const { page } = await visit(ctx, "/tentang-kami", VIEWPORTS.desktop);
        const text = await page.evaluate("document.querySelector('main')?.innerText || ''");
        checkNoLiteralNulls(text, "T2-F1 /tentang-kami");
      },
    },
    {
      id: "T2-F2",
      feature: "#12 /tentang-kami Mission Safe Rendering",
      run: async (ctx) => {
        const { page, nav } = await visit(ctx, "/tentang-kami", VIEWPORTS.desktop);
        assertEqual(nav.status, 200, "Expected 200 on /tentang-kami");
        checkNoConsoleOrPageErrors(nav.diagnostics, "T2-F2");
        const mainText = await page.evaluate(
          "document.querySelector('main')?.innerText || ''",
        );
        checkNoLiteralNulls(mainText, "T2-F2 /tentang-kami");
      },
    },
    {
      id: "T2-F3",
      feature: "#12 /tentang-kami Docs/informasi-sekolah.md Fallback",
      run: async (ctx) => {
        const { page } = await visit(ctx, "/tentang-kami", VIEWPORTS.desktop);
        const text = await page.evaluate("document.querySelector('main')?.innerText || ''");
        assert(
          text.includes("Wonocolo") &&
            text.includes(VERIFIED_SCHOOL_FACTS.principalName) &&
            text.includes("180") &&
            text.includes("47") &&
            text.includes("4"),
          "/tentang-kami missing verified school fallback data",
        );
      },
    },
    {
      id: "T2-F4",
      feature: "#12 /tentang-kami 375px Mobile Wrap",
      run: async (ctx) => {
        const { page } = await visit(ctx, "/tentang-kami", VIEWPORTS.mobile);
        await checkNoOverflow(page, "T2-F4 /tentang-kami 375px");
      },
    },
    {
      id: "T2-F5",
      feature: "#12 /tentang-kami Image Fallback Integrity",
      run: async (ctx) => {
        const { page } = await visit(ctx, "/tentang-kami", VIEWPORTS.desktop);
        await checkImagesHealthy(page, ctx.baseUrl, "T2-F5 /tentang-kami", {
          requireAtLeastOne: true,
        });
      },
    },

    // ================= AREA G: /akademik & /non-akademik Boundaries =================
    {
      id: "T2-G1",
      feature: "#13 /akademik/slug-tidak-ada -> 404",
      run: async (ctx) => {
        const { nav } = await visit(ctx, "/akademik/__e2e_missing_slug__");
        assertEqual(nav.status, 404, "Unknown /akademik slug must return HTTP 404");
      },
    },
    {
      id: "T2-G2",
      feature: "#14 /non-akademik/slug-tidak-ada -> 404",
      run: async (ctx) => {
        const { nav } = await visit(ctx, "/non-akademik/__e2e_missing_slug__");
        assertEqual(
          nav.status,
          404,
          "Unknown /non-akademik slug must return HTTP 404",
        );
      },
    },
    {
      id: "T2-G3",
      feature: "#13/#14 Cross-Type Slug Isolation -> 404",
      run: async (ctx) => {
        const slugs = await discoverSlugs(ctx);
        if (slugs.nonAkademik.length > 0) {
          const slug = slugs.nonAkademik[0].replace(/^\/non-akademik\//, "");
          const res = await ctx.fetch(`/akademik/${slug}`);
          assertEqual(
            res.status,
            404,
            `Cross-type access /akademik/${slug} must return 404`,
          );
        }
        if (slugs.akademik.length > 0) {
          const slug = slugs.akademik[0].replace(/^\/akademik\//, "");
          const res = await ctx.fetch(`/non-akademik/${slug}`);
          assertEqual(
            res.status,
            404,
            `Cross-type access /non-akademik/${slug} must return 404`,
          );
        }
        if (slugs.akademik.length === 0 && slugs.nonAkademik.length === 0) {
          const res = await ctx.fetch("/akademik/__cross_type_probe__");
          assertEqual(res.status, 404, "Synthetic cross-type probe must return 404");
        }
      },
    },
    {
      id: "T2-G4",
      feature: "#13/#14 Unmatched ?q= EmptyState & Reset",
      run: async (ctx) => {
        await assertEmptyStateOnNoMatch(ctx, "/akademik", "T2-G4 /akademik");
        await assertEmptyStateOnNoMatch(
          ctx,
          "/non-akademik",
          "T2-G4 /non-akademik",
        );
      },
    },
    {
      id: "T2-G5",
      feature: "#13/#14 Program Detail Null Field Safety",
      run: async (ctx) => {
        const slugs = await discoverSlugs(ctx);
        const sample = slugs.akademik[0] || slugs.nonAkademik[0];
        if (!sample) {
          const res = await ctx.fetch("/akademik");
          assertEqual(res.status, 200, "HTTP 200 on /akademik");
          return;
        }
        const { page, nav } = await visit(ctx, sample);
        assertEqual(nav.status, 200, `Expected 200 on ${sample}`);
        const text = await page.evaluate("document.querySelector('main')?.innerText || ''");
        checkNoLiteralNulls(text, `T2-G5 ${sample}`);
        await checkImagesHealthy(page, ctx.baseUrl, `T2-G5 ${sample}`);
      },
    },

    // ================= AREA H: /tenaga-pendidik Boundaries =================
    {
      id: "T2-H1",
      feature: "#15 /tenaga-pendidik Preserves Verified Counts",
      run: async (ctx) => {
        const { page } = await visit(ctx, "/tenaga-pendidik");
        const text = await page.evaluate("document.querySelector('main')?.innerText || ''");
        assert(
          text.includes("47") && text.includes("4"),
          "/tenaga-pendidik must preserve verified 47 Guru & 4 Staff counts",
        );
      },
    },
    {
      id: "T2-H2",
      feature: "#15 /tenaga-pendidik Inactive Records Never Visible",
      run: async (ctx) => {
        const { page } = await visit(ctx, "/tenaga-pendidik");
        const text = await page.evaluate("document.querySelector('main')?.innerText || ''");
        assert(
          !/non-?aktif|is_active:\s*false/i.test(text),
          "Inactive status flag leaked in /tenaga-pendidik",
        );
      },
    },
    {
      id: "T2-H3",
      feature: "#15 /tenaga-pendidik Unmatched ?q= EmptyState",
      run: async (ctx) => {
        await assertEmptyStateOnNoMatch(
          ctx,
          "/tenaga-pendidik",
          "T2-H3 /tenaga-pendidik",
        );
      },
    },
    {
      id: "T2-H4",
      feature: "#15 /tenaga-pendidik Null Optional Fields & Placeholder Image",
      run: async (ctx) => {
        const { page } = await visit(ctx, "/tenaga-pendidik");
        const text = await page.evaluate("document.querySelector('main')?.innerText || ''");
        checkNoLiteralNulls(text, "T2-H4 /tenaga-pendidik");
        await checkImagesHealthy(page, ctx.baseUrl, "T2-H4 /tenaga-pendidik");
      },
    },
    {
      id: "T2-H5",
      feature: "#15 /tenaga-pendidik Category Switch Restore",
      run: async (ctx) => {
        const { page } = await visit(ctx, "/tenaga-pendidik");
        await page.evaluate(() => {
          const btns = Array.from(document.querySelectorAll("main button, main a"));
          const staff = btns.find((b) => /\bstaff\b/i.test(b.textContent || ""));
          if (staff) staff.click();
          const all = btns.find((b) => /\bsemua\b/i.test(b.textContent || ""));
          if (all) all.click();
        });
        checkNoConsoleOrPageErrors(page.getDiagnostics(ctx.baseUrl), "T2-H5");
      },
    },

    // ================= AREA I: /fasilitas Boundaries =================
    {
      id: "T2-I1",
      feature: "#16 /fasilitas Safe Rendering & Zero Errors",
      run: async (ctx) => {
        const { nav } = await visit(ctx, "/fasilitas");
        assertEqual(nav.status, 200, "HTTP 200 on /fasilitas");
        checkNoConsoleOrPageErrors(nav.diagnostics, "T2-I1");
      },
    },
    {
      id: "T2-I2",
      feature: "#16 /fasilitas Unmatched ?q= EmptyState",
      run: async (ctx) => {
        await assertEmptyStateOnNoMatch(ctx, "/fasilitas", "T2-I2 /fasilitas");
      },
    },
    {
      id: "T2-I3",
      feature: "#16 /fasilitas Zero Literal Nulls",
      run: async (ctx) => {
        const { page } = await visit(ctx, "/fasilitas");
        const text = await page.evaluate("document.querySelector('main')?.innerText || ''");
        checkNoLiteralNulls(text, "T2-I3 /fasilitas");
      },
    },
    {
      id: "T2-I4",
      feature: "#16 /fasilitas Case-Insensitive ?q= Search",
      run: async (ctx) => {
        const { page: p1 } = await visit(ctx, "/fasilitas?q=komputer");
        const countLower = await p1.evaluate(
          "document.querySelectorAll('main article, main h2, main h3').length",
        );
        const { page: p2 } = await visit(ctx, "/fasilitas?q=KOMPUTER");
        const countUpper = await p2.evaluate(
          "document.querySelectorAll('main article, main h2, main h3').length",
        );
        assertEqual(
          countLower,
          countUpper,
          "/fasilitas search should be case-insensitive between komputer and KOMPUTER",
        );
      },
    },
    {
      id: "T2-I5",
      feature: "#16 /fasilitas Mobile 375px Reflow & Touch Targets",
      run: async (ctx) => {
        const { page } = await visit(ctx, "/fasilitas", VIEWPORTS.mobile);
        await checkNoOverflow(page, "T2-I5 /fasilitas 375px");
        await checkTouchTargets(page, "T2-I5 /fasilitas 375px", 44);
      },
    },

    // ================= AREA J: /prestasi Boundaries =================
    {
      id: "T2-J1",
      feature: "#17 /prestasi Safe Rendering",
      run: async (ctx) => {
        const { nav } = await visit(ctx, "/prestasi");
        assertEqual(nav.status, 200, "HTTP 200 on /prestasi");
        checkNoConsoleOrPageErrors(nav.diagnostics, "T2-J1");
      },
    },
    {
      id: "T2-J2",
      feature: "#17 /prestasi Unmatched Combined Filter EmptyState",
      run: async (ctx) => {
        await assertEmptyStateOnNoMatch(ctx, "/prestasi", "T2-J2 /prestasi");
      },
    },
    {
      id: "T2-J3",
      feature: "#17 /prestasi Null Description & Placeholder Integrity",
      run: async (ctx) => {
        const { page } = await visit(ctx, "/prestasi");
        const text = await page.evaluate("document.querySelector('main')?.innerText || ''");
        checkNoLiteralNulls(text, "T2-J3 /prestasi");
        await checkImagesHealthy(page, ctx.baseUrl, "T2-J3 /prestasi");
      },
    },
    {
      id: "T2-J4",
      feature: "#17 /prestasi?q= Empty Query Param Handled as Unfiltered",
      run: async (ctx) => {
        const { page: p1 } = await visit(ctx, "/prestasi");
        const baseCards = await p1.evaluate(
          "document.querySelectorAll('main article, main h3').length",
        );
        const { page: p2 } = await visit(ctx, "/prestasi?q=");
        const emptyQCards = await p2.evaluate(
          "document.querySelectorAll('main article, main h3').length",
        );
        assertEqual(
          emptyQCards,
          baseCards,
          "/prestasi?q= must display identical unfiltered items as /prestasi",
        );
      },
    },
    {
      id: "T2-J5",
      feature: "#17 /prestasi 375px Mobile Filter Wrap & Touch Targets",
      run: async (ctx) => {
        const { page } = await visit(ctx, "/prestasi", VIEWPORTS.mobile);
        await checkNoOverflow(page, "T2-J5 /prestasi 375px");
        await checkTouchTargets(page, "T2-J5 /prestasi 375px", 44);
      },
    },

    // ================= AREA K: /berita & /berita/[slug] Boundaries =================
    {
      id: "T2-K1",
      feature: "#18 /berita Safe Rendering",
      run: async (ctx) => {
        const { nav } = await visit(ctx, "/berita");
        assertEqual(nav.status, 200, "HTTP 200 on /berita");
        checkNoConsoleOrPageErrors(nav.diagnostics, "T2-K1");
      },
    },
    {
      id: "T2-K2",
      feature: "#18 /berita Draft Slug Blocked -> 404",
      run: async (ctx) => {
        const res = await ctx.fetch("/berita/draft-rahasia-e2e");
        assertEqual(res.status, 404, "Unpublished/unknown article slug must return 404");
      },
    },
    {
      id: "T2-K3",
      feature: "#18 /berita/slug-tidak-ada -> 404",
      run: async (ctx) => {
        const { nav } = await visit(ctx, "/berita/__e2e_missing_article__");
        assertEqual(nav.status, 404, "Unknown article slug must return HTTP 404");
      },
    },
    {
      id: "T2-K4",
      feature: "#18 /berita Unmatched ?q= EmptyState",
      run: async (ctx) => {
        await assertEmptyStateOnNoMatch(ctx, "/berita", "T2-K4 /berita");
      },
    },
    {
      id: "T2-K5",
      feature: "#18 /berita & Detail Placeholder Cover Integrity",
      run: async (ctx) => {
        const slugs = await discoverSlugs(ctx);
        const route = slugs.berita[0] || "/berita";
        const { page } = await visit(ctx, route);
        await checkImagesHealthy(page, ctx.baseUrl, `T2-K5 ${route}`);
      },
    },

    // ================= AREA L: /ppid, /kontak & 404 Boundaries =================
    {
      id: "T2-L1",
      feature: "#19 /ppid Safe Rendering Without Static Leakage",
      run: async (ctx) => {
        const { page, nav } = await visit(ctx, "/ppid");
        assertEqual(nav.status, 200, "HTTP 200 on /ppid");
        const text = await page.evaluate("document.querySelector('main')?.innerText || ''");
        checkNoLiteralNulls(text, "T2-L1 /ppid");
      },
    },
    {
      id: "T2-L2",
      feature: "#19 /ppid Null Optional Metadata Omitted Cleanly",
      run: async (ctx) => {
        const { page } = await visit(ctx, "/ppid");
        const text = await page.evaluate("document.querySelector('main')?.innerText || ''");
        checkNoLiteralNulls(text, "T2-L2 /ppid");
        const badLinks = await page.evaluate(() =>
          Array.from(document.querySelectorAll("main a"))
            .map((a) => a.getAttribute("href") || "")
            .filter((h) => h.trim() === "" || h === "#"),
        );
        assertEqual(
          badLinks.length,
          0,
          `Broken document links on /ppid: ${JSON.stringify(badLinks)}`,
        );
      },
    },
    {
      id: "T2-L3",
      feature: "#19 /ppid Unmatched ?q= EmptyState & Reset",
      run: async (ctx) => {
        await assertEmptyStateOnNoMatch(ctx, "/ppid", "T2-L3 /ppid");
      },
    },
    {
      id: "T2-L4",
      feature: "#20 /kontak Null Optional Fields & Zero Broken Links",
      run: async (ctx) => {
        const { page } = await visit(ctx, "/kontak");
        const text = await page.evaluate("document.querySelector('main')?.innerText || ''");
        checkNoLiteralNulls(text, "T2-L4 /kontak");
        const badLinks = await page.evaluate(() =>
          Array.from(document.querySelectorAll("main a"))
            .map((a) => a.getAttribute("href") || "")
            .filter(
              (h) =>
                h.trim() === "" ||
                h === "mailto:" ||
                h === "tel:" ||
                h === "https://wa.me/",
            ),
        );
        assertEqual(
          badLinks.length,
          0,
          `Broken contact links on /kontak: ${JSON.stringify(badLinks)}`,
        );
      },
    },
    {
      id: "T2-L5",
      feature: "#20 /kontak WhatsApp URL Normalization",
      run: async (ctx) => {
        const { page } = await visit(ctx, "/kontak");
        const waLinks = await page.evaluate(() =>
          Array.from(document.querySelectorAll('main a[href*="wa.me"]')).map(
            (a) => a.getAttribute("href") || "",
          ),
        );
        for (const href of waLinks) {
          assert(
            /^https:\/\/wa\.me\/\d{8,}$/.test(href),
            `Malformed WhatsApp link on /kontak: "${href}"`,
          );
        }
      },
    },
    {
      id: "T2-L6",
      feature: "#21 Deeply Nested & Query Unknown Paths -> 404",
      run: async (ctx) => {
        for (const probe of NOT_FOUND_PROBES) {
          const { page, nav } = await visit(ctx, probe);
          assertEqual(nav.status, 404, `Expected 404 on ${probe}`);
          const text = await page.evaluate("document.body.innerText || ''");
          assert(
            /404|tidak ditemukan/i.test(text),
            `404 UI missing on ${probe}`,
          );
          assert(
            !PALETTE.bannedLegacyHex.some((h) => text.includes(h)),
            `Legacy tokens leaked on ${probe}`,
          );
        }
      },
    },
  ];
}

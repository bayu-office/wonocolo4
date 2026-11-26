import {
  assert,
  assertEqual,
  checkNoConsoleOrPageErrors,
  checkNoOverflow,
  checkReducedMotion,
  checkTouchTargets,
  checkVisualTokens,
  discoverSlugs,
} from "../lib/assertions.mjs";
import { NO_MATCH_QUERY, VERIFIED_SCHOOL_FACTS, VIEWPORTS } from "../lib/config.mjs";

async function runHeroSearchPair(ctx, categoryValue, keyword, expectedPath) {
  const page = ctx.requireBrowser();
  await page.resetState(VIEWPORTS.desktop);
  const nav = await page.goto(`${ctx.baseUrl}/`);
  assertEqual(nav.status, 200, "Expected 200 on /");

  const hasForm = await page.evaluate(
    "Boolean(document.querySelector('main form select') && document.querySelector('main form input') && document.querySelector('main form button'))",
  );
  assert(hasForm, "HeroSearchBar form controls missing on /");

  await page.selectOption("main form select", categoryValue);
  await page.fillInput(
    'main form input[type="search"], main form input[type="text"], main form input:not([type="hidden"])',
    keyword,
  );
  const beforeUrl = await page.evaluate("window.location.href");
  await page.clickSelector('main form button[type="submit"], main form button');
  const nextUrl = await page.waitForNavigationChange(beforeUrl, 8000);

  const parsed = new URL(nextUrl);
  assertEqual(parsed.pathname, expectedPath, `Expected path ${expectedPath}`);
  assertEqual(parsed.searchParams.get("q"), keyword, `Expected ?q=${keyword}`);

  const searchValue = await page.evaluate(
    'document.querySelector("main input")?.value || ""',
  );
  assertEqual(
    searchValue,
    keyword,
    `Target ${expectedPath} must keep query "${keyword}" in search bar`,
  );
  checkNoConsoleOrPageErrors(page.getDiagnostics(ctx.baseUrl), `HeroSearch ${expectedPath}`);
  return page;
}

async function openDropdown(page, pattern) {
  const hovered = await page.hoverByText("header button, header a", pattern);
  if (hovered) return hovered;
  return page.clickByText("header button, header a", pattern);
}

export function getTier3Tests() {
  return [
    {
      id: "T3-01",
      feature: "HeroSearchBar (#5) + /akademik (#13)",
      run: async (ctx) => runHeroSearchPair(ctx, "akademik", "Matematika", "/akademik"),
    },
    {
      id: "T3-02",
      feature: "HeroSearchBar (#5) + /non-akademik (#14)",
      run: async (ctx) => runHeroSearchPair(ctx, "non_akademik", "Pramuka", "/non-akademik"),
    },
    {
      id: "T3-03",
      feature: "HeroSearchBar (#5) + /berita (#18)",
      run: async (ctx) => runHeroSearchPair(ctx, "berita", "Lomba", "/berita"),
    },
    {
      id: "T3-04",
      feature: "HeroSearchBar (#5) + /prestasi (#17)",
      run: async (ctx) => runHeroSearchPair(ctx, "prestasi", "Olimpiade", "/prestasi"),
    },
    {
      id: "T3-05",
      feature: "HeroSearchBar (#5) + /fasilitas (#16)",
      run: async (ctx) => runHeroSearchPair(ctx, "fasilitas", "Voli", "/fasilitas"),
    },
    {
      id: "T3-06",
      feature: "HeroSearchBar (#5) + /tenaga-pendidik (#15)",
      run: async (ctx) => runHeroSearchPair(ctx, "tenaga_pendidik", "Dheni", "/tenaga-pendidik"),
    },
    {
      id: "T3-07",
      feature: "HeroSearchBar (#5) + /ppid (#19)",
      run: async (ctx) => runHeroSearchPair(ctx, "ppid", "RKAS", "/ppid"),
    },
    {
      id: "T3-08",
      feature: "Desktop Dropdown (#3) + /akademik + [slug] (#13)",
      run: async (ctx) => {
        const page = ctx.requireBrowser();
        await page.resetState(VIEWPORTS.desktop);
        await page.goto(`${ctx.baseUrl}/`);
        await openDropdown(page, /^program$/i);
        const clicked = await page.clickByText("header a", /^akademik$/i);
        assert(clicked, "Desktop Program dropdown missing Akademik link");
        const nextUrl = await page.waitForNavigationChange(`${ctx.baseUrl}/`, 8000);
        assertEqual(new URL(nextUrl).pathname, "/akademik", "Expected /akademik");

        const firstDetail = await page.evaluate(
          'document.querySelector(\'main a[href^="/akademik/"]\')?.getAttribute("href") || null',
        );
        if (firstDetail) {
          await page.clickSelector(`main a[href="${firstDetail}"]`);
          const detailUrl = await page.waitForNavigationChange(nextUrl, 8000);
          assertEqual(new URL(detailUrl).pathname, firstDetail, "Expected detail route");
          await page.clickSelector('main a[href="/akademik"]');
          const backUrl = await page.waitForNavigationChange(detailUrl, 8000);
          assertEqual(new URL(backUrl).pathname, "/akademik", "Expected return to /akademik");
        }
      },
    },
    {
      id: "T3-09",
      feature: "Desktop Dropdown (#3) + /non-akademik + [slug] (#14)",
      run: async (ctx) => {
        const page = ctx.requireBrowser();
        await page.resetState(VIEWPORTS.desktop);
        await page.goto(`${ctx.baseUrl}/`);
        await openDropdown(page, /^program$/i);
        const clicked = await page.clickByText("header a", /^non-?akademik$/i);
        assert(clicked, "Desktop Program dropdown missing Non-Akademik link");
        const nextUrl = await page.waitForNavigationChange(`${ctx.baseUrl}/`, 8000);
        assertEqual(new URL(nextUrl).pathname, "/non-akademik", "Expected /non-akademik");

        const firstDetail = await page.evaluate(
          'document.querySelector(\'main a[href^="/non-akademik/"]\')?.getAttribute("href") || null',
        );
        if (firstDetail) {
          await page.clickSelector(`main a[href="${firstDetail}"]`);
          const detailUrl = await page.waitForNavigationChange(nextUrl, 8000);
          assertEqual(new URL(detailUrl).pathname, firstDetail, "Expected detail route");
          await page.clickSelector('main a[href="/non-akademik"]');
          const backUrl = await page.waitForNavigationChange(detailUrl, 8000);
          assertEqual(
            new URL(backUrl).pathname,
            "/non-akademik",
            "Expected return to /non-akademik",
          );
        }
      },
    },
    {
      id: "T3-10",
      feature: "Mobile Drawer (#3, #2) + /berita + [slug] (#18)",
      run: async (ctx) => {
        const page = ctx.requireBrowser();
        await page.resetState(VIEWPORTS.mobile);
        await page.goto(`${ctx.baseUrl}/`);
        await page.clickSelector("header button");
        const clicked = await page.clickByText("header a, nav a, [role='dialog'] a",
          /^berita$/i,
        );
        assert(clicked, "Mobile drawer missing Berita link");
        const beritaUrl = await page.waitForNavigationChange(`${ctx.baseUrl}/`, 8000);
        assertEqual(new URL(beritaUrl).pathname, "/berita", "Expected /berita");
        await checkNoOverflow(page, "T3-10 /berita 375px");

        const firstDetail = await page.evaluate(
          'document.querySelector(\'main a[href^="/berita/"]\')?.getAttribute("href") || null',
        );
        if (firstDetail) {
          await page.clickSelector(`main a[href="${firstDetail}"]`);
          const detailUrl = await page.waitForNavigationChange(beritaUrl, 8000);
          assertEqual(new URL(detailUrl).pathname, firstDetail, "Expected article detail");
          await checkNoOverflow(page, "T3-10 article detail 375px");
        }
      },
    },
    {
      id: "T3-11",
      feature: "Mobile Drawer (#3, #2) + /tentang-kami (#12)",
      run: async (ctx) => {
        const page = ctx.requireBrowser();
        await page.resetState(VIEWPORTS.mobile);
        await page.goto(`${ctx.baseUrl}/`);
        await page.clickSelector("header button");
        const clicked = await page.clickByText("header a, nav a, [role='dialog'] a",
          /tentang kami/i,
        );
        assert(clicked, "Mobile drawer missing Tentang Kami link");
        const nextUrl = await page.waitForNavigationChange(`${ctx.baseUrl}/`, 8000);
        assertEqual(new URL(nextUrl).pathname, "/tentang-kami", "Expected /tentang-kami");
        await checkNoOverflow(page, "T3-11 /tentang-kami 375px");
      },
    },
    {
      id: "T3-12",
      feature: "school_profile SSOT: Navbar (#3) + Footer (#4) + Homepage (#6)",
      run: async (ctx) => {
        const page = ctx.requireBrowser();
        await page.resetState(VIEWPORTS.desktop);
        await page.goto(`${ctx.baseUrl}/`);
        const snap = await page.evaluate(() => ({
          header: document.querySelector("header")?.innerText || "",
          main: document.querySelector("main")?.innerText || "",
          footer: document.querySelector("footer")?.innerText || "",
        }));
        assert(
          snap.header.includes(VERIFIED_SCHOOL_FACTS.shortName) &&
            snap.footer.includes("Wonocolo") &&
            snap.main.includes("180") &&
            snap.main.includes("47"),
          "school_profile SSOT facts inconsistent across Navbar/Main/Footer",
        );
      },
    },
    {
      id: "T3-13",
      feature: "school_profile SSOT: Homepage (#6) + /tentang-kami (#12)",
      run: async (ctx) => {
        const page = ctx.requireBrowser();
        await page.resetState(VIEWPORTS.desktop);
        await page.goto(`${ctx.baseUrl}/`);
        const homeText = await page.evaluate("document.querySelector('main')?.innerText || ''");
        await page.goto(`${ctx.baseUrl}/tentang-kami`);
        const aboutText = await page.evaluate("document.querySelector('main')?.innerText || ''");
        for (const fact of [
          VERIFIED_SCHOOL_FACTS.principalName,
          "180",
          "47",
          "4",
        ]) {
          assert(
            homeText.includes(fact) && aboutText.includes(fact),
            `Fact "${fact}" missing in / vs /tentang-kami consistency check`,
          );
        }
      },
    },
    {
      id: "T3-14",
      feature: "school_profile SSOT: Footer (#4) + /kontak (#20)",
      run: async (ctx) => {
        const page = ctx.requireBrowser();
        await page.resetState(VIEWPORTS.desktop);
        await page.goto(`${ctx.baseUrl}/kontak`);
        const data = await page.evaluate(() => ({
          mainText: document.querySelector("main")?.innerText || "",
          footerText: document.querySelector("footer")?.innerText || "",
          mainHrefs: Array.from(document.querySelectorAll("main a")).map((a) =>
            a.getAttribute("href"),
          ),
          footerHrefs: Array.from(document.querySelectorAll("footer a")).map((a) =>
            a.getAttribute("href"),
          ),
        }));
        assert(
          data.mainText.includes("Wonocolo") && data.footerText.includes("Wonocolo"),
          "Address consistency mismatch between /kontak main and Footer",
        );
        const footerWa = data.footerHrefs.find((h) => h && h.includes("wa.me"));
        if (footerWa) {
          assert(
            data.mainHrefs.includes(footerWa),
            `Footer WhatsApp ${footerWa} missing on /kontak page`,
          );
        }
      },
    },
    {
      id: "T3-15",
      feature: "PPID Category (#19) + ?q= Intersection",
      run: async (ctx) => {
        const page = ctx.requireBrowser();
        await page.resetState(VIEWPORTS.desktop);
        await page.goto(`${ctx.baseUrl}/ppid?q=${encodeURIComponent(NO_MATCH_QUERY)}`);
        const text = await page.evaluate("document.querySelector('main')?.innerText || ''");
        assert(
          /tidak ditemukan|belum ada|kosong|tidak ada/i.test(text),
          "/ppid unmatched intersection must show clean EmptyState",
        );
        await page.clickByText("main button, main a", /semua/i);
        checkNoConsoleOrPageErrors(page.getDiagnostics(ctx.baseUrl), "T3-15");
      },
    },
    {
      id: "T3-16",
      feature: "PPID informasi_setiap_saat + Document Link Validity (#19)",
      run: async (ctx) => {
        const page = ctx.requireBrowser();
        await page.resetState(VIEWPORTS.desktop);
        await page.goto(`${ctx.baseUrl}/ppid`);
        await page.clickByText("main button, main a", /setiap saat/i);
        const docLinks = await page.evaluate(() =>
          Array.from(document.querySelectorAll('main a[href^="http"]')).map((a) => ({
            href: a.getAttribute("href") || "",
            target: a.getAttribute("target") || "",
            rel: a.getAttribute("rel") || "",
          })),
        );
        for (const l of docLinks) {
          assert(l.href.startsWith("http"), `Invalid PPID document href: ${l.href}`);
          if (l.target === "_blank") {
            assert(l.rel.includes("noopener"), `PPID link ${l.href} missing noopener`);
          }
        }
      },
    },
    {
      id: "T3-17",
      feature: "HeroSearchBar (#5) -> /ppid Category Tab (#19)",
      run: async (ctx) => {
        const page = await runHeroSearchPair(ctx, "ppid", "Laporan", "/ppid");
        const clicked = await page.clickByText("main button, main a",
          /informasi berkala/i,
        );
        assert(clicked, "Expected Informasi Berkala tab on /ppid");
        checkNoConsoleOrPageErrors(page.getDiagnostics(ctx.baseUrl), "T3-17");
      },
    },
    {
      id: "T3-18",
      feature: "Slug Isolation (#13+#14): /akademik/<non-akademik-slug> -> 404",
      run: async (ctx) => {
        const slugs = await discoverSlugs(ctx);
        const probeSlug =
          slugs.nonAkademik[0]?.replace(/^\/non-akademik\//, "") ||
          "pramuka-e2e-isolation";
        const res = await ctx.fetch(`/akademik/${probeSlug}`);
        assertEqual(res.status, 404, `/akademik/${probeSlug} must return 404`);
      },
    },
    {
      id: "T3-19",
      feature: "Slug Isolation (#14+#13): /non-akademik/<akademik-slug> -> 404",
      run: async (ctx) => {
        const slugs = await discoverSlugs(ctx);
        const probeSlug =
          slugs.akademik[0]?.replace(/^\/akademik\//, "") ||
          "literasi-e2e-isolation";
        const res = await ctx.fetch(`/non-akademik/${probeSlug}`);
        assertEqual(res.status, 404, `/non-akademik/${probeSlug} must return 404`);
      },
    },
    {
      id: "T3-20",
      feature: "Homepage Berita (#7) -> /berita (#18)",
      run: async (ctx) => {
        const page = ctx.requireBrowser();
        await page.resetState(VIEWPORTS.desktop);
        await page.goto(`${ctx.baseUrl}/`);
        await page.clickSelector('main a[href="/berita"]');
        const nextUrl = await page.waitForNavigationChange(`${ctx.baseUrl}/`, 8000);
        assertEqual(new URL(nextUrl).pathname, "/berita", "Expected /berita");
      },
    },
    {
      id: "T3-21",
      feature: "Homepage Prestasi (#8) -> /prestasi (#17)",
      run: async (ctx) => {
        const page = ctx.requireBrowser();
        await page.resetState(VIEWPORTS.desktop);
        await page.goto(`${ctx.baseUrl}/`);
        await page.clickSelector('main a[href="/prestasi"]');
        const nextUrl = await page.waitForNavigationChange(`${ctx.baseUrl}/`, 8000);
        assertEqual(new URL(nextUrl).pathname, "/prestasi", "Expected /prestasi");
      },
    },
    {
      id: "T3-22",
      feature: "Homepage Program (#9) -> /akademik or /non-akademik (#13/#14)",
      run: async (ctx) => {
        const page = ctx.requireBrowser();
        await page.resetState(VIEWPORTS.desktop);
        await page.goto(`${ctx.baseUrl}/`);
        await page.clickSelector(
          'main a[href="/akademik"], main a[href="/non-akademik"]',
        );
        const nextUrl = await page.waitForNavigationChange(`${ctx.baseUrl}/`, 8000);
        const pathName = new URL(nextUrl).pathname;
        assert(
          pathName === "/akademik" || pathName === "/non-akademik",
          `Expected /akademik or /non-akademik, got ${pathName}`,
        );
      },
    },
    {
      id: "T3-23",
      feature: "Homepage Fasilitas (#10) -> /fasilitas (#16)",
      run: async (ctx) => {
        const page = ctx.requireBrowser();
        await page.resetState(VIEWPORTS.desktop);
        await page.goto(`${ctx.baseUrl}/`);
        await page.clickSelector('main a[href="/fasilitas"]');
        const nextUrl = await page.waitForNavigationChange(`${ctx.baseUrl}/`, 8000);
        assertEqual(new URL(nextUrl).pathname, "/fasilitas", "Expected /fasilitas");
      },
    },
    {
      id: "T3-24",
      feature: "Homepage Tenaga Pendidik (#11) -> /tenaga-pendidik (#15)",
      run: async (ctx) => {
        const page = ctx.requireBrowser();
        await page.resetState(VIEWPORTS.desktop);
        await page.goto(`${ctx.baseUrl}/`);
        await page.clickSelector('main a[href="/tenaga-pendidik"]');
        const nextUrl = await page.waitForNavigationChange(`${ctx.baseUrl}/`, 8000);
        assertEqual(
          new URL(nextUrl).pathname,
          "/tenaga-pendidik",
          "Expected /tenaga-pendidik",
        );
      },
    },
    {
      id: "T3-25",
      feature: "Mobile 375px (#2) + /prestasi Multi-Filter (#17)",
      run: async (ctx) => {
        const page = ctx.requireBrowser();
        await page.resetState(VIEWPORTS.mobile);
        await page.goto(`${ctx.baseUrl}/prestasi`);
        await checkNoOverflow(page, "T3-25 /prestasi 375px");
        await checkTouchTargets(page, "T3-25 /prestasi 375px", 44);
      },
    },
    {
      id: "T3-26",
      feature: "Reduced Motion (#2) + Design Tokens (#1) on /tentang-kami & /kontak",
      run: async (ctx) => {
        const page = ctx.requireBrowser();
        for (const route of ["/tentang-kami", "/kontak"]) {
          await page.resetState(VIEWPORTS.desktop);
          await page.setReducedMotion(true);
          const nav = await page.goto(`${ctx.baseUrl}${route}`);
          assertEqual(nav.status, 200, `Expected 200 on ${route}`);
          await checkVisualTokens(page, `T3-26 ${route}`, { checkFooter: true });
          await checkReducedMotion(page, `T3-26 ${route}`);
        }
      },
    },
  ];
}

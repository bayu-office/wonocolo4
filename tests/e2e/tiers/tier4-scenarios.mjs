import {
  assert,
  assertEqual,
  checkImagesHealthy,
  checkNoBannedClaims,
  checkNoConsoleOrPageErrors,
  checkNoLiteralNulls,
  checkNoOverflow,
  checkTouchTargets,
  checkVisualTokens,
  checkWcagContrast,
  discoverSlugs,
} from "../lib/assertions.mjs";
import {
  NO_MATCH_QUERY,
  PUBLIC_ROUTES,
  VERIFIED_SCHOOL_FACTS,
  VIEWPORTS,
} from "../lib/config.mjs";

async function openDropdown(page, pattern) {
  const hovered = await page.hoverByText("header button, header a", pattern);
  if (hovered) return hovered;
  return page.clickByText("header button, header a", pattern);
}

export function getTier4Tests() {
  return [
    {
      id: "T4-01",
      feature:
        "Prospective Parent Journey: / -> /tentang-kami -> /fasilitas -> /tenaga-pendidik",
      run: async (ctx) => {
        const page = ctx.requireBrowser();
        await page.resetState(VIEWPORTS.desktop);

        // 1. Homepage
        const homeNav = await page.goto(`${ctx.baseUrl}/`);
        assertEqual(homeNav.status, 200, "T4-01 step 1 / HTTP 200");
        checkNoConsoleOrPageErrors(homeNav.diagnostics, "T4-01 /");
        await checkVisualTokens(page, "T4-01 /", { checkFooter: true });
        await checkImagesHealthy(page, ctx.baseUrl, "T4-01 /", {
          requireAtLeastOne: true,
        });
        const homeText = await page.evaluate("document.body.innerText || ''");
        checkNoBannedClaims(homeText, "T4-01 /");
        assert(
          homeText.includes("180") &&
            homeText.includes("47") &&
            homeText.includes("4") &&
            homeText.includes(VERIFIED_SCHOOL_FACTS.principalName),
          "T4-01 / missing verified school identity & counts",
        );

        // 2. Navigate to /tentang-kami via Profil dropdown
        await openDropdown(page, /^profil$/i);
        const tentang = await page.clickByText("header a", /tentang kami/i);
        assert(tentang, "T4-01 missing Tentang Kami link in Profil menu");
        await page.waitForNavigationChange(`${ctx.baseUrl}/`, 8000);
        await checkVisualTokens(page, "T4-01 /tentang-kami");
        await checkImagesHealthy(page, ctx.baseUrl, "T4-01 /tentang-kami", {
          requireAtLeastOne: true,
        });
        const aboutText = await page.evaluate("document.querySelector('main')?.innerText || ''");
        assert(
          /visi/i.test(aboutText) && /misi/i.test(aboutText),
          "T4-01 /tentang-kami missing Visi & Misi",
        );

        // 3. Navigate to /fasilitas and toggle category
        await openDropdown(page, /^profil$/i);
        const fas = await page.clickByText("header a", /fasilitas/i);
        assert(fas, "T4-01 missing Fasilitas link in Profil menu");
        await page.waitForNavigationChange(`${ctx.baseUrl}/tentang-kami`, 8000);
        await page.clickByText("main button, main a", /kelas|ruang kelas/i);
        await page.clickByText("main button, main a", /umum/i);
        await checkImagesHealthy(page, ctx.baseUrl, "T4-01 /fasilitas");

        // 4. Navigate to /tenaga-pendidik and check counts & filters
        await openDropdown(page, /^profil$/i);
        const tp = await page.clickByText("header a", /tenaga pendidik/i);
        assert(tp, "T4-01 missing Tenaga Pendidik link in Profil menu");
        await page.waitForNavigationChange(`${ctx.baseUrl}/fasilitas`, 8000);
        await page.clickByText("main button, main a", /guru/i);
        const staffText = await page.evaluate("document.querySelector('main')?.innerText || ''");
        assert(
          staffText.includes("47") && staffText.includes("4"),
          "T4-01 /tenaga-pendidik missing verified 47/4 counts",
        );
        checkNoConsoleOrPageErrors(page.getDiagnostics(ctx.baseUrl), "T4-01 end");
      },
    },
    {
      id: "T4-02",
      feature:
        "Parent Searching Programs via HeroSearchBar -> /akademik -> [slug] -> /non-akademik -> [slug]",
      run: async (ctx) => {
        const page = ctx.requireBrowser();
        await page.resetState(VIEWPORTS.desktop);
        const slugs = await discoverSlugs(ctx);

        await page.goto(`${ctx.baseUrl}/`);
        await page.selectOption("main form select", "akademik");
        await page.fillInput(
          'main form input[type="search"], main form input[type="text"], main form input:not([type="hidden"])',
          "Program",
        );
        const beforeUrl = await page.evaluate("window.location.href");
        await page.clickSelector('main form button[type="submit"], main form button');
        const searchUrl = await page.waitForNavigationChange(beforeUrl, 8000);
        assertEqual(new URL(searchUrl).pathname, "/akademik", "T4-02 expected /akademik");

        if (slugs.akademik.length > 0) {
          await page.goto(`${ctx.baseUrl}${slugs.akademik[0]}`);
          const detailH1 = await page.evaluate("document.querySelector('h1')?.innerText || ''");
          assert(detailH1.trim().length > 0, "T4-02 academic detail missing <h1>");
          await checkImagesHealthy(page, ctx.baseUrl, "T4-02 academic detail");
          await page.clickSelector('main a[href="/akademik"]');
          await page.waitForNavigationChange(`${ctx.baseUrl}${slugs.akademik[0]}`, 8000);
        }

        await openDropdown(page, /^program$/i);
        await page.clickByText("header a", /^non-?akademik$/i);
        await page.waitForNavigationChange(`${ctx.baseUrl}/akademik`, 8000);
        if (slugs.nonAkademik.length > 0) {
          await page.goto(`${ctx.baseUrl}${slugs.nonAkademik[0]}`);
          const nonAkH1 = await page.evaluate("document.querySelector('h1')?.innerText || ''");
          assert(nonAkH1.trim().length > 0, "T4-02 non-academic detail missing <h1>");
        }
        checkNoConsoleOrPageErrors(page.getDiagnostics(ctx.baseUrl), "T4-02 end");
      },
    },
    {
      id: "T4-03",
      feature: "Community Member Reading News & Achievements Journey",
      run: async (ctx) => {
        const page = ctx.requireBrowser();
        await page.resetState(VIEWPORTS.desktop);
        const slugs = await discoverSlugs(ctx);

        await page.goto(`${ctx.baseUrl}/`);
        await page.clickSelector('main a[href="/berita"]');
        await page.waitForNavigationChange(`${ctx.baseUrl}/`, 8000);
        await page.clickByText("main button, main a", /pengumuman/i);
        await page.clickByText("main button, main a", /semua/i);

        if (slugs.berita.length > 0) {
          await page.goto(`${ctx.baseUrl}${slugs.berita[0]}`);
          const h1 = await page.evaluate("document.querySelector('h1')?.innerText || ''");
          assert(h1.trim().length > 0, "T4-03 article detail missing <h1>");
          await checkImagesHealthy(page, ctx.baseUrl, "T4-03 article detail");
        }

        await page.goto(`${ctx.baseUrl}/prestasi`);
        const presText = await page.evaluate("document.querySelector('main')?.innerText || ''");
        assert(/prestasi/i.test(presText), "T4-03 /prestasi missing heading");
        assert(!/★|☆/.test(presText), "T4-03 /prestasi must not render fake star ratings");
        checkNoConsoleOrPageErrors(page.getDiagnostics(ctx.baseUrl), "T4-03 end");
      },
    },
    {
      id: "T4-04",
      feature: "Citizen Filtering & Accessing PPID Documents Journey",
      run: async (ctx) => {
        const page = ctx.requireBrowser();
        await page.resetState(VIEWPORTS.desktop);

        await page.goto(`${ctx.baseUrl}/`);
        const ppidLink = await page.clickByText("header a, footer a", /^ppid$/i);
        assert(ppidLink, "T4-04 missing PPID navigation link");
        await page.waitForNavigationChange(`${ctx.baseUrl}/`, 8000);

        for (const cat of [/berkala/i, /serta merta/i, /setiap saat/i, /semua/i]) {
          await page.clickByText("main button, main a", cat);
        }

        await page.goto(`${ctx.baseUrl}/ppid?q=${encodeURIComponent(NO_MATCH_QUERY)}`);
        const emptyText = await page.evaluate("document.querySelector('main')?.innerText || ''");
        assert(
          /tidak ditemukan|belum ada|kosong|tidak ada/i.test(emptyText),
          "T4-04 unmatched /ppid search must display EmptyState",
        );
        checkNoConsoleOrPageErrors(page.getDiagnostics(ctx.baseUrl), "T4-04 end");
      },
    },
    {
      id: "T4-05",
      feature: "375px Mobile User Checking /kontak (Drawer, WhatsApp, Map, Footer)",
      run: async (ctx) => {
        const page = ctx.requireBrowser();
        await page.resetState(VIEWPORTS.mobile);

        await page.goto(`${ctx.baseUrl}/`);
        await page.clickSelector("header button");
        const clicked = await page.clickByText("header a, nav a, [role='dialog'] a",
          /kontak|hubungi kami/i,
        );
        assert(clicked, "T4-05 mobile drawer missing Kontak link");
        const nextUrl = await page.waitForNavigationChange(`${ctx.baseUrl}/`, 8000);
        assertEqual(new URL(nextUrl).pathname, "/kontak", "T4-05 expected /kontak");

        await checkNoOverflow(page, "T4-05 /kontak 375px");
        await checkTouchTargets(page, "T4-05 /kontak 375px", 44);
        await checkWcagContrast(page, "T4-05 /kontak 375px");
        await checkVisualTokens(page, "T4-05 /kontak", { checkFooter: true });

        const contactText = await page.evaluate("document.body.innerText || ''");
        assert(
          contactText.includes("Wonocolo") && contactText.includes("Sidoarjo"),
          "T4-05 /kontak missing official address",
        );
        checkNoConsoleOrPageErrors(page.getDiagnostics(ctx.baseUrl), "T4-05 end");
      },
    },
    {
      id: "T4-06",
      feature: "Degraded / Empty-Database Full-Site Resilience Journey",
      run: async (ctx) => {
        const emptyBase = await ctx.getEmptyEnvBaseUrl();
        const page = ctx.requireBrowser();
        await page.resetState(VIEWPORTS.desktop);

        for (const route of PUBLIC_ROUTES) {
          const nav = await page.goto(`${emptyBase}${route}`);
          assertEqual(
            nav.status,
            200,
            `T4-06 empty-env ${route} must return HTTP 200`,
          );
          checkNoConsoleOrPageErrors(nav.diagnostics, `T4-06 ${route}`);
          const text = await page.evaluate("document.body.innerText || ''");
          checkNoLiteralNulls(text, `T4-06 ${route}`);
          checkNoBannedClaims(text, `T4-06 ${route}`);
          await checkImagesHealthy(page, emptyBase, `T4-06 ${route}`);
          if (route === "/") {
            assert(
              text.includes(VERIFIED_SCHOOL_FACTS.shortName) &&
                text.includes(VERIFIED_SCHOOL_FACTS.principalName),
              "T4-06 empty-env / missing verified school identity fallback",
            );
          }
        }

        const notFoundNav = await page.goto(`${emptyBase}/tidak-ada`);
        assertEqual(
          notFoundNav.status,
          404,
          "T4-06 /tidak-ada must return HTTP 404 under empty-env",
        );
      },
    },
  ];
}

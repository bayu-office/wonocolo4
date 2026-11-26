import {
  assert,
  assertEqual,
  checkFocusVisible,
  checkImagesHealthy,
  checkNoBannedClaims,
  checkNoConsoleOrPageErrors,
  checkNoOverflow,
  checkReducedMotion,
  checkTouchTargets,
  checkVisualTokens,
  checkWcagContrast,
  discoverSlugs,
} from "../lib/assertions.mjs";
import {
  HERO_SEARCH_TARGETS,
  NAV_EXPECTATIONS,
  PUBLIC_ROUTES,
  VERIFIED_SCHOOL_FACTS,
  VIEWPORTS,
} from "../lib/config.mjs";
import {
  extractImageUrlsFromHtml,
  isAllowedMediaUrl,
  verifyBlueprintR4,
} from "../lib/http.mjs";

async function visitAndCheck(ctx, route, viewport = VIEWPORTS.desktop) {
  const page = ctx.requireBrowser();
  await page.resetState(viewport);
  const nav = await page.goto(`${ctx.baseUrl}${route}`);
  assertEqual(nav.status, 200, `Expected HTTP 200 on ${route}`);
  checkNoConsoleOrPageErrors(nav.diagnostics, route);
  return page;
}

async function openDropdown(page, pattern) {
  const hovered = await page.hoverByText("header button, header a", pattern);
  if (hovered) return hovered;
  return page.clickByText("header button, header a", pattern);
}

async function submitHeroSearch(ctx, categoryValue, query) {
  const page = await visitAndCheck(ctx, "/", VIEWPORTS.desktop);
  const heroForm = await page.evaluate(() => {
    const form = document.querySelector("main form");
    if (!form) return null;
    const select = form.querySelector("select");
    const input = form.querySelector(
      'input[type="search"], input[type="text"], input:not([type="hidden"])',
    );
    const submit = form.querySelector('button[type="submit"], button');
    return {
      hasSelect: Boolean(select),
      hasInput: Boolean(input),
      hasSubmit: Boolean(submit),
    };
  });
  assert(
    heroForm && heroForm.hasInput && heroForm.hasSelect && heroForm.hasSubmit,
    "Homepage Hero must expose an interactive search <form> with keyword input, category <select>, and submit button",
  );

  await page.selectOption("main form select", categoryValue);
  await page.fillInput(
    'main form input[type="search"], main form input[type="text"], main form input:not([type="hidden"])',
    query,
  );
  const beforeUrl = await page.evaluate("window.location.href");
  await page.clickSelector(
    'main form button[type="submit"], main form button',
  );
  const nextUrl = await page.waitForNavigationChange(beforeUrl, 8000);
  return { page, nextUrl };
}

export function getTier1Tests() {
  return [
    // ================= AREA A: Design System, Media & R4 =================
    {
      id: "T1-A1",
      feature: "#1 Design Tokens & Typography",
      run: async (ctx) => {
        const page = await visitAndCheck(ctx, "/", VIEWPORTS.desktop);
        await checkVisualTokens(page, "T1-A1 /", { checkFooter: true });
      },
    },
    {
      id: "T1-A2",
      feature: "#1 Card Surfaces & Navy CTAs",
      run: async (ctx) => {
        for (const route of ["/", "/akademik", "/berita", "/kontak"]) {
          const page = await visitAndCheck(ctx, route, VIEWPORTS.desktop);
          await checkVisualTokens(page, `T1-A2 ${route}`, {
            checkCards: route !== "/kontak",
            checkFooter: true,
          });
        }
      },
    },
    {
      id: "T1-A3",
      feature: "#22 Media Domains & Image Health",
      run: async (ctx) => {
        const routes = [
          "/",
          "/tentang-kami",
          "/akademik",
          "/fasilitas",
          "/prestasi",
          "/berita",
          "/tenaga-pendidik",
        ];
        if (!ctx.hasBrowser()) {
          for (const route of routes) {
            const res = await ctx.fetch(route);
            assertEqual(res.status, 200, `HTTP 200 on ${route}`);
            for (const url of extractImageUrlsFromHtml(res.html)) {
              assert(
                isAllowedMediaUrl(url, ctx.baseUrl),
                `Disallowed image host on ${route}: ${url}`,
              );
            }
          }
          return;
        }
        for (const route of routes) {
          const page = await visitAndCheck(ctx, route, VIEWPORTS.desktop);
          await checkImagesHealthy(page, ctx.baseUrl, `T1-A3 ${route}`, {
            requireAtLeastOne: route === "/" || route === "/tentang-kami",
          });
          checkNoConsoleOrPageErrors(
            page.getDiagnostics(ctx.baseUrl),
            `T1-A3 post-scroll ${route}`,
          );
        }
      },
    },
    {
      id: "T1-A4",
      feature: "#22 School Placeholders & Zero Banned Hosts",
      run: async (ctx) => {
        const routes = [
          "/",
          "/tentang-kami",
          "/akademik",
          "/prestasi",
          "/berita",
          "/tenaga-pendidik",
        ];
        for (const route of routes) {
          const page = await visitAndCheck(ctx, route, VIEWPORTS.desktop);
          const info = await checkImagesHealthy(page, ctx.baseUrl, `T1-A4 ${route}`);
          assert(
            !info.hasPicsum && !info.hasPravatar,
            `Banned placeholder host leaked on ${route}`,
          );
        }
      },
    },
    {
      id: "T1-A5",
      feature: "#23 Docs/blueprint.md R4 Alignment",
      run: async () => {
        const res = verifyBlueprintR4(process.cwd());
        assert(res.ok, `Docs/blueprint.md R4 failed: ${res.errors.join("; ")}`);
      },
    },

    // ================= AREA B: Accessibility & Responsive =================
    {
      id: "T1-B1",
      feature: "#2 WCAG AA Contrast",
      run: async (ctx) => {
        for (const route of ["/", "/tentang-kami", "/kontak"]) {
          const page = await visitAndCheck(ctx, route, VIEWPORTS.desktop);
          await checkWcagContrast(page, `T1-B1 ${route}`);
        }
      },
    },
    {
      id: "T1-B2",
      feature: "#2 Keyboard Tab & :focus-visible",
      run: async (ctx) => {
        for (const route of ["/", "/ppid"]) {
          const page = await visitAndCheck(ctx, route, VIEWPORTS.desktop);
          await checkFocusVisible(page, `T1-B2 ${route}`, 5);
        }
      },
    },
    {
      id: "T1-B3",
      feature: "#2 prefers-reduced-motion",
      run: async (ctx) => {
        const page = ctx.requireBrowser();
        await page.resetState(VIEWPORTS.desktop);
        await page.setReducedMotion(true);
        const nav = await page.goto(`${ctx.baseUrl}/`);
        assertEqual(nav.status, 200, "Expected HTTP 200 on /");
        await page.scrollToBottomAndWaitImages(3000);
        await checkReducedMotion(page, "T1-B3 /");
        const bodyText = await page.evaluate("document.body.innerText");
        assert(
          bodyText.includes(String(VERIFIED_SCHOOL_FACTS.totalStudents)) &&
            bodyText.includes(String(VERIFIED_SCHOOL_FACTS.totalTeachers)),
          "Expected verified stat numbers (180, 47) immediately visible under reduced motion",
        );
      },
    },
    {
      id: "T1-B4",
      feature: "#2 Mobile >= 44px Touch Targets",
      run: async (ctx) => {
        for (const route of ["/", "/akademik", "/kontak", "/ppid"]) {
          const page = await visitAndCheck(ctx, route, VIEWPORTS.mobile);
          await checkTouchTargets(page, `T1-B4 ${route}`, 44);
        }
      },
    },
    {
      id: "T1-B5",
      feature: "#2 Multi-Viewport Overflow & Clamping",
      run: async (ctx) => {
        const page = ctx.requireBrowser();
        for (const route of PUBLIC_ROUTES) {
          for (const vp of [
            VIEWPORTS.mobile,
            VIEWPORTS.tablet,
            VIEWPORTS.desktop,
            VIEWPORTS.fullhd,
          ]) {
            await page.resetState(vp);
            const nav = await page.goto(`${ctx.baseUrl}${route}`);
            assertEqual(nav.status, 200, `Expected 200 on ${route}`);
            await checkNoOverflow(
              page,
              `T1-B5 ${route} ${vp.width}x${vp.height}`,
              vp.width >= 1920 ? 1440 : null,
            );
          }
        }
      },
    },

    // ================= AREA C: Global Shell (Navbar & Footer) =================
    {
      id: "T1-C1",
      feature: "#3 Nestoria Navbar Desktop",
      run: async (ctx) => {
        const page = await visitAndCheck(ctx, "/", VIEWPORTS.desktop);
        const navInfo = await page.evaluate(() => {
          const header = document.querySelector("header");
          if (!header) return null;
          const cs = getComputedStyle(header);
          const imgs = Array.from(header.querySelectorAll("img")).map((img) => ({
            complete: img.complete,
            naturalWidth: img.naturalWidth,
          }));
          const links = Array.from(header.querySelectorAll("a")).map((a) => ({
            text: a.textContent.trim(),
            href: a.getAttribute("href"),
          }));
          return {
            position: cs.position,
            text: header.innerText,
            imgs,
            links,
          };
        });
        assert(navInfo, "Missing <header> element");
        assert(
          navInfo.position === "sticky" || navInfo.position === "fixed",
          `Expected sticky/fixed <header>, got ${navInfo.position}`,
        );
        assert(
          navInfo.imgs.some((i) => i.complete && i.naturalWidth > 0),
          "Header must render loaded school logo <img>",
        );
        assert(
          navInfo.text.includes(VERIFIED_SCHOOL_FACTS.shortName),
          `Header must display "${VERIFIED_SCHOOL_FACTS.shortName}"`,
        );
        for (const label of NAV_EXPECTATIONS.primaryLabels) {
          assert(
            navInfo.text.toLowerCase().includes(label.toLowerCase()),
            `Header missing primary nav label "${label}"`,
          );
        }
        assert(
          navInfo.links.some(
            (l) =>
              l.href === NAV_EXPECTATIONS.ctaHref &&
              /hubungi kami/i.test(l.text),
          ),
          'Header missing "Hubungi Kami" CTA linking to /kontak',
        );
      },
    },
    {
      id: "T1-C2",
      feature: "#3 Navbar Dropdowns & Active Route",
      run: async (ctx) => {
        const page = await visitAndCheck(ctx, "/tentang-kami", VIEWPORTS.desktop);
        const checkGroup = async (triggerPattern, expectedChildren) => {
          const clicked = await openDropdown(page, triggerPattern);
          assert(clicked, `Could not find header control matching ${triggerPattern}`);
          const headerHtml = await page.evaluate(
            "document.querySelector('header')?.innerHTML || ''",
          );
          for (const child of expectedChildren) {
            assert(
              headerHtml.includes(`href="${child.href}"`) ||
                headerHtml.includes(`href='${child.href}'`),
              `Dropdown ${triggerPattern} missing child link ${child.href}`,
            );
          }
        };
        await checkGroup(/^profil$/i, NAV_EXPECTATIONS.profilChildren);
        await checkGroup(/^program$/i, NAV_EXPECTATIONS.programChildren);
        const hasAriaCurrent = await page.evaluate(() =>
          Boolean(
            document.querySelector(
              'header a[aria-current="page"], nav a[aria-current="page"]',
            ),
          ),
        );
        assert(
          hasAriaCurrent,
          'Active route /tentang-kami must expose aria-current="page" in navigation',
        );
      },
    },
    {
      id: "T1-C3",
      feature: "#3 Mobile Drawer Navigation",
      run: async (ctx) => {
        const page = await visitAndCheck(ctx, "/", VIEWPORTS.mobile);
        const toggleInfo = await page.evaluate(() => {
          const btn = Array.from(document.querySelectorAll("header button")).find(
            (b) => {
              const r = b.getBoundingClientRect();
              return r.width > 0 && r.height > 0;
            },
          );
          if (!btn) return null;
          const r = btn.getBoundingClientRect();
          btn.scrollIntoView({ block: "center" });
          return {
            x: r.left + r.width / 2,
            y: r.top + r.height / 2,
            width: r.width,
            height: r.height,
          };
        });
        assert(toggleInfo, "Mobile menu toggle button not visible at 375x812");
        assert(
          toggleInfo.height >= 44 && toggleInfo.width >= 44,
          `Mobile menu toggle must be >=44x44, got ${toggleInfo.width}x${toggleInfo.height}`,
        );
        await page.clickPoint(toggleInfo.x, toggleInfo.y);
        await checkNoOverflow(page, "T1-C3 mobile drawer open");

        const navigated = await page.clickByText("header a, nav a, [role='dialog'] a",
          /fasilitas/i,
        );
        assert(navigated, "Mobile drawer missing Fasilitas link");
        const nextUrl = await page.waitForNavigationChange(`${ctx.baseUrl}/`, 8000);
        assert(
          nextUrl.includes("/fasilitas"),
          `Expected navigation to /fasilitas, got ${nextUrl}`,
        );
      },
    },
    {
      id: "T1-C4",
      feature: "#4 Institutional Navy Footer",
      run: async (ctx) => {
        const page = await visitAndCheck(ctx, "/", VIEWPORTS.desktop);
        await checkVisualTokens(page, "T1-C4", { checkFooter: true });
        const footer = await page.evaluate(() => {
          const el = document.querySelector("footer");
          if (!el) return null;
          return {
            text: el.innerText,
            hrefs: Array.from(el.querySelectorAll("a")).map((a) =>
              a.getAttribute("href"),
            ),
          };
        });
        assert(footer, "Missing <footer>");
        assert(
          footer.text.includes("Wonocolo") ||
            footer.text.includes(VERIFIED_SCHOOL_FACTS.shortName),
          "Footer must display school identity",
        );
        assert(
          footer.text.includes("Sidoarjo"),
          "Footer must display official school address",
        );
        for (const col of NAV_EXPECTATIONS.footerColumns) {
          assert(
            footer.text.toLowerCase().includes(col.toLowerCase()),
            `Footer missing column "${col}"`,
          );
        }
        assert(
          footer.hrefs.includes("/tentang-kami") &&
            footer.hrefs.includes("/ppid") &&
            footer.hrefs.includes("/kontak"),
          "Footer missing expected navigation links",
        );
      },
    },
    {
      id: "T1-C5",
      feature: "#3/#4 Shell Consistency Across Routes",
      run: async (ctx) => {
        const snapshots = [];
        for (const route of ["/ppid", "/kontak", "/berita"]) {
          const page = await visitAndCheck(ctx, route, VIEWPORTS.desktop);
          const snap = await page.evaluate(() => ({
            headerText: document.querySelector("header")?.innerText || "",
            footerText: document.querySelector("footer")?.innerText || "",
          }));
          assert(
            snap.headerText.includes(VERIFIED_SCHOOL_FACTS.shortName) &&
              snap.footerText.includes("Wonocolo"),
            `Shell missing school identity on ${route}`,
          );
          snapshots.push(snap);
        }
        assertEqual(
          snapshots[0].footerText,
          snapshots[1].footerText,
          "Footer content diverged between /ppid and /kontak",
        );
      },
    },

    // ================= AREA D: Homepage Hero & HeroSearchBar =================
    {
      id: "T1-D1",
      feature: "#5 Nestoria Hero Desktop & Mobile",
      run: async (ctx) => {
        for (const vp of [VIEWPORTS.desktop, VIEWPORTS.mobile]) {
          const page = await visitAndCheck(ctx, "/", vp);
          const hero = await page.evaluate(() => {
            const firstSec = document.querySelector("main section") || document.querySelector("main");
            if (!firstSec) return null;
            const imgs = Array.from(firstSec.querySelectorAll("img")).filter((img) => {
              const r = img.getBoundingClientRect();
              const cs = getComputedStyle(img);
              return cs.display !== "none" && r.width > 50 && r.height > 50;
            });
            return {
              hasH1: Boolean(firstSec.querySelector("h1")),
              h1Text: firstSec.querySelector("h1")?.innerText || "",
              text: firstSec.innerText,
              visibleHeroImgs: imgs.map((i) => ({
                complete: i.complete,
                naturalWidth: i.naturalWidth,
              })),
              hasForm: Boolean(firstSec.querySelector("form")),
            };
          });
          assert(hero && hero.hasH1, `Hero section missing <h1> at ${vp.width}px`);
          assert(hero.hasForm, `Hero section missing interactive search bar at ${vp.width}px`);
          assert(
            hero.visibleHeroImgs.some((i) => i.complete && i.naturalWidth > 0),
            `Hero school photo must be visible and loaded at ${vp.width}px (not hidden on mobile)`,
          );
          assert(
            hero.text.includes("180") || hero.text.includes("47"),
            `Hero stats pill missing verified counts at ${vp.width}px`,
          );
        }
      },
    },
    {
      id: "T1-D2",
      feature: "#5 HeroSearchBar -> Akademik",
      run: async (ctx) => {
        const { page, nextUrl } = await submitHeroSearch(ctx, "akademik", "Matematika");
        const parsed = new URL(nextUrl);
        assertEqual(parsed.pathname, "/akademik", "Expected navigation to /akademik");
        assertEqual(parsed.searchParams.get("q"), "Matematika", "Expected ?q=Matematika");
        checkNoConsoleOrPageErrors(page.getDiagnostics(ctx.baseUrl), "T1-D2");
      },
    },
    {
      id: "T1-D3",
      feature: "#5 HeroSearchBar -> Berita",
      run: async (ctx) => {
        const { page, nextUrl } = await submitHeroSearch(ctx, "berita", "Upacara");
        const parsed = new URL(nextUrl);
        assertEqual(parsed.pathname, "/berita", "Expected navigation to /berita");
        assertEqual(parsed.searchParams.get("q"), "Upacara", "Expected ?q=Upacara");
        checkNoConsoleOrPageErrors(page.getDiagnostics(ctx.baseUrl), "T1-D3");
      },
    },
    {
      id: "T1-D4",
      feature: "#5 HeroSearchBar -> PPID",
      run: async (ctx) => {
        const { page, nextUrl } = await submitHeroSearch(ctx, "ppid", "RKAS");
        const parsed = new URL(nextUrl);
        assertEqual(parsed.pathname, "/ppid", "Expected navigation to /ppid");
        assertEqual(parsed.searchParams.get("q"), "RKAS", "Expected ?q=RKAS");
        checkNoConsoleOrPageErrors(page.getDiagnostics(ctx.baseUrl), "T1-D4");
      },
    },
    {
      id: "T1-D5",
      feature: "#5 HeroSearchBar All 7 Categories",
      run: async (ctx) => {
        const page = await visitAndCheck(ctx, "/", VIEWPORTS.desktop);
        const options = await page.evaluate(() => {
          const select = document.querySelector("main form select");
          if (!select) return [];
          return Array.from(select.options).map((o) => ({
            value: o.value,
            text: o.text.trim(),
          }));
        });
        assert(
          options.length >= 7,
          `HeroSearchBar category select must expose all 7 options, got ${options.length}`,
        );
        for (const target of HERO_SEARCH_TARGETS) {
          assert(
            options.some(
              (o) => o.value === target.value || target.labelPattern.test(o.text),
            ),
            `HeroSearchBar missing category option for "${target.value}"`,
          );
        }
      },
    },

    // ================= AREA E: Homepage Sections 2-7 =================
    {
      id: "T1-E1",
      feature: "#6 Homepage Sec 2: Profil Sekolah",
      run: async (ctx) => {
        const page = await visitAndCheck(ctx, "/", VIEWPORTS.desktop);
        const info = await page.evaluate(() => ({
          text: document.querySelector("main")?.innerText || "",
          hasTentangLink: Boolean(
            document.querySelector('main a[href="/tentang-kami"]'),
          ),
        }));
        assert(
          info.text.includes(VERIFIED_SCHOOL_FACTS.principalName),
          "Homepage Profil Sekolah missing principal Dheni Oktareni, S.Pd.SD",
        );
        assert(
          info.text.includes("180") &&
            info.text.includes("47") &&
            info.text.includes("4"),
          "Homepage Profil Sekolah missing verified stats (180, 47, 4)",
        );
        assert(
          info.hasTentangLink,
          "Homepage Profil Sekolah missing CTA link to /tentang-kami",
        );
        checkNoBannedClaims(info.text, "T1-E1");
      },
    },
    {
      id: "T1-E2",
      feature: "#7 Homepage Sec 3: Berita Terbaru",
      run: async (ctx) => {
        const page = await visitAndCheck(ctx, "/", VIEWPORTS.desktop);
        const data = await page.evaluate(() => ({
          text: document.querySelector("main")?.innerText || "",
          hasBeritaLink: Boolean(document.querySelector('main a[href="/berita"]')),
          articleLinks: Array.from(
            document.querySelectorAll('main a[href^="/berita/"]'),
          ).length,
        }));
        assert(
          /berita/i.test(data.text),
          "Homepage missing Berita Terbaru section heading",
        );
        assert(
          data.hasBeritaLink,
          'Homepage Berita Terbaru missing "Lihat Semua" link to /berita',
        );
        assert(
          data.articleLinks <= 6,
          "Homepage Berita Terbaru preview should remain concise",
        );
      },
    },
    {
      id: "T1-E3",
      feature: "#8 Homepage Sec 4: Prestasi Peserta Didik",
      run: async (ctx) => {
        const page = await visitAndCheck(ctx, "/", VIEWPORTS.desktop);
        const data = await page.evaluate(() => ({
          text: document.querySelector("main")?.innerText || "",
          hasPrestasiLink: Boolean(
            document.querySelector('main a[href="/prestasi"]'),
          ),
        }));
        assert(
          /prestasi/i.test(data.text),
          "Homepage missing Prestasi Peserta Didik section",
        );
        assert(
          data.hasPrestasiLink,
          'Homepage Prestasi missing "Lihat Semua" link to /prestasi',
        );
        assert(
          !/★|☆|5\.0\s*\/\s*5/i.test(data.text),
          "Homepage Prestasi must not render fake testimonial star ratings",
        );
      },
    },
    {
      id: "T1-E4",
      feature: "#9 Homepage Sec 5: Program Unggulan",
      run: async (ctx) => {
        const page = await visitAndCheck(ctx, "/", VIEWPORTS.desktop);
        const data = await page.evaluate(() => ({
          text: document.querySelector("main")?.innerText || "",
          hasProgramLink: Boolean(
            document.querySelector('main a[href="/akademik"], main a[href="/non-akademik"]'),
          ),
        }));
        assert(
          /program/i.test(data.text),
          "Homepage missing Program Unggulan section",
        );
        assert(
          data.hasProgramLink,
          "Homepage Program Unggulan missing link to /akademik or /non-akademik",
        );
        checkNoBannedClaims(data.text, "T1-E4");
      },
    },
    {
      id: "T1-E5",
      feature: "#10 Homepage Sec 6: Fasilitas",
      run: async (ctx) => {
        const page = await visitAndCheck(ctx, "/", VIEWPORTS.desktop);
        const data = await page.evaluate(() => ({
          text: document.querySelector("main")?.innerText || "",
          hasFasilitasLink: Boolean(
            document.querySelector('main a[href="/fasilitas"]'),
          ),
        }));
        assert(
          /fasilitas/i.test(data.text),
          "Homepage missing Fasilitas section",
        );
        assert(
          data.hasFasilitasLink,
          'Homepage Fasilitas missing "Lihat Semua" link to /fasilitas',
        );
      },
    },
    {
      id: "T1-E6",
      feature: "#11 Homepage Sec 7: Tenaga Pendidik",
      run: async (ctx) => {
        const page = await visitAndCheck(ctx, "/", VIEWPORTS.desktop);
        const data = await page.evaluate(() => ({
          text: document.querySelector("main")?.innerText || "",
          hasTeachersLink: Boolean(
            document.querySelector('main a[href="/tenaga-pendidik"]'),
          ),
        }));
        assert(
          /tenaga pendidik|dewan guru/i.test(data.text),
          "Homepage missing Tenaga Pendidik section",
        );
        assert(
          data.hasTeachersLink,
          'Homepage Tenaga Pendidik missing "Lihat Semua" link to /tenaga-pendidik',
        );
      },
    },

    // ================= AREA F: /tentang-kami =================
    {
      id: "T1-F1",
      feature: "#12 /tentang-kami Identity & Address",
      run: async (ctx) => {
        const page = await visitAndCheck(ctx, "/tentang-kami", VIEWPORTS.desktop);
        const text = await page.evaluate("document.querySelector('main')?.innerText || ''");
        const h1 = await page.evaluate("document.querySelector('h1')?.innerText || ''");
        assert(h1.trim().length > 0, "Missing <h1> on /tentang-kami");
        assert(
          text.includes("Wonocolo") && text.includes("Sidoarjo"),
          "Official address missing on /tentang-kami",
        );
      },
    },
    {
      id: "T1-F2",
      feature: "#12 /tentang-kami Principal Profile",
      run: async (ctx) => {
        const page = await visitAndCheck(ctx, "/tentang-kami", VIEWPORTS.desktop);
        const text = await page.evaluate("document.querySelector('main')?.innerText || ''");
        assert(
          text.includes(VERIFIED_SCHOOL_FACTS.principalName),
          "Principal name missing on /tentang-kami",
        );
        await checkImagesHealthy(page, ctx.baseUrl, "T1-F2 /tentang-kami", {
          requireAtLeastOne: true,
        });
      },
    },
    {
      id: "T1-F3",
      feature: "#12 /tentang-kami Vision & Mission",
      run: async (ctx) => {
        const page = await visitAndCheck(ctx, "/tentang-kami", VIEWPORTS.desktop);
        const text = await page.evaluate("document.querySelector('main')?.innerText || ''");
        assert(/visi/i.test(text), "Visi section missing on /tentang-kami");
        assert(/misi/i.test(text), "Misi section missing on /tentang-kami");
      },
    },
    {
      id: "T1-F4",
      feature: "#12 /tentang-kami Verified Stats",
      run: async (ctx) => {
        const page = await visitAndCheck(ctx, "/tentang-kami", VIEWPORTS.desktop);
        const text = await page.evaluate("document.querySelector('main')?.innerText || ''");
        assert(
          text.includes("180") && text.includes("47") && text.includes("4"),
          "Verified stats (180, 47, 4) missing on /tentang-kami",
        );
        checkNoBannedClaims(text, "T1-F4 /tentang-kami");
      },
    },
    {
      id: "T1-F5",
      feature: "#12 /tentang-kami Principal Placeholder Image",
      run: async (ctx) => {
        const page = await visitAndCheck(ctx, "/tentang-kami", VIEWPORTS.desktop);
        const imgs = await checkImagesHealthy(page, ctx.baseUrl, "T1-F5", {
          requireAtLeastOne: true,
        });
        assert(imgs.visible.length > 0, "Expected loaded principal/school image on /tentang-kami");
      },
    },

    // ================= AREA G: /akademik & /non-akademik =================
    {
      id: "T1-G1",
      feature: "#13 /akademik List & Type Scoping",
      run: async (ctx) => {
        const page = await visitAndCheck(ctx, "/akademik", VIEWPORTS.desktop);
        const data = await page.evaluate(() => ({
          h1: document.querySelector("h1")?.innerText || "",
          nonAkademikLinks: document.querySelectorAll('main a[href^="/non-akademik/"]').length,
        }));
        assert(/akademik/i.test(data.h1), "Expected Akademik <h1> on /akademik");
        assertEqual(
          data.nonAkademikLinks,
          0,
          "/akademik must not display non_akademik detail links",
        );
      },
    },
    {
      id: "T1-G2",
      feature: "#13 /akademik/[slug] Detail View",
      run: async (ctx) => {
        const slugs = await discoverSlugs(ctx);
        if (slugs.akademik.length === 0) {
          const page = await visitAndCheck(ctx, "/akademik", VIEWPORTS.desktop);
          const text = await page.evaluate("document.querySelector('main')?.innerText || ''");
          assert(text.trim().length > 20, "Empty /akademik page without EmptyState");
          return;
        }
        const target = slugs.akademik[0];
        const page = await visitAndCheck(ctx, target, VIEWPORTS.desktop);
        const detail = await page.evaluate(() => ({
          h1: document.querySelector("h1")?.innerText || "",
          hasBack: Boolean(document.querySelector('main a[href="/akademik"]')),
        }));
        assert(detail.h1.trim().length > 0, `Detail page ${target} missing <h1>`);
        assert(detail.hasBack, `Detail page ${target} missing back link to /akademik`);
        await checkImagesHealthy(page, ctx.baseUrl, `T1-G2 ${target}`);
      },
    },
    {
      id: "T1-G3",
      feature: "#13 /akademik?q= Filtering",
      run: async (ctx) => {
        const page = await visitAndCheck(
          ctx,
          "/akademik?q=Literasi",
          VIEWPORTS.desktop,
        );
        const inputVal = await page.evaluate(
          'document.querySelector("main input")?.value || ""',
        );
        assertEqual(
          inputVal,
          "Literasi",
          "/akademik?q=Literasi should reflect query in search input",
        );
      },
    },
    {
      id: "T1-G4",
      feature: "#14 /non-akademik List & ?q= Filtering",
      run: async (ctx) => {
        const page = await visitAndCheck(
          ctx,
          "/non-akademik?q=Pramuka",
          VIEWPORTS.desktop,
        );
        const akademikLinks = await page.evaluate(
          'document.querySelectorAll(\'main a[href^="/akademik/"]\').length',
        );
        assertEqual(
          akademikLinks,
          0,
          "/non-akademik must not display akademik detail links",
        );
        const inputVal = await page.evaluate(
          'document.querySelector("main input")?.value || ""',
        );
        assertEqual(
          inputVal,
          "Pramuka",
          "/non-akademik?q=Pramuka should reflect query in search input",
        );
      },
    },
    {
      id: "T1-G5",
      feature: "#14 /non-akademik/[slug] Detail View",
      run: async (ctx) => {
        const slugs = await discoverSlugs(ctx);
        if (slugs.nonAkademik.length === 0) {
          const page = await visitAndCheck(ctx, "/non-akademik", VIEWPORTS.desktop);
          const text = await page.evaluate("document.querySelector('main')?.innerText || ''");
          assert(text.trim().length > 20, "Empty /non-akademik page without EmptyState");
          return;
        }
        const target = slugs.nonAkademik[0];
        const page = await visitAndCheck(ctx, target, VIEWPORTS.desktop);
        const detail = await page.evaluate(() => ({
          h1: document.querySelector("h1")?.innerText || "",
          hasBack: Boolean(document.querySelector('main a[href="/non-akademik"]')),
        }));
        assert(detail.h1.trim().length > 0, `Detail page ${target} missing <h1>`);
        assert(detail.hasBack, `Detail page ${target} missing back link to /non-akademik`);
        await checkImagesHealthy(page, ctx.baseUrl, `T1-G5 ${target}`);
      },
    },

    // ================= AREA H: /tenaga-pendidik =================
    {
      id: "T1-H1",
      feature: "#15 /tenaga-pendidik Directory",
      run: async (ctx) => {
        const page = await visitAndCheck(ctx, "/tenaga-pendidik", VIEWPORTS.desktop);
        const h1 = await page.evaluate("document.querySelector('h1')?.innerText || ''");
        assert(
          /tenaga pendidik|guru/i.test(h1),
          "Missing Tenaga Pendidik <h1> on /tenaga-pendidik",
        );
        await checkImagesHealthy(page, ctx.baseUrl, "T1-H1 /tenaga-pendidik");
      },
    },
    {
      id: "T1-H2",
      feature: "#15 /tenaga-pendidik Category Filter Controls",
      run: async (ctx) => {
        const page = await visitAndCheck(ctx, "/tenaga-pendidik", VIEWPORTS.desktop);
        const guruClicked = await page.clickByText("main button, main a", /guru/i);
        const staffClicked = await page.clickByText("main button, main a", /staff/i);
        assert(
          guruClicked || staffClicked,
          "/tenaga-pendidik should expose interactive Guru/Staff category filters",
        );
        checkNoConsoleOrPageErrors(page.getDiagnostics(ctx.baseUrl), "T1-H2");
      },
    },
    {
      id: "T1-H3",
      feature: "#15 /tenaga-pendidik ?q= Search",
      run: async (ctx) => {
        const page = await visitAndCheck(
          ctx,
          "/tenaga-pendidik?q=Dheni",
          VIEWPORTS.desktop,
        );
        const inputVal = await page.evaluate(
          'document.querySelector("main input")?.value || ""',
        );
        assertEqual(
          inputVal,
          "Dheni",
          "/tenaga-pendidik?q=Dheni must populate search input",
        );
      },
    },
    {
      id: "T1-H4",
      feature: "#15 /tenaga-pendidik Card Contrast & Overflow",
      run: async (ctx) => {
        const page = await visitAndCheck(ctx, "/tenaga-pendidik", VIEWPORTS.desktop);
        await checkWcagContrast(page, "T1-H4 /tenaga-pendidik");
        await checkNoOverflow(page, "T1-H4 /tenaga-pendidik");
      },
    },
    {
      id: "T1-H5",
      feature: "#15 /tenaga-pendidik Verified Counts (47 Guru, 4 Staff)",
      run: async (ctx) => {
        const page = await visitAndCheck(ctx, "/tenaga-pendidik", VIEWPORTS.desktop);
        const text = await page.evaluate("document.querySelector('main')?.innerText || ''");
        assert(
          text.includes("47") && text.includes("4"),
          "/tenaga-pendidik must show verified 47 Guru and 4 Staff counts",
        );
      },
    },

    // ================= AREA I: /fasilitas =================
    {
      id: "T1-I1",
      feature: "#16 /fasilitas Overview",
      run: async (ctx) => {
        const page = await visitAndCheck(ctx, "/fasilitas", VIEWPORTS.desktop);
        const text = await page.evaluate("document.querySelector('main')?.innerText || ''");
        assert(/fasilitas/i.test(text), "Missing Fasilitas content on /fasilitas");
      },
    },
    {
      id: "T1-I2",
      feature: "#16 /fasilitas Category Filter (Umum / Kelas)",
      run: async (ctx) => {
        const page = await visitAndCheck(ctx, "/fasilitas", VIEWPORTS.desktop);
        const clicked = await page.clickByText("main button, main a",
          /kelas|ruang kelas/i,
        );
        assert(clicked, "/fasilitas should expose Ruang Kelas category filter");
        checkNoConsoleOrPageErrors(page.getDiagnostics(ctx.baseUrl), "T1-I2");
      },
    },
    {
      id: "T1-I3",
      feature: "#16 /fasilitas?q=Komputer",
      run: async (ctx) => {
        const page = await visitAndCheck(
          ctx,
          "/fasilitas?q=Komputer",
          VIEWPORTS.desktop,
        );
        const inputVal = await page.evaluate(
          'document.querySelector("main input")?.value || ""',
        );
        assertEqual(
          inputVal,
          "Komputer",
          "/fasilitas?q=Komputer should populate search input",
        );
      },
    },
    {
      id: "T1-I4",
      feature: "#16 /fasilitas Image Health",
      run: async (ctx) => {
        const page = await visitAndCheck(ctx, "/fasilitas", VIEWPORTS.desktop);
        await checkImagesHealthy(page, ctx.baseUrl, "T1-I4 /fasilitas");
      },
    },
    {
      id: "T1-I5",
      feature: "#16 /fasilitas Card Layout & Overflow",
      run: async (ctx) => {
        const page = await visitAndCheck(ctx, "/fasilitas", VIEWPORTS.desktop);
        await checkVisualTokens(page, "T1-I5 /fasilitas", { checkCards: true });
        await checkNoOverflow(page, "T1-I5 /fasilitas");
      },
    },

    // ================= AREA J: /prestasi =================
    {
      id: "T1-J1",
      feature: "#17 /prestasi Archive",
      run: async (ctx) => {
        const page = await visitAndCheck(ctx, "/prestasi", VIEWPORTS.desktop);
        const h1 = await page.evaluate("document.querySelector('h1')?.innerText || ''");
        assert(/prestasi/i.test(h1), "Missing Prestasi <h1> on /prestasi");
      },
    },
    {
      id: "T1-J2",
      feature: "#17 /prestasi Category Filter",
      run: async (ctx) => {
        const page = await visitAndCheck(ctx, "/prestasi", VIEWPORTS.desktop);
        const clicked = await page.clickByText("main button, main select option, main a",
          /akademik/i,
        );
        assert(clicked, "/prestasi must expose category filter controls");
        checkNoConsoleOrPageErrors(page.getDiagnostics(ctx.baseUrl), "T1-J2");
      },
    },
    {
      id: "T1-J3",
      feature: "#17 /prestasi Level & Year Filters",
      run: async (ctx) => {
        const page = await visitAndCheck(ctx, "/prestasi", VIEWPORTS.desktop);
        const hasFilters = await page.evaluate(() => {
          const selects = document.querySelectorAll("main select").length;
          const buttons = document.querySelectorAll("main button").length;
          return selects >= 1 || buttons >= 2;
        });
        assert(hasFilters, "/prestasi should expose interactive level/year filter controls");
      },
    },
    {
      id: "T1-J4",
      feature: "#17 /prestasi?q=Matematika",
      run: async (ctx) => {
        const page = await visitAndCheck(
          ctx,
          "/prestasi?q=Matematika",
          VIEWPORTS.desktop,
        );
        const inputVal = await page.evaluate(
          'document.querySelector("main input")?.value || ""',
        );
        assertEqual(
          inputVal,
          "Matematika",
          "/prestasi?q=Matematika should populate search input",
        );
      },
    },
    {
      id: "T1-J5",
      feature: "#17 /prestasi Image & Visual Integrity",
      run: async (ctx) => {
        const page = await visitAndCheck(ctx, "/prestasi", VIEWPORTS.desktop);
        await checkImagesHealthy(page, ctx.baseUrl, "T1-J5 /prestasi");
        await checkVisualTokens(page, "T1-J5 /prestasi");
      },
    },

    // ================= AREA K: /berita & /berita/[slug] =================
    {
      id: "T1-K1",
      feature: "#18 /berita Published List",
      run: async (ctx) => {
        const page = await visitAndCheck(ctx, "/berita", VIEWPORTS.desktop);
        const h1 = await page.evaluate("document.querySelector('h1')?.innerText || ''");
        assert(/berita/i.test(h1), "Missing Berita <h1> on /berita");
      },
    },
    {
      id: "T1-K2",
      feature: "#18 /berita Category Filters",
      run: async (ctx) => {
        const page = await visitAndCheck(ctx, "/berita", VIEWPORTS.desktop);
        const pengumuman = await page.clickByText("main button, main a",
          /pengumuman/i,
        );
        const kegiatan = await page.clickByText("main button, main a",
          /kegiatan/i,
        );
        assert(
          pengumuman || kegiatan,
          "/berita should expose Pengumuman/Kegiatan category filters",
        );
      },
    },
    {
      id: "T1-K3",
      feature: "#18 /berita?q=Pramuka",
      run: async (ctx) => {
        const page = await visitAndCheck(
          ctx,
          "/berita?q=Pramuka",
          VIEWPORTS.desktop,
        );
        const inputVal = await page.evaluate(
          'document.querySelector("main input")?.value || ""',
        );
        assertEqual(
          inputVal,
          "Pramuka",
          "/berita?q=Pramuka should populate search input",
        );
      },
    },
    {
      id: "T1-K4",
      feature: "#18 /berita/[slug] Detail View",
      run: async (ctx) => {
        const slugs = await discoverSlugs(ctx);
        if (slugs.berita.length === 0) {
          const page = await visitAndCheck(ctx, "/berita", VIEWPORTS.desktop);
          const text = await page.evaluate("document.querySelector('main')?.innerText || ''");
          assert(text.trim().length > 20, "Empty /berita page without EmptyState");
          return;
        }
        const target = slugs.berita[0];
        const page = await visitAndCheck(ctx, target, VIEWPORTS.desktop);
        const detail = await page.evaluate(() => ({
          h1: document.querySelector("h1")?.innerText || "",
          hasBack: Boolean(document.querySelector('main a[href="/berita"]')),
        }));
        assert(detail.h1.trim().length > 0, `Article detail ${target} missing <h1>`);
        assert(detail.hasBack, `Article detail ${target} missing back link to /berita`);
        await checkImagesHealthy(page, ctx.baseUrl, `T1-K4 ${target}`);
      },
    },
    {
      id: "T1-K5",
      feature: "#18 /berita/[slug] Reading Layout & Overflow",
      run: async (ctx) => {
        const slugs = await discoverSlugs(ctx);
        const target = slugs.berita[0] || "/berita";
        const page = await visitAndCheck(ctx, target, VIEWPORTS.mobile);
        await checkNoOverflow(page, `T1-K5 ${target}`);
        await checkWcagContrast(page, `T1-K5 ${target}`);
      },
    },

    // ================= AREA L: /ppid, /kontak & 404 =================
    {
      id: "T1-L1",
      feature: "#19 /ppid Public Information Documents",
      run: async (ctx) => {
        const page = await visitAndCheck(ctx, "/ppid", VIEWPORTS.desktop);
        const info = await page.evaluate(() => ({
          h1: document.querySelector("h1")?.innerText || "",
          text: document.querySelector("main")?.innerText || "",
        }));
        assert(/ppid|informasi publik/i.test(info.h1), "Missing PPID <h1> on /ppid");
        assert(
          /informasi berkala|informasi serta merta|informasi setiap saat/i.test(info.text),
          "/ppid must expose the 3 statutory PPID categories",
        );
      },
    },
    {
      id: "T1-L2",
      feature: "#19 /ppid Category & ?q= Filtering",
      run: async (ctx) => {
        const page = await visitAndCheck(ctx, "/ppid?q=BOS", VIEWPORTS.desktop);
        const inputVal = await page.evaluate(
          'document.querySelector("main input")?.value || ""',
        );
        assertEqual(inputVal, "BOS", "/ppid?q=BOS must reflect query in search input");
        const clicked = await page.clickByText("main button, main a",
          /informasi berkala/i,
        );
        assert(clicked, "/ppid should expose Informasi Berkala filter");
      },
    },
    {
      id: "T1-L3",
      feature: "#20 /kontak Official Contact & Map",
      run: async (ctx) => {
        const page = await visitAndCheck(ctx, "/kontak", VIEWPORTS.desktop);
        const info = await page.evaluate(() => {
          const iframe = document.querySelector("main iframe");
          return {
            h1: document.querySelector("h1")?.innerText || "",
            text: document.querySelector("main")?.innerText || "",
            iframeSrc: iframe ? iframe.getAttribute("src") : null,
            iframeTitle: iframe ? iframe.getAttribute("title") : null,
          };
        });
        assert(/kontak|hubungi/i.test(info.h1), "Missing Kontak <h1> on /kontak");
        assert(
          info.text.includes("Wonocolo") && info.text.includes("Sidoarjo"),
          "/kontak missing official school address",
        );
        if (info.iframeSrc !== null) {
          assert(
            info.iframeSrc.startsWith("https://") &&
              Boolean(info.iframeTitle && info.iframeTitle.trim()),
            "/kontak map iframe must have https src and non-empty accessible title",
          );
        }
      },
    },
    {
      id: "T1-L4",
      feature: "#20 /kontak Interactive Link Protocols",
      run: async (ctx) => {
        const page = await visitAndCheck(ctx, "/kontak", VIEWPORTS.desktop);
        const links = await page.evaluate(() =>
          Array.from(document.querySelectorAll("main a")).map((a) => ({
            href: a.getAttribute("href") || "",
            rel: a.getAttribute("rel") || "",
            target: a.getAttribute("target") || "",
          })),
        );
        for (const l of links) {
          assert(l.href.trim().length > 0, "Empty href found on /kontak");
          assert(
            l.href !== "https://wa.me/",
            "Malformed empty WhatsApp link https://wa.me/ found on /kontak",
          );
          if (l.target === "_blank") {
            assert(
              l.rel.includes("noopener"),
              `External target=_blank link ${l.href} missing rel="noopener"`,
            );
          }
        }
      },
    },
    {
      id: "T1-L5",
      feature: "#21 Custom 404 Page",
      run: async (ctx) => {
        const page = ctx.requireBrowser();
        await page.resetState(VIEWPORTS.desktop);
        const nav = await page.goto(`${ctx.baseUrl}/halaman-yang-tidak-ada`);
        assertEqual(nav.status, 404, "Expected HTTP 404 for unknown route");
        const data = await page.evaluate(() => ({
          text: document.body.innerText,
          homeLink: Boolean(document.querySelector('a[href="/"]')),
        }));
        assert(
          /404|tidak ditemukan/i.test(data.text),
          "404 page missing 404 / Halaman Tidak Ditemukan heading",
        );
        assert(data.homeLink, "404 page missing CTA link back to /");
        await checkVisualTokens(page, "T1-L5 404");
      },
    },
    {
      id: "T1-L6",
      feature: "#21 404 Back-to-Home Navigation",
      run: async (ctx) => {
        const page = ctx.requireBrowser();
        await page.resetState(VIEWPORTS.desktop);
        await page.goto(`${ctx.baseUrl}/halaman-yang-tidak-ada`);
        const clicked = await page.clickByText('main a[href="/"], a[href="/"]',
          /beranda|kembali/i,
        );
        assert(clicked, '404 page missing clickable "Kembali ke Beranda" CTA');
        const nextUrl = await page.waitForNavigationChange(
          `${ctx.baseUrl}/halaman-yang-tidak-ada`,
          8000,
        );
        assertEqual(
          new URL(nextUrl).pathname,
          "/",
          "404 CTA must navigate back to /",
        );
      },
    },
  ];
}

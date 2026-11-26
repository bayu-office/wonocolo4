import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import path from "node:path";
import { findBrowserBinary, launchBrowser } from "./lib/browser.mjs";
import { DEFAULT_BASE_URL } from "./lib/config.mjs";
import { fetchPage } from "./lib/http.mjs";
import { getTier1Tests } from "./tiers/tier1-features.mjs";
import { getTier2Tests } from "./tiers/tier2-boundaries.mjs";
import { getTier3Tests } from "./tiers/tier3-pairwise.mjs";
import { getTier4Tests } from "./tiers/tier4-scenarios.mjs";

class SkipError extends Error {
  constructor(message) {
    super(message);
    this.name = "SkipError";
  }
}

function parseCliArgs(argv) {
  const args = {
    tier: "all",
    baseUrl: process.env.BASE_URL || DEFAULT_BASE_URL,
    startServer: process.env.E2E_START_SERVER === "1",
    serverMode: null,
    noBrowser: false,
    allowFallback: false,
    emptyEnv: false,
    filter: null,
    json: false,
  };

  for (const raw of argv) {
    if (raw.startsWith("--tier=")) {
      args.tier = raw.slice("--tier=".length).trim().toLowerCase();
    } else if (raw.startsWith("--base-url=")) {
      args.baseUrl = raw.slice("--base-url=".length).trim();
    } else if (raw === "--start-server") {
      args.startServer = true;
    } else if (raw.startsWith("--server-mode=")) {
      args.serverMode = raw.slice("--server-mode=".length).trim().toLowerCase();
    } else if (raw === "--no-browser") {
      args.noBrowser = true;
    } else if (raw === "--allow-fallback") {
      args.allowFallback = true;
    } else if (raw === "--empty-env") {
      args.emptyEnv = true;
    } else if (raw.startsWith("--filter=")) {
      args.filter = raw.slice("--filter=".length).trim();
    } else if (raw === "--json") {
      args.json = true;
    } else if (raw === "--help" || raw === "-h") {
      printUsage();
      process.exit(0);
    } else {
      throw new Error(`Unknown CLI argument: ${raw}`);
    }
  }

  if (!["1", "2", "3", "4", "all"].includes(args.tier)) {
    throw new Error(
      `Invalid --tier="${args.tier}". Expected 1, 2, 3, 4, or all.`,
    );
  }
  if (args.serverMode && !["start", "dev"].includes(args.serverMode)) {
    throw new Error(
      `Invalid --server-mode="${args.serverMode}". Expected start or dev.`,
    );
  }

  args.baseUrl = new URL(args.baseUrl).origin;
  return args;
}

function printUsage() {
  console.log(
    [
      "Usage: node tests/e2e/run.mjs [options]",
      "",
      "Options:",
      "  --tier=1|2|3|4|all      Select test tier(s) (default: all)",
      "  --base-url=<url>        Target server URL (default: BASE_URL or http://localhost:3000)",
      "  --start-server          Start Next.js if BASE_URL is not already healthy",
      "  --server-mode=start|dev Force Next.js server mode when spawning",
      "  --no-browser            Run HTTP/HTML checks only (skips browser checks)",
      "  --allow-fallback        Allow exit 0 when browser checks are skipped",
      "  --empty-env             Spawn isolated server with unreachable Supabase env",
      "  --filter=<id>           Run only test IDs matching substring (e.g. T1-A or T4-01)",
      "  --json                  Output structured JSON summary to stdout",
    ].join("\n"),
  );
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function killTree(pid) {
  if (!pid) return;
  try {
    if (process.platform === "win32") {
      execFileSync("taskkill", ["/pid", String(pid), "/T", "/F"], {
        stdio: "ignore",
      });
    } else {
      process.kill(pid, "SIGKILL");
    }
  } catch {
    // already exited
  }
}

async function isServerHealthy(baseUrl, timeoutMs = 4000) {
  try {
    const res = await fetch(`${baseUrl}/`, {
      signal: AbortSignal.timeout(timeoutMs),
    });
    return res.status < 500;
  } catch {
    return false;
  }
}

async function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.unref();
    srv.on("error", reject);
    srv.listen(0, "127.0.0.1", () => {
      const addr = srv.address();
      const port = typeof addr === "object" && addr ? addr.port : 0;
      srv.close(() => resolve(port));
    });
  });
}

async function spawnNextServer({
  mode,
  port,
  envOverrides = {},
  timeoutMs = 35000,
}) {
  const isWin = process.platform === "win32";
  const command = isWin ? "cmd.exe" : "npm";
  const args = isWin
    ? ["/c", "npm", "run", mode, "--", "-p", String(port)]
    : ["run", mode, "--", "-p", String(port)];

  let stderrBuf = "";
  const proc = spawn(command, args, {
    cwd: process.cwd(),
    env: {
      ...process.env,
      ...envOverrides,
    },
    stdio: ["ignore", "pipe", "pipe"],
    windowsHide: true,
  });

  proc.stderr?.on("data", (chunk) => {
    stderrBuf += String(chunk);
    if (stderrBuf.length > 4000) {
      stderrBuf = stderrBuf.slice(-4000);
    }
  });

  let exitedEarly = false;
  let exitCode = null;
  proc.on("exit", (code) => {
    exitedEarly = true;
    exitCode = code;
  });

  const targetUrl = `http://127.0.0.1:${port}`;
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (exitedEarly) {
      const lockHint = /lock/i.test(stderrBuf)
        ? " (.next/dev/lock may be held by an external next dev process)"
        : "";
      throw new Error(
        `Spawned "npm run ${mode} -- -p ${port}" exited early (code=${exitCode})${lockHint}: ${stderrBuf.trim().slice(-400)}`,
      );
    }
    if (await isServerHealthy(targetUrl, 1500)) {
      return { baseUrl: targetUrl, proc };
    }
    await sleep(250);
  }

  killTree(proc.pid);
  throw new Error(
    `Timed out waiting ${timeoutMs}ms for Next.js (${mode}) on ${targetUrl}`,
  );
}

function selectTests(tierArg, filterArg) {
  const groups = [];
  if (tierArg === "1" || tierArg === "all") {
    groups.push(...getTier1Tests().map((t) => ({ ...t, tier: 1 })));
  }
  if (tierArg === "2" || tierArg === "all") {
    groups.push(...getTier2Tests().map((t) => ({ ...t, tier: 2 })));
  }
  if (tierArg === "3" || tierArg === "all") {
    groups.push(...getTier3Tests().map((t) => ({ ...t, tier: 3 })));
  }
  if (tierArg === "4" || tierArg === "all") {
    groups.push(...getTier4Tests().map((t) => ({ ...t, tier: 4 })));
  }
  if (filterArg) {
    const f = filterArg.toLowerCase();
    return groups.filter(
      (t) =>
        t.id.toLowerCase().includes(f) || t.feature.toLowerCase().includes(f),
    );
  }
  return groups;
}

async function main() {
  const args = parseCliArgs(process.argv.slice(2));
  const tests = selectTests(args.tier, args.filter);
  if (tests.length === 0) {
    throw new Error(
      `No test cases matched --tier=${args.tier}${args.filter ? ` --filter=${args.filter}` : ""}`,
    );
  }

  const spawnedProcs = [];
  let browserSession = null;
  let emptyEnvUrlPromise = null;

  const cleanup = async () => {
    if (browserSession) {
      await browserSession.close();
      browserSession = null;
    }
    while (spawnedProcs.length > 0) {
      const p = spawnedProcs.pop();
      killTree(p?.pid);
    }
  };

  const onSignal = async () => {
    await cleanup();
    process.exit(130);
  };
  process.on("SIGINT", onSignal);
  process.on("SIGTERM", onSignal);

  try {
    let activeBaseUrl = args.baseUrl;

    if (args.emptyEnv) {
      const freePort = await getFreePort();
      const mode = args.serverMode || "dev";
      if (!args.json) {
        console.log(
          `[E2E] Spawning isolated --empty-env server (${mode}) on port ${freePort}...`,
        );
      }
      const spawned = await spawnNextServer({
        mode,
        port: freePort,
        envOverrides: {
          NEXT_PUBLIC_SUPABASE_URL: "https://invalid-e2e.local",
          NEXT_PUBLIC_SUPABASE_ANON_KEY: "invalid-e2e-anon-key",
        },
      });
      spawnedProcs.push(spawned.proc);
      activeBaseUrl = spawned.baseUrl;
    } else if (args.startServer) {
      const healthy = await isServerHealthy(activeBaseUrl, 3000);
      if (healthy) {
        if (!args.json) {
          console.log(`[E2E] Reusing already-healthy server at ${activeBaseUrl}`);
        }
      } else {
        const parsed = new URL(activeBaseUrl);
        if (!["localhost", "127.0.0.1"].includes(parsed.hostname)) {
          throw new Error(
            `Cannot --start-server for non-local URL ${activeBaseUrl}`,
          );
        }
        const buildExists = fs.existsSync(
          path.join(process.cwd(), ".next", "BUILD_ID"),
        );
        const mode = args.serverMode || (buildExists ? "start" : "dev");
        const port = Number(parsed.port) || 3000;
        if (!args.json) {
          console.log(
            `[E2E] Starting Next.js (${mode}) on port ${port}...`,
          );
        }
        const spawned = await spawnNextServer({ mode, port });
        spawnedProcs.push(spawned.proc);
        activeBaseUrl = spawned.baseUrl;
      }
    } else {
      const healthy = await isServerHealthy(activeBaseUrl, 5000);
      if (!healthy) {
        throw new Error(
          `Target server ${activeBaseUrl} is unreachable. Start the app or pass --start-server.`,
        );
      }
    }

    if (!args.noBrowser) {
      const binary = findBrowserBinary();
      if (!binary) {
        if (!args.allowFallback) {
          throw new Error(
            "No Chromium-family browser binary found (set E2E_BROWSER_PATH or pass --no-browser --allow-fallback).",
          );
        }
        if (!args.json) {
          console.warn(
            "[E2E] Browser binary not found; running HTTP fallback (--allow-fallback).",
          );
        }
      } else {
        browserSession = await launchBrowser();
        if (!args.json) {
          console.log(`[E2E] Headless CDP browser ready: ${binary}`);
        }
      }
    } else if (!args.json) {
      console.log("[E2E] Running in --no-browser mode.");
    }

    const getEmptyEnvBaseUrl = async () => {
      if (args.emptyEnv) return activeBaseUrl;
      if (!emptyEnvUrlPromise) {
        emptyEnvUrlPromise = (async () => {
          const freePort = await getFreePort();
          const spawned = await spawnNextServer({
            mode: "dev",
            port: freePort,
            envOverrides: {
              NEXT_PUBLIC_SUPABASE_URL: "https://invalid-e2e.local",
              NEXT_PUBLIC_SUPABASE_ANON_KEY: "invalid-e2e-anon-key",
            },
          });
          spawnedProcs.push(spawned.proc);
          return spawned.baseUrl;
        })();
      }
      return emptyEnvUrlPromise;
    };

    const ctx = {
      baseUrl: activeBaseUrl,
      isEmptyEnv: args.emptyEnv,
      page: browserSession,
      discoveredSlugs: null,
      hasBrowser: () => Boolean(browserSession),
      requireBrowser: () => {
        if (!browserSession) {
          throw new SkipError("Browser CDP unavailable (--no-browser)");
        }
        return browserSession;
      },
      fetch: (routePath, opts = {}) =>
        fetchPage(opts.baseUrl || activeBaseUrl, routePath, opts),
      getEmptyEnvBaseUrl,
    };

    const results = [];
    const suiteStarted = performance.now();

    for (const tc of tests) {
      const t0 = performance.now();
      let status = "PASS";
      let errorMsg = null;

      try {
        await tc.run(ctx);
      } catch (err) {
        if (err instanceof SkipError) {
          status = "SKIP";
          errorMsg = err.message;
        } else {
          status = "FAIL";
          errorMsg = err instanceof Error ? err.message : String(err);
        }
      }

      const durationMs = Math.round(performance.now() - t0);
      results.push({
        id: tc.id,
        tier: tc.tier,
        feature: tc.feature,
        status,
        durationMs,
        error: errorMsg,
      });

      if (!args.json) {
        const tag =
          status === "PASS" ? "PASS" : status === "SKIP" ? "SKIP" : "FAIL";
        const suffix = errorMsg ? ` — ${errorMsg}` : "";
        console.log(
          `[T${tc.tier}] ${tag} ${tc.id} (${durationMs}ms) ${tc.feature}${suffix}`,
        );
      }
    }

    const totalDurationMs = Math.round(performance.now() - suiteStarted);
    const passed = results.filter((r) => r.status === "PASS").length;
    const failed = results.filter((r) => r.status === "FAIL").length;
    const skipped = results.filter((r) => r.status === "SKIP").length;

    const perTier = {};
    for (const tierNum of [1, 2, 3, 4]) {
      const subset = results.filter((r) => r.tier === tierNum);
      if (subset.length > 0) {
        perTier[`tier${tierNum}`] = {
          total: subset.length,
          passed: subset.filter((r) => r.status === "PASS").length,
          failed: subset.filter((r) => r.status === "FAIL").length,
          skipped: subset.filter((r) => r.status === "SKIP").length,
        };
      }
    }

    const summary = {
      baseUrl: activeBaseUrl,
      browserEnabled: Boolean(browserSession),
      allowFallback: args.allowFallback,
      total: results.length,
      passed,
      failed,
      skipped,
      durationMs: totalDurationMs,
      perTier,
      failures: results.filter((r) => r.status === "FAIL"),
    };

    if (args.json) {
      console.log(JSON.stringify({ summary, results }, null, 2));
    } else {
      console.log("\n=== E2E Suite Summary ===");
      console.log(
        `Target: ${activeBaseUrl} | Browser: ${browserSession ? "CDP" : "none"} | Duration: ${(totalDurationMs / 1000).toFixed(2)}s`,
      );
      console.log(
        `Total: ${results.length} | Passed: ${passed} | Failed: ${failed} | Skipped: ${skipped}`,
      );
      for (const [k, v] of Object.entries(perTier)) {
        console.log(
          `  ${k}: ${v.passed}/${v.total} passed (${v.failed} failed, ${v.skipped} skipped)`,
        );
      }
    }

    const skipBlocked = skipped > 0 && !args.allowFallback;
    if (skipBlocked && !args.json) {
      console.error(
        `Exiting non-zero because ${skipped} browser test(s) were skipped without --allow-fallback.`,
      );
    }

    await cleanup();
    process.exit(failed > 0 || skipBlocked ? 1 : 0);
  } catch (err) {
    await cleanup();
    console.error(
      `[E2E Fatal] ${err instanceof Error ? err.message : String(err)}`,
    );
    process.exit(1);
  }
}

main();

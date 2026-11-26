import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const DEFAULT_BROWSER_CANDIDATES = [
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  path.join(
    process.env.LOCALAPPDATA || "",
    "Google\\Chrome\\Application\\chrome.exe",
  ),
  "C:\\Program Files\\BraveSoftware\\Brave-Browser\\Application\\brave.exe",
];

export function findBrowserBinary() {
  const override = process.env.E2E_BROWSER_PATH;
  if (override && fs.existsSync(override)) {
    return override;
  }
  for (const candidate of DEFAULT_BROWSER_CANDIDATES) {
    if (candidate && fs.existsSync(candidate)) {
      return candidate;
    }
  }
  return null;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function waitForDevToolsPort(userDataDir, timeoutMs = 10000) {
  const portFile = path.join(userDataDir, "DevToolsActivePort");
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (fs.existsSync(portFile)) {
      const content = fs.readFileSync(portFile, "utf8").trim();
      const [portLine] = content.split(/\r?\n/);
      const port = Number(portLine);
      if (Number.isInteger(port) && port > 0) {
        return port;
      }
    }
    await sleep(100);
  }
  throw new Error(`Timed out waiting for DevToolsActivePort in ${userDataDir}`);
}

async function waitForPageTarget(port, timeoutMs = 8000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/list`, {
        signal: AbortSignal.timeout(2000),
      });
      if (res.ok) {
        const targets = await res.json();
        const page = targets.find(
          (t) => t.type === "page" && typeof t.webSocketDebuggerUrl === "string",
        );
        if (page) return page;
      }
    } catch {
      // retry until timeout
    }
    await sleep(100);
  }
  throw new Error(`Timed out waiting for CDP page target on port ${port}`);
}

function killProcessTree(pid) {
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
    // process already exited
  }
}

function removeDirWithRetry(dirPath) {
  if (!dirPath || !fs.existsSync(dirPath)) return;
  for (let attempt = 0; attempt < 6; attempt += 1) {
    try {
      fs.rmSync(dirPath, { recursive: true, force: true });
      return;
    } catch {
      const until = Date.now() + 120;
      while (Date.now() < until) {
        // brief synchronous wait on Windows handle release
      }
    }
  }
}

class CdpSession {
  constructor(ws, proc, userDataDir, binaryPath) {
    this.ws = ws;
    this.proc = proc;
    this.userDataDir = userDataDir;
    this.binaryPath = binaryPath;
    this.nextId = 1;
    this.pending = new Map();
    this.eventListeners = new Map();
    this.closed = false;

    this.consoleErrors = [];
    this.exceptions = [];
    this.responses = [];
    this.loadingFailed = [];

    this.ws.addEventListener("message", (event) => {
      let msg;
      try {
        msg = JSON.parse(String(event.data));
      } catch {
        return;
      }
      if (typeof msg.id === "number") {
        const entry = this.pending.get(msg.id);
        if (entry) {
          this.pending.delete(msg.id);
          clearTimeout(entry.timer);
          if (msg.error) {
            entry.reject(
              new Error(`CDP ${entry.method} error: ${msg.error.message}`),
            );
          } else {
            entry.resolve(msg.result);
          }
        }
        return;
      }
      if (msg.method) {
        this.#handleEvent(msg.method, msg.params || {});
      }
    });

    this.ws.addEventListener("close", () => {
      for (const [, entry] of this.pending) {
        clearTimeout(entry.timer);
        entry.reject(new Error("CDP WebSocket closed"));
      }
      this.pending.clear();
    });
  }

  #handleEvent(method, params) {
    if (method === "Runtime.consoleAPICalled" && params.type === "error") {
      const text = (params.args || [])
        .map((a) => a.value ?? a.description ?? a.type)
        .join(" ");
      this.consoleErrors.push(text);
    } else if (method === "Runtime.exceptionThrown") {
      const details = params.exceptionDetails || {};
      const msg =
        details.exception?.description ||
        details.text ||
        "Uncaught runtime exception";
      this.exceptions.push(msg);
    } else if (method === "Network.responseReceived") {
      const resp = params.response || {};
      this.responses.push({
        requestId: params.requestId,
        type: params.type,
        url: resp.url || "",
        status: resp.status ?? 0,
      });
    } else if (method === "Network.loadingFailed") {
      if (!params.canceled) {
        this.loadingFailed.push({
          requestId: params.requestId,
          type: params.type,
          errorText: params.errorText || "loadingFailed",
        });
      }
    }

    const listeners = this.eventListeners.get(method);
    if (listeners) {
      for (const fn of listeners) {
        fn(params);
      }
    }
  }

  on(method, fn) {
    if (!this.eventListeners.has(method)) {
      this.eventListeners.set(method, new Set());
    }
    this.eventListeners.get(method).add(fn);
    return () => {
      this.eventListeners.get(method)?.delete(fn);
    };
  }

  send(method, params = {}, timeoutMs = 15000) {
    if (this.closed) {
      return Promise.reject(new Error("CDP session already closed"));
    }
    const id = this.nextId;
    this.nextId += 1;

    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error(`CDP ${method} timed out after ${timeoutMs}ms`));
      }, timeoutMs);
      this.pending.set(id, { resolve, reject, timer, method });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async init() {
    await this.send("Page.enable");
    await this.send("Runtime.enable");
    await this.send("Network.enable");
    await this.setViewport({ width: 1280, height: 800, mobile: false });
  }

  clearDiagnostics() {
    this.consoleErrors = [];
    this.exceptions = [];
    this.responses = [];
    this.loadingFailed = [];
  }

  getDiagnostics(baseOrigin = "") {
    const failedSubresources = this.responses.filter((r) => {
      if (r.type === "Document") return false;
      if (r.status < 400) return false;
      if (r.url.includes("/_next/image")) return true;
      if (baseOrigin && r.url.startsWith(baseOrigin)) return true;
      return r.status >= 500;
    });

    return {
      consoleErrors: [...this.consoleErrors],
      exceptions: [...this.exceptions],
      failedSubresources,
      loadingFailed: [...this.loadingFailed],
      responses: [...this.responses],
    };
  }

  async setViewport({ width, height, mobile = width < 768 }) {
    await this.send("Emulation.setDeviceMetricsOverride", {
      width,
      height,
      deviceScaleFactor: 1,
      mobile,
    });
    await this.evaluate(
      "new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))",
    );
  }

  async setReducedMotion(enabled) {
    await this.send("Emulation.setEmulatedMedia", {
      features: enabled
        ? [{ name: "prefers-reduced-motion", value: "reduce" }]
        : [],
    });
    await this.evaluate(
      "new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))",
    );
  }

  async resetState(viewport = { width: 1280, height: 800, mobile: false }) {
    await this.setReducedMotion(false);
    await this.setViewport(viewport);
    this.clearDiagnostics();
  }

  async goto(url, options = {}) {
    const timeoutMs = options.timeoutMs ?? 15000;
    const waitSettleMs = options.waitSettleMs ?? 180;
    this.clearDiagnostics();

    let resolveLoad;
    const loadPromise = new Promise((resolve) => {
      resolveLoad = resolve;
    });
    const unsubscribe = this.on("Page.loadEventFired", () => {
      unsubscribe();
      resolveLoad();
    });

    const navResult = await this.send("Page.navigate", { url }, timeoutMs);
    if (navResult?.errorText) {
      unsubscribe();
      throw new Error(`Navigation to ${url} failed: ${navResult.errorText}`);
    }

    await Promise.race([
      loadPromise,
      sleep(timeoutMs).then(() => {
        unsubscribe();
      }),
    ]);

    await this.evaluate(`(async () => {
      const deadline = Date.now() + 5000;
      while (document.readyState !== 'complete' && Date.now() < deadline) {
        await new Promise(r => setTimeout(r, 40));
      }
      if (document.fonts && document.fonts.ready) {
        await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 2500))]);
      }
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    })()`);

    if (waitSettleMs > 0) {
      await sleep(waitSettleMs);
    }

    const docResponses = this.responses.filter((r) => r.type === "Document");
    const lastDoc = docResponses[docResponses.length - 1];
    const currentUrl = await this.evaluate("window.location.href");
    const origin = url.startsWith("http") ? new URL(url).origin : "";

    return {
      status: lastDoc?.status ?? 200,
      url: currentUrl,
      diagnostics: this.getDiagnostics(origin),
    };
  }

  async evaluate(expressionOrFn, ...args) {
    if (typeof expressionOrFn === "function") {
      return this.evaluateFn(expressionOrFn, ...args);
    }
    const result = await this.send("Runtime.evaluate", {
      expression: expressionOrFn,
      awaitPromise: true,
      returnByValue: true,
    });
    if (result?.exceptionDetails) {
      const msg =
        result.exceptionDetails.exception?.description ||
        result.exceptionDetails.text ||
        "Runtime.evaluate exception";
      throw new Error(msg);
    }
    return result?.result?.value;
  }

  async evaluateFn(fn, ...args) {
    const serializedArgs = args
      .map((a) => (a === undefined ? "undefined" : JSON.stringify(a)))
      .join(", ");
    return this.evaluate(`(${fn.toString()})(${serializedArgs})`);
  }

  async pressKey(key, options = {}) {
    const shift = Boolean(options.shift);
    const keyMap = {
      Tab: { code: "Tab", vk: 9 },
      Enter: { code: "Enter", vk: 13 },
      Escape: { code: "Escape", vk: 27 },
      ArrowDown: { code: "ArrowDown", vk: 40 },
      ArrowUp: { code: "ArrowUp", vk: 38 },
    };
    const meta = keyMap[key] || { code: key, vk: 0 };
    const modifiers = shift ? 8 : 0;

    await this.send("Input.dispatchKeyEvent", {
      type: "rawKeyDown",
      key,
      code: meta.code,
      windowsVirtualKeyCode: meta.vk,
      nativeVirtualKeyCode: meta.vk,
      modifiers,
    });
    await this.send("Input.dispatchKeyEvent", {
      type: "keyUp",
      key,
      code: meta.code,
      windowsVirtualKeyCode: meta.vk,
      nativeVirtualKeyCode: meta.vk,
      modifiers,
    });
    await sleep(60);
  }

  async clickPoint(x, y) {
    await this.send("Input.dispatchMouseEvent", {
      type: "mouseMoved",
      x,
      y,
    });
    await this.send("Input.dispatchMouseEvent", {
      type: "mousePressed",
      x,
      y,
      button: "left",
      clickCount: 1,
    });
    await this.send("Input.dispatchMouseEvent", {
      type: "mouseReleased",
      x,
      y,
      button: "left",
      clickCount: 1,
    });
    await sleep(120);
  }

  async clickSelector(selector) {
    const coords = await this.evaluateFn((sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      el.scrollIntoView({
        block: "center",
        inline: "center",
        behavior: "instant",
      });
      const rect = el.getBoundingClientRect();
      return {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
        width: rect.width,
        height: rect.height,
      };
    }, selector);

    if (!coords) {
      throw new Error(`clickSelector: element not found for "${selector}"`);
    }
    if (coords.width <= 0 || coords.height <= 0) {
      throw new Error(`clickSelector: element "${selector}" has zero bounding box`);
    }
    await this.clickPoint(coords.x, coords.y);
  }

  async hoverByText(selector, pattern) {
    const coords = await this.evaluateFn(
      (sel, patSource, patFlags) => {
        const re = new RegExp(patSource, patFlags);
        for (const el of Array.from(document.querySelectorAll(sel))) {
          const cs = getComputedStyle(el);
          if (cs.display === "none" || cs.visibility === "hidden") continue;
          const txt = (
            el.getAttribute("aria-label") ||
            el.textContent ||
            ""
          ).trim();
          if (!re.test(txt)) continue;
          el.scrollIntoView({
            block: "center",
            inline: "center",
            behavior: "instant",
          });
          const r = el.getBoundingClientRect();
          if (r.width > 0 && r.height > 0) {
            return { x: r.left + r.width / 2, y: r.top + r.height / 2, txt };
          }
        }
        return null;
      },
      selector,
      pattern.source,
      pattern.flags,
    );
    if (!coords) return null;
    await this.send("Input.dispatchMouseEvent", {
      type: "mouseMoved",
      x: coords.x,
      y: coords.y,
    });
    await sleep(120);
    return coords.txt;
  }

  async clickByText(selector, pattern) {
    const coords = await this.evaluateFn(
      (sel, patSource, patFlags) => {
        const re = new RegExp(patSource, patFlags);
        for (const el of Array.from(document.querySelectorAll(sel))) {
          const cs = getComputedStyle(el);
          if (cs.display === "none" || cs.visibility === "hidden") continue;
          const txt = (
            el.getAttribute("aria-label") ||
            el.textContent ||
            ""
          ).trim();
          if (!re.test(txt)) continue;
          el.scrollIntoView({
            block: "center",
            inline: "center",
            behavior: "instant",
          });
          const r = el.getBoundingClientRect();
          if (r.width > 0 && r.height > 0) {
            return { x: r.left + r.width / 2, y: r.top + r.height / 2, txt };
          }
        }
        return null;
      },
      selector,
      pattern.source,
      pattern.flags,
    );
    if (!coords) return null;
    await this.clickPoint(coords.x, coords.y);
    return coords.txt;
  }

  async fillInput(selector, value) {
    const ok = await this.evaluateFn(
      (sel, val) => {
        const el = document.querySelector(sel);
        if (!el) return false;
        el.focus();
        const proto =
          el instanceof HTMLTextAreaElement
            ? HTMLTextAreaElement.prototype
            : HTMLInputElement.prototype;
        const descriptor = Object.getOwnPropertyDescriptor(proto, "value");
        if (descriptor && descriptor.set) {
          descriptor.set.call(el, val);
        } else {
          el.value = val;
        }
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
        return true;
      },
      selector,
      value,
    );
    if (!ok) {
      throw new Error(`fillInput: input not found for "${selector}"`);
    }
    await sleep(80);
  }

  async selectOption(selector, value) {
    const ok = await this.evaluateFn(
      (sel, val) => {
        const el = document.querySelector(sel);
        if (!el) return false;
        el.focus();
        const descriptor = Object.getOwnPropertyDescriptor(
          HTMLSelectElement.prototype,
          "value",
        );
        if (descriptor && descriptor.set) {
          descriptor.set.call(el, val);
        } else {
          el.value = val;
        }
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
        return true;
      },
      selector,
      value,
    );
    if (!ok) {
      throw new Error(`selectOption: select not found for "${selector}"`);
    }
    await sleep(80);
  }

  async waitForNavigationChange(previousUrl, timeoutMs = 8000) {
    const deadline = Date.now() + timeoutMs;
    while (Date.now() < deadline) {
      const current = await this.evaluate("window.location.href");
      if (current && current !== previousUrl) {
        await this.evaluate(
          "new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))",
        );
        await sleep(200);
        return current;
      }
      await sleep(80);
    }
    throw new Error(
      `Timed out waiting for navigation away from ${previousUrl}`,
    );
  }

  async scrollToBottomAndWaitImages(timeoutMs = 5000) {
    await this.evaluateFn(async (maxWait) => {
      const totalHeight = Math.max(
        document.body.scrollHeight,
        document.documentElement.scrollHeight,
      );
      const step = Math.max(300, Math.floor(window.innerHeight * 0.8));
      for (let y = 0; y <= totalHeight; y += step) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 60));
      }
      window.scrollTo(0, 0);

      const deadline = Date.now() + maxWait;
      while (Date.now() < deadline) {
        const imgs = Array.from(document.querySelectorAll("img"));
        const visibleImgs = imgs.filter((img) => {
          const r = img.getBoundingClientRect();
          return r.width > 0 && r.height > 0;
        });
        const pending = visibleImgs.some((img) => !img.complete);
        if (!pending) break;
        await new Promise((r) => setTimeout(r, 80));
      }
    }, timeoutMs);
  }

  async close() {
    if (this.closed) return;
    this.closed = true;
    try {
      this.ws.close();
    } catch {
      // ignore ws close error
    }
    killProcessTree(this.proc?.pid);
    await sleep(150);
    removeDirWithRetry(this.userDataDir);
  }
}

export async function launchBrowser() {
  const binaryPath = findBrowserBinary();
  if (!binaryPath) {
    throw new Error(
      "No Chromium-family browser (msedge/chrome/brave) found; set E2E_BROWSER_PATH or pass --no-browser --allow-fallback",
    );
  }

  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), "sdn4-e2e-"));
  const proc = spawn(
    binaryPath,
    [
      "--headless=new",
      "--disable-gpu",
      "--no-first-run",
      "--no-default-browser-check",
      "--disable-extensions",
      "--disable-background-networking",
      "--remote-debugging-port=0",
      `--user-data-dir=${userDataDir}`,
      "about:blank",
    ],
    {
      stdio: "ignore",
      windowsHide: true,
    },
  );

  try {
    const port = await waitForDevToolsPort(userDataDir, 10000);
    const target = await waitForPageTarget(port, 8000);

    const ws = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        reject(new Error("Timed out connecting to CDP WebSocket"));
      }, 6000);
      ws.addEventListener("open", () => {
        clearTimeout(timer);
        resolve();
      });
      ws.addEventListener("error", () => {
        clearTimeout(timer);
        reject(new Error("CDP WebSocket connection error"));
      });
    });

    const session = new CdpSession(ws, proc, userDataDir, binaryPath);
    await session.init();
    return session;
  } catch (err) {
    killProcessTree(proc.pid);
    removeDirWithRetry(userDataDir);
    throw err;
  }
}

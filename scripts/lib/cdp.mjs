// Minimal Chrome DevTools Protocol client for the scripts that need a browser.
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const BROWSER =
  process.env.BROWSER_PATH ?? "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function connect(url) {
  const socket = new WebSocket(url);
  await new Promise((resolve, reject) => {
    socket.addEventListener("open", resolve, { once: true });
    socket.addEventListener("error", reject, { once: true });
  });
  let nextId = 0;
  const pending = new Map();
  const listeners = new Map();
  socket.addEventListener("message", (event) => {
    const message = JSON.parse(event.data);
    if (message.id !== undefined) {
      const entry = pending.get(message.id);
      pending.delete(message.id);
      if (!entry) return;
      if (message.error) entry.reject(new Error(`${entry.method}: ${message.error.message}`));
      else entry.resolve(message.result);
      return;
    }
    for (const listener of listeners.get(message.method) ?? []) listener(message.params);
  });
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = ++nextId;
      pending.set(id, { resolve, reject, method });
      socket.send(JSON.stringify({ id, method, params }));
    });
  const off = (method, listener) =>
    listeners.set(method, (listeners.get(method) ?? []).filter((l) => l !== listener));
  const on = (method, listener) => listeners.set(method, [...(listeners.get(method) ?? []), listener]);
  const once = (method, timeout = 30000) =>
    new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        off(method, listener);
        reject(new Error(`timed out waiting for ${method}`));
      }, timeout);
      const listener = (params) => {
        clearTimeout(timer);
        off(method, listener);
        resolve(params);
      };
      on(method, listener);
    });
  const evaluate = async (expression) => {
    const result = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
    if (result.exceptionDetails) {
      throw new Error(result.exceptionDetails.exception?.description ?? result.exceptionDetails.text);
    }
    return result.result.value;
  };
  return { send, on, once, evaluate };
}

/** The source of an in-page function, called with these arguments. */
export const call = (fn, ...args) =>
  `(${fn.toString()})(${args.map((arg) => JSON.stringify(arg)).join(",")})`;

export const resize = (page, { width, height, mobile = false }) =>
  page.send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile });

/** Whether React has taken over the page. Every page has a theme button. */
function isReady() {
  const button = document.querySelector("[data-theme-toggle]");
  return (
    document.readyState === "complete" &&
    button !== null &&
    Object.keys(button).some((key) => key.startsWith("__reactProps"))
  );
}

/** Opens an address and waits until the page can be used. */
export async function visit(page, url) {
  // From a blank page, so an address that only differs in its #hash still loads.
  await page.send("Page.navigate", { url: "about:blank" });
  await page.send("Page.navigate", { url });
  const started = Date.now();
  // Asking fails for a moment while one document replaces the other.
  while (!(await page.evaluate(call(isReady)).catch(() => false))) {
    if (Date.now() - started > 30000) throw new Error(`${url} did not become ready`);
    await sleep(25);
  }
  await page.evaluate("document.fonts.ready.then(() => true)");
  await sleep(150); // effects
}

/**
 * Works through the jobs in several windows side by side. A window takes the
 * next job when it is done with one, so put the longest first.
 */
export async function inWindows(browser, count, jobs, prepare) {
  const queue = [...jobs];
  await Promise.all(
    Array.from({ length: count }, async () => {
      const page = await connect(await browser.openPage());
      await page.send("Page.enable");
      await page.send("Emulation.setFocusEmulationEnabled", { enabled: true });
      await prepare(page);
      for (let job; (job = queue.shift()); ) await job(page);
    })
  );
}

/**
 * Starts a headless browser with its GPU enabled, because software rendering
 * would distort every timing measured. Returns the first page's DevTools URL,
 * openPage() for more of them, and a close() that cleans up.
 */
export async function launch(prefix = "cdp-") {
  if (!existsSync(BROWSER)) {
    throw new Error(`No browser at ${BROWSER}. Set BROWSER_PATH to a Chromium-based browser.`);
  }
  const profile = mkdtempSync(join(tmpdir(), prefix));
  const proc = spawn(
    BROWSER,
    [
      "--headless=new",
      "--no-first-run",
      "--no-default-browser-check",
      "--hide-scrollbars",
      `--user-data-dir=${profile}`,
      "--remote-debugging-port=0",
      "about:blank"
    ],
    { stdio: "ignore" }
  );
  let port = "";
  for (let attempt = 0; attempt < 80 && !port; attempt++) {
    try {
      port = readFileSync(join(profile, "DevToolsActivePort"), "utf8").split("\n")[0].trim();
    } catch {
      // not written yet
    }
    if (!port) await sleep(250);
  }
  if (!port) {
    proc.kill();
    throw new Error("the browser never opened a DevTools port");
  }
  const version = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json();
  const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const page = targets.find((target) => target.type === "page");

  const control = await connect(version.webSocketDebuggerUrl);

  /**
   * In a window of its own, because a tab in the background stops painting, and
   * with its own storage, so pages side by side do not share a theme.
   */
  const openPage = async () => {
    const { browserContextId } = await control.send("Target.createBrowserContext");
    const { targetId } = await control.send("Target.createTarget", {
      url: "about:blank",
      newWindow: true,
      browserContextId
    });
    return `ws://127.0.0.1:${port}/devtools/page/${targetId}`;
  };

  const close = async () => {
    control.send("Browser.close").catch(() => {}); // it may already be gone
    await sleep(1000);
    if (proc.exitCode === null) proc.kill();
    try {
      rmSync(profile, { recursive: true, force: true });
    } catch {
      // Windows can hold the profile briefly after exit; it lives in the OS temp dir.
    }
  };

  return { pageUrl: page.webSocketDebuggerUrl, openPage, close };
}

// Run against a local Next server and a dedicated headless Chrome with --remote-debugging-port=9227.
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";

const endpoint = process.env.CHROME_CDP ?? "http://127.0.0.1:9227";
const base = process.env.LAB_URL ?? "http://localhost:3000";
const reduced = process.env.LAB_REDUCED_MOTION !== "off";
const artifactDir = process.env.LOCALAPPDATA
  ? join(process.env.LOCALAPPDATA, "Temp", "opencode")
  : tmpdir();
await mkdir(artifactDir, { recursive: true });
const { webSocketDebuggerUrl } = await (await fetch(`${endpoint}/json/version`)).json();
const socket = new WebSocket(webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  socket.addEventListener("open", resolve, { once: true });
  socket.addEventListener("error", reject, { once: true });
});
let id = 0;
const pending = new Map();
const faults = [];
const downloads = [];
let sessionId;
socket.addEventListener("message", ({ data }) => {
  const event = JSON.parse(data);
  if (event.id) {
    const waiter = pending.get(event.id);
    pending.delete(event.id);
    event.error ? waiter.reject(new Error(event.error.message)) : waiter.resolve(event.result);
  }
  if (event.method === "Runtime.exceptionThrown") faults.push(event.params.exceptionDetails.text);
  if (event.method === "Runtime.consoleAPICalled" && event.params.type === "error") {
    faults.push(event.params.args.map((arg) => arg.value ?? arg.description).join(" "));
  }
  if (event.method === "Log.entryAdded" && event.params.entry.level === "error") faults.push(event.params.entry.text);
  if (event.method === "Network.responseReceived" && event.params.response.status >= 400) faults.push(`${event.params.response.status} ${event.params.response.url}`);
  if (event.method === "Page.downloadWillBegin" || event.method === "Browser.downloadWillBegin") downloads.push(event.params.suggestedFilename);
});
function send(method, params = {}, session = sessionId) {
  const command = ++id;
  return new Promise((resolve, reject) => {
    pending.set(command, { resolve, reject });
    socket.send(JSON.stringify({ id: command, method, params, ...(session ? { sessionId: session } : {}) }));
  });
}
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function evaluate(expression) {
  const result = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
  return result.result.value;
}
async function until(expression) {
  for (let i = 0; i < 200; i++) {
    if (await evaluate(`!!(${expression})`)) return;
    await delay(120);
  }
  throw new Error(`Timed out: ${expression}`);
}
async function visit(path, width) {
  await send("Emulation.setDeviceMetricsOverride", { width, height: width === 390 ? 844 : 900, deviceScaleFactor: 1, mobile: width === 390 });
  await send("Page.navigate", { url: `${base}${path}` });
  await until(`document.readyState === "complete" && !!document.querySelector("#main-content")`);
  if (!reduced) await until(`!document.querySelector("[aria-label='Loading Polite Chaos']")`);
  await delay(350);
  const check = await evaluate(`({
    route: location.pathname, overflow: document.documentElement.scrollWidth > innerWidth + 2,
    accent: getComputedStyle(document.documentElement).getPropertyValue("--accent").trim(),
    error: document.body.innerText.includes("Application error"),
    assets: [...document.images].filter(image => image.complete && !image.naturalWidth).map(image => image.src)
  })`);
  assert.equal(check.route, path.split("?")[0], `Route ${path}`);
  assert.equal(check.overflow, false, `Overflow ${path} @ ${width}`);
  assert.equal(check.error, false, `App error ${path}`);
  assert.deepEqual(check.assets, [], `Broken images ${path}`);
  console.log("OK", width, path, check.accent);
}
const { targetId } = await send("Target.createTarget", { url: "about:blank" }, null);
({ sessionId } = await send("Target.attachToTarget", { targetId, flatten: true }, null));
try {
  await Promise.all(["Page.enable", "Runtime.enable", "Log.enable", "Network.enable"].map((method) => send(method)));
  await send("Browser.setDownloadBehavior", {
    behavior: "allow", downloadPath: artifactDir, eventsEnabled: true,
  }, null);
  await send("Browser.grantPermissions", {
    origin: base, permissions: ["clipboardReadWrite", "clipboardSanitizedWrite"],
  }, null);
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: reduced ? "reduce" : "no-preference" }] });
  for (const width of [1440, 390]) {
    for (const path of ["/", "/work", "/work/citychild", "/work/gunmetal-dream", "/studio", "/stories", "/contact"]) {
      await visit(path, width);
      if (reduced && width === 1440 && ["/work", "/work/citychild", "/studio", "/contact"].includes(path)) {
        await evaluate(`[...document.querySelectorAll("header button")].find(b => b.textContent.trim() === "LAB").click()`);
        const label = ({ "/work": "Inspect Manila Folder Fan recipe", "/work/citychild": "Inspect Sticker Scatter recipe", "/studio": "Inspect Ticker Marquee recipe", "/contact": "Inspect DVD Morph Physics recipe" })[path];
        await until(`!!document.querySelector(${JSON.stringify(`[aria-label='${label}']`)})`);
        await evaluate(`[...document.querySelectorAll("header button")].find(b => b.textContent.trim() === "INSPECT ON").click()`);
      }
      if (reduced && width === 1440 && path === "/work/citychild") {
        await evaluate(`[...document.querySelectorAll("button")].find(b => b.textContent === "Organic Wave").click()`);
        await until(`document.querySelector("[aria-label='Organic Wave motion recipe']")`);
        await send("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
      }
      if (path === "/stories") assert.equal(await evaluate(`!!document.querySelector("header [data-lab-controls]")`), false, "Stories remains unobstructed");
      if (path === "/") {
        const screenshot = await send("Page.captureScreenshot", { format: "png" });
        const file = join(artifactDir, `polite-chaos-${width}.png`);
        await writeFile(file, Buffer.from(screenshot.data, "base64"));
        console.log("Screenshot", file);
      }
    }
  }
  if (!reduced) {
    await visit("/contact", 390);
    await evaluate(`[...document.querySelectorAll("button")].find(b => b.textContent.includes("DROP GRAVITY")).click()`);
    await until(`document.querySelectorAll("[aria-label^='Drag sticker']").length === 10`);
    const position = await evaluate(`document.querySelector("[aria-label='Drag sticker 1']").style.transform`);
    await delay(350);
    assert.notEqual(await evaluate(`document.querySelector("[aria-label='Drag sticker 1']").style.transform`), position, "Gravity animates on each frame");
    await evaluate(`[...document.querySelectorAll("button")].find(b => b.textContent.includes("RESET BOUNCE")).click()`);
    await until(`!document.querySelector("[aria-label^='Drag sticker']")`);
    assert.deepEqual(faults, [], "Browser errors with motion enabled");
    console.log("All motion-enabled route checks passed");
    process.exitCode = 0;
  } else {
  await visit("/?accent=blue", 390);
  await until(`getComputedStyle(document.documentElement).getPropertyValue("--accent").trim().toLowerCase() === "#2434c8"`);
  assert.equal(await evaluate(`getComputedStyle(document.querySelector("[aria-hidden='true'] svg path[fill^='var']") ?? document.querySelector("svg path[fill^='var']")).fill`), "rgb(36, 52, 200)");
  await evaluate(`document.querySelector("#site-menu") && [...document.querySelectorAll("button")].find(b => b.textContent.trim() === "MENU").click()`);
  await until(`document.querySelector("#site-menu").style.visibility === "visible"`);
  assert.equal(await evaluate(`document.querySelector("#site-menu").scrollWidth <= innerWidth + 2`), true, "Mobile menu overflow");
  await delay(450);
  await evaluate(`[...document.querySelectorAll("#site-menu button")].find(b => b.getAttribute("aria-label") === "Enable sound effects").click()`);
  assert.equal(await evaluate(`localStorage.getItem("polite-sfx")`), "on");
  await evaluate(`[...document.querySelectorAll("#site-menu button")].find(b => b.getAttribute("aria-label") === "Mute sound effects").click()`);
  assert.equal(await evaluate(`localStorage.getItem("polite-sfx")`), "off");
  {
    const screenshot = await send("Page.captureScreenshot", { format: "png" });
    await writeFile(join(artifactDir, "polite-chaos-menu-390.png"), Buffer.from(screenshot.data, "base64"));
  }
  await evaluate(`[...document.querySelectorAll("#site-menu button")].find(b => b.getAttribute("aria-label") === "Set mint accent").click()`);
  await until(`getComputedStyle(document.documentElement).getPropertyValue("--accent").trim().toLowerCase() === "#00c896"`);
  await evaluate(`[...document.querySelectorAll("#site-menu button")].find(b => b.getAttribute("aria-label") === "Set lime accent").click()`);
  await until(`getComputedStyle(document.documentElement).getPropertyValue("--accent-ink").trim().toLowerCase() === "#141211"`);
  await evaluate(`[...document.querySelectorAll("#site-menu button")].find(b => b.getAttribute("aria-label") === "Set mint accent").click()`);
  await evaluate(`[...document.querySelectorAll("#site-menu button")].find(b => b.textContent.includes("COPY THEME URL")).click()`);
  await until(`document.querySelector("#site-menu").innerText.includes("LINK COPIED!")`);
  assert.match(await evaluate(`navigator.clipboard.readText()`), /[?&]accent=mint/);
  await send("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
  await evaluate(`[...document.querySelectorAll("button")].find(b => b.textContent.trim() === "LAB" && getComputedStyle(b).display !== "none").click()`);
  await until(`document.querySelector("[data-lab-target]")`);
  await evaluate(`document.querySelector("[aria-label='Inspect Pinned Showreel recipe']").click()`);
  await until(`document.querySelector("[aria-label='Pinned Showreel motion recipe']")`);
  const oldCurve = await evaluate(`document.querySelector("[aria-label^='power3.inOut easing curve'] path:nth-of-type(2)").getAttribute("d")`);
  await evaluate(`{ const input = document.querySelector("[aria-label='Motion duration']"); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(input, "1.2"); input.dispatchEvent(new Event("input", { bubbles: true })); }`);
  await evaluate(`[...document.querySelectorAll("[aria-label='Pinned Showreel motion recipe'] button")].find(b => b.textContent === "expo.out").click()`);
  assert.match(await evaluate(`document.querySelector("pre").textContent`), /expo\.out.*1\.20|1\.20.*expo\.out/s);
  assert.notEqual(await evaluate(`document.querySelector("[aria-label^='expo.out easing curve'] path:nth-of-type(2)").getAttribute("d")`), oldCurve);
  await evaluate(`[...document.querySelectorAll("[role=tab]")].find(b => b.textContent === "CSS").click()`);
  assert.match(await evaluate(`document.querySelector("pre").textContent`), /cubic-bezier[\s\S]*1\.20|1\.20[\s\S]*cubic-bezier/);
  await evaluate(`[...document.querySelectorAll("[role=tab]")].find(b => b.textContent === "AI Prompt").click()`);
  assert.match(await evaluate(`document.querySelector("pre").textContent`), /Pinned Showreel[\s\S]*1\.20s[\s\S]*mint/);
  await evaluate(`[...document.querySelectorAll("[aria-label='Pinned Showreel motion recipe'] button")].find(b => b.textContent.includes("COPY AI PROMPT")).click()`);
  await until(`document.querySelector("[aria-label='Pinned Showreel motion recipe']").innerText.includes("COPIED!")`);
  await send("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
  await send("Input.dispatchKeyEvent", { type: "keyDown", key: "k", code: "KeyK", modifiers: 2, windowsVirtualKeyCode: 75 });
  await until(`document.querySelector("[aria-label='Command palette']")`);
  await evaluate(`document.querySelector("[aria-label='Search commands']").value = "gravity"; document.querySelector("[aria-label='Search commands']").dispatchEvent(new Event("input", { bubbles: true }));`);
  await delay(150);
  assert.match(await evaluate(`document.querySelector("[role=listbox]").innerText`), /Gravity/i);
  await send("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
  await evaluate(`[...document.querySelectorAll("button")].find(b => b.textContent.includes("ENTER ARCADE")).click()`);
  await until(`document.querySelector("#polite-arcade")`);
  await evaluate(`[...document.querySelectorAll("#polite-arcade button")].find(b => b.textContent === "START GAME").click()`);
  await until(`document.querySelector("[aria-label='Hit sticker'],[aria-label^='Hit bonus sticker']")`);
  await evaluate(`document.querySelector("[aria-label='Hit sticker'],[aria-label^='Hit bonus sticker']").click()`);
  assert.match(await evaluate(`document.querySelector("#polite-arcade").innerText`), /SCORE [1-9]/);
  await evaluate(`[...document.querySelectorAll("#polite-arcade button")].find(b => b.textContent === "GUESS THE EASING").click()`);
  await evaluate(`[...document.querySelectorAll("#polite-arcade button")].find(b => b.textContent === "linear").click()`);
  assert.equal(await evaluate(`!!document.querySelector("[aria-label^='Revealed']")`), true);
  for (let round = 0; round < 5; round++) {
    await evaluate(`[...document.querySelectorAll("#polite-arcade button")].find(b => b.textContent === (document.querySelector("#polite-arcade").textContent.includes("NEXT ROUND") ? "NEXT ROUND" : "SEE RESULTS")).click()`);
    if (round < 4) await evaluate(`[...document.querySelectorAll("#polite-arcade button")].find(b => b.textContent === "linear").click()`);
  }
  assert.match(await evaluate(`document.querySelector("#polite-arcade").innerText`), /\/ 5 CURVES CORRECT/);
  await evaluate(`[...document.querySelectorAll("#polite-arcade button")].find(b => b.textContent === "STICKER RUSH").click()`);
  await evaluate(`[...document.querySelectorAll("#polite-arcade button")].find(b => b.textContent === "START GAME").click()`);
  await until(`document.querySelector("#polite-arcade").textContent.includes("DOWNLOAD SCORE CARD")`);
  await evaluate(`[...document.querySelectorAll("#polite-arcade button")].find(b => b.textContent.includes("DOWNLOAD SCORE CARD")).click()`);
  for (let i = 0; i < 20 && !downloads.includes("polite-chaos-arcade.png"); i++) await delay(150);
  assert.ok(downloads.includes("polite-chaos-arcade.png"), "PNG score card download");
  await visit("/contact", 390);
  await evaluate(`[...document.querySelectorAll("button")].find(b => b.textContent.includes("DROP GRAVITY")).click()`);
  await until(`document.querySelectorAll("[aria-label^='Drag sticker']").length === 10`);
  await evaluate(`[...document.querySelectorAll("button")].find(b => b.textContent.includes("RESET BOUNCE")).click()`);
  await until(`!document.querySelector("[aria-label^='Drag sticker']")`);
  for (const key of ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"]) {
    await send("Input.dispatchKeyEvent", { type: "keyDown", key, code: key, windowsVirtualKeyCode: key.length === 1 ? key.toUpperCase().charCodeAt(0) : 0 });
  }
  await until(`document.querySelectorAll("[aria-label^='Drag sticker']").length === 10`);
  await evaluate(`[...document.querySelectorAll("button")].find(b => b.textContent.includes("RESET BOUNCE")).click()`);
  await until(`!document.querySelector("[aria-label^='Drag sticker']")`);
  await send("Input.dispatchKeyEvent", { type: "keyDown", key: "k", code: "KeyK", modifiers: 2, windowsVirtualKeyCode: 75 });
  await until(`document.querySelector("[aria-label='Command palette']")`);
  await evaluate(`{ const input = document.querySelector("[aria-label='Search commands']"); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(input, "Studio"); input.dispatchEvent(new Event("input", { bubbles: true })); }`);
  await delay(150);
  await send("Input.dispatchKeyEvent", { type: "keyDown", key: "Enter", code: "Enter", windowsVirtualKeyCode: 13 });
  await until(`location.pathname === "/studio"`);
  assert.deepEqual(faults, [], "Browser errors");
  console.log("All lab smoke checks passed");
  }
} finally {
  await send("Target.closeTarget", { targetId }, null);
  socket.close();
}

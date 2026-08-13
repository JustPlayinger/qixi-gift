/* 逐幕截图（Windows + Edge 专用开发脚本）。
 * 运行：node test/capture.js
 * 输出：docs/studio.png 与 docs/gift-scene1..5.png */
"use strict";
const { spawn } = require("child_process");
const fs = require("fs");

const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const PORT = 9444;
const PROFILE = "F:\\project\\qixi-gift\\test\\.edge-capture";
const GIFT = "file:///F:/project/qixi-gift/demo/qixi-gift-demo.html";
const STUDIO = "file:///F:/project/qixi-gift/index.html";
const DOCS = "F:\\project\\qixi-gift\\docs";

function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }
async function getTarget() {
  for (let i = 0; i < 40; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${PORT}/json/list`);
      const l = await r.json();
      if (l.length) return l[0];
    } catch (_) { /* retry */ }
    await sleep(500);
  }
  throw new Error("无法连接 CDP");
}
async function newTab(url) {
  const r = await fetch(`http://127.0.0.1:${PORT}/json/new?${encodeURIComponent(url)}`, { method: "PUT" });
  return r.json();
}
function attach(wsUrl) {
  return new Promise((resolve) => {
    const ws = new WebSocket(wsUrl);
    let id = 0;
    const pending = new Map();
    ws.onopen = () => resolve({
      ws,
      send(method, params) {
        return new Promise((res) => {
          const mid = ++id;
          pending.set(mid, res);
          ws.send(JSON.stringify({ id: mid, method, params }));
        });
      }
    });
    ws.onmessage = (ev) => {
      const m = JSON.parse(ev.data);
      if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
    };
  });
}

(async () => {
  const child = spawn(EDGE, [
    "--headless=new", "--disable-gpu", "--disable-extensions", "--no-first-run",
    `--remote-debugging-port=${PORT}`, `--user-data-dir=${PROFILE}`, "about:blank"
  ], { stdio: "ignore", windowsHide: true });
  try {
    await getTarget();

    // 制作端整页
    await newTab(STUDIO);
    await sleep(3000);
    const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
    const studioT = list.find((t) => t.url.indexOf("index.html") > -1);
    const s1 = await attach(studioT.webSocketDebuggerUrl);
    await s1.send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
    await sleep(2000);
    const full = await s1.send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true });
    fs.writeFileSync(DOCS + "\\studio.png", Buffer.from(full.result.data, "base64"));
    console.log("studio.png saved");
    s1.ws.close();

    // 礼物页逐幕
    const g = await newTab(GIFT);
    const s2 = await attach(g.webSocketDebuggerUrl);
    await s2.send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
    await sleep(5000); // 等信封启封完成
    await s2.send("Runtime.evaluate", { expression: `document.documentElement.style.scrollBehavior="auto";` });
    const scenes = [
      ["scene-seal", "scene1", 2500],
      ["scene-milkyway", "scene2", 2500],
      ["scene-photos", "scene3", 3500],
      ["scene-letter", "scene4", 3500],
      ["scene-finale", "scene5", 4500]
    ];
    for (const [id, name, wait] of scenes) {
      await s2.send("Runtime.evaluate", { expression: `document.getElementById("${id}").scrollIntoView();` });
      await sleep(wait);
      const cap = await s2.send("Page.captureScreenshot", { format: "png" });
      fs.writeFileSync(`${DOCS}\\gift-${name}.png`, Buffer.from(cap.result.data, "base64"));
      console.log(`gift-${name}.png saved`);
    }
    s2.ws.close();
  } catch (e) {
    console.error("ERROR", e.message);
    process.exitCode = 1;
  } finally {
    child.kill();
    await sleep(800);
  }
})();

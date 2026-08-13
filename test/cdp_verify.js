/* CDP 运行时验证：启动 Edge headless，评估礼物页真实 DOM 状态。
 * 运行：node test/cdp_verify.js
 * 依赖：Node 20+（内置 fetch / WebSocket） */
"use strict";
const { exec, spawn } = require("child_process");

const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const PORT = 9333;
const URLS = {
  giftFlat: "file:///F:/project/qixi-gift/demo/qixi-gift-demo.html?flat=1",
  giftMobile: "file:///F:/project/qixi-gift/demo/qixi-gift-demo.html",
  studio: "file:///F:/project/qixi-gift/index.html"
};
const PROFILE = "F:\\project\\qixi-gift\\test\\.edge-cdp";

function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

async function getTarget() {
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json/list`);
      const list = await res.json();
      if (list && list.length) return list[0];
    } catch (_) { /* retry */ }
    await sleep(500);
  }
  throw new Error("无法连接 CDP 调试端口");
}

async function evaluate(ws, expression) {
  const result = await new Promise((resolve) => {
    const id = Math.floor(Math.random() * 1e9);
    const onMsg = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id === id) { ws.removeEventListener("message", onMsg); resolve(msg); }
    };
    ws.addEventListener("message", onMsg);
    ws.send(JSON.stringify({ id, method: "Runtime.evaluate", params: { expression, returnByValue: true, awaitPromise: true } }));
  });
  if (result.result && result.result.exceptionDetails) {
    return { error: result.result.exceptionDetails.text };
  }
  return result.result && result.result.result ? result.result.result.value : null;
}

async function run(url) {
  const resp = await fetch(`http://127.0.0.1:${PORT}/json/new?${encodeURIComponent(url)}`, { method: "PUT" });
  const target = await resp.json();
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r) => { ws.onopen = r; });
  await sleep(6000); // 等动画与定时器（信封 2.6s / 相会 3.3s）
  return { ws, target };
}

(async () => {
  // 1. 启动 Edge（单实例，后续用 /json/new 开新标签）
  const child = spawn(EDGE, [
    "--headless=new", "--disable-gpu", "--disable-extensions",
    "--no-first-run", "--no-default-browser-check", "--hide-scrollbars",
    "--autoplay-policy=no-user-gesture-required",
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${PROFILE}`,
    "about:blank"
  ], { stdio: "ignore", windowsHide: true });

  try {
    await getTarget();

    // 礼物页 · 平铺（全幕触发）
    let { ws } = await run(URLS.giftFlat);
    const diag = await evaluate(ws, `(() => {
      const canvas = document.getElementById("stars");
      return {
        readyState: document.readyState,
        hasCanvas: !!canvas,
        canvasW: canvas ? canvas.width : -1,
        envClass: (document.querySelector(".envelope") || {}).className || "none",
        hintClass: (document.getElementById("hint") || {}).className || "none",
        scripts: document.querySelectorAll("script").length,
        bodyChildren: document.body.children.length,
        lastChildTag: document.body.lastElementChild ? document.body.lastElementChild.tagName : "none"
      };
    })()`);
    console.log("GIFT_FLAT_DIAG=" + JSON.stringify(diag));
    const flat = await evaluate(ws, `(() => {
      try {
        const q = (s) => document.querySelectorAll(s).length;
        return {
          title: document.title,
          pcard: q(".pcard"),
          pcardIn: q(".pcard.in"),
          poemIn: q(".poem-line.in"),
          paperPIn: q(".paper p.in"),
          merged: !!document.querySelector(".two-stars.merged"),
          finaleIn: !!document.querySelector(".finale-txt.in"),
          flat: document.documentElement.className,
          musicBtn: (document.getElementById("musicBtn") || {}).className || "none",
          captions: Array.from(document.querySelectorAll(".pcard .cap")).map((e) => e.textContent)
        };
      } catch (err) {
        return { evalError: String(err) };
      }
    })()`);
    console.log("GIFT_FLAT=" + JSON.stringify(flat));

    // 滚动触发验证：依次滚到各幕，确认 reveal / 情书 / 相会触发
    await evaluate(ws, `document.documentElement.style.scrollBehavior="auto";`);
    for (const sec of ["scene-milkyway", "scene-photos", "scene-letter", "scene-finale"]) {
      await evaluate(ws, `document.getElementById("${sec}").scrollIntoView();`);
      await sleep(1600);
    }
    await sleep(3600); // 等双星相会动画（3.3s）
    const afterScroll = await evaluate(ws, `(() => ({
      pcardIn: document.querySelectorAll(".pcard.in").length,
      poemIn: document.querySelectorAll(".poem-line.in").length,
      paperPIn: document.querySelectorAll(".paper p.in").length,
      merged: !!document.querySelector(".two-stars.merged"),
      finaleIn: !!document.querySelector(".finale-txt.in")
    }))()`);
    console.log("GIFT_FLAT_SCROLLED=" + JSON.stringify(afterScroll));

    // 音乐按钮：初始应暂停态，点击后应进入播放态
    const musicInitial = await evaluate(ws, `(document.getElementById("musicBtn")||{}).className || "none"`);
    const musicAfterClick = await evaluate(ws, `(async () => {
      const btn = document.getElementById("musicBtn");
      if (!btn) return "no-btn";
      btn.click();
      await new Promise((r) => setTimeout(r, 1200));
      return btn.className;
    })()`);
    console.log("MUSIC_INITIAL=" + musicInitial);
    console.log("MUSIC_AFTER_CLICK=" + musicAfterClick);
    ws.close();

    // 礼物页 · 手机（首屏启封）
    let r2 = await run(URLS.giftMobile);
    const mobile = await evaluate(r2.ws, `(() => ({
      opened: !!document.querySelector(".envelope.opened"),
      hint: !!document.querySelector("#hint.show"),
      bodyW: document.body.scrollWidth,
      winW: window.innerWidth,
      sec1h: document.getElementById("scene-seal").getBoundingClientRect().height
    }))()`);
    console.log("GIFT_MOBILE=" + JSON.stringify(mobile));
    r2.ws.close();

    // 制作端
    let r3 = await run(URLS.studio);
    const studio = await evaluate(r3.ws, `(() => ({
      chips: document.querySelectorAll(".chip").length,
      letterPrefilled: (document.getElementById("letter").value.length > 0),
      themeSel: document.querySelector(".theme.sel") ? document.querySelector(".theme.sel").getAttribute("data-theme") : null,
      quoteChips: document.querySelectorAll(".chip").length
    }))()`);
    console.log("STUDIO=" + JSON.stringify(studio));
    r3.ws.close();
  } catch (e) {
    console.error("ERROR", e.message);
    process.exitCode = 1;
  } finally {
    child.kill();
    await sleep(800);
  }
})();

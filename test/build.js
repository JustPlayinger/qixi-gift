/* 冒烟测试：用占位图生成一份演示礼物页，并做基础校验。
 * 运行：node test/build.js   或   npm run build:demo */
"use strict";
const fs = require("fs");
const path = require("path");

const T = require("../gift-template.js");
const ROOT = path.join(__dirname, "..");

// 1. 读取占位图并转成 data URL
const svgPath = path.join(ROOT, "assets", "placeholder.svg");
const svg = fs.readFileSync(svgPath, "utf8");
const data = "data:image/svg+xml;base64," + Buffer.from(svg).toString("base64");

// 1.5 生成一段极简演示音（柔和正弦波 WAV，16bit 单声道）
function makeToneWav(seconds, freq, sampleRate) {
  sampleRate = sampleRate || 8000;
  const n = Math.floor(sampleRate * seconds);
  const dataSize = n * 2;
  const buf = Buffer.alloc(44 + dataSize);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write("WAVE", 8);
  buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);       // PCM
  buf.writeUInt16LE(1, 22);       // mono
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(dataSize, 40);
  for (let i = 0; i < n; i++) {
    const t = i / sampleRate;
    // 前 0.2s 淡入、末 0.5s 淡出，避免爆音
    const fade = Math.min(1, t / 0.2, (seconds - t) / 0.5);
    const v = 0.45 * fade * (Math.sin(2 * Math.PI * freq * t) + 0.35 * Math.sin(2 * Math.PI * freq * 2 * t));
    buf.writeInt16LE(Math.round(v * 32767), 44 + i * 2);
  }
  return "data:audio/wav;base64," + buf.toString("base64");
}
const demoMusic = makeToneWav(5, 523.25, 8000); // C5 音

// 2. 组装一份示例配置
const state = {
  title: "七夕 · 2026",
  theme: "night",
  photos: [
    { data, caption: "第一次一起看星星的夜", date: "2023 · 夏" },
    { data, caption: "你说这是最好看的晚霞", date: "2024 · 秋" },
    { data, caption: "愿以后每一个七夕，都有你在身边", date: "2026 · 七夕" }
  ],
  music: { name: "demo-melody.wav", data: demoMusic },
  message:
    "今晚的银河，把两颗隔岸的星送到了彼此身边，就像命运把你送到了我身边。\n\n" +
    "从遇见你的那天起，我的平凡日子里多了一束值得纪念的光——和你一起看过的晚霞、吹过的晚风、说过的傻话，都被我悄悄收好，一颗一颗挂进夜空。\n\n" +
    "往后的每一个七夕，愿我都在你身边，牵你的手，看同一片星河。",
  sign: "永远爱你的",
  date: "2026 · 七夕"
};

// 3. 渲染
const html = T.render(state);

// 4. 写入 demo 目录
const outDir = path.join(ROOT, "demo");
fs.mkdirSync(outDir, { recursive: true });
const out = path.join(outDir, "qixi-gift-demo.html");
fs.writeFileSync(out, html, "utf8");

// 5. 校验
let failed = false;
function ok(cond, label) {
  console.log((cond ? "OK   " : "FAIL ") + label);
  if (!cond) failed = true;
}

const ids = ["scene-seal", "scene-milkyway", "scene-photos", "scene-letter",
             "scene-finale", "lightbox", "ptrack", "GIFT_DATA", "data:image/svg+xml", "musicBtn"];
ids.forEach((id) => ok(html.indexOf(id) > -1, "包含关键节点 " + id));

const photosInjected = (html.match(/"data":"data:image\/svg/g) || []).length;
ok(photosInjected === 3, "注入 3 张照片（实际 " + photosInjected + "）");

ok(html.indexOf('"data:audio/wav;base64,') > -1, "注入背景音乐（data URL）");
ok(html.indexOf('"music":{') > -1, "GIFT_DATA 含 music 字段");

const paragraphs = (html.match(/<p>/g) || []).length;
ok(paragraphs >= 3, "情书分段注入（" + paragraphs + " 段）");

// 模板内不得残留模板插值或反引号（否则浏览器解析会出错）
ok(T.GIFT_JS.indexOf("${") === -1 && T.GIFT_JS.indexOf("`") === -1,
   "GIFT_JS 无模板插值/反引号");
ok(T.GIFT_CSS.indexOf("${") === -1 && T.GIFT_CSS.indexOf("`") === -1,
   "GIFT_CSS 无模板插值/反引号");

// script 标签成对
const openScripts = (html.match(/<script/g) || []).length;
const closeScripts = (html.match(/<\/script>/g) || []).length;
ok(openScripts === 2 && closeScripts === 2, "script 标签成对（" + openScripts + "/" + closeScripts + "）");

const sizeKB = Math.round(Buffer.byteLength(html) / 1024);
ok(sizeKB < 5000, "演示文件体积可控（" + sizeKB + " KB）");

if (failed) {
  console.error("\n✗ 校验未通过");
  process.exit(1);
}
console.log("\n✓ 全部通过 · 输出: " + path.relative(ROOT, out) + "（" + sizeKB + " KB）");

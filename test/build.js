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

// 2. 组装一份示例配置
const state = {
  title: "七夕 · 2026",
  theme: "night",
  photos: [
    { data, caption: "第一次一起看星星的夜", date: "2023 · 夏" },
    { data, caption: "你说这是最好看的晚霞", date: "2024 · 秋" },
    { data, caption: "愿以后每一个七夕，都有你在身边", date: "2026 · 七夕" }
  ],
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
             "scene-finale", "lightbox", "ptrack", "GIFT_DATA", "data:image/svg+xml"];
ids.forEach((id) => ok(html.indexOf(id) > -1, "包含关键节点 " + id));

const photosInjected = (html.match(/"data":"data:image\/svg/g) || []).length;
ok(photosInjected === 3, "注入 3 张照片（实际 " + photosInjected + "）");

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
ok(sizeKB < 500, "演示文件体积可控（" + sizeKB + " KB）");

if (failed) {
  console.error("\n✗ 校验未通过");
  process.exit(1);
}
console.log("\n✓ 全部通过 · 输出: " + path.relative(ROOT, out) + "（" + sizeKB + " KB）");

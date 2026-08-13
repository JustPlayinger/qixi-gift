# 七夕 · 心意工坊（Qixi Gift）

> 一份送给心上人的「星河明信片」：把你们的合照放进去，一键生成一张独一份的 HTML 明信片。
> 她拿到文件，双击打开，就是一段完整的浪漫小旅程——无需联网，无需安装任何东西。

## ✦ 效果长什么样

一份礼物页共有 **五幕**：

1. **启封** —— 深空下一枚火漆蜡封的信笺缓缓浮现，轻触开启；
2. **星河** —— 银河光带横贯，织女星与牛郎星在两岸亮起，逐字浮现《鹊桥仙》「金风玉露一相逢，便胜却人间无数」；
3. **我们的时光** —— 你们的合照化作拍立得卡片，如星辰般一颗颗落入画面，可点击放大，每张配一句你们的话；
4. **情书** —— 米白纸笺上，寄语如书写般逐行浮现，典雅排版与落款；
5. **相会** —— 两岸明星缓缓靠近、融为一点光，收束一句「愿天上人间，占得欢娱，年年今夜」。

风格：夜空银河 + 牛郎织女传说 + 中国古典诗词，克制、优雅，不落俗套。
支持三种主题：**星河 Night / 月色 Moon / 青瓷 Celadon**。

![礼物页总览](docs/gift-flat.png)

| 壹 · 启封 | 贰 · 星河 | 叁 · 我们的时光 |
|---|---|---|
| ![壹](docs/gift-scene1.png) | ![贰](docs/gift-scene2.png) | ![叁](docs/gift-scene3.png) |
| 肆 · 情书 | 伍 · 相会 | 制作端 |
| ![肆](docs/gift-scene4.png) | ![伍](docs/gift-scene5.png) | ![制作端](docs/studio.png) |

## ✦ 快速开始（把心意送出去之前）

1. 双击打开 `index.html`（制作端）；
2. 把你们的合照拖进来或点选上传（可排序、可删除、每张可写一句配文和日期）；
3. 写下情书正文（内置「灵感语录」一键选用）；
4. 选择主题，**可选**上传一段 mp3 作为背景音乐（可试听/移除）；
5. 点 **先试看** 预览；
6. 满意后点 **生成 gift.html**，浏览器会下载一个单文件 `qixi-gift.html`；
7. 把 `qixi-gift.html` 通过微信 / 邮件发给她即可。

> 💡 照片和音乐都在**你本地浏览器**里处理（照片自动压缩至最长边 1600px、JPEG 约 82%）后以 base64 嵌入，文件完全离线可用，不会经过任何服务器。
> 🎵 礼物页右上角有一个唱片按钮：首次轻触开启信封时音乐会自然响起，也可随时点击按钮播放/暂停。

## ✦ 接收端

对方双击 `qixi-gift.html`，打开即是完整页面，无需联网、无需任何依赖。

## ✦ 在线访问（可选）

把生成的 `qixi-gift.html` 部署到 GitHub Pages / Vercel / 任意静态托管，即可获得一个可以点开的链接。
（注意：公开仓库请勿提交内含合照的 `qixi-gift.html`。）

## ✦ 目录结构

```
qixi-gift/
├── index.html          制作端页面
├── studio.css          制作端样式
├── gift-template.js    礼物页模板 + 生成器（纯函数，浏览器/Node 通用）
├── studio.js           制作端逻辑（上传、压缩、预览、生成）
├── assets/
│   └── placeholder.svg 演示占位图
├── demo/               生成的示例礼物页（含占位图）
├── test/build.js       冒烟测试：生成演示页
├── docs/               截图
└── package.json
```

## ✦ 开发 / 自测

```bash
node test/build.js        # 生成 demo/qixi-gift-demo.html，并做基础校验
```

`gift-template.js` 暴露 `render(state)` 纯函数，可直接在 Node 中调用：

```js
const T = require("./gift-template.js");
const html = T.render({
  title: "七夕 · 2026",
  theme: "night",                 // night | moon | celadon
  photos: [{ data: "data:image/jpeg;base64,...", caption: "配文", date: "日期" }],
  music: { name: "我们的歌.mp3", data: "data:audio/mpeg;base64,..." }, // 可选
  message: "情书正文（\n 换行分段）",
  sign: "永远爱你的",
  date: "2026 · 七夕",
});
```

## ✦ 隐私

- 照片处理全部发生在本地浏览器，**不会上传到任何服务器**；
- 生成的 `qixi-gift.html` 内含照片，请勿提交到公开仓库（`.gitignore` 已默认忽略）。

## ✦ License

[MIT](LICENSE) © 2026 JustPlayinger

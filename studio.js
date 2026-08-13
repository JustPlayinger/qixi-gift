/* =========================================================
 * Qixi Gift —— 制作端逻辑（浏览器环境）
 * 依赖：gift-template.js（window.QixiGiftTemplate）
 * 功能：上传/压缩照片、配文排序、灵感语录、主题、预览与生成
 * ========================================================= */
(function (global) {
  "use strict";
  var T = global.QixiGiftTemplate;
  if (!T) {
    if (typeof document !== "undefined") {
      var o = document.getElementById("output");
      if (o) o.innerHTML = '<p class="warn">加载失败：请确认 gift-template.js 与本文件在同一目录。</p>';
    }
    return;
  }

  var MAX_EDGE = 1600;   // 压缩后最长边（像素）
  var JPEG_Q = 0.82;     // 压缩质量
  var MAX_MUSIC = 10 * 1024 * 1024; // 音乐大小上限（10MB）
  var state = { photos: [], theme: "night", music: null };

  var QUOTES = [
    "金风玉露一相逢，便胜却人间无数。—— 秦观",
    "两情若是久长时，又岂在朝朝暮暮。—— 秦观",
    "天阶夜色凉如水，卧看牵牛织女星。—— 杜牧",
    "盈盈一水间，脉脉不得语。——《古诗十九首》",
    "只愿君心似我心，定不负相思意。—— 李之仪",
    "玲珑骰子安红豆，入骨相思知不知。—— 温庭筠",
    "山有木兮木有枝，心悦君兮君不知。——《越人歌》",
    "愿天上人间，占得欢娱，年年今夜。—— 柳永",
    "遇见你之后，银河不再遥远。",
    "星河滚烫，你是人间理想。",
    "你是我在人间的星，也是我回家的灯。",
    "在所有人事已非的景色里，我最喜欢你。",
    "今晚月色很美。—— 夏目漱石",
    "愿余生，目光所至皆是你。",
    "你是年少的欢喜，也是余生的温柔。",
    "我在等风，也在等你；幸好，风来了，你也来了。",
    "愿我陪伴你，岁岁又年年。",
    "你是我的鹊桥，也是我的归途。"
  ];

  function $(s) { return document.querySelector(s); }
  var dropzone = $("#dropzone"), fileInput = $("#fileInput"), grid = $("#thumbGrid"),
      letter = $("#letter"), signInput = $("#sign"), dateInput = $("#gdate"),
      themesWrap = $("#themes"), btnBuild = $("#btnBuild"), btnPreview = $("#btnPreview"),
      output = $("#output"),
      musicZone = $("#musicZone"), musicInput = $("#musicInput"), musicInfo = $("#musicInfo"),
      mName = $("#musicInfo .mname"), btnListen = $("#btnListen"), btnRemoveMusic = $("#btnRemoveMusic");

  function uid() {
    return "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }
  function att(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  }

  /* ---------- 图片压缩 ---------- */
  function compress(img) {
    var w = img.naturalWidth || img.width, h = img.naturalHeight || img.height,
        m = Math.max(w, h), r = 1;
    if (m > MAX_EDGE) { r = MAX_EDGE / m; w = Math.round(w * r); h = Math.round(h * r); }
    var c = document.createElement("canvas");
    c.width = w; c.height = h;
    var cx = c.getContext("2d");
    cx.fillStyle = "#ffffff"; cx.fillRect(0, 0, w, h);
    cx.drawImage(img, 0, 0, w, h);
    return c.toDataURL("image/jpeg", JPEG_Q);
  }

  function addFiles(list) {
    var files = Array.prototype.slice.call(list || []);
    files.forEach(function (f) {
      if (f.type && f.type.indexOf("image/") !== 0) return;
      var fr = new FileReader();
      fr.onload = function () {
        var im = new Image();
        im.onload = function () {
          state.photos.push({ id: uid(), data: compress(im), caption: "", date: "" });
          renderGrid();
        };
        im.src = fr.result;
      };
      fr.readAsDataURL(f);
    });
  }

  /* ---------- 缩略图 ---------- */
  function randomQuote() {
    var used = state.photos.map(function (p) { return p.caption; });
    var fresh = QUOTES.filter(function (q) { return used.indexOf(q) === -1; });
    var pool = fresh.length ? fresh : QUOTES;
    return pool[Math.floor(Math.random() * pool.length)];
  }
  function move(i, d) {
    var j = i + d;
    if (j < 0 || j >= state.photos.length) return;
    var arr = state.photos, t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    renderGrid();
  }
  function renderGrid() {
    grid.innerHTML = "";
    state.photos.forEach(function (p, i) {
      var el = document.createElement("div");
      el.className = "thumb";
      el.innerHTML =
        '<span class="badge">' + (i + 1) + '</span>' +
        '<img src="' + p.data + '" alt="">' +
        '<input class="inp-cap" type="text" placeholder="给这张照片写一句话" value="' + att(p.caption) + '">' +
        '<div class="row">' +
          '<input class="inp-date" type="text" placeholder="日期" value="' + att(p.date) + '">' +
          '<span class="icon qi" title="填入一句语录">✦</span>' +
          '<span class="icon" data-act="up" title="上移">↑</span>' +
          '<span class="icon" data-act="down" title="下移">↓</span>' +
          '<span class="icon" data-act="del" title="删除">✕</span>' +
        '</div>';
      el.querySelector(".inp-cap").addEventListener("input", function (e) { p.caption = e.target.value; });
      el.querySelector(".inp-date").addEventListener("input", function (e) { p.date = e.target.value; });
      el.querySelector(".qi").addEventListener("click", function () { p.caption = randomQuote(); renderGrid(); });
      el.querySelector('[data-act="up"]').addEventListener("click", function () { move(i, -1); });
      el.querySelector('[data-act="down"]').addEventListener("click", function () { move(i, 1); });
      el.querySelector('[data-act="del"]').addEventListener("click", function () { state.photos.splice(i, 1); renderGrid(); });
      grid.appendChild(el);
    });
  }
  
  /* ---------- 灵感语录 ---------- */
  var chipsWrap = $("#quoteChips");
  QUOTES.forEach(function (q) {
    var c = document.createElement("span");
    c.className = "chip";
    c.textContent = q;
    c.addEventListener("click", function () {
      var v = letter.value.replace(/\s+$/, "");
      letter.value = v ? (v + "\n" + q) : q;
      letter.focus();
    });
    chipsWrap.appendChild(c);
  });

  /* ---------- 主题 ---------- */
  function setTheme(t) {
    state.theme = t;
    var cards = themesWrap.querySelectorAll(".theme");
    for (var i = 0; i < cards.length; i++) {
      cards[i].classList.toggle("sel", cards[i].getAttribute("data-theme") === t);
    }
  }
  themesWrap.addEventListener("click", function (e) {
    var card = e.target.closest(".theme");
    if (card) setTheme(card.getAttribute("data-theme"));
  });
  setTheme(state.theme);

  /* ---------- 配乐（BGM） ---------- */
  var listenAudio = null;

  function fmtSize(bytes) {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(0) + " KB";
    return (bytes / 1024 / 1024).toFixed(1) + " MB";
  }
  function stopListen() {
    if (listenAudio) { listenAudio.pause(); listenAudio = null; }
    btnListen.textContent = "试听";
  }
  function showMusicInfo() {
    if (state.music) {
      // base64 体积 ≈ 字节数 * 4/3，这里估算原始音频大小
      var raw = Math.round(state.music.data.length * 0.75);
      mName.textContent = state.music.name + "（" + fmtSize(raw) + "）";
      musicInfo.hidden = false;
    } else {
      musicInfo.hidden = true;
    }
  }
  function addMusicFile(f) {
    var isMp3 = f && (/\.mp3$/i.test(f.name) || (f.type && f.type.indexOf("audio/") === 0));
    if (!isMp3) return;
    if (f.size > MAX_MUSIC) {
      output.innerHTML = '<p class="warn">音乐文件过大（>10MB），请压缩后再试。</p>';
      document.getElementById("sec-music").scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    var fr = new FileReader();
    fr.onload = function () {
      stopListen();
      state.music = { name: f.name, data: fr.result };
      showMusicInfo();
    };
    fr.readAsDataURL(f);
  }
  musicZone.addEventListener("click", function () { musicInput.click(); });
  musicZone.addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); musicInput.click(); }
  });
  musicInput.addEventListener("change", function () {
    addMusicFile(musicInput.files && musicInput.files[0]);
    musicInput.value = "";
  });
  ["dragover", "dragenter"].forEach(function (ev) {
    musicZone.addEventListener(ev, function (e) { e.preventDefault(); musicZone.classList.add("drag"); });
  });
  ["dragleave", "drop"].forEach(function (ev) {
    musicZone.addEventListener(ev, function (e) { e.preventDefault(); musicZone.classList.remove("drag"); });
  });
  musicZone.addEventListener("drop", function (e) { addMusicFile(e.dataTransfer.files && e.dataTransfer.files[0]); });
  btnListen.addEventListener("click", function () {
    if (!state.music) return;
    if (listenAudio) { stopListen(); return; }
    var a = new Audio(state.music.data);
    a.loop = false;
    a.addEventListener("ended", function () { stopListen(); });
    a.play().then(function () {
      listenAudio = a;
      btnListen.textContent = "停止";
    }).catch(function () { /* 浏览器限制等 */ });
  });
  btnRemoveMusic.addEventListener("click", function () {
    stopListen();
    state.music = null;
    showMusicInfo();
  });

  /* ---------- 组装与生成 ---------- */
  function defaultLetter() {
    return "今晚的银河，把两颗隔岸的星送到了彼此身边，就像命运把你送到了我身边。\n\n" +
           "从遇见你的那天起，我的平凡日子里多了一束值得纪念的光——和你一起看过的晚霞、吹过的晚风、说过的傻话，都被我悄悄收好，一颗一颗挂进夜空。\n\n" +
           "往后的每一个七夕，愿我都在你身边，牵你的手，看同一片星河。";
  }
  if (!letter.value.trim()) letter.value = defaultLetter();

  function collect() {
    var msg = letter.value.trim() || defaultLetter();
    return {
      title: "七夕 · 2026",
      theme: state.theme,
      photos: state.photos.map(function (p) { return { data: p.data, caption: p.caption, date: p.date }; }),
      music: state.music,
      message: msg,
      sign: signInput.value.trim(),
      date: dateInput.value.trim() || "2026 · 七夕"
    };
  }
  function buildHtml() { return T.render(collect()); }

  function ensurePhotos() {
    if (state.photos.length) return true;
    output.innerHTML = '<p class="warn">请先上传至少一张照片 ♥</p>';
    document.getElementById("sec-photos").scrollIntoView({ behavior: "smooth", block: "center" });
    return false;
  }

  function download() {
    if (!ensurePhotos()) return;
    var html = buildHtml();
    var blob = new Blob([html], { type: "text/html;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "qixi-gift.html";
    document.body.appendChild(a); a.click(); a.remove();
    var size = Math.max(1, Math.round(blob.size / 1024));
    output.innerHTML =
      '<p class="ok">✓ 已生成 <b>qixi-gift.html</b>（约 ' + size + ' KB，纯单文件）</p>' +
      '<ul>' +
      '<li>把 <b>qixi-gift.html</b> 通过微信 / 邮件发给她；</li>' +
      '<li>她双击打开即可，无需联网、无需安装任何东西；</li>' +
      '<li>若想在线访问，可把该文件部署到 GitHub Pages / Vercel（见 README）。</li>' +
      '</ul>';
    setTimeout(function () { URL.revokeObjectURL(url); }, 6000);
  }

  function preview() {
    if (!ensurePhotos()) return;
    var url = URL.createObjectURL(new Blob([buildHtml()], { type: "text/html;charset=utf-8" }));
    window.open(url, "_blank");
  }
  btnBuild.addEventListener("click", download);
  btnPreview.addEventListener("click", preview);

  /* ---------- 上传交互 ---------- */
  dropzone.addEventListener("click", function () { fileInput.click(); });
  dropzone.addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fileInput.click(); }
  });
  fileInput.addEventListener("change", function () {
    addFiles(fileInput.files);
    fileInput.value = "";
  });
  ["dragover", "dragenter"].forEach(function (ev) {
    dropzone.addEventListener(ev, function (e) { e.preventDefault(); dropzone.classList.add("drag"); });
  });
  ["dragleave", "drop"].forEach(function (ev) {
    dropzone.addEventListener(ev, function (e) { e.preventDefault(); dropzone.classList.remove("drag"); });
  });
  dropzone.addEventListener("drop", function (e) { addFiles(e.dataTransfer.files); });
  window.addEventListener("paste", function (e) { if (e.clipboardData) addFiles(e.clipboardData.files); });
})(window);


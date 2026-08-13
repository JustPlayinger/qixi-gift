/* =========================================================
 * Qixi Gift —— 礼物页模板与生成器
 * 纯函数，不依赖 DOM：浏览器与 Node 环境均可使用。
 *
 * 用法：
 *   const T = require('./gift-template.js')       // Node
 *   或 <script src="gift-template.js"></script>    // 浏览器（window.QixiGiftTemplate）
 *   const html = T.render({
 *     title:   '七夕 · 2026',
 *     theme:   'night' | 'moon' | 'celadon',
 *     photos:  [{ data: 'data:image/jpeg;base64,...', caption: '配文', date: '日期' }],
 *     message: '情书正文（\n 换行分段）',
 *     sign:    '落款',
 *     date:    '日期'
 *   });
 * ========================================================= */
(function (global) {
  "use strict";

  var THEMES = {
    night: {
      name: "星河 Night",
      vars: "--bg1:#070b1e;--bg2:#1a2140;--ink:#ece8f7;--dim:#9894be;" +
            "--gold:#e8d5a3;--paper:#f5edd9;--paper-ink:#2e3350;" +
            "--halo:rgba(232,213,163,.45);--milky:rgba(190,200,255,.11);"
    },
    moon: {
      name: "月色 Moon",
      vars: "--bg1:#0e1526;--bg2:#22304a;--ink:#e6ecff;--dim:#8d9cc0;" +
            "--gold:#c9d8f2;--paper:#f3ecdd;--paper-ink:#2f3652;" +
            "--halo:rgba(200,215,245,.45);--milky:rgba(170,200,255,.12);"
    },
    celadon: {
      name: "青瓷 Celadon",
      vars: "--bg1:#0b1514;--bg2:#142a26;--ink:#e6efe9;--dim:#8ba89e;" +
            "--gold:#cfe3d2;--paper:#f2ecd9;--paper-ink:#2c3832;" +
            "--halo:rgba(207,227,210,.40);--milky:rgba(190,225,210,.10);"
    }
  };

  /* ================= 礼物页 CSS =================
   * 注意：本模板字符串内不得出现 `${` 或反引号。 */
  var GIFT_CSS = `:root{
  --bg1:#070b1e;--bg2:#1a2140;--ink:#ece8f7;--dim:#9894be;
  --gold:#e8d5a3;--paper:#f5edd9;--paper-ink:#2e3350;
  --halo:rgba(232,213,163,.45);--milky:rgba(190,200,255,.11);
  --serif:"Songti SC","STSong","SimSun","Noto Serif SC","Source Han Serif SC",serif;
  --kai:"Kaiti SC","STKaiti","KaiTi","Noto Serif SC",serif;
}
*{margin:0;padding:0;box-sizing:border-box}
html{scroll-behavior:smooth}
body{
  font-family:var(--serif);
  color:var(--ink);
  background:radial-gradient(120% 85% at 50% 0%,var(--bg2) 0%,var(--bg1) 68%) fixed;
  overflow-x:hidden;-webkit-font-smoothing:antialiased;
}
::selection{background:rgba(232,213,163,.28)}
#stars{position:fixed;inset:0;width:100%;height:100%;z-index:0;pointer-events:none}
.milky{position:fixed;z-index:0;pointer-events:none;left:-22%;top:-14%;width:144%;height:130%;
  background:radial-gradient(58% 42% at 50% 50%,var(--milky) 0%,transparent 72%);
  transform:rotate(24deg);filter:blur(3px)}
main{position:relative;z-index:1}
section{position:relative;min-height:100svh;min-height:100vh;
  padding:16vh 24px 12vh;display:flex;flex-direction:column;
  align-items:center;justify-content:center;text-align:center}
#hint{position:fixed;left:50%;bottom:30px;transform:translateX(-50%);z-index:20;pointer-events:none;
  font-size:11px;letter-spacing:.4em;color:var(--dim);opacity:0;transition:opacity 1.6s ease .4s;white-space:nowrap}
#hint.show{opacity:1}
.reveal{opacity:0;transform:translateY(34px);transition:opacity 1.2s ease,transform 1.2s cubic-bezier(.22,.61,.36,1)}
.reveal.in{opacity:1;transform:none}

/* —— 壹 · 启封 —— */
#scene-seal{justify-content:flex-start;padding-top:13vh}
.envelope{position:relative;width:min(340px,84vw);height:min(216px,52vw);perspective:1300px;margin-bottom:11vh;
  animation:envIn 1.6s cubic-bezier(.22,.61,.36,1) .4s backwards}
@keyframes envIn{0%{opacity:0;transform:translateY(26px) scale(.96)}100%{opacity:1;transform:none}}
.ebody{position:absolute;inset:0;background:linear-gradient(165deg,#2b3056,#232844 55%,#1d2138);border-radius:4px;
  box-shadow:0 30px 70px rgba(0,0,0,.5),inset 0 -40px 60px rgba(0,0,0,.18)}
.ebody::after{content:"";position:absolute;left:14px;right:14px;top:14px;bottom:14px;border:1px solid rgba(240,230,200,.10);border-radius:2px}
.eflap{position:absolute;top:0;left:0;right:0;height:52%;z-index:3;
  background:linear-gradient(170deg,#3a4172,#2a2f56);
  clip-path:polygon(0 0,100% 0,50% 100%);border-radius:4px;transform-origin:top center;
  transform:rotateX(0);transition:transform 1.15s cubic-bezier(.6,.05,.28,.99)}
.envelope.opened .eflap{transform:rotateX(-180deg);z-index:1}
.eseal{position:absolute;top:calc(50% - 19px);left:50%;margin-left:-29px;width:58px;height:58px;border-radius:50%;
  background:radial-gradient(circle at 34% 28%,#bd5a3c,#7e2f1e 66%);box-shadow:0 5px 16px rgba(0,0,0,.45);
  display:flex;align-items:center;justify-content:center;color:#f6e7cf;font-family:var(--kai);
  font-size:17px;letter-spacing:2px;z-index:4;transition:opacity .6s ease}
.eseal::after{content:"";position:absolute;inset:6px;border-radius:50%;border:1px dashed rgba(231,199,149,.55)}
.envelope.opened .eseal{opacity:0}
.letter{position:absolute;inset:0;z-index:2;background:var(--paper);color:var(--paper-ink);border-radius:3px;
  padding:30px 24px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;
  box-shadow:0 22px 46px rgba(0,0,0,.35);
  transform:translateY(0);transition:transform 1.25s cubic-bezier(.2,.7,.2,1) .3s}
.envelope.opened .letter{transform:translateY(-70%);z-index:3}
.letter-title{font-size:clamp(20px,5vw,26px);letter-spacing:.5em;margin-bottom:16px}
.letter-line{font-size:13px;letter-spacing:.14em;line-height:2.3;opacity:.85}
.letter-line.quote{font-family:var(--kai);margin-top:10px;font-size:14px;color:#6a5a44}
.seal-kicker{font-size:11px;letter-spacing:.55em;color:var(--gold);opacity:0;transition:opacity 1.8s ease 1.2s}
.envelope.opened .seal-kicker{opacity:1}

/* —— 贰 · 星河 —— */
.mw-title{font-size:clamp(19px,4.2vw,28px);letter-spacing:.42em;color:var(--gold);font-weight:400;margin-bottom:12px}
.mw-sub{font-size:12px;letter-spacing:.3em;color:var(--dim);margin-bottom:8vh}
.poem-line{font-size:clamp(16px,4vw,24px);letter-spacing:.18em;line-height:2.2;
  opacity:0;transform:translateY(16px);transition:opacity 1.5s ease .15s,transform 1.5s ease .15s}
.poem-line.in{opacity:.95;transform:none}
.poem-src{font-size:12px;letter-spacing:.24em;color:var(--dim);opacity:0;transition:opacity 1.5s ease 1.1s;margin-top:14px}
.poem-src.in{opacity:.7}
.star-pair{position:relative;width:100%;max-width:640px;height:110px;margin-top:7vh}
.bstar{position:absolute;top:50%;transform:translateY(-50%);width:6px;height:6px;border-radius:50%;
  background:var(--gold);box-shadow:0 0 12px 4px var(--halo),0 0 46px 12px var(--halo);opacity:0}
.star-pair.in .bstar{opacity:1}
.star-pair.in .bstar.sl{animation:starIn 1.6s .2s ease backwards}
.star-pair.in .bstar.sr{animation:starIn 1.6s .55s ease backwards}
.bstar.sl{left:16%}
.bstar.sr{right:16%}
.bstar::after{content:"";position:absolute;left:50%;top:50%;width:150px;height:150px;transform:translate(-50%,-50%);
  border-radius:50%;background:radial-gradient(circle,var(--halo) 0%,transparent 70%);animation:pulse 3.6s ease-in-out infinite}
@keyframes starIn{from{opacity:0;transform:translateY(-50%) scale(.3)}to{opacity:1;transform:translateY(-50%) scale(1)}}
@keyframes pulse{0%,100%{opacity:.35;transform:translate(-50%,-50%) scale(.85)}50%{opacity:.85;transform:translate(-50%,-50%) scale(1.12)}}
.star-label{position:absolute;top:calc(50% + 42px);font-size:11px;letter-spacing:.32em;color:var(--dim);white-space:nowrap;opacity:0;transition:opacity 1.6s ease}
.star-pair.in .star-label{opacity:.8}
.star-label.l{left:4%}
.star-label.r{right:4%}

/* —— 叁 · 我们的时光 —— */
.ph-title{font-size:clamp(22px,5.4vw,34px);letter-spacing:.5em;color:var(--gold);font-weight:400;margin-bottom:10px}
.ph-sub{font-size:12.5px;letter-spacing:.26em;color:var(--dim);margin-bottom:11vh}
.ptrack{display:flex;flex-direction:column;align-items:center;gap:9vh;width:100%}
.pcard{width:min(330px,84vw);background:var(--paper);color:var(--paper-ink);padding:13px 13px 16px;border-radius:2px;
  box-shadow:0 24px 64px rgba(0,0,0,.45),0 2px 10px rgba(0,0,0,.22);cursor:zoom-in;
  transform:rotate(var(--rot));transition:transform .55s cubic-bezier(.22,.61,.36,1),box-shadow .55s ease}
.pcard:hover{transform:rotate(0) translateY(-7px);box-shadow:0 34px 90px rgba(0,0,0,.55)}
.pcard img{width:100%;display:block;border-radius:1px}
.pcard figcaption{padding-top:12px;text-align:center;font-family:var(--kai)}
.pcard .cap{display:block;font-size:14.5px;letter-spacing:.06em}
.pcard .date{display:block;margin-top:5px;font-size:11.5px;letter-spacing:.3em;opacity:.6}
.pcard.reveal{transform:translateY(38px) rotate(var(--rot))}
.pcard.reveal.in{transform:rotate(var(--rot))}
@media(min-width:820px){.pcard:nth-child(even){margin-right:9vw}.pcard:nth-child(odd){margin-left:9vw}}

/* —— 肆 · 情书 —— */
.paper{width:min(580px,90vw);background:var(--paper);color:var(--paper-ink);padding:46px 40px 42px;border-radius:3px;
  box-shadow:0 28px 76px rgba(0,0,0,.45);text-align:left;position:relative}
.paper::before{content:"";position:absolute;top:0;left:0;right:0;height:30px;background:linear-gradient(180deg,rgba(60,50,30,.10),transparent)}
.paper::after{content:"✦";position:absolute;top:32px;right:30px;color:rgba(60,50,30,.35);font-size:12px}
.paper .head{letter-spacing:.2em;font-size:15px;margin-bottom:22px;padding-bottom:16px;border-bottom:1px solid rgba(60,50,30,.16)}
.paper p{font-size:clamp(14px,2.6vw,16.5px);letter-spacing:.1em;line-height:2.15;margin-bottom:16px;
  opacity:0;transform:translateY(14px);transition:opacity 1.1s ease,transform 1.1s ease}
.paper p.in{opacity:1;transform:none}
.paper .sign{margin-top:20px;text-align:right;font-family:var(--kai);font-size:16px;letter-spacing:.18em}
.paper .sign small{display:block;font-family:var(--serif);font-size:12px;color:var(--paper-ink);opacity:.6;margin-top:8px}

/* —— 伍 · 相会 —— */
.two-stars{position:relative;width:min(460px,86vw);height:110px;margin-bottom:8vh}
.two-stars .bstar{width:7px;height:7px}
.two-stars .bstar::after{width:170px;height:170px}
.ts1{left:10%}
.ts2{right:10%}
.two-stars.merge .ts1{animation:mergeL 2.8s cubic-bezier(.6,.05,.28,.99) .3s forwards}
.two-stars.merge .ts2{animation:mergeR 2.8s cubic-bezier(.6,.05,.28,.99) .3s forwards}
@keyframes mergeL{from{left:10%;opacity:1}to{left:calc(50% - 8px);opacity:0}}
@keyframes mergeR{from{right:10%;opacity:1}to{right:calc(50% - 8px);opacity:0}}
.two-stars.merged::after{content:"";position:absolute;left:50%;top:50%;width:9px;height:9px;margin:-4.5px 0 0 -4.5px;border-radius:50%;
  background:var(--gold);box-shadow:0 0 18px 7px var(--halo),0 0 70px 24px var(--halo);opacity:0;animation:core 3s .9s ease forwards}
@keyframes core{0%{opacity:0;transform:scale(.2)}28%{opacity:1}100%{opacity:1;transform:scale(1)}}
.finale-txt{opacity:0;transform:translateY(20px);transition:opacity 1.7s ease,transform 1.7s ease}
.finale-txt.in{opacity:1;transform:none}
.finale-line{font-size:clamp(16px,4vw,23px);letter-spacing:.22em;line-height:2.3}
.finale-sign{margin-top:26px;font-family:var(--kai);font-size:15px;letter-spacing:.24em;opacity:.85}
.finale-date{margin-top:10px;font-size:11px;letter-spacing:.5em;color:var(--dim)}
.footer{margin-top:13vh;font-size:10.5px;letter-spacing:.34em;color:var(--dim);opacity:.6}

/* —— 灯箱 —— */
#lightbox{position:fixed;inset:0;z-index:60;background:rgba(4,7,18,.84);
  -webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);
  display:flex;flex-direction:column;align-items:center;justify-content:center;padding:26px;
  opacity:0;pointer-events:none;transition:opacity .45s ease}
#lightbox.show{opacity:1;pointer-events:auto}
#lightbox img{max-width:min(92vw,760px);max-height:72vh;box-shadow:0 34px 90px rgba(0,0,0,.6)}
.lb-cap{margin-top:18px;color:var(--gold);letter-spacing:.12em;font-size:13px;text-align:center;line-height:2;max-width:80vw}
.lb-close{position:absolute;top:20px;right:22px;width:40px;height:40px;border:1px solid rgba(255,255,255,.4);border-radius:50%;
  color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:16px;transition:.25s}
.lb-close:hover{background:rgba(255,255,255,.12);transform:rotate(90deg)}

/* —— 背景音乐 —— */
.music-btn{position:fixed;top:22px;right:22px;z-index:40;width:48px;height:48px;border-radius:50%;
  border:1px solid rgba(232,213,163,.35);background:rgba(8,12,28,.55);
  -webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);
  color:var(--gold);display:none;align-items:center;justify-content:center;cursor:pointer;
  opacity:0;transition:opacity .7s ease,transform .3s ease,background .3s ease;
  box-shadow:0 8px 24px rgba(0,0,0,.35);padding:0;font-family:inherit}
.music-btn.show{display:flex;opacity:1}
.music-btn:hover{transform:scale(1.07);background:rgba(14,20,42,.7)}
.music-btn .disc{width:20px;height:20px;border-radius:50%;position:relative;
  border:2px solid var(--gold);
  background:radial-gradient(circle at 35% 30%,var(--gold) 0 20%,transparent 21%)}
.music-btn .disc::before{content:"";position:absolute;left:50%;top:50%;width:4px;height:4px;margin:-2px 0 0 -2px;
  border-radius:50%;background:rgba(8,12,28,.85)}
.music-btn .note{position:absolute;font-size:13px;line-height:1;color:var(--gold);opacity:0;transition:opacity .3s}
.music-btn.paused .note{opacity:.9}
.music-btn.playing .disc{animation:spin 2.6s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}

/* —— 流星 —— */
.shoot{position:fixed;z-index:2;width:3px;height:3px;border-radius:50%;background:#fff;opacity:0;pointer-events:none}
.shoot::after{content:"";position:absolute;top:0;left:0;width:120px;height:1px;transform-origin:left center;
  background:linear-gradient(90deg,#fff,transparent);transform:rotate(158deg)}
.shoot:nth-of-type(1){top:16%;right:8%;animation:shoot 8s 4s ease-in-out infinite}
.shoot:nth-of-type(2){top:38%;right:26%;animation:shoot 9s 8s ease-in-out infinite}
.shoot:nth-of-type(3){top:64%;right:18%;animation:shoot 8s 12s ease-in-out infinite}
@keyframes shoot{0%{opacity:0}2%{opacity:.9}9%{opacity:0;transform:translate3d(-44vw,16vh,0)}100%{opacity:0;transform:translate3d(-44vw,16vh,0)}}

/* 平铺预览（?flat=1，用于长图预览/截图） */
.flat section{min-height:auto}
.flat #scene-seal{padding-top:10vh}

@media (prefers-reduced-motion: reduce){
  *,*::before,*::after{animation:none!important;transition:none!important}
  .reveal,.poem-line,.paper p,.finale-txt,.star-pair .bstar{opacity:1!important;transform:none!important}
}
@media (max-width:640px){
  .paper{padding:38px 26px 34px}
  section{padding:14vh 18px 10vh}
  .star-label{font-size:10px}
}
`;

  /* ================= 礼物页 JS =================
   * 注意：本模板字符串内不得出现 `${` 或反引号，
   * 使用 String.raw 以保留正则与转义字符。 */
  var GIFT_JS = String.raw`(function(){
"use strict";
var DATA=window.GIFT_DATA||{photos:[]};
var photos=Array.isArray(DATA)?DATA:(DATA.photos||[]);
var reduce=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var doc=document,body=doc.body;
if(location.search.indexOf("flat=1")>-1)doc.documentElement.className="flat";

/* ===== 星空 ===== */
var cv=doc.getElementById("stars");
var ctx=cv.getContext("2d");
var W=0,H=0,DPR=1,ss=[];
function rsz(){
  DPR=Math.min(window.devicePixelRatio||1,2);
  W=cv.width=Math.round(window.innerWidth*DPR);
  H=cv.height=Math.round(window.innerHeight*DPR);
  cv.style.width=window.innerWidth+"px";
  cv.style.height=window.innerHeight+"px";
}
function mk(){return{x:Math.random(),y:Math.random(),r:Math.random()*1.15+0.35,tw:Math.random()*6.28,sp:Math.random()*0.016+0.006,gold:Math.random()<0.22};}
function draw(){
  ctx.clearRect(0,0,W,H);
  for(var i=0;i<ss.length;i++){
    var s=ss[i];
    ctx.globalAlpha=0.35+0.65*Math.abs(Math.sin(s.tw));
    ctx.fillStyle=s.gold?"#e8d5a3":"#dfe7ff";
    ctx.beginPath();ctx.arc(s.x*W,s.y*H,s.r*DPR,0,6.2832);ctx.fill();
    s.tw+=s.sp;
  }
  ctx.globalAlpha=1;
  if(!reduce)requestAnimationFrame(draw);
}
function boot(){rsz();ss=[];for(var i=0;i<160;i++)ss.push(mk());draw();}
window.addEventListener("resize",rsz);
boot();

/* ===== 壹 · 启封 ===== */
var env=doc.querySelector(".envelope");
setTimeout(function(){env.classList.add("open");},1200);
setTimeout(function(){
  env.classList.add("opened");
  doc.getElementById("hint").classList.add("show");
},2600);
var advanced=false;
function advance(){
  if(advanced)return;
  advanced=true;
  doc.getElementById("scene-milkyway").scrollIntoView({behavior:reduce?"auto":"smooth",block:"start"});
}
doc.addEventListener("click",function(e){
  if(e.target&&e.target.closest&&e.target.closest("#lightbox"))return;
  if(env.classList.contains("opened"))advance();
});
doc.addEventListener("touchstart",function(){if(env.classList.contains("opened"))advance();},{passive:true});

/* ===== 滚动显现 ===== */
var io=new IntersectionObserver(function(es){
  es.forEach(function(e){
    if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target);}
  });
},{threshold:0.22});
function observeAll(sel){
  var els=doc.querySelectorAll(sel);
  for(var i=0;i<els.length;i++)io.observe(els[i]);
}
observeAll(".reveal");
observeAll(".poem-line");
observeAll(".poem-src");
observeAll(".star-pair");

/* ===== 叁 · 我们的时光 ===== */
var track=doc.getElementById("ptrack");
var lb=doc.getElementById("lightbox");
var lbImg=doc.getElementById("lbImg");
var lbCap=doc.getElementById("lbCap");
function esc(t){return String(t==null?"":t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}
function openLb(p){
  lbImg.src=p.data;
  var c=[];
  if(p.caption)c.push(esc(p.caption));
  if(p.date)c.push("<span style='opacity:.7;font-size:11px;letter-spacing:.3em'>"+esc(p.date)+"</span>");
  lbCap.innerHTML=c.join("<br>");
  lb.classList.add("show");
  body.style.overflow="hidden";
}
function closeLb(){
  lb.classList.remove("show");
  body.style.overflow="";
}
lb.addEventListener("click",closeLb);
photos.forEach(function(p,idx){
  var f=doc.createElement("figure");
  f.className="pcard reveal";
  f.style.transitionDelay=Math.min(0.12*idx,1.05)+"s";
  var rot=(idx%2===0?-1:1)*(1.1+(idx%3)*1.3);
  f.style.setProperty("--rot",rot+"deg");
  var im=doc.createElement("img");
  im.src=p.data;
  im.alt=p.caption||"我们的照片";
  im.loading="lazy";
  f.appendChild(im);
  var cap=doc.createElement("figcaption");
  if(p.caption){
    var s=doc.createElement("span");
    s.className="cap";
    s.innerHTML=esc(p.caption);
    cap.appendChild(s);
  }
  if(p.date){
    var d=doc.createElement("span");
    d.className="date";
    d.innerHTML=esc(p.date);
    cap.appendChild(d);
  }
  f.appendChild(cap);
  f.addEventListener("click",function(){openLb(p);});
  track.appendChild(f);
  io.observe(f);
});

/* ===== 肆 · 情书 ===== */
var paper=doc.querySelector(".paper");
var pIo=new IntersectionObserver(function(es){
  es.forEach(function(e){
    if(e.isIntersecting){
      var ps=paper.querySelectorAll("p");
      for(var n=0;n<ps.length;n++){
        (function(nn,el){
          setTimeout(function(){el.classList.add("in");},240+nn*420);
        })(n,ps[n]);
      }
      pIo.disconnect();
    }
  });
},{threshold:0.28});
pIo.observe(paper);

/* ===== 伍 · 相会 ===== */
var fin=doc.getElementById("scene-finale");
var finIo=new IntersectionObserver(function(es){
  es.forEach(function(e){
    if(e.isIntersecting){
      var ts=doc.querySelector(".two-stars");
      ts.classList.add("merge");
      setTimeout(function(){
        ts.classList.add("merged");
        var ft=doc.querySelector(".finale-txt");
        if(ft)ft.classList.add("in");
      },3300);
      finIo.disconnect();
    }
  });
},{threshold:0.4});
finIo.observe(fin);

/* ===== 滚动后隐藏提示 ===== */
window.addEventListener("scroll",function(){
  if(window.scrollY>window.innerHeight*0.6){
    doc.getElementById("hint").classList.remove("show");
  }
},{passive:true});

/* ===== 背景音乐 ===== */
var musicData=DATA.music?(DATA.music.data||""):"";
var musicBtn=doc.getElementById("musicBtn");
var audio=null,musicStarted=false,musicPlaying=false;
function setMusicBtn(){
  if(!musicBtn)return;
  if(musicPlaying){
    musicBtn.classList.add("playing");
    musicBtn.classList.remove("paused");
  }else{
    musicBtn.classList.remove("playing");
    musicBtn.classList.add("paused");
  }
}
function tryStartMusic(){
  if(!audio||musicStarted)return;
  musicStarted=true;
  var p=audio.play();
  if(p&&p.then){
    p.then(function(){musicPlaying=true;setMusicBtn();}).catch(function(){musicStarted=false;});
  }else{
    musicPlaying=true;setMusicBtn();
  }
}
function toggleMusic(){
  if(!audio)return;
  if(audio.paused){
    var p=audio.play();
    if(p&&p.then){p.then(function(){musicPlaying=true;setMusicBtn();}).catch(function(){});}
    else{musicPlaying=true;setMusicBtn();}
  }else{
    audio.pause();musicPlaying=false;setMusicBtn();
  }
}
if(musicData){
  try{
    audio=new Audio(musicData);
    audio.loop=true;
    audio.volume=0.55;
    musicBtn.classList.add("show");
    setMusicBtn();
    musicBtn.addEventListener("click",function(e){e.stopPropagation();toggleMusic();});
    musicBtn.addEventListener("touchstart",function(e){e.stopPropagation();},{passive:true});
    doc.addEventListener("click",function(){tryStartMusic();});
    doc.addEventListener("touchstart",function(){tryStartMusic();},{passive:true});
  }catch(err){audio=null;}
}
})();`;

  /* ================= 生成器 ================= */
  function esc(s){
    return String(s==null?"":s)
      .replace(/&/g,"&amp;")
      .replace(/</g,"&lt;")
      .replace(/>/g,"&gt;")
      .replace(/"/g,"&quot;")
      .replace(/'/g,"&#39;");
  }

  function render(st){
    st=st||{};
    var theme=THEMES[st.theme]||THEMES.night;
    var title=esc((st.title&&String(st.title).trim())?st.title:"七夕 · 2026");
    var dateTxt=esc((st.date&&String(st.date).trim())?st.date:"2026 · 七夕");
    var sign=esc((st.sign&&String(st.sign).trim())?st.sign:"永远爱你的");

    var photos=(st.photos||[]).map(function(p){
      return {data:p.data,caption:esc(p.caption||""),date:esc(p.date||"")};
    });
    var music=null;
    if(st.music&&st.music.data){
      music={name:esc(st.music.name||""),data:st.music.data};
    }
    var giftDataJson=JSON.stringify({photos:photos,music:music}).replace(/</g,"\\u003c");

    var lines=String(st.message||"").split(/\r?\n+/).filter(function(l){
      return l.replace(/\s/g,"").length>0;
    });
    var linesHtml="";
    for(var i=0;i<lines.length;i++){
      linesHtml+="\n        <p>"+esc(lines[i])+"</p>";
    }

    return "<!DOCTYPE html>\n"+
    "<html lang=\"zh-CN\">\n"+
    "<head>\n"+
    "<meta charset=\"UTF-8\">\n"+
    "<meta name=\"viewport\" content=\"width=device-width,initial-scale=1,viewport-fit=cover\">\n"+
    "<title>"+title+"</title>\n"+
    "<style>\n:root{"+theme.vars+"}\n"+GIFT_CSS+"</style>\n"+
    "</head>\n"+
    "<body>\n"+
    "<canvas id=\"stars\"></canvas>\n"+
    "<div class=\"milky\"></div>\n"+
    "<span class=\"shoot\"></span>\n<span class=\"shoot\"></span>\n<span class=\"shoot\"></span>\n"+
    "<main>\n"+
    "  <section id=\"scene-seal\">\n"+
    "    <div class=\"envelope\">\n"+
    "      <div class=\"ebody\"></div>\n"+
    "      <div class=\"letter\">\n"+
    "        <p class=\"letter-title\">七夕</p>\n"+
    "        <p class=\"letter-line\">一封写给满天星辰，<br>与你的信</p>\n"+
    "        <p class=\"letter-line quote\">金风玉露一相逢，便胜却人间无数。</p>\n"+
    "      </div>\n"+
    "      <div class=\"eflap\"></div>\n"+
    "      <div class=\"eseal\">七夕</div>\n"+
    "    </div>\n"+
    "    <p class=\"seal-kicker\">轻触屏幕 · 或缓缓下划 · 让故事开始</p>\n"+
    "  </section>\n"+
    "  <section id=\"scene-milkyway\">\n"+
    "    <h2 class=\"mw-title reveal\">鹊桥仙</h2>\n"+
    "    <p class=\"mw-sub reveal\">迢迢牵牛星 · 皎皎河汉女</p>\n"+
    "    <div class=\"poem\">\n"+
    "      <p class=\"poem-line\">金风玉露一相逢，便胜却人间无数。</p>\n"+
    "      <p class=\"poem-line\">两情若是久长时，又岂在朝朝暮暮。</p>\n"+
    "      <p class=\"poem-src\">—— 宋 · 秦观《鹊桥仙》</p>\n"+
    "    </div>\n"+
    "    <div class=\"star-pair reveal\">\n"+
    "      <span class=\"bstar sl\"></span>\n"+
    "      <span class=\"bstar sr\"></span>\n"+
    "      <span class=\"star-label l\">织女星 · Vega</span>\n"+
    "      <span class=\"star-label r\">牛郎星 · Altair</span>\n"+
    "    </div>\n"+
    "  </section>\n"+
    "  <section id=\"scene-photos\">\n"+
    "    <h3 class=\"ph-title reveal\">我们的时光</h3>\n"+
    "    <p class=\"ph-sub reveal\">把相遇的瞬间，一颗一颗收进星河</p>\n"+
    "    <div class=\"ptrack\" id=\"ptrack\"></div>\n"+
    "  </section>\n"+
    "  <section id=\"scene-letter\">\n"+
    "    <div class=\"paper reveal\">\n"+
    "      <p class=\"head\">致亲爱的你：</p>"+
    linesHtml+"\n"+
    "      <p class=\"sign\">—— "+sign+"<small>"+dateTxt+"</small></p>\n"+
    "    </div>\n"+
    "  </section>\n"+
    "  <section id=\"scene-finale\">\n"+
    "    <div class=\"two-stars\">\n"+
    "      <span class=\"bstar ts1\"></span>\n"+
    "      <span class=\"bstar ts2\"></span>\n"+
    "    </div>\n"+
    "    <div class=\"finale-txt\">\n"+
    "      <p class=\"finale-line\">愿天上人间，占得欢娱，年年今夜。</p>\n"+
    "      <p class=\"finale-sign\">—— "+sign+"</p>\n"+
    "      <p class=\"finale-date\">"+dateTxt+"</p>\n"+
    "    </div>\n"+
    "    <p class=\"footer\">Made with love · 七夕 2026</p>\n"+
    "  </section>\n"+
    "</main>\n"+
    "<div id=\"lightbox\"><span class=\"lb-close\">✕</span><img id=\"lbImg\" alt=\"\"><p class=\"lb-cap\" id=\"lbCap\"></p></div>\n"+
    "<button id=\"musicBtn\" class=\"music-btn\" type=\"button\" aria-label=\"播放音乐\"><span class=\"disc\"></span><span class=\"note\">♪</span></button>\n"+
    "<div id=\"hint\">轻触屏幕 · 让故事继续</div>\n"+
    "<script>\nwindow.GIFT_DATA="+giftDataJson+";\n<\/script>\n"+
    "<script>\n"+GIFT_JS+"\n<\/script>\n"+
    "</body>\n"+
    "</html>\n";
  }

  var api={render:render,THEMES:THEMES,GIFT_CSS:GIFT_CSS,GIFT_JS:GIFT_JS,esc:esc};
  if(typeof module!=="undefined"&&module.exports){
    module.exports=api;
  }else{
    global.QixiGiftTemplate=api;
  }
})(typeof window!=="undefined"?window:globalThis);






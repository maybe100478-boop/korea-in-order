// 지도·동선 짜기 페이지 (유진님 12-25 「시안 좋아, 사이트에 넣어」) → public/plan-route/index.html
// 원본: tools/route-map/route-map.html (드라이브 테스트/KIO시안/route-map.html, 지도 = 통계청 2013 경계) 를 사이트 밝은 화면 색으로 바꿔 내보낸다.
// 실행: node tools/route-map/make.cjs
const fs = require("fs"), path = require("path");
const src = fs.readFileSync(path.join(__dirname, "route-map.html"), "utf8");
let h = src;
const R = (a, b) => { if (!h.includes(a)) throw new Error("못 찾음: " + a.slice(0, 60)); h = h.split(a).join(b); };

// 1) 머리: 제목·설명·주소·방문 수(GoatCounter, 쿠키 없음)
R("<title>Korea in Order — Plan your route</title>", `<title>Plan your Korea route: which cities, in what order, how many nights — Korea in Order</title>
<meta name="description" content="Pick the Korean cities you want (Seoul, Busan, Gyeongju, Jeju…). We draw the order on a map, split your nights and show what your budget means per day. Free.">
<link rel="canonical" href="https://koreainorder.com/plan-route/">
<link rel="icon" href="/logo-tri2-tab.svg">
<meta name="theme-color" content="#dae0e6">
<script>window.goatcounter = { no_onload: true };</script>
<script data-goatcounter="https://koreainorder.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>`);

// 2) 색: 어두운 남색 → 첫 화면과 같은 밝은 레딧 느낌 (회색 바탕·흰 카드·파란 버튼)
R(":root{ --bg:#0e1320; --card:rgba(255,255,255,.06); --line:rgba(255,255,255,.14); --ink:#f3efe7; --soft:rgba(243,239,231,.66); --accent:#8fb7ff; --pick:#f2b45a; --red:#cd2e3a; }",
  ":root{ --bg:#dae0e6; --card:#fff; --line:#ccd2d8; --ink:#1c1c1c; --soft:#576f76; --accent:#0079d3; --pick:#ff8717; --red:#cd2e3a; }");
h = h.split("background:rgba(255,255,255,.08)").join("background:#f6f7f8")
  .split("background:rgba(255,255,255,.05)").join("background:#f6f7f8")
  .split("background:#1a2134").join("background:#fff")
  .split("stroke:#0e1320").join("stroke:#fff")
  .split("color:#2a1a05").join("color:#fff")
  .split("fill:#2a1a05").join("fill:#fff");
R(".prov{ fill:#27324d;", ".prov{ fill:#c9d1da;");
R(".prov.on{ fill:#5b4a2c; }", ".prov.on{ fill:#ffd9b0; }");
R(".city circle{ fill:#8fa3c7;", ".city circle{ fill:#7c8fa8;");
R(".warn{ color:#ffb4a8;", ".warn{ color:#c0392b;");
R(".bud{ margin-top:10px; padding:10px 12px; border-radius:12px; background:rgba(242,180,90,.12); border:1px solid rgba(242,180,90,.4); }", ".bud{ margin-top:10px; padding:10px 12px; border-radius:12px; background:#fff4e8; border:1px solid #ffc999; }");
h = h.replace("</style>", ".box{ box-shadow:0 1px 2px rgba(0,0,0,.06); } .home{ color:var(--ink); text-decoration:none; } .brand span{ color:var(--red); } .back{ display:inline-block; margin:2px 0 6px; color:var(--accent); font-weight:700; text-decoration:none; font-size:14px; }\n</style>");

// 3) 위: 로고를 누르면 첫 화면, 다른 안내 페이지로 가는 길
R('<div class="top"><div class="brand">Korea <span>in</span> Order</div>', '<div class="top"><a class="home brand" href="/">Korea <span>in</span> Order</a>');
R('<h1 id="h1"></h1>', '<a class="back" id="back" href="/">← Korea in Order</a><h1 id="h1"></h1>');
R('<p class="fine" id="fine"></p>', '<p class="fine" id="fine"></p>\n  <p class="fine"><a href="/guide/">Seoul guides</a> · <a href="/seoul-itinerary/">7-day Seoul plan</a> · <a href="/first-time-korea-faq/">First-time FAQ</a></p>');

// 4) 언어: ?l=ko|ja|zh|tw 또는 폰 언어. 일본어·중국어(간체·번체)는 i18n-extra.js 를 끼워 넣음 (12-25)
const extra = fs.readFileSync(path.join(__dirname, "i18n-extra.js"), "utf8");
R("var L = /^ko/i.test(navigator.language || '') ? 'ko' : 'en';", extra + "\n  var qL = (location.search.match(/[?&]l=(en|ko|ja|zh|tw)/) || [])[1], nl = (navigator.language || '').toLowerCase();\n  var L = qL || (/^ko/.test(nl) ? 'ko' : /^ja/.test(nl) ? 'ja' : /^zh-(tw|hk|mo|hant)/.test(nl) ? 'tw' : /^zh/.test(nl) ? 'zh' : 'en');");
R("(L === 'ko' ? it.subKo : it.subEn)", "(it['sub_' + L] || (L === 'ko' ? it.subKo : it.subEn))");
R('<button data-l="ko">한국어</button>', '<button data-l="ko">한국어</button> <button data-l="ja">日本語</button> <button data-l="zh">简体</button> <button data-l="tw">繁體</button>');
R("(L === 'ko' ? '칸' : ' slots')", "({ ko: '칸', ja: 'コマ', zh: '个时段', tw: '個時段' }[L] || ' slots')");
// 🎲 팀장 회의 12-25: 외국인이 실제로 어떤 도시·관심사를 고르는지 세기 (GoatCounter 이벤트, 쿠키·개인정보 없음)
R("function toggle(k){ var i = st.picks.indexOf(k);", "function gcEv(p){ try { window.goatcounter && window.goatcounter.count && window.goatcounter.count({ path: p, title: p, event: true }); } catch (e) {} }\n  function toggle(k){ if (st.picks.indexOf(k) < 0) gcEv('route-city-' + k); var i = st.picks.indexOf(k);");
R("var k = b.dataset.k, i = st.ints.indexOf(k); st.idk = false;", "var k = b.dataset.k, i = st.ints.indexOf(k); if (i < 0) gcEv('route-int-' + k); st.idk = false;");
// 첫 화면 세기 (페이지를 열었을 때 한 번)
h = h.replace("</body>", "<script>(function f(n){ var g = window.goatcounter; if (g && g.count) g.count({ path: '/plan-route/' }); else if (n < 20) setTimeout(function(){ f(n + 1); }, 500); })(0);</script>\n</body>");
// 언어 단추가 다섯 개라 줄바꿈되게
h = h.replace("</style>", ".top{ flex-wrap:wrap; gap:6px; } .lang{ display:flex; flex-wrap:wrap; gap:4px; }\n</style>");

fs.mkdirSync(path.join(__dirname, "..", "..", "public", "plan-route"), { recursive: true });
fs.writeFileSync(path.join(__dirname, "..", "..", "public", "plan-route", "index.html"), h);
console.log("public/plan-route/index.html", h.length);

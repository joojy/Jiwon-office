(function () {
  "use strict";

  var D = window.OFFICE;
  var MEMO_KEY = "jiwon-office:memos:v1";
  var GROW_KEY = "jiwon-office:grow:v2";
  var INVEST_KEY = "jiwon-office:invest:v1";

  /* v2에서 쓰던 샘플 메모 — 이번 개편에서 뺀 항목. 저장된 기록에 남아 있으면 걸러 냅니다. */
  var RETIRED_MEMOS = ["냉장고 문폭 90cm 확인하고 852L로 주문", "연내 스케일링 예약"];

  var ROOM = {};
  D.rooms.forEach(function (r) { ROOM[r.id] = r; });

  var CAT = {};
  D.grow.cats.forEach(function (c) { CAT[c.id] = c; });

  function roomsOf(zoneId) {
    return D.rooms.filter(function (r) { return r.zone === zoneId; });
  }

  function zoneOfRoom(id) {
    return ROOM[id] ? ROOM[id].zone : null;
  }

  var state = {
    tab: "home",
    zoneFilter: "all",
    assignTab: "visit",
    approvalFilter: "전체",
    growCat: "read",
    copied: false,
    memos: loadMemos(),
    grow: loadGrow(),
    invest: loadInvest()
  };

  /* ---------- helpers ---------- */
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function isoDate(d) {
    var m = String(d.getMonth() + 1);
    var day = String(d.getDate());
    return d.getFullYear() + "-" + (m.length < 2 ? "0" + m : m) + "-" + (day.length < 2 ? "0" + day : day);
  }

  function today() { return isoDate(new Date()); }

  function fmtDate(iso) {
    var p = String(iso || "").split("-");
    if (p.length !== 3) return iso || "";
    return Number(p[1]) + "/" + Number(p[2]);
  }

  function chips(list) {
    return list.map(function (c) {
      return '<span class="chip tone-' + c.tone + '"><i class="dot"></i>' + esc(c.text) + "</span>";
    }).join("");
  }

  function subtabs(list, active, attr) {
    return '<div class="sub" role="group">' + list.map(function (t) {
      var on = t.key === active ? " on" : "";
      return '<button class="sub-b' + on + '" type="button" ' + attr + '="' + t.key + '">' +
        (t.emoji ? '<span class="em">' + t.emoji + "</span>" : "") + esc(t.label) +
        (t.count == null ? "" : "<b>" + esc(t.count) + "</b>") + "</button>";
    }).join("") + "</div>";
  }

  /* ---------- storage ---------- */
  function loadMemos() {
    try {
      var raw = localStorage.getItem(MEMO_KEY);
      if (!raw) return D.memos.map(function (m) { return Object.assign({}, m); });
      var parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) throw new Error("bad");
      return parsed.map(function (m, i) {
        return {
          id: m.id || "m" + i,
          text: String(m.text || ""),
          done: !!m.done,
          tag: m.tag ? String(m.tag) : ""
        };
      }).filter(function (m) {
        return RETIRED_MEMOS.indexOf(m.text) < 0;
      });
    } catch (e) {
      return D.memos.map(function (m) { return Object.assign({}, m); });
    }
  }

  function saveMemos() {
    try { localStorage.setItem(MEMO_KEY, JSON.stringify(state.memos)); } catch (e) {}
  }

  /* 자기계발 기록 — { id, cat, date, book, text, name, amount, lang, method, words } */
  function cleanRec(r, i) {
    var cats = D.grow.cats.map(function (c) { return c.id; });
    var cat = cats.indexOf(r.cat) >= 0 ? r.cat : "read";
    var date = /^\d{4}-\d{2}-\d{2}$/.test(String(r.date || "")) ? String(r.date) : today();
    return {
      id: String(r.id || "r" + i + "-" + Math.random().toString(36).slice(2, 6)),
      cat: cat,
      date: date,
      at: Number(r.at) || 0,
      book: String(r.book || ""),
      text: String(r.text || ""),
      name: String(r.name || ""),
      amount: String(r.amount || ""),
      lang: String(r.lang || ""),
      method: String(r.method || ""),
      words: String(r.words || "")
    };
  }

  function loadGrow() {
    try {
      var raw = localStorage.getItem(GROW_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      var items = parsed && Array.isArray(parsed.items) ? parsed.items : null;
      if (!items) throw new Error("bad");
      return items.map(cleanRec);
    } catch (e) {
      return [];
    }
  }

  function saveGrow() {
    try { localStorage.setItem(GROW_KEY, JSON.stringify({ v: 2, items: state.grow })); } catch (e) {}
  }

  /* 투자 기록 — { id, date, name, rate, memo } */
  function cleanInvest(r, i) {
    var date = /^\d{4}-\d{2}-\d{2}$/.test(String(r.date || "")) ? String(r.date) : today();
    return {
      id: String(r.id || "i" + i + "-" + Math.random().toString(36).slice(2, 6)),
      date: date,
      at: Number(r.at) || 0,
      name: String(r.name || ""),
      rate: String(r.rate == null ? "" : r.rate),
      memo: String(r.memo || "")
    };
  }

  function loadInvest() {
    try {
      var raw = localStorage.getItem(INVEST_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      var items = parsed && Array.isArray(parsed.items) ? parsed.items : null;
      if (!items) throw new Error("bad");
      return items.map(cleanInvest);
    } catch (e) {
      return [];
    }
  }

  function saveInvest() {
    try { localStorage.setItem(INVEST_KEY, JSON.stringify({ v: 1, items: state.invest })); } catch (e) {}
  }

  function newestFirst(list) {
    return list.slice().sort(function (a, b) {
      if (a.date !== b.date) return a.date < b.date ? 1 : -1;
      return (b.at || 0) - (a.at || 0);
    });
  }

  /* ---------- header ---------- */
  function navItems() {
    var out = [];
    D.zones.forEach(function (z, idx) {
      if (idx > 0) out.push({ kind: "sep" });
      out.push({ kind: "zone", id: z.id, emoji: z.emoji, label: z.name });
      roomsOf(z.id).forEach(function (r) {
        out.push({ kind: "tab", id: r.id, emoji: r.emoji, label: r.short, zone: z.id });
      });
    });
    out.push({ kind: "sep" });
    out.push({ kind: "tab", id: "memo", emoji: "📝", label: "메모" });
    return out;
  }

  function renderHeader() {
    var activeZone = state.tab === "home"
      ? (state.zoneFilter === "all" ? null : state.zoneFilter)
      : zoneOfRoom(state.tab);

    var tabs = navItems().map(function (t) {
      if (t.kind === "sep") return '<span class="tab-sep" aria-hidden="true"></span>';
      if (t.kind === "zone") {
        var zon = t.id === activeZone ? " on" : "";
        return '<button class="tab-zone' + zon + '" type="button" data-go="home" data-zonefilter="' + t.id +
          '" aria-label="' + esc(t.label) + ' 홈 보기"><i aria-hidden="true">' + t.emoji + "</i>" + esc(t.label) + "</button>";
      }
      var on = t.id === state.tab ? " on" : "";
      return '<button class="tab' + on + '" data-go="' + t.id + '" type="button" aria-current="' +
        (on ? "page" : "false") + '"><span class="em">' + t.emoji + "</span>" + esc(t.label) + "</button>";
    }).join("");

    return '' +
      '<header class="top">' +
        '<div class="brand" data-go="home" data-zonefilter="all" role="link" tabindex="0" aria-label="홈으로">' +
          '<span class="mark split" aria-hidden="true"><i>🏢</i><i>🏠</i></span>' +
          '<div class="brand-text">' +
            "<h1>" + esc(D.meta.appName) + "</h1>" +
            "<p>" + esc(D.meta.subtitle) + "</p>" +
          "</div>" +
          '<span class="snapshot"><i></i>' + esc(D.meta.snapshot) + "</span>" +
        "</div>" +
        '<nav class="tabs" aria-label="오피스·집 방 이동">' + tabs + "</nav>" +
      "</header>";
  }

  /* ---------- home ---------- */
  function roomMeta(r) {
    if (r.id === "grow") {
      var n = state.grow.length;
      return n ? "기록 " + n + "건" : "아직 기록 없음";
    }
    if (r.id === "invest") {
      var m = state.invest.length;
      return m ? "기록 " + m + "건 · 초안 준비" : "아직 기록 없음";
    }
    return r.meta;
  }

  function jejuCard() {
    var w = D.jeju.weather;
    var news = D.jeju.news.map(function (n) {
      return '<div class="news">' +
        '<span class="n-ic" aria-hidden="true">' + n.emoji + "</span>" +
        '<div class="n-body"><strong>' + esc(n.title) + "</strong><span>" + esc(n.meta) + "</span></div>" +
        '<span class="tag k-' + esc(n.tag) + '">' + esc(n.tag) + "</span>" +
        "</div>";
    }).join("");

    return '' +
      '<section class="card jeju-card">' +
        '<div class="card-head">' +
          '<span class="eyebrow">Jeju · Nohyeong</span>' +
          '<span class="hint">' + esc(w.place) + "</span>" +
        "</div>" +
        '<div class="wmain">' +
          '<div class="wtemp">' + esc(w.temp) + "<sup>°C</sup></div>" +
          '<div class="winfo"><strong>' + esc(w.sky) + " · " + esc(w.high) + " / " + esc(w.low) + "</strong>" +
            "<span>" + esc(w.feels) + "</span><span>" + esc(w.rain) + " · " + esc(w.sun) + "</span></div>" +
        "</div>" +
        '<div class="wgrid">' +
          '<div class="wcell"><span>미세먼지</span><b>' + esc(w.dust) + "</b></div>" +
          '<div class="wcell"><span>측정값 ㎍/㎥</span><b>' + esc(w.dustDetail) + "</b></div>" +
        "</div>" +
        '<div class="hint" style="margin-top:9px">' + esc(w.observed) + "</div>" +
        '<div class="news-head"><span class="eyebrow">' + esc(D.jeju.newsTitle) + "</span>" +
          '<span class="hint">' + esc(D.jeju.newsNote) + "</span></div>" +
        '<div class="news-list">' + news + "</div>" +
      "</section>";
  }

  function roomList(zoneId) {
    return roomsOf(zoneId).map(function (r) {
      return '<button class="room" type="button" data-go="' + r.id + '">' +
        '<span class="room-ic tone-' + r.tone + '">' + r.emoji + "</span>" +
        '<span class="room-txt"><strong>' + esc(r.label) + "</strong><span>" + esc(r.summary) + "</span>" +
          '<em class="room-meta">' + esc(roomMeta(r)) + "</em></span>" +
        '<span class="room-go" aria-hidden="true">›</span>' +
        "</button>";
    }).join("");
  }

  function viewHome() {
    var zf = state.zoneFilter;
    var zones = D.zones.filter(function (z) { return zf === "all" || z.id === zf; });

    var seg = '<div class="seg" role="group" aria-label="영역 보기">' +
      [["all", "🗂️", "전체"], ["office", "🏢", "오피스"], ["home", "🏠", "집"]].map(function (k) {
        var on = k[0] === zf ? " on" : "";
        var n = k[0] === "all" ? D.rooms.length : roomsOf(k[0]).length;
        return '<button class="seg-b' + on + '" type="button" data-zonefilter="' + k[0] + '">' +
          '<span class="em">' + k[1] + "</span>" + k[2] + "<b>" + n + "</b></button>";
      }).join("") + "</div>";

    var badges = D.zones.map(function (z) {
      var dim = zf !== "all" && zf !== z.id ? " dim" : "";
      return '<span class="zone-badge zb-' + z.id + dim + '" aria-hidden="true">' +
        z.emoji + " " + esc(z.name) + "</span>";
    }).join("");

    var pins = D.rooms.filter(function (r) { return r.pin; }).map(function (r) {
      var dim = zf !== "all" && zf !== r.zone ? " dim" : "";
      return '<button class="pin pin-' + r.zone + dim + '" type="button" data-go="' + r.id +
        '" style="left:' + r.x + "%;top:" + r.y + '%" aria-label="' + esc(r.label) + ' 열기">' +
        '<span class="em">' + r.emoji + "</span>" + esc(r.pin) + "</button>";
    }).join("");

    var blocks = zones.map(function (z) {
      return '<section class="zone-block zone-' + z.id + '">' +
        '<div class="zone-head">' +
          '<span class="zh-ic">' + z.emoji + "</span>" +
          '<span class="zh-txt"><strong>' + esc(z.name) + "</strong><span>" + esc(z.sub) + "</span></span>" +
          '<span class="zh-count">' + roomsOf(z.id).length + "실</span>" +
        "</div>" +
        (z.id === "home" ? jejuCard() : "") +
        '<div class="card flat room-list">' + roomList(z.id) + "</div>" +
      "</section>";
    }).join("");

    var rows = D.deadlines.filter(function (d) {
      return zf === "all" || zoneOfRoom(d.id) === zf;
    }).map(function (d) {
      var r = ROOM[d.id] || { emoji: "•", zone: "office" };
      return '<button class="row" type="button" data-go="' + d.id + '">' +
        '<span class="zmini z-' + r.zone + '" aria-hidden="true">' + r.emoji + "</span>" +
        '<span class="txt"><strong>' + esc(d.title) + "</strong><span>" + esc(d.meta) + "</span></span>" +
        '<span class="go" aria-hidden="true">›</span>' +
        "</button>";
    }).join("");

    var listBody = rows || '<div class="empty">이 영역에는 급한 마감이 없어요.<br>방 안에서 자세히 볼 수 있어요.</div>';
    var count = D.deadlines.filter(function (d) { return zf === "all" || zoneOfRoom(d.id) === zf; }).length;

    return '' +
      '<div class="view-enter">' +
        '<section class="card hero">' +
          '<div class="eyebrow">Workspace</div>' +
          "<h2>지원님, <b>오피스 3실</b>과 <b>집 3실</b>이<br>오늘을 기다리고 있어요</h2>" +
          "<p>위에서 영역을 고르면 지도와 방 목록이 그 영역만 보여요.</p>" +
          '<div class="chips">' + chips(D.chips) + "</div>" +
        "</section>" +

        seg +

        '<section class="card map-card">' +
          '<div class="map-head">' +
            '<span class="eyebrow">Office &amp; Home map</span>' +
            '<span class="hint">핀을 눌러 이동</span>' +
          "</div>" +
          '<div class="map-wrap zf-' + zf + '">' +
            '<img src="assets/office-home-map.jpg" alt="왼쪽은 책상·화이트보드가 있는 오피스, 오른쪽은 소파·러그가 있는 집 거실로 나뉜 아이소메트릭 미니어처" width="1254" height="1254">' +
            badges + pins +
          "</div>" +
          '<div class="map-legend"><span class="lg lg-office">🏢 업무</span><span class="lg lg-home">🏠 생활</span></div>' +
        "</section>" +

        blocks +

        '<section class="card" style="margin-top:14px">' +
          '<div class="card-head">' +
            '<div><div class="eyebrow">This week</div>' +
            '<h3 style="margin:6px 0 0;font-size:16px;letter-spacing:-.03em">이번 주 마감 · 우선 확인 ' +
            '<span class="memo-count">' + count + "</span></h3></div>" +
            '<span class="hint">' + esc(D.meta.snapshot) + "</span>" +
          "</div>" +
          '<div class="list">' + listBody + "</div>" +
        "</section>" +

        '<p class="foot">88미식&amp;까사드제주 중화권마케팅 · 청담루이 승인요청 · ' + esc(D.meta.scan) + "<br>" +
          "Jiwon Office for 주지원</p>" +
      "</div>";
  }

  /* ---------- 공통 조각 ---------- */
  function roomCrumb(id) {
    var r = ROOM[id];
    if (!r) return "";
    var z = D.zones.filter(function (x) { return x.id === r.zone; })[0];
    return '<div class="crumb"><button class="crumb-zone z-' + z.id + '" type="button" data-go="home" data-zonefilter="' + z.id + '">' +
      z.emoji + " " + esc(z.name) + '</button><span aria-hidden="true">›</span><b>' + r.emoji + " " + esc(r.label) + "</b></div>";
  }

  function blank(box, emoji) {
    return '<div class="blank">' +
      (emoji ? '<span class="blank-ic" aria-hidden="true">' + emoji + "</span>" : "") +
      "<strong>" + esc(box.title) + "</strong>" +
      "<p>" + esc(box.body) + "</p>" +
      "</div>";
  }

  function regionBars(regions) {
    return regions.map(function (r) {
      var pct = Math.round((r.done / Math.max(1, r.done + r.waiting)) * 100);
      return '<div class="region">' +
        '<div class="region-top"><strong>' + esc(r.name) + "</strong><em>" + esc(r.counts.map(function (c) {
          return c.label + " " + c.value;
        }).join(" · ")) + "</em></div>" +
        '<div class="bar"><i style="width:' + pct + '%"></i></div>' +
        '<div class="counts">' + r.counts.map(function (c) {
          return '<span class="chip tone-' + c.tone + '"><i class="dot"></i>' + esc(c.label) + " " + c.value + "</span>";
        }).join("") + "</div>" +
        '<div class="hint" style="margin-top:8px">후기완료 ' + r.done + " / 대기 " + r.waiting + " · 업장 " + r.stores + "곳</div>" +
        "</div>";
    }).join("");
  }

  /* ---------- 💼 영업 ---------- */
  function viewSales() {
    var fields = D.sales.fields.map(function (f) {
      return '<span class="ghost-field">' + esc(f) + "</span>";
    }).join("");

    return '' +
      '<div class="view-enter">' +
        roomCrumb("sales") +
        '<section class="card hero" style="padding-bottom:16px">' +
          '<div class="eyebrow">Sales</div>' +
          '<h2 style="font-size:20px">계약업장과<br>상품명을 모으는 자리</h2>' +
          "<p>어떤 업장과 어떤 상품으로 진행하는지 여기에 쌓아 둘게요.</p>" +
          '<div class="chips">' +
            '<span class="chip tone-sky"><i class="dot"></i>계약업장</span>' +
            '<span class="chip tone-sky"><i class="dot"></i>상품명</span>' +
            '<span class="chip tone-sky"><i class="dot"></i>계약기간</span>' +
          "</div>" +
        "</section>" +

        '<section class="card flat">' +
          blank(D.sales.blank, "💼") +
          '<div class="ghost-row">' + fields + "</div>" +
        "</section>" +
      "</div>";
  }

  /* ---------- 📋 배정 ---------- */
  function visitBlock(block) {
    var items = block.items.map(function (v) {
      return '<div class="visit">' +
        '<span class="time">' + esc(v.time) + "</span>" +
        '<span class="who"><strong>' + esc(v.store) + "</strong><span>" + esc(v.name) + "</span></span>" +
        '<span class="tag k-' + esc(v.kind) + '">' + esc(v.kind) + "</span>" +
        "</div>";
    }).join("");

    return '<div class="sec-title"><h3>' + esc(block.label) + "</h3><span>" + esc(block.note) + "</span></div>" +
      '<div class="card flat">' + items + "</div>";
  }

  function viewAssign() {
    var A = D.assign;
    var f = state.approvalFilter;
    var filtered = A.items.filter(function (a) { return f === "전체" || a.region === f; });

    var filters = ["전체", "서울", "부산"].map(function (k) {
      var on = k === f ? " on" : "";
      var n = k === "전체" ? A.items.length : A.items.filter(function (a) { return a.region === k; }).length;
      return '<button class="fchip' + on + '" type="button" data-filter="' + k + '">' + k + " " + n + "</button>";
    }).join("");

    var cards = filtered.map(function (a) {
      return '<div class="appr">' +
        '<div class="appr-top"><strong>' + esc(a.store) + "</strong>" +
          '<span class="tag k-' + esc(a.kind) + '">' + esc(a.kind) + "</span>" +
          '<span class="no">NO.' + esc(a.no) + "</span></div>" +
        '<div class="appr-mid"><span class="name">' + esc(a.name) + "</span>" +
          '<span class="when">' + esc(a.date) + " " + esc(a.time) + "</span></div>" +
        '<div class="appr-foot"><span>' + esc(a.region) + " · " + esc(a.cell) + "</span>" +
          '<span class="hint">SNS 비공개</span></div>' +
        "</div>";
    }).join("");

    var cd = A.cheongdam.map(function (c) {
      return '<div class="appr">' +
        '<div class="appr-top"><strong>' + esc(c.name) + "</strong>" +
          '<span class="tag k-체험단">체험단</span>' +
          (c.passed ? '<span class="no" style="color:#c14f3b">예약일 지남</span>' : '<span class="no">해외</span>') + "</div>" +
        '<div class="appr-mid"><span>요청 ' + esc(c.date) + "</span>" +
          '<span class="when">' + esc(c.reserve) + "</span></div>" +
        '<div class="appr-foot"><span>팔로워 ' + esc(c.followers || "-") + "</span>" +
          '<span class="hint">시트 비공개</span></div>' +
        "</div>";
    }).join("");

    var checks = A.checks.map(function (c) {
      return '<div class="warn">' +
        "<h4>" + esc(c.title) + "</h4>" +
        '<div class="meta">' + esc(c.meta) + "</div>" +
        "<p>" + esc(c.body) + "</p>" +
        '<span class="tag">' + esc(c.tag) + "</span>" +
        "</div>";
    }).join("");

    var totals = A.regions.reduce(function (acc, r) {
      return { done: acc.done + r.done, waiting: acc.waiting + r.waiting };
    }, { done: 0, waiting: 0 });

    // 대기 건수는 데이터에서 계산 — 날마다 data.js만 갱신하면 화면 숫자가 따라옵니다.
    var seoulN = A.items.filter(function (a) { return a.region === "서울"; }).length;
    var busanN = A.items.filter(function (a) { return a.region === "부산"; }).length;
    var pending = A.items.length + A.cheongdam.length + A.checks.length;

    var statRow = '<div class="stat-row">' +
      '<div class="stat tone-red"><b>' + totals.waiting + "</b><span>후기대기</span></div>" +
      '<div class="stat tone-green"><b>' + totals.done + "</b><span>후기완료</span></div>" +
      '<div class="stat tone-sky"><b>' + A.items.length + "</b><span>신규배정</span></div>" +
      "</div>";

    var body;
    if (state.assignTab === "approve") {
      body = '' +
        '<div class="sec-title"><h3>88미식 · 신규배정건</h3><span>' + esc(A.updated) + "</span></div>" +
        '<section class="card flat">' +
          '<div class="filters">' + filters + "</div>" +
          "<div>" + cards + "</div>" +
        "</section>" +
        '<div class="sec-title"><h3>청담루이 · 승인요청</h3><span>대기 ' + A.cheongdam.length + "건</span></div>" +
        '<section class="card flat">' +
          '<p style="margin:0 0 10px;font-size:11px;color:#6d6154;line-height:1.6">' + esc(A.cheongdamNote) + "</p>" +
          cd +
        "</section>";
    } else if (state.assignTab === "check") {
      body = '' +
        '<div class="sec-title"><h3>확인 필요</h3><span>기록이 어긋난 건 · 직접 볼 건</span></div>' +
        '<section class="card flat">' + checks + "</section>";
    } else {
      body = '' +
        visitBlock(A.today) +
        visitBlock(A.tomorrow) +
        '<div class="sec-title"><h3>지역별 현황</h3><span>후기대기 / 완료</span></div>' +
        '<section class="card flat">' + regionBars(A.regions) + statRow + "</section>" +
        '<div class="callout" style="margin-top:14px">' +
          "<h4>후기가 병목이에요</h4>" +
          "<p>" + esc(D.close.callout) + "</p>" +
        "</div>";
    }

    return '' +
      '<div class="view-enter">' +
        roomCrumb("assign") +
        '<section class="card hero" style="padding-bottom:16px">' +
          '<div class="eyebrow">Assignment</div>' +
          '<h2 style="font-size:20px">지금 처리 기다리는<br><b>' + pending + "건</b>이 있어요</h2>" +
          "<p>88미식 " + A.items.length + "건 · 청담루이 " + A.cheongdam.length + "건 · 확인 필요 " + A.checks.length + "건</p>" +
          '<div class="chips">' +
            '<span class="chip tone-red"><i class="dot"></i>서울 ' + seoulN + "</span>" +
            '<span class="chip tone-amber"><i class="dot"></i>부산 ' + busanN + "</span>" +
            '<span class="chip tone-plum"><i class="dot"></i>청담루이 ' + A.cheongdam.length + "</span>" +
            '<span class="chip tone-sky"><i class="dot"></i>확인 ' + A.checks.length + "</span>" +
          "</div>" +
          '<div class="hint" style="margin-top:11px">신규배정건 ' + esc(A.updated) + "</div>" +
        "</section>" +

        subtabs([
          { key: "visit", emoji: "🗓️", label: "방문·현황" },
          { key: "approve", emoji: "📥", label: "승인 대기", count: A.items.length + A.cheongdam.length },
          { key: "check", emoji: "⚠️", label: "확인 필요", count: A.checks.length }
        ], state.assignTab, "data-assign") +

        body +
      "</div>";
  }

  /* ---------- 📊 마감 ---------- */
  function viewClose() {
    var A = D.assign;
    var regions = A.regions;
    var done = regions.reduce(function (s, r) { return s + r.done; }, 0);
    var waiting = regions.reduce(function (s, r) { return s + r.waiting; }, 0);
    var pct = Math.round((done / Math.max(1, done + waiting)) * 100);
    var planned = regions.reduce(function (s, r) {
      var c = r.counts.filter(function (x) { return x.label === "방문예정"; })[0];
      return s + (c ? c.value : 0);
    }, 0);

    var left = D.close.deadline;

    return '' +
      '<div class="view-enter">' +
        roomCrumb("close") +
        '<section class="card hero close-hero">' +
          '<div class="eyebrow">Monthly close</div>' +
          "<h2 style=\"font-size:20px\">" + esc(D.close.month) + " 마감 <b>" + esc(D.close.dday) + "</b> · " + esc(left) + "까지</h2>" +
          "<p>" + esc(D.close.note) + "</p>" +
          '<div class="gbar"><i style="width:' + pct + '%"></i></div>' +
          '<div class="ghint"><span>후기완료 ' + pct + "%</span><span>완료 " + done + " · 대기 " + waiting + "</span></div>" +
          '<div class="chips" style="margin-top:12px">' +
            '<span class="chip tone-green"><i class="dot"></i>후기완료 ' + done + "</span>" +
            '<span class="chip tone-red"><i class="dot"></i>후기대기 ' + waiting + "</span>" +
            '<span class="chip tone-sky"><i class="dot"></i>방문예정 ' + planned + "</span>" +
          "</div>" +
        "</section>" +

        '<div class="sec-title"><h3>지역별 집계</h3><span>후기완료 / 후기대기</span></div>' +
        '<section class="card flat">' + regionBars(regions) + "</section>" +

        '<div class="sec-title"><h3>리포트 · 추가계약</h3><span>아직 없음</span></div>' +
        '<section class="card flat">' + blank(D.close.blank, "📄") + "</section>" +
      "</div>";
  }

  /* ---------- 🌱 자기계발 ---------- */
  function growForm(cat) {
    var c = CAT[cat];
    var fields = c.fields.map(function (f) {
      var common = 'id="gf-' + f.key + '" name="' + f.key + '" aria-label="' + esc(f.label) + '" maxlength="' + (f.max || 120) + '" placeholder="' + esc(f.placeholder) + '"';
      if (f.long) {
        return '<label class="fld"><span>' + esc(f.label) + "</span><textarea " + common + " rows=\"3\"></textarea></label>";
      }
      return '<label class="fld"><span>' + esc(f.label) + "</span><input type=\"text\" " + common + "></label>";
    }).join("");

    return '<section class="card flat">' +
      '<div class="card-head"><span class="eyebrow">' + c.emoji + " " + esc(c.label) + " 기록</span><span class=\"hint\">이 기기에 저장</span></div>" +
      '<form class="rec-form" id="grow-form" data-cat="' + c.id + '" autocomplete="off">' +
        '<label class="fld date"><span>날짜</span><input type="date" id="gf-date" name="date" value="' + today() + '"></label>' +
        fields +
        '<button type="submit" class="solid">기록 추가</button>' +
      "</form>" +
      "</section>";
  }

  function growRecRow(r) {
    var date = '<span class="rec-date">' + fmtDate(r.date) + "</span>";
    var body;
    if (r.cat === "read") {
      body = "<strong>" + esc(r.book || "제목 없음") + "</strong>" +
        (r.text ? "<p>" + esc(r.text) + "</p>" : "");
    } else if (r.cat === "move") {
      body = "<strong>" + esc(r.name || "운동") + "</strong>" +
        (r.amount ? "<p>" + esc(r.amount) + "</p>" : "");
    } else {
      body = "<strong>" + esc(r.lang || "제2외국어") + (r.method ? " · " + esc(r.method) : "") + "</strong>" +
        (r.words ? "<p>" + esc(r.words) + "</p>" : "");
    }
    return '<div class="rec">' + date +
      '<div class="rec-body">' + body + "</div>" +
      '<button class="del" type="button" data-grow-del="' + esc(r.id) + '" aria-label="삭제">×</button>' +
      "</div>";
  }

  function viewGrow() {
    var cat = CAT[state.growCat] ? state.growCat : "read";
    var c = CAT[cat];
    var mine = newestFirst(state.grow.filter(function (r) { return r.cat === cat; }));

    var counts = D.grow.cats.map(function (x) {
      return state.grow.filter(function (r) { return r.cat === x.id; }).length;
    });
    var total = state.grow.length;
    var weekStart = isoDate(new Date(Date.now() - 6 * 86400000));
    var week = state.grow.filter(function (r) { return r.date >= weekStart; }).length;

    var rows = mine.length ? mine.map(growRecRow).join("") : '<div class="empty">' + esc(c.empty) + "</div>";

    var tabs = D.grow.cats.map(function (x, i) {
      return { key: x.id, emoji: x.emoji, label: x.label, count: counts[i] };
    });

    return '' +
      '<div class="view-enter">' +
        roomCrumb("grow") +
        '<section class="card hero grow-hero">' +
          '<div class="eyebrow">Growth</div>' +
          "<h2 style=\"font-size:20px\">꾸준히 남기는 기록</h2>" +
          "<p>" + esc(D.grow.intro) + "</p>" +
          '<div class="chips">' +
            '<span class="chip tone-amber"><i class="dot"></i>전체 ' + total + "건</span>" +
            '<span class="chip tone-green"><i class="dot"></i>최근 7일 ' + week + "건</span>" +
          "</div>" +
        "</section>" +

        subtabs(tabs, cat, "data-growcat") +
        growForm(cat) +

        '<div class="sec-title"><h3>' + c.emoji + " " + esc(c.label) + " 기록</h3><span>" + mine.length + "건</span></div>" +
        '<section class="card flat"><div class="rec-list">' + rows + "</div></section>" +
        '<p class="foot">기록은 이 기기에만 저장돼요 (localStorage). 브라우저 데이터를 지우면 함께 사라져요.</p>' +
      "</div>";
  }

  /* ---------- 🤖 AI 수익화 ---------- */
  function viewAi() {
    return '' +
      '<div class="view-enter">' +
        roomCrumb("ai") +
        '<section class="card hero" style="padding-bottom:16px">' +
          '<div class="eyebrow">AI revenue</div>' +
          '<h2 style="font-size:20px">AI 수익화</h2>' +
          "<p>아직 정해진 게 없어요. 쓸 만한 아이디어가 잡히면 여기서부터 시작해요.</p>" +
          '<div class="chips"><span class="chip tone-plum"><i class="dot"></i>미정</span></div>' +
        "</section>" +
        '<section class="card flat">' + blank(D.ai.blank, "🤖") + "</section>" +
      "</div>";
  }

  /* ---------- 📈 투자 ---------- */
  function rateChip(rate) {
    var s = String(rate || "").trim();
    if (!s) return "";
    var num = parseFloat(s.replace(/[^0-9.\-]/g, ""));
    var sign = /^\-/.test(s) || num < 0 ? "neg" : "pos";
    var shown = s.indexOf("%") >= 0 ? s : s + "%";
    return '<span class="rate ' + sign + '">' + (num > 0 && s.charAt(0) !== "+" ? "+" : "") + esc(shown) + "</span>";
  }

  function investRow(r) {
    return '<div class="rec">' +
      '<span class="rec-date">' + fmtDate(r.date) + "</span>" +
      '<div class="rec-body"><strong>' + esc(r.name || "기록") + "</strong>" +
        (r.memo ? "<p>" + esc(r.memo) + "</p>" : "") + "</div>" +
      rateChip(r.rate) +
      '<button class="del" type="button" data-invest-del="' + esc(r.id) + '" aria-label="삭제">×</button>' +
      "</div>";
  }

  function threadsDraft() {
    var recs = newestFirst(state.invest).slice(0, 6);
    if (!recs.length) return "";
    var lines = ["📈 " + D.invest.draft.intro];
    recs.forEach(function (r) {
      var rate = String(r.rate || "").trim();
      var rateTxt = rate ? " " + (parseFloat(rate) > 0 && rate.charAt(0) !== "+" ? "+" : "") + rate + (rate.indexOf("%") >= 0 ? "" : "%") : "";
      lines.push("• " + fmtDate(r.date) + " " + (r.name || "기록") + rateTxt + (r.memo ? " — " + r.memo : ""));
    });
    lines.push("");
    lines.push(D.invest.draft.outro);
    return lines.join("\n");
  }

  function viewInvest() {
    var recs = newestFirst(state.invest);
    var fields = D.invest.fields.map(function (f) {
      var extra = f.rate ? ' inputmode="decimal"' : "";
      return '<label class="fld"><span>' + esc(f.label) + "</span>" +
        '<input type="text" id="if-' + f.key + '" name="' + f.key + '" maxlength="' + (f.max || 60) + '"' + extra +
        ' placeholder="' + esc(f.placeholder) + '" aria-label="' + esc(f.label) + '"></label>';
    }).join("");

    var draft = threadsDraft();
    var draftBox = draft
      ? '<pre class="draft" aria-label="Threads 초안">' + esc(draft) + "</pre>" +
        '<button class="solid copy' + (state.copied ? " done" : "") + '" type="button" data-copy>' +
          (state.copied ? "복사했어요 ✓" : "초안 복사") + "</button>"
      : '<div class="empty">' + esc(D.invest.draft.empty) + "</div>";

    return '' +
      '<div class="view-enter">' +
        roomCrumb("invest") +
        '<section class="card hero invest-hero">' +
          '<div class="eyebrow">Invest</div>' +
          '<h2 style="font-size:20px">꾸준한 <b>복리</b> 투자</h2>' +
          "<p>" + esc(D.invest.intro) + "</p>" +
          '<div class="chips">' +
            '<span class="chip tone-green"><i class="dot"></i>기록 ' + recs.length + "건</span>" +
            '<span class="chip tone-sky"><i class="dot"></i>Threads 초안</span>' +
          "</div>" +
        "</section>" +

        '<section class="card flat">' +
          '<div class="card-head"><span class="eyebrow">새 기록</span><span class="hint">이 기기에 저장</span></div>' +
          '<form class="rec-form" id="invest-form" autocomplete="off">' +
            '<label class="fld date"><span>날짜</span><input type="date" id="if-date" name="date" value="' + today() + '"></label>' +
            fields +
            '<button type="submit" class="solid">기록 추가</button>' +
          "</form>" +
        "</section>" +

        '<div class="sec-title"><h3>투자 기록</h3><span>' + recs.length + "건</span></div>" +
        '<section class="card flat"><div class="rec-list">' +
          (recs.length ? recs.map(investRow).join("") : '<div class="empty">' + esc(D.invest.empty) + "</div>") +
        "</div></section>" +

        '<div class="sec-title"><h3>Threads 초안</h3><span>' + (draft ? recs.length + "건으로 생성" : "기록 대기") + "</span></div>" +
        '<section class="card flat threads">' + draftBox + "</section>" +
        '<p class="foot">초안은 최근 기록 6건으로 만들어져요. 복사해서 Threads에 붙여 넣으면 돼요.</p>' +
      "</div>";
  }

  /* ---------- 메모 ---------- */
  function viewMemo() {
    var total = state.memos.length;
    var done = state.memos.filter(function (m) { return m.done; }).length;

    var list = state.memos.length
      ? state.memos.map(function (m) {
          return '<div class="memo' + (m.done ? " done" : "") + '" data-id="' + esc(m.id) + '">' +
            '<button class="cb" type="button" data-toggle="' + esc(m.id) + '" aria-pressed="' + m.done +
              '" aria-label="완료 표시">✓</button>' +
            '<div class="body"><p>' + esc(m.text) + "</p>" +
              (m.tag ? '<span class="tag">' + esc(m.tag) + "</span>" : "") + "</div>" +
            '<button class="del" type="button" data-del="' + esc(m.id) + '" aria-label="삭제">×</button>' +
            "</div>";
        }).join("")
      : '<div class="empty">아직 메모가 없어요.<br>위에 적고 <b>추가</b>를 눌러 주세요.</div>';

    return '' +
      '<div class="view-enter">' +
        '<section class="card">' +
          '<div class="card-head"><div><div class="eyebrow">Memo</div>' +
            '<h3 style="margin:6px 0 0;font-size:16px;letter-spacing:-.03em">할 일 · 메모</h3></div>' +
            '<span class="memo-count">' + done + " / " + total + " 완료</span></div>" +
          '<form class="memo-add" id="memo-form" autocomplete="off">' +
            '<input id="memo-input" type="text" maxlength="120" placeholder="예) 남산등심 12/9 건 확인" aria-label="새 메모">' +
            '<button type="submit">추가</button>' +
          "</form>" +
        "</section>" +

        '<section class="card flat" id="memo-list">' + list + "</section>" +
        '<p class="foot">이 기기에만 저장돼요 (localStorage). 브라우저 데이터를 지우면 함께 사라져요.</p>' +
      "</div>";
  }

  /* ---------- render ---------- */
  var VIEWS = {
    home: viewHome,
    sales: viewSales,
    assign: viewAssign,
    close: viewClose,
    grow: viewGrow,
    ai: viewAi,
    invest: viewInvest,
    memo: viewMemo
  };

  function setupTabs() {
    var nav = document.querySelector(".tabs");
    if (!nav) return;

    function fade() {
      var max = nav.scrollWidth - nav.clientWidth;
      nav.classList.toggle("fade-l", nav.scrollLeft > 4);
      nav.classList.toggle("fade-r", nav.scrollLeft < max - 4);
    }

    var on = nav.querySelector(".tab.on");
    if (on) {
      var target = on.offsetLeft - (nav.clientWidth - on.offsetWidth) / 2;
      nav.scrollLeft = Math.max(0, Math.min(target, nav.scrollWidth - nav.clientWidth));
    } else {
      nav.scrollLeft = 0;
    }

    nav.addEventListener("scroll", fade, { passive: true });
    window.addEventListener("resize", fade);
    fade();
  }

  function render(scroll) {
    var app = document.getElementById("app");
    var view = VIEWS[state.tab] || viewHome;
    app.innerHTML = renderHeader() + '<main id="view" data-tab="' + state.tab + '">' + view() + "</main>";
    var label = ROOM[state.tab] ? ROOM[state.tab].label : state.tab === "memo" ? "메모" : "홈";
    document.title = label + " · " + D.meta.appName;
    setupTabs();
    if (scroll) window.scrollTo({ top: 0, behavior: "auto" });
  }

  function go(id) {
    if (!VIEWS[id]) return;
    state.tab = id;
    state.copied = false;
    if (location.hash !== "#" + id) {
      history.pushState(null, "", "#" + id);
    }
    render(true);
  }

  /* ---------- copy ---------- */
  function fallbackCopy(text) {
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-1000px";
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch (e) {
      return false;
    }
  }

  function copyDraft() {
    var text = threadsDraft();
    if (!text) return;
    function done() { state.copied = true; render(false); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () {
        if (fallbackCopy(text)) done();
      });
    } else if (fallbackCopy(text)) {
      done();
    }
  }

  /* ---------- events ---------- */
  document.addEventListener("click", function (e) {
    var el = e.target.closest("[data-go],[data-filter],[data-toggle],[data-del],[data-zonefilter],[data-assign],[data-growcat],[data-grow-del],[data-invest-del],[data-copy]");
    if (!el) return;

    if (el.hasAttribute("data-zonefilter") && !el.hasAttribute("data-go")) {
      state.zoneFilter = el.getAttribute("data-zonefilter");
      if (state.tab !== "home") state.tab = "home";
      if (location.hash !== "#home") history.pushState(null, "", "#home");
      render(false);
      return;
    }

    if (el.hasAttribute("data-go")) {
      e.preventDefault();
      if (el.hasAttribute("data-zonefilter")) state.zoneFilter = el.getAttribute("data-zonefilter");
      go(el.getAttribute("data-go"));
      return;
    }

    if (el.hasAttribute("data-assign")) {
      state.assignTab = el.getAttribute("data-assign");
      render(false);
      return;
    }

    if (el.hasAttribute("data-filter")) {
      state.approvalFilter = el.getAttribute("data-filter");
      render(false);
      return;
    }

    if (el.hasAttribute("data-growcat")) {
      state.growCat = el.getAttribute("data-growcat");
      render(false);
      return;
    }

    if (el.hasAttribute("data-grow-del")) {
      var gid = el.getAttribute("data-grow-del");
      state.grow = state.grow.filter(function (r) { return r.id !== gid; });
      saveGrow();
      render(false);
      return;
    }

    if (el.hasAttribute("data-invest-del")) {
      var iid = el.getAttribute("data-invest-del");
      state.invest = state.invest.filter(function (r) { return r.id !== iid; });
      saveInvest();
      state.copied = false;
      render(false);
      return;
    }

    if (el.hasAttribute("data-copy")) {
      copyDraft();
      return;
    }

    if (el.hasAttribute("data-toggle")) {
      var id = el.getAttribute("data-toggle");
      state.memos = state.memos.map(function (m) {
        return m.id === id ? Object.assign({}, m, { done: !m.done }) : m;
      });
      saveMemos();
      render(false);
      return;
    }

    if (el.hasAttribute("data-del")) {
      var did = el.getAttribute("data-del");
      state.memos = state.memos.filter(function (m) { return m.id !== did; });
      saveMemos();
      render(false);
    }
  });

  document.addEventListener("submit", function (e) {
    if (e.target.id === "memo-form") {
      e.preventDefault();
      var input = document.getElementById("memo-input");
      var text = (input.value || "").trim();
      if (!text) { input.focus(); return; }
      state.memos.unshift({ id: "m" + Date.now().toString(36), text: text, done: false, tag: "" });
      saveMemos();
      render(false);
      var again = document.getElementById("memo-input");
      if (again) again.focus();
      return;
    }

    if (e.target.id === "grow-form") {
      e.preventDefault();
      var cat = e.target.getAttribute("data-cat") || "read";
      var rec = {
        id: "r" + Date.now().toString(36),
        cat: cat,
        date: (document.getElementById("gf-date") || {}).value || today(),
        at: Date.now()
      };
      var filled = false;
      CAT[cat].fields.forEach(function (f) {
        var el = document.getElementById("gf-" + f.key);
        rec[f.key] = el ? (el.value || "").trim() : "";
        if (rec[f.key]) filled = true;
      });
      if (!filled) {
        var first = document.getElementById("gf-" + CAT[cat].fields[0].key);
        if (first) first.focus();
        return;
      }
      state.grow.push(cleanRec(rec, state.grow.length));
      saveGrow();
      render(false);
      return;
    }

    if (e.target.id === "invest-form") {
      e.preventDefault();
      var inv = {
        id: "i" + Date.now().toString(36),
        date: (document.getElementById("if-date") || {}).value || today(),
        at: Date.now()
      };
      var any = false;
      D.invest.fields.forEach(function (f) {
        var el = document.getElementById("if-" + f.key);
        inv[f.key] = el ? (el.value || "").trim() : "";
        if (inv[f.key]) any = true;
      });
      if (!inv.name && !inv.rate && !inv.memo) {
        var nm = document.getElementById("if-name");
        if (nm) nm.focus();
        return;
      }
      if (!any) return;
      state.invest.push(cleanInvest(inv, state.invest.length));
      saveInvest();
      state.copied = false;
      render(false);
    }
  });

  document.addEventListener("keydown", function (e) {
    if (e.key !== "Enter" && e.key !== " ") return;
    var el = e.target.closest("[data-go][role='link']");
    if (!el) return;
    e.preventDefault();
    go(el.getAttribute("data-go"));
  });

  window.addEventListener("hashchange", function () {
    var id = location.hash.replace("#", "");
    if (VIEWS[id] && id !== state.tab) {
      state.tab = id;
      state.copied = false;
      render(true);
    }
  });

  var start = location.hash.replace("#", "");
  if (VIEWS[start]) state.tab = start;
  render(false);
})();

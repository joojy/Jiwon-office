(function () {
  "use strict";

  var D = window.OFFICE;
  var MEMO_KEY = "jiwon-office:memos:v1";
  var GROW_KEY = "jiwon-office:grow:v1";

  var ROOM = {};
  D.rooms.forEach(function (r) { ROOM[r.id] = r; });

  function roomsOf(zoneId) {
    return D.rooms.filter(function (r) { return r.zone === zoneId; });
  }

  function zoneOfRoom(id) {
    return ROOM[id] ? ROOM[id].zone : null;
  }

  var state = {
    tab: "home",
    zoneFilter: "all",
    approvalFilter: "전체",
    growCat: "전체",
    memos: loadMemos(),
    grow: loadGrow()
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

  function lastDays(n) {
    var out = [];
    var base = new Date();
    base.setHours(12, 0, 0, 0);
    for (var i = n - 1; i >= 0; i--) {
      var d = new Date(base.getTime() - i * 86400000);
      out.push({ iso: isoDate(d), label: (d.getMonth() + 1) + "/" + d.getDate(), wd: "일월화수목금토".charAt(d.getDay()) });
    }
    return out;
  }

  function chips(list) {
    return list.map(function (c) {
      return '<span class="chip tone-' + c.tone + '"><i class="dot"></i>' + esc(c.text) + "</span>";
    }).join("");
  }

  /* ---------- memos ---------- */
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
      });
    } catch (e) {
      return D.memos.map(function (m) { return Object.assign({}, m); });
    }
  }

  function saveMemos() {
    try { localStorage.setItem(MEMO_KEY, JSON.stringify(state.memos)); } catch (e) {}
  }

  /* ---------- grow (자기계발실) ---------- */
  function cleanGrowItem(m, i) {
    var cat = String(m.cat || "read");
    var ok = D.grow.cats.some(function (c) { return c.id === cat; });
    var checks = Array.isArray(m.checks) ? m.checks.filter(function (c) { return typeof c === "string"; }) : [];
    return {
      id: String(m.id || "g" + i + "-" + Math.random().toString(36).slice(2, 6)),
      cat: ok ? cat : "read",
      text: String(m.text || ""),
      checks: Array.from(new Set(checks)).sort()
    };
  }

  function seedGrow() {
    return D.grow.seeds.map(function (s) { return cleanGrowItem(s, 0); });
  }

  function loadGrow() {
    try {
      var raw = localStorage.getItem(GROW_KEY);
      if (!raw) return seedGrow();
      var parsed = JSON.parse(raw);
      var items = parsed && Array.isArray(parsed.items) ? parsed.items : null;
      if (!items) throw new Error("bad");
      return items.map(cleanGrowItem);
    } catch (e) {
      return seedGrow();
    }
  }

  function saveGrow() {
    try { localStorage.setItem(GROW_KEY, JSON.stringify({ v: 1, items: state.grow })); } catch (e) {}
  }

  function catOf(id) {
    for (var i = 0; i < D.grow.cats.length; i++) if (D.grow.cats[i].id === id) return D.grow.cats[i];
    return D.grow.cats[0];
  }

  function growDoneToday() {
    var today = isoDate(new Date());
    return state.grow.filter(function (i) { return i.checks.indexOf(today) >= 0; }).length;
  }

  /* ---------- header ---------- */
  function navItems() {
    var out = [];
    D.zones.forEach(function (z, idx) {
      if (idx > 0) out.push({ kind: "break" });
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
      if (t.kind === "break") return '<span class="tab-break" aria-hidden="true"></span>';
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
    if (r.id === "jeju") {
      var w = D.jeju.weather;
      return w.temp + "° · " + w.sky;
    }
    if (r.id === "grow") {
      return "오늘 " + growDoneToday() + "/" + state.grow.length + " 완료";
    }
    return r.meta;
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
      var rooms = roomsOf(z.id).map(function (r) {
        return '<button class="room" type="button" data-go="' + r.id + '">' +
          '<span class="room-ic tone-' + r.tone + '">' + r.emoji + "</span>" +
          '<span class="room-txt"><strong>' + esc(r.label) + "</strong><span>" + esc(r.summary) + "</span>" +
            '<em class="room-meta">' + esc(roomMeta(r)) + "</em></span>" +
          '<span class="room-go" aria-hidden="true">›</span>' +
          "</button>";
      }).join("");

      return '<section class="zone-block zone-' + z.id + '">' +
        '<div class="zone-head">' +
          '<span class="zh-ic">' + z.emoji + "</span>" +
          '<span class="zh-txt"><strong>' + esc(z.name) + "</strong><span>" + esc(z.sub) + "</span></span>" +
          '<span class="zh-count">' + roomsOf(z.id).length + "실</span>" +
        "</div>" +
        '<div class="card flat room-list">' + rooms + "</div>" +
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

    return '' +
      '<div class="view-enter">' +
        '<section class="card hero">' +
          '<div class="eyebrow">Workspace</div>' +
          "<h2>지원님, <b>오피스 3실</b>과 <b>집 2실</b>이<br>오늘을 기다리고 있어요</h2>" +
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
            "<div><div class=\"eyebrow\">This week</div>" +
            "<h3 style=\"margin:6px 0 0;font-size:16px;letter-spacing:-.03em\">이번 주 마감 · 우선 확인 " +
            '<span class="memo-count">' + D.deadlines.length + "</span></h3></div>" +
            '<span class="hint">11.29 기준</span>' +
          "</div>" +
          '<div class="list">' + rows + "</div>" +
        "</section>" +

        '<p class="foot">88미식&amp;까사드제주 중화권마케팅 · 청담루이 승인요청 · 11/29 06:38 스캔<br>' +
          "Jiwon Office for 주지원</p>" +
      "</div>";
  }

  /* ---------- status ---------- */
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

  function viewStatus() {
    var zones = D.status.regions.map(function (r) {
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

    var totals = D.status.totals.map(function (t) {
      var cls = t.tone === "red" ? "tone-red" : t.tone === "green" ? "tone-green" : "tone-sky";
      return '<div class="stat ' + cls + '"><b>' + esc(t.value) + "</b><span>" + esc(t.label) + "</span></div>";
    }).join("");

    return '' +
      '<div class="view-enter">' +
        roomCrumb("status") +
        '<section class="card hero" style="padding-bottom:16px">' +
          '<div class="eyebrow">88미식 · 중화권마케팅</div>' +
          '<h2 style="font-size:20px">제주 · 서울 · 부산<br>이번 주 방문과 후기 현황</h2>' +
          "<p>시트 자동 갱신 기준이에요. 예약일자가 있는 건만 세었어요.</p>" +
          '<div class="chips">' +
            '<span class="chip tone-sky"><i class="dot"></i>오늘·내일 방문 8건</span>' +
            '<span class="chip tone-red"><i class="dot"></i>후기대기 99건</span>' +
            '<span class="chip tone-green"><i class="dot"></i>후기완료 33건</span>' +
          "</div>" +
          '<div style="margin-top:12px"><span class="hint">시트 링크는 비공개</span>' +
            '<span class="hint" style="margin-left:8px">' + esc(D.status.sheetUpdated) + "</span></div>" +
        "</section>" +

        visitBlock(D.status.today) +
        visitBlock(D.status.tomorrow) +

        '<div class="sec-title"><h3>지역별 현황</h3><span>후기대기 / 완료</span></div>' +
        '<section class="card flat">' + zones +
          '<div class="stat-row">' + totals + "</div>" +
        "</section>" +

        '<div class="callout" style="margin-top:14px">' +
          "<h4>후기가 병목이에요</h4>" +
          "<p>후기대기 99건 중 제주가 52건으로 절반이 넘어요. 11월 마감이 하루 남았으니 3일 지난 건부터 DM을 돌리는 게 좋아 보여요.</p>" +
        "</div>" +
      "</div>";
  }

  /* ---------- approvals ---------- */
  function viewApprovals() {
    var f = state.approvalFilter;
    var items = D.approvals.items.filter(function (a) { return f === "전체" || a.region === f; });

    var filters = ["전체", "서울", "부산"].map(function (k) {
      var on = k === f ? " on" : "";
      var n = k === "전체" ? D.approvals.items.length : D.approvals.items.filter(function (a) { return a.region === k; }).length;
      return '<button class="fchip' + on + '" type="button" data-filter="' + k + '">' + k + " " + n + "</button>";
    }).join("");

    var cards = items.map(function (a) {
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

    var cd = D.approvals.cheongdam.map(function (c) {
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

    var checks = D.approvals.checks.map(function (c) {
      return '<div class="warn">' +
        "<h4>" + esc(c.title) + "</h4>" +
        '<div class="meta">' + esc(c.meta) + "</div>" +
        "<p>" + esc(c.body) + "</p>" +
        '<span class="tag">' + esc(c.tag) + "</span>" +
        "</div>";
    }).join("");

    return '' +
      '<div class="view-enter">' +
        roomCrumb("approvals") +
        '<section class="card hero" style="padding-bottom:16px">' +
          '<div class="eyebrow">Approval inbox</div>' +
          "<h2 style=\"font-size:20px\">지금 처리 기다리는<br><b>24건</b>이 있어요</h2>" +
          "<p>88미식 15건 · 청담루이 7건 · 확인 필요 2건</p>" +
          '<div class="chips">' +
            '<span class="chip tone-red"><i class="dot"></i>서울 14</span>' +
            '<span class="chip tone-amber"><i class="dot"></i>부산 1</span>' +
            '<span class="chip tone-plum"><i class="dot"></i>청담루이 7</span>' +
            '<span class="chip tone-sky"><i class="dot"></i>확인 2</span>' +
          "</div>" +
          '<div class="hint" style="margin-top:11px">신규배정건 ' + esc(D.approvals.updated) + "</div>" +
        "</section>" +

        '<div class="sec-title"><h3>88미식 · 신규배정건</h3><span>배정신청중</span></div>' +
        '<section class="card flat">' +
          '<div class="filters">' + filters + "</div>" +
          "<div>" + cards + "</div>" +
        "</section>" +

        '<div class="sec-title"><h3>청담루이 · 승인요청</h3><span>대기 7건</span></div>' +
        '<section class="card flat">' +
          '<p style="margin:0 0 10px;font-size:11px;color:#6d6154;line-height:1.6">예약일이 11/26·11/28인데 아직 <b>대기</b>로 남은 건이 6건이에요. 오늘 처리하지 않으면 그대로 묵어요.</p>' +
          cd +
        "</section>" +

        '<div class="sec-title"><h3>확인 필요</h3><span>기록이 어긋난 건</span></div>' +
        '<section class="card flat">' + checks + "</section>" +
      "</div>";
  }

  /* ---------- studio ---------- */
  function viewStudio() {
    var feats = D.studio.features.map(function (f) {
      return '<div class="feat"><span class="ic">' + f.emoji + "</span><div><strong>" + esc(f.title) +
        "</strong><span>" + esc(f.body) + "</span></div></div>";
    }).join("");

    var shots = D.studio.shots.map(function (s) {
      return '<figure class="shot" style="margin:0">' +
        '<img src="' + s.src + '" alt="' + esc(s.label) + ' 스크린샷" loading="lazy">' +
        '<figcaption class="cap"><strong>' + esc(s.label) + "</strong><span>" + esc(s.note) + "</span></figcaption>" +
        "</figure>";
    }).join("");

    var facts = D.studio.facts.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("");

    return '' +
      '<div class="view-enter">' +
        roomCrumb("studio") +
        '<section class="card hero" style="padding-bottom:16px">' +
          '<div class="eyebrow">App studio</div>' +
          "<h2 style=\"font-size:20px\">" + esc(D.studio.title) + "</h2>" +
          "<p>" + esc(D.studio.body) + "</p>" +
          '<div class="chips">' +
            '<span class="chip tone-green"><i class="dot"></i>MVP 동작</span>' +
            '<span class="chip tone-sky"><i class="dot"></i>테스트 34개</span>' +
            '<span class="chip tone-amber"><i class="dot"></i>배포 대기</span>' +
          "</div>" +
        "</section>" +

        '<section class="card flat">' +
          '<div class="card-head"><span class="eyebrow">How it works</span></div>' +
          feats +
        "</section>" +

        '<div class="sec-title"><h3>미리보기</h3><span>' + esc(D.studio.subtitle) + "</span></div>" +
        '<section class="card flat"><div class="shots">' + shots + "</div></section>" +

        '<section class="card flat" style="margin-top:14px">' +
          '<div class="card-head"><span class="eyebrow">Tech note</span><span class="hint">python3 server.py</span></div>' +
          '<ul class="bullets">' + facts + "</ul>" +
        "</section>" +
      "</div>";
  }

  /* ---------- jeju ---------- */
  function viewJeju() {
    var w = D.jeju.weather;
    var fridges = D.jeju.fridges.map(function (p) {
      return '<div class="prod">' +
        '<img src="' + p.img + '" alt="' + esc(p.name) + ' 제품 이미지" loading="lazy">' +
        '<div class="info">' +
          '<div class="nm"><strong>' + esc(p.name) + '</strong><span class="chip tone-' + p.tone + '" style="padding:2px 7px;font-size:9px">' + esc(p.badge) + "</span></div>" +
          '<div class="mdl">' + esc(p.model) + "</div>" +
          '<div class="price">' + esc(p.price) + "<em>" + esc(p.sub) + "</em></div>" +
          '<div class="spec">' + esc(p.cap) + " · " + esc(p.size) + "</div>" +
          '<div class="note">' + esc(p.note) + "</div>" +
        "</div>" +
        "</div>";
    }).join("");

    var checks = D.jeju.fridgeCheck.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("");

    return '' +
      '<div class="view-enter">' +
        roomCrumb("jeju") +
        '<section class="card weather">' +
          '<div class="card-head"><span class="eyebrow">Jeju · Nohyeong</span><span class="hint">' + esc(w.place) + "</span></div>" +
          '<div class="wmain">' +
            '<div class="wtemp">' + esc(w.temp) + "<sup>°C</sup></div>" +
            '<div class="winfo"><strong>' + esc(w.sky) + " · " + esc(w.high) + " / " + esc(w.low) + "</strong>" +
              "<span>" + esc(w.feels) + "</span><span>" + esc(w.rain) + " · " + esc(w.sun) + "</span></div>" +
          "</div>" +
          '<div class="wgrid">' +
            '<div class="wcell"><span>미세먼지</span><b>' + esc(w.dust) + "</b></div>" +
            '<div class="wcell"><span>측정값 ㎍/㎥</span><b>' + esc(w.dustDetail) + "</b></div>" +
          "</div>" +
          '<div class="hint" style="margin-top:10px">' + esc(w.observed) + "</div>" +
        "</section>" +

        '<div class="sec-title"><h3>노형동 냉장고 후보 4종</h3><span>쿠팡 · 11/21 확인</span></div>' +
        '<section class="card flat">' + fridges + "</section>" +

        '<div class="callout" style="margin-top:14px">' +
          "<h4>로켓설치 조건</h4><p>" + esc(D.jeju.fridgeNote) + "</p>" +
          '<ul class="checklist">' + checks + "</ul>" +
        "</div>" +

        '<section class="card flat" style="margin-top:14px">' +
          '<div class="card-head"><span class="eyebrow">Health</span><span class="chip tone-red" style="padding:3px 8px;font-size:9.5px">' + esc(D.jeju.scaling.tag) + "</span></div>" +
          "<h3 style=\"margin:0 0 6px;font-size:15px;letter-spacing:-.03em\">" + esc(D.jeju.scaling.title) + "</h3>" +
          '<p style="margin:0;font-size:11.5px;line-height:1.65;color:#6d6154">' + esc(D.jeju.scaling.body) + "</p>" +
        "</section>" +
      "</div>";
  }

  /* ---------- grow ---------- */
  function viewGrow() {
    var today = isoDate(new Date());
    var days = lastDays(7);
    var items = state.grow;
    var doneToday = growDoneToday();
    var total = items.length;
    var pct = total ? Math.round((doneToday / total) * 100) : 0;
    var weekChecks = 0;
    var weekSet = days.map(function (d) { return d.iso; });
    items.forEach(function (i) {
      i.checks.forEach(function (c) { if (weekSet.indexOf(c) >= 0) weekChecks++; });
    });

    var f = state.growCat;
    var shown = items.filter(function (i) { return f === "전체" || i.cat === f; });

    var filters = ["전체"].concat(D.grow.cats.map(function (c) { return c.id; })).map(function (k) {
      var on = k === f ? " on" : "";
      var count = k === "전체" ? items.length : items.filter(function (i) { return i.cat === k; }).length;
      if (k === "전체") return '<button class="fchip' + on + '" type="button" data-growcat="전체">전체 ' + count + "</button>";
      var c = catOf(k);
      return '<button class="fchip' + on + '" type="button" data-growcat="' + k + '">' + c.emoji + " " + esc(c.label) + " " + count + "</button>";
    }).join("");

    var catOptions = D.grow.cats.map(function (c) {
      return '<option value="' + c.id + '">' + c.emoji + " " + esc(c.label) + "</option>";
    }).join("");

    var rows = shown.length ? shown.map(function (i) {
      var c = catOf(i.cat);
      var done = i.checks.indexOf(today) >= 0;
      var dots = days.map(function (d) {
        var on = i.checks.indexOf(d.iso) >= 0 ? " on" : "";
        var now = d.iso === today ? " now" : "";
        return '<i class="gdot' + on + now + '" title="' + d.label + " (" + d.wd + ")" + (on ? " 체크" : "") + '"></i>';
      }).join("");
      return '<div class="grow-item' + (done ? " done" : "") + '" data-id="' + esc(i.id) + '">' +
        '<button class="cb" type="button" data-grow-toggle="' + esc(i.id) + '" aria-pressed="' + done +
          '" aria-label="' + esc(i.text) + ' 체크">✓</button>' +
        '<div class="gi-body"><p>' + esc(i.text) + "</p>" +
          '<div class="gi-foot"><span class="tag k-' + c.id + '">' + c.emoji + " " + esc(c.label) + "</span>" +
            '<span class="dots">' + dots + "</span></div>" +
        "</div>" +
        '<button class="del" type="button" data-grow-del="' + esc(i.id) + '" aria-label="삭제">×</button>' +
        "</div>";
    }).join("") : '<div class="empty">이 분류에는 아직 항목이 없어요.<br>위에서 바로 추가해 보세요.</div>';

    return '' +
      '<div class="view-enter">' +
        roomCrumb("grow") +
        '<section class="card hero grow-hero">' +
          '<div class="eyebrow">Growth studio</div>' +
          '<h2 style="font-size:20px">오늘 루틴 <b>' + doneToday + " / " + total + "</b> 완료</h2>" +
          "<p>" + esc(D.grow.intro) + "</p>" +
          '<div class="gbar"><i style="width:' + pct + '%"></i></div>' +
          '<div class="ghint"><span>오늘 ' + pct + "%</span><span>최근 7일 " + weekChecks + "회 체크</span></div>" +
        "</section>" +

        '<section class="card flat">' +
          '<div class="card-head"><span class="eyebrow">새 루틴 · 목표</span><span class="hint">이 기기에 저장</span></div>' +
          '<form class="grow-add" id="grow-form" autocomplete="off">' +
            '<select id="grow-cat" aria-label="분류 선택">' + catOptions + "</select>" +
            '<input id="grow-input" type="text" maxlength="60" placeholder="예) 아침 스트레칭 10분" aria-label="새 루틴">' +
            '<button type="submit">추가</button>' +
          "</form>" +
        "</section>" +

        '<div class="sec-title"><h3>내 항목</h3><button class="linkbtn" type="button" data-grow-reset>오늘 체크 비우기</button></div>' +
        '<section class="card flat">' +
          '<div class="filters wrap">' + filters + "</div>" +
          '<div class="grow-list">' + rows + "</div>" +
        "</section>" +
        '<p class="foot">체크 기록은 이 기기에만 저장돼요 (localStorage). 브라우저 데이터를 지우면 함께 사라져요.<br>점 7개는 최근 7일 — 오른쪽이 오늘이에요.</p>' +
      "</div>";
  }

  /* 방 안에서 지금 어느 영역인지 보여 주는 작은 표시 */
  function roomCrumb(id) {
    var r = ROOM[id];
    if (!r) return "";
    var z = D.zones.filter(function (x) { return x.id === r.zone; })[0];
    return '<div class="crumb"><button class="crumb-zone z-' + z.id + '" type="button" data-go="home" data-zonefilter="' + z.id + '">' +
      z.emoji + " " + esc(z.name) + "</button><span aria-hidden=\"true\">›</span><b>" + r.emoji + " " + esc(r.label) + "</b></div>";
  }

  /* ---------- memo ---------- */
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
    status: viewStatus,
    approvals: viewApprovals,
    studio: viewStudio,
    jeju: viewJeju,
    grow: viewGrow,
    memo: viewMemo
  };

  var TITLES = { home: "홈" };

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
    }

    nav.addEventListener("scroll", fade, { passive: true });
    window.addEventListener("resize", fade);
    fade();
  }

  function render(scroll) {
    var app = document.getElementById("app");
    var view = VIEWS[state.tab] || viewHome;
    app.innerHTML = renderHeader() + '<main id="view" data-tab="' + state.tab + '">' + view() + "</main>";
    var label = TITLES[state.tab] || (ROOM[state.tab] ? ROOM[state.tab].label : "홈");
    document.title = label + " · " + D.meta.appName;
    setupTabs();
    if (scroll) window.scrollTo({ top: 0, behavior: "auto" });
  }

  function go(id) {
    if (!VIEWS[id]) return;
    state.tab = id;
    if (location.hash !== "#" + id) {
      history.pushState(null, "", "#" + id);
    }
    render(true);
  }

  /* ---------- grow actions ---------- */
  function toggleGrow(id) {
    var today = isoDate(new Date());
    state.grow = state.grow.map(function (i) {
      if (i.id !== id) return i;
      var has = i.checks.indexOf(today) >= 0;
      var checks = has
        ? i.checks.filter(function (c) { return c !== today; })
        : i.checks.concat([today]).sort();
      return Object.assign({}, i, { checks: checks });
    });
    saveGrow();
    render(false);
  }

  /* ---------- events ---------- */
  document.addEventListener("click", function (e) {
    var el = e.target.closest("[data-go],[data-filter],[data-toggle],[data-del],[data-zonefilter],[data-growcat],[data-grow-toggle],[data-grow-del],[data-grow-reset]");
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

    if (el.hasAttribute("data-grow-toggle")) {
      toggleGrow(el.getAttribute("data-grow-toggle"));
      return;
    }

    if (el.hasAttribute("data-grow-del")) {
      var gid = el.getAttribute("data-grow-del");
      state.grow = state.grow.filter(function (i) { return i.id !== gid; });
      saveGrow();
      render(false);
      return;
    }

    if (el.hasAttribute("data-grow-reset")) {
      var today = isoDate(new Date());
      state.grow = state.grow.map(function (i) {
        return Object.assign({}, i, { checks: i.checks.filter(function (c) { return c !== today; }) });
      });
      saveGrow();
      render(false);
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
      var gi = document.getElementById("grow-input");
      var gs = document.getElementById("grow-cat");
      var gtext = (gi.value || "").trim();
      if (!gtext) { gi.focus(); return; }
      state.grow.unshift({
        id: "g" + Date.now().toString(36),
        cat: gs && gs.value ? gs.value : "read",
        text: gtext,
        checks: []
      });
      saveGrow();
      render(false);
      var gi2 = document.getElementById("grow-input");
      if (gi2) gi2.focus();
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
      render(true);
    }
  });

  var start = location.hash.replace("#", "");
  if (VIEWS[start]) state.tab = start;
  render(false);
})();

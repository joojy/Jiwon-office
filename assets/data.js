/* Jiwon Office — 화면에 쓰는 데이터 (공개 배포용 · 개인정보 마스킹본)
   체험단·인플루언서 실명은 신청자 기호로 바꾸고, 개인 SNS 주소와 비공개 시트 링크는 제거했습니다.
   건수·날짜·업장·날씨·메모는 원본 그대로입니다.

   ── 구조 (매일 아침 자동 갱신 대상) ─────────────────────────────
   meta        앱 이름·부제·기준일(snapshot)·스캔 시각(scan)
   zones[]     🏢 오피스 / 🏠 집 두 영역과 각 영역의 방 id 목록
   rooms[]     방 6개 — 홈 카드·상단 탭·지도 핀이 모두 여기서 나옴 (x·y는 지도 위 핀 좌표 %)
   chips[]     홈 히어로의 요약 칩
   deadlines[] 홈 '이번 주 마감 · 우선 확인' (id는 방 id)
   sales       💼 영업 — 계약업장·상품명 (아직 빈 상태)
   assign      📋 배정 — 오늘·내일 방문, 지역별 현황, 신규배정건, 청담루이 대기, 확인 필요
   close       📊 마감 — 11월 마감 D-day (진행률·지역별 집계는 assign.regions에서 계산)
   grow        🌱 자기계발 — 독서 / 운동 / 제2외국어 입력 폼 문구
   ai          🤖 AI 수익화 — 미정
   invest      📈 투자 — 기록 + Threads 초안 문구
   jeju        제주시 노형동 날씨 + 제주 뉴스·소식 (홈 🏠 집 섹션 상단 카드)
   memos       📝 메모 기본값

   사용자가 직접 쓰는 기록(자기계발·투자)과 메모는 localStorage에만 저장됩니다:
     jiwon-office:memos:v1 · jiwon-office:grow:v2 · jiwon-office:invest:v1
   ─────────────────────────────────────────────────────────────── */
window.OFFICE = {
  meta: {
    appName: "Jiwon Office",
    subtitle: "오피스 3실 · 집 3실",
    snapshot: "2026-12-01 06:55 기준",
    scan: "12/1 05:44 시트 조회"
  },

  /* 큰 두 영역 — 🏢 오피스(업무) / 🏠 집(개인 생활) */
  zones: [
    {
      id: "office", emoji: "🏢", name: "오피스", sub: "까사드제주 · 88미식 업무",
      tone: "sky", rooms: ["sales", "assign", "close"]
    },
    {
      id: "home", emoji: "🏠", name: "집", sub: "지원님 개인 생활",
      tone: "green", rooms: ["grow", "ai", "invest"]
    }
  ],

  /* 방 목록 — 홈의 방 카드, 상단 탭, 지도 핀이 모두 이 목록에서 나옵니다.
     x·y는 지도 이미지 위 핀 좌표(%). pin이 있으면 지도에 핀이 그려져요. */
  rooms: [
    {
      id: "sales", zone: "office", emoji: "💼", label: "영업", short: "영업",
      pin: "영업", x: 24, y: 30,
      summary: "계약업장 · 상품명", meta: "아직 비어 있어요", tone: "sky"
    },
    {
      id: "assign", zone: "office", emoji: "📋", label: "배정", short: "배정",
      pin: "배정", x: 31, y: 52,
      summary: "오늘·내일 방문, 승인 대기, 후기 현황", meta: "대기 18건", tone: "amber"
    },
    {
      id: "close", zone: "office", emoji: "📊", label: "마감", short: "마감",
      pin: "마감", x: 20, y: 70,
      summary: "12월 마감 진행률 · 지역별 집계", meta: "12월 D-30", tone: "red"
    },
    {
      id: "grow", zone: "home", emoji: "🌱", label: "자기계발", short: "자기계발",
      pin: "자기계발", x: 63, y: 32,
      summary: "독서 · 운동 · 제2외국어 기록", meta: "", tone: "green"
    },
    {
      id: "ai", zone: "home", emoji: "🤖", label: "AI 수익화", short: "AI 수익화",
      pin: "AI 수익화", x: 73, y: 58,
      summary: "아직 비어 있어요 — 아이디어 자리", meta: "미정", tone: "plum"
    },
    {
      id: "invest", zone: "home", emoji: "📈", label: "투자", short: "투자",
      pin: "투자", x: 86, y: 37,
      summary: "복리 투자 기록 · Threads 초안", meta: "", tone: "amber"
    }
  ],

  chips: [
    { text: "오피스 3실", tone: "sky" },
    { text: "집 3실", tone: "green" },
    { text: "승인 대기 18건", tone: "red" },
    { text: "12월 마감 D-30", tone: "amber" }
  ],

  /* 이번 주 마감 · 우선 확인 (id는 방 id — 방의 영역을 따라가요) */
  deadlines: [
    { id: "assign", title: "오늘 서울 방문 2건", meta: "12/1 · 16:00 고기 연(승인 대기) → 18:30 화연산장", tone: "red" },
    { id: "assign", title: "내일 서울 방문 1건", meta: "12/2 · 18:00 스니커버거 클럽", tone: "sky" },
    { id: "assign", title: "비비큐 체험단 오늘 첫날 2건", meta: "18:30 · 19:30 · 지역 미확인 — 확인 필요에 추가", tone: "amber" },
    { id: "assign", title: "88미식 승인 대기 6건", meta: "전부 서울 · 예약 12/1~12/23 · 11/30 승인 10건", tone: "red" },
    { id: "assign", title: "청담루이 승인요청 5건", meta: "오늘(12/1) 예약 1건 · 12/3 일정변경 4건", tone: "amber" },
    { id: "assign", title: "제주 체험단 빈칸 4행", meta: "예약일 11/17·11/20 지난 채 배정현황 없음", tone: "amber" },
    { id: "assign", title: "이름 없는 배정현황 3칸", meta: "서울!H8·H52 방문예정 / H131 배정신청중 — 정리 필요", tone: "amber" },
    { id: "close",  title: "12월 마감 D-30 · 후기대기 96건", meta: "제주 47 · 서울 37 · 부산 12", tone: "red" }
  ],

  /* 💼 영업 — 계약업장 및 상품명 (아직 데이터 없음) */
  sales: {
    blank: {
      title: "아직 등록된 계약업장·상품명이 없어요",
      body: "차근차근 채워 나가요. 업장명 · 상품명 · 계약기간이 이 자리에 쌓입니다."
    },
    fields: ["계약업장", "상품명", "계약기간"]
  },

  /* 📋 배정 — 체험단 현황 + 승인 대기 통합 */
  assign: {
    updated: "12/1 00:59 자동 갱신 · 05:44 조회",
    summary: { total: 6, seoul: 6, busan: 0, cheongdam: 5, checks: 7 },
    today: {
      label: "오늘 · 12/1 (화)",
      note: "서울 2건 — 화연산장 방문예정 · 고기 연 16:00 승인 대기 · 비비큐 2건은 확인 필요에",
      items: [
        { time: "16:00", store: "고기 연", kind: "체험단", name: "신청자 J" },
        { time: "18:30", store: "화연산장", kind: "체험단", name: "신청자 M" }
      ]
    },
    tomorrow: {
      label: "내일 · 12/2 (수)",
      note: "서울 1건 · 방문예정",
      items: [
        { time: "18:00", store: "스니커버거 클럽", kind: "체험단", name: "신청자 G" }
      ]
    },
    regions: [
      {
        name: "제주", stores: 10, total: 70,
        counts: [
          { label: "후기대기", value: 47, tone: "red" },
          { label: "후기완료", value: 17, tone: "green" },
          { label: "방문예정", value: 2, tone: "sky" },
          { label: "빈칸", value: 4, tone: "amber" }
        ],
        done: 17, waiting: 47
      },
      {
        name: "서울", stores: 25, total: 83,
        counts: [
          { label: "방문예정", value: 15, tone: "sky" },
          { label: "배정신청중", value: 5, tone: "amber" },
          { label: "후기대기", value: 37, tone: "red" },
          { label: "후기완료", value: 26, tone: "green" }
        ],
        done: 26, waiting: 37
      },
      {
        name: "부산", stores: 3, total: 16,
        counts: [
          { label: "방문예정", value: 3, tone: "sky" },
          { label: "후기대기", value: 12, tone: "red" },
          { label: "후기완료", value: 1, tone: "green" }
        ],
        done: 1, waiting: 12
      }
    ],
    items: [
      { region: "서울", store: "고기 연", kind: "체험단", no: "5", name: "신청자 J", date: "12/1", time: "16:00", cell: "서울!H116" },
      { region: "서울", store: "남산등심", kind: "체험단", no: "4", name: "신청자 H", date: "12/9", time: "19:00", cell: "서울!H7" },
      { region: "서울", store: "사유의 서재 남산 테라스", kind: "체험단", no: "2", name: "신청자 H", date: "12/13", time: "19:00", cell: "서울!H13" },
      { region: "서울", store: "가배도(명동)", kind: "체험단", no: "3", name: "신청자 H", date: "12/13", time: "16:00", cell: "서울!H30" },
      { region: "서울", store: "초원(도산대로점)", kind: "체험단", no: "1", name: "신청자 H", date: "12/23", time: "22:00", cell: "서울!H191" },
      { region: "서울", store: "살롱순라", kind: "체험단", no: "4", name: "미확인", date: "", time: "", cell: "서울!H131" }
    ],
    cheongdamNote: "11/30에 1건은 수락, 1건은 반대로 정리됐고 나머지 5건이 대기로 남았어요. 그중 1건은 오늘(12/1) 예약이고, 4건은 12/3으로 일정 변경을 요청한 상태예요.",
    cheongdam: [
      { date: "11/28", name: "청담 신청자 A", reserve: "2026-12-01", followers: "2,762", passed: false },
      { date: "11/27", name: "청담 신청자 B", reserve: "2026-12-03", followers: "1,037", passed: false },
      { date: "11/27", name: "청담 신청자 C", reserve: "2026-12-03", followers: "2,715", passed: false },
      { date: "11/27", name: "청담 신청자 D", reserve: "2026-12-03", followers: "1,029", passed: false },
      { date: "11/27", name: "청담 신청자 E", reserve: "2026-12-03", followers: "1,151", passed: false }
    ],
    checks: [
      {
        title: "고기 연 · 신청자 J 오늘 16:00",
        meta: "12/1 16:00 방문 · 11/30 18:09 웹링크 반려 뒤 16:00 재신청 · 승인 대기",
        body: "오늘 16:00 방문 건인데 아직 배정신청중이에요. 12:00으로 신청했다가 \"오후 4시 영업시작\" 사유로 반려돼 16:00으로 다시 들어왔고, 승인은 아직이에요. 오전 중 승인하지 않으면 오늘 방문이 비어요.",
        tag: "오늘 승인"
      },
      {
        title: "청담루이 · 오늘(12/1) 예약 1건",
        meta: "청담 신청자 A 예약 12/1 · 요청 11/28 · 팔로워 2,762 · 12/3 일정변경 4건도 대기",
        body: "오늘 예약인데 승인 대기로 남아 있어요. 12/3로 일정 변경을 요청한 4건(청담 신청자 B~E)도 함께 대기 중이에요. 11/30에 1건은 수락, 1건은 반대로 정리됐어요.",
        tag: "오늘 예약"
      },
      {
        title: "제주 체험단 빈칸 4행",
        meta: "예약일 11/17·11/20 · 배정현황 비어 있음 (11~14일 경과)",
        body: "더맛있는족발보쌈(11/20 21:00), 오아시스조개(11/17 19:00, 11/20 14:30 2행)가 예약일이 지났는데 배정현황이 비어 있어요. 방문했는지 후기 대상인지 확인해서 채워야 해요.",
        tag: "빈칸 확인"
      },
      {
        title: "이름 없는 배정현황 3칸",
        meta: "서울!H8·H52 방문예정 / 서울!H131 배정신청중 — 이름·일정 없음",
        body: "11/30에 남산등심·연타발의 NANNAN 건과 살롱순라 오지정 건이 삭제되면서 배정현황 칸만 남았어요. 살롱순라 서울!H131은 신규배정건에도 빈 이름으로 올라와 있어요. 칸을 비우거나 다시 채워야 해요.",
        tag: "상태 불일치"
      },
      {
        title: "사유의 서재 · 신청자 G 재신청 미확인",
        meta: "11/30 18:20 웹링크 반려 · 사유 \"12월 일, 월, 화 요일만 예약 가능\"",
        body: "12/4 18:00 건이 반려됐고, 같은 업장의 신청자 H 건은 12/13 19:00으로 다시 신청돼 대기 중이에요. 신청자 G의 새 일정은 아직 시트에 없어요.",
        tag: "재신청 확인"
      },
      {
        title: "MAT · 신청자 L 12/4 재신청 없음",
        meta: "MAT 시트 11/28 이후 변경 없음 · 승인요청엔 12/3 18:00만",
        body: "사장님이 \"4일날로 옮길 수 있나요\"라고 한 건이 아직 12/3 18:00으로 남아 있어요. 같은 사람의 함덕연옥(12/16 13:00)·계절식탁(12/10 13:00)은 승인된 상태예요.",
        tag: "재신청 확인"
      },
      {
        title: "비비큐 체험단 오늘 첫날 (다른 시트)",
        meta: "12/1 시작 · 오늘 18:30 · 19:30 2건 · 챔피언꽃게/오아시스조개 시트",
        body: "비비큐 체험단이 오늘부터 3개월 시작됐어요. 88미식 업장별 배정에 없는 업장이라 지역은 미확인이고, 오늘 18:30·19:30 두 건이 비비큐 진행중 탭에 있어요. 같은 탭에 TEST로 표시된 12/14 행도 있어 집계에서 빼야 해요.",
        tag: "다른 시트"
      }
    ]
  },

  /* 📊 마감 — 11월 마감 현황 (진행률·지역 집계는 assign.regions로 계산) */
  close: {
    month: "12월",
    dday: "D-30",
    deadline: "12/31 (목)",
    note: "12월이 시작됐어요. 후기완료 44건 / 후기대기 96건 — 11월 예약분이 아직 대기로 남아 있으니 오래된 건부터 정리해요.",
    callout: "후기대기 96건 중 제주가 47건이에요. 11월 예약분이 지난 채 남은 건부터 DM을 돌리는 게 좋아 보여요.",
    blank: {
      title: "리포트 · 추가계약 안내는 아직 없어요",
      body: "정산 리포트와 추가계약 안내가 생기면 이 자리에 바로 올라옵니다."
    }
  },

  /* 🌱 자기계발 — 독서 / 운동 / 제2외국어 (기록은 이 기기에만 저장) */
  grow: {
    intro: "습관적으로 꾸준히 남기는 게 목표예요. 오늘 한 줄부터 쌓아 보세요.",
    cats: [
      {
        id: "read", emoji: "📚", label: "독서", tone: "amber",
        fields: [
          { key: "book", label: "도서 제목", placeholder: "예) 아주 작은 습관의 힘", max: 60 },
          { key: "text", label: "인상 깊은 글귀 · 내용 정리", placeholder: "기억하고 싶은 문장이나 정리", max: 400, long: true }
        ],
        empty: "아직 읽은 책 기록이 없어요. 오늘 읽은 책 한 권부터 남겨 보세요."
      },
      {
        id: "move", emoji: "🏃", label: "운동", tone: "green",
        fields: [
          { key: "name", label: "운동명", placeholder: "예) 러닝, 헬스, 요가", max: 40 },
          { key: "amount", label: "운동량", placeholder: "예) 5km 32분 / 스쿼트 3세트", max: 60 }
        ],
        empty: "아직 운동 기록이 없어요. 오늘 한 것부터 적어 보세요."
      },
      {
        id: "lang", emoji: "🧠", label: "제2외국어", tone: "sky",
        fields: [
          { key: "lang", label: "언어", placeholder: "예) 중국어, 영어, 일본어", max: 20 },
          { key: "method", label: "공부 방식", placeholder: "예) 단어장 30개, 드라마 1화", max: 80 },
          { key: "words", label: "단어 정리", placeholder: "예) 你好 nǐ hǎo 안녕 / 谢谢 xièxie 고마워", max: 300, long: true }
        ],
        empty: "아직 공부 기록이 없어요. 오늘 외운 단어부터 적어 보세요."
      }
    ]
  },

  /* 🤖 AI 수익화 */
  ai: {
    blank: {
      title: "아직 비어 있어요",
      body: "아이디어가 잡히면 여기부터 채워 나가요."
    }
  },

  /* 📈 투자 — 기록 + Threads 초안 */
  invest: {
    intro: "꾸준한 복리 투자가 목표예요. 기록이 쌓이면 그대로 Threads 초안이 됩니다.",
    fields: [
      { key: "name", label: "종목 · 내용", placeholder: "예) S&P500 적립, 삼성전자", max: 60 },
      { key: "rate", label: "수익률 (%)", placeholder: "예) 2.4", max: 10, rate: true },
      { key: "memo", label: "한 줄 메모", placeholder: "예) 흔들릴 때마다 적립", max: 80 }
    ],
    empty: "아직 투자 기록이 없어요. 첫 기록을 남기면 Threads 초안이 바로 만들어져요.",
    draft: {
      title: "Threads 초안",
      intro: "복리 기록",
      outro: "흔들리지 않고 계속 쌓는 중. #투자 #복리 #기록",
      empty: "기록이 쌓이면 여기에 Threads에 올릴 글 초안이 만들어져요."
    }
  },

  /* 제주시 노형동 날씨 + 제주 뉴스·소식 — 홈 🏠 집 섹션 상단 카드 */
  jeju: {
    weather: {
      place: "제주시 노형동",
      temp: "14",
      high: "최고 18°",
      low: "최저 13°",
      sky: "구름 조금",
      feels: "체감 11° · 남서풍 15km/h · 습도 87%",
      dust: "좋음",
      dustDetail: "PM10 21 · PM2.5 6",
      rain: "강수확률 0%",
      sun: "일출 07:19 · 일몰 17:26",
      observed: "12/1 06:50 기준 · Weather (Apple) · AirKorea"
    },
    newsTitle: "제주 소식",
    newsNote: "12/1 확인",
    news: [
      {
        emoji: "💡", tag: "생활",
        title: "오늘부터 제주 '탐라는 전기예보' — 남는 전기 쓰면 요금 반값",
        meta: "12/1 시행 · 오전 10시~오후 4시 예보 시간 할인 · 한전ON에서 신청"
      },
      {
        emoji: "🚧", tag: "나들이",
        title: "제주 만장굴 12/1~4 시설 정비로 임시 휴관 · 12/5 재개장",
        meta: "제주도 세계유산본부 · 입구 손잡이·보행로 정비 · 방문 계획 있으면 날짜 확인"
      }
    ]
  },

  /* 📝 메모 기본값 */
  memos: [
    { id: "m1", text: "청담루이 오늘(12/1) 예약 1건 — 승인 먼저", done: false, tag: "승인" },
    { id: "m2", text: "고기 연 16:00 오늘 방문 — 승인 났는지 확인", done: false, tag: "확인" },
    { id: "m3", text: "제주 체험단 빈칸 4행 — 방문·후기 여부 확인해 배정현황 채우기", done: false, tag: "확인" },
    { id: "m4", text: "후기대기 96건 — 11월 예약분부터 DM", done: false, tag: "후기" }
  ]
};

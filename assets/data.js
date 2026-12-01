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
   close       📊 마감 — 12월 마감 D-day (진행률·지역별 집계는 assign.regions에서 계산)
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
    snapshot: "2026-12-02 06:57 기준",
    scan: "12/2 06:50 시트 조회"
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
      summary: "오늘·내일 방문, 승인 대기, 후기 현황", meta: "대기 11건", tone: "amber"
    },
    {
      id: "close", zone: "office", emoji: "📊", label: "마감", short: "마감",
      pin: "마감", x: 20, y: 70,
      summary: "12월 마감 진행률 · 지역별 집계", meta: "12월 D-29", tone: "red"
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
    { text: "승인 대기 11건", tone: "red" },
    { text: "12월 마감 D-29", tone: "amber" }
  ],

  /* 이번 주 마감 · 우선 확인 (id는 방 id — 방의 영역을 따라가요) */
  deadlines: [
    { id: "assign", title: "오늘 방문 2건", meta: "12/2 · 18:00 서울 스니커즈버거 → 21:00 제주 오아시스조개 연동점", tone: "red" },
    { id: "assign", title: "청담루이 내일 12/3 예약 4건 대기", meta: "청담 신청자 B~E · 오늘 승인해야 내일 방문", tone: "red" },
    { id: "assign", title: "내일 부산 방문 1건", meta: "12/3 · 17:00 남포쭈꾸미 · 내일 비 82%", tone: "sky" },
    { id: "assign", title: "88미식 승인 대기 6건", meta: "서울 5 · 제주 1 · 만석 12/1 건은 날짜 지남", tone: "amber" },
    { id: "assign", title: "다른 업장 승인요청도 대기", meta: "챔피언꽃게·오아시스조개 4 · 돗담 2 · 더족 1 — 12/5부터", tone: "amber" },
    { id: "assign", title: "제주 체험단 빈칸 4행", meta: "예약일 11/17·11/20 지난 채 배정현황 없음", tone: "amber" },
    { id: "assign", title: "청담루이 12/1 예약 1건 지남", meta: "청담 신청자 A · 대기로 남아 있음 — 정리 필요", tone: "amber" },
    { id: "close",  title: "12월 마감 D-29 · 후기대기 89건", meta: "제주 44 · 서울 33 · 부산 12", tone: "red" }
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
    updated: "12/2 00:59 자동 갱신 · 06:50 조회",
    summary: { total: 6, seoul: 5, busan: 0, cheongdam: 5, checks: 5 },
    today: {
      label: "오늘 · 12/2 (수)",
      note: "서울 1건 · 제주 1건 — 18:00 스니커버거 클럽, 21:00 오아시스조개 연동점",
      items: [
        { time: "18:00", store: "스니커버거 클럽", kind: "체험단", name: "신청자 G" },
        { time: "21:00", store: "오아시스조개 연동점", kind: "체험단", name: "신청자 O" }
      ]
    },
    tomorrow: {
      label: "내일 · 12/3 (목)",
      note: "부산 1건 · 청담루이 대기 4건은 아직 승인 전",
      items: [
        { time: "17:00", store: "남포쭈꾸미", kind: "체험단", name: "신청자 P" }
      ]
    },
    regions: [
      {
        name: "제주", stores: 10, total: 71,
        counts: [
          { label: "후기대기", value: 44, tone: "red" },
          { label: "후기완료", value: 20, tone: "green" },
          { label: "방문예정", value: 2, tone: "sky" },
          { label: "빈칸", value: 4, tone: "amber" }
        ],
        done: 20, waiting: 44
      },
      {
        name: "서울", stores: 25, total: 84,
        counts: [
          { label: "방문예정", value: 14, tone: "sky" },
          { label: "배정신청중", value: 5, tone: "amber" },
          { label: "후기대기", value: 33, tone: "red" },
          { label: "후기완료", value: 32, tone: "green" }
        ],
        done: 32, waiting: 33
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
      { region: "제주", store: "만석 제주흑돼지", kind: "체험단", no: "4", name: "신청자 N", date: "12/1", time: "18:00", cell: "제주!H112" },
      { region: "서울", store: "남산등심", kind: "체험단", no: "4", name: "신청자 H", date: "12/9", time: "19:00", cell: "서울!H7" },
      { region: "서울", store: "사유의 서재 남산 테라스", kind: "체험단", no: "2", name: "신청자 H", date: "12/13", time: "19:00", cell: "서울!H13" },
      { region: "서울", store: "사유의 서재 남산 테라스", kind: "체험단", no: "3", name: "신청자 G", date: "12/7", time: "18:00", cell: "서울!H14" },
      { region: "서울", store: "가배도(명동)", kind: "체험단", no: "3", name: "신청자 H", date: "12/13", time: "16:00", cell: "서울!H30" },
      { region: "서울", store: "초원(도산대로점)", kind: "체험단", no: "1", name: "신청자 H", date: "12/23", time: "22:00", cell: "서울!H191" }
    ],
    cheongdamNote: "11/27에 12/3으로 옮긴 4건이 아직 대기예요. 내일 방문이라 오늘 승인이 필요하고, 11/28에 신청한 12/1 예약 1건은 날짜가 지난 채 대기로 남아 있어요.",
    cheongdam: [
      { date: "11/28", name: "청담 신청자 A", reserve: "2026-12-01", followers: "2,762", passed: true },
      { date: "11/27", name: "청담 신청자 B", reserve: "2026-12-03", followers: "1,037", passed: false },
      { date: "11/27", name: "청담 신청자 C", reserve: "2026-12-03", followers: "2,715", passed: false },
      { date: "11/27", name: "청담 신청자 D", reserve: "2026-12-03", followers: "1,029", passed: false },
      { date: "11/27", name: "청담 신청자 E", reserve: "2026-12-03", followers: "1,151", passed: false }
    ],
    checks: [
      {
        title: "오늘 방문 2건 — 승인은 끝났어요",
        meta: "12/2 · 18:00 스니커즈버거 클럽(서울) · 21:00 오아시스조개 연동점(제주)",
        body: "스니커즈버거 클럽은 신청자 G가 18:00 방문예정이고, 오아시스조개 연동점은 신청자 O 건이 11/28 신청·12/1 수락으로 오늘 21:00 방문이에요. 두 건 다 방문 뒤 후기대기로 넘어갔는지 내일 확인해요.",
        tag: "오늘 방문"
      },
      {
        title: "청담루이 내일(12/3) 예약 4건 대기",
        meta: "11/27 일정 변경 요청 4건 · 청담 신청자 B~E · 팔로워 1,029~2,715",
        body: "내일 방문으로 옮긴 4건이 아직 대기예요. 오늘 승인하지 않으면 내일 방문이 비어요. 11/28에 신청한 12/1 예약 1건(청담 신청자 A)은 날짜가 지난 채 대기로 남아 있으니 수락이나 반려로 정리해 주세요.",
        tag: "내일 승인"
      },
      {
        title: "88미식 신규배정건 6건 — 만석은 날짜 지남",
        meta: "전부 배정신청중 · 예약 12/7~12/23 (만석 12/1 18:00은 지난 날짜)",
        body: "제주 만석 제주흑돼지 신청자 N 건이 12/1 18:00으로 잡힌 채 배정신청중이에요. 실제 방문했는지 확인해 정리하고, 서울 5건은 예약일 전에 승인해 주세요.",
        tag: "승인 대기"
      },
      {
        title: "다른 업장 승인요청 대기 — 12/5부터",
        meta: "챔피언꽃게·오아시스조개 4건 · 돗담 2건 · 더족 1건 (12/1 신규)",
        body: "12/1에 새로 들어온 돗담 2건(12/5 19:00, 12/7 12:30)과 더족 1건(12/26 14:30)이 대기이고, 챔피언꽃게·오아시스조개 시트에도 4건이 남아 있어요. 가장 빠른 건 12/5 비비큐 15:00이에요.",
        tag: "다른 시트"
      },
      {
        title: "제주 체험단 빈칸 4행",
        meta: "예약일 11/17·11/20 · 배정현황 비어 있음 (11~15일 경과)",
        body: "더맛있는족발보쌈 11/20 21:00 1행과 오아시스조개 연동점 11/17 19:00·11/20 14:30 2행이 예약일이 지났는데 배정현황이 비어 있어요. 방문했는지 후기 대상인지 확인해서 채워야 해요.",
        tag: "빈칸 확인"
      }
    ]
  },

  /* 📊 마감 — 12월 마감 현황 (진행률·지역 집계는 assign.regions로 계산) */
  close: {
    month: "12월",
    dday: "D-29",
    deadline: "12/31 (목)",
    note: "12월 마감 D-29 — 후기완료 53건 / 후기대기 89건이에요. 11월 예약분이 아직 대기로 남아 있으니 오래된 건부터 정리해요.",
    callout: "후기대기 89건 중 제주가 44건이에요. 11월 예약분이 지난 채 남은 건부터 DM을 돌리는 게 좋아 보여요.",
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
      temp: "13",
      high: "최고 18°",
      low: "최저 13°",
      sky: "대체로 맑음",
      feels: "체감 11° · 남동풍 9km/h · 습도 84%",
      dust: "좋음",
      dustDetail: "PM10 9 · PM2.5 5",
      rain: "이슬비 35%",
      sun: "일출 07:20 · 일몰 17:26",
      observed: "12/2 06:57 기준 · Weather (Apple) · AirKorea"
    },
    newsTitle: "제주 소식",
    newsNote: "12/2 확인",
    news: [
      {
        emoji: "🚀", tag: "제주",
        title: "제2우주센터 입지, 12/9 국가우주위에서 확정 — 제주·고흥 2파전",
        meta: "연합뉴스 12/2 · 서귀포 중문 앞바다 해상 발사장 제안 · 국비 1조원"
      },
      {
        emoji: "🛵", tag: "생활",
        title: "제주 공공배달앱 '먹깨비' 12/20까지 연말 경품 행사",
        meta: "1.5만원 이상 주문 때 자동 응모 · 200명 추첨 최대 50만원 · 12/21 유튜브 추첨"
      }
    ]
  },

  /* 📝 메모 기본값 */
  memos: [
    { id: "m1", text: "청담루이 내일(12/3) 예약 4건 — 오늘 승인", done: false, tag: "승인" },
    { id: "m2", text: "스니커즈버거 18:00 · 오아시스조개 21:00 오늘 방문 확인", done: false, tag: "확인" },
    { id: "m3", text: "제주 체험단 빈칸 4행 — 방문·후기 여부 확인해 배정현황 채우기", done: false, tag: "확인" },
    { id: "m4", text: "후기대기 89건 — 11월 예약분부터 DM", done: false, tag: "후기" }
  ]
};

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
    snapshot: "2026-11-30 06:30 기준",
    scan: "11/30 06:30 스캔"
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
      summary: "오늘·내일 방문, 승인 대기, 후기 현황", meta: "대기 26건", tone: "amber"
    },
    {
      id: "close", zone: "office", emoji: "📊", label: "마감", short: "마감",
      pin: "마감", x: 20, y: 70,
      summary: "11월 마감 진행률 · 지역별 집계", meta: "11월 D-0", tone: "red"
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
    { text: "승인 대기 26건", tone: "red" },
    { text: "11월 마감 D-0", tone: "red" }
  ],

  /* 이번 주 마감 · 우선 확인 (id는 방 id — 방의 영역을 따라가요) */
  deadlines: [
    { id: "assign", title: "오늘 서울 방문 4건", meta: "11/30 · 12:00 달맞이광장바베큐 → 19:00 팔팔솔막창", tone: "red" },
    { id: "assign", title: "내일 서울 방문 1건 · 승인 대기 2건", meta: "12/1 · 화연산장 18:30 + 고기 연 12:00 · 팔팔솔막창 14:30", tone: "amber" },
    { id: "assign", title: "88미식 승인 대기 15건", meta: "서울 14 · 부산 1 · 예약 12/1~12/30", tone: "red" },
    { id: "assign", title: "청담루이 승인요청 7건", meta: "예약일이 지난 대기 6건 포함", tone: "amber" },
    { id: "assign", title: "제주 체험단 빈칸 4행", meta: "예약일 지났는데 배정현황 없음 — 오늘 확인", tone: "amber" },
    { id: "assign", title: "MAT 신청자 L 12/4 변경", meta: "사장님 반려 \"4일날로 옮길 수 있나요?\" — 재신청 미확인", tone: "amber" },
    { id: "close",  title: "11월 마감 D-0 · 후기대기 95건", meta: "제주 48 · 서울 35 · 부산 12", tone: "red" }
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
    updated: "11/30 01:00 자동 갱신 · 06:30 조회",
    summary: { total: 15, seoul: 14, busan: 1, cheongdam: 7, checks: 4 },
    today: {
      label: "오늘 · 11/30 (월)",
      note: "전부 서울 · 전부 방문예정",
      items: [
        { time: "12:00", store: "달맞이광장바베큐 성수", kind: "체험단", name: "신청자 A" },
        { time: "17:00", store: "골수(을지로점)", kind: "체험단", name: "신청자 D" },
        { time: "17:30", store: "살롱순라", kind: "인플루언서", name: "신청자 C" },
        { time: "19:00", store: "팔팔솔막창(충무로점)", kind: "체험단", name: "신청자 E" }
      ]
    },
    tomorrow: {
      label: "내일 · 12/1 (화)",
      note: "서울 3건 — 화연산장 방문예정 · 고기 연·팔팔솔막창 승인 대기",
      items: [
        { time: "12:00", store: "고기 연", kind: "체험단", name: "신청자 J" },
        { time: "14:30", store: "팔팔솔막창(충무로점)", kind: "체험단", name: "신청자 J" },
        { time: "18:30", store: "화연산장", kind: "체험단", name: "신청자 M" }
      ]
    },
    regions: [
      {
        name: "제주", stores: 10, total: 70,
        counts: [
          { label: "후기대기", value: 48, tone: "red" },
          { label: "후기완료", value: 16, tone: "green" },
          { label: "방문예정", value: 2, tone: "sky" },
          { label: "빈칸", value: 4, tone: "amber" }
        ],
        done: 16, waiting: 48
      },
      {
        name: "서울", stores: 25, total: 88,
        counts: [
          { label: "방문예정", value: 15, tone: "sky" },
          { label: "배정신청중", value: 14, tone: "amber" },
          { label: "후기대기", value: 35, tone: "red" },
          { label: "후기완료", value: 24, tone: "green" }
        ],
        done: 24, waiting: 35
      },
      {
        name: "부산", stores: 3, total: 16,
        counts: [
          { label: "방문예정", value: 2, tone: "sky" },
          { label: "배정신청중", value: 1, tone: "amber" },
          { label: "후기대기", value: 12, tone: "red" },
          { label: "후기완료", value: 1, tone: "green" }
        ],
        done: 1, waiting: 12
      }
    ],
    items: [
      { region: "서울", store: "남산등심", kind: "체험단", no: "5", name: "신청자 F", date: "12/5", time: "12:30", cell: "서울!H8" },
      { region: "서울", store: "사유의 서재 남산 테라스", kind: "체험단", no: "2", name: "신청자 G", date: "12/4", time: "18:00", cell: "서울!H13" },
      { region: "서울", store: "사유의 서재 남산 테라스", kind: "체험단", no: "3", name: "신청자 H", date: "12/5", time: "19:00", cell: "서울!H14" },
      { region: "서울", store: "가배도(명동)", kind: "체험단", no: "3", name: "신청자 H", date: "12/5", time: "16:00", cell: "서울!H30" },
      { region: "서울", store: "골수(을지로점)", kind: "체험단", no: "2", name: "신청자 I", date: "12/11", time: "17:00", cell: "서울!H36" },
      { region: "서울", store: "팔팔솔막창(충무로점)", kind: "체험단", no: "4", name: "신청자 J", date: "12/1", time: "14:30", cell: "서울!H46" },
      { region: "서울", store: "연타발(시청점)", kind: "체험단", no: "2", name: "신청자 F", date: "12/4", time: "12:30", cell: "서울!H52" },
      { region: "서울", store: "소금 제면소 홍대점", kind: "체험단", no: "5", name: "신청자 I", date: "12/4", time: "17:00", cell: "서울!H77" },
      { region: "서울", store: "고기 연", kind: "체험단", no: "5", name: "신청자 J", date: "12/1", time: "12:00", cell: "서울!H116" },
      { region: "서울", store: "유즈라멘(안국)", kind: "체험단", no: "1", name: "신청자 H", date: "12/16", time: "19:00", cell: "서울!H121" },
      { region: "서울", store: "살롱순라", kind: "체험단", no: "4", name: "신청자 H", date: "12/9", time: "19:00", cell: "서울!H131" },
      { region: "서울", store: "화연산장", kind: "체험단", no: "3", name: "신청자 H", date: "12/30", time: "19:00", cell: "서울!H172" },
      { region: "서울", store: "초원(도산대로점)", kind: "체험단", no: "1", name: "신청자 F", date: "12/3", time: "13:00", cell: "서울!H191" },
      { region: "서울", store: "초원(도산대로점)", kind: "체험단", no: "3", name: "신청자 H", date: "12/23", time: "19:00", cell: "서울!H193" },
      { region: "부산", store: "남포쭈꾸미", kind: "체험단", no: "3", name: "신청자 K", date: "12/3", time: "17:00", cell: "부산!H29" }
    ],
    cheongdamNote: "예약일이 11/26·11/28인데 아직 대기로 남은 건이 6건이에요. 오늘 처리하지 않으면 그대로 묵어요.",
    cheongdam: [
      { date: "11/26", name: "청담 신청자 A", reserve: "2026-11-26", followers: "", passed: true },
      { date: "11/27", name: "청담 신청자 B", reserve: "2026-11-28", followers: "1,037", passed: true },
      { date: "11/27", name: "청담 신청자 C", reserve: "2026-11-28", followers: "2,715", passed: true },
      { date: "11/27", name: "청담 신청자 D", reserve: "2026-11-28", followers: "1,029", passed: true },
      { date: "11/27", name: "청담 신청자 E", reserve: "2026-11-28", followers: "1,151", passed: true },
      { date: "11/27", name: "청담 신청자 F", reserve: "2026-11-28", followers: "1,169", passed: true },
      { date: "11/28", name: "청담 신청자 G", reserve: "2026-12-01", followers: "2,762", passed: false }
    ],
    checks: [
      {
        title: "제주 체험단 빈칸 4행",
        meta: "예약일 11/17·11/20 · 배정현황 비어 있음",
        body: "더맛있는족발보쌈(11/20 21:00), 오아시스조개(11/17 19:00, 11/20 14:30 2행)가 예약일이 지났는데 배정현황이 비어 있어요. 방문했는지 후기 대상인지 확인해서 채워야 해요.",
        tag: "빈칸 확인"
      },
      {
        title: "MAT · 신청자 L 12/3 → 12/4",
        meta: "11/28 14:36 웹링크 반려 · 재신청 미확인",
        body: "사장님 사유: “나 쉬는날이에요 ㅠㅠㅠ 4일날로 옮길수있나요?” 같은 사람의 함덕연옥(12/16 13:00)·계절식탁(12/10 13:00)은 승인됐지만, MAT 12/3 18:00 건만 시트에서 빠진 채입니다. 12/4 재신청이 들어왔는지 확인이 필요해요.",
        tag: "재신청 확인"
      },
      {
        title: "남산등심 · 신청자 H 12/9 19:00",
        meta: "11/29 신규배정건에서 사라짐 · 오늘도 기록 없음",
        body: "신규배정건(서울!H7)에 있던 행이 이름·일시·링크·상태까지 비워졌는데, 승인로그에 승인·반려·취소 기록이 없고 서울 탭에서도 방문예정으로 옮겨가지 않았어요. 승인된 건지 취소된 건지 확인이 필요해요.",
        tag: "상태 불일치"
      },
      {
        title: "돈백꽃 · 신청자 N 12/14 12:00",
        meta: "돈백꽃 중화권마케팅 승인요청 · 11/29 요청 · 팔로워 2,131",
        body: "88미식·청담루이와 따로 돈백꽃 신제주점 승인요청에 새 대기 1건이 들어왔어요. 같은 시트의 12/16 20:00 건은 11/29 수락 처리됐고, 이 건만 대기로 남아 있어요.",
        tag: "신규 대기"
      }
    ]
  },

  /* 📊 마감 — 11월 마감 현황 (진행률·지역 집계는 assign.regions로 계산) */
  close: {
    month: "11월",
    dday: "D-0",
    deadline: "11/30 (월)",
    note: "11월 30일이 이번 달 마지막 날이에요. 후기완료 41건 / 후기대기 95건 — 오늘 안에 처리할 건부터 추려야 해요.",
    callout: "후기대기 95건 중 제주가 48건으로 절반이 넘어요. 오늘이 11월 마감일이니 3일 지난 건부터 DM을 돌리는 게 좋아 보여요.",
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
      temp: "10",
      high: "최고 17°",
      low: "최저 8°",
      sky: "맑음",
      feels: "체감 5° · 남풍 15km/h · 오후 26~29km/h",
      dust: "좋음",
      dustDetail: "PM10 10 · PM2.5 7",
      rain: "강수확률 0%",
      sun: "일출 07:18 · 일몰 17:26",
      observed: "11/30 06:24 기준 · Weather (Apple) · AirKorea"
    },
    newsTitle: "제주 소식",
    newsNote: "11/30 확인",
    news: [
      {
        emoji: "🎄", tag: "행사",
        title: "제주시 탐라광장 · 서귀포 1호광장 성탄트리 점등",
        meta: "11/29 점등식 ~ 12/31 · 저녁에 보기 좋아요 · 무료"
      },
      {
        emoji: "✈️", tag: "교통",
        title: "11/28 강풍 해제 — 제주공항 정상 운항",
        meta: "결항 83편·지연 155편 뒤 11/29 07시 강풍경보 해제 · 이후 정상 운항"
      }
    ]
  },

  /* 📝 메모 기본값 */
  memos: [
    { id: "m1", text: "청담루이 승인요청 7건 — 예약 지난 6건부터 처리", done: false, tag: "승인" },
    { id: "m2", text: "MAT 신청자 L 12/4로 옮길 수 있는지 사장님께 답", done: false, tag: "확인" },
    { id: "m3", text: "제주 체험단 빈칸 4행 — 방문·후기 여부 확인해 배정현황 채우기", done: false, tag: "확인" },
    { id: "m4", text: "11월 후기대기 95건 — 오늘이 마감일, 3일 지난 건부터 DM", done: false, tag: "후기" }
  ]
};

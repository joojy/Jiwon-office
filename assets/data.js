/* Jiwon Office — 화면에 쓰는 데이터 (공개 배포용 · 개인정보 마스킹본)
   체험단·인플루언서 실명은 신청자 기호로 바꾸고, 개인 SNS 주소와 비공개 시트 링크는 제거했습니다.
   건수·날짜·업장·냉장고·날씨·메모는 원본 그대로입니다. */
window.OFFICE = {
  meta: {
    appName: "Jiwon Office",
    subtitle: "오피스 3실 · 집 2실",
    snapshot: "11.29 기준"
  },

  /* 큰 두 영역 — 🏢 오피스(업무) / 🏠 집(개인 생활) */
  zones: [
    {
      id: "office", emoji: "🏢", name: "오피스", sub: "까사드제주 · 88미식 업무",
      tone: "sky", rooms: ["status", "approvals", "studio"]
    },
    {
      id: "home", emoji: "🏠", name: "집", sub: "지원님 개인 생활",
      tone: "green", rooms: ["jeju", "grow"]
    }
  ],

  /* 방 목록 — 홈의 방 카드, 상단 탭, 지도 핀이 모두 이 목록에서 나옵니다.
     x·y는 지도 이미지 위 핀 좌표(%). pin이 있으면 지도에 핀이 그려져요. */
  rooms: [
    {
      id: "status", zone: "office", emoji: "📊", label: "체험단 현황실", short: "체험단",
      pin: "체험단 현황", x: 29, y: 27,
      summary: "제주·서울·부산 현황, 오늘·내일 방문", meta: "방문 8건 · 후기대기 99", tone: "red"
    },
    {
      id: "approvals", zone: "office", emoji: "📥", label: "승인 대기실", short: "승인",
      pin: "승인 대기", x: 44, y: 53,
      summary: "신규배정 15건 · 청담루이 7건 · 확인 2건", meta: "대기 24건", tone: "amber"
    },
    {
      id: "studio", zone: "office", emoji: "📱", label: "매칭 스튜디오", short: "스튜디오",
      pin: "매칭 스튜디오", x: 17, y: 47,
      summary: "체험단–사장님 매칭 웹앱 프로토타입", meta: "MVP · 테스트 34", tone: "sky"
    },
    {
      id: "jeju", zone: "home", emoji: "🍊", label: "제주 생활실", short: "제주 생활",
      pin: "제주 생활", x: 62, y: 41,
      summary: "노형동 날씨, 냉장고 후보 4종, 연내 스케일링", meta: "", tone: "green"
    },
    {
      id: "grow", zone: "home", emoji: "🌱", label: "자기계발실", short: "자기계발",
      pin: "자기계발", x: 80, y: 53,
      summary: "독서·운동·공부·사이드 목표 루틴 트래커", meta: "", tone: "plum"
    }
  ],

  chips: [
    { text: "오피스 3실", tone: "sky" },
    { text: "집 2실", tone: "green" },
    { text: "승인 대기 15건", tone: "red" },
    { text: "11월 마감 D-1", tone: "red" }
  ],

  /* 이번 주 마감 · 우선 확인 (id는 방 id — 방의 영역을 따라가요) */
  deadlines: [
    { id: "status",    title: "오늘 서울 방문 4건", meta: "11/29 · 11:30 따롱이훠궈 → 19:30 진전복삼계탕", tone: "red" },
    { id: "status",    title: "내일 서울 방문 4건", meta: "11/30 · 12:00 달맞이광장바베큐 → 19:00 팔팔솔막창", tone: "amber" },
    { id: "approvals", title: "88미식 승인 대기 15건", meta: "서울 14 · 부산 1 · 예약 12/1~12/30", tone: "red" },
    { id: "approvals", title: "청담루이 승인요청 7건", meta: "예약일이 지난 대기 6건 포함", tone: "amber" },
    { id: "approvals", title: "MAT 신청자 L 12/4 변경", meta: "사장님 반려 \"4일날로 옮길 수 있나요?\" — 재신청 미확인", tone: "amber" },
    { id: "approvals", title: "남산등심 신청자 H 12/9 행", meta: "승인·반려·취소 기록 없이 비워짐 — 확인 필요", tone: "amber" },
    { id: "status",    title: "11월 마감 D-1 · 후기대기 99건", meta: "제주 52 · 서울 35 · 부산 12", tone: "red" },
    { id: "jeju",      title: "연내 건강보험 스케일링", meta: "1년 1회 · 12/31까지 — 노형동 치과 예약", tone: "green" }
  ],

  /* 체험단 현황실 */
  status: {
    sheetUpdated: "11/29 00:59 자동 갱신 · 06:38 조회",
    today: {
      label: "오늘 · 11/29 (일)",
      note: "전부 서울 · 전부 방문예정",
      items: [
        { time: "11:30", store: "따롱이훠궈 강남점", kind: "체험단", name: "신청자 A" },
        { time: "13:30", store: "해랑(신사)", kind: "인플루언서", name: "신청자 B" },
        { time: "17:00", store: "따롱이훠궈 강남점", kind: "인플루언서", name: "신청자 C" },
        { time: "19:30", store: "진전복삼계탕 역삼점", kind: "인플루언서", name: "신청자 C" }
      ]
    },
    tomorrow: {
      label: "내일 · 11/30 (월)",
      note: "전부 서울 · 전부 방문예정",
      items: [
        { time: "12:00", store: "달맞이광장바베큐 성수", kind: "체험단", name: "신청자 A" },
        { time: "17:00", store: "골수(을지로점)", kind: "체험단", name: "신청자 D" },
        { time: "17:30", store: "살롱순라", kind: "인플루언서", name: "신청자 C" },
        { time: "19:00", store: "팔팔솔막창(충무로점)", kind: "체험단", name: "신청자 E" }
      ]
    },
    regions: [
      {
        name: "제주", stores: 10, total: 70,
        counts: [
          { label: "후기대기", value: 52, tone: "red" },
          { label: "후기완료", value: 12, tone: "green" },
          { label: "방문예정", value: 2, tone: "sky" }
        ],
        done: 12, waiting: 52
      },
      {
        name: "서울", stores: 29, total: 110,
        counts: [
          { label: "방문예정", value: 19, tone: "sky" },
          { label: "배정신청중", value: 14, tone: "amber" },
          { label: "후기대기", value: 35, tone: "red" },
          { label: "후기완료", value: 20, tone: "green" }
        ],
        done: 20, waiting: 35
      },
      {
        name: "부산", stores: 3, total: 13,
        counts: [
          { label: "방문예정", value: 2, tone: "sky" },
          { label: "배정신청중", value: 1, tone: "amber" },
          { label: "후기대기", value: 12, tone: "red" },
          { label: "후기완료", value: 1, tone: "green" }
        ],
        done: 1, waiting: 12
      }
    ],
    totals: [
      { label: "후기대기", value: "99", tone: "red" },
      { label: "후기완료", value: "33", tone: "green" },
      { label: "방문예정", value: "23", tone: "sky" }
    ]
  },

  /* 승인 대기실 */
  approvals: {
    summary: { total: 15, seoul: 14, busan: 1, cheongdam: 7, checks: 2 },
    updated: "11/29 00:59 자동 갱신",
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
        title: "MAT · 신청자 L 12/3 → 12/4",
        meta: "11/28 14:36 웹링크 반려",
        body: "사장님 사유: “나 쉬는날이에요 ㅠㅠㅠ 4일날로 옮길수있나요?” 같은 사람의 함덕연옥(12/16 13:00)·계절식탁(12/10 13:00)은 승인됐지만, MAT 12/3 18:00 건만 시트에서 빠진 채입니다. 12/4 재신청이 들어왔는지 확인이 필요해요.",
        tag: "재신청 확인"
      },
      {
        title: "남산등심 · 신청자 H 12/9 19:00",
        meta: "11/29 00:59 신규배정건에서 사라짐",
        body: "어제까지 신규배정건(서울!H7)에 있던 행이 이름·일시·링크·상태까지 비워졌는데, 승인로그에 승인·반려·취소 기록이 없고 서울 탭에서도 방문예정으로 옮겨가지 않았어요. 승인된 건지 취소된 건지 확인이 필요해요.",
        tag: "상태 불일치"
      }
    ]
  },

  /* 매칭 스튜디오 */
  studio: {
    title: "체험단–사장님 매칭 웹앱",
    subtitle: "블라인드 배정 프로토타입",
    body: "사장님은 지역·분야·팔로워·원고료만 보고 배정을 신청하고, 담당자가 검토해 업장 배정을 확정하는 모바일 우선 웹앱이에요. 체험단 실명·SNS·연락처는 서버 단에서 끝까지 가려집니다.",
    features: [
      { emoji: "🕶️", title: "사장님 블라인드 신청", body: "공개 정보만 노출 — 실명·SNS·연락처는 서버 응답에 아예 없음" },
      { emoji: "🗂️", title: "관리자 배정 확정", body: "신청 목록에서 비공개 정보까지 확인하고 배정 확정 또는 반려" },
      { emoji: "💬", title: "카카오 알림톡", body: "신청 즉시 담당자에게 알림톡 payload 발송 (지금은 무료 시뮬레이션 모드)" }
    ],
    shots: [
      { src: "assets/cheheomdan-owner.png", label: "사장님 화면", note: "블라인드 카드 · 필터 · 배정신청 바텀시트" },
      { src: "assets/cheheomdan-admin.png", label: "관리자 화면", note: "신청 검토 · 배정 확정 · 알림 로그" }
    ],
    facts: [
      "Python 3.10+ 표준 라이브러리만 사용 (Node·npm 불필요)",
      "HTTP 엔드투엔드 테스트 34개 통과",
      "Solapi 실발송은 키가 없어 미검증 · 웹훅 경로까지 확인",
      "관리자 인증 없음 — 운영 전 /admin 접근 제한 필요"
    ]
  },

  /* 제주 생활실 */
  jeju: {
    weather: {
      place: "제주시 노형동",
      temp: "7",
      high: "최고 9°",
      low: "최저 6°",
      sky: "맑음",
      feels: "체감 0° · 바람 많음",
      dust: "미세먼지 좋음",
      dustDetail: "PM10 21 · PM2.5 10",
      rain: "강수확률 0%",
      observed: "11/29 06:24 기준 · Apple Weather / AirKorea",
      sun: "일출 07:17 · 일몰 17:26"
    },
    fridgeNote: "쿠팡 로켓설치 · 4종 모두 무료배송·무료방문설치, 제주(도서산간) 추가비 없음, 폐가전 무상수거 · 사다리차 무상 · 설치 불가 시 무료반품. 설치일은 11/23~12/22 중 지정(제주는 1~7일 추가 소요 가능).",
    fridges: [
      {
        name: "삼성 615L 2도어 일반형",
        model: "RT62A7049S9",
        img: "assets/fridge-samsung615.jpg",
        price: "836,600원",
        sub: "카드 즉시할인 756,500원~",
        cap: "615L · 냉장 455 / 냉동 160",
        size: "836×1862×788mm",
        note: "깊이 78.8cm로 좁은 문폭에 유리 · 높이 여유 3.8cm뿐",
        badge: "최저가",
        tone: "green"
      },
      {
        name: "삼성 비스포크 852L 양문형",
        model: "RS84DB5002CW",
        img: "assets/fridge-samsung852.jpg",
        price: "999,000원",
        sub: "와우 937,500원 · 리뷰 9,762",
        cap: "852L · 냉장 532 / 냉동 320",
        size: "912×1780×915mm",
        note: "가성비 양문형 · 깊이 91.5cm",
        badge: "추천 2순위",
        tone: "sky"
      },
      {
        name: "LG 오브제컬렉션 832L 양문형",
        model: "S836MEQ032",
        img: "assets/fridge-lg832.jpg",
        price: "1,200,000원",
        sub: "와우 1,122,580원 · LG 기사 직접 설치",
        cap: "832L · 냉장 524 / 냉동 308",
        size: "913×1790×913mm",
        note: "베이지·에센스화이트 · 깊이 91.3cm",
        badge: "디자인",
        tone: "amber"
      },
      {
        name: "삼성 Bespoke AI 905L 4도어",
        model: "RM70F90R2ZD",
        img: "assets/fridge-samsung905.jpg",
        price: "1,660,170원",
        sub: "쿠폰 적용가 · 적용 전 1,793,990원",
        cap: "905L · 냉장 539 / 냉동 366",
        size: "912×1830×922mm",
        note: "대용량 4도어 · 깊이 92.2cm(후면핸들 포함)",
        badge: "대용량",
        tone: "plum"
      }
    ],
    fridgeCheck: [
      "2·3·4번은 깊이 91~92cm — 현관·복도 문폭 90cm 이상인지 먼저 확인",
      "615L은 높이 1862mm로 190cm 한도에 3.8cm만 남음 — 상부장·몰딩 간섭 확인",
      "쿠팡 로그인 후 노형동 주소로 실제 설치일 확인 필요"
    ],
    scaling: {
      title: "연내 건강보험 스케일링",
      body: "건강보험 스케일링은 1년에 1회, 12월 31일까지 써야 올해분이 남지 않아요. 노형동 치과에 예약이 비어 있는지 확인하고 잡아둘까요?",
      tag: "12/31 마감"
    }
  },

  /* 자기계발실 — 루틴·목표 트래커 (기본 예시 항목, 이후 지원님이 직접 추가·체크) */
  grow: {
    intro: "독서·운동·공부·사이드 목표를 한 곳에 두고 매일 체크해요. 항목은 직접 추가하고 지울 수 있고, 체크 기록은 이 기기에만 저장돼요.",
    cats: [
      { id: "read",  emoji: "📚", label: "독서", tone: "amber" },
      { id: "move",  emoji: "🏃", label: "운동", tone: "green" },
      { id: "study", emoji: "🧠", label: "공부", tone: "sky" },
      { id: "side",  emoji: "🚀", label: "사이드", tone: "plum" }
    ],
    seeds: [
      { id: "g1", cat: "read",  text: "매일 20분 책 읽기" },
      { id: "g2", cat: "read",  text: "이번 달 책 한 권 마무리" },
      { id: "g3", cat: "move",  text: "주 3회 30분 걷기" },
      { id: "g4", cat: "study", text: "중국어 단어 20개 외우기" },
      { id: "g5", cat: "study", text: "AI 공부 30분" },
      { id: "g6", cat: "side",  text: "체험단 매칭 앱 다음 단계 정리" }
    ]
  },

  /* 메모 기본값 */
  memos: [
    { id: "m1", text: "청담루이 승인요청 7건 — 예약 지난 6건부터 처리", done: false, tag: "승인" },
    { id: "m2", text: "MAT 신청자 L 12/4로 옮길 수 있는지 사장님께 답", done: false, tag: "확인" },
    { id: "m3", text: "남산등심 신청자 H 12/9 건 승인인지 취소인지 확인", done: false, tag: "확인" },
    { id: "m4", text: "냉장고 문폭 90cm 확인하고 852L로 주문", done: false, tag: "생활" },
    { id: "m5", text: "11월 후기대기 99건 — 3일 지난 건부터 DM", done: false, tag: "후기" },
    { id: "m6", text: "연내 스케일링 예약", done: false, tag: "건강" }
  ]
};

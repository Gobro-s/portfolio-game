// 전시 콘텐츠 — 본 포트폴리오(portfolio-web)의 데이터를 게임 관람용으로 압축한 것.
// 상세는 본 사이트 링크로 연결한다.

export const MAIN_SITE = "https://gobro-s.github.io/portfolio-web";

export type Exhibit = {
  id: string;
  no: string;
  name: string;
  tagline: string;
  period: string;
  role: string;
  color: string; // 전시대 시그니처 컬러 (본 사이트와 동일)
  lines: string[]; // 관람 요약 3~5줄
  links: { label: string; href: string }[];
};

export const exhibits: Exhibit[] = [
  {
    id: "voda",
    no: "04",
    name: "VODA",
    tagline: "Voice-Over Diverse Assistance — 시각장애인을 위한 영상통화, VODA로 세상을 보다",
    period: "2023.07 – 2023.08",
    role: "기획 · 1인 Front-End",
    color: "#F2C879",
    lines: [
      "OpenVidu(WebRTC)로 세션 연결과 영상·음성 스트림을 구현한 실시간 영상통화.",
      "'표정 듣기'를 누르면 AI가 상대 표정을 인식해 TTS·STT로 안내합니다.",
      "비장애인·시각장애인 두 화면 체계, NVDA 스크린 리더기 기준 설계.",
      "Dark-Navy·Dark-Yellow 명도 대비 7.86 — WCAG AA의 약 1.7배.",
      "SSAFY 공통 프로젝트 우수상 · 특화 베스트 멤버.",
    ],
    links: [{ label: "상세 보기", href: `${MAIN_SITE}/projects/voda` }],
  },
  {
    id: "open-the-door",
    no: "02",
    name: "Open The Door",
    tagline: "방탈출 카페 정보 제공 및 예약 플랫폼",
    period: "2023.10 – 2023.11",
    role: "기획 · Front-End",
    color: "#7FD8C6",
    lines: [
      "React Native 클라이언트 전체 설계 — Atomic Design + CDD로 개발 시간 약 50% 단축.",
      "FlatList·스켈레톤 UI·무한스크롤로 리스트 성능 최적화.",
      "회원·비회원 차등 예약 플로우와 FCM 알림.",
      "SSAFY 자율 프로젝트 우수상.",
    ],
    links: [{ label: "상세 보기", href: `${MAIN_SITE}/projects/open-the-door` }],
  },
  {
    id: "haruman",
    no: "03",
    name: "HARUMAN",
    tagline: "하루 만 원으로 시작하는 올바른 소비 습관",
    period: "2023.08 – 2023.10",
    role: "기획 · Front-End",
    color: "#E38B6C",
    lines: [
      "React PWA로 7주 안에 웹뷰 배포 — 기한에 맞춘 기술 선택.",
      "Chart.js 도넛·D3 버블 차트로 소비 패턴과 잔액 통계 분석.",
      "OpenAI API로 개인화 적금 추천.",
      "SSAFY 특화 프로젝트 베스트 멤버.",
    ],
    links: [{ label: "상세 보기", href: `${MAIN_SITE}/projects/haruman` }],
  },
  {
    id: "raim",
    no: "05",
    name: "RAIM Schedule Manager",
    tagline: "서울로봇인공지능과학관 직원 일정·교육·초과근무 통합 관리",
    period: "2026.06 (약 2주)",
    role: "기획 · 1인 풀스택 (Claude 기반 바이브 코딩)",
    color: "#8EA7E8",
    lines: [
      "백엔드 서버 없이 Firebase Auth·Firestore로 인증·권한·데이터 계층 설계.",
      "Puppeteer 크롤러로 외부 교육 일정을 자동 수집.",
      "Firestore 트랜잭션으로 동시 신청 정원 관리.",
      "기획 2주 만에 실제 근무 현장에 배포, 운영 중.",
    ],
    links: [{ label: "상세 보기", href: `${MAIN_SITE}/projects/raim` }],
  },
  {
    id: "robotics-reservation",
    no: "06",
    name: "Robotics Room Reservation",
    tagline: "기다림을 관람 시간으로 바꾼 체험실 현장 대기열 시스템",
    period: "2026.04 – 운영 중",
    role: "기획 · 1인 풀스택 (Claude 기반 바이브 코딩)",
    color: "#C98BD8",
    lines: [
      "체험실 앞에 앉아 차례만 기다리던 관람객이, 대기 중에 자유롭게 전시를 관람하다 SMS로 호출받는 구조.",
      "태블릿 등록 → SMS 호출 → 통계까지 현장 대기열 전 과정 자동화.",
      "슬롯 기반 FIFO 대기열과 선호출 알고리즘.",
      "운영 마감 후 개인정보 자동 파기 — 통계는 비식별 8분류만 축적.",
      "2026년 4월부터 실제 체험관에서 운영 중.",
    ],
    links: [{ label: "상세 보기", href: `${MAIN_SITE}/projects/robotics-reservation` }],
  },
];

export const infoDesk = {
  id: "info",
  no: "01",
  name: "안내 데스크 — 고세훈",
  tagline: "재활용하는 개발자 · 현장의 요구에 맞춰 설계하고, 만들고, 적용합니다",
  period: "서울로봇인공지능과학관 재직 중",
  role: "SSAFY 9기 수료 · React / RN / Vue / Django",
  color: "#5b7cff",
  lines: [
    "현장의 요구에서 시작해, 설계하고 만듭니다.",
    "재사용성과 확장성에 집중해, 컴포넌트 구조화로 반복 작업을 줄입니다.",
    "빠른 디지털 전환에서 소외되는 계층의 입장을 놓치지 않으려 합니다.",
    "이 과학관의 전시대를 돌며 프로젝트를 관람해 보세요.",
  ],
  links: [
    { label: "포트폴리오 본관", href: MAIN_SITE },
    { label: "GitHub", href: "https://github.com/Gobro-s" },
  ],
} satisfies Exhibit;

export const aiLab = {
  id: "ai-lab",
  no: "AI",
  name: "AI 실험실 — Working with AI",
  tagline: "AI에게 코드가 아니라, 일을 맡깁니다",
  period: "상설 전시",
  role: "Claude와 페어로 일하는 방식",
  color: "#7fd8c6",
  lines: [
    "현장의 암묵지를 AI가 실행할 명세로 바꿔 위임합니다.",
    "결과의 구조와 보안은 직접 검증한 뒤에만 실운영에 올립니다.",
    "RAIM·Robotics Reservation 두 실운영 시스템을 Claude와 페어로 구축.",
    "이 게임도 Claude Code와 함께 만들었습니다.",
  ],
  links: [{ label: "본관에서 자세히", href: MAIN_SITE }],
} satisfies Exhibit;

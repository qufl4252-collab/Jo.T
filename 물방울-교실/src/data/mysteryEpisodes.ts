export interface HotspotObject {
  id: string;
  name: string;
  x: number; // percentage from left
  y: number; // percentage from top
  clueIds: string[]; // list of clues found here
  extraDescription?: string;
  visible?: boolean;
}

export interface ClueData {
  id: string;
  name: string;
  type: "core" | "supporting" | "fake";
  location: string;
  objectName: string;
  content: string;
}

export interface SuspectData {
  id: string;
  name: string;
  age: string;
  role: string;
  tags: string[];
  desc: string;
  emoji: string;
}

export interface CombinationRule {
  pair: string[];
  result: string;
}

export interface EpisodeDefinition {
  id: string;
  title: string;
  subTitle: string;
  difficulty: string;
  duration: string;
  genre: string;
  description: string;
  defaultLocation: string;
  locations: { id: string; name: string; description: string }[];
  clues: ClueData[];
  hotspots: Record<string, HotspotObject[]>;
  timelineItems: string[];
  suspects: SuspectData[];
  correctCombinations: CombinationRule[];
  explanation: string;
}

export const EPISODE_LIST: EpisodeDefinition[] = [
  {
    id: "episode1_51road",
    title: "51번길, 마지막 퇴근",
    subTitle: "사건의 단서를 읽고 진실을 밝혀라",
    difficulty: "고등학생 (보통)",
    duration: "15~20분",
    genre: "해안도로 미스터리 스릴러",
    description: "비에 젖은 한적한 51번길 해안 도로, 편의점 알바생 강도윤이 야간 퇴근 직후 감쪽같이 실종되었다. 동시에 입고된 두 대의 렌트카에 남은 돌담 추돌 흔적과 복구된 삭제 채팅방... 엇갈리는 10인의 침묵을 파헤치십시오.",
    defaultLocation: "제주달빛점 편의점",
    explanation: "이 사건은 51번길 해안도로에서 발생한 뺑소니 사고였습니다. 차량 B를 운전한 윤태건은 비 오는 날 어두운 도로에서 귀가 중이던 편의점 아르바이트생 강도윤을 치어 유기/상해 피해를 입혔으며, 구호 조치 없이 현장을 이탈해 펜션 주차장 구석에 차량을 숨겼습니다. 조수석에 동승한 친구 서민재는 사고 후 차에서 내려 주변을 정밀 확인하였고, 한유라는 모임 전체의 곤란을 방지하기 위해 스마트폰 단체 대화방 내역을 영구히 삭제하도록 교사했습니다. 하지만 조사관님의 차분한 현장 수색과 시간 정합, 단서 대조를 통해 감추려 했던 조직적 기만이 완벽히 증명되었습니다.",
    locations: [
      { id: "store", name: "제주달빛점 편의점", description: "도윤의 마지막 목격지이자 근무지" },
      { id: "road", name: "51번길 도로", description: "도윤의 실종 예상 구역이자 비가 내리던 도로" },
      { id: "pension", name: "펜션 주차장", description: "용의자들의 숙소이자 두 차량이 복귀한 곳" },
      { id: "rental", name: "렌트카 사무소", description: "사고 의심 차량들의 대여 및 훼손 기록 보관처" },
      { id: "hq", name: "조사본부", description: "단서를 대조하고 용의자를 압박하며 보고서를 완성하는 장소" }
    ],
    clues: [
      {
        id: "core_1",
        name: "통화 종료 시각",
        type: "core",
        location: "51번길 도로",
        objectName: "휴대전화 신호 지점",
        content: "강도윤의 마지막 통화는 밤 11시 52분에 갑자기 끊겼다."
      },
      {
        id: "core_2",
        name: "차량 B 통과 시각",
        type: "core",
        location: "51번길 도로",
        objectName: "방범 카메라",
        content: "차량 B는 밤 11시 52분 51번길을 통과했다."
      },
      {
        id: "core_3",
        name: "차량 B 전면부 손상",
        type: "core",
        location: "렌트카 사무소",
        objectName: "손상 사진",
        content: "차량 B 오른쪽 전조등 아래와 범퍼 하단부에 눌린 흔적이 있다."
      },
      {
        id: "core_4",
        name: "차량 B 도착 지연",
        type: "core",
        location: "펜션 주차장",
        objectName: "주차장 CCTV",
        content: "차량 A는 11시 58분 도착했지만 차량 B는 12시 09분에 도착했다."
      },
      {
        id: "core_5",
        name: "윤태건의 말실수",
        type: "core",
        location: "조사본부",
        objectName: "용의자 보드",
        content: "윤태건은 피해자의 옷차림이 공개되기 전부터 “검은 점퍼 같은 건 못 봤다”고 말했다."
      },
      {
        id: "core_6",
        name: "서민재의 젖은 신발",
        type: "core",
        location: "펜션 주차장",
        objectName: "현관 신발장",
        content: "서민재의 신발은 젖어 있고 흙이 묻어 있었다."
      },
      {
        id: "core_7",
        name: "삭제된 단체 채팅방",
        type: "core",
        location: "펜션 주차장",
        objectName: "단체 채팅방 복구 자료",
        content: "한유라는 “이 대화 지우자”고 말했고, 윤태건은 “돌담이었어 그냥”이라고 반복했다."
      },
      {
        id: "sup_1",
        name: "차량 A 통과 시각",
        type: "supporting",
        location: "51번길 도로",
        objectName: "방범 카메라",
        content: "차량 A는 밤 11시 47분 51번길을 통과했다."
      },
      {
        id: "sup_2",
        name: "차량 A 블랙박스 공백",
        type: "supporting",
        location: "렌트카 사무소",
        objectName: "블랙박스 기록",
        content: "차량 A 블랙박스는 11시 43분부터 11시 49분까지 비어 있다. 하지만 도윤의 통화 종료 시각인 11시 52분보다 앞선다."
      },
      {
        id: "sup_3",
        name: "양미숙의 시간 착각",
        type: "supporting",
        location: "펜션 주차장",
        objectName: "펜션 입구",
        content: "양미숙은 차량 B가 12시 조금 넘어서 왔다고 말했지만 CCTV에는 12시 09분으로 확인된다."
      },
      {
        id: "sup_4",
        name: "고재혁의 늦은 제보",
        type: "supporting",
        location: "렌트카 사무소",
        objectName: "직원 메모",
        content: "고재혁은 차량 B 손상을 이상하게 봤지만 처음에는 단순 차량 손상으로 생각했다."
      },
      {
        id: "fake_1",
        name: "흰 봉투",
        type: "fake",
        location: "제주달빛점 편의점",
        objectName: "계산대",
        content: "도윤이 퇴근 전 흰 봉투를 가방에 넣었다. 처음에는 수상해 보이지만 급여 정산 봉투일 가능성이 있다."
      },
      {
        id: "fake_2",
        name: "재고 차이 메모",
        type: "fake",
        location: "제주달빛점 편의점",
        objectName: "사장 책상",
        content: "“재고 차이 18,000원 / 사장님께 말할 것 / 하린이에게 먼저 확인”이라고 적혀 있다. 편의점 내부 갈등처럼 보이지만 사건 시각과 직접 연결되지는 않는다."
      },
      {
        id: "fake_3",
        name: "문하린의 삭제된 문자",
        type: "fake",
        location: "제주달빛점 편의점",
        objectName: "쓰레기통",
        content: "문하린은 도윤에게 “사장님한테 먼저 말하지 말고”라고 보냈다. 처음에는 수상하지만 재고 문제와 관련된 내용이다."
      },
      {
        id: "fake_4",
        name: "박지후의 손등 상처",
        type: "fake",
        location: "펜션 주차장",
        objectName: "차량 A 주차 자리",
        content: "박지후 손등에 작은 상처가 있다. 하지만 사고 차량 손상과 직접 연결되지는 않는다."
      },
      {
        id: "fake_5",
        name: "차량 A의 진흙",
        type: "fake",
        location: "렌트카 사무소",
        objectName: "차량 A 대여 파일",
        content: "차량 A 오른쪽 뒷바퀴 주변에 진흙이 묻어 있다. 처음에는 수상하지만 펜션 주차장 가장자리에서 묻은 것일 수 있다."
      },
      {
        id: "fake_6",
        name: "CCTV 각도 변경",
        type: "fake",
        location: "펜션 주차장",
        objectName: "주차장 CCTV",
        content: "펜션 주인 양미숙은 사건 당일 CCTV 각도를 바꿨다. 수상하지만 사고 지점은 펜션이 아니라 51번길 중간이다."
      }
    ],
    hotspots: {
      "제주달빛점 편의점": [
        { id: "store_cashier", name: "계산대", x: 25, y: 55, clueIds: ["fake_1"], extraDescription: "도윤이 마지막 정산을 진행했던 계산대 구역" },
        { id: "store_cctv", name: "CCTV 모니터", x: 45, y: 35, clueIds: [], extraDescription: "편의점 내외를 촬영 중인 고화질 화면" },
        { id: "store_schedule", name: "근무표", x: 75, y: 30, clueIds: [], extraDescription: "알바생들의 이름과 교대 근무 시각표" },
        { id: "store_door", name: "출입문", x: 85, y: 65, clueIds: [], extraDescription: "학생들이 드나드는 전자동 유리 센서문" },
        { id: "store_desk", name: "사장 책상", x: 15, y: 70, clueIds: ["fake_2"], extraDescription: "사장 오상필이 가계를 결산하는 철제 데스크" },
        { id: "store_trash", name: "쓰레기통", x: 55, y: 80, clueIds: ["fake_3"], extraDescription: "영수증과 빈 음료 캔이 버려진 플라스틱 쓰레기함" }
      ],
      "51번길 도로": [
        { id: "road_lamp", name: "가로등", x: 20, y: 25, clueIds: [], extraDescription: "부슬비 속에 깜빡거리는 노란빛 도로등" },
        { id: "road_edge", name: "도로 가장자리", x: 50, y: 75, clueIds: [], extraDescription: "진흙 바닥과 잔디가 밀려난 듯한 가벼운 궤적" },
        { id: "road_cctv", name: "방범 카메라", x: 80, y: 20, clueIds: ["core_2", "sup_1"], extraDescription: "차량 진입 유무를 대조하는 구형 공공 CCTV" },
        { id: "road_field", name: "억새밭 입구", x: 30, y: 55, clueIds: [], extraDescription: "해안가 도로 옆 우거진 어두운 억새 더미" },
        { id: "road_signal", name: "휴대전화 신호 지점", x: 65, y: 60, clueIds: ["core_1"], extraDescription: "도윤의 스마트폰 무선 주파수 최종 발신 구역" },
        { id: "road_wet", name: "젖은 노면", x: 45, y: 90, clueIds: [], extraDescription: "밤사이 내린 비로 촉촉하게 반사되는 미끄러운 아스팔트" }
      ],
      "펜션 주차장": [
        { id: "pension_cctv", name: "주차장 CCTV", x: 80, y: 25, clueIds: ["core_4", "fake_6"], extraDescription: "펜션 진입 정문을 비추고 있는 고정형 보안 캠" },
        { id: "pension_car_a", name: "차량 A 주차 자리", x: 20, y: 65, clueIds: ["fake_4"], extraDescription: "박지후 일행이 탑승했던 차량 A의 흔적" },
        { id: "pension_car_b", name: "차량 B 주차 자리", x: 55, y: 65, clueIds: [], extraDescription: "가해 의심 차량 B가 주차되어 있던 시멘트 바닥" },
        { id: "pension_shoes", name: "현관 신발장", x: 90, y: 60, clueIds: ["core_6"], extraDescription: "펜션 입구의 목재형 신발 수납 공간" },
        { id: "pension_door", name: "펜션 입구", x: 45, y: 35, clueIds: ["sup_3"], extraDescription: "주인 아줌마가 관리하는 펜션 본관 로비 출입문" },
        { id: "pension_chat", name: "단체 채팅방 복구 자료", x: 35, y: 80, clueIds: ["core_7"], extraDescription: "디지털 포렌식으로 복구된 단톡방 대화 캡처본" }
      ],
      "렌트카 사무소": [
        { id: "rental_file_a", name: "차량 A 대여 파일", x: 15, y: 45, clueIds: ["fake_5"], extraDescription: "차량 A의 대여인 명단과 외관 체크리스트 문서" },
        { id: "rental_file_b", name: "차량 B 대여 파일", x: 45, y: 45, clueIds: [], extraDescription: "차량 B의 서명 날인된 대여 계약 일지 파일" },
        { id: "rental_blackbox", name: "블랙박스 기록", x: 75, y: 30, clueIds: ["sup_2"], extraDescription: "sd카드로 추출한 사고 시간대의 주행 프레임 기록" },
        { id: "rental_damage", name: "손상 사진", x: 30, y: 75, clueIds: ["core_3"], extraDescription: "반납 당시 우측 범퍼 하단부를 집중 촬영한 사진" },
        { id: "rental_insurance", name: "보험 문의 기록", x: 60, y: 75, clueIds: [], extraDescription: "차주가 문의를 시도한 접촉 사고 배상 콜 내역" },
        { id: "rental_memo", name: "직원 메모", x: 85, y: 55, clueIds: ["sup_4"], extraDescription: "인수인계용 게시판에 부착된 점검 특이사항" }
      ],
      "조사본부": [
        { id: "hq_suspects", name: "용의자 보드", x: 15, y: 40, clueIds: ["core_5"], extraDescription: "관계인 10명의 가계도 및 알리바이 현황 보드" },
        { id: "hq_clues", name: "단서 보드", x: 38, y: 35, clueIds: [], extraDescription: "현장 탐색을 통해 찾아낸 실시간 단서 보관함" },
        { id: "hq_timeline", name: "시간표 보드", x: 62, y: 35, clueIds: [], extraDescription: "사건 타임라인 카드를 정렬하는 보드" },
        { id: "hq_desk", name: "증거 조합 책상", x: 45, y: 80, clueIds: [], extraDescription: "두 개의 단서를 합쳐 모순을 밝혀내는 조합 패널" },
        { id: "hq_box", name: "최종 보고서 제출함", x: 85, y: 65, clueIds: [], extraDescription: "모든 추리를 완성하고 특별 수당을 청구하는 제출 창구" }
      ]
    },
    timelineItems: [
      "도윤 편의점 퇴근",
      "차량 A 51번길 통과",
      "차량 B 51번길 통과",
      "도윤 통화 종료",
      "차량 A 펜션 도착",
      "차량 B 펜션 도착",
      "윤태건 차량 앞부분 확인",
      "단체 채팅방 삭제"
    ],
    suspects: [
      { id: "char_1", name: "강도윤", age: "25세", role: "피해자", tags: ["편의점 알바"], desc: "편의점 제주달빛점 야간 알바생. 사건 당일 밤 11시 41분 퇴근 후 실종.", emoji: "🧑" },
      { id: "char_2", name: "윤태건", age: "26세", role: "차량 B 운전자", tags: ["서울 여행객"], desc: "차량 B를 운전. “돌담에 긁힌 줄 알았다”고 주장한다.", emoji: "🧑‍💼" },
      { id: "char_3", name: "서민재", age: "25세", role: "차량 B 동승자", tags: ["서울 여행객", "조수석"], desc: "조수석에 탑승. 처음에는 자느라 아무것도 못 봤다고 주장함.", emoji: "👦" },
      { id: "char_4", name: "박지후", age: "26세", role: "차량 A 운전자", tags: ["서울 여행객"], desc: "먼저 펜션에 도착했으며 사건과 무관하다고 단호히 밝힘.", emoji: "👨" },
      { id: "char_5", name: "최은서", age: "24세", role: "차량 A 동승자", tags: ["서울 여행객"], desc: "차량 B가 늦게 복귀하자 친구들의 기색이 이상했다고 느낌.", emoji: "👩" },
      { id: "char_6", name: "한유라", age: "25세", role: "예약 담당, 총무", tags: ["단톡방 총무"], desc: "사고 이후 불필요한 마찰을 줄이자며 단톡방 삭제를 종용함.", emoji: "👧" },
      { id: "char_7", name: "오상필", age: "48세", role: "편의점 사장", tags: ["제주달빛점 사장"], desc: "도윤과 재고 분실로 가벼운 마찰이 있었으나 퇴근 당시 편의점에 체류함.", emoji: "👨‍💼" },
      { id: "char_8", name: "문하린", age: "23세", role: "오전 근무자", tags: ["마지막 통화자"], desc: "도윤의 마지막 통화 상대. “뒤에 다른 차가 따라온다”는 말을 들음.", emoji: "👩‍💼" },
      { id: "char_9", name: "고재혁", age: "42세", role: "렌트카 직원", tags: ["제보자"], desc: "차량 B 하단의 훼손 부위가 돌담 접촉 각도와 불일치함을 경찰에 제보.", emoji: "👨‍🏭" },
      { id: "char_10", name: "양미숙", age: "55세", role: "펜션 주인", tags: ["CCTV 조정자"], desc: "CCTV 각도를 당일 조정함. 쓰레기통 사각을 지키기 위함이라고 진술.", emoji: "👩‍🌾" }
    ],
    correctCombinations: [
      {
        pair: ["통화 종료 시각", "차량 B 통과 시각"],
        result: "도윤의 마지막 통화가 끊긴 시각과 차량 B의 통과 시각이 겹친다."
      },
      {
        pair: ["차량 B 전면부 손상", "차량 B 도착 지연"],
        result: "차량 B는 사고 후 현장에 머물렀을 가능성이 있다."
      },
      {
        pair: ["윤태건의 말실수", "흰 봉투"],
        result: "윤태건은 공개되지 않은 피해자의 옷차림을 알고 있었다."
      },
      {
        pair: ["윤태건의 말실수", "CCTV 모니터"],
        result: "윤태건은 공개되지 않은 피해자의 옷차림을 알고 있었다."
      },
      {
        pair: ["서민재의 젖은 신발", "삭제된 단체 채팅방"],
        result: "서민재는 사고 후 차 밖으로 나가 상황을 확인했을 가능성이 있다."
      },
      {
        pair: ["재고 차이 메모", "문하린의 삭제된 문자"],
        result: "편의점 내부 갈등은 사고와 별개인 가짜 의심 축일 가능성이 크다."
      }
    ]
  },
  {
    id: "episode2_pocketwatch",
    title: "과학자의 잃어버린 회중시계",
    subTitle: "유명 과학자의 소중한 회중시계가 사라졌다 저택 사람들은 서로를 의심하지만 진실은 엉뚱한 곳에서 조용히 끓고 있었다",
    difficulty: "고등학생",
    duration: "10~15분",
    genre: "고풍 저택 방탈출형 추리게임",
    description: "천재 과학자 한도현 박사의 가장 아끼는 회중시계가 사라졌다. 박사는 연구실 책상 위에 놓아 두었다고 기억하지만 하녀장, 하녀들, 정원사, 아내, 딸까지 모두 엇갈린 목격담을 내놓는다. 방울 조사관이 되어 단서들을 수색하고 진짜 진상을 파헤쳐 보십시오.",
    defaultLocation: "연구실",
    explanation: "이 사건은 처음에는 도난 사건처럼 보인다.\n\n하녀장 이정화는 은식기를 옮겼고, 민소희는 반짝이는 줄을 들고 있었으며, 정원사 장기철은 금속 조각을 모으고 있었다. 아내 윤서령은 박사의 시계를 걱정하는 듯한 말을 했고, 어린 딸 라온은 시계를 장난감처럼 좋아했다.\n\n하지만 단서를 차분히 연결하면 진실은 전혀 다르게 보인다.\n\n박사의 논문 초안에는 수프 얼룩이 있었고, 부엌의 숟가락통은 비어 있었다. 배나영은 박사가 둥글고 반짝이는 물건을 들고 수프 냄비 앞에 서 있었다고 증언했다. 또한 수프 냄비 속에서는 금속 소리가 났고, 체망에는 멈춘 시계의 일부가 걸려 있었다.\n\n결국 회중시계는 누군가가 훔친 것이 아니라 논문 생각에 빠진 한도현 박사가 숟가락 대신 회중시계를 들고 수프를 맛보려다 냄비 안에 빠뜨린 것이었다.\n\n한라온의 “째깍이가 따뜻한 방에 갔다”는 말은 아이 방이 아니라 뜨거운 수프 냄비를 가리키는 중요한 힌트였다.",
    locations: [
      { id: "study", name: "연구실", description: "천재 과학자의 연구실. 책상과 연구 논문 초안 등이 흩어져 있는 장소" },
      { id: "kitchen", name: "부엌", description: "맛있는 호박 크림수프가 끓고 있는 부엌 조리대 구역" },
      { id: "dining", name: "식당", description: "손님맞이 준비를 마친 긴 원목 식탁과 은식기장이 놓인 식당" },
      { id: "garden", name: "정원", description: "벤치와 장미 덤불이 우거진 고풍스러운 저택 야외 정원" },
      { id: "room", name: "아이 방", description: "박사의 어린 딸 라온이의 방. 인형 집과 장난감이 가득하다" },
      { id: "hq", name: "조사본부", description: "단서를 대조하고 용의자를 압박하며 보고서를 완성하는 장소" }
    ],
    clues: [
      {
        id: "core_pocketwatch_1",
        name: "빈 회중시계 받침대",
        type: "core",
        location: "연구실",
        objectName: "회중시계 받침대",
        content: "박사의 책상 위 회중시계 받침대가 비어 있다 받침대 주변에는 수프 냄새가 아주 희미하게 남아 있다"
      },
      {
        id: "core_pocketwatch_2",
        name: "논문 초안의 얼룩",
        type: "core",
        location: "연구실",
        objectName: "논문 초안",
        content: "논문 초안 한쪽 모서리에 노란색 수프 얼룩이 묻어 있다 박사는 오전에 연구실에서 논문을 읽으며 부엌으로 내려갔다고 한다"
      },
      {
        id: "core_pocketwatch_3",
        name: "비어 있는 숟가락통",
        type: "core",
        location: "부엌",
        objectName: "숟가락통",
        content: "수프를 맛볼 때 쓰는 작은 숟가락통이 비어 있다 하녀장 이정화는 손님맞이용 은숟가락을 모두 식당으로 옮겨 두었다고 말한다"
      },
      {
        id: "core_pocketwatch_4",
        name: "수프 냄비 속 금속 소리",
        type: "core",
        location: "부엌",
        objectName: "큰 수프 냄비",
        content: "냄비를 젓자 바닥에서 작게 딸깍 하는 금속 소리가 난다 수프가 진하고 걸쭉해 안쪽이 잘 보이지 않는다"
      },
      {
        id: "core_pocketwatch_5",
        name: "배나영의 증언",
        type: "core",
        location: "부엌",
        objectName: "조리대",
        content: "배나영은 박사가 부엌에 와서 수프를 맛보려 했다고 말한다 그녀는 박사님이 숟가락이 아니라 둥글고 반짝이는 걸 들고 계셨어요 라고 증언한다"
      },
      {
        id: "core_pocketwatch_6",
        name: "한라온의 말",
        type: "core",
        location: "아이 방",
        objectName: "인형 집",
        content: "라온은 째깍이가 따뜻한 방에 갔어 라고 말한다 처음에는 인형 집이나 난방된 방을 말하는 것처럼 보인다"
      },
      {
        id: "core_pocketwatch_7",
        name: "멈춘 시간",
        type: "core",
        location: "부엌",
        objectName: "체망",
        content: "체망에 걸린 작은 금속 장식에서 10시 17분을 가리키는 시계 바늘이 확인된다 박사가 수프를 맛본 시각도 오전 10시 17분경이었다"
      },
      {
        id: "sup_pocketwatch_1",
        name: "식당으로 옮겨진 은숟가락",
        type: "supporting",
        location: "식당",
        objectName: "은식기장",
        content: "하녀장 이정화는 손님맞이 준비를 위해 은숟가락을 모두 식당으로 옮겼다"
      },
      {
        id: "sup_pocketwatch_2",
        name: "민소희의 은쟁반 끈",
        type: "supporting",
        location: "식당",
        objectName: "은쟁반",
        content: "민소희가 들고 있던 반짝이는 줄은 회중시계줄이 아니라 은쟁반 장식 끈이었다"
      },
      {
        id: "sup_pocketwatch_3",
        name: "정원 금속 조각",
        type: "supporting",
        location: "정원",
        objectName: "정원 벤치",
        content: "정원 벤치 아래에서 반짝이는 금속 조각이 발견된다 하지만 자세히 보면 온실 장식 일부다"
      },
      {
        id: "sup_pocketwatch_4",
        name: "아내의 편지",
        type: "supporting",
        location: "연구실",
        objectName: "바닥의 종이 뭉치",
        content: "윤서령은 박사에게 시계보다 식사를 먼저 챙겨요 라고 적은 짧은 편지를 남겼다"
      },
      {
        id: "sup_pocketwatch_5",
        name: "수프의 이동 기록",
        type: "supporting",
        location: "부엌",
        objectName: "조리대",
        content: "호박 크림수프는 오전 10시 20분쯤 큰 냄비째 식힘대 위로 옮겨졌다 그 뒤 아무도 냄비 속을 깊게 확인하지 않았다"
      },
      {
        id: "fake_pocketwatch_1",
        name: "사라진 은숟가락",
        type: "fake",
        location: "식당",
        objectName: "은식기장",
        content: "은숟가락 하나가 목록에서 빠져 있다 하녀장 이정화가 매우 당황한다"
      },
      {
        id: "fake_pocketwatch_2",
        name: "민소희의 숨긴 손수건",
        type: "fake",
        location: "식당",
        objectName: "냅킨 더미",
        content: "민소희가 얼룩진 손수건을 숨기고 있었다 손수건에는 노란색 얼룩이 있다"
      },
      {
        id: "fake_pocketwatch_3",
        name: "정원사의 수집 상자",
        type: "fake",
        location: "정원",
        objectName: "낡은 물뿌리개",
        content: "장기철의 작은 상자 안에는 오래된 나사, 고리, 금속 장식이 들어 있다"
      },
      {
        id: "fake_pocketwatch_4",
        name: "아내의 잠긴 서랍",
        type: "fake",
        location: "연구실",
        objectName: "책상",
        content: "윤서령이 사용하는 작은 서랍이 잠겨 있다 안에는 박사의 시계와 비슷한 오래된 사진이 들어 있다"
      },
      {
        id: "fake_pocketwatch_5",
        name: "라온의 장난감 시계",
        type: "fake",
        location: "아이 방",
        objectName: "장난감 상자",
        content: "한라온의 장난감 상자에서 작은 금색 장난감 시계가 나온다"
      },
      {
        id: "fake_pocketwatch_6",
        name: "향신료 병의 금색 뚜껑",
        type: "fake",
        location: "부엌",
        objectName: "향신료 병",
        content: "수프 냄비 근처에 금색 뚜껑이 떨어져 있다 멀리서 보면 회중시계 뚜껑처럼 보인다"
      },
      {
        id: "fake_pocketwatch_7",
        name: "창문 아래 발자국",
        type: "fake",
        location: "정원",
        objectName: "연구실 창문 아래",
        content: "연구실 창문 아래에 흙 묻은 발자국이 있다"
      }
    ],
    hotspots: {
      "연구실": [
        { id: "pocketwatch_desk", name: "책상", x: 20, y: 60, clueIds: ["fake_pocketwatch_4"], extraDescription: "잠겨 있는 작은 가죽 서랍" },
        { id: "pocketwatch_draft", name: "논문 초안", x: 45, y: 55, clueIds: ["core_pocketwatch_2"], extraDescription: "박사의 새로운 물리학 연구 초고" },
        { id: "pocketwatch_stand", name: "회중시계 받침대", x: 70, y: 50, clueIds: ["core_pocketwatch_1"], extraDescription: "시계가 늘 거치되어 있던 벨벳 받침틀" },
        { id: "pocketwatch_teacup", name: "찻잔", x: 80, y: 65, clueIds: [], extraDescription: "아침에 우려낸 은은한 국화찻잔" },
        { id: "pocketwatch_papers", name: "바닥의 종이 뭉치", x: 30, y: 80, clueIds: ["sup_pocketwatch_4"], extraDescription: "구겨져 던져진 쪽지와 필사 조각들" },
        { id: "pocketwatch_study_door", name: "연구실 문", x: 90, y: 40, clueIds: [], extraDescription: "복도를 향해 단단하게 닫혀 있는 오크 문" }
      ],
      "부엌": [
        { id: "pocketwatch_soup", name: "큰 수프 냄비", x: 50, y: 55, clueIds: ["core_pocketwatch_4"], extraDescription: "구수하고 따스한 김이 솟아오르는 호박 크림수프 가마솥" },
        { id: "pocketwatch_spoons", name: "숟가락통", x: 25, y: 40, clueIds: ["core_pocketwatch_3"], extraDescription: "식기 세척 후 비어 있는 벽걸이형 숟가락 보관함" },
        { id: "pocketwatch_counter", name: "조리대", x: 75, y: 45, clueIds: ["core_pocketwatch_5", "sup_pocketwatch_5"], extraDescription: "식재료 다듬기와 그릇 세팅용 화강암 조리판" },
        { id: "pocketwatch_sieve", name: "체망", x: 40, y: 70, clueIds: ["core_pocketwatch_7"], extraDescription: "부엌 식기 세척 싱크대에 놓인 건지개용 메쉬 체" },
        { id: "pocketwatch_spices", name: "향신료 병", x: 85, y: 35, clueIds: ["fake_pocketwatch_6"], extraDescription: "요리의 풍미를 올리기 위해 줄지어 선 소금 및 후추 병들" },
        { id: "pocketwatch_floor_stain", name: "바닥의 노란 얼룩", x: 60, y: 80, clueIds: [], extraDescription: "식품 재료를 옮기다 흘린 듯한 미세한 국물 자국" }
      ],
      "식당": [
        { id: "pocketwatch_silver_cabinet", name: "은식기장", x: 20, y: 45, clueIds: ["sup_pocketwatch_1", "fake_pocketwatch_1"], extraDescription: "반짝이는 포크와 나이프, 고급 은식기 세트장" },
        { id: "pocketwatch_table", name: "긴 식탁", x: 50, y: 60, clueIds: [], extraDescription: "주말 과학 포럼 참관인들을 맞이하기 위한 세팅 식탁" },
        { id: "pocketwatch_tray", name: "은쟁반", x: 75, y: 55, clueIds: ["sup_pocketwatch_2"], extraDescription: "가볍고 견고한 수프 배달용 테이블 실버 쟁반" },
        { id: "pocketwatch_napkins", name: "냅킨 더미", x: 35, y: 50, clueIds: ["fake_pocketwatch_2"], extraDescription: "정성스레 수놓아 주름을 잡은 리넨 냅킨 더미" },
        { id: "pocketwatch_chair", name: "의자 아래", x: 60, y: 75, clueIds: [], extraDescription: "벨벳 쿠션이 둘러진 고풍스러운 식사 의자 밑" },
        { id: "pocketwatch_dining_door", name: "식당 문", x: 90, y: 40, clueIds: [], extraDescription: "정원 테라스와 이어지는 밝고 큰 슬라이딩 유리 도어" }
      ],
      "정원": [
        { id: "pocketwatch_bench", name: "정원 벤치", x: 40, y: 65, clueIds: ["sup_pocketwatch_3"], extraDescription: "덩굴 식물로 그늘이 드리워진 아늑한 원목 벤치" },
        { id: "pocketwatch_greenhouse", name: "온실 입구", x: 75, y: 40, clueIds: [], extraDescription: "이국적인 열대 허브들이 무성한 유리 보온실 문" },
        { id: "pocketwatch_path", name: "흙길", x: 55, y: 80, clueIds: [], extraDescription: "낙엽과 돌멩이들이 깔려 있는 고즈넉한 자갈 보도" },
        { id: "pocketwatch_roses", name: "장미 덤불", x: 20, y: 50, clueIds: [], extraDescription: "화사하고 매혹적인 붉은빛 영국식 장미 화단" },
        { id: "pocketwatch_window", name: "연구실 창문 아래", x: 85, y: 55, clueIds: ["fake_pocketwatch_7"], extraDescription: "저택 외벽 연구실 창가 밑 촉촉한 흙바닥면" },
        { id: "pocketwatch_watering_can", name: "낡은 물뿌리개", x: 10, y: 70, clueIds: ["fake_pocketwatch_3"], extraDescription: "주석 재질로 된 낡고 바랜 정원 원예용 살수통" }
      ],
      "아이 방": [
        { id: "pocketwatch_dollhouse", name: "인형 집", x: 25, y: 60, clueIds: ["core_pocketwatch_6"], extraDescription: "이층 구조로 정교하게 장식된 분홍색 목조 인형 하우스" },
        { id: "pocketwatch_toy_box", name: "장난감 상자", x: 55, y: 65, clueIds: ["fake_pocketwatch_5"], extraDescription: "라온이가 좋아하는 인형과 보드게임들이 수납된 바구니" },
        { id: "pocketwatch_book", name: "그림책", x: 75, y: 55, clueIds: [], extraDescription: "기사와 시계 요정이 펼치는 아름다운 그림책" },
        { id: "pocketwatch_blanket", name: "작은 담요", x: 15, y: 75, clueIds: [], extraDescription: "포근하고 아기자기한 분홍색 아동 낮잠 담요" },
        { id: "pocketwatch_shelf", name: "창가 선반", x: 40, y: 40, clueIds: [], extraDescription: "햇살이 따스하게 부서지는 원목 화분 선반 라인" },
        { id: "pocketwatch_drawings", name: "낙서 종이", x: 85, y: 70, clueIds: [], extraDescription: "크레파스로 즐겁게 스케치해 놓은 태양과 아빠 그림 조각" }
      ],
      "조사본부": [
        { id: "hq_suspects", name: "용의자 보드", x: 15, y: 40, clueIds: [], extraDescription: "저택 사람들의 직책 및 상세 알리바이 대조 칠판" },
        { id: "hq_clues", name: "단서 보드", x: 38, y: 35, clueIds: [], extraDescription: "현장 탐색을 통해 수집한 실시간 기밀 서류 상자" },
        { id: "hq_timeline", name: "시간표 보드", x: 62, y: 35, clueIds: [], extraDescription: "시간 일련 카드를 정합하는 화이트보드" },
        { id: "hq_desk", name: "증거 조합 책상", x: 45, y: 80, clueIds: [], extraDescription: "두 개의 이질적 서류를 합쳐 모순을 개명하는 패널" },
        { id: "hq_box", name: "최종 보고서 제출함", x: 85, y: 65, clueIds: [], extraDescription: "완성된 수사 결론을 담아 본부로 송부하는 투입 보관통" }
      ]
    },
    timelineItems: [
      "박사가 연구실에서 논문을 읽음",
      "하녀장 이정화가 은숟가락을 식당으로 옮김",
      "박사가 회중시계를 들고 부엌으로 내려감",
      "박사가 수프 맛을 봄",
      "회중시계가 냄비 안으로 빠짐",
      "수프 냄비가 식힘대로 옮겨짐",
      "박사가 연구실로 돌아와 시계가 사라졌다고 생각함",
      "저택 사람들이 서로를 의심하기 시작함"
    ],
    suspects: [
      { id: "char_pocketwatch_1", name: "한도현", age: "42세", role: "과학자", tags: ["저택 주인"], desc: "새 논문 발표를 앞두고 며칠째 잠을 제대로 자지 못했다. 연구 생각에 빠지면 눈앞의 물건도 잘못 집을 정도로 산만하다. 실제로는 본인 실수로 사건을 만든 장본인.", emoji: "👨‍🔬" },
      { id: "char_pocketwatch_2", name: "윤서령", age: "39세", role: "과학자의 아내", tags: ["아내"], desc: "박사가 너무 연구에만 몰두하는 것을 걱정한다. 최근 박사에게 '그 시계 좀 그만 들여다보라'고 잔소리해 초반에 의심을 사지만 남편을 깊이 염려할 뿐이다.", emoji: "👩‍💼" },
      { id: "char_pocketwatch_3", name: "한라온", age: "6세", role: "과학자의 딸", tags: ["어린 딸"], desc: "박사의 귀여운 딸. 시계 소리를 좋아해 '째깍이'라 부른다. '째깍이가 따뜻한 방에 갔다'고 말하는데, 이 말은 수프 가마솥을 지칭하는 숨겨진 특급 실마리다.", emoji: "👧" },
      { id: "char_pocketwatch_4", name: "이정화", age: "54세", role: "하녀장", tags: ["하녀장"], desc: "저택 살림을 총괄. 손님맞이를 위해 은식기를 준비하고 식사 준비를 관리했다. 은숟가락들을 식당으로 옮기며 회중시계와 비슷한 장식을 봐 의심을 산다.", emoji: "👩‍🍳" },
      { id: "char_pocketwatch_5", name: "민소희", age: "24세", role: "하녀 1", tags: ["하녀"], desc: "식당과 응접실 담당. 박사 책상 근처를 청소했고 시계줄 같은 걸 들고 있는 게 목격되어 추궁받으나, 실제로는 은쟁반의 장식 실 끈이었다.", emoji: "👩" },
      { id: "char_pocketwatch_6", name: "배나영", age: "20세", role: "하녀 2", tags: ["보조 하녀"], desc: "새로 들어온 부엌 보조 하녀. 박사가 부엌에 와서 수프를 맛보려 했고, 숟가락 대신 동그랗고 빛나는 물건을 쥐고 있었다고 증언하는 핵심 증인.", emoji: "👱‍♀️" },
      { id: "char_pocketwatch_7", name: "장기철", age: "61세", role: "정원사", tags: ["정원사"], desc: "저택 정원사. 오래된 기계나 부품 수집 취미가 있어 장미 정원 근처에서 주운 금속 때문에 절도 오해를 받지만 정원 온실의 부속 금판일 뿐이다.", emoji: "👨‍🌾" }
    ],
    correctCombinations: [
      {
        pair: ["빈 회중시계 받침대", "논문 초안의 얼룩"],
        result: "회중시계는 연구실에서 사라졌지만 박사의 행동은 부엌과 연결되어 있다"
      },
      {
        pair: ["비어 있는 숟가락통", "배나영의 증언"],
        result: "박사는 수프를 맛보려 했지만 숟가락이 없어 손에 들고 있던 둥근 금속 물건을 착각했을 가능성이 있다"
      },
      {
        pair: ["수프 냄비 속 금속 소리", "멈춘 시간"],
        result: "회중시계는 냄비 안에 빠졌고 빠진 시각은 박사가 수프를 맛본 시각과 일치한다"
      },
      {
        pair: ["한라온의 말", "큰 수프 냄비"],
        result: "라온이 말한 따뜻한 방은 뜨거운 수프 냄비를 뜻하는 아이의 표현일 수 있다"
      },
      {
        pair: ["민소희의 은쟁반 끈", "정원 금속 조각"],
        result: "반짝이는 금속 단서들은 여러 사람을 의심하게 만들지만 회중시계와 직접 관련 없는 가짜 단서다"
      },
      {
        pair: ["아내의 편지", "아내의 잠긴 서랍"],
        result: "윤서령은 시계를 숨기려 한 것이 아니라 박사의 건강과 연구 몰입을 걱정하고 있었다"
      }
    ]
  },
  {
    id: "episode3_bluejewel",
    title: "가면무도회의 사라진 푸른 보석",
    subTitle: "가면 아래 숨겨진 진실과 모조품의 마술",
    difficulty: "고등학생",
    duration: "15~20분",
    genre: "가면무도회 저택 추리 / 진짜 도둑 사건 / 비밀연애 가짜 의심 / 알리바이 붕괴형 추리게임",
    description: "가면무도회가 열린 밤, 전시실의 푸른 보석이 사라졌다 모두가 수상한 비밀을 숨기고 있지만 진짜 도둑은 단 하나의 거짓 단서를 남겼다",
    defaultLocation: "가면무도회장",
    explanation: "이 사건은 가면무도회 중 정전 3분을 틈타 일어난 사건처럼 보였으나, 실제로는 정전 전 8시 42분에 진짜 보석이 모조품과 바뀌어 있었던 교묘한 절도 사건이었습니다. 범인은 보석 감정사 강하윤으로, 감정 절차를 핑계로 보석을 사전 바꿔치기한 후 우연히 전력 과부하로 발생한 정전을 이용하여 사건 당일 밤 혼란을 극대화했습니다. 서이준과 차유민은 비밀 연애를 숨기려고 테라스 행적에 대해 거짓 알리바이를 대다가 유력 용의자로 오해받았으나 실제 도둑은 아니었습니다.",
    locations: [
      { id: "ballroom", name: "가면무도회장", description: "화려한 가면무도회가 열린 메인 홀" },
      { id: "exhibit", name: "전시실", description: "푸른 보석 '푸른 혜성'이 있던 중앙 유리 전시실" },
      { id: "terrace", name: "테라스", description: "전시실 외부의 한적하고 어두운 야외 테라스" },
      { id: "security", name: "보안실", description: "저택 전체의 보안 카메라와 전력 제어 장치가 있는 곳" },
      { id: "kitchen_hall", name: "주방 복도", description: "주방과 무도회장을 이어주는 직원 전용 복도" },
      { id: "hq", name: "조사본부", description: "단서를 수사하고 최종 사법 기안을 작성하는 조사본부" }
    ],
    clues: [
      {
        id: "ep3_core_1",
        name: "감정사의 흰 장갑",
        type: "core",
        location: "전시실",
        objectName: "유리 케이스",
        content: "강하윤 감정사가 사용한 흰 장갑 안쪽에 푸른 가루가 묻어 있다 그는 “보석을 감정하면 자연스럽게 묻을 수 있다”고 말한다"
      },
      {
        id: "ep3_core_2",
        name: "보석 받침대의 눌린 자국",
        type: "core",
        location: "전시실",
        objectName: "보석 받침대",
        content: "보석 받침대에는 원래 보석보다 조금 가벼운 물건이 올려졌던 흔적이 있다"
      },
      {
        id: "ep3_core_3",
        name: "기자의 정전 전 사진",
        type: "core",
        location: "가면무도회장",
        objectName: "가면 테이블",
        content: "한세라 기자가 정전 직전 찍은 사진 속 보석은 전시 초반 사진과 미세하게 색이 다르다"
      },
      {
        id: "ep3_core_4",
        name: "문태오의 복도 목격담",
        type: "core",
        location: "주방 복도",
        objectName: "디저트 접시",
        content: "문태오는 정전 직전 전시실 근처 복도에서 감정사 강하윤과 부딪혔다고 말한다 강하윤은 그때 감정 도구 가방을 들고 있었다"
      },
      {
        id: "ep3_core_5",
        name: "감정 도구 가방의 빈 홈",
        type: "core",
        location: "조사본부",
        objectName: "증거 보관함",
        content: "강하윤의 감정 도구 가방에는 둥근 보석을 넣을 수 있는 작은 홈이 비어 있다 그 홈에는 푸른 가루가 조금 남아 있다"
      },
      {
        id: "ep3_core_6",
        name: "출입 기록의 8시 42분",
        type: "core",
        location: "보안실",
        objectName: "출입 기록 장치",
        content: "강하윤은 정전이 일어나기 전인 8시 42분에 전시실에 단독으로 들어간 기록이 있다 그는 “마지막 감정 확인 때문이었다”고 말한다"
      },
      {
        id: "ep3_core_7",
        name: "모조 보석의 유리 흠집",
        type: "core",
        location: "전시실",
        objectName: "바닥의 작은 흠집",
        content: "전시실 바닥에는 작은 유리 조각과 긁힌 흔적이 있다 모조 보석 일부가 정전 직후 떨어져 깨졌을 가능성이 있다"
      },
      {
        id: "ep3_core_8",
        name: "강하윤의 말실수",
        type: "core",
        location: "조사본부",
        objectName: "용의자 보드",
        content: "강하윤은 조사 중 “진짜 푸른 혜성은 그렇게 쉽게 깨질 리 없습니다”라고 말한다 하지만 그 시점에는 현장에 떨어진 조각이 진짜인지 모조품인지 아직 공개되지 않았다"
      },
      {
        id: "ep3_sup_1",
        name: "서이준의 테라스 장갑",
        type: "supporting",
        location: "테라스",
        objectName: "떨어진 장갑",
        content: "테라스에서 서이준의 장갑이 발견된다 장갑에는 흙과 장미 꽃가루가 묻어 있다"
      },
      {
        id: "ep3_sup_2",
        name: "차유민의 끊긴 연주",
        type: "supporting",
        location: "가면무도회장",
        objectName: "피아노",
        content: "정전 직전 피아노 연주가 2분 정도 멈췄다 차유민은 처음에 계속 연주했다고 거짓말했다"
      },
      {
        id: "ep3_sup_3",
        name: "테라스의 두 사람 발자국",
        type: "supporting",
        location: "테라스",
        objectName: "발자국",
        content: "테라스 바닥에는 두 사람의 발자국이 남아 있다 한쪽은 남성 구두, 다른 한쪽은 여성 구두 자국이다"
      },
      {
        id: "ep3_sup_4",
        name: "오민석의 빈 자리",
        type: "supporting",
        location: "보안실",
        objectName: "보안요원 의자",
        content: "오민석은 정전 직전 전시실 앞을 비웠다 그는 보안실에서 갑작스러운 경고음을 확인했다고 말한다"
      },
      {
        id: "ep3_sup_5",
        name: "전기 패널 과부하 기록",
        type: "supporting",
        location: "보안실",
        objectName: "정전 기록표",
        content: "정전은 전기 패널 과부하 때문에 발생했다 누군가 의도적으로 전원을 내린 기록은 없다"
      },
      {
        id: "ep3_sup_6",
        name: "백도윤의 보험 서류",
        type: "supporting",
        location: "전시실",
        objectName: "전시 설명판",
        content: "백도윤은 보석에 높은 보험금을 걸어두었다 하지만 보험 계약은 행사 몇 달 전부터 준비된 것이었다"
      },
      {
        id: "ep3_fake_1",
        name: "서이준 손목의 푸른 반짝임",
        type: "fake",
        location: "가면무도회장",
        objectName: "바닥의 반짝이는 가루",
        content: "서이준의 손목에 푸른 보석 가루처럼 보이는 것이 묻어 있었다"
      },
      {
        id: "ep3_fake_2",
        name: "차유민 드레스의 푸른 실밥",
        type: "fake",
        location: "전시실",
        objectName: "커튼",
        content: "차유민의 드레스 끝에 전시실 커튼과 비슷한 푸른 실밥이 붙어 있었다"
      },
      {
        id: "ep3_fake_3",
        name: "오민석의 빚 독촉 문자",
        type: "fake",
        location: "보안실",
        objectName: "무전기",
        content: "오민석의 휴대전화에는 빚 독촉 문자가 와 있었다"
      },
      {
        id: "ep3_fake_4",
        name: "백도윤의 보험금 메모",
        type: "fake",
        location: "전시실",
        objectName: "전시 설명판",
        content: "백도윤의 메모에는 “보험금 재확인”이라고 적혀 있다"
      },
      {
        id: "ep3_fake_5",
        name: "문태오의 유리 조각",
        type: "fake",
        location: "주방 복도",
        objectName: "앞치마",
        content: "문태오의 앞치마 주머니에서 작은 유리 조각이 나왔다"
      },
      {
        id: "ep3_fake_6",
        name: "윤마리의 동선표 수정",
        type: "fake",
        location: "가면무도회장",
        objectName: "무도회장 출입문",
        content: "윤마리가 행사 직전 손님 동선표를 수정했다"
      },
      {
        id: "ep3_fake_7",
        name: "류건우의 숨긴 정전 기록",
        type: "fake",
        location: "보안실",
        objectName: "저장 장치",
        content: "류건우는 처음에 정전 기록표를 바로 보여주지 않았다"
      },
      {
        id: "ep3_fake_8",
        name: "테라스의 찢어진 가면 끈",
        type: "fake",
        location: "테라스",
        objectName: "장미 화분",
        content: "테라스 화분 옆에서 찢어진 가면 끈이 발견된다"
      }
    ],
    hotspots: {
      "가면무도회장": [
        { id: "ep3_pot_piano", name: "피아노", x: 25, y: 65, clueIds: ["ep3_sup_2"], extraDescription: "차유민이 다루던 웅장한 그랜드 피아노" },
        { id: "ep3_pot_mask_table", name: "가면 테이블", x: 50, y: 50, clueIds: ["ep3_core_3"], extraDescription: "다양한 모양의 가면이 장식된 원형 수납대" },
        { id: "ep3_pot_switch", name: "샹들리에 스위치", x: 80, y: 40, clueIds: [], extraDescription: "무도회장 조명 제어기" },
        { id: "ep3_pot_dessert_table", name: "디저트 테이블", x: 15, y: 45, clueIds: [], extraDescription: "맛있는 핑거푸드들이 세팅된 접시 수납 공간" },
        { id: "ep3_pot_ballroom_door", name: "무도회장 출입문", x: 90, y: 60, clueIds: ["ep3_fake_6"], extraDescription: "전시실 방향으로 이어지는 화려한 목조 양개형 대문" },
        { id: "ep3_pot_powder", name: "바닥의 반짝이는 가루", x: 65, y: 80, clueIds: ["ep3_fake_1"], extraDescription: "바닥 카펫 구석에 희미하게 남아 있는 미지의 발광 입자" }
      ],
      "전시실": [
        { id: "ep3_pot_case", name: "유리 케이스", x: 50, y: 55, clueIds: ["ep3_core_1"], extraDescription: "보석이 진열되어 있던 견고한 강화유리 박스" },
        { id: "ep3_pot_board", name: "전시 설명판", x: 25, y: 40, clueIds: ["ep3_sup_6", "ep3_fake_4"], extraDescription: "보석의 명칭과 역사, 보험 가액 설명 액자" },
        { id: "ep3_pot_curtain", name: "커튼", x: 85, y: 45, clueIds: ["ep3_fake_2"], extraDescription: "전시실 측면 창을 가리고 있는 고급 실크 재질 장막" },
        { id: "ep3_pot_scratches", name: "바닥의 작은 흠집", x: 60, y: 75, clueIds: ["ep3_core_7"], extraDescription: "유리 케이스 아래 카펫 옆면의 날카로운 긁힘" },
        { id: "ep3_pot_stand", name: "보석 받침대", x: 50, y: 65, clueIds: ["ep3_core_2"], extraDescription: "보석을 올려놓는 벨벳 재질의 쿠션 프레임" },
        { id: "ep3_pot_exhibit_door", name: "전시실 문", x: 10, y: 60, clueIds: [], extraDescription: "단단한 이중 보안 디지털 도어락이 부착된 문" }
      ],
      "테라스": [
        { id: "ep3_pot_railing", name: "난간", x: 50, y: 80, clueIds: [], extraDescription: "저택 정원이 정면으로 내려다보이는 대리석 가드" },
        { id: "ep3_pot_table", name: "작은 테이블", x: 25, y: 60, clueIds: [], extraDescription: "손님들이 와인을 놓고 가기 좋은 테라스 미니 테이블" },
        { id: "ep3_pot_glove", name: "떨어진 장갑", x: 70, y: 70, clueIds: ["ep3_sup_1"], extraDescription: "난간 옆 어두운 구석에 흘려진 구겨진 가죽 장갑" },
        { id: "ep3_pot_pot", name: "장미 화분", x: 15, y: 50, clueIds: ["ep3_fake_8"], extraDescription: "테라스 구석의 크고 만개한 영국 장미 장식분" },
        { id: "ep3_pot_terrace_door", name: "테라스 문", x: 85, y: 45, clueIds: [], extraDescription: "전시실 및 연회장으로 연결되는 유리 슬라이딩 도어" },
        { id: "ep3_pot_footprints", name: "발자국", x: 45, y: 70, clueIds: ["ep3_sup_3"], extraDescription: "난간 안쪽 살짝 젖은 대리석 바닥면에 찍힌 두 종류의 압흔" }
      ],
      "보안실": [
        { id: "ep3_pot_monitor", name: "CCTV 모니터", x: 30, y: 40, clueIds: [], extraDescription: "저택 곳곳을 모니터링하는 소형 디스플레이 프레임" },
        { id: "ep3_pot_access_log", name: "출입 기록 장치", x: 75, y: 45, clueIds: ["ep3_core_6"], extraDescription: "전시실을 드나든 인원들의 무전 ID 태그 로그 수집 리더기" },
        { id: "ep3_pot_blackout_log", name: "정전 기록표", x: 55, y: 55, clueIds: ["ep3_sup_5"], extraDescription: "사건 당시의 전압 서지 및 시스템 정전 이벤트 로그 대장" },
        { id: "ep3_pot_chair", name: "보안요원 의자", x: 40, y: 70, clueIds: ["ep3_sup_4"], extraDescription: "전시실 요원이 잠깐 부재할 때 비어 있던 가죽 회전의자" },
        { id: "ep3_pot_storage", name: "저장 장치", x: 15, y: 55, clueIds: ["ep3_fake_7"], extraDescription: "보안 비디오 스트림이 하드디스크 형태로 내장된 중앙 랙타워" },
        { id: "ep3_pot_walkie", name: "무전기", x: 85, y: 75, clueIds: ["ep3_fake_3"], extraDescription: "의자 옆 탁자에 놓여진 충전기 거치형 보안 무전기 단말" }
      ],
      "주방 복도": [
        { id: "ep3_pot_dish", name: "디저트 접시", x: 45, y: 55, clueIds: ["ep3_core_4"], extraDescription: "메뉴 세팅 도중 잠시 복도 테이블에 올려둔 스낵 카운터" },
        { id: "ep3_pot_champagne", name: "깨진 샴페인 잔", x: 25, y: 70, clueIds: [], extraDescription: "카펫 바닥에 굴러간 샴페인 글라스의 크리스탈 잔해" },
        { id: "ep3_pot_apron", name: "앞치마", x: 75, y: 40, clueIds: ["ep3_fake_5"], extraDescription: "행사 하이 가이드 전용 보조용 벽걸이 앞치마" },
        { id: "ep3_pot_carpet", name: "복도 카펫", x: 55, y: 80, clueIds: [], extraDescription: "충격 완화용 폭신한 레드 벨벳 런너 매트" },
        { id: "ep3_pot_kitchen_door", name: "직원용 문", x: 10, y: 50, clueIds: [], extraDescription: "주방 전용 세미 키친 슬라이딩 도어" },
        { id: "ep3_pot_cart", name: "손수레", x: 85, y: 65, clueIds: [], extraDescription: "접시 및 잔을 일괄 서빙하기 위한 이동식 서빙 카트" }
      ],
      "조사본부": [
        { id: "ep3_pot_hq_clues", name: "증거 보관함", x: 15, y: 45, clueIds: ["ep3_core_5"], extraDescription: "압수 수색을 통해 확보한 감정 도구 및 기재 대장함" },
        { id: "ep3_pot_hq_suspects", name: "용의자 보드", x: 40, y: 40, clueIds: ["ep3_core_8"], extraDescription: "용의자 진술의 허점과 알리바이를 분석한 기획 보드" },
        { id: "ep3_pot_hq_timeline", name: "시간표 보드", x: 65, y: 40, clueIds: [], extraDescription: "정전 전후 동선 분석을 위한 일지 시간 정합표" },
        { id: "ep3_pot_hq_desk", name: "증거 조합 책상", x: 50, y: 75, clueIds: [], extraDescription: "모순점을 발견한 복수의 기밀 자료를 매칭시키는 조사대" },
        { id: "ep3_pot_hq_box", name: "최종 보고서 제출함", x: 85, y: 60, clueIds: [], extraDescription: "수사 보고서를 본부로 안전하게 제출하는 사법 문서 투함" }
      ]
    },
    timelineItems: [
      "강하윤이 전시실에서 마지막 감정을 한다",
      "진짜 보석과 모조 보석이 바뀐다",
      "서이준과 차유민이 테라스로 향한다",
      "차유민의 피아노 연주가 잠시 멈춘다",
      "전기 패널 과부하로 정전이 발생한다",
      "정전 중 모조 보석이 케이스에서 사라진 것처럼 보인다",
      "조명이 다시 켜진다",
      "강하윤이 “보석이 사라졌다”고 외친다",
      "한세라가 현장 사진을 촬영한다",
      "조사가 시작된다"
    ],
    suspects: [
      { id: "ep3_char_1", name: "백도윤", age: "52세", role: "저택 주인, 수집가", tags: ["저택 주인"], desc: "가면무도회를 열고 희귀 보석 '푸른 혜성'을 자랑한 주인공. 보석에 매우 높은 보험금을 책정해 두어 자작극을 벌인 것 아니냐는 의심을 받는다.", emoji: "👨‍💼" },
      { id: "ep3_char_2", name: "강하윤", age: "34세", role: "보석 감정사", tags: ["보석 감정사", "진짜 범인"], desc: "보석을 가까이서 다룰 수 있는 유일한 전문가로, 정전이 발생하기 전 8시 42분에 진짜 보석을 모조 보석으로 교묘하게 바꿔치기한 진범이다.", emoji: "🧐" },
      { id: "ep3_char_3", name: "서이준", age: "38세", role: "초대 손님, 기업가", tags: ["초대 손님", "비밀 연애"], desc: "차유민과 은밀히 비밀 연애를 하고 있으며, 정전 당시 테라스에서 그녀와 만나고 있었다. 이 관계를 감추기 위해 거짓 알리바이를 말하면서 강력한 용의자로 의심받았다.", emoji: "🕴️" },
      { id: "ep3_char_4", name: "차유민", age: "32세", role: "초대 손님, 피아니스트", tags: ["연주자", "비밀 연애"], desc: "무도회 피아니스트로 초대받은 유명 예술가. 연주를 잠시 멈추고 테라스에서 서이준과 비밀 만남을 가졌으나, 이를 숨기려 거짓말을 하다가 알리바이가 꼬여 버렸다.", emoji: "👩‍🎤" },
      { id: "ep3_char_5", name: "오민석", age: "45세", role: "보안요원", tags: ["보안 담당"], desc: "사건 발생 시간대에 잠시 보안 경고음을 체크한다며 전시실 앞을 비우는 경비 구멍을 냈다. 최근 채무에 시달려 빚 독촉 문자를 받는 등 강한 의심을 샀다.", emoji: "👮" },
      { id: "ep3_char_6", name: "윤마리", age: "27세", role: "저택 하우스 매니저", tags: ["하우스 매니저"], desc: "가면무도회 전반의 흐름을 지휘하는 책임자. 동선 관리를 위해 손님 안내 사항을 변경하고 순서를 앞당기는 등 행정 조작으로 자작극이나 도난 조력자로 오해받았다.", emoji: "👩‍💼" },
      { id: "ep3_char_7", name: "문태오", age: "24세", role: "주방 보조", tags: ["주방 스태프"], desc: "정전 직전 주방 앞 복도에서 감정사 강하윤과 어깨를 크게 부딪쳤던 핵심 증인. 가방을 소중하게 쥐고 있던 강하윤의 부자연스러운 모습을 목격하고 기억해 냈다.", emoji: "🧑‍🍳" },
      { id: "ep3_char_8", name: "한세라", age: "29세", role: "기자", tags: ["기자"], desc: "특종을 잡기 위해 무도회장 전경을 수없이 찍은 현장 보도 기자. 그녀가 정전 직전 무작위로 촬영했던 현장 사진은 보석이 정전 전에 이미 바뀌어 있었다는 결정적 단서가 된다.", emoji: "📸" },
      { id: "ep3_char_9", name: "류건우", age: "41세", role: "전기 기사", tags: ["전기 기사"], desc: "무도회장 전력 상태를 확인하고 배전판 부근을 지키던 인물. 처음에 본인의 점검 과실(과부하)을 은폐하고자 전력 로그를 감추려다 절도 가담 혐의를 샀다.", emoji: "🔧" }
    ],
    correctCombinations: [
      {
        pair: ["출입 기록의 8시 42분", "감정사의 흰 장갑"],
        result: "강하윤은 정전 전에 전시실에 단독으로 들어갔고, 보석을 직접 만졌다"
      },
      {
        pair: ["보석 받침대의 눌린 자국", "기자의 정전 전 사진"],
        result: "보석은 정전 때 처음 사라진 것이 아니라, 정전 전에 이미 모조품으로 바뀌었을 가능성이 있다"
      },
      {
        pair: ["문태오의 복도 목격담", "감정 도구 가방의 빈 홈"],
        result: "강하윤은 정전 직전 전시실 근처에서 감정 도구 가방을 들고 있었고, 그 가방에 보석을 숨겼을 가능성이 있다"
      },
      {
        pair: ["테라스의 두 사람 발자국", "차유민의 끊긴 연주"],
        result: "서이준과 차유민은 정전 당시 함께 있었지만, 보석 절도가 아니라 비밀 관계를 숨기기 위해 거짓말했다"
      },
      {
        pair: ["오민석의 빈 자리", "전기 패널 과부하 기록"],
        result: "보안 공백은 있었지만 정전은 의도적 조작이 아니라 과부하로 발생했다 오민석은 범인이라기보다 관리 책임이 있는 인물이다"
      },
      {
        pair: ["모조 보석의 유리 흠집", "강하윤의 말실수"],
        result: "강하윤은 현장의 깨진 조각이 진짜 보석이 아니라는 사실을 미리 알고 있었다"
      }
    ]
  }
];

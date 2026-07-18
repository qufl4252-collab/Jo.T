export interface Question {
  level: "kindergarten" | "elementary" | "middle_high";
  question: string;
  options: string[];
  answerIndex: number;
}

export const TRIVIA_DICTIONARY: Question[] = [
  // ==========================================
  // Level: Kindergarten (유치원) - 30개
  // ==========================================
  {
    level: "kindergarten",
    question: "신호등에서 '초록불'이 켜지면 우리는 어떻게 해야 할까요?",
    options: ["멈춰서 기다려요", "좌우를 살피며 조심히 건너요", "뒤로 걸어가요", "눈을 감고 뛰어가요"],
    answerIndex: 1
  },
  {
    level: "kindergarten",
    question: "물방울 캐릭터는 날씨가 아주 아주 추워지면 어떤 모습으로 변할까요?",
    options: ["단단하고 미끄러운 얼음", "하늘로 날아가는 하얀 연기", "화르르 타오르는 붉은 불꽃", "동글동글 황토 흙"],
    answerIndex: 0
  },
  {
    level: "kindergarten",
    question: "다음 중 넓고 푸른 하늘을 훨훨 날아다닐 수 있는 날개 달린 동물은 무엇일까요?",
    options: ["코가 아주 긴 코끼리", "줄무늬가 있는 호랑이", "하늘의 왕 독수리", "갈기가 멋진 사자"],
    answerIndex: 2
  },
  {
    level: "kindergarten",
    question: "사과나 딸기처럼 잘 익었을 때 주로 나타나는 알록달록 과일 비행사들의 대표적인 색깔은 무엇일까요?",
    options: ["파란색", "노란색", "빨간색", "보라색"],
    answerIndex: 2
  },
  {
    level: "kindergarten",
    question: "꿀벌들이 열심히 모아서 우리에게 달콤하고 향긋한 맛을 선물해주는 음식은 무엇일까요?",
    options: ["소금", "간장", "꿀", "식초"],
    answerIndex: 2
  },
  {
    level: "kindergarten",
    question: "우리 얼굴에서 소리를 듣고 예쁜 노래를 감상할 수 있게 도와주는 기관은 어디일까요?",
    options: ["눈", "코", "입", "귀"],
    answerIndex: 3
  },
  {
    level: "kindergarten",
    question: "동화 속에서 엉금엉금 느리게 기어가서 마침내 달리기 경주에서 잠자는 토끼를 이긴 동물은?",
    options: ["원숭이", "사슴", "거북이", "하마"],
    answerIndex: 2
  },
  {
    level: "kindergarten",
    question: "봄, 여름, 가을, 겨울 중 하늘에서 하얀 눈이 펑펑 내리고 썰매를 탈 수 있는 계절은?",
    options: ["봄", "여름", "가을", "겨울"],
    answerIndex: 3
  },
  {
    level: "kindergarten",
    question: "밤하늘에 동그란 모양으로 밝게 떠서 세상을 비춰주는 친구의 이름은 무엇일까요?",
    options: ["해", "구름", "달", "안개"],
    answerIndex: 2
  },
  {
    level: "kindergarten",
    question: "다리는 네 개가 있고 '음매~' 소리를 내며 우리에게 맛있는 우유를 주는 고마운 동물은?",
    options: ["호랑이", "돼지", "닭", "젖소"],
    answerIndex: 3
  },
  {
    level: "kindergarten",
    question: "강아지가 기분이 아주 좋아서 신이 날 때 흔드는 몸의 뒷부분은 어디일까요?",
    options: ["귀", "꼬리", "발바닥", "코끝"],
    answerIndex: 1
  },
  {
    level: "kindergarten",
    question: "바다에 살며 등에 구멍이 있고 커다란 물줄기를 뿜어내는 아주 큰 바다 동물은?",
    options: ["금붕어", "오징어", "고래", "꽃게"],
    answerIndex: 2
  },
  {
    level: "kindergarten",
    question: "밥을 먹기 전에 손에 묻은 먼지와 벌레들을 깨끗이 없애기 위해 꼭 해야 하는 행동은?",
    options: ["노래 부르기", "비누로 깨끗이 손 씻기", "과자 먹기", "종이접기"],
    answerIndex: 1
  },
  {
    level: "kindergarten",
    question: "햇볕이 쨍쨍 뜨거운 날 길을 걸을 때 눈이 부시지 않게 머리에 쓰는 것은?",
    options: ["장갑", "목도리", "양말", "모자"],
    answerIndex: 3
  },
  {
    level: "kindergarten",
    question: "우리가 잠잘 때 머리를 편안하게 누일 수 있도록 받쳐주는 푹신한 물건은?",
    options: ["이불", "베개", "침대다리", "책상"],
    answerIndex: 1
  },
  {
    level: "kindergarten",
    question: "목이 아주 길어서 높은 나무에 있는 초록 잎사귀를 맛있게 냠냠 뜯어먹는 동물은?",
    options: ["얼룩말", "기린", "멧돼지", "다람쥐"],
    answerIndex: 1
  },
  {
    level: "kindergarten",
    question: "비가 주룩주룩 내리는 날 옷이 젖지 않게 머리 위로 활짝 펴서 쓰는 것은?",
    options: ["양산", "부채", "우산", "돗자리"],
    answerIndex: 2
  },
  {
    level: "kindergarten",
    question: "새콤달콤 노란색 주스로 많이 마시며 아주 셔설 미소가 찡그려지는 과일은?",
    options: ["수박", "메론", "배", "레몬"],
    answerIndex: 3
  },
  {
    level: "kindergarten",
    question: "하얗고 보송보송한 털을 가졌으며 당근을 좋아하고 귀가 길쭉길쭉한 귀여운 동물은?",
    options: ["고양이", "토끼", "사자", "거북이"],
    answerIndex: 1
  },
  {
    level: "kindergarten",
    question: "매일 아침 학교나 유치원에 가기 전에 이빨을 깨끗하게 닦는 데 쓰는 도구는?",
    options: ["빗자루", "칫솔", "수저", "색연필"],
    answerIndex: 1
  },
  {
    level: "kindergarten",
    question: "'야옹 야옹' 소리를 내며 쥐를 잘 잡고 꼬리를 살랑거리는 애완동물은?",
    options: ["강아지", "고양이", "햄스터", "금붕어"],
    answerIndex: 1
  },
  {
    level: "kindergarten",
    question: "겨울에 눈을 뭉쳐서 동그란 몸통과 얼굴을 만들어 세워두는 겨울의 상징물은?",
    options: ["눈사람", "얼음집", "꽃바구니", "가로등"],
    answerIndex: 0
  },
  {
    level: "kindergarten",
    question: "주룩주룩 비가 온 후에 하늘에 빨강, 주황, 노랑, 초록, 파랑, 남, 보라 색으로 생기는 예쁜 다리는?",
    options: ["나무다리", "구름다리", "무지개", "돌다리"],
    answerIndex: 2
  },
  {
    level: "kindergarten",
    question: "하늘을 둥둥 날아다니는 하얀 솜사탕 같은 모양을 하고 있으며 비를 내리기도 하는 것은?",
    options: ["구름", "인공위성", "비행기", "풍선"],
    answerIndex: 0
  },
  {
    level: "kindergarten",
    question: "동화 속에서 할머니 분장을 한 늑대에게 속을 뻔했으나 사냥꾼 덕택에 살아난 빨간 모자의 주인공은?",
    options: ["흥부", "백설공주", "빨간 모자", "신데렐라"],
    answerIndex: 2
  },
  {
    level: "kindergarten",
    question: "다음 중 땅속에 자라며 토끼가 가장 좋아하는 주황색 길쭉한 채소는?",
    options: ["오이", "가지", "당근", "호박"],
    answerIndex: 2
  },
  {
    level: "kindergarten",
    question: "우리가 숨을 쉴 때 들이마시고 내뱉는, 보이지 않지만 꼭 필요한 공기 성분은?",
    options: ["흙", "햇빛", "산소", "먼지"],
    answerIndex: 2
  },
  {
    level: "kindergarten",
    question: "쿵쾅쿵쾅 소리를 내며 옛날 옛적 지구를 지배했다가 지금은 사라진 아주 커다란 동물 무리는?",
    options: ["공룡", "고래", "코끼리", "타조"],
    answerIndex: 0
  },
  {
    level: "kindergarten",
    question: "바다에 살며 다리가 8개 있고 먹물을 파란 바닷속에 뿜어 탈출하는 해양 동물은?",
    options: ["오징어", "문어", "해파리", "조개"],
    answerIndex: 1
  },
  {
    level: "kindergarten",
    question: "동화 속에서 욕심 많은 형 놀부에게 괴롭힘을 당했지만 착한 마음씨로 제비에게 박 씨를 받아 부자가 된 아우는?",
    options: ["흥부", "콩쥐", "심청", "홍길동"],
    answerIndex: 0
  },

  // ==========================================
  // Level: Elementary (초등) - 70개
  // ==========================================
  {
    level: "elementary",
    question: "우리나라 국기인 태극기의 네 모퉁이에 그려진 4개의 괘 중 '하늘'을 상징하는 것은 무엇일까요?",
    options: ["건(乾)", "곤(坤)", "감(坎)", "리(離)"],
    answerIndex: 0
  },
  {
    level: "elementary",
    question: "식물이 자라고 숨 쉬며 광합성을 할 때, 잎으로 쏙 흡수하는 기체의 이름은 무엇일까요?",
    options: ["우리가 마시는 산소", "지구를 따뜻하게 만드는 이산화탄소", "과자 봉지에 들어있는 질소", "보이지 않는 아르곤"],
    answerIndex: 1
  },
  {
    level: "elementary",
    question: "조선 시대에 한글(훈민정음)을 널리 퍼뜨려 전 백성이 글을 깨우치게 하신 고마운 임금님은 누구일까요?",
    options: ["광해군", "세종대왕", "태조 이성계", "태종 이방원"],
    answerIndex: 1
  },
  {
    level: "elementary",
    question: "우리 지구에서 스스로 타오르며 가장 가깝게 빛을 내려주는 '해'를 천문학에서 무엇이라고 부를까요?",
    options: ["밤에 뜨는 달", "붉게 빛나는 화성", "가장 가까운 항성인 태양", "남극과 북극을 가리키는 북극성"],
    answerIndex: 2
  },
  {
    level: "elementary",
    question: "주방에서 냄비에 물을 올려놓고 가열할 때, 물이 부글부글 끓기 시작하는 온도는 몇 도(℃)일까요?",
    options: ["꽁꽁 어는 0도", "적당히 따뜻한 50도", "펄펄 끓어 수증기가 되는 100도", "철도 녹이는 1000도"],
    answerIndex: 2
  },
  {
    level: "elementary",
    question: "나침반의 빨간 바늘이 언제나 가리키는 방향은 지구의 어느 방향일까요?",
    options: ["동쪽", "서쪽", "남쪽", "북쪽"],
    answerIndex: 3
  },
  {
    level: "elementary",
    question: "매주 월요일부터 일요일까지, 일주일은 모두 몇 일(day)로 이루어져 있을까요?",
    options: ["5일", "6일", "7일", "10일"],
    answerIndex: 2
  },
  {
    level: "elementary",
    question: "자석의 같은 극(예: N극과 N극)을 가까이 대면 서로 어떤 힘이 작용할까요?",
    options: ["서로 밀어냅니다", "서로 끌어당깁니다", "아무 반응이 없습니다", "자석이 깨집니다"],
    answerIndex: 0
  },
  {
    level: "elementary",
    question: "사람의 귓속에 있는 평형감각을 담당하여 넘어지지 않고 중심을 잘 잡게 하는 귀 안쪽의 기관은?",
    options: ["달팽이관", "반고리관", "고막", "귓바퀴"],
    answerIndex: 1
  },
  {
    level: "elementary",
    question: "임진왜란 당시 이순신 장군이 바다 밑바닥의 빠른 물살을 이용하여 일본 배들을 격파한 명량대첩의 주 무대는?",
    options: ["한산도 울돌목", "진도 앞바다 울돌목", "노량 해협", "부산포 앞바다"],
    answerIndex: 1
  },
  {
    level: "elementary",
    question: "우리가 매일 쓰는 숫자는 인도에서 만들어져서 어떤 상인들을 통해 전 세계로 퍼졌을까요?",
    options: ["고려 상인", "아라비아 상인", "그리스 상인", "로마 상인"],
    answerIndex: 1
  },
  {
    level: "elementary",
    question: "봄에 따뜻해지면 피어나는 개나리와 진달래의 꽃잎 수는 일반적으로 각각 몇 장일까요?",
    options: ["개나리 4장, 진달래 5장", "개나리 5장, 진달래 4장", "둘 다 5장", "둘 다 6장"],
    answerIndex: 0
  },
  {
    level: "elementary",
    question: "대한민국에서 가장 높은 산으로, 제주도 한가운데 우뚝 솟아있는 화산 산의 명칭은?",
    options: ["지리산", "설악산", "한라산", "백두산"],
    answerIndex: 2
  },
  {
    level: "elementary",
    question: "물에 설탕이나 소금을 넣고 저었을 때 투명하게 골고루 녹아 섞여 있는 액체를 지칭하는 과학 용어는?",
    options: ["용매", "용질", "용액", "화합물"],
    answerIndex: 2
  },
  {
    level: "elementary",
    question: "1894년 동학 농민 운동을 이끌었던, 별명이 '녹두장군'이었던 인물의 이름은 누구일까요?",
    options: ["전봉준", "서재필", "김구", "안중근"],
    answerIndex: 0
  },
  {
    level: "elementary",
    question: "지구가 태양 주위를 1년에 한 바퀴씩 동그랗게 도는 현상을 운동성 단어로 무엇이라 할까요?",
    options: ["자전", "공전", "중력", "풍화"],
    answerIndex: 1
  },
  {
    level: "elementary",
    question: "우리나라 애국가의 가사 1절에 등장하는 산의 이름은 백두산과 또 어느 산이 있을까요?",
    options: ["한라산", "설악산", "남산", "금강산"],
    answerIndex: 2
  },
  {
    level: "elementary",
    question: "지구의 겉표면을 감싸고 있는 암석층으로, 우리가 발을 딛고 서 있는 대륙의 두꺼운 부분을 뜻하는 껍질은?",
    options: ["내핵", "지각", "맨틀", "외핵"],
    answerIndex: 1
  },
  {
    level: "elementary",
    question: "소리가 1초 동안 진동하는 횟수를 나타내는 단위를 뜻하며 일반적으로 Hz(헤르츠)로 표기하는 물리 기초 용어는?",
    options: ["진동수 (주파수)", "파장", "진폭", "데시벨"],
    answerIndex: 0
  },
  {
    level: "elementary",
    question: "삼국시대 백제의 마지막 전설로, 낙화암에서 삼천 궁녀가 떨어졌다는 하천과 얽힌 백제의 옛 수도는?",
    options: ["경주", "공주 (웅진)", "부여 (사비)", "서울 (위례)"],
    answerIndex: 2
  },
  {
    level: "elementary",
    question: "곤충의 몸은 머리, 가슴, 배의 세 부분으로 나뉩니다. 다리는 모두 몇 개 있을까요?",
    options: ["4개", "6개", "8개", "10개"],
    answerIndex: 1
  },
  {
    level: "elementary",
    question: "태양계 행성 중 가장 크고 표면에 거대한 붉은 점(대적반)이 소용돌이치는 목성형 대표 행성은?",
    options: ["금성", "토성", "목성", "해왕성"],
    answerIndex: 2
  },
  {
    level: "elementary",
    question: "삼국시대 백제 온조왕의 형으로, 고구려를 떠나 미추홀(인천)에 나라를 세우려 했던 고구려 고 주몽의 첫째 아들은?",
    options: ["온조", "비류", "유리", "의자왕"],
    answerIndex: 1
  },
  {
    level: "elementary",
    question: "빛이 공기 중에서 물속으로 들어갈 때 꺾여서 보이는 현상을 뜻하는 과학 단어는?",
    options: ["반사", "굴절", "분산", "회절"],
    answerIndex: 1
  },
  {
    level: "elementary",
    question: "조선왕조 500년 역사가 고스란히 담긴 궁궐로, 서울 종로에 위치한 조선 제일의 법궁은?",
    options: ["창덕궁", "경복궁", "덕수궁", "창경궁"],
    answerIndex: 1
  },
  {
    level: "elementary",
    question: "초등학교 수학에서 원의 중심을 지나는 가장 긴 선이자 반지름 크기의 두 배를 무엇이라고 할까요?",
    options: ["호", "현", "지름", "둘레"],
    answerIndex: 2
  },
  {
    level: "elementary",
    question: "지구에서 동해바다 동쪽 끝자락에 있으며 독도와 아주 가깝게 짝을 이루고 있는 울릉도 동쪽의 작은 섬은?",
    options: ["오륙도", "거문도", "독도", "마라도"],
    answerIndex: 2
  },
  {
    level: "elementary",
    question: "물방울이 증발하여 공공 기중으로 날아갈 때, 액체 형태에서 기체 형태로 바뀌는 이 기체를 무엇이라 할까요?",
    options: ["이슬", "안개", "수증기", "얼음구름"],
    answerIndex: 2
  },
  {
    level: "elementary",
    question: "6자리의 수 100,000에서 10배를 하면 얻어지는 수는 무엇일까요?",
    options: ["만(10,000)", "십만(100,000)", "백만(1,000,000)", "천만(10,000,000)"],
    answerIndex: 2
  },
  {
    level: "elementary",
    question: "과일이나 야채의 즙을 짜서 거름종이에 걸러냈을 때 종이를 통과해 떨어진 맑은 물부분을 무엇이라 부를까요?",
    options: ["침전골티", "여과액", "용질분말", "화강암가루"],
    answerIndex: 1
  },
  {
    level: "elementary",
    question: "다음 중 스스로 빛을 내는 천체(별)인 태양의 둘레를 타원 궤도로 돌며 주위를 공전하는 차가운 천체 무리는?",
    options: ["항성", "혜성", "행성", "성운"],
    answerIndex: 2
  },
  {
    level: "elementary",
    question: "옛 고구려의 기상을 물려받아 대조영이 만주와 한반도 북부에 세우고 '해동성국'이라 불렸던 찬란한 나라의 이름은?",
    options: ["백제", "고려", "발해", "가야"],
    answerIndex: 2
  },
  {
    level: "elementary",
    question: "다 자란 나무의 나이를 나이테를 통해 짐작할 수 있습니다. 나이테는 어느 계절에 자라난 나뭇결이 짙게 표현될까요?",
    options: ["봄과 여름", "가을과 겨울", "비가 많이 오는 한여름", "눈 오는 한겨울"],
    answerIndex: 1
  },
  {
    level: "elementary",
    question: "모래나 진흙 등이 강물에 쓸려 내려가 바다나 호수 밑바닥에 오랫동안 쌓이고 다져져 굳어진 돌덩이 암석의 종류는?",
    options: ["화성암", "변성암", "퇴정암 (퇴적암)", "심성암"],
    answerIndex: 2
  },
  {
    level: "elementary",
    question: "옛날 우리나라 어린이들이 소화가 잘 되라고 골목길에서 둥글게 줄을 맞춰 발을 맞춰 하던 신체 소리 동요 놀이는?",
    options: ["대문놀이", "숨바꼭질", "고무줄놀이", "비석치기"],
    answerIndex: 2
  },
  {
    level: "elementary",
    question: "우리 몸에서 산소를 온몸으로 영양소와 함께 가득 실어 나르는 주요 성분이자 빨간색을 띠는 세포는?",
    options: ["백혈구", "적혈구", "혈소판", "림프구"],
    answerIndex: 1
  },
  {
    level: "elementary",
    question: "삼국시대 전성기 때 한강 유역을 차지하게 된 순서로 가장 올바른 삼국의 국호 연결은?",
    options: ["백제 -> 고구려 -> 신라", "고구려 -> 백제 -> 신라", "신라 -> 백제 -> 고구려", "백제 -> 신라 -> 고구려"],
    answerIndex: 0
  },
  {
    level: "elementary",
    question: "수학에서 각도를 측정할 때 사용하는 평평하고 둥근 기초 각도 측정용 도구는?",
    options: ["삼각자", "컴퍼스", "각도기", "줄자"],
    answerIndex: 2
  },
  {
    level: "elementary",
    question: "지구의 극지방인 남극과 북극 주변 바다에 둥둥 떠다니는 얼어붙은 아주 거대한 얼음 덩어리를 무엇이라 할까요?",
    options: ["이슬성", "서리판", "빙산 (유빙)", "우박사태"],
    answerIndex: 2
  },
  {
    level: "elementary",
    question: "동물의 수컷 정세포와 암컷 난세포가 만나 하나의 새로운 생명체 세포로 결합하는 신성한 과정을 무엇이라 할까요?",
    options: ["발생", "수정", "분열", "성장"],
    answerIndex: 1
  },
  {
    level: "elementary",
    question: "조선 인조 임금 때 병자호란의 치욕을 입고 고립되어 항전했던 경기도 광주시에 위치한 산성의 이름은?",
    options: ["북한산성", "행주산성", "남한산성", "독산산성"],
    answerIndex: 2
  },
  {
    level: "elementary",
    question: "사계절 중 낮의 길이가 가장 길고 태양이 높게 뜨는 해가 뜨거운 절기는?",
    options: ["춘분", "하지", "추분", "동지"],
    answerIndex: 1
  },
  {
    level: "elementary",
    question: "식물의 자라나는 씨앗에 들어있는 초기 영양 물질로, 떡잎 아래에 있는 주머니 이름은?",
    options: ["꽃가루", "씨앗방", "배반 (배젖)", "뿌리털"],
    answerIndex: 2
  },
  {
    level: "elementary",
    question: "100m 달리기 시합을 할 때 출발 신호가 울린 시각부터 결승선에 통과한 시각까지 걸린 '시간의 양'을 뜻하는 단어는?",
    options: ["거리", "속력", "속도", "시간 (걸린 시간)"],
    answerIndex: 3
  },
  {
    level: "elementary",
    question: "고려를 무너뜨리고 1392년 조선 왕조를 세운 초대 태조 임금님의 실명은?",
    options: ["이성계", "이방원", "왕건", "대조영"],
    answerIndex: 0
  },
  {
    level: "elementary",
    question: "지진을 감지하고 그 크기를 자동으로 동그란 종이에 바늘이 흔들리며 그려내던 과거의 과학기구 장치는?",
    options: ["기압계", "지진계", "풍속계", "온도계"],
    answerIndex: 1
  },
  {
    level: "elementary",
    question: "세 면과 세 각으로 이루어진 가장 기초적인 삼차원 평면 도형의 이름은?",
    options: ["사각형", "원형", "삼각형", "다각형"],
    answerIndex: 2
  },
  {
    level: "elementary",
    question: "고려 현종 시기 거란군의 대침략을 귀주에서 든든하게 막아내어 나라를 구하신 명장 장군의 실명은?",
    options: ["김유신", "을지문덕", "강감찬", "이순신"],
    answerIndex: 2
  },
  {
    level: "elementary",
    question: "봄철에 중국 내륙이나 몽골 등지 땅에서 불어오는 미세하고 미적지근한 흙먼지 바람 현상을 무엇이라 부를까요?",
    options: ["토네이도", "미풍", "황사", "스모그"],
    answerIndex: 2
  },
  {
    level: "elementary",
    question: "달이 스스로 돌면서 또 지구 주위를 도는 움직임을 각각 자전과 공전이라 합니다. 달의 자전 주기는 며칠일까요?",
    options: ["약 24시간", "약 7일", "약 27.3일 (지구 공전 주기와 같음)", "약 365일"],
    answerIndex: 2
  },
  {
    level: "elementary",
    question: "우리 입맛을 돋우는 찌개 음식에 들어가는 새하얗고 네모난 콩으로 만든 고단백 음식은?",
    options: ["시금치", "어묵", "두부", "햄"],
    answerIndex: 2
  },
  {
    level: "elementary",
    question: "선사 시대 사람들이 도구를 다루는 방식에 따라 정한 세 석기 시대 중 가장 먼저 등장한 시대는?",
    options: ["구석기 시대", "신석기 시대", "청동기 시대", "철기 시대"],
    answerIndex: 0
  },
  {
    level: "elementary",
    question: "세상의 방향을 나타내는 사방(방위)의 네 글자로 알맞추 연결된 배열은?",
    options: ["동, 서, 남, 북", "일, 월, 성, 천", "상, 하, 좌, 우", "춘, 하, 추, 동"],
    answerIndex: 0
  },
  {
    level: "elementary",
    question: "삼국시대 백제에서 왜국(일본)에 글과 학문을 전파하기 위해 건너가 천자문을 전해준 학자는?",
    options: ["원효", "설총", "아직기와 왕인", "솔거"],
    answerIndex: 2
  },
  {
    level: "elementary",
    question: "식물의 뿌리 끝부분에 털처럼 무수하게 나 있으며 물과 무기질을 빨아들이는 고마운 솜털 장치는?",
    options: ["가지털", "뿌리털", "줄기털", "잎사귀털"],
    answerIndex: 1
  },
  {
    level: "elementary",
    question: "소수를 분수로 고쳤을 때, 0.7은 분수로 나타내면 몇 분의 몇이 될까요?",
    options: ["10분의 7", "100분의 7", "7분의 10", "10분의 1"],
    answerIndex: 0
  },
  {
    level: "elementary",
    question: "대한민국 애국가의 가사를 지은 작사자로 가장 유력하게 거론되는 인물 중 독립운동가이자 정치가는?",
    options: ["안창호", "이승만", "신채호", "윤치호 또는 안창호"],
    answerIndex: 3
  },
  {
    level: "elementary",
    question: "햇빛이 오랫동안 들지 않는 추운 겨울철 바깥 그늘진 벽이나 처마 밑에 고드름이 어는 열 변화 물리과정은?",
    options: ["응고 (얼음화)", "융해 (녹음)", "기화 (기체화)", "액화 (액체화)"],
    answerIndex: 0
  },
  {
    level: "elementary",
    question: "수학에서 곱셈 7 x 8의 신비로운 계산 정답은 무엇일까요?",
    options: ["49", "54", "56", "63"],
    answerIndex: 2
  },
  {
    level: "elementary",
    question: "물속에 사는 아가미 호흡 생물 물고기들의 몸 양옆에 비늘처럼 나 있어 물의 미세한 흐름과 파동을 타는 감각기관은?",
    options: ["옆구리선 (옆선)", "지느러미선", "척추선", "꼬리선"],
    answerIndex: 0
  },
  {
    level: "elementary",
    question: "유명한 세시 풍속 설날 아침에 조상들께 차례를 지내고 나이를 한 살 더 먹는 기쁨으로 끓여 먹는 음식은?",
    options: ["비빔밥", "떡국", "삼계탕", "송편"],
    answerIndex: 1
  },
  {
    level: "elementary",
    question: "하늘에 뜬 해가 가려져 대낮인데도 칠흑 같은 밤이 찾아온 것처럼 달이 해를 다 덮는 현상은?",
    options: ["월식", "일식", "성식", "해넘이"],
    answerIndex: 1
  },
  {
    level: "elementary",
    question: "모기, 파리, 나비, 잠자리 중 알에서 번데기 단계를 거치지 않고 바로 자라나는 '불완전 탈바꿈' 곤충은?",
    options: ["나비", "파리", "잠자리", "모기"],
    answerIndex: 2
  },
  {
    level: "elementary",
    question: "삼국시대 백제 성왕의 명을 받아 신라군의 기습에 맞서 항전하다 안타깝게 전사한 전투이자 신라와 백제 동맹이 깨진 계기는?",
    options: ["관산성 전투", "황산벌 전투", "평양성 전투", "안시성 전투"],
    answerIndex: 0
  },
  {
    level: "elementary",
    question: "수학에서 구의 중앙에서 둘레 껍데기까지 도달하는 직선 거리를 뜻하는 두 글자는?",
    options: ["지름", "원주", "호도", "반반 (반지름)"],
    answerIndex: 3
  },
  {
    level: "elementary",
    question: "한반도 주변 영토 중 가장 따뜻한 남쪽 끝자락 절벽 바다 위에 세워진 대한민국의 최남단 섬의 이름은?",
    options: ["울릉도", "마라도", "거문도", "독도"],
    answerIndex: 1
  },
  {
    level: "elementary",
    question: "지구의 물이 햇볕을 받아 증발하여 하늘에서 차가운 밤공기랑 만나 잎사귀 표면에 맺히는 맑은 이슬들의 현상은?",
    options: ["수증기", "이슬", "서리막", "안개길"],
    answerIndex: 1
  },
  {
    level: "elementary",
    question: "원시인들이 불을 피우기 위해 나무막대 두 개를 마주 대고 뱅글뱅글 힘차게 비빌 때 마찰에 의해 생기는 에너지는?",
    options: ["전기에너지", "열에너지", "빛에너지", "소리에너지"],
    answerIndex: 1
  },
  {
    level: "elementary",
    question: "초등학교 산수 시간에 두 분수의 덧셈을 하기 위해 분모를 같게 똑같이 맞추는 계산 과정은?",
    options: ["약분", "통분", "가분", "환산"],
    answerIndex: 1
  },
  {
    level: "elementary",
    question: "신라 제27대 여왕이자 대한민국 역사상 최초의 여성 국왕으로, 첨성대를 건립한 군주는?",
    options: ["진덕여왕", "선덕여왕", "진성여왕", "허황옥"],
    answerIndex: 1
  },

  // ==========================================
  // Level: Middle/High (중고등) - 100개
  // ==========================================
  {
    level: "middle_high",
    question: "우주에서 빛이 1년 동안 진공을 뚫고 쏜살같이 나아가는 거리를 기준 삼아 부르는 천문학의 단위는?",
    options: ["광년 (Light-year)", "천문단위 (AU)", "파섹 (Parsec)", "만유인력 킬로미터"],
    answerIndex: 0
  },
  {
    level: "middle_high",
    question: "임진왜란 당시 이순신 장군이 학이 날개를 펼친 형태의 '학익진' 전법으로 대승을 거둔 해전의 영광스러운 연도는?",
    options: ["1592년 (한산도 해전)", "1600년 (세키가하라 해전)", "1650년 (조선 효종 시기)", "1492년 (콜럼버스 항해)"],
    answerIndex: 0
  },
  {
    level: "middle_high",
    question: "지진이 일어날 때 방출되는 에너지의 절대적인 크기를 수학적으로 나타내는 척도로 사용되는 용어는?",
    options: ["진도 (Intensity)", "리히터 규모 (Magnitude)", "소리의 데시벨 (dB)", "수압의 파스칼 (Pa)"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "화학 원소 주기율표에서 1등 자리를 차지하고 있으며, 온 우주에서 선량하게 가장 흔하고 가벼운 원소는?",
    options: ["풍선에 들어가는 헬륨", "우주의 주성분인 수소", "배터리에 쓰이는 리튬", "생명체의 기본 뼈대인 탄소"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "유명한 비극인 '햄릿', '로미오와 줄리엣', '맥베스'를 집필한 영국의 세계적인 극작가는 누구일까요?",
    options: ["윌리엄 셰익스피어", "요한 볼프강 폰 괴테", "레프 톨스토이", "헤르만 헤세"],
    answerIndex: 0
  },
  {
    level: "middle_high",
    question: "우리가 살고 있는 지구 대기의 무려 78% 비율을 빽빽이 채우고 있는 가장 흔한 기체 원소는 무엇일까요?",
    options: ["우리가 매초 마시는 산소", "물방울을 띄우는 헬륨", "과자 팽창제과 대기 주성분인 질소", "온난화 기체 이산화탄소"],
    answerIndex: 2
  },
  {
    level: "middle_high",
    question: "에펠탑과 루브르 미술관이 위치한 프랑스의 젖줄이자 예술의 낭만이 흐르는 이 강(River)의 이름은?",
    options: ["영국 런던의 템스 강", "독일 중심의 라인 강", "파리를 가로지르는 센 강", "동유럽의 다뉴브 강"],
    answerIndex: 2
  },
  {
    level: "middle_high",
    question: "땅속 깊은 마그마가 화산 폭발로 지표로 마구 분출된 후 식어서 굳어 만들어진 바위들을 통틀어 무엇이라 할까요?",
    options: ["오랜 먼지가 쌓인 퇴적암", "열과 압력을 받은 변성암", "분출하여 다져진 화성암 (화산암/심성암)", "석회 성분이 뭉친 석회암"],
    answerIndex: 2
  },
  {
    level: "middle_high",
    question: "일반적으로 다 자란 성인의 건강한 인체에는 대략 모두 몇 개의 뼈가 연결되어 조화를 이루고 있을까요?",
    options: ["106개", "206개", "306개", "406개"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "한 물체가 다른 물체에 힘을 가하면 동시에 방향은 반대이고 같은 크기의 힘이 돌려받는다는 운동에 관한 뉴턴의 법칙은?",
    options: ["관성의 법칙", "가속도의 법칙", "작용 반작용의 법칙", "만유인력의 법칙"],
    answerIndex: 2
  },
  {
    level: "middle_high",
    question: "고려 시대 청주 흥덕사에서 인쇄된, 유네스코가 공인한 세계에서 현존하는 가장 오래된 금속활자본 책의 명칭은?",
    options: ["나라를 지키는 팔만대장경", "전설의 야사집 삼국유사", "공인된 제일의 직지심체요절", "임금의 나날을 담은 조선왕조실록"],
    answerIndex: 2
  },
  {
    level: "middle_high",
    question: "컴퓨터나 미술 디자이너들이 사용하는 빛의 삼원색(빨강, 초록, 파랑)을 똑같은 비율로 전부 합하면 무슨 색이 될까요?",
    options: ["아무것도 통과하지 못한 검은색", "모든 빛이 찬란하게 합성된 흰색", "레드와 그린의 합인 밝은 노란색", "초원을 연상하는 연초록색"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "대한민국 헌법 제1조 제1항에 조항 그대로 적혀있는 민주 공화국의 숭고한 국장은 무엇일까요?",
    options: ["대한민국은 민주공화국이다.", "대한민국은 정의 평등 사회이다.", "대한민국의 주권은 오로지 국민에게 있다.", "대한민국의 영토는 한반도 전역으로 한다."],
    answerIndex: 0
  },
  {
    level: "middle_high",
    question: "보통 섭씨 15도 상온 공기 중을 통과하는 소리의 속도, 즉 '1마하 (음속)'는 초당 약 몇 미터(m)를 통과할까요?",
    options: ["초속 150m", "초속 340m", "초속 500m", "초속 1000m (시속 3600km)"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "과거에는 당당히 구대행성 중 하나였으나, 2006년 국제천문연맹 기준 왜소행성으로 안타깝게 격하된 태양계 조각은?",
    options: ["어둠 속의 명왕성 (Pluto)", "차가운 얼음 가스 천왕성", "거대한 푸른 진주 해왕성", "소행성대 최초 왜행성 세레스"],
    answerIndex: 0
  },
  {
    level: "middle_high",
    question: "지구 환경 오염 문제의 경각심을 고취하기 위해 매년 전 세계 시민들이 불을 끄고 행사를 여는 '지구의 날' 공식 지표는?",
    options: ["세계 물의 날 3월 22일", "환경과 자연을 위하는 4월 22일", "가정의 달을 기리는 5월 22일", "여름 대기 정화의 날 6월 22일"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "1946년 미국 펜실베이니아 대학에서 완성되어 18,000개의 진공관을 품어 소형 집 한 채 크기를 이뤘던 최초의 거대 다목적 컴퓨터 이름은?",
    options: ["에니악 (ENIAC)", "아이비엠 원구 (IBM PC)", "한 세대의 혁명 매킨토시", "잡스의 첫걸음 애플 I"],
    answerIndex: 0
  },
  {
    level: "middle_high",
    question: "1961년 보스토크 1호를 타고 '지구는 푸르고 매우 아름다운 우주선이었다'는 명언을 남겨 인류 최초로 우주 비행에 성공한 위인은?",
    options: ["아폴로호로 달을 디딘 닐 암스트롱", "하늘 너머 영웅 유리 가가린", "그림자 영웅 버즈 올드린", "망원경의 아버지 에드윈 허블"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "세계에서 가장 면적이 넒은 영토를 보유하고 있으며 아시아와 유럽 대륙에 동시에 걸쳐 있는 나라는 어디일까요?",
    options: ["캐나다", "중국", "러시아", "미국"],
    answerIndex: 2
  },
  {
    level: "middle_high",
    question: "지하 깊은 곳에서 발생하는 열과 엄청난 압력을 받아 원래 암석 구조가 새롭게 재결정화되어 탄생한 암석 패밀리는?",
    options: ["퇴적암", "화성암", "변성암 (대리암 등)", "초기 암석"],
    answerIndex: 2
  },
  {
    level: "middle_high",
    question: "체내의 혈액이 온몸을 거치며 생긴 이산화탄소와 노폐물을 내보내고 새로운 산소를 받아들이는 신체 기관은?",
    options: ["뼈", "간", "폐", "위"],
    answerIndex: 2
  },
  {
    level: "middle_high",
    question: "빛이 장애물의 뒤편까지 휘어져 들어간다는 파동의 성질로, 소리가 담장 너머로 잘 들리는 이유이기도 한 광학 현상은?",
    options: ["굴절", "회절", "반사", "편광"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "조선 후기 정조 대왕 시기에 정약용이 발명한 도구로, 무거운 돌들을 들어 올려 수원 화성을 성벽 높이 쌓게 도운 기구는?",
    options: ["풍차", "거중기 (활차 원리)", "지게 바구니", "도르래 가마"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "1905년 아인슈타인이 발표하였으며 시간과 공간이 절대적인 것이 아니라 속도에 따라 변한다는 세기의 우주 이론은?",
    options: ["양자 역학", "상대성 이론", "빅뱅 우주론", "뉴턴 고전 역학"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "동일한 원소로 이루어져 있으나 원자 배열이나 결합 구조가 달라 성질이 전혀 다른 물질(예: 흑연과 다이아몬드) 관계를 가리키는 용어는?",
    options: ["이성질체", "동소체", "동위 원소", "동중 원소"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "아시아 대륙 중앙에 위치한 세계에서 두 번째로 큰 사막이자 몽골과 중국 영토에 넒게 걸쳐 있는 사막은?",
    options: ["사하라 사막", "고비 사막", "빅토리아 사막", "아타카마 사막"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "세포 속에 들어있으며 어버이의 유전 정보를 고스란히 담아 자식에게 전달하는 실 모양의 이 생화학 나선 물질은?",
    options: ["RNA", "DNA (디옥시리보핵산)", "단백질 사슬", "호르몬 주머니"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "조선 광해군 때 명나라와 여진족(후금) 사이에서 어느 쪽으로도 치우치지 않고 조선의 안위를 챙긴 외교 전략은?",
    options: ["친명배금 외교", "중립 외교", "사대 외교", "통상 외교"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "액체가 열을 외부로부터 고스란히 흡수하여 기체 상태로 강하게 튀어 오르거나 변할 때 필요한 내재 에너지는?",
    options: ["응고열", "기화열 (증발열)", "융해열", "액화열"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "경제학에서 가격이 오르면 공급하려는 양은 늘어나고 소비자가 사고자 하는 수요량은 줄어든다는 기본 원리는?",
    options: ["수요 공급의 법칙", "파레토 법칙", "마태 효율 법칙", "인플레이션 법칙"],
    answerIndex: 0
  },
  {
    level: "middle_high",
    question: "1789년 프랑스에서 절대 격식 왕정을 무너뜨려 자유, 평등, 박애의 민주 정신을 온 유럽에 전파한 역사적인 대사건은?",
    options: ["산업 혁명", "영국 영예 혁명", "프랑스 대혁명", "미국 독립 혁명"],
    answerIndex: 2
  },
  {
    level: "middle_high",
    question: "우리가 컴퓨터를 사용할 때 전원을 끄면 기억하고 있던 메모리 속 데이터가 즉시 사라지는 일시 기억 장치의 영문 명칭은?",
    options: ["ROM", "RAM (휘발성 메모리)", "SSD", "HDD"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "생물 분류 체계 중 ‘계, 문, 강, 목, 과, 속, 종’ 단계에서 인간(호모 사피엔스)이 분류학상 속하는 '목' 명칭은?",
    options: ["식육목", "영장목", "고래목", "설치목"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "이탈리아의 베네치아 상인으로 아시아의 여러 나라를 두루 여행한 뒤 그 기행을 '동방견문록'이라는 명저로 남긴 인물은?",
    options: ["바스쿠 다 가마", "마르코 폴로", "크리스토퍼 콜럼버스", "페르디난드 마젤란"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "산과 염기가 똑같은 양으로 만나 반응하여 물과 염을 생성하며 서로의 강한 성과 독을 잃고 중성이 되는 화학 반응은?",
    options: ["산화 반응", "중화 반응", "환원 반응", "가수분해 반응"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "현존하는 가장 오래된 신라 시대의 목판 인쇄물로 무구정광대다라니경이 발견된 불국사 경내의 석탑 명칭은?",
    options: ["다보탑", "석가탑 (삼층석탑)", "황룡사 구층탑", "감은사지 석탑"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "일반적으로 물의 밀도는 섭씨 온도 몇 도(℃)일 때 가장 조밀하고 부피가 가장 작은 최대 밀도를 보일까요?",
    options: ["0도 (어는점)", "4도 (섭씨 4℃)", "25도 (상온)", "100도 (끓는점)"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "세상을 구원하기 위한 소설 ‘돈키호테’를 저술하여 에스파냐 최고의 고전 문학가로 칭송받는 작가는?",
    options: ["미겔 데 세르반테스", "빅토르 위고", "찰스 디킨스", "레프 톨스토이"],
    answerIndex: 0
  },
  {
    level: "middle_high",
    question: "태양광이 지구 대기층으로 들어올 때 가장 짧은 푸른색 파장의 빛들이 산소와 질소 분자에 부딪혀 사방으로 퍼지는 현상은?",
    options: ["빛의 회절", "빛의 산란 (레일리 산란)", "빛의 굴절", "빛의 전반사"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "조선 연산군 시대 두 번의 극심한 피바람을 몰고 온 사림파 학자들의 대탄압 역사 사건을 통틀어 부르는 말은?",
    options: ["기묘사화", "사화 (무오사화/갑자사화)", "기축옥사", "을사의화"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "국제통화기금(IMF)에 가입한 국가들이 외환이 바닥나 위기가 올 때 담보 없이 꺼내 쓸 수 있는 가상 준비 통화 권리는?",
    options: ["ETF", "SDR (특별인출권)", "GDP", "CBDC"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "1919년 일제 치하에서 유관순 열사를 비롯해 전 민족이 태극기를 흔들고 독립을 만방에 외쳤던 대표적인 거국적 평화 시위는?",
    options: ["6·10 만세운동", "광주 학생 독립 운동", "3·1 운동", "갑신정변"],
    answerIndex: 2
  },
  {
    level: "middle_high",
    question: "지구와 같은 행성의 겉껍질 대륙판들이 맨틀 대류 현상에 의해 서서히 떠돌다 이 합쳐지고 찢어진다는 학설은?",
    options: ["천동설", "판 구조론 (대륙 이동설)", "지구 팽창론", "빙하기 해수설"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "사람의 뇌에서 심장 박동, 호흡, 소화 등 생명 유지에 절대적으로 필수적인 기능을 자동으로 정하는 줄기 부분은?",
    options: ["대뇌", "소뇌", "연수 (뇌줄기)", "척수"],
    answerIndex: 2
  },
  {
    level: "middle_high",
    question: "고려의 공민왕이 권문세족의 토지 독점을 해결하기 위해 신돈을 등용하여 설치한 개혁 기관은?",
    options: ["삼사", "식목도감", "전민변정도감", "교정도감"],
    answerIndex: 2
  },
  {
    level: "middle_high",
    question: "금속 원소들이 연소할 때 특유의 색을 내는 '불꽃반응'에서, 금속 나트륨(Na)은 어떤 색깔을 낼까요?",
    options: ["보라색", "노란색", "청록색", "빨간색"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "아시아 대륙 인도 문화의 발상지이자 힌두교도들이 신성시하며 목욕 재계를 올리는 거대한 강은?",
    options: ["인더스 강", "갠지스 강", "메콩 강", "황하 강"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "미국의 사막 지대를 굽이쳐 흐르며 오랜 세월 침식으로 그랜드 캐니언을 깎아낸 수려한 강의 명칭은?",
    options: ["미시시피 강", "콜로라도 강", "허드슨 강", "아마존 강"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "전류의 흐름을 방해하는 정도를 나타내며 기호 Ω(옴)으로 표기하는 전기 원리의 단위는?",
    options: ["전압 (V)", "전기 저항 (R)", "전류 (I)", "전력 (P)"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "식물의 세포벽을 튼튼히 이루고 있으나 사람의 소화 효소로는 잘 소화되지 않는 고분자 탄수화물 성분은?",
    options: ["포도당", "녹말", "셀룰로오스 (섬유질)", "글리코겐"],
    answerIndex: 2
  },
  {
    level: "middle_high",
    question: "조선 정조 시대 완공되었으며 과학적인 거중기 조형 설계와 동서양이 어우러진 조형미를 뽐내는 성곽 문화재는?",
    options: ["한양도성", "수원 화성", "강화산성", "진주성"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "영국의 유전학자 멘델이 완두콩 교배 실험을 거쳐 밝혀낸 우성과 열성, 격리의 신비로운 생물학적 법칙은?",
    options: ["멘델의 유전 법칙", "진화 법칙", "자연 선택 설", "종의 기원"],
    answerIndex: 0
  },
  {
    level: "middle_high",
    question: "유럽 국가들끼리 무역 관세를 없애고 정치적, 경제적 번영을 위해 단일 통화인 유로(Euro)를 사용하는 거대 동맹 명칭은?",
    options: ["유엔 (UN)", "유럽연합 (EU)", "북대서양조약기구 (NATO)", "아세안 (ASEAN)"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "컴퓨터에서 복잡한 기계어를 인간이 읽기 쉽게 영어 단어로 일대일 대응시켜 편곡한 초창기 프로그래밍 언어는?",
    options: ["C언어", "어셈블리어 (Assembly)", "파이썬", "자바스크립트"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "바닷물이 달과 태양의 인력에 의해 하루 두 번 쓸려 나가고 들어오는 조석 현상에서, 수위가 가장 낮아진 썰물 상태는?",
    options: ["만조", "간조 (저조)", "사리", "조조"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "1215년 영국의 존 왕이 귀족들의 압박을 받아 승인한 서약서로 왕의 권한을 최초로 헌법적으로 제한한 대헌장의 명칭은?",
    options: ["권리 장전", "마그나 카르타 (대헌장)", "독립 선언서", "인권 선언"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "인체의 간에서 비밀리에 합성되며 지방 성분을 유화시켜 십이지장 속 소화를 돕는 액체는?",
    options: ["위액", "이자액", "쓸개즙 (간에서 생성)", "장액"],
    answerIndex: 2
  },
  {
    level: "middle_high",
    question: "조선 태종 시대 전국의 인구 이동을 통제하고 세금을 징수하며 양반과 상민 신분을 증명하기 위해 채워 두던 나무판 조각은?",
    options: ["마패", "호패 (신분증)", "어찰", "명부"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "빛의 파동이 매끄러운 거울을 만나 반사할 때 입사각과 반사각의 크기가 언제나 같다는 자연광 법칙은?",
    options: ["스넬의 법칙", "반사의 법칙", "페르마의 원리", "회절 원리"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "남미 대륙 서쪽 가장자리를 따라 장엄하게 지구상에서 가장 길게 뻗어 있는 고대 잉카인들의 영토 산맥은?",
    options: ["히말라야 산맥", "안데스 산맥", "알프스 산맥", "록키 산맥"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "중동 지역을 흐르는 티그리스 강과 유프라테스 강 사이의 비옥한 초승달 지대에서 탄생한 고대 문명의 명칭은?",
    options: ["이집트 문명", "메소포타미아 문명", "인더스 문명", "황하 문명"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "물질의 상태가 고체에서 도중에 액체를 거치지 않고 직접 기체로 바뀌거나 혹은 반대로 바뀌는 열변화 현상은?",
    options: ["증발", "융해", "승화 (Dry ice 예시)", "응축"],
    answerIndex: 2
  },
  {
    level: "middle_high",
    question: "사람 눈의 안구 가장 깊은 벽면에 위치하여 동공을 뚫고 들어온 시각 정보를 포착하는 세포 밭 필름은?",
    options: ["각막", "수정체", "망막 (Retina)", "홍채"],
    answerIndex: 2
  },
  {
    level: "middle_high",
    question: "1862년 미국 남북 대전쟁 중에 에이브러햄 링컨 대통령이 전쟁의 전세를 뒤집고 인권을 수호하기 위해 공포한 조치는?",
    options: ["노예 해방 선언", "독립 선언", "영토 영유 조치", "인디언 수호 선언"],
    answerIndex: 0
  },
  {
    level: "middle_high",
    question: "화학 주기율표의 오른쪽 끝자락에 배열되어 있으며 다른 도들과 절대 반응하지 않고 빛을 내는 비활성 기체 패밀리 대표 원소는?",
    options: ["염소 (Cl)", "수소 (H)", "아르곤 또는 아르곤(Ar)", "네온 (Ne)"],
    answerIndex: 3
  },
  {
    level: "middle_high",
    question: "미술이나 연극에서 무대를 평면 종이에 입체적으로 그리기 위해 눈과 수평인 지점에 모든 시선 선이 모이게 그리는 원근법은?",
    options: ["공기 원근법", "투시 원근법 (소실점 조준)", "중첩 원근법", "색채 원근법"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "지구의 북반구에서 불어오는 바람이나 나아가는 포탄이 지구의 자전력 때문에 항상 우측 방향으로 휘어 나아가는 가상의 힘은?",
    options: ["마찰력", "전향력 (코리올리 힘)", "원심력", "구심력"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "고려 초 광종 임금이 집권한 뒤 호족들의 기세를 꺾고 왕권을 강화하기 위해 부당한 노비들을 환원시켜준 복법 조치는?",
    options: ["전민변정법", "과전법", "노비안검법", "균역법"],
    answerIndex: 2
  },
  {
    level: "middle_high",
    question: "서로 다른 두 금속을 접합한 뒤 한쪽 끝단에 열을 가하면 전기가 발생하는 열전소자 현상을 가리키는 고전 물리 용어는?",
    options: ["펠티에 효과", "제베크 효과 (열기전력)", "톰슨 효과", "홀 효과"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "미국 영토 한가운데를 흐르는 강이자 유역 면적이 넓어 오대호 남부 농업 지대를 촉촉하게 적셔 주는 최대 지류 수계 강은?",
    options: ["콜롬비아 강", "미시시피 강", "세인트 로렌스 강", "콜로라도 강"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "사람의 척추동물들이 자극을 받으면 대뇌가 미처 인지하기도 전에 몸을 즉각 움츠려 위험에서 벗어나는 자동 대처는?",
    options: ["조건 반사", "무조건 반사 (척수 반사)", "기억 반응", "지연 반응"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "조선 정조 시대 양반 지배층의 학풍이었던 성리학의 경직성을 탈피하여 실용적인 학문을 연구하려 했던 학파 무리는?",
    options: ["도학파", "실학파 (실사구시)", "훈고학파", "명리학파"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "지구에서 쏘아 올린 인공위성이 지구 중심의 강한 중력을 타며 우주 밖으로 튕겨 나가지 않고 고정 궤도를 도는 기본 원심 물리는?",
    options: ["만유인력과 구심력의 평형", "무중력 유영 상태", "기온차 풍압 평형", "태양풍 반작용"],
    answerIndex: 0
  },
  {
    level: "middle_high",
    question: "동물의 심장에서 온몸으로 강력한 압력을 내뿜어 영양이 가득 찬 신선한 피를 보내 주는 가장 두꺼운 근육 벽 공간은?",
    options: ["우심방", "우심실", "좌심실 (가장 두껍고 강함)", "좌심방"],
    answerIndex: 2
  },
  {
    level: "middle_high",
    question: "고려 성종 시절 거란군의 대규모 1차 침입 기세에 압도당하지 않고 장군의 정교한 말솜씨로 강동 6주를 획득한 위인은?",
    options: ["강감찬", "서희 (외교 담판)", "을지문덕", "묘청"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "전체 화합물이나 전해질 용액에 전류가 흘러내려 전극 주변에서 수소나 이산화탄소 등이 분해되어 산출되는 물리 분석법은?",
    options: ["전기도금", "전기분해", "열분해", "산화환원법"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "미국의 남서쪽에 면해 있으며 캘리포니아 반도가 감싸 안아 해양 보호 구역과 참치가 많은 길쭉한 만의 이름은?",
    options: ["허드슨 만", "멕시코 만", "캘리포니아 만 (코르테스 해)", "페르시아 만"],
    answerIndex: 2
  },
  {
    level: "middle_high",
    question: "인간의 안구 세포 중 어두운 곳에서 명암을 훌륭히 분간해내며 빛의 명암에만 반응하는 원추형 아닌 간상 모양의 세포는?",
    options: ["원추세포 (색상 분별)", "간상세포 (명암 분별)", "시신경세포", "각막세포"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "수소와 산소가 화학적으로 2:1 결합하여 하나의 안정한 화합물을 형성한 뒤 우리 생명을 먹여 살리는 친숙한 화학식은?",
    options: ["CO2", "H2O (물 분자)", "NaCl", "HCl"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "지구가 태양 주위를 도는 타원형 궤도면과 자전축 기울기가 23.5도 어긋나 있어 매년 순환하여 찾아오는 지표 변화는?",
    options: ["낮과 밤의 반복", "사계절의 변화", "지진과 해일의 발생", "오로라 현상"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "고궁 경복궁 한편에 있는 거대한 누각으로, 조선 시대 임금이 연회를 열거나 외국 사신을 반갑게 대접하던 정각 연못 정자는?",
    options: ["향원정", "경회루", "교태전", "사정전"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "화학 반응이 일어날 때 열을 바깥 온도로 가득 뿜어내어 실험 플라스크가 아주 따끈하게 가열되는 열 화학적 반응 등급은?",
    options: ["흡열 반응", "발열 반응", "전기 반응", "응축 반응"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "조선 세종 시절 세계 최고 수준의 금속 활자로 유명하며 금속 재질을 균일하고 아름답게 다듬어 오탈자가 전혀 없게 인쇄했던 영예로운 활자판 명칭은?",
    options: ["갑인자", "경자자", "무인자", "임진자"],
    answerIndex: 0
  },
  {
    level: "middle_high",
    question: "인체에서 분비되는 호르몬 중 우리 간에 보관해놓았던 글리코겐을 포도당으로 분해시켜 혈액 내의 혈당 수치를 급격히 올려주는 비상용 췌장 호르몬은?",
    options: ["인슐린 (혈당 감소)", "글루카곤 (혈당 증가)", "아드레날린", "티록신"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "컴퓨터 네트워크에서 사기꾼이 가짜 서버나 메일 페이지 주소를 준비해놓고 금융 정보를 입력하도록 유도하는 온라인 신종 금융 사기 수법은?",
    options: ["스파이웨어", "피싱 (Phishing)", "디도스", "웜 바이러스"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "사람의 귓바퀴를 통해 들어온 음파 소리가 가장 먼저 닿아 아주 빠르게 파르르 떨리며 안쪽으로 신호를 보내는 소리 고무막은?",
    options: ["귓등", "달팽이관막", "고막", "귓바퀴강"],
    answerIndex: 2
  },
  {
    level: "middle_high",
    question: "인체의 면역을 전담하는 혈액 내 세포들 중 침입한 세균을 먹어 치워 소화하거나 항체를 만들어 몸을 방어하는 백색 아메바 모양의 성분 세포는?",
    options: ["적혈구", "백혈구 (식균 작용)", "혈소판", "적골수"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "지구 대기층 중 지상에서 약 10km에서 50km 고도 사이에 넒게 형성되어 태양의 강력하고 나쁜 자외선을 99% 차단해주는 고마운 이중 산소막 기층은?",
    options: ["대류권", "성층권 (오존층 존재)", "중간권", "열권"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "삼국시대 백제가 멸망에 처할 위기에 놓였을 때 계백 장군이 5천 결사대를 이끌고 신라 김유신의 5만 대군에 맞서 싸운 비장하고 뜨거운 황산벌의 오늘날 행정 구역은?",
    options: ["충청남도 부여군", "충청남도 논산시 (황산벌)", "전라북도 고창군", "경상북도 경주시"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "지구의 물이 태양열을 가득 받아 공기 중으로 피어오르는 물리 상 전이 과정은?",
    options: ["승화", "기화 (증발)", "응고", "액화"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "조선 연산군 시기 무참히 피를 흘려 학살당한 사림 학자들의 일대 대수난 참사 역사를 통틀어 가리키는 역사적 합성명사는?",
    options: ["의병", "계유정난", "사화", "당파"],
    answerIndex: 2
  },
  {
    level: "middle_high",
    question: "컴퓨터나 핸드폰 통신에서 사용자가 주소창에 사이트의 이름을 적었을 때 그것을 인식 가능한 통신 IP 숫자 주소로 변환해주는 자동 도메인 네임 중계 서버 장치는?",
    options: ["DHCP", "DNS (Domain Name System)", "FTP", "GATEWAY"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "유럽 대륙 남쪽에 우뚝 서서 이탈리아 북부를 푸른 알프스 스위스와 갈라 놓아 유럽 산악 스키 전설의 영토인 산맥의 명칭은?",
    options: ["피레네 산맥", "우랄 산맥", "알프스 산맥", "코카서스 산맥"],
    answerIndex: 2
  },
  {
    level: "middle_high",
    question: "지구 환경 보호를 위해 체결되었으며 지구 온난화 방지를 위한 국가별 온실가스 의무 감축을 명문화했던 1997년 최초의 국제 협약서는?",
    options: ["몬트리올 의정서", "교토 의정서", "런던 협약서", "파리 기후 평화 협정"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "과학 시험에서 양초에 불을 켜 가열할 때 고체인 촛농 왁스가 흐물흐물 투명한 촛농 액체로 흘러내리는 물리 상태의 성질 변화는?",
    options: ["액화", "융해 (Solid to Liquid)", "응고", "기화"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "미국의 사막 도시 라스베이거스 부근에 흐르는 강이자 서부 개척 시기 후버 댐을 건설하여 거대한 가뭄을 견디게 한 영양 풍부 구릉 강은?",
    options: ["미시시피 강", "새크라멘토 강", "콜로라도 강", "리오그란데 강"],
    answerIndex: 2
  },
  {
    level: "middle_high",
    question: "식물의 광합성 작용을 돕기 위해 엽록체 속에 풍부히 들어있으며 태양 관선을 주입하여 녹말과 산소를 만들어내는 녹색 색소는?",
    options: ["카로티노이드", "안토시아닌", "엽록소 (클로로필)", "피코빌린"],
    answerIndex: 2
  },
  {
    level: "middle_high",
    question: "대한민국 헌법의 기조이며 국민 누구나 평등하게 재판을 받고 주권을 지키며 투표에 참여할 권리를 가진다는 현대 민주주의의 꽃은?",
    options: ["참정권", "법치주의 및 주권재민", "일당 독재", "군주주의"],
    answerIndex: 1
  },
  // ==========================================
  // [NEW EXPANSION PACK] Levels: Kindergarten, Elementary, Middle/High (60개 추가)
  // ==========================================
  // 1. Kindergarten (20개 추가)
  {
    level: "kindergarten",
    question: "동화 속에서 물고기들과 재미있게 지내다가 아름다운 목소리를 주고 다리를 얻은 주인공은 누구일까요?",
    options: ["신데렐라", "라푼젤", "인어공주", "심청이"],
    answerIndex: 2
  },
  {
    level: "kindergarten",
    question: "우리가 맛있는 음식을 꼭꼭 씹어 먹을 수 있게 도와주는 입 속의 하얗고 단단한 친구는?",
    options: ["머리카락", "손톱", "이빨(치아)", "혓바닥"],
    answerIndex: 2
  },
  {
    level: "kindergarten",
    question: "개구리는 아기였을 때 물속에서 꼬리로 헤엄치며 살아요. 이 아기 개구리의 이름은 무엇일까요?",
    options: ["올챙이", "미꾸라지", "송사리", "달팽이"],
    answerIndex: 0
  },
  {
    level: "kindergarten",
    question: "하늘에 둥둥 떠 있는 무지개는 모두 몇 가지 예쁜 색깔로 이루어져 있을까요?",
    options: ["3가지", "5가지", "7가지", "10가지"],
    answerIndex: 2
  },
  {
    level: "kindergarten",
    question: "가을이 되면 초록색 나뭇잎들이 예쁜 빨간색이나 노란색으로 옷을 갈아입어요. 이 잎들을 무엇이라고 할까요?",
    options: ["단풍잎", "새싹", "꽃가루", "줄기"],
    answerIndex: 0
  },
  {
    level: "kindergarten",
    question: "맛있는 바나나와 새콤달콤한 파인애플은 주로 어떤 예쁜 색깔을 가지고 있을까요?",
    options: ["초록색", "노란색", "보라색", "하얀색"],
    answerIndex: 1
  },
  {
    level: "kindergarten",
    question: "매일 밤 우리가 침대에 누워 쿨쿨 잠을 잘 때, 하늘에 떠서 반짝반짝 빛나는 작은 친구들은?",
    options: ["구름", "해", "별", "안개"],
    answerIndex: 2
  },
  {
    level: "kindergarten",
    question: "동화 속에서 할아버지가 심은 아주 커다란 채소를 동물 친구들이 다 함께 힘을 합쳐 뽑아낸 것은 무엇일까요?",
    options: ["커다란 순무", "둥근 호박", "길쭉한 당근", "매운 고추"],
    answerIndex: 0
  },
  {
    level: "kindergarten",
    question: "겨울철 감기에 걸리지 않으려면 밖에 나갔다 들어와서 가장 먼저 해야 하는 일은?",
    options: ["장난감 놀이하기", "비누로 깨끗이 손 씻기", "텔레비전 보기", "과자 먹기"],
    answerIndex: 1
  },
  {
    level: "kindergarten",
    question: "목이 아주 길어서 하늘 높이 있는 초록색 나뭇잎을 냠냠 맛있게 먹는 동물은 누구일까요?",
    options: ["코끼리", "호랑이", "기린", "다람쥐"],
    answerIndex: 2
  },
  {
    level: "kindergarten",
    question: "하늘에서 주룩주룩 비가 내릴 때 머리가 젖지 않도록 활짝 펴서 쓰는 것은?",
    options: ["장갑", "우산", "안경", "모자"],
    answerIndex: 1
  },
  {
    level: "kindergarten",
    question: "‘어흥!’ 소리를 내며 숲속을 달리는 멋진 주황색 검은 줄무늬를 가진 동물 왕은 누구일까요?",
    options: ["토끼", "사슴", "호랑이", "판다"],
    answerIndex: 2
  },
  {
    level: "kindergarten",
    question: "바다에 살며 다리가 무려 10개나 있고, 세모 모양의 귀여운 머리를 가진 해양 생물은?",
    options: ["꽃게", "오징어", "해파리", "조개"],
    answerIndex: 1
  },
  {
    level: "kindergarten",
    question: "봄이 오면 따뜻한 땅속에서 꼬물꼬물 돋아나는 파릇파릇한 초록색 아기 식물은?",
    options: ["낙엽", "새싹", "열매", "꽃가루"],
    answerIndex: 1
  },
  {
    level: "kindergarten",
    question: "우리가 타고 다니는 노란색 유치원 버스나 아빠 차가 가다가 멈춰야 할 때, 신호등은 무슨 색 불이 켜질까요?",
    options: ["초록색 불", "노란색 불", "빨간색 불", "파란색 불"],
    answerIndex: 2
  },
  {
    level: "kindergarten",
    question: "새콤달콤 빨간색 몸통에 초록색 모자를 쓰고 있고, 겉에 깨처럼 작은 씨가 콕콕 박혀 있는 봄 과일은?",
    options: ["수박", "참외", "딸기", "포도"],
    answerIndex: 2
  },
  {
    level: "kindergarten",
    question: "바람이 쌩쌩 불 때 하늘 높이 실을 연결해서 둥둥 날리는 종이 장난감의 이름은?",
    options: ["연", "팽이", "딱지", "구슬"],
    answerIndex: 0
  },
  {
    level: "kindergarten",
    question: "귀가 아주 길쭉하고 깡총깡총 신나게 뛰어나니며 주황색 당근을 좋아하는 귀여운 동물은?",
    options: ["거북이", "토끼", "원숭이", "다람쥐"],
    answerIndex: 1
  },
  {
    level: "kindergarten",
    question: "우리가 머리를 빗을 때 사용하는 뾰족뾰족한 이빨이 달린 도구는 무엇일까요?",
    options: ["거울", "빗", "가위", "치약"],
    answerIndex: 1
  },
  {
    level: "kindergarten",
    question: "동화 속에서 늑대가 불어도 무너지지 않는 튼튼한 벽돌집을 지은 슬기로운 동물 형제는?",
    options: ["아기 돼지 삼형제 중 첫째", "아기 돼지 삼형제 중 둘째", "아기 돼지 삼형제 중 셋째", "미운 아기 오리"],
    answerIndex: 2
  },

  // 2. Elementary (20개 추가)
  {
    level: "elementary",
    question: "우리나라 역사상 영토를 만주 벌판까지 가장 넓게 넓혔던 고구려의 위대한 왕은 누구일까요?",
    options: ["동명성왕", "광개토대왕", "장수왕", "근초고왕"],
    answerIndex: 1
  },
  {
    level: "elementary",
    question: "낮에는 맑고 푸른 하늘이 보이지만, 해가 지고 밤이 되면 하늘이 어두워지는 이유는 지구가 어떻게 하기 때문일까요?",
    options: ["지구가 스스로 도는 자전 때문에", "지구가 태양 주위를 도는 공전 때문에", "달이 지구를 가려서", "구름이 많이 껴서"],
    answerIndex: 0
  },
  {
    level: "elementary",
    question: "물속에 사는 물고기들이 숨을 쉴 때 사용하는, 우리 인간의 폐(허파)와 같은 역할을 하는 호흡 기관은?",
    options: ["지느러미", "비늘", "아가미", "꼬리"],
    answerIndex: 2
  },
  {
    level: "elementary",
    question: "컴퓨터나 스마트폰 화면을 오래 보면 눈이 피로해져요. 이를 예방하기 위해 50분 화면을 본 후 몇 분 정도 쉬는 것이 좋을까요?",
    options: ["1분", "10분", "60분", "반나절"],
    answerIndex: 1
  },
  {
    level: "elementary",
    question: "조선 시대 과학자 장영실이 만든 세계 최초의 물시계로, 시간에 맞춰 스스로 종을 울리던 장치의 이름은?",
    options: ["혼천의", "앙부일구", "자격루", "측우기"],
    answerIndex: 2
  },
  {
    level: "elementary",
    question: "지구는 태양 주위를 한 바퀴 도는 데 1년(365일)이 걸립니다. 그렇다면 달이 지구 주위를 한 바퀴 도는 데는 약 며칠이 걸릴까요?",
    options: ["1일", "7일", "30일(한 달)", "365일"],
    answerIndex: 2
  },
  {
    level: "elementary",
    question: "식물의 초록색 잎이 햇빛을 받아 스스로 영양분을 만들어내는 놀라운 과학적 작용을 무엇이라고 할까요?",
    options: ["호흡 작용", "증산 작용", "광합성 작용", "소화 작용"],
    answerIndex: 2
  },
  {
    level: "elementary",
    question: "태극기의 하얀 바탕은 밝음과 순수, 그리고 전통적으로 평화를 사랑하는 우리의 어떤 민족성을 나타낼까요?",
    options: ["붉은 민족", "백의민족", "푸른 민족", "황색민족"],
    answerIndex: 1
  },
  {
    level: "elementary",
    question: "다음 중 전기가 잘 통하여 전선을 만드는 데 널리 사용되는 붉은 갈색의 금속 물질은 무엇일까요?",
    options: ["플라스틱", "유리", "구리", "고무"],
    answerIndex: 2
  },
  {
    level: "elementary",
    question: "삼국을 통일하는 데 큰 공을 세웠으며, 신라 최고의 무장으로 칭송받는 장군은 누구일까요?",
    options: ["계백 장군", "김유신 장군", "을지문덕 장군", "이순신 장군"],
    answerIndex: 1
  },
  {
    level: "elementary",
    question: "바닷물이 햇볕과 바람에 증발하여 짠맛이 나는 하얀 알갱이로 변한 조미료는 무엇일까요?",
    options: ["설탕", "소금", "밀가루", "고춧가루"],
    answerIndex: 1
  },
  {
    level: "elementary",
    question: "초등학교 수학에서 직사각형의 둘레 길이를 구하려면 가로 길이와 세로 길이를 더한 값에 몇 배를 해야 할까요?",
    options: ["1배", "2배", "3배", "4배"],
    answerIndex: 1
  },
  {
    level: "elementary",
    question: "겨울철에 하늘에서 차가운 물방울이 얼어 나풀나풀 춤추며 내려오는 아름다운 결정체는?",
    options: ["우박", "비", "안개", "눈(Snow)"],
    answerIndex: 3
  },
  {
    level: "elementary",
    question: "조선 시대 백성들의 억울함을 풀어주기 위해 대궐 밖에 매달아 두어 직접 칠 수 있게 했던 큰 북의 이름은?",
    options: ["신문고", "자격루", "편경", "축"],
    answerIndex: 0
  },
  {
    level: "elementary",
    question: "다음 중 뼈가 없는 말랑말랑한 몸을 가진 무척추동물에 속하는 생물은 무엇일까요?",
    options: ["금붕어", "개구리", "지렁이", "참새"],
    answerIndex: 2
  },
  {
    level: "elementary",
    question: "우리나라 국보 제31호이자 신라 시대 선덕여왕 때 세워진 동양에서 가장 오래된 천문 관측대의 이름은?",
    options: ["첨성대", "다보탑", "석가탑", "자격루"],
    answerIndex: 0
  },
  {
    level: "elementary",
    question: "공공장소에서 스마트폰을 사용하거나 동영상을 시청할 때 다른 사람에게 방해가 되지 않기 위해 반드시 착용해야 하는 도구는?",
    options: ["돋보기", "이어폰", "충전기", "보호필름"],
    answerIndex: 1
  },
  {
    level: "elementary",
    question: "우리가 버리는 재활용 쓰레기 중 페트병을 올바르게 분리수거할 때 가장 먼저 해야 하는 일은?",
    options: ["가위로 잘게 자르기", "내용물을 깨끗이 비우고 라벨 떼기", "물에 하루 동안 담가두기", "땅에 묻기"],
    answerIndex: 1
  },
  {
    level: "elementary",
    question: "우리 몸의 중심에서 콩닥콩닥 쉬지 않고 뛰며 온몸으로 붉은 피를 보내주는 소중한 기관은?",
    options: ["폐(허파)", "심장", "위장", "간장"],
    answerIndex: 1
  },
  {
    level: "elementary",
    question: "한글을 창제하여 발표한 날을 기념하고 한글의 우수성을 기리기 위해 제정된 우리나라의 국경일은?",
    options: ["삼일절", "제헌절", "한글날", "개천절"],
    answerIndex: 2
  },

  // 3. Middle/High (20개 추가)
  {
    level: "middle_high",
    question: "조선 정조 시기에 집대성된 실학자로, 민생 안정을 위한 '경세유표'와 '목민심서'를 저술한 인물은?",
    options: ["정약용", "이황", "이이", "유형원"],
    answerIndex: 0
  },
  {
    level: "middle_high",
    question: "지구의 대기권 중 지표면에서 가장 가까우며, 공기 분자가 가장 밀집해 있고 눈, 비, 바람 등의 기상 현상이 활발히 일어나는 구간은?",
    options: ["성층권", "대류권", "중간권", "열권"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "빛이 공기 중에서 물이나 유리 같은 다른 매질로 들어갈 때 경계면에서 진행 방향이 꺾이는 현상을 무엇이라고 할까요?",
    options: ["반사 현상", "굴절 현상", "회절 현상", "간섭 현상"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "모든 생명체의 설계도로 불리며, 부모의 유전 정보를 자손에게 고스란히 전달하는 이중 나선 구조 of 물질은?",
    options: ["DNA", "RNA", "아미노산", "탄수화물"],
    answerIndex: 0
  },
  {
    level: "middle_high",
    question: "1789년 프랑스 혁명 당시 전제 왕정을 무너뜨리고 인간의 자유와 평등을 천명하며 발표한 문서의 명칭은?",
    options: ["권리장전", "독립선언서", "인권선언(프랑스 인권 선언)", "마그나 카르타"],
    answerIndex: 2
  },
  {
    level: "middle_high",
    question: "경제학에서 어떤 선택을 하기 위해 포기해야 하는 다른 선택지 중 가장 가치가 큰 기회의 비용을 뜻하는 용어는?",
    options: ["매몰 비용", "고정 비용", "기회 비용", "가변 비용"],
    answerIndex: 2
  },
  {
    level: "middle_high",
    question: "화학 반응에서 자신은 변하지 않으면서 다른 물질들의 화학 반응 속도를 빠르게 하거나 느리게 해주는 매개 물질은?",
    options: ["용매", "용질", "촉매", "유화제"],
    answerIndex: 2
  },
  {
    level: "middle_high",
    question: "천문학에서 태양계 바깥의 거대한 가스와 먼지 구름이 모여 새로운 별이 탄생하는 성간 물질 무리를 무엇이라고 부를까요?",
    options: ["은하", "성운", "블랙홀", "초신성"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "체내 세포의 삼투압과 수분 균형을 조절하며, 신경 자극 전달에 필수적이지만 과다 섭취 시 고혈압을 유발할 수 있는 무기질 이온은?",
    options: ["칼슘 이온", "철 이온", "나트륨 이온", "아연 이온"],
    answerIndex: 2
  },
  {
    level: "middle_high",
    question: "영국의 극작가 셰익스피어의 4대 비극에 해당하지 않는 작품은 다음 중 무엇일까요?",
    options: ["햄릿", "오셀로", "로미오와 줄리엣", "리어왕"],
    answerIndex: 2
  },
  {
    level: "middle_high",
    question: "금속 원소들이 겉불꽃에 닿았을 때 고유한 색을 나타내는 불꽃 반응 중, 나트륨(Na) 원소가 내는 대표적인 색깔은?",
    options: ["빨간색", "노란색", "보라색", "청록색"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "지구의 자전축이 23.5도 기울어진 채 태양 주위를 공전함으로써 지구 상에 나타나는 대표적인 변화 현상은?",
    options: ["하루 24시간의 변화", "조석 간만의 차 변화", "계절의 변화", "지진과 화산의 주기적 변화"],
    answerIndex: 2
  },
  {
    level: "middle_high",
    question: "1919년 일제 강점기 시절 한반도 전역에서 일어난 민족 최대 규모의 평화적 독립 만세 운동은?",
    options: ["6·10 만세운동", "광주 학생 독립 운동", "3·1 운동", "갑신정변"],
    answerIndex: 2
  },
  {
    level: "middle_high",
    question: "컴퓨터나 모바일 기기에서 전원이 꺼지면 저장되어 있던 데이터가 모두 날아가는 대표적인 휘발성 메모리 장치는?",
    options: ["ROM", "RAM", "SSD", "HDD"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "물질을 이루는 가장 작은 화학적 기본 단위이자 원자핵과 전자로 구성되어 전기적으로 중성을 띠는 입자는?",
    options: ["분자", "원자", "원소", "화합물"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "인류 역사상 최초로 인공위성을 발사하여 우주 시대를 열었던 1957년 소련의 인공위성 이름은?",
    options: ["스푸트니크 1호", "아폴로 11호", "보이저 1호", "허블 우주 망원경"],
    answerIndex: 0
  },
  {
    level: "middle_high",
    question: "철학자 소크라테스가 상대방의 논리적 모순을 이끌어내어 스스로 무지를 깨닫게 하던 대화 기법을 무엇이라고 할까요?",
    options: ["산파술(문답법)", "변증법", "실존주의", "공리주의"],
    answerIndex: 0
  },
  {
    level: "middle_high",
    question: "생태계 내에서 유기물을 직접 합성하지 못하고 다른 생물을 섭취하여 에너지를 얻는 동물 무리를 지칭하는 생태학 용어는?",
    options: ["생산자", "소비자", "분해자", "포식자"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "우리가 사는 지구의 동쪽 끝 독도 주변 바다 밑바닥에 고체 상태로 매장되어 있어 미래의 청정 에너지원으로 꼽히는 자원은?",
    options: ["석탄", "메탄하이드레이트(가스 하이드레이트)", "우라늄", "셰일 가스"],
    answerIndex: 1
  },
  {
    level: "middle_high",
    question: "대한민국 헌법 제1조 제2항에 명시된 내용으로, 대한민국의 주권은 누구에게 있을까요?",
    options: ["대통령", "국회의원", "국민", "법관"],
    answerIndex: 2
  }
];

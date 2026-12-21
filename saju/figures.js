// ===== 위인 목록 =====
// date는 양력(그레고리력) 기준이에요. 출생 시각은 대부분 알려지지 않아서 날짜만 써요.
// 145명 모두 2026-12-21에 위키데이터 생년월일과 대조했어요 (차이 나는 2명은 아래에 이유를 적어 둠).
// 새 인물을 추가할 때는 날짜가 확실한지 꼭 확인하세요.
// wiki: 영어 위키백과 문서 제목이에요. 결과 화면 사진을 여기서 불러와요. (없으면 이름 첫 글자로 표시돼요)
// 옛 러시아·영국 인물처럼 다른 달력(율리우스력)으로 기록된 경우, 양력으로 바꾼 날짜를 넣어야 해요.
const FIGURES = [
  // 과학
  { name: "알베르트 아인슈타인", wiki: "Albert Einstein", field: "과학", date: "1879-03-14", desc: "상대성이론을 만든 물리학자" },
  { name: "마리 퀴리", wiki: "Marie Curie", field: "과학", date: "1867-11-07", desc: "노벨상을 두 번 받은 방사능 연구자" },
  { name: "아이작 뉴턴", wiki: "Isaac Newton", field: "과학", date: "1643-01-04", desc: "만유인력과 미적분의 아버지" },
  { name: "찰스 다윈", wiki: "Charles Darwin", field: "과학", date: "1809-02-12", desc: "진화론을 세운 박물학자" },
  { name: "니콜라 테슬라", wiki: "Nikola Tesla", field: "과학", date: "1856-07-10", desc: "교류 전기를 연 발명가" },
  { name: "토머스 에디슨", wiki: "Thomas Edison", field: "과학", date: "1847-02-11", desc: "전구와 축음기의 발명가" },
  { name: "스티븐 호킹", wiki: "Stephen Hawking", field: "과학", date: "1942-01-08", desc: "블랙홀을 연구한 우주물리학자" },
  { name: "앨런 튜링", wiki: "Alan Turing", field: "과학", date: "1912-06-23", desc: "컴퓨터 과학의 아버지" },
  { name: "리처드 파인만", wiki: "Richard Feynman", field: "과학", date: "1918-05-11", desc: "장난기 많은 천재 물리학자" },
  { name: "에이다 러브레이스", wiki: "Ada Lovelace", field: "과학", date: "1815-12-10", desc: "세계 최초의 프로그래머" },
  { name: "칼 세이건", wiki: "Carl Sagan", field: "과학", date: "1934-11-09", desc: "『코스모스』의 천문학자" },
  { name: "로절린드 프랭클린", wiki: "Rosalind Franklin", field: "과학", date: "1920-07-25", desc: "DNA 구조를 사진으로 밝힌 과학자" },

  // 음악
  { name: "볼프강 아마데우스 모차르트", wiki: "Wolfgang Amadeus Mozart", field: "음악", date: "1756-01-27", desc: "천재 작곡가" },
  { name: "요한 제바스티안 바흐", wiki: "Johann Sebastian Bach", field: "음악", date: "1685-03-31", desc: "음악의 아버지" },
  { name: "표트르 차이콥스키", wiki: "Pyotr Ilyich Tchaikovsky", field: "음악", date: "1840-05-07", desc: "『백조의 호수』 작곡가" },
  { name: "마이클 잭슨", wiki: "Michael Jackson", field: "음악", date: "1958-08-29", desc: "팝의 황제" },
  { name: "존 레논", wiki: "John Lennon", field: "음악", date: "1940-10-09", desc: "비틀스의 멤버" },
  { name: "프레디 머큐리", wiki: "Freddie Mercury", field: "음악", date: "1946-09-05", desc: "퀸의 보컬" },
  { name: "엘비스 프레슬리", wiki: "Elvis Presley", field: "음악", date: "1935-01-08", desc: "로큰롤의 제왕" },

  // 미술
  { name: "빈센트 반 고흐", wiki: "Vincent van Gogh", field: "미술", date: "1853-03-30", desc: "『별이 빛나는 밤』의 화가" },
  { name: "파블로 피카소", wiki: "Pablo Picasso", field: "미술", date: "1881-10-25", desc: "입체파를 연 화가" },
  { name: "프리다 칼로", wiki: "Frida Kahlo", field: "미술", date: "1907-07-06", desc: "강렬한 자화상의 화가" },
  { name: "클로드 모네", wiki: "Claude Monet", field: "미술", date: "1840-11-14", desc: "인상주의를 이끈 화가" },
  { name: "백남준", wiki: "Nam June Paik", field: "미술", date: "1932-07-20", desc: "비디오 아트의 창시자" },

  // 영화·만화
  { name: "월트 디즈니", wiki: "Walt Disney", field: "영화", date: "1901-12-05", desc: "미키 마우스와 디즈니의 창업자" },
  { name: "찰리 채플린", wiki: "Charlie Chaplin", field: "영화", date: "1889-04-16", desc: "무성영화의 희극왕" },
  { name: "오드리 헵번", wiki: "Audrey Hepburn", field: "영화", date: "1929-05-04", desc: "『로마의 휴일』 배우" },
  { name: "마릴린 먼로", wiki: "Marilyn Monroe", field: "영화", date: "1926-06-01", desc: "할리우드의 아이콘" },
  { name: "이소룡", wiki: "Bruce Lee", field: "영화", date: "1940-11-27", desc: "무술 영화의 전설" },
  { name: "구로사와 아키라", wiki: "Akira Kurosawa", field: "영화", date: "1910-03-23", desc: "『7인의 사무라이』 감독" },
  { name: "데즈카 오사무", wiki: "Osamu Tezuka", field: "영화", date: "1928-11-03", desc: "『아톰』의 만화가" },

  // 문학
  { name: "어니스트 헤밍웨이", wiki: "Ernest Hemingway", field: "문학", date: "1899-07-21", desc: "『노인과 바다』 작가" },
  { name: "레프 톨스토이", wiki: "Leo Tolstoy", field: "문학", date: "1828-09-09", desc: "『전쟁과 평화』 작가" },
  { name: "표도르 도스토옙스키", wiki: "Fyodor Dostoevsky", field: "문학", date: "1821-11-11", desc: "『죄와 벌』 작가" },
  { name: "프란츠 카프카", wiki: "Franz Kafka", field: "문학", date: "1883-07-03", desc: "『변신』 작가" },
  { name: "J. R. R. 톨킨", wiki: "J. R. R. Tolkien", field: "문학", date: "1892-01-03", desc: "『반지의 제왕』 작가" },
  { name: "애거사 크리스티", wiki: "Agatha Christie", field: "문학", date: "1890-09-15", desc: "추리소설의 여왕" },
  { name: "마크 트웨인", wiki: "Mark Twain", field: "문학", date: "1835-11-30", desc: "『톰 소여의 모험』 작가" },
  { name: "빅토르 위고", wiki: "Victor Hugo", field: "문학", date: "1802-02-26", desc: "『레 미제라블』 작가" },
  { name: "제인 오스틴", wiki: "Jane Austen", field: "문학", date: "1775-12-16", desc: "『오만과 편견』 작가" },
  { name: "한스 크리스티안 안데르센", wiki: "Hans Christian Andersen", field: "문학", date: "1805-04-02", desc: "동화의 아버지" },
  { name: "앙투안 드 생텍쥐페리", wiki: "Antoine de Saint-Exupéry", field: "문학", date: "1900-06-29", desc: "『어린 왕자』 작가" },
  { name: "조지 오웰", wiki: "George Orwell", field: "문학", date: "1903-06-25", desc: "『1984』 작가" },
  { name: "윤동주", wiki: "Yun Dong-ju", field: "문학", date: "1917-12-30", desc: "『서시』의 시인" },
  // 이상: 음력 1910-08-20 → 양력 1910-09-23 (위키데이터는 음력 날짜를 양력처럼 적어 둠)
  { name: "이상", wiki: "Yi Sang", field: "문학", date: "1910-09-23", desc: "『날개』의 천재 작가" },
  { name: "방정환", wiki: "Bang Jeong-hwan", field: "문학", date: "1899-11-09", desc: "어린이날을 만든 아동문학가" },
  { name: "루쉰", wiki: "Lu Xun", field: "문학", date: "1881-09-25", desc: "『아Q정전』 작가" },

  // 역사
  { name: "나폴레옹 보나파르트", wiki: "Napoleon", field: "역사", date: "1769-08-15", desc: "프랑스의 황제" },
  { name: "에이브러햄 링컨", wiki: "Abraham Lincoln", field: "역사", date: "1809-02-12", desc: "노예 해방을 이끈 미국 대통령" },
  { name: "조지 워싱턴", wiki: "George Washington", field: "역사", date: "1732-02-22", desc: "미국의 초대 대통령" },
  { name: "마하트마 간디", wiki: "Mahatma Gandhi", field: "역사", date: "1869-10-02", desc: "비폭력 독립운동의 상징" },
  { name: "마틴 루서 킹", wiki: "Martin Luther King Jr.", field: "역사", date: "1929-01-15", desc: "『나에게는 꿈이 있습니다』의 인권운동가" },
  { name: "넬슨 만델라", wiki: "Nelson Mandela", field: "역사", date: "1918-07-18", desc: "남아공 최초의 흑인 대통령" },
  { name: "윈스턴 처칠", wiki: "Winston Churchill", field: "역사", date: "1874-11-30", desc: "2차 대전의 영국 총리" },
  { name: "빅토리아 여왕", wiki: "Queen Victoria", field: "역사", date: "1819-05-24", desc: "대영제국 전성기의 여왕" },
  { name: "존 F. 케네디", wiki: "John F. Kennedy", field: "역사", date: "1917-05-29", desc: "미국의 35대 대통령" },
  { name: "프랭클린 루스벨트", wiki: "Franklin D. Roosevelt", field: "역사", date: "1882-01-30", desc: "뉴딜 정책의 미국 대통령" },
  { name: "쑨원", wiki: "Sun Yat-sen", field: "역사", date: "1866-11-12", desc: "중국 근대 혁명의 아버지" },
  { name: "마더 테레사", wiki: "Mother Teresa", field: "역사", date: "1910-08-26", desc: "가난한 이들을 돌본 수녀" },
  { name: "헬렌 켈러", wiki: "Helen Keller", field: "역사", date: "1880-06-27", desc: "장애를 넘어선 작가이자 운동가" },
  { name: "플로렌스 나이팅게일", wiki: "Florence Nightingale", field: "역사", date: "1820-05-12", desc: "근대 간호의 어머니" },
  { name: "안네 프랑크", wiki: "Anne Frank", field: "역사", date: "1929-06-12", desc: "『안네의 일기』를 남긴 소녀" },
  { name: "이태석 신부", wiki: "John Lee Tae-seok", field: "역사", date: "1962-09-19", desc: "남수단의 '울지마 톤즈' 신부" },

  // 독립운동
  { name: "김구", wiki: "Kim Ku", field: "독립운동", date: "1876-08-29", desc: "대한민국 임시정부 주석" },
  { name: "안중근", wiki: "An Jung-geun", field: "독립운동", date: "1879-09-02", desc: "하얼빈 의거의 독립운동가" },
  { name: "안창호", wiki: "Ahn Changho", field: "독립운동", date: "1878-11-09", desc: "교육으로 나라를 세우려 한 도산" },
  { name: "윤봉길", wiki: "Yun Bong-gil", field: "독립운동", date: "1908-06-21", desc: "훙커우 공원 의거의 독립운동가" },
  // 유관순: 음력 1902-11-17 → 양력 1902-12-16 (위키데이터는 12-17로 하루 다름)
  { name: "유관순", wiki: "Yu Gwan-sun", field: "독립운동", date: "1902-12-16", desc: "3·1 운동의 상징" },

  // 탐험
  { name: "아멜리아 에어하트", wiki: "Amelia Earhart", field: "탐험", date: "1897-07-24", desc: "대서양을 단독 비행한 조종사" },
  { name: "닐 암스트롱", wiki: "Neil Armstrong", field: "탐험", date: "1930-08-05", desc: "달에 첫발을 디딘 우주인" },
  { name: "유리 가가린", wiki: "Yuri Gagarin", field: "탐험", date: "1934-03-09", desc: "인류 최초의 우주인" },

  // 사업
  { name: "스티브 잡스", wiki: "Steve Jobs", field: "사업", date: "1955-02-24", desc: "애플의 창업자" },
  { name: "헨리 포드", wiki: "Henry Ford", field: "사업", date: "1863-07-30", desc: "자동차 대량생산을 연 기업가" },
  { name: "코코 샤넬", wiki: "Coco Chanel", field: "사업", date: "1883-08-19", desc: "샤넬의 디자이너" },
  { name: "정주영", wiki: "Chung Ju-yung", field: "사업", date: "1915-11-25", desc: "현대그룹 창업자" },
  { name: "이건희", wiki: "Lee Kun-hee", field: "사업", date: "1942-01-09", desc: "삼성을 세계적 기업으로 키운 회장" },

  // 사상
  { name: "프리드리히 니체", wiki: "Friedrich Nietzsche", field: "사상", date: "1844-10-15", desc: "『차라투스트라는 이렇게 말했다』의 철학자" },
  { name: "카를 마르크스", wiki: "Karl Marx", field: "사상", date: "1818-05-05", desc: "『자본론』의 사상가" },
  { name: "지그문트 프로이트", wiki: "Sigmund Freud", field: "사상", date: "1856-05-06", desc: "정신분석학의 창시자" },
  { name: "이마누엘 칸트", wiki: "Immanuel Kant", field: "사상", date: "1724-04-22", desc: "『순수이성비판』의 철학자" },

  // 스포츠
  { name: "무하마드 알리", wiki: "Muhammad Ali", field: "스포츠", date: "1942-01-17", desc: "나비처럼 날아 벌처럼 쏜 복서" },
  { name: "펠레", wiki: "Pelé", field: "스포츠", date: "1940-10-23", desc: "축구의 황제" },
  { name: "디에고 마라도나", wiki: "Diego Maradona", field: "스포츠", date: "1960-10-30", desc: "신의 손의 축구 선수" },
  { name: "코비 브라이언트", wiki: "Kobe Bryant", field: "스포츠", date: "1978-08-23", desc: "블랙 맘바의 농구 선수" },
];

// ===== 현재 유명인 목록 =====
// 공개된 생년월일 기준이에요. 형식은 위인 목록과 같아요.
const CELEBS = [
  // 음악
  { name: "RM", wiki: "RM (rapper)", field: "음악", date: "1994-09-12", desc: "BTS 리더" },
  { name: "진", wiki: "Jin (singer)", field: "음악", date: "1992-12-04", desc: "BTS" },
  { name: "슈가", wiki: "Suga (rapper)", field: "음악", date: "1993-03-09", desc: "BTS" },
  { name: "제이홉", wiki: "J-Hope", field: "음악", date: "1994-02-18", desc: "BTS" },
  { name: "지민", wiki: "Jimin", field: "음악", date: "1995-10-13", desc: "BTS" },
  { name: "뷔", wiki: "V (singer)", field: "음악", date: "1995-12-30", desc: "BTS" },
  { name: "정국", wiki: "Jungkook", field: "음악", date: "1997-09-01", desc: "BTS" },
  { name: "지수", wiki: "Jisoo", field: "음악", date: "1995-01-03", desc: "블랙핑크" },
  { name: "제니", wiki: "Jennie (singer)", field: "음악", date: "1996-01-16", desc: "블랙핑크" },
  { name: "로제", wiki: "Rosé (singer)", field: "음악", date: "1997-02-11", desc: "블랙핑크" },
  { name: "리사", wiki: "Lisa (rapper)", field: "음악", date: "1997-03-27", desc: "블랙핑크" },
  { name: "아이유", wiki: "IU (singer)", field: "음악", date: "1993-05-16", desc: "가수이자 배우" },
  { name: "임영웅", wiki: "Lim Young-woong", field: "음악", date: "1991-06-16", desc: "트로트 가수" },
  { name: "조성진", wiki: "Seong-Jin Cho", field: "음악", date: "1994-05-28", desc: "쇼팽 콩쿠르 우승 피아니스트" },
  { name: "임윤찬", wiki: "Yunchan Lim", field: "음악", date: "2004-03-20", desc: "반 클라이번 콩쿠르 우승 피아니스트" },
  { name: "테일러 스위프트", wiki: "Taylor Swift", field: "음악", date: "1989-12-13", desc: "싱어송라이터" },
  { name: "비욘세", wiki: "Beyoncé", field: "음악", date: "1981-09-04", desc: "팝 디바" },
  { name: "빌리 아일리시", wiki: "Billie Eilish", field: "음악", date: "2001-12-18", desc: "싱어송라이터" },
  { name: "아리아나 그란데", wiki: "Ariana Grande", field: "음악", date: "1993-06-26", desc: "팝 가수" },
  { name: "에드 시런", wiki: "Ed Sheeran", field: "음악", date: "1991-02-17", desc: "싱어송라이터" },
  { name: "브루노 마스", wiki: "Bruno Mars", field: "음악", date: "1985-10-08", desc: "팝 가수" },
  { name: "저스틴 비버", wiki: "Justin Bieber", field: "음악", date: "1994-03-01", desc: "팝 가수" },

  // 영화·방송
  { name: "봉준호", wiki: "Bong Joon Ho", field: "영화", date: "1969-09-14", desc: "『기생충』 감독" },
  { name: "박찬욱", wiki: "Park Chan-wook", field: "영화", date: "1963-08-23", desc: "『올드보이』 감독" },
  { name: "송강호", wiki: "Song Kang-ho", field: "영화", date: "1967-01-17", desc: "배우" },
  { name: "윤여정", wiki: "Youn Yuh-jung", field: "영화", date: "1947-06-19", desc: "아카데미 수상 배우" },
  { name: "이정재", wiki: "Lee Jung-jae", field: "영화", date: "1972-12-15", desc: "『오징어 게임』 배우" },
  { name: "공유", wiki: "Gong Yoo", field: "영화", date: "1979-07-10", desc: "배우" },
  { name: "마동석", wiki: "Ma Dong-seok", field: "영화", date: "1971-03-01", desc: "배우" },
  { name: "유재석", wiki: "Yoo Jae-suk", field: "방송", date: "1972-08-14", desc: "국민 MC" },
  { name: "백종원", wiki: "Paik Jong-won", field: "방송", date: "1966-09-04", desc: "요리 연구가이자 사업가" },
  { name: "레오나르도 디카프리오", wiki: "Leonardo DiCaprio", field: "영화", date: "1974-11-11", desc: "배우" },
  { name: "톰 크루즈", wiki: "Tom Cruise", field: "영화", date: "1962-07-03", desc: "『미션 임파서블』 배우" },
  { name: "키아누 리브스", wiki: "Keanu Reeves", field: "영화", date: "1964-09-02", desc: "『매트릭스』 배우" },
  { name: "엠마 왓슨", wiki: "Emma Watson", field: "영화", date: "1990-04-15", desc: "『해리 포터』 배우" },
  { name: "톰 홀랜드", wiki: "Tom Holland", field: "영화", date: "1996-06-01", desc: "『스파이더맨』 배우" },
  { name: "티모시 샬라메", wiki: "Timothée Chalamet", field: "영화", date: "1995-12-27", desc: "『듄』 배우" },
  { name: "스티븐 스필버그", wiki: "Steven Spielberg", field: "영화", date: "1946-12-18", desc: "『E.T.』 감독" },
  { name: "미야자키 하야오", wiki: "Hayao Miyazaki", field: "영화", date: "1941-01-05", desc: "지브리 애니메이션 감독" },
  { name: "오프라 윈프리", wiki: "Oprah Winfrey", field: "방송", date: "1954-01-29", desc: "토크쇼의 여왕" },

  // 스포츠
  { name: "손흥민", wiki: "Son Heung-min", field: "스포츠", date: "1992-07-08", desc: "축구 선수" },
  { name: "이강인", wiki: "Lee Kang-in", field: "스포츠", date: "2001-02-19", desc: "축구 선수" },
  { name: "박지성", wiki: "Park Ji-sung", field: "스포츠", date: "1981-02-25", desc: "전 축구 국가대표 주장" },
  { name: "김연아", wiki: "Kim Yuna", field: "스포츠", date: "1990-09-05", desc: "피겨 여왕" },
  { name: "김연경", wiki: "Kim Yeon-koung", field: "스포츠", date: "1988-02-26", desc: "배구 선수" },
  { name: "류현진", wiki: "Ryu Hyun-jin", field: "스포츠", date: "1987-03-25", desc: "야구 선수" },
  { name: "페이커", wiki: "Faker (gamer)", field: "스포츠", date: "1996-05-07", desc: "리그 오브 레전드 프로게이머" },
  { name: "리오넬 메시", wiki: "Lionel Messi", field: "스포츠", date: "1987-06-24", desc: "축구 선수" },
  { name: "크리스티아누 호날두", wiki: "Cristiano Ronaldo", field: "스포츠", date: "1985-02-05", desc: "축구 선수" },
  { name: "오타니 쇼헤이", wiki: "Shohei Ohtani", field: "스포츠", date: "1994-07-05", desc: "투타 겸업 야구 선수" },
  { name: "르브론 제임스", wiki: "LeBron James", field: "스포츠", date: "1984-12-30", desc: "농구 선수" },
  { name: "로저 페더러", wiki: "Roger Federer", field: "스포츠", date: "1981-08-08", desc: "테니스 선수" },
  { name: "우사인 볼트", wiki: "Usain Bolt", field: "스포츠", date: "1986-08-21", desc: "가장 빠른 사나이" },

  // 사업·기술
  { name: "일론 머스크", wiki: "Elon Musk", field: "사업", date: "1971-06-28", desc: "테슬라·스페이스X CEO" },
  { name: "빌 게이츠", wiki: "Bill Gates", field: "사업", date: "1955-10-28", desc: "마이크로소프트 창업자" },
  { name: "마크 저커버그", wiki: "Mark Zuckerberg", field: "사업", date: "1984-05-14", desc: "메타 창업자" },
  { name: "제프 베이조스", wiki: "Jeff Bezos", field: "사업", date: "1964-01-12", desc: "아마존 창업자" },
  { name: "젠슨 황", wiki: "Jensen Huang", field: "사업", date: "1963-02-17", desc: "엔비디아 창업자" },
  { name: "샘 올트먼", wiki: "Sam Altman", field: "사업", date: "1985-04-22", desc: "오픈AI CEO" },

  // 문학
  { name: "한강", wiki: "Han Kang", field: "문학", date: "1970-11-27", desc: "노벨문학상 작가" },
  { name: "J. K. 롤링", wiki: "J. K. Rowling", field: "문학", date: "1965-07-31", desc: "『해리 포터』 작가" },
];

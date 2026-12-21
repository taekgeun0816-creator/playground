// ===== 위인 목록 =====
// date는 양력(그레고리력) 기준이에요. 출생 시각은 대부분 알려지지 않아서 날짜만 써요.
// 316명 모두 2026-12-21에 위키데이터·위키백과 생년월일과 대조했어요 (차이 나는 경우는 그 줄 위에 이유를 적어 둠).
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

  // ----- 2026-12-21 추가 (82명) -----
  // 과학
  { name: "루이 파스퇴르", wiki: "Louis Pasteur", field: "과학", date: "1822-12-27", desc: "백신과 저온 살균법을 만든 미생물학자" },
  { name: "그레고어 멘델", wiki: "Gregor Mendel", field: "과학", date: "1822-07-20", desc: "유전 법칙을 발견한 수도사" },
  { name: "마이클 패러데이", wiki: "Michael Faraday", field: "과학", date: "1791-09-22", desc: "전자기 유도를 발견한 과학자" },
  { name: "알렉산더 그레이엄 벨", wiki: "Alexander Graham Bell", field: "과학", date: "1847-03-03", desc: "전화기의 발명가" },
  { name: "알프레드 노벨", wiki: "Alfred Nobel", field: "과학", date: "1833-10-21", desc: "다이너마이트 발명가, 노벨상 창시자" },
  { name: "드미트리 멘델레예프", wiki: "Dmitri Mendeleev", field: "과학", date: "1834-02-08", desc: "주기율표를 만든 화학자" },
  { name: "레이철 카슨", wiki: "Rachel Carson", field: "과학", date: "1907-05-27", desc: "『침묵의 봄』의 생물학자" },
  { name: "그레이스 호퍼", wiki: "Grace Hopper", field: "과학", date: "1906-12-09", desc: "컴파일러를 만든 컴퓨터 과학자" },
  { name: "로버트 오펜하이머", wiki: "J. Robert Oppenheimer", field: "과학", date: "1904-04-22", desc: "원자폭탄 개발을 이끈 물리학자" },
  { name: "알렉산더 플레밍", wiki: "Alexander Fleming", field: "과학", date: "1881-08-06", desc: "페니실린을 발견한 의학자" },
  { name: "스리니바사 라마누잔", wiki: "Srinivasa Ramanujan", field: "과학", date: "1887-12-22", desc: "독학한 천재 수학자" },
  { name: "벤저민 프랭클린", wiki: "Benjamin Franklin", field: "과학", date: "1706-01-17", desc: "피뢰침 발명가, 미국 건국의 아버지" },
  { name: "우장춘", wiki: "Woo Jang-choon", field: "과학", date: "1898-04-08", desc: "한국 육종학의 아버지" },

  // 음악
  { name: "프란츠 슈베르트", wiki: "Franz Schubert", field: "음악", date: "1797-01-31", desc: "가곡의 왕" },
  { name: "안토니오 비발디", wiki: "Antonio Vivaldi", field: "음악", date: "1678-03-04", desc: "『사계』 작곡가" },
  { name: "요하네스 브람스", wiki: "Johannes Brahms", field: "음악", date: "1833-05-07", desc: "독일 낭만주의 작곡가" },
  { name: "프란츠 리스트", wiki: "Franz Liszt", field: "음악", date: "1811-10-22", desc: "피아노의 왕" },
  { name: "밥 말리", wiki: "Bob Marley", field: "음악", date: "1945-02-06", desc: "레게의 전설" },
  { name: "커트 코베인", wiki: "Kurt Cobain", field: "음악", date: "1967-02-20", desc: "너바나의 보컬" },
  { name: "휘트니 휴스턴", wiki: "Whitney Houston", field: "음악", date: "1963-08-09", desc: "『I Will Always Love You』의 디바" },
  { name: "데이비드 보위", wiki: "David Bowie", field: "음악", date: "1947-01-08", desc: "변신의 록스타" },
  { name: "루이 암스트롱", wiki: "Louis Armstrong", field: "음악", date: "1901-08-04", desc: "재즈 트럼펫의 전설" },
  { name: "윤이상", wiki: "Isang Yun", field: "음악", date: "1917-09-17", desc: "세계적인 현대음악 작곡가" },
  { name: "김광석", wiki: "Kim Kwang-seok", field: "음악", date: "1964-01-22", desc: "『서른 즈음에』의 가수" },
  { name: "신해철", wiki: "Shin Hae-chul", field: "음악", date: "1968-05-06", desc: "마왕이라 불린 음악가" },

  // 미술
  { name: "렘브란트", wiki: "Rembrandt", field: "미술", date: "1606-07-15", desc: "빛의 화가" },
  { name: "구스타프 클림트", wiki: "Gustav Klimt", field: "미술", date: "1862-07-14", desc: "『키스』의 화가" },
  { name: "살바도르 달리", wiki: "Salvador Dalí", field: "미술", date: "1904-05-11", desc: "녹아내리는 시계의 초현실주의 화가" },
  { name: "앤디 워홀", wiki: "Andy Warhol", field: "미술", date: "1928-08-06", desc: "팝 아트의 아이콘" },
  { name: "앙리 마티스", wiki: "Henri Matisse", field: "미술", date: "1869-12-31", desc: "색채의 마술사" },
  { name: "오귀스트 로댕", wiki: "Auguste Rodin", field: "미술", date: "1840-11-12", desc: "『생각하는 사람』의 조각가" },
  { name: "에드바르 뭉크", wiki: "Edvard Munch", field: "미술", date: "1863-12-12", desc: "『절규』의 화가" },
  // 나혜석: 위키데이터(1896-04-18)는 음력 날짜를 양력처럼 적은 것 같아요. 음력 3/16 → 양력 4/28 (위키백과와 같음)
  { name: "나혜석", wiki: "Na Hye-sok", field: "미술", date: "1896-04-28", desc: "한국 최초의 여성 서양화가" },
  { name: "박수근", wiki: "Park Su-geun", field: "미술", date: "1914-02-21", desc: "서민의 삶을 그린 화가" },

  // 영화
  { name: "앨프리드 히치콕", wiki: "Alfred Hitchcock", field: "영화", date: "1899-08-13", desc: "서스펜스의 거장" },
  { name: "스탠리 큐브릭", wiki: "Stanley Kubrick", field: "영화", date: "1928-07-26", desc: "『2001 스페이스 오디세이』 감독" },
  { name: "히스 레저", wiki: "Heath Ledger", field: "영화", date: "1979-04-04", desc: "『다크 나이트』 조커 배우" },
  { name: "로빈 윌리엄스", wiki: "Robin Williams", field: "영화", date: "1951-07-21", desc: "『죽은 시인의 사회』 배우" },
  { name: "제임스 딘", wiki: "James Dean", field: "영화", date: "1931-02-08", desc: "『이유 없는 반항』의 청춘 스타" },
  { name: "그레이스 켈리", wiki: "Grace Kelly", field: "영화", date: "1929-11-12", desc: "배우에서 모나코 왕비로" },
  { name: "장국영", wiki: "Leslie Cheung", field: "영화", date: "1956-09-12", desc: "『패왕별희』 배우" },

  // 문학
  { name: "요한 볼프강 폰 괴테", wiki: "Johann Wolfgang von Goethe", field: "문학", date: "1749-08-28", desc: "『파우스트』 작가" },
  { name: "찰스 디킨스", wiki: "Charles Dickens", field: "문학", date: "1812-02-07", desc: "『크리스마스 캐럴』 작가" },
  { name: "오스카 와일드", wiki: "Oscar Wilde", field: "문학", date: "1854-10-16", desc: "『행복한 왕자』 작가" },
  { name: "에드거 앨런 포", wiki: "Edgar Allan Poe", field: "문학", date: "1809-01-19", desc: "추리소설을 연 작가" },
  { name: "버지니아 울프", wiki: "Virginia Woolf", field: "문학", date: "1882-01-25", desc: "『자기만의 방』 작가" },
  { name: "알베르 카뮈", wiki: "Albert Camus", field: "문학", date: "1913-11-07", desc: "『이방인』 작가" },
  { name: "헤르만 헤세", wiki: "Hermann Hesse", field: "문학", date: "1877-07-02", desc: "『데미안』 작가" },
  { name: "루이스 캐럴", wiki: "Lewis Carroll", field: "문학", date: "1832-01-27", desc: "『이상한 나라의 앨리스』 작가" },
  { name: "쥘 베른", wiki: "Jules Verne", field: "문학", date: "1828-02-08", desc: "『해저 2만 리』 작가" },
  { name: "아서 코넌 도일", wiki: "Arthur Conan Doyle", field: "문학", date: "1859-05-22", desc: "셜록 홈스의 작가" },
  { name: "박완서", wiki: "Park Wan-suh", field: "문학", date: "1931-10-20", desc: "『그 많던 싱아는 누가 다 먹었을까』 작가" },
  { name: "황순원", wiki: "Hwang Sun-won", field: "문학", date: "1915-03-26", desc: "『소나기』 작가" },
  { name: "백석", wiki: "Baek Seok", field: "문학", date: "1912-07-01", desc: "『나와 나타샤와 흰 당나귀』의 시인" },

  // 역사
  { name: "엘리자베스 2세", wiki: "Elizabeth II", field: "역사", date: "1926-04-21", desc: "70년을 다스린 영국 여왕" },
  { name: "다이애나 왕세자비", wiki: "Diana, Princess of Wales", field: "역사", date: "1961-07-01", desc: "국민의 왕세자비" },
  { name: "미하일 고르바초프", wiki: "Mikhail Gorbachev", field: "역사", date: "1931-03-02", desc: "냉전을 끝낸 소련 지도자" },
  { name: "오토 폰 비스마르크", wiki: "Otto von Bismarck", field: "역사", date: "1815-04-01", desc: "독일을 통일한 철혈 재상" },
  { name: "로자 파크스", wiki: "Rosa Parks", field: "역사", date: "1913-02-04", desc: "버스 좌석 양보를 거부한 인권운동가" },
  { name: "알베르트 슈바이처", wiki: "Albert Schweitzer", field: "역사", date: "1875-01-14", desc: "아프리카의 성자라 불린 의사" },
  { name: "프란치스코 교황", wiki: "Pope Francis", field: "역사", date: "1936-12-17", desc: "첫 남미 출신 교황" },
  { name: "예카테리나 2세", wiki: "Catherine the Great", field: "역사", date: "1729-05-02", desc: "러시아의 여제" },
  { name: "마리 앙투아네트", wiki: "Marie Antoinette", field: "역사", date: "1755-11-02", desc: "프랑스 혁명 때의 왕비" },
  { name: "시몬 볼리바르", wiki: "Simón Bolívar", field: "역사", date: "1783-07-24", desc: "남미 독립의 영웅" },
  // 토머스 제퍼슨: 율리우스력 1743-04-02 → 양력 04-13
  { name: "토머스 제퍼슨", wiki: "Thomas Jefferson", field: "역사", date: "1743-04-13", desc: "미국 독립선언서를 쓴 대통령" },

  // 탐험
  { name: "로알 아문센", wiki: "Roald Amundsen", field: "탐험", date: "1872-07-16", desc: "남극점에 처음 간 탐험가" },
  { name: "어니스트 섀클턴", wiki: "Ernest Shackleton", field: "탐험", date: "1874-02-15", desc: "남극에서 대원 전원을 살린 탐험가" },
  { name: "에드먼드 힐러리", wiki: "Edmund Hillary", field: "탐험", date: "1919-07-20", desc: "에베레스트 첫 등정자" },

  // 사업
  { name: "앤드루 카네기", wiki: "Andrew Carnegie", field: "사업", date: "1835-11-25", desc: "강철왕" },
  { name: "존 D. 록펠러", wiki: "John D. Rockefeller", field: "사업", date: "1839-07-08", desc: "석유왕" },
  { name: "이병철", wiki: "Lee Byung-chul", field: "사업", date: "1910-02-12", desc: "삼성 창업자" },
  { name: "혼다 소이치로", wiki: "Soichiro Honda", field: "사업", date: "1906-11-17", desc: "혼다 창업자" },

  // 사상
  { name: "르네 데카르트", wiki: "René Descartes", field: "사상", date: "1596-03-31", desc: "'나는 생각한다, 고로 존재한다'의 철학자" },
  { name: "장자크 루소", wiki: "Jean-Jacques Rousseau", field: "사상", date: "1712-06-28", desc: "『사회계약론』의 사상가" },
  { name: "아르투어 쇼펜하우어", wiki: "Arthur Schopenhauer", field: "사상", date: "1788-02-22", desc: "염세주의 철학자" },
  { name: "시몬 드 보부아르", wiki: "Simone de Beauvoir", field: "사상", date: "1908-01-09", desc: "『제2의 성』의 철학자" },
  { name: "카를 융", wiki: "Carl Jung", field: "사상", date: "1875-07-26", desc: "분석심리학의 창시자" },
  { name: "장폴 사르트르", wiki: "Jean-Paul Sartre", field: "사상", date: "1905-06-21", desc: "실존주의 철학자" },

  // 스포츠
  { name: "베이브 루스", wiki: "Babe Ruth", field: "스포츠", date: "1895-02-06", desc: "홈런왕" },
  { name: "제시 오언스", wiki: "Jesse Owens", field: "스포츠", date: "1913-09-12", desc: "베를린 올림픽 4관왕" },
  { name: "아일톤 세나", wiki: "Ayrton Senna", field: "스포츠", date: "1960-03-21", desc: "F1의 전설" },
  { name: "요한 크루이프", wiki: "Johan Cruyff", field: "스포츠", date: "1947-04-25", desc: "토털 사커의 상징" },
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

  // ----- 2026-12-21 추가 (89명) -----
  // 음악
  { name: "차은우", wiki: "Cha Eun-woo", field: "음악", date: "1997-03-30", desc: "아스트로, 배우" },
  { name: "싸이", wiki: "Psy", field: "음악", date: "1977-12-31", desc: "『강남스타일』 가수" },
  { name: "지드래곤", wiki: "G-Dragon", field: "음악", date: "1988-08-18", desc: "빅뱅 리더" },
  { name: "태연", wiki: "Taeyeon", field: "음악", date: "1989-03-09", desc: "소녀시대" },
  { name: "박진영", wiki: "J. Y. Park", field: "음악", date: "1971-12-13", desc: "JYP 대표 프로듀서" },
  { name: "보아", wiki: "BoA", field: "음악", date: "1986-11-05", desc: "아시아의 별" },
  { name: "장원영", wiki: "Jang Won-young", field: "음악", date: "2004-08-31", desc: "아이브" },
  { name: "성시경", wiki: "Sung Si-kyung", field: "음악", date: "1979-04-17", desc: "발라드 가수" },
  { name: "리한나", wiki: "Rihanna", field: "음악", date: "1988-02-20", desc: "『Umbrella』 가수" },
  { name: "아델", wiki: "Adele", field: "음악", date: "1988-05-05", desc: "『Someone Like You』 가수" },
  { name: "두아 리파", wiki: "Dua Lipa", field: "음악", date: "1995-08-22", desc: "『Levitating』 가수" },
  { name: "해리 스타일스", wiki: "Harry Styles", field: "음악", date: "1994-02-01", desc: "원 디렉션 출신 가수" },
  { name: "올리비아 로드리고", wiki: "Olivia Rodrigo", field: "음악", date: "2003-02-20", desc: "『drivers license』 가수" },
  { name: "에미넴", wiki: "Eminem", field: "음악", date: "1972-10-17", desc: "『Lose Yourself』 래퍼" },
  { name: "더 위켄드", wiki: "The Weeknd", field: "음악", date: "1990-02-16", desc: "『Blinding Lights』 가수" },
  { name: "폴 매카트니", wiki: "Paul McCartney", field: "음악", date: "1942-06-18", desc: "비틀스 멤버" },
  { name: "마돈나", wiki: "Madonna", field: "음악", date: "1958-08-16", desc: "팝의 여왕" },
  { name: "엘튼 존", wiki: "Elton John", field: "음악", date: "1947-03-25", desc: "『Your Song』 싱어송라이터" },
  // 레이디 가가: 위키데이터에 날짜가 두 개(3/20, 3/28) 있어 위키백과의 3/28을 썼어요
  { name: "레이디 가가", wiki: "Lady Gaga", field: "음악", date: "1986-03-28", desc: "『Shallow』 가수" },

  // 영화
  { name: "이병헌", wiki: "Lee Byung-hun", field: "영화", date: "1970-07-12", desc: "『오징어 게임』 배우" },
  { name: "전지현", wiki: "Jun Ji-hyun", field: "영화", date: "1981-10-30", desc: "『엽기적인 그녀』 배우" },
  { name: "송혜교", wiki: "Song Hye-kyo", field: "영화", date: "1981-11-22", desc: "『더 글로리』 배우" },
  { name: "현빈", wiki: "Hyun Bin", field: "영화", date: "1982-09-25", desc: "『사랑의 불시착』 배우" },
  { name: "손예진", wiki: "Son Ye-jin", field: "영화", date: "1982-01-11", desc: "『클래식』 배우" },
  { name: "김수현", wiki: "Kim Soo-hyun", field: "영화", date: "1988-02-16", desc: "『별에서 온 그대』 배우" },
  // 박보검: 위키데이터(1990)가 틀려 있어 위키백과의 1993-06-16을 썼어요
  { name: "박보검", wiki: "Park Bo-gum", field: "영화", date: "1993-06-16", desc: "『응답하라 1988』 배우" },
  { name: "수지", wiki: "Bae Suzy", field: "영화", date: "1994-10-10", desc: "가수이자 배우" },
  { name: "김태리", wiki: "Kim Tae-ri", field: "영화", date: "1990-04-24", desc: "『미스터 션샤인』 배우" },
  { name: "박서준", wiki: "Park Seo-joon", field: "영화", date: "1988-12-16", desc: "『이태원 클라쓰』 배우" },
  { name: "이민호", wiki: "Lee Min-ho", field: "영화", date: "1987-06-22", desc: "『꽃보다 남자』 배우" },
  { name: "하정우", wiki: "Ha Jung-woo", field: "영화", date: "1978-03-11", desc: "『추격자』 배우" },
  { name: "황정민", wiki: "Hwang Jung-min", field: "영화", date: "1970-09-01", desc: "『국제시장』 배우" },
  { name: "전도연", wiki: "Jeon Do-yeon", field: "영화", date: "1973-02-11", desc: "칸 여우주연상 배우" },
  { name: "김혜수", wiki: "Kim Hye-soo", field: "영화", date: "1970-09-05", desc: "『타짜』 배우" },
  { name: "송중기", wiki: "Song Joong-ki", field: "영화", date: "1985-09-19", desc: "『태양의 후예』 배우" },
  { name: "공효진", wiki: "Gong Hyo-jin", field: "영화", date: "1980-04-04", desc: "『동백꽃 필 무렵』 배우" },
  { name: "강동원", wiki: "Gang Dong-won", field: "영화", date: "1981-01-18", desc: "『전우치』 배우" },
  { name: "손석구", wiki: "Son Suk-ku", field: "영화", date: "1983-02-07", desc: "『나의 해방일지』 배우" },
  { name: "이준호", wiki: "Lee Jun-ho (singer)", field: "영화", date: "1990-01-25", desc: "2PM, 배우" },
  { name: "김고은", wiki: "Kim Go-eun", field: "영화", date: "1991-07-02", desc: "『파묘』 배우" },
  { name: "변우석", wiki: "Byeon Woo-seok", field: "영화", date: "1991-10-31", desc: "『선재 업고 튀어』 배우" },
  { name: "정호연", wiki: "Jung Ho-yeon", field: "영화", date: "1994-06-23", desc: "『오징어 게임』 배우" },
  { name: "브래드 피트", wiki: "Brad Pitt", field: "영화", date: "1963-12-18", desc: "『파이트 클럽』 배우" },
  { name: "안젤리나 졸리", wiki: "Angelina Jolie", field: "영화", date: "1975-06-04", desc: "『툼 레이더』 배우" },
  { name: "조니 뎁", wiki: "Johnny Depp", field: "영화", date: "1963-06-09", desc: "『캐리비안의 해적』 배우" },
  { name: "스칼렛 요한슨", wiki: "Scarlett Johansson", field: "영화", date: "1984-11-22", desc: "블랙 위도우 배우" },
  { name: "로버트 다우니 주니어", wiki: "Robert Downey Jr.", field: "영화", date: "1965-04-04", desc: "『아이언맨』 배우" },
  { name: "제니퍼 로런스", wiki: "Jennifer Lawrence", field: "영화", date: "1990-08-15", desc: "『헝거 게임』 배우" },
  { name: "마고 로비", wiki: "Margot Robbie", field: "영화", date: "1990-07-02", desc: "『바비』 배우" },
  { name: "젠데이아", wiki: "Zendaya", field: "영화", date: "1996-09-01", desc: "『듄』 배우" },
  { name: "라이언 고슬링", wiki: "Ryan Gosling", field: "영화", date: "1980-11-12", desc: "『라라랜드』 배우" },
  { name: "엠마 스톤", wiki: "Emma Stone", field: "영화", date: "1988-11-06", desc: "『라라랜드』 배우" },
  { name: "메릴 스트립", wiki: "Meryl Streep", field: "영화", date: "1949-06-22", desc: "『악마는 프라다를 입는다』 배우" },
  { name: "덴젤 워싱턴", wiki: "Denzel Washington", field: "영화", date: "1954-12-28", desc: "아카데미상을 두 번 받은 배우" },
  { name: "모건 프리먼", wiki: "Morgan Freeman", field: "영화", date: "1937-06-01", desc: "『쇼생크 탈출』 배우" },
  { name: "성룡", wiki: "Jackie Chan", field: "영화", date: "1954-04-07", desc: "액션 배우" },
  { name: "양조위", wiki: "Tony Leung Chiu-wai", field: "영화", date: "1962-06-27", desc: "『화양연화』 배우" },
  { name: "크리스토퍼 놀란", wiki: "Christopher Nolan", field: "영화", date: "1970-07-30", desc: "『인터스텔라』 감독" },
  { name: "제임스 캐머런", wiki: "James Cameron", field: "영화", date: "1954-08-16", desc: "『타이타닉』, 『아바타』 감독" },
  { name: "신카이 마코토", wiki: "Makoto Shinkai", field: "영화", date: "1973-02-09", desc: "『너의 이름은.』 감독" },

  // 문학
  { name: "무라카미 하루키", wiki: "Haruki Murakami", field: "문학", date: "1949-01-12", desc: "『노르웨이의 숲』 작가" },
  { name: "스티븐 킹", wiki: "Stephen King", field: "문학", date: "1947-09-21", desc: "공포소설의 제왕" },
  { name: "김영하", wiki: "Kim Young-ha", field: "문학", date: "1968-11-11", desc: "『살인자의 기억법』 작가" },

  // 역사
  { name: "말랄라 유사프자이", wiki: "Malala Yousafzai", field: "역사", date: "1997-07-12", desc: "최연소 노벨 평화상 수상자" },

  // 사업
  { name: "손정의", wiki: "Masayoshi Son", field: "사업", date: "1957-08-11", desc: "소프트뱅크 창업자" },
  { name: "팀 쿡", wiki: "Tim Cook", field: "사업", date: "1960-11-01", desc: "애플 CEO" },
  { name: "이재용", wiki: "Lee Jae-yong (businessman)", field: "사업", date: "1968-06-23", desc: "삼성전자 회장" },

  // 스포츠
  { name: "이정후", wiki: "Lee Jung-hoo", field: "스포츠", date: "1998-08-20", desc: "메이저리그 외야수" },
  { name: "김하성", wiki: "Kim Ha-seong", field: "스포츠", date: "1995-10-17", desc: "메이저리그 내야수" },
  { name: "황희찬", wiki: "Hwang Hee-chan", field: "스포츠", date: "1996-01-26", desc: "축구 국가대표 공격수" },
  { name: "박세리", wiki: "Pak Se-ri", field: "스포츠", date: "1977-09-28", desc: "한국 골프의 전설" },
  { name: "안세영", wiki: "An Se-young", field: "스포츠", date: "2002-02-05", desc: "올림픽 금메달 배드민턴 선수" },
  { name: "신유빈", wiki: "Shin Yu-bin", field: "스포츠", date: "2004-07-05", desc: "탁구 국가대표" },
  { name: "황선우", wiki: "Hwang Sun-woo", field: "스포츠", date: "2003-05-21", desc: "수영 국가대표" },
  { name: "추신수", wiki: "Choo Shin-soo", field: "스포츠", date: "1982-07-13", desc: "메이저리그 출신 타자" },
  { name: "박찬호", wiki: "Park Chan-ho", field: "스포츠", date: "1973-06-30", desc: "코리안 특급 투수" },
  { name: "네이마르", wiki: "Neymar", field: "스포츠", date: "1992-02-05", desc: "브라질 축구 스타" },
  { name: "킬리안 음바페", wiki: "Kylian Mbappé", field: "스포츠", date: "1998-12-20", desc: "프랑스 축구 스타" },
  { name: "엘링 홀란", wiki: "Erling Haaland", field: "스포츠", date: "2000-07-21", desc: "골 넣는 기계" },
  { name: "스테픈 커리", wiki: "Stephen Curry", field: "스포츠", date: "1988-03-14", desc: "3점 슛의 혁명" },
  { name: "세리나 윌리엄스", wiki: "Serena Williams", field: "스포츠", date: "1981-09-26", desc: "테니스 여제" },
  { name: "라파엘 나달", wiki: "Rafael Nadal", field: "스포츠", date: "1986-06-03", desc: "클레이 코트의 왕" },
  { name: "노바크 조코비치", wiki: "Novak Djokovic", field: "스포츠", date: "1987-05-22", desc: "테니스 메이저 최다 우승" },
  { name: "타이거 우즈", wiki: "Tiger Woods", field: "스포츠", date: "1975-12-30", desc: "골프 황제" },
  { name: "마이클 펠프스", wiki: "Michael Phelps", field: "스포츠", date: "1985-06-30", desc: "올림픽 금메달 23개" },
  { name: "마이클 조던", wiki: "Michael Jordan", field: "스포츠", date: "1963-02-17", desc: "농구의 신" },
  { name: "데이비드 베컴", wiki: "David Beckham", field: "스포츠", date: "1975-05-02", desc: "프리킥의 달인" },

  // 방송
  { name: "데이비드 애튼버러", wiki: "David Attenborough", field: "방송", date: "1926-05-08", desc: "자연 다큐멘터리의 목소리" },
  { name: "미스터비스트", wiki: "MrBeast", field: "방송", date: "1998-05-07", desc: "유튜버" },
];

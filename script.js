// ===== 작업 목록 =====
// 새로 만든 걸 올릴 때는 여기에 { ... } 하나만 추가하면 카드가 생겨요.
//   id:    영어 소문자 이름 (좋아요 숫자를 저장할 때 써요. 한 번 정하면 바꾸지 마세요)
//          새 id는 firebase-rules.json의 목록에도 넣고 Firebase 콘솔에 게시해야 좋아요가 저장돼요.
//   link:  작업 폴더 주소 (예: "saju/"). 아직 준비 중이면 비워 두세요.
//   color: 카드 썸네일 색 (아래 COLORS 중 하나)
//   thumb: 썸네일 그림 주소 (있으면 icon 대신 그림이 나와요)
const WORKS = [
  {
    id: "saju",
    title: "나와 사주가 닮은 위인",
    desc: "생년월일시를 넣으면 사주가 닮은 역사 속 인물과 지금의 유명인을 찾아 줘요.",
    category: "운세",
    tags: ["사주", "위인", "닮은꼴"],
    icon: "命",
    thumb: "saju/thumb.svg",
    color: "purple",
    link: "saju/",
  },
  {
    id: "room",
    title: "우리집 가구 넣어보기",
    desc: "방을 재서 넣으면 3D 방이 생겨요. 가구를 놓아 보고 들어가는지 확인해요.",
    category: "도구",
    tags: ["3D", "이사", "가구"],
    icon: "🛋",
    thumb: "room/thumb.svg?v=2",
    color: "amber",
    link: "room/",
  },
  {
    id: "tarot",
    title: "오늘의 타로",
    desc: "카드 한 장으로 보는 오늘의 기운.",
    category: "운세",
    tags: ["타로"],
    icon: "✦",
    color: "pink",
    link: "",
  },
  {
    id: "lunch",
    title: "점심 메뉴 룰렛",
    desc: "고르기 귀찮을 때 돌려 보세요.",
    category: "도구",
    tags: ["랜덤"],
    icon: "🍜",
    color: "teal",
    link: "",
  },
  {
    id: "reaction",
    title: "반응속도 테스트",
    desc: "화면이 바뀌는 순간 클릭! 내 반응속도는 몇 ms?",
    category: "게임",
    tags: ["미니게임"],
    icon: "⚡",
    color: "blue",
    link: "",
  },
];

const COLORS = {
  purple: { tint: "#ebe8fd", ink: "#3c3489" },
  amber:  { tint: "#fbefd9", ink: "#7a4806" },
  pink:   { tint: "#fbe6ee", ink: "#7a2645" },
  teal:   { tint: "#dff4ec", ink: "#085041" },
  blue:   { tint: "#e3effb", ink: "#0c447c" },
  coral:  { tint: "#fbe9e2", ink: "#712b13" },
};

// ===== 아래는 화면 그리는 코드 =====
const grid = document.getElementById("grid");
const filters = document.getElementById("filters");
const count = document.getElementById("count");

const categories = ["전체", ...new Set(WORKS.map((w) => w.category))];
let current = "전체";

function renderFilters() {
  filters.innerHTML = "";
  categories.forEach((cat) => {
    const btn = document.createElement("button");
    btn.className = "filter" + (cat === current ? " is-active" : "");
    btn.textContent = cat;
    btn.setAttribute("role", "tab");
    btn.setAttribute("aria-selected", cat === current);
    btn.addEventListener("click", () => {
      current = cat;
      renderFilters();
      renderCards();
      paintLikes();
    });
    filters.appendChild(btn);
  });
}

function renderCards() {
  const list = WORKS.filter((w) => current === "전체" || w.category === current);
  count.textContent = list.length;
  grid.innerHTML = "";

  list.forEach((w) => {
    const soon = !w.link;
    const card = document.createElement(soon ? "div" : "a");
    card.className = "card" + (soon ? " is-soon" : "");
    if (!soon) card.href = w.link;

    const c = COLORS[w.color] || COLORS.purple;
    card.innerHTML = `
      <div class="card-thumb" style="--tint:${c.tint};--ink:${c.ink}">
        ${soon ? '<span class="badge">준비 중</span>' : ""}
        ${w.thumb ? `<img class="thumb-img" src="${w.thumb}" alt="" aria-hidden="true">` : `<span aria-hidden="true">${w.icon}</span>`}
      </div>
      <div class="card-body">
        <h3 class="card-title">${w.title}</h3>
        <p class="card-desc">${w.desc}</p>
        <div class="card-foot">
          <div class="card-tags">${w.tags.map((t) => `<span>#${t}</span>`).join("")}</div>
          ${soon ? "" : `<span class="card-likes" data-like="${w.id}" hidden></span>`}
        </div>
      </div>
    `;
    grid.appendChild(card);
  });
}

// ===== 방문자 수 · 좋아요 숫자 =====
let likeCounts = {};

function paintLikes() {
  document.querySelectorAll("[data-like]").forEach((el) => {
    const n = likeCounts[el.dataset.like];
    if (n == null) return;
    el.textContent = `♥ ${n.toLocaleString()}`;
    el.classList.toggle("is-mine", Stats.isLiked(el.dataset.like));
    el.hidden = false;
  });
}

async function loadStats() {
  try {
    const v = await Stats.visit();
    const box = document.getElementById("visits");
    box.innerHTML = `오늘 <b>${v.today.toLocaleString()}</b>명 · 전체 <b>${v.total.toLocaleString()}</b>명 다녀감${Stats.live ? "" : ' <span class="demo">연습 모드</span>'}`;
    box.hidden = false;
  } catch (e) {
    console.warn("[stats] 방문자 수를 불러오지 못했어요.", e);
  }
  try {
    likeCounts = await Stats.allLikes(WORKS.filter((w) => w.link).map((w) => w.id));
    paintLikes();
  } catch (e) {
    console.warn("[stats] 좋아요 수를 불러오지 못했어요.", e);
  }
}

renderFilters();
renderCards();
loadStats();

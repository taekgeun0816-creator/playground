// ===== 기본 표 =====
const GAN = "甲乙丙丁戊己庚辛壬癸";
const ZHI = "子丑寅卯辰巳午未申酉戌亥";
const GAN_KO = "갑을병정무기경신임계";
const ZHI_KO = "자축인묘진사오미신유술해";
const GAN_EL = ["목", "목", "화", "화", "토", "토", "금", "금", "수", "수"];
const ZHI_EL = ["수", "토", "목", "목", "토", "화", "화", "토", "금", "금", "토", "수"];
const ELEMENTS = ["목", "화", "토", "금", "수"];
const EL_HANJA = { 목: "木", 화: "火", 토: "土", 금: "金", 수: "水" };
const EL_KEY = { 목: "wood", 화: "fire", 토: "earth", 금: "metal", 수: "water" };
const ANIMALS = ["쥐", "소", "호랑이", "토끼", "용", "뱀", "말", "양", "원숭이", "닭", "개", "돼지"];

// 일간(나를 나타내는 글자)별 한 줄 성향
const DAY_MASTER = [
  { img: "곧게 뻗는 큰 나무", text: "한번 정하면 우직하게 밀고 나가는 추진력이 있어요." },
  { img: "덩굴과 꽃", text: "유연하고 적응력이 좋아서 어디서든 잘 자라요." },
  { img: "한낮의 태양", text: "밝고 솔직해서 어디에 있든 존재감이 커요." },
  { img: "촛불과 등불", text: "따뜻하고 섬세하게 주변을 밝혀 주는 사람이에요." },
  { img: "넓고 큰 산", text: "듬직하고 포용력이 있어서 사람들이 기대요." },
  { img: "기름진 밭", text: "꼼꼼하고 실속 있게 사람과 일을 키워 내요." },
  { img: "단단한 바위와 쇠", text: "결단력이 있고 의리를 중요하게 여겨요." },
  { img: "다듬어진 보석", text: "감각이 예리하고 완성도를 중요하게 여겨요." },
  { img: "큰 바다와 강", text: "생각이 깊고 스케일이 크며 자유로워요." },
  { img: "비와 이슬", text: "영리하고 직관이 뛰어나 조용히 스며들어요." },
];

// ===== 사주 계산 (lunar-javascript 라이브러리 사용) =====
function toPillar(str) {
  return { g: GAN.indexOf(str[0]), z: ZHI.indexOf(str[1]) };
}

function calcPillars(y, m, d, h, mi) {
  const ec = Solar.fromYmdHms(y, m, d, h, mi, 0).getLunar().getEightChar();
  return {
    year: toPillar(ec.getYear()),
    month: toPillar(ec.getMonth()),
    day: toPillar(ec.getDay()),
    hour: toPillar(ec.getTime()),
  };
}

const hanja = (p) => GAN[p.g] + ZHI[p.z];
const hangul = (p) => GAN_KO[p.g] + ZHI_KO[p.z];
const samePillar = (a, b) => a.g === b.g && a.z === b.z;

function elementCounts(pillars) {
  const c = { 목: 0, 화: 0, 토: 0, 금: 0, 수: 0 };
  pillars.forEach((p) => {
    c[GAN_EL[p.g]]++;
    c[ZHI_EL[p.z]]++;
  });
  return c;
}

// ===== 닮은 정도 점수 =====
// 위인은 태어난 시간을 모르니까 연·월·일 세 기둥으로만 비교해요.
const MAX_SCORE = 90;

// 점수 규칙 (화면의 "어떻게 계산했나요?"에도 이 표가 그대로 나와요)
const RULES = [
  { key: "day", label: "일주", sub: "나 자신", max: 40, rule: "일주 전체가 같으면 40점, 일간(윗글자)만 같으면 20점, 일간의 오행만 같으면 8점" },
  { key: "month", label: "월주", sub: "태어난 계절", max: 15, rule: "월주 전체가 같으면 15점, 월지(아랫글자)만 같으면 6점" },
  { key: "year", label: "연주", sub: "태어난 해", max: 10, rule: "연주 전체가 같으면 10점, 띠만 같으면 4점" },
  { key: "el", label: "오행", sub: "기운의 균형", max: 25, rule: "세 기둥 여섯 글자의 오행 개수 차이를 더해서, 25 × (1 − 차이 ÷ 12)" },
];

function compare(me, person) {
  const a = me.pillars, b = person.pillars;
  const reasons = [];
  const pts = {};

  // 일주: 나 자신
  if (samePillar(a.day, b.day)) {
    pts.day = { p: 40, why: "일주 전체가 같아요" };
    reasons.push({ text: `일주가 같아요 · ${hanja(a.day)}`, strong: true });
  } else if (a.day.g === b.day.g) {
    pts.day = { p: 20, why: `일간이 같아요 (${GAN[a.day.g]})` };
    reasons.push({ text: `일간이 같아요 · ${GAN_KO[a.day.g]}${GAN_EL[a.day.g]}`, strong: true });
  } else if (GAN_EL[a.day.g] === GAN_EL[b.day.g]) {
    pts.day = { p: 8, why: `일간 오행이 같아요 (${GAN_EL[a.day.g]})` };
    reasons.push({ text: `일간 오행이 같아요 · ${GAN_EL[a.day.g]}` });
  } else {
    pts.day = { p: 0, why: "겹치는 게 없어요" };
  }

  // 월주: 태어난 계절
  if (samePillar(a.month, b.month)) {
    pts.month = { p: 15, why: "월주 전체가 같아요" };
    reasons.push({ text: `월주가 같아요 · ${hanja(a.month)}` });
  } else if (a.month.z === b.month.z) {
    pts.month = { p: 6, why: `월지가 같아요 (${ZHI[a.month.z]})` };
    reasons.push({ text: "태어난 계절 기운이 같아요" });
  } else {
    pts.month = { p: 0, why: "겹치는 게 없어요" };
  }

  // 연주: 태어난 해
  if (samePillar(a.year, b.year)) {
    pts.year = { p: 10, why: "연주 전체가 같아요" };
    reasons.push({ text: `연주가 같아요 · ${hanja(a.year)}` });
  } else if (a.year.z === b.year.z) {
    pts.year = { p: 4, why: `같은 ${ANIMALS[a.year.z]}띠예요` };
    reasons.push({ text: `같은 ${ANIMALS[a.year.z]}띠예요` });
  } else {
    pts.year = { p: 0, why: "겹치는 게 없어요" };
  }

  // 오행 분포
  const ca = me.counts3, cb = person.counts;
  const diff = ELEMENTS.reduce((s, e) => s + Math.abs(ca[e] - cb[e]), 0);
  const elP = 25 * (1 - diff / 12);
  pts.el = { p: elP, why: `개수 차이 ${diff}개 → 25 × (1 − ${diff}/12)` };
  if (diff <= 2) reasons.push({ text: "오행 분포가 비슷해요" });

  if (me.solar.m === person.m && me.solar.d === person.d) {
    reasons.push({ text: "생일이 같아요", strong: true });
  }

  const raw = pts.day.p + pts.month.p + pts.year.p + pts.el.p;
  return { ...person, raw, pts, diff, score: Math.round((raw / MAX_SCORE) * 100), reasons };
}

function prepare(list) {
  return list.map((p) => {
    const [y, m, d] = p.date.split("-").map(Number);
    const pillars = calcPillars(y, m, d, 12, 0);
    return {
      ...p, y, m, d, pillars,
      counts: elementCounts([pillars.year, pillars.month, pillars.day]),
    };
  });
}

function rank(me, list) {
  return list
    .map((p) => compare(me, p))
    .sort((x, y) => y.score - x.score || x.name.localeCompare(y.name, "ko"));
}

// ===== 입력 처리 =====
const $ = (id) => document.getElementById(id);
const form = $("form");
const errorBox = $("error");

function showError(msg) {
  errorBox.textContent = msg;
  errorBox.hidden = !msg;
}

function readInput() {
  const cal = form.cal.value;
  const leap = $("leap").checked;
  const y = Number($("y").value), m = Number($("m").value), d = Number($("d").value);
  const noTime = $("noTime").checked;
  const time = $("time").value;

  if (!y || !m || !d) return { error: "태어난 연도, 월, 일을 모두 넣어 주세요." };
  if (y < 1900 || y > 2026) return { error: "연도는 1900년부터 2026년까지 넣을 수 있어요." };
  if (m < 1 || m > 12) return { error: "월은 1부터 12 사이로 넣어 주세요." };
  if (!noTime && !time) return { error: "태어난 시간을 넣거나 '시간을 몰라요'를 체크해 주세요." };

  let solar;
  if (cal === "lunar") {
    try {
      const s = Lunar.fromYmd(y, leap ? -m : m, d).getSolar();
      solar = { y: s.getYear(), m: s.getMonth(), d: s.getDay() };
    } catch (e) {
      return { error: leap ? "그해에는 그 윤달이 없어요. 날짜를 다시 확인해 주세요." : "음력 달력에 없는 날짜예요. 다시 확인해 주세요." };
    }
  } else {
    const dt = new Date(Date.UTC(y, m - 1, d));
    if (dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return { error: "달력에 없는 날짜예요. 다시 확인해 주세요." };
    solar = { y, m, d };
  }

  // 한국 표준시는 실제 태양 시간보다 약 30분 빨라서, 사주에서는 보통 30분을 빼고 계산해요.
  let pillars;
  if (noTime) {
    pillars = calcPillars(solar.y, solar.m, solar.d, 12, 0);
    pillars.hour = null;
  } else {
    const [hh, mm] = time.split(":").map(Number);
    const t = new Date(Date.UTC(solar.y, solar.m - 1, solar.d, hh, mm) - 30 * 60000);
    pillars = calcPillars(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate(), t.getUTCHours(), t.getUTCMinutes());
    // 날짜 기둥은 입력한 날짜 기준으로 유지해요 (보정 때문에 자정 직후 출생이 전날로 넘어가지 않도록).
    if (t.getUTCDate() !== solar.d) {
      const same = calcPillars(solar.y, solar.m, solar.d, 0, 0);
      pillars.day = same.day;
    }
  }

  return {
    solar, pillars,
    counts3: elementCounts([pillars.year, pillars.month, pillars.day]),
    counts: elementCounts([pillars.year, pillars.month, pillars.day, pillars.hour].filter(Boolean)),
  };
}

// ===== 화면 그리기 =====
function pillarTile(label, p) {
  if (!p) {
    return `<div class="pillar is-empty"><span class="pillar-label">${label}</span>
      <div class="char">?</div><div class="char">?</div></div>`;
  }
  const ge = GAN_EL[p.g], ze = ZHI_EL[p.z];
  return `<div class="pillar"><span class="pillar-label">${label}</span>
    <div class="char el-${EL_KEY[ge]}"><b>${GAN[p.g]}</b><small>${GAN_KO[p.g]} · ${ge}</small></div>
    <div class="char el-${EL_KEY[ze]}"><b>${ZHI[p.z]}</b><small>${ZHI_KO[p.z]} · ${ze}</small></div></div>`;
}

function reasonChips(reasons) {
  if (!reasons.length) return "";
  return `<div class="chips">${reasons.map((r) => `<span class="chip${r.strong ? " is-strong" : ""}">${r.text}</span>`).join("")}</div>`;
}

// ===== 사진 (영어 위키백과에서 자유 이용 사진만 불러와요) =====
const Photos = (() => {
  const API = "https://en.wikipedia.org/w/api.php";
  const cache = new Map(); // 위키 제목 → { src, file, credit } 또는 null(사진 없음)

  const textOf = (html) => (new DOMParser().parseFromString(html || "", "text/html").body.textContent || "").trim();
  const cut = (s, n) => (s.length > n ? s.slice(0, n - 1) + "…" : s);
  // 위키미디어 서버(upload. / thumb. 등)에서 오는 https 주소만 사진으로 써요
  const isWikimedia = (src) => {
    try {
      const u = new URL(src);
      return u.protocol === "https:" && (u.hostname === "wikimedia.org" || u.hostname.endsWith(".wikimedia.org"));
    } catch { return false; }
  };

  async function query(params) {
    const u = new URL(API);
    const all = { action: "query", format: "json", formatversion: "2", origin: "*", ...params };
    Object.entries(all).forEach(([k, v]) => u.searchParams.set(k, v));
    const r = await fetch(u);
    if (!r.ok) throw new Error(`위키백과 응답 ${r.status}`);
    return r.json();
  }

  // from → to 이름 바꿈 목록(정규화, 넘겨주기)을 따라가요
  const follow = (q) => {
    const map = {};
    [...(q.normalized || []), ...(q.redirects || [])].forEach((n) => (map[n.from] = n.to));
    return (t) => { let k = t; for (let i = 0; i < 5 && map[k]; i++) k = map[k]; return k; };
  };

  async function load(titles) {
    const need = [...new Set(titles)].filter((t) => t && !cache.has(t));
    if (!need.length) return;

    // 1) 문서 대표 사진 (pilicense=free: 자유 이용 사진만)
    const j = await query({ redirects: "1", prop: "pageimages", piprop: "thumbnail|name", pithumbsize: "320", pilicense: "free", titles: need.join("|") });
    const go = follow(j.query);
    const pages = Object.fromEntries(j.query.pages.map((p) => [p.title, p]));
    const byFile = {};
    need.forEach((t) => {
      const p = pages[go(t)];
      const src = p?.thumbnail?.source;
      if (src && isWikimedia(src) && p.pageimage) {
        const file = `File:${p.pageimage}`;
        cache.set(t, { src, file, credit: null });
        (byFile[file] ||= []).push(t);
      } else {
        cache.set(t, null);
      }
    });

    // 2) 사진 출처 (찍은 사람, 라이선스)
    const files = Object.keys(byFile);
    if (!files.length) return;
    try {
      const m = await query({ prop: "imageinfo", iiprop: "extmetadata|url", iiextmetadatafilter: "Artist|LicenseShortName", titles: files.join("|") });
      const goF = follow(m.query);
      const info = Object.fromEntries(m.query.pages.map((p) => [p.title, p.imageinfo?.[0]]));
      files.forEach((f) => {
        const ii = info[goF(f)];
        if (!ii) return;
        const meta = ii.extmetadata || {};
        const credit = {
          artist: cut(textOf(meta.Artist?.value) || "작가 미상", 40),
          license: textOf(meta.LicenseShortName?.value) || "자유 이용",
          url: (ii.descriptionurl || "").startsWith("https://") ? ii.descriptionurl : "",
        };
        byFile[f].forEach((t) => (cache.get(t).credit = credit));
      });
    } catch (e) {
      console.warn("[photos] 출처 정보를 불러오지 못했어요.", e);
    }
  }

  // root 안의 [data-wiki] 자리에 사진을 넣고, 출처 목록을 채워요
  async function fill(root, creditsBox) {
    const slots = [...root.querySelectorAll("[data-wiki]")];
    try {
      await load(slots.map((s) => s.dataset.wiki));
    } catch (e) {
      console.warn("[photos] 사진을 불러오지 못했어요. 이름 첫 글자로 보여 줄게요.", e);
      return;
    }

    slots.forEach((slot) => {
      const info = cache.get(slot.dataset.wiki);
      if (!info || slot.querySelector("img")) return;
      const img = new Image();
      img.alt = "";
      img.decoding = "async";
      img.addEventListener("load", () => img.classList.add("is-loaded"));
      img.addEventListener("error", () => img.remove());
      img.src = info.src;
      slot.appendChild(img);
    });

    if (!creditsBox) return;
    const list = creditsBox.querySelector("ul");
    list.textContent = "";
    const shown = new Set();
    slots.forEach((slot) => {
      const t = slot.dataset.wiki;
      const info = cache.get(t);
      if (!info || shown.has(t)) return;
      shown.add(t);
      const li = document.createElement("li");
      const name = document.createElement("span");
      name.className = "credit-name";
      name.textContent = slot.dataset.name;
      li.appendChild(name);
      const c = info.credit;
      const text = c ? `${c.artist} · ${c.license}` : "위키미디어 공용";
      const link = document.createElement(c?.url ? "a" : "span");
      link.textContent = text;
      if (c?.url) { link.href = c.url; link.target = "_blank"; link.rel = "noopener"; }
      li.appendChild(link);
      list.appendChild(li);
    });
    creditsBox.hidden = shown.size === 0;
  }

  return { fill };
})();

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

// 사진 자리: 사진이 오기 전(또는 못 불러오면)에는 이름 첫 글자가 보여요
function avatar(person, size) {
  return `<span class="avatar avatar-${size}" data-wiki="${esc(person.wiki || "")}" data-name="${esc(person.name)}" aria-hidden="true"><span>${esc(person.name[0])}</span></span>`;
}

// 역사 속 인물의 생애 (lives.js)
function lifeTimeline(person) {
  const life = typeof LIVES !== "undefined" ? LIVES[person.name] : null;
  if (!life) return "";
  const steps = ["초기", "중기", "말기"];
  return `
    <div class="life">
      <p class="life-title">${person.name}의 생애</p>
      <ol class="life-steps">
        ${life.map((t, i) => `<li><span class="life-stage">${steps[i]}</span><p>${t}</p></li>`).join("")}
      </ol>
    </div>`;
}

function heroCard(kind, best, others) {
  const p = best.pillars;
  return `
    <article class="hero-card">
      <div class="hero-top">
        ${avatar(best, "lg")}
        <div>
          <p class="hero-kind">${kind}</p>
          <div class="hero-score"><b>${best.score}</b><span>% 닮음</span></div>
        </div>
      </div>
      <h3 class="hero-name">${best.name}</h3>
      <p class="hero-desc">${best.desc}</p>
      <p class="hero-meta">${best.field} · ${best.y}.${best.m}.${best.d} · <span class="mono">${hanja(p.day)} ${hanja(p.month)} ${hanja(p.year)}</span></p>
      ${reasonChips(best.reasons)}
      ${lifeTimeline(best)}
      <div class="runners">
        <p class="runners-title">이 사람들도 닮았어요</p>
        <ol>${others.map((o) => `<li>${avatar(o, "sm")}<span class="r-name">${o.name}</span><span class="r-desc">${o.desc}</span><span class="r-score">${o.score}%</span></li>`).join("")}</ol>
      </div>
    </article>`;
}

const fmt = (n) => (Number.isInteger(n) ? String(n) : n.toFixed(1));
const elLine = (c) => ELEMENTS.map((e) => `<span class="el-text el-${EL_KEY[e]}">${e}</span>${c[e]}`).join(" ");

function breakdown(kind, me, best, total) {
  const a = me.pillars, b = best.pillars;
  const row = (rule, mine, theirs) => {
    const s = best.pts[rule.key];
    return `<tr>
      <th scope="row">${rule.label}<small>${rule.sub}</small></th>
      <td class="mono">${mine}</td>
      <td class="mono">${theirs}</td>
      <td class="pts"><b>${fmt(s.p)}</b><span> / ${rule.max}</span><small>${s.why}</small></td>
    </tr>`;
  };
  return `
    <article class="bd">
      <p class="bd-kind">${kind}</p>
      <h4 class="bd-name">${avatar(best, "sm")}${best.name} <span>${total}명 중 1등</span></h4>
      <table class="bd-table">
        <thead><tr><th></th><th>나</th><th>${best.name}</th><th>점수</th></tr></thead>
        <tbody>
          ${row(RULES[0], hanja(a.day), hanja(b.day))}
          ${row(RULES[1], hanja(a.month), hanja(b.month))}
          ${row(RULES[2], hanja(a.year), hanja(b.year))}
          ${row(RULES[3], elLine(me.counts3), elLine(best.counts))}
        </tbody>
      </table>
      <p class="bd-sum">
        (${fmt(best.pts.day.p)} + ${fmt(best.pts.month.p)} + ${fmt(best.pts.year.p)} + ${fmt(best.pts.el.p)})
        = <b>${fmt(best.raw)}</b>점 ÷ 90 × 100 = <b class="bd-final">${best.score}%</b>
      </p>
    </article>`;
}

function explain(me, past, now) {
  return `
    <section class="explain">
      <h3 class="mine-title">어떻게 계산했나요?</h3>
      <p class="explain-lead">내 사주와 한 사람씩 비교해서 네 가지 항목에 점수를 매기고, 합계가 가장 높은 사람을 골랐어요.</p>
      <div class="formula">
        <p class="formula-main">닮은 정도 = (일주 + 월주 + 연주 + 오행) ÷ 90 × 100</p>
        <ul class="rules">
          ${RULES.map((r) => `<li><span class="rule-name">${r.label}<small>${r.sub}</small></span><span class="rule-text">${r.rule}</span><span class="rule-max">최대 ${r.max}점</span></li>`).join("")}
        </ul>
        <p class="formula-why">일주는 사주에서 '나 자신'을 나타내서 가장 크게 쳤고, 태어난 시간(시주)은 위인 대부분이 기록이 없어서 비교에서 뺐어요. 오행은 내 시주를 뺀 여섯 글자로 셌어요.</p>
      </div>
      <div class="bd-grid">
        ${breakdown("역사 속 인물", me, past[0], past.length)}
        ${breakdown("지금의 유명인", me, now[0], now.length)}
      </div>
    </section>`;
}

function render(me, past, now) {
  const dm = me.pillars.day.g;
  const el = GAN_EL[dm];
  const total = Object.values(me.counts).reduce((a, b) => a + b, 0);

  $("result").innerHTML = `
    <p class="result-lead">당신과 사주가 가장 닮은 사람은</p>
    <h2 class="result-title"><span>${past[0].name}</span> 그리고 <span>${now[0].name}</span></h2>

    <div class="hero-grid">
      ${heroCard("역사 속 인물", past[0], past.slice(1, 4))}
      ${heroCard("지금의 유명인", now[0], now.slice(1, 4))}
    </div>

    <section class="mine">
      <h3 class="mine-title">내 사주</h3>
      <div class="mine-grid">
        <div class="pillars">
          ${pillarTile("시", me.pillars.hour)}
          ${pillarTile("일 · 나", me.pillars.day)}
          ${pillarTile("월", me.pillars.month)}
          ${pillarTile("연", me.pillars.year)}
        </div>
        <div class="mine-side">
          <div class="dm">
            <p class="dm-label">나를 나타내는 글자</p>
            <p class="dm-title"><span class="el-text el-${EL_KEY[el]}">${GAN[dm]}${EL_HANJA[el]}</span> ${GAN_KO[dm]}${el} · ${DAY_MASTER[dm].img}</p>
            <p class="dm-text">${DAY_MASTER[dm].text}</p>
          </div>
          <div class="bars">
            ${ELEMENTS.map((e) => `
              <div class="bar-row">
                <span class="bar-label">${e} ${EL_HANJA[e]}</span>
                <span class="bar"><span class="bar-fill el-bg-${EL_KEY[e]}" style="width:${(me.counts[e] / total) * 100}%"></span></span>
                <span class="bar-num">${me.counts[e]}</span>
              </div>`).join("")}
          </div>
        </div>
      </div>
    </section>

    ${explain(me, past, now)}

    <section>
      <p class="note">재미로 보는 결과예요. 위인과 유명인은 태어난 시간을 대부분 몰라서 연·월·일 세 기둥만 비교했어요.${me.pillars.hour ? " 내 시주는 한국 표준시에서 30분을 빼고 계산했어요." : ""}</p>
      <details class="credits" id="credits" hidden>
        <summary>사진 출처</summary>
        <p class="credits-lead">사진은 영어 위키백과에 실린 자유 이용 사진이에요. 찍은 사람과 라이선스를 누르면 원본 페이지로 가요.</p>
        <ul></ul>
      </details>
    </section>
  `;
  Photos.fill($("result"), $("credits"));
  $("result").hidden = false;
  $("result").scrollIntoView({ behavior: "smooth", block: "start" });
}

// ===== 시작 =====
if (typeof Solar === "undefined") {
  showError("계산 도구를 불러오지 못했어요. 인터넷 연결을 확인하고 새로고침해 주세요.");
  form.querySelector("button[type=submit]").disabled = true;
} else {
  const PAST = prepare(FIGURES);
  const NOW = prepare(CELEBS);

  form.cal.forEach((r) => r.addEventListener("change", () => {
    $("leapWrap").hidden = form.cal.value !== "lunar";
  }));
  $("noTime").addEventListener("change", (e) => {
    $("time").disabled = e.target.checked;
  });
  form.addEventListener("input", () => showError(""));

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const me = readInput();
    if (me.error) return showError(me.error);
    showError("");
    render(me, rank(me, PAST), rank(me, NOW));
  });
}

// ===== 좋아요 · 방문 기록 =====
(() => {
  const ID = "saju"; // 메인 페이지 WORKS의 id와 같아야 해요
  const btn = $("likeBtn");
  const countEl = $("likeCount");

  const paint = (liked, count) => {
    btn.classList.toggle("is-liked", liked);
    btn.setAttribute("aria-pressed", String(liked));
    countEl.textContent = count == null ? "" : count.toLocaleString();
  };

  $("likeDemo").hidden = Stats.live;
  Stats.visit().catch((e) => console.warn("[stats] 방문 기록 실패", e));
  Stats.likes(ID)
    .then((n) => paint(Stats.isLiked(ID), n))
    .catch(() => paint(Stats.isLiked(ID), null));

  let busy = false;
  btn.addEventListener("click", async () => {
    if (busy) return;
    busy = true;
    btn.classList.remove("pop");
    void btn.offsetWidth; // 애니메이션 다시 시작
    if (!Stats.isLiked(ID)) btn.classList.add("pop");
    try {
      const r = await Stats.toggleLike(ID);
      paint(r.liked, r.count);
    } catch (e) {
      console.warn("[stats] 좋아요 저장 실패", e);
      countEl.textContent = "다시 눌러 주세요";
    } finally {
      busy = false;
    }
  });
})();

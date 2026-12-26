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

  // 1582년 이전 날짜는 율리우스력이라 양력 생일과 비교하지 않아요
  if (person.y > 1582 && me.solar.m === person.m && me.solar.d === person.d) {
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
    // 반올림한 %가 아니라 원래 점수(raw)로 정렬해요 (둘 다 72%여도 65.0점이 64.8점보다 앞)
    .sort((x, y) => y.raw - x.raw || x.name.localeCompare(y.name, "ko"));
}

// ===== 입력 처리 =====
const $ = (id) => document.getElementById(id);
const form = $("form");
const errorBox = $("error");

function showError(msg) {
  errorBox.textContent = msg;
  errorBox.hidden = !msg;
}

const THIS_YEAR = new Date().getFullYear();

// 그 날짜·시각에 한국 시계가 UTC보다 몇 분 빨랐는지 (브라우저의 시간대 기록을 써요)
// 예: 지금은 540(UTC+9), 1988년 여름 서머타임은 600, 1954~1961년은 510
function seoulOffsetMinutes(y, m, d, hh, mm) {
  try {
    const at = new Date(Date.UTC(y, m - 1, d, hh - 9, mm)); // UTC+9라고 보고 잡은 순간
    const name = new Intl.DateTimeFormat("en", { timeZone: "Asia/Seoul", timeZoneName: "longOffset" })
      .formatToParts(at).find((p) => p.type === "timeZoneName").value; // 예: "GMT+10:00"
    const [, sign, h, min = "0"] = name.match(/GMT([+-])(\d+)(?::(\d+))?/);
    return (sign === "-" ? -1 : 1) * (Number(h) * 60 + Number(min));
  } catch {
    return 540; // 시간대 정보를 못 읽는 오래된 브라우저는 지금 기준으로 계산해요
  }
}

// 결과 아래 안내 문구: 시간을 얼마나 빼고 계산했는지
function shiftNote(shift) {
  if (shift == null) return "";
  if (shift === 30) return " 내 시주는 한국 표준시에서 30분을 빼고 계산했어요.";
  if (shift < 0) return ` 태어난 때는 한국에 표준시가 생기기 전이라, 서울의 시간에 ${-shift}분을 더해 계산했어요.`;
  if (shift === 0) return " 태어난 때는 한국 표준시가 지금과 달라서(실제 태양 시간과 같아서) 시간을 빼지 않고 계산했어요.";
  const h = Math.floor(shift / 60), m = shift % 60;
  const amount = [h && `${h}시간`, m && `${m}분`].filter(Boolean).join(" ");
  return ` 태어난 때가 서머타임 기간이라 ${amount}을 빼고 계산했어요.`;
}

function readInput() {
  const cal = form.cal.value;
  const leap = $("leap").checked;
  const y = Number($("y").value), m = Number($("m").value), d = Number($("d").value);
  const noTime = $("noTime").checked;
  const time = $("time").value;

  if (!y || !m || !d) return { error: "태어난 연도, 월, 일을 모두 넣어 주세요." };
  if (y < 1900 || y > THIS_YEAR) return { error: `연도는 1900년부터 ${THIS_YEAR}년까지 넣을 수 있어요.` };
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

  // 아직 오지 않은 날짜 (음력 연말은 양력으로 다음 해가 되기도 해요)
  if (Date.UTC(solar.y, solar.m - 1, solar.d) > Date.now()) return { error: "아직 오지 않은 날짜예요. 다시 확인해 주세요." };

  // 사주는 한국의 실제 태양 시간(동경 127.5도, UTC+8:30)으로 봐요.
  // 지금 한국 시계(UTC+9)는 30분 빠르지만, 표준시가 달랐던 때나 서머타임 기간에는 빼야 하는 시간이 달라요.
  let pillars, shift = null;
  if (noTime) {
    pillars = calcPillars(solar.y, solar.m, solar.d, 12, 0);
    pillars.hour = null;
  } else {
    const [hh, mm] = time.split(":").map(Number);
    shift = seoulOffsetMinutes(solar.y, solar.m, solar.d, hh, mm) - 510;
    const t = new Date(Date.UTC(solar.y, solar.m - 1, solar.d, hh, mm) - shift * 60000);
    pillars = calcPillars(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate(), t.getUTCHours(), t.getUTCMinutes());
    // 날짜 기둥은 입력한 날짜 기준으로 유지해요 (보정 때문에 자정 직후 출생이 전날로 넘어가지 않도록).
    if (t.getUTCDate() !== solar.d) {
      const same = calcPillars(solar.y, solar.m, solar.d, 0, 0);
      pillars.day = same.day;
    }
  }

  return {
    solar, pillars, shift,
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
    const all = [...new Set(titles)].filter((t) => t && !cache.has(t));
    if (!all.length) return;
    const byFile = {};
    // "File:..."은 문서 대표 사진이 없어 위키미디어 공용의 그림·사진을 직접 고른 경우예요
    all.filter((t) => t.startsWith("File:")).forEach((f) => { cache.set(f, null); (byFile[f] ||= []).push(f); });
    const need = all.filter((t) => !t.startsWith("File:"));

    // 1) 문서 대표 사진 (pilicense=free: 자유 이용 사진만)
    if (need.length) {
    const j = await query({ redirects: "1", prop: "pageimages", piprop: "thumbnail|name", pithumbsize: "320", pilicense: "free", titles: need.join("|") });
    const go = follow(j.query);
    const pages = Object.fromEntries(j.query.pages.map((p) => [p.title, p]));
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
    }

    // 2) 사진 출처 (찍은 사람, 라이선스)
    const files = Object.keys(byFile);
    if (!files.length) return;
    try {
      const m = await query({ prop: "imageinfo", iiprop: "extmetadata|url", iiurlwidth: "320", iiextmetadatafilter: "Artist|LicenseShortName", titles: files.join("|") });
      const goF = follow(m.query);
      const info = Object.fromEntries(m.query.pages.map((p) => [p.title, p.imageinfo?.[0]]));
      files.forEach((f) => {
        const ii = info[goF(f)];
        if (!ii) return;
        const meta = ii.extmetadata || {};
        // 직접 고른 그림은 여기서 작은 그림 주소를 받아요
        if (byFile[f].some((t) => t === f)) {
          if (ii.thumburl && isWikimedia(ii.thumburl)) cache.set(f, { src: ii.thumburl, file: f, credit: null });
          else return;
        }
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

// 음력으로 기록된 옛 인물은 음력 생일을 보여 줘요
function birthText(p) {
  if (p.lunar) { const [y, m, d] = p.lunar.split("-").map(Number); return `음력 ${y}.${m}.${d}`; }
  return `${p.y}.${p.m}.${p.d}`;
}

// 사진 자리: 사진이 오기 전(또는 못 불러오면)에는 이름 첫 글자가 보여요
function avatar(person, size) {
  return `<span class="avatar avatar-${size}" data-wiki="${esc(person.img ? `File:${person.img}` : person.wiki || "")}" data-name="${esc(person.name)}" aria-hidden="true"><span>${esc(person.name[0])}</span></span>`;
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
      <p class="hero-meta">${best.field} · ${birthText(best)} · <span class="mono">${hanja(p.day)} ${hanja(p.month)} ${hanja(p.year)}</span></p>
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

// ===== 내 사주 풀이 =====
// 일간을 조금 더 풀어서 (강점 + 조심할 점)
const DAY_MASTER_MORE = [
  "목표가 생기면 곧게 밀고 나가는 리더형이에요. 다만 굽히는 걸 싫어해서 부러질 때까지 버티기도 해요.",
  "부드럽지만 끈질긴 생존력이 있어요. 사람 사이를 잘 이어 주는 대신, 남의 눈치를 많이 볼 수 있어요.",
  "밝고 솔직해서 분위기를 띄우는 사람이에요. 다만 감정이 얼굴에 다 드러나고, 달아오른 만큼 금방 식기도 해요.",
  "겉은 조용해도 속에 뜨거운 집중력이 있어요. 한 사람, 한 가지 일에 깊이 마음을 쓰지만 그만큼 예민해지기 쉬워요.",
  "말보다 행동으로 믿음을 주는 사람이에요. 다만 마음을 잘 드러내지 않아 무뚝뚝해 보일 수 있어요.",
  "현실 감각이 좋고 사람을 잘 챙겨요. 다만 이것저것 다 받아 주다 보면 스스로 지칠 수 있어요.",
  "옳고 그름이 분명하고 밀어붙이는 힘이 강해요. 다만 말이 직설적이라 오해를 사기도 해요.",
  "섬세한 감각으로 완성도를 끌어올려요. 다만 자존심이 강하고 작은 말에도 상처받기 쉬워요.",
  "넓게 보고 크게 움직이는 자유로운 사람이에요. 다만 얽매이는 걸 싫어해 한곳에 오래 머무르기 어려워해요.",
  "조용히 상황을 읽는 직관과 지혜가 있어요. 다만 생각이 많아 혼자 고민을 쌓아 두기 쉬워요.",
];

// 일지(일주의 아랫글자): 속마음과 가까운 관계
const DAY_BRANCH = [
  "속마음은 영리하고 예민해요. 가까운 사람에게는 다정하지만 혼자만의 시간도 꼭 필요해요.",
  "속이 깊고 참을성이 강해요. 가까워지기까지 오래 걸리지만 한번 마음을 주면 오래가요.",
  "속에 도전 정신이 숨어 있어요. 가까운 사이에서도 서로의 자유를 존중받고 싶어 해요.",
  "마음이 여리고 다정해요. 분위기와 말 한마디에 크게 영향을 받아요.",
  "속에 큰 꿈과 자존심이 있어요. 가까운 사람에게 인정받을 때 가장 힘이 나요.",
  "겉은 차분해도 속은 뜨겁고 판단이 빨라요. 가까운 관계에서는 열정적이에요.",
  "속마음이 솔직하고 뜨거워요. 좋고 싫음이 분명해서 가까운 사람에게 감정을 숨기지 못해요.",
  "속이 따뜻하고 정이 많아요. 다만 서운한 걸 말하지 않고 쌓아 두기 쉬워요.",
  "머리 회전이 빠르고 재주가 많아요. 가까운 관계에서도 재미와 변화를 좋아해요.",
  "속으로 기준이 분명하고 깔끔한 걸 좋아해요. 가까운 사람에게도 기대가 높은 편이에요.",
  "의리 있고 책임감이 강해요. 내 사람이라고 생각하면 끝까지 지켜요.",
  "마음이 넓고 순수해요. 사람을 잘 믿는 만큼 상처도 잘 받아요.",
];

// 월지: 태어난 계절 (절기 기준이라 양력 달은 대략이에요)
const SEASON = [
  { name: "한겨울", month: "12월쯤", s: "겨울" },
  { name: "늦겨울", month: "1월쯤", s: "겨울", turn: true },
  { name: "초봄", month: "2월쯤", s: "봄" },
  { name: "한봄", month: "3월쯤", s: "봄" },
  { name: "늦봄", month: "4월쯤", s: "봄", turn: true },
  { name: "초여름", month: "5월쯤", s: "여름" },
  { name: "한여름", month: "6월쯤", s: "여름" },
  { name: "늦여름", month: "7월쯤", s: "여름", turn: true },
  { name: "초가을", month: "8월쯤", s: "가을" },
  { name: "한가을", month: "9월쯤", s: "가을" },
  { name: "늦가을", month: "10월쯤", s: "가을", turn: true },
  { name: "초겨울", month: "11월쯤", s: "겨울" },
];
const SEASON_TEXT = {
  봄: "새싹이 돋는 계절이라 무언가를 시작하고 키우는 힘을 타고났어요.",
  여름: "모든 게 활짝 피는 계절이라 표현하고 드러내는 힘을 타고났어요.",
  가을: "열매를 거두는 계절이라 정리하고 결실을 맺는 힘을 타고났어요.",
  겨울: "씨앗이 쉬며 힘을 모으는 계절이라 깊이 생각하고 준비하는 힘을 타고났어요.",
};

// 오행끼리의 관계: 상생(목→화→토→금→수→목), 상극(목→토→수→화→금→목)
const nextEl = (e) => ELEMENTS[(ELEMENTS.indexOf(e) + 1) % 5]; // e가 낳는 오행
const prevEl = (e) => ELEMENTS[(ELEMENTS.indexOf(e) + 4) % 5]; // e를 낳는 오행
const beatsEl = (e) => ELEMENTS[(ELEMENTS.indexOf(e) + 2) % 5]; // e가 이기는 오행

function seasonRelation(me, season) {
  if (me === season) return "계절과 나의 기운이 같아서, 타고난 힘이 든든한 편이에요.";
  if (prevEl(me) === season) return "계절이 나를 낳아 주는 기운이라, 도움을 받으며 자라는 타입이에요.";
  if (nextEl(me) === season) return "내 기운을 바깥으로 쏟아 내는 계절이라, 재능을 펼치고 표현하는 데 강해요.";
  if (beatsEl(me) === season) return "내가 계절을 다스리는 형국이라, 현실을 일궈 내고 성과를 챙기는 힘이 있어요.";
  return "계절이 나를 단련시키는 형국이라, 압박 속에서 오히려 단단해지는 타입이에요.";
}

const EL_INFO = {
  목: { key: "성장과 시작", many: "새로운 걸 시작하고 키우는 힘이 넘쳐요. 대신 일을 벌여 놓기만 하고 마무리가 약할 수 있어요.", few: "시작이 조금 느릴 수 있어요. 산책, 식물 키우기, 초록색이 도움이 된다고 해요." },
  화: { key: "열정과 표현", many: "표현력과 열정이 커서 사람들을 끌어당겨요. 대신 쉽게 달아올랐다 식을 수 있어요.", few: "감정 표현이 담백한 편이에요. 햇볕 쬐기, 빨간색, 사람들과 어울리는 시간이 도움이 된다고 해요." },
  토: { key: "안정과 믿음", many: "듬직하고 믿음직해서 중심을 잘 잡아요. 대신 고집이 세지거나 변화에 느릴 수 있어요.", few: "마음의 중심이 흔들릴 때가 있어요. 규칙적인 생활, 노란색·갈색 계열이 도움이 된다고 해요." },
  금: { key: "결단과 정리", many: "결단력과 원칙이 뚜렷해요. 대신 말이 날카롭게 들릴 수 있어요.", few: "결정을 미루기 쉬워요. 정리 정돈, 운동, 흰색·금색이 도움이 된다고 해요." },
  수: { key: "지혜와 유연함", many: "생각이 깊고 상황에 맞춰 유연하게 움직여요. 대신 걱정이 많아질 수 있어요.", few: "생각보다 행동이 앞서는 편이에요. 물가 산책, 충분한 휴식, 검정·파랑이 도움이 된다고 해요." },
};

const elTag = (e) => `<span class="el-text el-${EL_KEY[e]}">${e}(${EL_HANJA[e]})</span>`;
const joinEls = (list) => list.map(elTag).join(", ");
const hasBatchim = (e) => e === "목" || e === "금"; // 받침 있는 오행 (조사 고르기용)

function reading(me) {
  const day = me.pillars.day, month = me.pillars.month;
  const dmEl = GAN_EL[day.g];
  const c = me.counts;
  const total = Object.values(c).reduce((a, b) => a + b, 0);

  // 태어난 계절
  const season = SEASON[month.z];
  const seasonEl = ZHI_EL[month.z];
  const seasonBody = `${SEASON_TEXT[season.s]}${season.turn ? " 계절이 바뀌는 길목이라 균형을 잡는 감각도 있어요." : ""} ${seasonRelation(dmEl, seasonEl)}`;

  // 많은 오행 / 부족한 오행
  const max = Math.max(...ELEMENTS.map((e) => c[e]));
  const min = Math.min(...ELEMENTS.map((e) => c[e]));
  const many = ELEMENTS.filter((e) => c[e] === max);
  const few = ELEMENTS.filter((e) => c[e] === min);
  const balanced = max - min <= 1;

  // 나의 힘: 나와 같은 오행 + 나를 낳는 오행이 얼마나 되는지 (일간 자신은 빼고 셈)
  const help = c[dmEl] - 1 + c[prevEl(dmEl)];
  const ratio = help / (total - 1);
  const power = ratio >= 0.55
    ? { label: "강한 편", text: "나를 돕는 기운이 많아서 주관이 뚜렷하고 혼자서도 밀고 나가는 힘이 있어요. 가끔은 다른 사람의 의견에 귀를 열어 두면 더 좋아요." }
    : ratio <= 0.3
      ? { label: "섬세한 편", text: "주변 기운이 더 큰 사주라 사람과 환경에 맞춰 움직이는 능력이 좋아요. 나를 지지해 주는 사람과 함께할 때 힘이 커져요." }
      : { label: "균형 잡힌 편", text: "나를 돕는 기운과 바깥 기운이 비슷하게 섞여 있어서, 상황에 따라 밀고 당기는 균형 감각이 있어요." };

  const card = (label, title, body) => `
    <div class="read-card">
      <p class="read-label">${label}</p>
      <p class="read-title">${title}</p>
      <p class="read-body">${body}</p>
    </div>`;

  return `
    <div class="reading">
      ${card("태어난 계절 · 월지", `<span class="mono">${ZHI[month.z]}</span> ${ZHI_KO[month.z]}월 · ${season.name} (양력 ${season.month})`, seasonBody)}
      ${card("속마음 · 일지", `<span class="mono">${ZHI[day.z]}</span> ${ZHI_KO[day.z]} · ${ANIMALS[day.z]}`, DAY_BRANCH[day.z])}
      ${balanced
        ? card("오행 균형", "다섯 기운이 고르게 있어요", "어느 한쪽으로 크게 치우치지 않아서 여러 상황에 무난하게 적응하는 사주예요.")
        : `${card("많은 오행", `${joinEls(many)} · ${many.map((e) => EL_INFO[e].key).join(", ")}`, many.map((e) => EL_INFO[e].many).join(" "))}
           ${card(min === 0 ? "없는 오행" : "적은 오행", `${joinEls(few)} · ${few.map((e) => EL_INFO[e].key).join(", ")}`, few.map((e) => EL_INFO[e].few).join(" "))}`}
      ${card("나의 힘", power.label, `${power.text} <span class="read-why">(나와 같은 ${elTag(dmEl)}${hasBatchim(dmEl) ? "과" : "와"} 나를 돕는 ${elTag(prevEl(dmEl))}${hasBatchim(prevEl(dmEl)) ? "이" : "가"} ${total - 1}글자 중 ${help}개)</span>`)}
    </div>`;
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
            <p class="dm-text">${DAY_MASTER[dm].text} ${DAY_MASTER_MORE[dm]}</p>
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
      ${reading(me)}
    </section>

    ${explain(me, past, now)}

    <section>
      <p class="note">재미로 보는 결과예요. 위인과 유명인은 태어난 시간을 대부분 몰라서 연·월·일 세 기둥만 비교했어요.${shiftNote(me.shift)}</p>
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
  $("y").max = THIS_YEAR;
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

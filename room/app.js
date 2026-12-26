// ===== 우리집 가구 넣어보기: 화면과 입력 =====
import * as C from "./core.js?v=2";
import { createStage, FINISHES, MOODS } from "./scene.js?v=2";

const $ = (id) => document.getElementById(id);
const PREVIEW = window.ROOM_PREVIEW === true; // 시안에서는 링크 옮기기를 숨겨요
const KEY = "room-state-v1";
const KEPT = "room-kept-v1"; // 링크를 열어 바꾸기 전에 쓰던 방들

// 글자는 textContent로만 넣어요
function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (k === "cls") el.className = v;
    else if (k === "style") el.style.cssText = v;
    else if (k === "value") el.value = v;
    else if (k === "checked") el.checked = v;
    else el.setAttribute(k, v === true ? "" : v);
  }
  el.append(...kids.flat().filter((x) => x != null && x !== false));
  return el;
}
const NS = "http://www.w3.org/2000/svg";
function s(tag, props = {}, ...kids) {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(props)) el.setAttribute(k, v);
  el.append(...kids.flat().filter((x) => x != null && x !== false));
  return el;
}
const icon = (d) => s("svg", { viewBox: "0 0 24 24", "aria-hidden": "true" }, s("path", { d }));

// ===== 상태 =====
const clean = (raw) => C.sanitize(raw, Object.keys(FINISHES), Object.keys(MOODS));
function readSaved() {
  try { return clean(JSON.parse(localStorage.getItem(KEY))); } catch { return null; }
}
let state = readSaved() || C.emptyRoom();
let selected = null, tab = state.items.length ? "item" : "room", issues = [], step = 1;
let past = [], future = [], last = JSON.stringify(state);
let live = []; // 화면을 다시 그리지 않고 숫자만 바꾸는 함수들
let stage = null, dragging = false;

const cur = () => state.items.find((i) => i.id === selected);
// 링크로 연 방을 바꿔도 내 방이 지워지지 않게 따로 보관해요
let mine = null; // 링크를 열 때 저장돼 있던 내 방 (아직 덮어쓰지 않았어요)
const slim = (json) => JSON.stringify(JSON.parse(json), (k, x) => (k === "id" ? undefined : x)); // id만 다르면 같은 방이에요
function readKept() {
  try {
    const list = JSON.parse(localStorage.getItem(KEPT));
    return Array.isArray(list) ? list.filter((x) => clean(x)) : [];
  } catch { return []; }
}
const writeKept = (list) => localStorage.setItem(KEPT, JSON.stringify(list.slice(0, 20)));
function keepMine() {
  if (!mine || slim(mine) === slim(last)) return;
  const same = slim(mine);
  writeKept([JSON.parse(mine), ...readKept().filter((x) => slim(JSON.stringify(x)) !== same)]);
  mine = null;
}
const hasKept = () => readKept().length > 0 || Boolean(mine && slim(mine) !== slim(last));
// 보관한 방과 지금 방을 맞바꿔요. 지금 방도 보관하니 다시 누르면 돌아와요.
function swapKept() {
  try {
    keepMine();
    const [next, ...rest] = readKept();
    if (!next) return;
    writeKept([...rest, JSON.parse(last)]);
    selected = null;
    change(() => { state = clean(next); }, { rerender: true });
    toast("보관해 둔 방을 열었어요. 다시 누르면 방금 보던 방으로 돌아가요.");
  } catch {
    toast("방을 바꾸지 못했어요. 이 브라우저의 저장 공간을 확인해 주세요.");
  }
}

let saveFailed = false;
function save() {
  try {
    keepMine();
    localStorage.setItem(KEY, last);
    if (location.hash.startsWith("#r=")) history.replaceState(null, "", location.pathname + location.search);
  } catch {
    if (!saveFailed) toast("이 브라우저에는 저장할 수 없어요. 창을 닫으면 사라져요.");
    saveFailed = true;
  }
}
function commit() {
  const now = JSON.stringify(state);
  if (now === last) return;
  past.push(last);
  if (past.length > 100) past.shift();
  future = [];
  last = now;
  save();
}
function change(fn, { rerender = false } = {}) {
  fn();
  commit();
  refresh();
  if (rerender) render();
}
function travel(from, to) {
  if (!from.length) return;
  to.push(last);
  last = from.pop();
  state = JSON.parse(last);
  if (!cur()) selected = null;
  save();
  refresh();
  render();
}

function refresh(quick = false) {
  issues = C.check(state, quick);
  const bad = new Set(issues.filter((i) => i.level === "bad").flatMap((i) => [...i.ids, i.door]));
  stage?.update(state, selected, bad);
  $("undo").disabled = !past.length;
  $("redo").disabled = !future.length;
  paintPill();
  live.forEach((f) => f());
}

let eyeTold = false; // 방 안에서 한 번 걸어 봤으면 안내를 치워요
function paintPill() {
  const pill = $("pill"), bad = issues.filter((i) => i.level === "bad").length, warn = issues.length - bad;
  pill.className = "pill";
  pill.disabled = false;
  $("turn").hidden = !cur() || stage?.view === "eye";
  pill.hidden = stage?.view === "eye" && eyeTold;
  if (stage?.view === "eye") {
    pill.textContent = "바닥을 누르면 그리로 가요";
    pill.classList.add("is-tip");
    pill.disabled = true;
  } else if (bad) {
    pill.textContent = `안 맞는 곳 ${bad}개`;
    pill.classList.add("is-bad");
  } else if (warn) {
    pill.textContent = `확인할 곳 ${warn}개`;
    pill.classList.add("is-warn");
  } else if (!state.items.length) {
    pill.textContent = state.sample ? "예시 방이에요" : "빈방이에요";
    pill.classList.add("is-tip");
    pill.disabled = true;
  } else pill.textContent = "걸리는 곳 없어요";
  const t = $("tab-check");
  const n = bad || warn;
  t.replaceChildren("확인", ...(n ? [h("b", { cls: bad ? "" : "is-warn", "aria-label": `${n}개` }, String(n))] : []));
}

let toastTimer;
function toast(text) {
  const t = $("toast");
  t.textContent = text;
  t.classList.add("on");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(hideToast, 1800 + text.length * 50);
}
function hideToast() {
  $("toast").classList.remove("on");
}

// ===== 입력 칸 =====
const parseNum = (v) => {
  // "285.5cm", "2855mm"처럼 단위를 붙여 적어도 읽어요
  const m = String(v).trim().replace(/,(?=\d{3}(\D|$))/g, "").replace(",", ".").match(/^(-?\d+(?:\.\d+)?)\s*(mm|cm|m|센티|밀리)?$/i);
  if (!m) return NaN;
  const unit = (m[2] || "cm").toLowerCase();
  if (!m[2] && Number(m[1]) < 10) return Math.round(Number(m[1]) * 100) / 100; // 3.12처럼 m로 적은 값을 알아보게
  return C.round1(Number(m[1]) * (unit === "mm" || unit === "밀리" ? 0.1 : unit === "m" ? 100 : 1));
};
// 범위를 벗어난 값에 대한 안내. mm로 적은 것 같으면 cm 값을 알려 줘요.
function outOfRange(v, a, b, name = "") {
  const mm = v / 10;
  if (v > b && mm >= a && mm <= b) return `cm로 적어 주세요. ${C.fmt(v)}mm라면 ${C.fmt(mm)}cm예요.`;
  if (v > 0 && v < a && v * 100 >= a && v * 100 <= b) return `cm로 적어 주세요. ${v}m라면 ${C.fmt(v * 100)}cm예요.`;
  return `${name}${C.fmt(a)}에서 ${C.fmt(b)}cm 사이로 적어 주세요.`;
}
let uid = 0;
function num(label, get, set, [min, max], { rerender = false, done } = {}) {
  const id = `f${uid++}`;
  const err = h("span", { cls: "err", id: `${id}e`, role: "alert", hidden: true });
  const lim = () => [typeof min === "function" ? min() : min, typeof max === "function" ? max() : max];
  const show = () => {
    if (document.activeElement !== input) input.value = C.fmt(get());
  };
  const apply = () => {
    const v = parseNum(input.value), [a, b] = lim();
    const ok = v >= a && v <= b;
    err.hidden = ok;
    input.setAttribute("aria-invalid", String(!ok));
    if (!ok) {
      err.textContent = Number.isNaN(v) ? "숫자로 적어 주세요." : b - a < 0.1 ? "방에 꽉 차서 옮길 자리가 없어요." : outOfRange(v, a, b);
      return;
    }
    input.value = C.fmt(v);
    done?.();
    if (C.round1(v) !== C.round1(get())) change(() => set(C.round1(v)), { rerender });
  };
  const input = h("input", {
    id, type: "text", inputmode: "decimal", autocomplete: "off", enterkeyhint: "done", value: C.fmt(get()), "aria-describedby": `${id}e`,
    onchange: apply, onfocus: (e) => e.target.select(),
    onkeydown: (e) => { if (e.key === "Enter") e.target.blur(); },
  });
  live.push(() => { if (err.hidden) show(); });
  return h("label", { cls: "field", for: id }, label, h("span", { cls: "num" }, input, h("span", {}, "cm")), err);
}
function pickOne(label, options, value, set) {
  return h("label", { cls: "field" }, label,
    h("select", { onchange: (e) => set(e.target.value) },
      Object.entries(options).map(([v, t]) => {
        const o = h("option", { value: v }, t);
        o.selected = v === value;
        return o;
      })));
}
const group = (title, ...kids) => h("section", { cls: "group" }, title && h("h2", {}, title), ...kids);
const btn = (text, onclick, cls = "", extra = {}) => h("button", { type: "button", cls: `btn ${cls}`, onclick, ...extra }, text);

// ===== 탭: 방 =====
const HINGE = { l: "왼쪽", r: "오른쪽" };
const SWING = { in: "방 안으로 열려요", out: "방 밖으로 열려요", slide: "옆으로 밀어요" };

function openingFields(o) {
  const len = () => C.wallFrame(state.room, o.side).len;
  const door = o.kind === "door";
  return h("div", { cls: "stack" },
    pickOne("어느 벽", C.SIDES, o.side, (v) => change(() => {
      o.side = v;
      o.w = Math.min(o.w, len());
      o.pos = Math.min(o.pos, C.round1(len() - o.w));
    }, { rerender: true })),
    h("p", { cls: "hint" }, "그 벽을 바라보고 섰을 때, 왼쪽 모서리부터 재요."),
    h("div", { cls: "row" },
      num("왼쪽 모서리에서", () => o.pos, (v) => { o.pos = v; }, [0, () => len() - o.w]),
      num("폭", () => o.w, (v) => { o.w = v; }, [door ? C.DOOR_MIN : 20, () => len() - o.pos]),
      num("높이", () => o.h, (v) => { o.h = v; }, [20, () => state.room.h - o.sill]),
      !door && num("바닥에서", () => o.sill, (v) => { o.sill = v; }, [0, () => state.room.h - o.h])),
    door && h("div", { cls: "row two" },
      pickOne("여는 방법", SWING, o.swing, (v) => change(() => { o.swing = v; }, { rerender: true })),
      o.swing !== "slide" && pickOne("경첩 (안에서 볼 때)", HINGE, o.hinge, (v) => change(() => { o.hinge = v; }))),
    btn(door ? "이 문 빼기" : "이 창문 빼기", () => change(() => { state.open = state.open.filter((x) => x !== o); }, { rerender: true }), "danger"));
}

let openId = null; // 펼쳐 둔 문·창문·기둥
function fold(id, title, make) {
  const d = h("details", { ontoggle: () => {
    if (d.open) {
      openId = id;
      if (stage && stage.view !== "top") setView("top");
    } else if (openId === id) openId = null;
  } }, h("summary", {}, title), make());
  d.open = openId === id;
  return d;
}

function addOpening(kind) {
  const { room } = state;
  const base = kind === "door" ? { w: 80, h: Math.min(205, room.h), sill: 0 } : { w: 120, h: Math.min(120, room.h - 90), sill: 90 };
  // 겹치지 않는 벽 자리를 찾아 넣어요
  let spot = null;
  for (const side of kind === "door" ? ["s", "e", "n", "w"] : ["n", "w", "e", "s"]) {
    const len = C.wallFrame(room, side).len, w = Math.min(base.w, len);
    for (let pos = Math.min(20, len - w); pos <= len - w && !spot; pos += 10) {
      if (!state.open.some((o) => o.side === side && pos < o.pos + o.w && o.pos < pos + w)) spot = { side, pos: C.round1(pos), w };
    }
    if (spot) break;
  }
  if (!spot) return toast("벽에 남은 자리가 없어요.");
  const o = { id: C.newId(), kind, hinge: "l", swing: "in", ...base, ...spot };
  openId = o.id;
  change(() => state.open.push(o), { rerender: true });
}
function addColumn() {
  const { room } = state;
  const c = { id: C.newId(), x: 0, z: 0, w: Math.min(30, room.w), d: Math.min(30, room.d), h: room.h };
  openId = c.id;
  change(() => state.cols.push(c), { rerender: true });
}

function roomTab() {
  const { room } = state;
  const size = (label, k, lim) => num(label, () => room[k], (v) => {
    const oldH = room.h;
    C.keepFlush(state, () => { room[k] = v; });
    state.cols.forEach((c) => {
      if (c.h === oldH || c.h > room.h) c.h = room.h;
      c.w = Math.min(c.w, room.w);
      c.d = Math.min(c.d, room.d);
      c.x = Math.min(c.x, C.round1(room.w - c.w));
      c.z = Math.min(c.z, C.round1(room.d - c.d));
    });
    state.sample = false;
  }, lim);
  const back = btn("보관해 둔 방 열기", swapKept, "", { hidden: !hasKept() });
  live.push(() => { back.hidden = !hasKept(); });
  return [
    state.sample && h("section", { cls: "group start" },
      h("h2", {}, "먼저 방을 재 볼까요?"),
      h("p", { cls: "hint" }, "지금은 예시 방이에요. 줄자만 있으면 어디를 재는지 그림으로 하나씩 알려 드려요."),
      btn("줄자로 재서 넣기", openWizard, "main")),
    group("방 크기",
      h("div", { cls: "row" }, size("가로", "w", C.LIMITS.room), size("세로", "d", C.LIMITS.room), size("천장 높이", "h", C.LIMITS.height)),
      h("p", { cls: "hint" }, "가로와 세로는 ‘위에서’ 본 그림이 기준이에요.")),
    group("분위기", h("div", { cls: "moods" }, Object.entries(MOODS).map(([id, m]) =>
      h("button", { type: "button", "aria-pressed": String(state.mood === id), onclick: () => change(() => { state.mood = id; }, { rerender: true }) },
        h("i", {}, h("span", { style: `background:${m.wall}` }), h("span", { style: `background:${m.tone}` })), m.name)))),
    group("문과 창문",
      state.open.length
        ? h("div", {}, state.open.map((o) => fold(o.id, `${o.kind === "door" ? "문" : "창문"} · ${C.SIDES[o.side]}`, () => openingFields(o))))
        : h("p", { cls: "hint" }, "문을 넣어야 열릴 때 가구에 걸리는지 확인할 수 있어요."),
      h("div", { cls: "btns" }, btn("문 더하기", () => addOpening("door")), btn("창문 더하기", () => addOpening("window")))),
    group("기둥과 튀어나온 벽",
      h("p", { cls: "hint" }, "네모반듯하지 않은 방은 튀어나온 만큼을 기둥으로 넣어요."),
      state.cols.length > 0 && h("div", {}, state.cols.map((c, i) => fold(c.id, `기둥 ${i + 1}`, () => h("div", { cls: "stack" },
        h("div", { cls: "row" },
          num("가로", () => c.w, (v) => { c.w = v; c.x = Math.min(c.x, C.round1(room.w - v)); }, [1, () => room.w]),
          num("세로", () => c.d, (v) => { c.d = v; c.z = Math.min(c.z, C.round1(room.d - v)); }, [1, () => room.d]),
          num("높이", () => c.h, (v) => { c.h = v; }, [1, () => room.h])),
        h("div", { cls: "row two" },
          num("왼쪽 벽에서", () => c.x, (v) => { c.x = v; }, [0, () => room.w - c.w]),
          num("위쪽 벽에서", () => c.z, (v) => { c.z = v; }, [0, () => room.d - c.d])),
        btn("이 기둥 빼기", () => change(() => { state.cols = state.cols.filter((x) => x !== c); }, { rerender: true }), "danger"))))),
      btn("기둥 더하기", addColumn)),
    group("이 방 관리하기",
      !PREVIEW && h("p", { cls: "hint" }, "링크를 다른 기기에서 열면 같은 방이 나와요. 링크 안에 방 크기와 가구가 들어 있어요."),
      h("div", { cls: "btns" },
        !PREVIEW && btn("링크 복사하기", copyLink),
        back,
        !state.sample && btn("새 방 재기", openWizard))),
  ];
}

// ===== 탭: 가구 =====
const ICONS = {
  pc: "M3 14h18M5 14v6M19 14v6M7.5 4h9v6h-9zM12 10v2M9.5 12h5",
  office: "M8 3.5h8v8H8zM6 14h12M12 14v4M12 18l-5 2.5M12 18l5 2.5M5 10v4M19 10v4",
  bed: "M3 18v-9M21 18v-4a2 2 0 0 0-2-2H3M3 15.500h18M6 12V9.500h5V12",
  sofa: "M5 12V8a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v4M3 12a2 2 0 0 1 4 0v2h10v-2a2 2 0 0 1 4 0v5H3zM5 17v2M19 17v2M12 6v8",
  chair: "M7 4v10h10V4M7 8h10M7 14v6M17 14v6",
  desk: "M3 8h18M4.5 8v11M19.5 8v11M13 8v5h6.5",
  table: "M3 8h18M6 8l-1 11M18 8l1 11",
  wardrobe: "M5 3h14v17H5zM12 3v17M10 11v2M14 11v2M7 20v1M17 20v1",
  drawer: "M4 5h16v13H4zM4 9.300h16M4 13.600h16M11 7.200h2M11 11.500h2M11 15.800h2M6 18v2M18 18v2",
  night: "M6 7h12v10H6zM6 12h12M11.5 9.500h1M11.5 14.500h1M8 17v3M16 17v3",
  shelf: "M6 3h12v18H6zM6 9h12M6 15h12M9 5v4M11 5.500V9M14 11v4",
  tvstand: "M3 10h18v6H3zM9 10v6M15 10v6M5 16v2M19 16v2",
  tv: "M3 6h18v11H3zM8 20h8",
  fridge: "M6 3h12v18H6zM6 10h12M9 6v2M9 12v4",
  washer: "M5 3h14v18H5zM5 7h14M16 5h.500M12 18a4 4 0 1 0 0-8 4 4 0 0 0 0 8",
  lamp: "M9 4h6l2 6H7zM12 10v10M8.5 20h7",
  plant: "M8 15h8l-1 6H9zM12 15V9M12 11c-4 0-5-3-5-5 3 0 5 1 5 5zM12 9c0-4 2-6 5-6 0 3-1 6-5 6z",
  rug: "M4 7h16v10H4zM6.5 9.500h11v5h-11z",
  box: "M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8",
};
let told = false;
function addItem(it, message) {
  // 같은 이름이 있으면 번호를 붙여 구분해요
  const base = it.name.replace(/ \d+$/, "");
  for (let n = 2; state.items.some((i) => i.name === it.name); n++) it.name = `${base} ${n}`;
  const free = C.findSpot(state, it);
  selected = it.id;
  change(() => state.items.push(it), { rerender: true });
  toPanel();
  if (!free && message?.includes("읽")) toast(`${message} 놓을 자리는 ‘확인’에서 찾아 봐요.`);
  else if (!free) toast("이대로는 놓을 자리가 없어요. ‘확인’에서 정리해 봐요.");
  else if (message) toast(message);
}

function itemTab() {
  const it = cur();
  if (it) return itemEditor(it);
  let draft = "";
  const area = h("textarea", { id: "spec", placeholder: "예: 3인 소파 W2100 x D900 x H850mm", "aria-label": "상품 정보", oninput: (e) => { draft = e.target.value; } });
  const msg = h("p", { cls: "err", role: "alert", hidden: true });
  return [
    group("어떤 가구를 놓을까요?",
      h("div", { cls: "kinds" }, Object.entries(C.TYPES).map(([type, t]) =>
        h("button", { type: "button", onclick: () => {
          addItem(C.makeItem(type), told ? "" : "실제 크기로 바꾸고, 끌어서 옮겨 봐요.");
          told = true;
        } }, icon(ICONS[type]), t.name)))),
    group("상품 정보로 넣기",
      h("p", { cls: "hint" }, "쇼핑몰의 크기 글을 붙여 넣으면 숫자를 읽어요. 숫자만 있으면 가로, 깊이, 높이 순서로 봐요."),
      area, msg,
      btn("가구 만들기", () => {
        const p = C.parseSpec(draft);
        msg.hidden = !!p;
        if (!p) {
          msg.textContent = "크기를 찾지 못했어요. ‘가로 210 깊이 90 높이 85’처럼 적어 주세요.";
          return;
        }
        const all = p.w && p.d && p.h;
        const KO = { w: "가로", d: "깊이", h: "높이" };
        const thin = ["w", "d", "h"].find((k) => p[k] && p[k] < C.minSize(p.type, k));
        if (thin) {
          msg.hidden = false;
          msg.textContent = `${C.josa(KO[thin], "을", "를")} ${C.fmt(p[thin])}cm로 읽었는데 너무 작아요. ‘120cm’나 ‘1.2m’처럼 단위까지 적어 주세요.`;
          return;
        }
        const over = { ok: false };
        for (const k of ["w", "d", "h"]) if (p[k]) over[k] = p[k];
        addItem(C.makeItem(p.type, over), all ? `${C.fmt(p.w)} × ${C.fmt(p.d)} × ${C.fmt(p.h)}cm로 읽었어요. 맞는지 봐 주세요.` : "못 읽은 크기가 있어요. 빈 곳은 흔한 크기로 넣었어요.");
      })),
    state.items.length > 0 && group("놓은 가구", h("ul", { cls: "list" }, state.items.map((i) =>
      h("li", {}, h("button", { type: "button", onclick: () => { select(i.id); toPanel(); } },
        h("span", { cls: `dot sw-${FINISHES[i.fin].kind}`, style: `background-color:${FINISHES[i.fin].color}` }),
        h("span", {}, i.name, h("small", {}, `${C.fmt(i.w)} × ${C.fmt(i.d)} × ${C.fmt(i.h)}cm`)),
        !i.ok && h("span", { cls: "tag" }, "크기 확인 전")))))),
  ];
}

// 가구마다 어울리는 재질만 보여 줘요
const SOFT = ["fabric", "leather"];
const KINDS = { bed: SOFT, sofa: SOFT, office: SOFT, rug: ["fabric"], chair: ["wood", "paint", ...SOFT], box: ["wood", "paint", "stone", ...SOFT] };
const OPEN_LABEL = { desk: "의자를 뺄 공간", pc: "의자를 뺄 공간", drawer: "서랍을 열 공간", night: "서랍을 열 공간" };

const turnItem = (it, deg) => change(() => {
  C.keepFlush(state, () => { it.r = (((it.r + deg) % 360) + 360) % 360; });
});
const typed = new Map(); // 가구마다 직접 적은 크기 칸
function itemEditor(it) {
  const resize = (k) => (v) => {
    C.keepFlush(state, () => { it[k] = v; });
  };
  // 세 칸을 모두 직접 적었을 때만 확인한 것으로 봐요
  const size = (label, k) => num(label, () => it[k], resize(k), [C.minSize(it.type, k), C.LIMITS.item[1]], { done: () => {
    const did = typed.get(it.id) || new Set();
    typed.set(it.id, did.add(k));
    if (did.size === 3 && !it.ok) change(() => { it.ok = true; });
  } });
  const nudge = (dx, dz) => change(() => {
    it.x += dx * step;
    it.z += dz * step;
    C.clampItem(state, it);
  });
  const turn = (deg) => turnItem(it, deg);
  const arrow = (label, d, dx, dz, at) => h("button", { type: "button", "aria-label": label, style: `grid-area:${at}`, onclick: () => nudge(dx, dz) }, icon(d));
  const gapBox = h("dl", { cls: "gaps" });
  const paintGaps = () => {
    const g = C.gaps(state, it);
    const rows = ["back", "left", "right", "front"].map((k) => {
      const side = C.roomSide(it, k), face = { front: "앞면", back: "뒷면", left: "옆면", right: "반대 옆면" }[k];
      return { side, k, name: side ? (k === "front" ? `${side} (앞)` : side) : face, g: g[k] };
    });
    if (rows[0].side) rows.sort((a, b) => "위왼오아".indexOf(a.side[0]) - "위왼오아".indexOf(b.side[0]));
    gapBox.replaceChildren(...rows.flatMap(({ name, g: q }) => [h("dt", {}, name),
      h("dd", {}, q.over > 0.05 ? `벽을 ${C.fmt(q.over)}cm 넘음` : q.gap < 0.05 && q.item && C.overlap(C.itemPoly(it), C.itemPoly(q.item)) ? `${C.josa(q.name, "과", "와")} 겹침` : q.gap < 0.05 ? `${q.name}에 붙음` : `${C.josa(q.name, "과", "와")} ${C.fmt(q.gap)}cm`)]));
  };
  paintGaps();
  live.push(paintGaps);
  const sure = h("input", { type: "checkbox", checked: it.ok, onchange: (e) => change(() => { it.ok = e.target.checked; }) });
  live.push(() => { sure.checked = it.ok; });
  const steps = h("div", { cls: "btns" }, [1, 5, 10].map((n) => btn(`${n}cm`, (e) => {
    step = n;
    [...steps.children].forEach((b) => { b.classList.toggle("on", b === e.currentTarget); b.setAttribute("aria-pressed", String(b === e.currentTarget)); });
    mid.textContent = `${n}cm`;
  }, step === n ? "on" : "", { "aria-pressed": String(step === n) })));
  const mid = h("span", { cls: "mid", style: "grid-area:2/2" }, `${step}cm`);

  const mine = h("ul", { cls: "list mine" });
  const paintMine = () => {
    if (dragging) return;
    const list = issues.filter((i) => i.ids.includes(it.id));
    mine.hidden = !list.length;
    mine.replaceChildren(...issueRows(list));
  };
  paintMine();
  live.push(paintMine);

  return [
    h("div", { cls: "head" },
      h("h2", {}, it.name),
      btn("← 가구 더 넣기", () => { select(null); toPanel(); }, "small")),
    group("크기",
      h("div", { cls: "row" }, size("가로", "w"), size("깊이", "d"), size("높이", "h")),
      h("label", { cls: "sure" }, sure, h("span", {}, "실제 크기를 확인했어요", h("small", {}, "세 칸이 모두 상품 크기와 같으면 체크해요"))),
      it.type === "pc" && h("p", { cls: "hint" }, "높이는 상판까지예요. 모니터는 그림에만 있어요.")),
    group("자리",
      h("div", { cls: "move" },
        h("div", { cls: "pad" },
          arrow("위로", "M12 19V5M6 11l6-6 6 6", 0, -1, "1/2"), arrow("왼쪽으로", "M19 12H5M11 6l-6 6 6 6", -1, 0, "2/1"), mid,
          arrow("오른쪽으로", "M5 12h14M13 6l6 6-6 6", 1, 0, "2/3"), arrow("아래로", "M12 5v14M6 13l6 6 6-6", 0, 1, "3/2")),
        h("div", { cls: "group" }, gapBox)),
      steps,
      h("div", { cls: "row two" },
        num("왼쪽 벽에서", () => it.x - C.half(it)[0], (v) => { it.x = v + C.half(it)[0]; C.clampItem(state, it); }, [0, () => Math.max(0, state.room.w - C.half(it)[0] * 2)]),
        num("위쪽 벽에서", () => it.z - C.half(it)[1], (v) => { it.z = v + C.half(it)[1]; C.clampItem(state, it); }, [0, () => Math.max(0, state.room.d - C.half(it)[1] * 2)])),
      h("div", { cls: "btns" }, btn("↺ 90°", () => turn(-90), "", { "aria-label": "왼쪽으로 90° 돌리기" }), btn("↻ 90°", () => turn(90), "", { "aria-label": "오른쪽으로 90° 돌리기" }), btn("↺ 15°", () => turn(-15), "", { "aria-label": "왼쪽으로 15° 돌리기" }), btn("↻ 15°", () => turn(15), "", { "aria-label": "오른쪽으로 15° 돌리기" })),
      mine),
    h("section", { cls: "group" }, h("h2", {}, "색과 재질"), h("div", { cls: "sw" }, Object.entries(FINISHES)
      .filter(([id, f]) => id === it.fin || (KINDS[it.type] || ["wood", "paint", "stone"]).includes(f.kind))
      .map(([id, f]) => h("button", { type: "button", "aria-pressed": String(it.fin === id),
        onclick: (e) => {
          change(() => { it.fin = id; });
          [...e.currentTarget.parentNode.children].forEach((b) => b.setAttribute("aria-pressed", String(b === e.currentTarget)));
        } }, h("i", { cls: `sw-${f.kind}`, style: `background-color:${f.color}` }), f.name)))),
    it.type !== "rug" && group("쓸 때 필요한 공간",
      h("div", { cls: "row two" },
        num(OPEN_LABEL[it.type] || "앞에 비울 공간", () => it.open, (v) => { it.open = v; }, C.LIMITS.open),
        num("바닥에서 띄우기", () => it.e, (v) => { it.e = v; }, [0, () => Math.max(0, state.room.h - it.h)])),
      h("p", { cls: "hint" }, "문이나 서랍을 연 길이를 넣으면 앞이 막히는지 확인해요.")),
    h("section", { cls: "group" },
      h("label", { cls: "field" }, "이름", h("input", { type: "text", maxlength: 20, value: it.name, onchange: (e) => change(() => { it.name = e.target.value.trim() || C.TYPES[it.type].name; }, { rerender: true }) })),
      h("div", { cls: "btns" },
        btn("하나 더", () => addItem({ ...it, id: C.newId() }, "하나 더 넣었어요.")),
        btn("빼기", () => {
          const name = it.name;
          selected = null;
          change(() => { state.items = state.items.filter((x) => x.id !== it.id); }, { rerender: true });
          toPanel();
          toast(`${C.josa(name, "을", "를")} 뺐어요. 되돌리기를 누르면 다시 나와요.`);
        }, "danger"))),
  ];
}

// 안 맞는 곳 한 줄: 왜 안 맞는지와 어떻게 옮기면 되는지
function issueRows(list, onOpen) {
  const seen = new Set(), told = new Set(); // 같은 가구를 옮기라는 말은 한 번만 해요
  return list.map((i) => {
    const bad = i.level === "bad" && i.ids.length > 0;
    const fix = bad ? C.suggest(state, i) : null;
    let text = "", act = "옮기기";
    if (fix?.big) text = `${C.josa(fix.name, "이", "가")} 방보다 커서 들어가지 않아요. 더 작은 크기를 찾아 봐요.`;
    else if (fix?.turn) {
      text = `${C.josa(fix.name, "을", "를")} ${{ 90: "오른쪽으로 90°", 270: "왼쪽으로 90°", 180: "반대로" }[fix.turn]} 돌리면 돼요.`;
      act = "돌리기";
    } else if (fix?.spot) text = `${C.josa(fix.name, "을", "를")} 빈자리로 옮기면 돼요.`;
    else if (fix) text = `${C.josa(fix.name, "을", "를")} ${fix.way}으로 ${fix.cm}cm 옮기면 돼요.`;
    else if (bad && i.text.includes("천장보다")) {
      const it = state.items.find((x) => x.id === i.ids[0]);
      text = it.e > 0 && it.h <= state.room.h ? `바닥에서 ${C.fmt(state.room.h - it.h)}cm까지만 띄울 수 있어요.` : `높이가 ${C.fmt(state.room.h)}cm보다 낮은 상품을 찾아 봐요.`;
    } else if (bad) text = state.items.length > 1 ? "하나만 옮겨서는 풀기 어려워요. 확인 탭에서 한 번에 정리해 봐요." : "이 방에는 놓을 자리를 못 찾았어요. 더 작은 크기를 찾아 봐요.";
    const again = seen.has(text) || (fix && told.has(fix.id)) || (onOpen && text.startsWith("하나만"));
    seen.add(text);
    if (fix) told.add(fix.id);
    return h("li", {},
      onOpen && i.ids.length
        ? h("button", { type: "button", cls: `issue is-${i.level}`, onclick: () => onOpen(i) }, h("span", {}, i.text))
        : h("div", { cls: `issue is-${i.level}` }, h("span", {}, i.text)),
      text && !again && h("div", { cls: "fix" }, h("span", {}, text),
        fix && !fix.big && btn(act, () => {
          const it = state.items.find((x) => x.id === fix.id);
          change(() => {
            Object.assign(it, { x: fix.x, z: fix.z, r: fix.r });
            C.clampItem(state, it);
          });
          stage?.fit();
        }, "", { "aria-label": text })));
  });
}

// ===== 탭: 확인 =====
// 여러 곳이 안 맞을 때 가구 전체를 다시 놓아요
function tidyBox(count) {
  const out = h("p", { cls: "hint", role: "status", hidden: true });
  const go = btn("한 번에 정리하기", () => {
    go.disabled = true;
    go.textContent = "자리를 찾고 있어요…";
    setTimeout(() => {
      const r = C.arrange(state);
      go.disabled = false;
      go.textContent = "한 번에 정리하기";
      if (r && !r.drop) {
        place(r.places);
        toast("가구를 다시 놓았어요. 되돌릴 수 있어요.");
        return;
      }
      out.hidden = false;
      out.textContent = r ? `지금 크기로는 모두 놓을 자리를 못 찾았어요. ${C.josa(r.drop.name, "을", "를")} 빼면 나머지는 걸리지 않게 놓을 수 있어요.`
        : "지금 크기로는 모두 놓을 자리를 못 찾았어요. 큰 가구를 빼거나 더 작은 크기를 찾아 봐요.";
      go.hidden = lead.hidden = true;
      if (r) out.after(btn(`${r.drop.name} 빼고 정리하기`, () => {
        state.items = state.items.filter((i) => i.id !== r.drop.id);
        place(r.places);
        toast(`${C.josa(r.drop.name, "을", "를")} 빼고 다시 놓았어요. 되돌릴 수 있어요.`);
      }, "main"));
    }, 40);
  }, "main");
  const lead = h("p", { cls: "hint" }, count > 1 ? "가구를 모두 걸리지 않는 자리로 다시 놓아 봐요." : "하나만 옮겨서는 풀기 어려워요. 전체를 다시 놓아 봐요.");
  return h("div", { cls: "group tidy" }, lead, go, out);
}
function place(places) {
  change(() => places.forEach((p) => Object.assign(state.items.find((i) => i.id === p.id), p)));
  stage?.fit();
}

function checkTab() {
  const box = h("div", { cls: "body-in group" });
  const paint = () => {
    const bad = issues.filter((i) => i.level === "bad").length;
    const guess = state.items.filter((i) => !i.ok);
    const movable = issues.filter((i) => i.level === "bad" && i.ids.length && !i.text.includes("천장보다"));
    const tidy = state.items.length > 1 && (movable.length > 1 || movable.some((i) => !C.suggest(state, i))) ? movable.length : 0;
    const verdict = !state.items.length ? "아직 놓은 가구가 없어요."
      : bad ? `이대로는 안 맞는 곳이 ${bad}개 있어요.`
        : issues.length ? "들어가지만 확인할 곳이 있어요." : "걸리는 곳 없이 들어가요.";
    box.replaceChildren(
      h("p", { cls: "verdict" }, verdict),
      ...(tidy ? [tidyBox(tidy)] : []),
      ...(!state.items.length ? [btn("가구 넣으러 가기", () => { setTab("item"); toPanel(); }, "main")] : []),
      h("ul", { cls: "list" }, issueRows(issues, (i) => {
        setView("top");
        select(i.ids[0]);
        document.querySelector(".mine")?.scrollIntoView({ block: "end" });
      })),
      ...(state.sample && state.items.length ? [h("p", { cls: "hint" }, "아직 예시 방 크기예요. 방을 재서 넣어야 믿을 수 있어요.")] : []),
      ...(guess.length ? [h("p", { cls: "hint" }, `크기를 아직 확인하지 않은 가구: ${guess.map((g) => g.name).join(", ")}`)] : []),
    );
  };
  paint();
  live.push(paint);
  return [
    box,
    group("이렇게 확인해요",
      h("p", { cls: "hint" }, `벽·기둥·가구끼리 겹치는지, 방문이 열릴 때 걸리는지, 서랍이나 옷장 문을 열 자리가 있는지 봐요. 문에서 가구까지 갈 길은 ${C.PATH_OK}cm를 기준으로 어림해요.`),
      h("p", { cls: "hint" }, "걸레받이, 콘센트, 창틀 손잡이는 계산하지 않아요. 5cm보다 적게 남는 자리는 사기 전에 한 번 더 재 봐요.")),
  ];
}

// ===== 탭과 고르기 =====
function render() {
  live = [];
  const body = $("body");
  body.replaceChildren(...{ room: roomTab, item: itemTab, check: checkTab }[tab]().filter(Boolean));
  body.setAttribute("aria-labelledby", `tab-${tab}`);
  document.querySelectorAll("[data-tab]").forEach((b) => {
    b.setAttribute("aria-selected", String(b.dataset.tab === tab));
    b.tabIndex = b.dataset.tab === tab ? 0 : -1;
  });
}
// 휴대폰에서는 방 그림을 화면 맨 위에 붙이고, 입력 칸을 처음부터 보여 줘요
function toPanel() {
  if (!matchMedia("(max-width: 860px)").matches) return;
  const top = document.querySelector(".app").getBoundingClientRect().top + scrollY;
  window.scrollTo({ top, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}
function setTab(t) {
  tab = t;
  hideToast();
  if (t !== "item") selected = null;
  refresh();
  render();
}
function select(id) {
  if (id === selected && (tab === "item" || !id)) return;
  selected = id;
  if (id) tab = "item";
  refresh();
  render();
}
document.querySelectorAll("[data-tab]").forEach((b, i, all) => {
  b.addEventListener("click", () => {
    if (b.dataset.tab === "item") selected = null;
    setTab(b.dataset.tab);
    toPanel();
  });
  b.addEventListener("keydown", (e) => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!d) return;
    const n = all[(i + d + all.length) % all.length];
    n.focus();
    n.click();
  });
});

// ===== 줄자 안내 =====
// 안쪽 모서리를 바라본 방 그림. 잴 곳만 주황색으로 보여 줘요.
function diagram(kind) {
  const P = { a: [40, 76], b: [160, 40], c: [280, 76], a2: [40, 156], b2: [160, 120], c2: [280, 156], f: [160, 192] };
  const poly = (ps, fill) => s("polygon", { points: ps.map((p) => p.join()).join(" "), fill, stroke: "var(--faint)", "stroke-width": 1.2, "stroke-linejoin": "round" });
  const mix = (p, q, k) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
  // 왼쪽 벽(a-b)이나 오른쪽 벽(b-c) 위의 점
  const on = (l, k, y) => {
    const [p, q] = l ? [P.a2, P.b2] : [P.b2, P.c2];
    const m = mix(p, q, k);
    return [m[0], m[1] - 80 * y];
  };
  const hot = (p, q) => {
    const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy), nx = (-dy / L) * 6, ny = (dx / L) * 6;
    return s("g", { stroke: "var(--accent)", "stroke-width": 3.5, "stroke-linecap": "round" },
      s("line", { x1: p[0], y1: p[1], x2: q[0], y2: q[1] }),
      ...[p, q].map((e) => s("line", { x1: e[0] - nx, y1: e[1] - ny, x2: e[0] + nx, y2: e[1] + ny })));
  };
  const label = (x, y, t) => s("text", { x, y, fill: "var(--text)", "font-size": 13, "font-weight": 600, "text-anchor": "middle" }, t);
  const door = (hotFill) => poly([on(true, 0.3, 0), on(true, 0.62, 0), on(true, 0.62, 0.78), on(true, 0.3, 0.78)], hotFill);
  const win = (hotFill) => poly([on(false, 0.3, 0.35), on(false, 0.75, 0.35), on(false, 0.75, 0.8), on(false, 0.3, 0.8)], hotFill);
  const kids = [
    poly([P.a2, P.b2, P.c2, P.f], "var(--line-strong)"),
    poly([P.a, P.b, P.b2, P.a2], "var(--surface)"), poly([P.b, P.c, P.c2, P.b2], "var(--surface)"),
    door("var(--bg)"), win("var(--bg)"),
  ];
  const drop = (p) => [p[0], p[1] - 4];
  if (kind === "w") kids.push(hot(drop(P.b2), drop(P.c2)), label(232, 172 + 18, "가로"));
  if (kind === "d") kids.push(hot(drop(P.a2), drop(P.b2)), label(88, 172 + 18, "세로"));
  if (kind === "h") kids.push(hot(P.b, P.b2), label(190, 72, "높이"));
  if (kind === "door") kids.push(hot(on(true, 0, 0.12), on(true, 0.3, 0.12)), hot(on(true, 0.3, 0.45), on(true, 0.62, 0.45)), label(56, 128, "①"), label(95, 92, "②"));
  if (kind === "win") kids.push(hot(on(false, 0, 0.6), on(false, 0.3, 0.6)), hot(on(false, 0.3, 0.6), on(false, 0.75, 0.6)), hot(on(false, 0.5, 0), on(false, 0.5, 0.35)), label(177, 66, "①"), label(224, 66, "②"), label(236, 130, "③"));
  return s("svg", { viewBox: "0 18 320 184", role: "img", "aria-label": "잴 곳을 주황색으로 표시한 방 그림" }, kids);
}

// 위에서 본 방 그림에서 벽을 눌러 골라요
function wallPick(w, d, value, set) {
  const k = 104 / Math.max(w, d);
  const box = h("div", { cls: "walls", role: "group", "aria-label": "어느 벽에 있나요?" });
  const room = h("span", { cls: "walls-room", style: `width:${Math.max(48, w * k)}px;height:${Math.max(48, d * k)}px`, "aria-hidden": "true" }, "방");
  const make = (side) => h("button", { type: "button", cls: `wall-${side}`, "aria-pressed": String(side === value), onclick: () => {
    room.dataset.side = side;
    [...box.querySelectorAll("button")].forEach((b) => b.setAttribute("aria-pressed", String(b.classList.contains(`wall-${side}`))));
    set(side);
  } }, C.SIDES[side]);
  room.dataset.side = value;
  box.append(make("n"), make("w"), room, make("e"), make("s"));
  return box;
}

let measured = null; // 재다가 닫아도 적은 값은 남겨 둬요
function openWizard() {
  const dlg = $("wiz");
  const v = measured ||= { w: "", d: "", h: "", door: true, ds: "s", dp: "", dw: "", dh: "", dhinge: "l", dswing: "in", win: true, ws: "n", wp: "", ww: "", wh: "", wsill: "" };
  let at = 0;
  const F = (label, k) => ({ label, k });
  const len = (side) => (side === "n" || side === "s" ? parseNum(v.w) : parseNum(v.d));
  const range = (k, lo, hi, name) => {
    const n = parseNum(v[k]);
    if (Number.isNaN(n)) return `${C.josa(name, "을", "를")} 숫자로 적어 주세요.`;
    return n < lo || n > hi ? outOfRange(n, lo, hi, `${C.josa(name, "은", "는")} `) : "";
  };
  const fits = (side, p, w, what) => {
    const L = len(side), end = parseNum(v[p]) + parseNum(v[w]);
    return end > L + 0.05 ? `${C.SIDES[side]} 길이가 ${C.fmt(L)}cm인데 ${what} 끝이 ${C.fmt(end)}cm예요. 다시 재 봐요.` : "";
  };
  const STEPS = [
    { pic: "w", title: "방의 가로를 재요", tip: "벽에서 맞은편 벽까지예요. 양쪽 끝과 가운데를 재서 가장 짧은 값을 적어요.", fields: [F("가로", "w")], warn: () => state.items.length > 0 && "방을 다 만들면 지금 방과 가구가 새 방으로 바뀌어요. 되돌리기로 다시 불러올 수 있어요.", ok: () => range("w", ...C.LIMITS.room, "가로") },
    { pic: "d", title: "방의 세로를 재요", tip: "가로와 직각인 쪽이에요. 걸레받이가 두꺼우면 걸레받이끼리 재요.", fields: [F("세로", "d")], ok: () => range("d", ...C.LIMITS.room, "세로") },
    { pic: "h", title: "천장 높이를 재요", tip: "바닥에서 천장까지예요. 몰딩이 있으면 몰딩 아래까지 재요.", fields: [F("높이", "h")], ok: () => range("h", ...C.LIMITS.height, "높이") },
    {
      title: "문은 어디에 있나요?", toggle: ["door", "이 방에 문이 있어요"], side: "ds", fields: [], more: true, ok: () => "",
    },
    {
      pic: "door", title: "문을 재요", tip: "방 안에서 문이 있는 벽을 바라보고, 왼쪽 모서리부터 재요.", skip: () => !v.door,
      fields: [F("① 모서리에서", "dp"), F("② 문 폭", "dw"), F("문 높이", "dh")],
      ok: () => range("dp", 0, len(v.ds), "모서리에서 문까지") || range("dw", C.DOOR_MIN, len(v.ds), "문 폭") || range("dh", 20, parseNum(v.h), "문 높이") || fits(v.ds, "dp", "dw", "문"),
    },
    { title: "창문은 어디에 있나요?", toggle: ["win", "이 방에 창문이 있어요"], side: "ws", fields: [], ok: () => "" },
    {
      pic: "win", title: "창문을 재요", tip: "창문이 있는 벽을 바라보고, 왼쪽 모서리부터 재요. ③은 바닥에서 창문 아래까지예요.", skip: () => !v.win,
      fields: [F("① 모서리에서", "wp"), F("② 창문 폭", "ww"), F("③ 바닥에서", "wsill"), F("창문 높이", "wh")],
      ok: () => range("wp", 0, len(v.ws), "모서리에서 창문까지") || range("ww", 20, len(v.ws), "창문 폭") || range("wsill", 0, parseNum(v.h) - 20, "바닥에서 창문까지") || range("wh", 20, parseNum(v.h) - parseNum(v.wsill), "창문 높이") || fits(v.ws, "wp", "ww", "창문"),
    },
  ];
  const go = (d) => {
    let n = at + d;
    while (STEPS[n]?.skip?.()) n += d;
    return n;
  };
  const finish = () => {
    const n = (k) => C.round1(parseNum(v[k]));
    const next = { v: 1, sample: false, mood: state.mood, room: { w: n("w"), d: n("d"), h: n("h") }, open: [], cols: [], items: [] };
    if (v.door) next.open.push({ id: C.newId(), kind: "door", side: v.ds, pos: n("dp"), w: n("dw"), h: n("dh"), sill: 0, hinge: v.dhinge, swing: v.dswing });
    if (v.win) next.open.push({ id: C.newId(), kind: "window", side: v.ws, pos: n("wp"), w: n("ww"), h: n("wh"), sill: n("wsill"), hinge: "l", swing: "in" });
    dlg.close();
    measured = null;
    selected = null;
    tab = "item";
    const had = state.items.length;
    change(() => { state = next; }, { rerender: true });
    setView("3d");
    toPanel();
    toast(had ? "새 방을 만들었어요. 되돌리기를 누르면 예전 방이 나와요." : "방이 생겼어요. 이제 가구를 놓아 봐요.");
  };
  const draw = () => {
    const st = STEPS[at];
    const on = !st.toggle || v[st.toggle[0]];
    const err = h("p", { cls: "err", role: "alert", hidden: true });
    const inputs = st.fields.map(({ label, k }) => h("label", { cls: "field" }, label, h("span", { cls: "num" },
      h("input", { type: "text", inputmode: "decimal", autocomplete: "off", value: v[k], id: `w-${k}`, oninput: (e) => { v[k] = e.target.value; err.hidden = true; } }), h("span", {}, "cm"))));
    const sel = (label, opts, k) => pickOne(label, opts, v[k], (x) => { v[k] = x; });
    dlg.replaceChildren(h("form", { novalidate: true, onsubmit: (e) => {
      e.preventDefault();
      const bad = st.ok();
      err.textContent = bad;
      err.hidden = !bad;
      if (bad) return;
      if (go(1) >= STEPS.length) return finish();
      at = go(1);
      draw();
    } },
    h("div", { cls: "prog", role: "img", "aria-label": `${STEPS.length}단계 중 ${at + 1}단계` }, STEPS.map((_, i) => h("i", { cls: i <= at ? "on" : "" })), h("button", { type: "button", "aria-label": "닫기", onclick: () => dlg.close() }, "×")),
    h("h2", { id: "wizTitle" }, st.title),
    st.pic && diagram(st.pic),
    st.tip && h("p", { cls: "hint" }, st.tip),
    st.warn?.() && h("p", { cls: "hint note" }, st.warn()),
    st.toggle && h("label", { cls: "sure" }, h("input", { type: "checkbox", checked: on, onchange: (e) => { v[st.toggle[0]] = e.target.checked; draw(); } }), st.toggle[1]),
    on && st.side && h("div", { cls: "field" }, `어느 벽에 있나요? 위아래 벽이 가로(${C.fmt(parseNum(v.w))}cm)예요.`, wallPick(parseNum(v.w), parseNum(v.d), v[st.side], (x) => { v[st.side] = x; })),
    inputs.length > 0 && h("div", { cls: inputs.length > 3 ? "row two" : "row" }, inputs),
    on && st.more && h("div", { cls: "row two" }, sel("여는 방법", { in: "방 안으로", out: "방 밖으로", slide: "옆으로 밀기" }, "dswing"), sel("경첩 (안에서 볼 때)", HINGE, "dhinge")),
    h("div", { cls: "foot" }, err, h("div", { cls: "btns" }, at > 0 && btn("이전", () => { at = go(-1); draw(); }), h("button", { type: "submit", cls: "btn main" }, go(1) >= STEPS.length ? "방 만들기" : "다음")))));
    dlg.scrollTop = 0;
    if (st.fields.length) dlg.querySelector("input")?.focus({ preventScroll: true });
  };
  draw();
  dlg.showModal();
  if (at < 3) dlg.querySelector("input")?.focus();
}

// ===== 링크로 옮기기 =====
// 방 정보를 압축해 주소의 # 뒤에 담아요. # 뒤는 서버로 보내지지 않아요.
async function pipe(bytes, stream) {
  return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());
}
async function copyLink() {
  try {
    const slim = JSON.stringify(state, (k, x) => (k === "id" ? undefined : x));
    let bytes = new TextEncoder().encode(slim), mode = "0";
    if (window.CompressionStream) {
      bytes = await pipe(bytes, new CompressionStream("deflate"));
      mode = "1";
    }
    const b64 = btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    await navigator.clipboard.writeText(`${location.origin}${location.pathname}#r=${mode}${b64}`);
    toast("링크를 복사했어요. 다른 기기에서 열어 봐요.");
  } catch {
    toast("링크를 복사하지 못했어요. 잠시 뒤 다시 눌러 주세요.");
  }
}
async function openLink() {
  const m = location.hash.match(/^#r=([01])([\w-]{1,20000})$/);
  if (!m) return;
  try {
    let bytes = Uint8Array.from(atob(m[2].replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
    if (m[1] === "1") bytes = await pipe(bytes, new DecompressionStream("deflate"));
    const next = clean(JSON.parse(new TextDecoder().decode(bytes)));
    if (!next) throw new Error("empty");
    mine = readSaved() ? localStorage.getItem(KEY) : null;
    past.push(last);
    state = next;
    last = JSON.stringify(state);
    selected = null;
    tab = state.items.length ? "item" : "room";
    refresh();
    render();
    toast(hasKept() ? "링크에 담긴 방을 열었어요. 쓰던 방은 ‘방’ 탭의 ‘보관해 둔 방 열기’로 다시 볼 수 있어요." : "링크에 담긴 방을 열었어요.");
  } catch {
    toast("링크를 읽지 못했어요. 링크가 잘리지 않았는지 확인해 주세요.");
  }
}
window.addEventListener("hashchange", openLink);

// ===== 그림 위의 숫자 =====
function paintNotes() {
  const svg = $("notes");
  const out = [];
  const boxes = [];
  const tagged = (cls, a, b, text) => {
    const g = s("g", { class: cls }, s("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1] }));
    const w = text.length * 6.8 + 10;
    // 다른 숫자와 겹치면 선을 따라 비켜 놓아요
    let x, y;
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len;
    const past = Math.abs(ux) * w / 2 + Math.abs(uy) * 9 + 4; // 선 너머로 완전히 비키는 길이
    const spots = [0.5, 0.35, 0.65, 0.2, 0.8].map((k) => [len * k, 0]);
    // 좁은 틈은 숫자가 가구를 덮지 않게 선 바깥에 놓아요
    if (len < past * 2) spots.unshift([len + past, 0]);
    spots.push([len + past, 0], [len / 2, 22], [len / 2, -22], [len + past, 22], [len + past, -22]);
    for (const [along, off] of spots) {
      x = Math.min(svg.clientWidth - w / 2 - 4, Math.max(w / 2 + 4, a[0] + ux * along - uy * off));
      y = a[1] + uy * along + ux * off;
      if (!boxes.some((q) => Math.abs(q[0] - x) < (q[2] + w) / 2 + 2 && Math.abs(q[1] - y) < 21)) break;
    }
    boxes.push([x, y, w]);
    g.append(s("rect", { x: x - w / 2, y: y - 9, width: w, height: 18, rx: 5 }), s("text", { x, y: y + 0.5 }, text));
    return g;
  };
  const v = stage.view, { w, d } = state.room;
  if (v === "top") {
    out.push(tagged("dim", stage.project(0, 0, -30), stage.project(w, 0, -30), C.fmt(w)));
    out.push(tagged("dim", stage.project(-30, 0, 0), stage.project(-30, 0, d), C.fmt(d)));
  }
  if (v !== "eye") {
    for (const o of state.open.filter((x) => x.kind === "door")) {
      const p = C.wallPoint(state.room, o.side, o.pos + o.w / 2, v === "top" ? -6 : 0), [x, y] = stage.project(p[0], 0, p[1]);
      out.push(s("g", { class: "door" }, s("rect", { x: x - 12, y: y - 9, width: 24, height: 18, rx: 5 }), s("text", { x, y: y + 0.5 }, "문")));
      boxes.push([x, y, 24]);
    }
  }
  const it = cur();
  if (it && v !== "eye") {
    const g = C.gaps(state, it);
    for (const k of ["left", "right", "back", "front"]) {
      if (g[k].gap < 0.05) continue;
      const a = stage.project(g[k].from[0], it.e + 1, g[k].from[1]), b = stage.project(g[k].to[0], it.e + 1, g[k].to[1]);
      out.push(tagged("gap", a, b, C.fmt(g[k].gap)));
    }
  }
  svg.replaceChildren(...out);
}

// ===== 보는 방법 =====
function setView(v) {
  stage?.setView(v);
  document.querySelectorAll("[data-view]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.view === v)));
  document.querySelectorAll("[data-zoom]").forEach((b) => { b.hidden = v === "eye"; });
  $("fit").setAttribute("aria-label", v === "eye" ? "문 앞으로 돌아가기" : "화면에 맞추기");
  paintPill();
}

function startStage() {
  try {
    let pending = false;
    stage = createStage($("stage"), {
      onDraw: paintNotes,
      onSelect: (id, tap) => {
        if (tap && id && id === selected) return;
        select(id);
      },
      onWalk: () => {
        eyeTold = true;
        paintPill();
      },
      onDrag: (id, x, z) => {
        const it = state.items.find((i) => i.id === id);
        if (!it) return;
        dragging = true;
        C.dragTo(state, it, x, z);
        if (pending) return;
        pending = true;
        requestAnimationFrame(() => {
          pending = false;
          if (dragging) refresh(true);
        });
      },
      onDrop: () => {
        dragging = false;
        commit();
        refresh();
      },
      onLost: () => {
        $("stageMsg").hidden = false;
        $("stageMsg").textContent = "3D 화면이 멈췄어요. 페이지를 새로 고쳐 주세요. 놓은 가구는 저장돼 있어요.";
      },
    });
    $("stageMsg").hidden = true;
  } catch (e) {
    console.warn("[room] 3D 화면을 열지 못했어요.", e);
    $("stageMsg").textContent = "이 브라우저에서는 3D 화면을 열 수 없어요. 다른 브라우저로 열어 주세요.";
  }
}

document.querySelectorAll("[data-view]").forEach((b) => b.addEventListener("click", () => setView(b.dataset.view)));
document.querySelectorAll("[data-zoom]").forEach((b) => b.addEventListener("click", () => stage?.zoom(Number(b.dataset.zoom))));
$("fit").addEventListener("click", () => (stage?.view === "eye" ? setView("eye") : stage?.fit()));
$("turn").addEventListener("click", () => cur() && turnItem(cur(), 90));
$("undo").addEventListener("click", () => travel(past, future));
$("redo").addEventListener("click", () => travel(future, past));
$("pill").addEventListener("click", () => {
  setTab("check");
  toPanel();
});

$("stage").addEventListener("keydown", (e) => {
  const it = cur();
  if (!it || e.target !== stage?.el) return;
  const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  if (d) {
    e.preventDefault();
    change(() => {
      it.x += d[0] * step;
      it.z += d[1] * step;
      C.clampItem(state, it);
    });
  } else if (e.key === "Escape") select(null);
});
document.addEventListener("keydown", (e) => {
  if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== "z" || e.target.closest("input,textarea,dialog")) return;
  e.preventDefault();
  if (e.shiftKey) travel(future, past);
  else travel(past, future);
});

startStage();
refresh();
render();
openLink();

// ===== 좋아요 · 방문 기록 =====
{
  const ID = "room"; // 메인 페이지 WORKS의 id와 같아야 해요
  const likeBtn = $("likeBtn"), countEl = $("likeCount");
  const paint = (liked, count) => {
    likeBtn.classList.toggle("is-liked", liked);
    likeBtn.setAttribute("aria-pressed", String(liked));
    countEl.textContent = count == null ? "" : count.toLocaleString();
  };
  $("likeDemo").hidden = Stats.live;
  Stats.visit().catch((e) => console.warn("[stats] 방문 기록 실패", e));
  Stats.likes(ID).then((n) => paint(Stats.isLiked(ID), n)).catch(() => paint(Stats.isLiked(ID), null));
  let busy = false;
  likeBtn.addEventListener("click", async () => {
    if (busy) return;
    busy = true;
    likeBtn.classList.remove("pop");
    void likeBtn.offsetWidth; // 애니메이션 다시 시작
    if (!Stats.isLiked(ID)) likeBtn.classList.add("pop");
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
}

// ===== 치수 계산 =====
// 화면과 상관없는 계산만 모아 뒀어요. 길이는 모두 cm예요.
// 좌표: 위에서 본 그림의 왼쪽 위 모서리가 (0, 0), 오른쪽이 x, 아래쪽이 z예요.
// 가구의 r은 시계 방향 각도이고, 0도면 앞면이 아래쪽(z)을 봐요.

export const PATH_OK = 60; // 사람이 편하게 지나가는 폭
export const TIGHT = 2; // 이보다 적게 남으면 재는 오차 때문에 빠듯해요
const EPS = 0.05;

export const SIDES = { n: "위쪽 벽", e: "오른쪽 벽", s: "아래쪽 벽", w: "왼쪽 벽" };

// open: 문·서랍을 열거나 의자를 뺄 때 앞에 필요한 공간, e: 바닥에서 띄운 높이
export const TYPES = {
  pc: { name: "컴퓨터 책상", w: 140, d: 70, h: 73, open: 75, fin: "walnut" },
  office: { name: "컴퓨터 의자", w: 65, d: 65, h: 115, open: 0, fin: "char" },
  bed: { name: "침대", w: 150, d: 210, h: 110, open: 0, fin: "taupe" },
  night: { name: "협탁", w: 45, d: 40, h: 50, open: 30, fin: "walnut" },
  wardrobe: { name: "옷장", w: 120, d: 60, h: 200, open: 60, fin: "walnut" },
  drawer: { name: "서랍장", w: 80, d: 45, h: 85, open: 45, fin: "walnut" },
  desk: { name: "책상", w: 120, d: 60, h: 73, open: 70, fin: "oak" },
  chair: { name: "의자", w: 48, d: 52, h: 80, open: 0, fin: "walnut" },
  shelf: { name: "책장", w: 80, d: 30, h: 180, open: 0, fin: "walnut" },
  sofa: { name: "소파", w: 200, d: 90, h: 80, open: 0, fin: "oat" },
  table: { name: "식탁", w: 150, d: 75, h: 73, open: 0, fin: "walnut" },
  tvstand: { name: "TV장", w: 160, d: 40, h: 45, open: 0, fin: "walnut" },
  tv: { name: "벽걸이 TV", w: 123, d: 6, h: 71, open: 0, e: 70, fin: "ink" },
  fridge: { name: "냉장고", w: 91, d: 75, h: 180, open: 60, fin: "ivory" },
  washer: { name: "세탁기", w: 60, d: 60, h: 85, open: 50, fin: "ivory" },
  lamp: { name: "스탠드", w: 36, d: 36, h: 150, open: 0, fin: "ink" },
  plant: { name: "화분", w: 45, d: 45, h: 110, open: 0, fin: "clay" },
  rug: { name: "러그", w: 200, d: 140, h: 1, open: 0, fin: "cream" },
  box: { name: "그 밖의 가구", w: 60, d: 60, h: 60, open: 0, fin: "ivory" },
};

export const DOOR_MIN = 50; // 이보다 좁으면 문을 잘못 잰 것으로 봐요
export const LIMITS = { room: [80, 2000], height: [150, 600], item: [1, 600], open: [0, 200] };

// 가구 종류마다 말이 되는 가장 작은 크기. 3.5처럼 m로 적은 값을 걸러 내요.
export const minSize = (type, k) => (type !== "box" && TYPES[type][k] >= 30 ? 10 : LIMITS.item[0]);

export const round1 = (n) => Math.round(n * 10) / 10;
export const fmt = (n) => String(round1(n));
const clamp = (n, a, b) => Math.min(Math.max(n, a), Math.max(a, b));

let seq = 0;
export const newId = () => `${Date.now().toString(36)}${(seq++).toString(36)}`;

// ===== 벽 =====
// o: 방 안에서 그 벽을 바라볼 때 왼쪽 모서리, t: 벽을 따라 오른쪽, n: 방 안쪽
export function wallFrame(room, side) {
  const { w, d } = room;
  return {
    n: { o: [0, 0], t: [1, 0], n: [0, 1], len: w },
    e: { o: [w, 0], t: [0, 1], n: [-1, 0], len: d },
    s: { o: [w, d], t: [-1, 0], n: [0, -1], len: w },
    w: { o: [0, d], t: [0, -1], n: [1, 0], len: d },
  }[side];
}

export function wallPoint(room, side, along, inward = 0) {
  const f = wallFrame(room, side);
  return [f.o[0] + f.t[0] * along + f.n[0] * inward, f.o[1] + f.t[1] * along + f.n[1] * inward];
}

// 방 안으로 열리는 문이 쓸고 지나가는 부채꼴
export function doorSwing(room, o) {
  if (o.kind !== "door" || o.swing !== "in") return null;
  const f = wallFrame(room, o.side);
  const hinge = wallPoint(room, o.side, o.hinge === "l" ? o.pos : o.pos + o.w);
  const dir = o.hinge === "l" ? 1 : -1;
  const pts = [hinge];
  for (let i = 0; i <= 48; i++) {
    const a = (i / 48) * (Math.PI / 2);
    const c = Math.cos(a) * dir * o.w;
    const s = Math.sin(a) * o.w;
    pts.push([hinge[0] + f.t[0] * c + f.n[0] * s, hinge[1] + f.t[1] * c + f.n[1] * s]);
  }
  return pts;
}

// ===== 도형 =====
export function toWorld(it, x, z) {
  const a = (it.r * Math.PI) / 180;
  const c = Math.cos(a), s = Math.sin(a);
  return [it.x + x * c - z * s, it.z + x * s + z * c];
}
function toLocal(it, [x, z]) {
  const a = (it.r * Math.PI) / 180;
  const c = Math.cos(a), s = Math.sin(a);
  const dx = x - it.x, dz = z - it.z;
  return [dx * c + dz * s, -dx * s + dz * c];
}
export const itemPoly = (it) =>
  [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => toWorld(it, (a * it.w) / 2, (b * it.d) / 2));
export const colPoly = (c) => [[c.x, c.z], [c.x + c.w, c.z], [c.x + c.w, c.z + c.d], [c.x, c.z + c.d]];

// 회전한 가구를 감싸는 반듯한 네모의 절반 크기
export function half(it) {
  const a = (it.r * Math.PI) / 180;
  const c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a));
  return [(it.w * c + it.d * s) / 2, (it.w * s + it.d * c) / 2];
}

// 볼록한 두 도형이 겹친 깊이 (안 겹치면 0)
export function overlap(A, B) {
  let depth = Infinity;
  for (const P of [A, B]) {
    for (let i = 0; i < P.length; i++) {
      const [x1, z1] = P[i], [x2, z2] = P[(i + 1) % P.length];
      const len = Math.hypot(x2 - x1, z2 - z1);
      if (len < 1e-6) continue;
      const nx = (z2 - z1) / len, nz = (x1 - x2) / len;
      const span = (Q) => {
        const v = Q.map(([x, z]) => x * nx + z * nz);
        return [Math.min(...v), Math.max(...v)];
      };
      const [a0, a1] = span(A), [b0, b1] = span(B);
      depth = Math.min(depth, a1 - b0, b1 - a0);
      if (depth <= EPS) return 0;
    }
  }
  return depth;
}

const flat = (it) => it.type === "rug";
const sameLevel = (a0, a1, b0, b1) => a0 < b1 - EPS && b0 < a1 - EPS;
const isDesk = (it) => ["desk", "pc", "table"].includes(it.type);
const isChair = (it) => it.type === "chair" || it.type === "office";
// 의자는 책상 밑으로 밀어 넣을 수 있어요
const tucked = (a, b) => (isChair(a) && isDesk(b)) || (isChair(b) && isDesk(a));

// 등받이 자리: 앉는 쪽은 책상 밑으로 들어가도 등받이는 못 들어가요
const chairBack = (c) =>
  [[-c.w / 2, -c.d / 2], [c.w / 2, -c.d / 2], [c.w / 2, -c.d * 0.12], [-c.w / 2, -c.d * 0.12]].map(([x, z]) => toWorld(c, x, z));
function tuckHit(a, b) {
  const [chair, desk] = isChair(a) ? [a, b] : [b, a];
  if (!sameLevel(chair.e, chair.e + chair.h, desk.e, desk.e + desk.h) || chair.h < desk.h) return 0;
  return overlap(chairBack(chair), itemPoly(desk));
}

function obstacles(state, it) {
  const top = it.e + it.h;
  const list = [];
  for (const o of state.items) {
    if (o.id === it.id || flat(o) || tucked(it, o) || !sameLevel(it.e, top, o.e, o.e + o.h)) continue;
    list.push({ poly: itemPoly(o), name: o.name, item: o });
  }
  for (const c of state.cols) {
    if (sameLevel(it.e, top, 0, c.h)) list.push({ poly: colPoly(c), name: "기둥", col: c });
  }
  return list;
}

// 도형을 band 폭 안쪽만 남기고 잘라요 (axis 0: x, 1: z)
function clip(poly, axis, lim) {
  let out = poly;
  for (const sign of [1, -1]) {
    const src = out;
    out = [];
    for (let i = 0; i < src.length; i++) {
      const p = src[i], q = src[(i + 1) % src.length];
      const dp = lim - sign * p[axis], dq = lim - sign * q[axis];
      if (dp >= 0) out.push(p);
      if (dp >= 0 !== dq >= 0) {
        const k = dp / (dp - dq);
        out.push([p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]);
      }
    }
  }
  return out;
}

// 가구의 네 면에서 가장 가까운 벽이나 물건까지 남은 거리
export function gaps(state, it) {
  const { w: W, d: D } = state.room;
  const obs = obstacles(state, it);
  const dirs = [
    { key: "left", axis: 0, sign: -1 }, { key: "right", axis: 0, sign: 1 },
    { key: "back", axis: 1, sign: -1 }, { key: "front", axis: 1, sign: 1 },
  ];
  const res = {};
  for (const { key, axis, sign } of dirs) {
    const reach = (axis === 0 ? it.w : it.d) / 2;
    const band = (axis === 0 ? it.d : it.w) / 2;
    const mk = (along, across) => (axis === 0 ? [sign * along, across] : [across, sign * along]);
    const [ox, oz] = toWorld(it, 0, 0);
    const [ux, uz] = toWorld(it, ...mk(1, 0)).map((v, i) => v - [ox, oz][i]);
    let best = { gap: Infinity, name: "벽", across: 0 };
    // 벽: 면의 가운데와 양 끝에서 재서 가장 짧은 값
    for (const across of [0, -band, band]) {
      const [px, pz] = toWorld(it, ...mk(reach, across));
      const tx = ux > 1e-9 ? (W - px) / ux : ux < -1e-9 ? -px / ux : Infinity;
      const tz = uz > 1e-9 ? (D - pz) / uz : uz < -1e-9 ? -pz / uz : Infinity;
      const g = Math.min(tx, tz);
      if (g < best.gap - 1e-6) best = { gap: g, name: "벽", across };
    }
    for (const o of obs) {
      const local = clip(o.poly.map((p) => toLocal(it, p)), axis === 0 ? 1 : 0, band - EPS);
      if (!local.length) continue;
      const along = local.map((p) => sign * p[axis]);
      if (Math.max(...along) <= reach + EPS) continue; // 이쪽 면에 있지 않아요
      const near = Math.min(...along);
      const g = Math.max(0, near - reach);
      if (g < best.gap) {
        const at = local.filter((p) => sign * p[axis] < near + 0.01).map((p) => p[axis === 0 ? 1 : 0]);
        best = { gap: g, name: o.name, item: o.item, across: (Math.min(...at) + Math.max(...at)) / 2 };
      }
    }
    res[key] = {
      gap: Math.max(0, best.gap),
      over: best.name === "벽" ? Math.max(0, -best.gap) : 0, // 벽을 넘어간 길이
      name: best.name,
      item: best.item,
      from: toWorld(it, ...mk(reach, best.across)),
      to: toWorld(it, ...mk(reach + Math.max(0, best.gap), best.across)),
    };
  }
  return res;
}

// 그쪽으로 밀 수 있는 여유. 옆이 가구면 그 가구 너머까지 이어서 더해요.
const TURN = ["right", "front", "left", "back"]; // 시계 방향으로 90도씩
function slack(state, it, key, depth = 0) {
  const g = gaps(state, it)[key];
  if (!g.item || depth > 6 || (g.item.r - it.r) % 90) return g.gap;
  const turned = Math.round((it.r - g.item.r) / 90);
  const next = TURN[(((TURN.indexOf(key) + turned) % 4) + 4) % 4];
  return g.gap + slack(state, g.item, next, depth + 1);
}

// 가구의 면을 방 기준 방향으로 바꿔요. 비스듬히 돌린 가구는 null이에요.
export function roomSide(it, key) {
  if (it.r % 90) return null;
  const sides = ["right", "front", "left", "back"]; // 시계 방향 (r=0일 때 오른쪽, 아래쪽, 왼쪽, 위쪽)
  return ["오른쪽", "아래쪽", "왼쪽", "위쪽"][(sides.indexOf(key) + it.r / 90) % 4];
}

// 문·서랍을 열 때 쓰는 자리
export const openZone = (it) =>
  it.open > 0
    ? [[-it.w / 2, it.d / 2], [it.w / 2, it.d / 2], [it.w / 2, it.d / 2 + it.open], [-it.w / 2, it.d / 2 + it.open]]
        .map(([x, z]) => toWorld(it, x, z))
    : null;

// ===== 지나갈 길 =====
function distToPoly(poly, x, z) {
  let inside = true, best = Infinity;
  for (let i = 0; i < poly.length; i++) {
    const [x1, z1] = poly[i], [x2, z2] = poly[(i + 1) % poly.length];
    const ex = x2 - x1, ez = z2 - z1;
    if (ex * (z - z1) - ez * (x - x1) < 0) inside = false;
    const k = clamp(((x - x1) * ex + (z - z1) * ez) / (ex * ex + ez * ez || 1), 0, 1);
    best = Math.min(best, Math.hypot(x - x1 - ex * k, z - z1 - ez * k));
  }
  return inside ? 0 : best;
}

// 문에서 각 가구까지 가는 길 중 가장 넓은 길의 "가장 좁은 폭"을 어림해요.
export function pathWidths(state) {
  const doors = state.open.filter((o) => o.kind === "door");
  if (!doors.length) return null;
  const { w: W, d: D } = state.room;
  const cell = Math.max(5, Math.sqrt((W * D) / 9000));
  const nx = Math.max(1, Math.floor(W / cell)), nz = Math.max(1, Math.floor(D / cell));
  const px = (i) => ((i + 0.5) * W) / nx, pz = (j) => ((j + 0.5) * D) / nz;
  const solid = state.items.filter((i) => !flat(i) && !isChair(i) && i.e < 190);
  // 멀리 있는 가구는 감싸는 원으로 먼저 걸러 내서 빠르게 계산해요
  const round = (poly) => {
    const cx = poly.reduce((a, p) => a + p[0], 0) / poly.length, cz = poly.reduce((a, p) => a + p[1], 0) / poly.length;
    return { poly, cx, cz, r: Math.max(...poly.map(([x, z]) => Math.hypot(x - cx, z - cz))) };
  };
  const polys = [...solid.map(itemPoly), ...state.cols.map(colPoly)].map(round);
  const clear = new Float32Array(nx * nz);
  for (let j = 0; j < nz; j++) {
    for (let i = 0; i < nx; i++) {
      const x = px(i), z = pz(j);
      let c = Math.min(x, z, W - x, D - z);
      for (const p of polys) {
        if (c <= 0) break;
        if (Math.hypot(x - p.cx, z - p.cz) - p.r < c) c = Math.min(c, distToPoly(p.poly, x, z));
      }
      clear[j * nx + i] = c;
    }
  }
  const best = new Float32Array(nx * nz);
  // 넓은 길부터 넓혀 가요 (폭 1cm 단위로 줄 세우기)
  const buckets = Array.from({ length: 1002 }, () => []);
  const push = (k, v) => {
    if (v <= best[k]) return;
    best[k] = v;
    buckets[Math.min(1001, Math.floor(v))].push(k);
  };
  for (const o of doors) {
    const [x, z] = wallPoint(state.room, o.side, o.pos + o.w / 2, Math.min(45, Math.min(W, D) / 2));
    const i = clamp(Math.floor((x / W) * nx), 0, nx - 1), j = clamp(Math.floor((z / D) * nz), 0, nz - 1);
    push(j * nx + i, clear[j * nx + i]);
  }
  for (let b = 1001; b >= 0; b--) {
    while (buckets[b].length) {
      const k = buckets[b].pop();
      const v = best[k];
      const i = k % nx, j = (k - i) / nx;
      if (i > 0) push(k - 1, Math.min(v, clear[k - 1]));
      if (i < nx - 1) push(k + 1, Math.min(v, clear[k + 1]));
      if (j > 0) push(k - nx, Math.min(v, clear[k - nx]));
      if (j < nz - 1) push(k + nx, Math.min(v, clear[k + nx]));
    }
  }
  const out = new Map();
  for (const it of solid) {
    const poly = itemPoly(it);
    const [hx, hz] = half(it);
    const from = (c, h, len, n) => clamp(Math.floor(((c - h - 45) / len) * n), 0, n - 1);
    const to = (c, h, len, n) => clamp(Math.ceil(((c + h + 45) / len) * n), 0, n - 1);
    let v = 0;
    for (let j = from(it.z, hz, D, nz); j <= to(it.z, hz, D, nz); j++) {
      for (let i = from(it.x, hx, W, nx); i <= to(it.x, hx, W, nx); i++) {
        const k = j * nx + i;
        if (best[k] > v && distToPoly(poly, px(i), pz(j)) <= 45) v = best[k];
      }
    }
    out.set(it.id, v * 2);
  }
  return out;
}

// ===== 걸리는 곳 찾기 =====
// level: bad(안 돼요) · warn(확인해요)
// 조사 고르기: 받침이 있으면 앞의 것을 써요
export function josa(word, a, b) {
  const c = word.charCodeAt(word.length - 1) - 0xac00;
  if (c < 0 || c > 11171) return `${word}${b}`;
  return word + (c % 28 ? a : b);
}

// quick: 끄는 동안에는 시간이 걸리는 길 계산을 건너뛰어요
// focus: 이 가구와 얽힌 문제만 찾아요 (자리를 여러 곳 대 볼 때 빠르게)
export function check(state, quick = false, focus = null) {
  const { room, items, cols, open } = state;
  const out = [];
  const hits = new Set(); // 이미 겹친 가구에는 빠듯하다는 말을 덧붙이지 않아요
  const add = (level, text, ids = [], door = null) => {
    if (text.endsWith("겹쳐요.")) ids.forEach((id) => hits.add(id));
    out.push({ level, text, ids, door });
  };

  const moved = focus && items.find((i) => i.id === focus);
  const frontCheck = (it) => {
    if (!(it.open > 0)) return false;
    const { front } = gaps(state, it);
    if (front.gap >= it.open - EPS) return false;
    add("bad", `${it.name} 앞에 ${fmt(it.open)}cm가 필요한데 ${fmt(front.gap)}cm만 남아요.`, front.item ? [it.id, front.item.id] : [it.id]);
    return true;
  };
  items.forEach((it, i) => {
    const poly = itemPoly(it);
    const top = it.e + it.h;
    const n = it.name;
    if (moved && it !== moved) {
      const zone = openZone(it);
      if (zone && !flat(moved) && overlap(zone, itemPoly(moved))) frontCheck(it);
      return;
    }

    const outBy = Math.max(...poly.map(([x, z]) => Math.max(-x, -z, x - room.w, z - room.d)));
    if (outBy > EPS) add("bad", `${josa(n, "이", "가")} 벽을 ${fmt(Math.max(0.1, outBy))}cm 넘어가요.`, [it.id]);
    if (top > room.h + EPS) add("bad", `${josa(n, "이", "가")} 천장보다 ${fmt(top - room.h)}cm 높아요.`, [it.id]);
    else if (it.h >= 150 && it.d >= 25) {
      const diag = Math.hypot(it.h, it.d);
      if (diag > room.h) {
        add("warn", `${josa(n, "은", "는")} 눕혀서 조립하면 세울 때 천장에 걸려요. 세우려면 높이가 ${fmt(Math.ceil(diag * 10) / 10)}cm 필요해요. 세운 채로 들이거나 조립할 수 있는지 확인해요.`, [it.id]);
      }
    }
    if (flat(it)) return;

    for (const o of moved ? items.filter((x) => x !== it) : items.slice(i + 1)) {
      if (flat(o)) continue;
      if (tucked(it, o)) {
        if (tuckHit(it, o)) {
          const [c, t] = isChair(it) ? [it, o] : [o, it];
          add("bad", `${c.name} 등받이가 ${t.name}에 부딪혀요. 의자가 책상을 보게 돌리거나 더 빼 주세요.`, [c.id, t.id]);
        }
        continue;
      }
      if (!sameLevel(it.e, top, o.e, o.e + o.h)) continue;
      const v = overlap(poly, itemPoly(o));
      if (v) add("bad", `${josa(n, "과", "와")} ${josa(o.name, "이", "가")} ${fmt(Math.max(0.1, v))}cm 겹쳐요.`, [it.id, o.id]);
    }
    for (const c of cols) {
      if (!sameLevel(it.e, top, 0, c.h)) continue;
      const v = overlap(poly, colPoly(c));
      if (v) add("bad", `${josa(n, "이", "가")} 기둥과 ${fmt(Math.max(0.1, v))}cm 겹쳐요.`, [it.id]);
    }

    const blocked = frontCheck(it);
    const g = gaps(state, it);
    // 양쪽에 딱 끼는 자리는 재는 오차에 약해요
    for (const [a, b] of [["left", "right"], ["back", "front"]]) {
      if (g[a].gap + g[b].gap >= TIGHT - EPS) continue;
      const sum = slack(state, it, a) + slack(state, it, b);
      if (sum < TIGHT - EPS && outBy <= EPS && !hits.has(it.id) && !(blocked && a === "back")) {
        add("warn", `${n} 자리가 빠듯해요. 양쪽을 합쳐 ${fmt(sum)}cm만 남으니 다시 재 봐요.`, [it.id]);
      }
    }

    for (const o of open) {
      const swing = doorSwing(room, o);
      if (swing && it.e < o.h - EPS && overlap(poly, swing)) {
        add("bad", `방문이 열리다가 ${n}에 걸려요.`, [it.id], o.id);
      }
      const f = wallFrame(room, o.side);
      const local = poly.map(([x, z]) => [
        (x - f.o[0]) * f.t[0] + (z - f.o[1]) * f.t[1],
        (x - f.o[0]) * f.n[0] + (z - f.o[1]) * f.n[1],
      ]);
      const a0 = Math.min(...local.map((p) => p[0])), a1 = Math.max(...local.map((p) => p[0]));
      const near = Math.min(...local.map((p) => p[1]));
      if (near < 20 && a0 < o.pos + o.w - 1 && a1 > o.pos + 1) {
        if (o.kind === "door" && !swing) add("bad", `${josa(n, "이", "가")} 문 앞을 막아요.`, [it.id]);
        if (o.kind === "window" && top > o.sill + 1 && it.e < o.sill + o.h) {
          add("warn", `${josa(n, "이", "가")} 창문을 ${fmt(Math.min(top - o.sill, o.h))}cm 높이만큼 가려요.`, [it.id]);
        }
      }
    }
  });

  if (moved) return out;
  for (const c of cols) {
    for (const o of open) {
      const swing = doorSwing(room, o);
      if (swing && overlap(colPoly(c), swing)) add("bad", "방문이 열리다가 기둥에 걸려요.", [], o.id);
    }
  }
  open.forEach((o, i) => {
    if (o.pos + o.w > wallFrame(room, o.side).len + EPS) {
      add("bad", `${SIDES[o.side]}의 ${o.kind === "door" ? "문" : "창문"}이 벽 길이를 넘어가요.`);
    }
    const over = (o.kind === "door" ? 0 : o.sill) + o.h - room.h;
    if (over > EPS) add("bad", `${SIDES[o.side]}의 ${o.kind === "door" ? "문" : "창문"}이 천장보다 ${fmt(Math.max(0.1, over))}cm 높아요. 다시 재 봐요.`);
    for (const p of open.slice(i + 1)) {
      const ob = o.kind === "door" ? 0 : o.sill, pb = p.kind === "door" ? 0 : p.sill;
      if (p.side === o.side && sameLevel(o.pos, o.pos + o.w, p.pos, p.pos + p.w) && sameLevel(ob, ob + o.h, pb, pb + p.h)) {
        add("bad", `${SIDES[o.side]}의 문이나 창문 자리가 서로 겹쳐요.`);
      }
    }
  });

  const paths = quick ? null : pathWidths(state);
  if (paths) {
    const narrow = new Map(); // 같은 곳을 지나는 가구는 한 줄로 묶어요
    for (const it of items) {
      const v = paths.get(it.id);
      if (v == null || it.e > 0 || v >= PATH_OK - 5) continue;
      const k = v < 20 ? 0 : Math.round(v / 5) * 5;
      narrow.set(k, [...(narrow.get(k) || []), it]);
    }
    for (const [k, list] of narrow) {
      const who = list.map((i) => i.name).join(", "), ids = list.map((i) => i.id);
      if (!k) add("bad", `문에서 ${who}까지 갈 길이 막혀 있어요.`, ids);
      else add("warn", `문에서 ${who}까지 가장 좁은 곳이 약 ${k}cm예요. ${PATH_OK}cm는 되어야 편해요.`, ids);
    }
  }
  return out.sort((a, b) => (a.level === b.level ? 0 : a.level === "bad" ? -1 : 1));
}

// ===== 옮기기 =====
export function clampItem(state, it) {
  const [hx, hz] = half(it);
  const { w, d } = state.room;
  it.x = 2 * hx >= w ? w / 2 : clamp(it.x, hx, w - hx);
  it.z = 2 * hz >= d ? d / 2 : clamp(it.z, hz, d - hz);
}

// 손가락으로 끌 때: 1cm에 맞추고, 벽과 옆 가구에 가까우면 딱 붙여요.
export function dragTo(state, it, x, z) {
  const [hx, hz] = half(it);
  const { w, d } = state.room;
  const others = flat(it) ? [] : obstacles(state, it).filter((o) => !(o.item && o.item.r % 90));
  const boxes = others.map(({ poly }) => {
    const xs = poly.map((p) => p[0]), zs = poly.map((p) => p[1]);
    return [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];
  });
  const snap = (v, h, len, lo, hi, other, oh) => {
    let best = Math.round(v - h) + h, dist = 6;
    const tryAt = (c) => {
      if (Math.abs(v - c) < dist) { dist = Math.abs(v - c); best = c; }
    };
    tryAt(h);
    tryAt(len - h);
    if (it.r % 90 === 0) {
      for (const b of boxes) {
        if (b[lo === 0 ? 2 : 0] < other + oh && b[lo === 0 ? 3 : 1] > other - oh) {
          tryAt(b[lo] - h);
          tryAt(b[hi] + h);
        }
      }
    }
    return best;
  };
  const nx = snap(x, hx, w, 0, 1, z, hz);
  const nz = snap(z, hz, d, 2, 3, nx, hx);
  it.x = nx;
  it.z = nz;
  clampItem(state, it);
}

// 새 가구를 둘 자리 찾기. 벽을 따라 놓아 보고, 걸리는 곳이 가장 적은 자리를 골라요.
export function findSpot(state, it) {
  const { w, d } = state.room;
  if (flat(it)) {
    it.x = w / 2;
    it.z = d / 2;
    clampItem(state, it);
    return true;
  }
  const others = state.items.filter((o) => o.id !== it.id);
  const trial = { ...state, items: [...others, it] };
  const swings = state.open.map((o) => doorSwing(state.room, o)).filter(Boolean);
  const free = () => {
    const poly = itemPoly(it);
    if (poly.some(([x, z]) => x < -EPS || z < -EPS || x > w + EPS || z > d + EPS)) return false;
    const top = it.e + it.h;
    return !others.some((o) => !flat(o) && sameLevel(it.e, top, o.e, o.e + o.h) && overlap(poly, itemPoly(o)))
      && !state.cols.some((c) => sameLevel(it.e, top, 0, c.h) && overlap(poly, colPoly(c)))
      && !swings.some((q) => overlap(poly, q));
  };
  const cost = (quick) => check(trial, quick, quick ? it.id : null).reduce((a, i) => a + (i.level === "bad" ? 10 : 2), 0);

  // 의자는 비어 있는 책상 앞에, 책상을 보게 놓아요
  if (isChair(it)) {
    const seated = others.filter(isChair);
    for (const t of others.filter(isDesk)) {
      if (seated.some((c) => Math.hypot(c.x - t.x, c.z - t.z) < (t.d + c.d) / 2 + 15)) continue;
      [it.x, it.z] = toWorld(t, 0, t.d / 2 + it.d * 0.22);
      it.r = (t.r + 180) % 360;
      const blocked = others.some((o) => o !== t && !flat(o) && overlap(itemPoly(it), itemPoly(o)));
      if (!blocked) {
        clampItem(state, it);
        return true;
      }
    }
  }

  const spots = [];
  const tryHere = (extra) => {
    if (!free()) return;
    const near = it.h > 60 && state.open.some((o) => o.kind === "window" && it.e + it.h > o.sill + 40 && nearWall(state.room, itemPoly(it), o));
    spots.push({ x: it.x, z: it.z, r: it.r, c: cost(true) + extra + (near ? 3 : 0) });
  };
  // 앞면이 잘 보이는 벽부터
  [0, 270, 90, 180].forEach((r, n) => {
    it.r = r;
    const [hx, hz] = half(it);
    const len = r % 180 ? d - 2 * hz : w - 2 * hx;
    if (len < -EPS) return;
    for (let k = 0; k <= len + EPS; k += 5) {
      const at = Math.min(k, Math.max(0, len));
      it.x = r === 90 ? w - hx : r === 270 ? hx : hx + at;
      it.z = r === 0 ? hz : r === 180 ? d - hz : hz + at;
      tryHere(n * 0.4);
    }
  });
  if (!spots.length) {
    it.r = 0;
    const [hx, hz] = half(it);
    for (let z = hz; z <= d - hz + EPS; z += 10) for (let x = hx; x <= w - hx + EPS; x += 10) {
      it.x = x;
      it.z = z;
      tryHere(0);
    }
  }
  if (!spots.length) {
    it.r = 0;
    it.x = w / 2;
    it.z = d / 2;
    clampItem(state, it);
    return false;
  }
  // 좋은 후보 몇 곳만 지나갈 길까지 따져요
  spots.sort((a, b) => a.c - b.c);
  const top = [];
  for (const q of spots) {
    if (top.length >= 8) break;
    if (top.every((t) => Math.hypot(t.x - q.x, t.z - q.z) > 25)) top.push(q);
  }
  for (const q of top) {
    Object.assign(it, { x: q.x, z: q.z, r: q.r });
    q.c += check(trial).filter((i) => i.text.startsWith("문에서")).reduce((a, i) => a + (i.level === "bad" ? 10 : 2), 0);
  }
  top.sort((a, b) => a.c - b.c);
  Object.assign(it, { x: top[0].x, z: top[0].z, r: top[0].r });
  return !check(trial, true).some((i) => i.level === "bad" && i.ids.includes(it.id));
}

// 안 맞는 곳을 푸는 방법: 곧게 옮기기 → 제자리에서 돌리기 → 빈자리로 옮기기 순서로 찾아요.
// 돌려주는 값: { id, name, x, z, r, 그리고 cm·way(옮기기) | turn(돌리기) | spot(빈자리) }, 못 찾으면 null, 방보다 크면 { big }
export function suggest(state, issue) {
  if (issue.level !== "bad" || !issue.ids.length) return null;
  if (NOTFIT.test(issue.text)) return null; // 옮겨서 풀 수 없어요
  const WORDS = ["등받이", "넘어가요", "천장", "겹쳐요", "필요한데", "열리다가", "막아요"];
  const kind = (i) => {
    const k = WORDS.find((x) => i.text.includes(x)) || "";
    return k + (k === "등받이" || k === "겹쳐요" ? [...i.ids].sort().join() : i.ids[0]);
  };
  const badOf = (st, focus) => check(st, true, focus).filter((i) => i.level === "bad");
  const before = badOf(state).length;
  const rest = new Map(); // 그 가구를 뺀 나머지의 문제는 한 번만 계산해요
  const { w, d } = state.room;
  const items = issue.ids.slice(0, 2).map((id) => state.items.find((i) => i.id === id)).filter(Boolean);
  const big = items.find((it) => !(it.w <= w && it.d <= d) && !(it.d <= w && it.w <= d));
  if (big) return { big: true, name: big.name };
  // 이 문제가 없어지고, 전체 문제도 줄어야 해요. strict면 옮긴 가구에 남는 문제도 없어야 해요.
  const solves = (moved, strict) => {
    const others = state.items.filter((i) => i.id !== moved.id);
    if (!rest.has(moved.id)) rest.set(moved.id, badOf({ ...state, items: others }));
    const base = rest.get(moved.id), had = new Set(base.map(kind));
    const list = [...base, ...badOf({ ...state, items: [...others, moved] }, moved.id).filter((i) => !had.has(kind(i)))];
    return list.length < before && !list.some((i) => kind(i) === kind(issue) || (strict && i.ids.includes(moved.id)));
  };
  for (const strict of [true, false]) {
    let best = null;
    for (const it of items) {
      const [hx, hz] = half(it);
      const ways = { 왼쪽: [-1, 0, it.x - hx], 오른쪽: [1, 0, w - it.x - hx], 위쪽: [0, -1, it.z - hz], 아래쪽: [0, 1, d - it.z - hz] };
      for (const [way, [dx, dz, max]] of Object.entries(ways)) {
        const at = (n) => ({ ...it, x: it.x + dx * n, z: it.z + dz * n });
        const limit = Math.floor(Math.min(max, best ? best.cm - 1 : 300));
        for (let n = 5; n < limit + 5; n += 5) {
          let cm = Math.min(n, limit);
          if (cm <= 0) break;
          if (!solves(at(cm), strict)) continue;
          for (let k = 0; k < 4 && cm > 1 && solves(at(cm - 1), strict); k++) cm--;
          const m = at(cm);
          best = { id: it.id, name: it.name, way, cm, x: m.x, z: m.z, r: it.r };
          break;
        }
      }
    }
    if (best) return best;
    for (const it of items) {
      for (const turn of [90, 270, 180]) {
        const t = { ...it, r: (it.r + turn) % 360 };
        clampItem(state, t);
        if (solves(t, strict)) return { id: it.id, name: it.name, turn, x: t.x, z: t.z, r: t.r };
      }
    }
  }
  for (const it of items) {
    const t = { ...it };
    findSpot(state, t);
    if (solves(t, false)) return { id: it.id, name: it.name, spot: true, x: t.x, z: t.z, r: t.r };
  }
  return null;
}

// 가구 전체를 다시 놓아서 안 맞는 곳을 모두 없애요.
// 벽에 붙는 자리들을 미리 골라 두고, 큰 가구부터 순서를 바꿔 가며 맞춰 봐요.
// 돌려주는 값: { places: [{ id, x, z, r }] }, 못 찾으면 { drop: 빼면 되는 가구 } 또는 null
const NOTFIT = /천장보다/;
export function arrange(state, limit = 1200) {
  const { w: W, d: D, h: H } = state.room;
  const now = () => performance.now();
  const swings = state.open.map((o) => (o.kind === "door" && o.swing !== "in"
    ? [[0, 0], [o.w, 0], [o.w, 20], [0, 20]].map(([a, b]) => wallPoint(state.room, o.side, o.pos + a, b)) : doorSwing(state.room, o))).filter(Boolean);
  const rect = (poly) => {
    const xs = poly.map((p) => p[0]), zs = poly.map((p) => p[1]);
    return [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];
  };
  const hit = (a, b) => a && b && a[0] < b[1] - EPS && b[0] < a[1] - EPS && a[2] < b[3] - EPS && b[2] < a[3] - EPS;
  const inside = (q) => q[0] > -EPS && q[1] < W + EPS && q[2] > -EPS && q[3] < D + EPS;
  const colRects = state.cols.map((c) => ({ q: rect(colPoly(c)), h: c.h }));

  // 다른 가구가 없을 때 놓을 수 있는 자리들
  const spotsOf = (it) => {
    const out = [], seen = new Set();
    const put = (x, z, r, home, extra = 0) => {
      const t = { ...it, x, z, r }, poly = itemPoly(t), q = rect(poly);
      const key = [round1(x), round1(z), r].join();
      if (seen.has(key) || !inside(q)) return;
      seen.add(key);
      const zone = openZone(t), qz = zone && rect(zone);
      if (qz && !inside(qz)) return;
      if (colRects.some((c) => it.e < c.h - EPS && (hit(q, c.q) || hit(qz, c.q)))) return;
      if (it.e < 200 && swings.some((s) => overlap(poly, s))) return;
      const dark = it.e + it.h > 90 && state.open.some((o) => o.kind === "window" && it.e + it.h > o.sill + 10 && nearWall(state.room, poly, o));
      out.push({ x, z, r, q, qz, home, pen: extra + (dark ? 1.5 : 0) + (home ? -1 : 0), extra });
    };
    if (it.r % 90 === 0) put(it.x, it.z, it.r, true);
    for (const r of [0, 90, 180, 270]) {
      const [hx, hz] = half({ ...it, r });
      const xs = [], zs = [];
      for (let x = hx; x <= W - hx + EPS; x += 10) xs.push(x);
      for (let z = hz; z <= D - hz + EPS; z += 10) zs.push(z);
      xs.push(W - hx);
      zs.push(D - hz);
      for (const x of xs) for (const z of zs) {
        // 등이나 옆이 벽에 붙는 자리만 봐요
        const back = { 0: z - hz, 180: D - hz - z, 270: x - hx, 90: W - hx - x }[r];
        const side = r % 180 ? Math.min(z - hz, D - hz - z) : Math.min(x - hx, W - hx - x);
        // 침대 머리는 되도록 벽에 붙이고, 자리가 모자랄 때만 옆면을 붙여요
        if (back < 0.1 || (it.type === "bed" && side < 0.1)) put(x, z, r, false, back < 0.1 ? 0 : 3);
      }
    }
    return out;
  };

  const solve = (items, until) => {
    const loose = items.filter((i) => !flat(i) && !isChair(i));
    const chairs = items.filter(isChair);
    const spots = new Map(loose.map((i) => [i.id, spotsOf(i)]));
    if ([...spots.values()].some((s) => !s.length)) return null;
    let seed = 7, best = null, found = 0;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let round = 0; round < 20000 && now() < until && found < 24; round++) {
      const order = loose.map((i) => ({ i, k: i.w * i.d * (round ? 0.5 + rnd() : 1) })).sort((a, b) => b.k - a.k).map((o) => o.i);
      const placed = [];
      for (const it of order) {
        const top = it.e + it.h;
        const ok = spots.get(it.id).filter((s) => placed.every((p) => !sameLevel(it.e, top, p.it.e, p.it.e + p.it.h)
          || !(hit(s.q, p.s.q) || hit(s.qz, p.s.q) || hit(s.q, p.s.qz))));
        if (!ok.length) break;
        // 다른 가구나 벽 모서리에 붙는 자리를 조금 더 자주 골라요
        const score = (s) => s.pen + rnd() * 2 - (s.q[0] < 1 || s.q[1] > W - 1 ? 0.5 : 0) - (s.q[2] < 1 || s.q[3] > D - 1 ? 0.5 : 0);
        const bed = it.type === "night" && placed.find((p) => p.it.type === "bed")?.s;
        const far = (s) => (bed ? Math.hypot(s.x - bed.x, s.z - bed.z) / 40 : 0); // 협탁은 침대 곁에
        let pickd = ok[0], low = Infinity;
        for (const s of ok) {
          const v = score(s) + far(s);
          if (v < low) { low = v; pickd = s; }
        }
        placed.push({ it, s: pickd });
      }
      if (placed.length < loose.length) continue;
      const trial = { ...state, items: items.filter(flat).map((i) => ({ ...i })) };
      for (const { it, s } of placed) trial.items.push({ ...it, x: s.x, z: s.z, r: s.r });
      for (const ch of chairs) {
        const t = { ...ch };
        findSpot(trial, t);
        trial.items.push(t);
      }
      let list = check(trial, true);
      if (list.some((i) => i.level === "bad" && !NOTFIT.test(i.text))) continue;
      list = check(trial);
      if (list.some((i) => i.level === "bad" && !NOTFIT.test(i.text))) continue;
      found++;
      const cost = list.length * 3 + placed.reduce((a, p) => a + (p.s.home ? 0 : 1) + p.s.extra, 0);
      if (!best || cost < best.cost) best = { cost, places: trial.items.map(({ id, x, z, r }) => ({ id, x, z, r })) };
    }
    return best;
  };

  const start = now();
  const all = solve(state.items, start + limit);
  if (all) return { places: all.places };
  // 작은 가구부터 하나씩 빼 봐요
  const cand = state.items.filter((i) => !flat(i)).sort((a, b) => a.w * a.d - b.w * b.d);
  for (const it of cand) {
    const rest = solve(state.items.filter((i) => i !== it), now() + limit / 3);
    if (rest) return { drop: { id: it.id, name: it.name }, places: rest.places };
  }
  return null;
}

// 문이나 창문이 있는 벽 자리에 바짝 붙었는지
function nearWall(room, poly, o) {
  const f = wallFrame(room, o.side);
  const along = poly.map(([x, z]) => (x - f.o[0]) * f.t[0] + (z - f.o[1]) * f.t[1]);
  const inward = poly.map(([x, z]) => (x - f.o[0]) * f.n[0] + (z - f.o[1]) * f.n[1]);
  return Math.min(...inward) < 20 && Math.min(...along) < o.pos + o.w - 1 && Math.max(...along) > o.pos + 1;
}

// ===== 상품 정보 글에서 크기 읽기 =====
const WORDS = [
  ["night", /협탁|나이트/], ["tvstand", /(tv|티비)\s*(장|다이|거실장|선반)|거실장/i], ["tv", /\btv\b|티비|텔레비전/i],
  ["wardrobe", /옷장|장롱|붙박이|행거/], ["drawer", /서랍장|수납장|화장대/], ["shelf", /책장|선반|책꽂이/],
  ["table", /식탁|테이블/], ["pc", /(컴퓨터|게이밍|pc|모션)\s*(책상|데스크)/i], ["desk", /책상|데스크/], ["office", /(컴퓨터|게이밍|사무용?|오피스|메쉬)\s*(의자|체어)/], ["chair", /의자|체어|스툴/], ["sofa", /소파|쇼파|카우치/],
  ["bed", /침대|매트리스|프레임/], ["fridge", /냉장고|냉동고/], ["washer", /세탁기|건조기/],
  ["lamp", /스탠드|조명|램프/], ["plant", /화분|식물/], ["rug", /러그|카펫|매트(?!리)/],
];

export function parseSpec(text) {
  const t = text.replace(/(\d),(\d{3})/g, "$1$2").replace(/[×✕Ｘ]/g, "x");
  const type = (WORDS.find(([, re]) => re.test(t)) || ["box"])[0];
  // 숫자마다 붙은 단위를 따로 읽어요. "폭 1.2m 깊이 60cm"처럼 섞여 있어도 돼요.
  const UNIT = "(\\s*(?:mm|cm|밀리|센티|미터|m(?![a-z0-9²])))?";
  const N = `(\\d+(?:\\.\\d+)?)${UNIT}`;
  const read = (m, i) => (m ? { v: Number(m[i]), u: (m[i + 1] || "").trim().toLowerCase() } : null);
  const pick = (words) => read(t.match(new RegExp(`(?:${words})\\s*\\)?[^\\d\\n]{0,6}?${N}`, "i")), 1);
  let w = pick("가로|너비|폭|\\bW"), d = pick("깊이|\\bD") ?? pick("세로|길이"), h = pick("높이|\\bH");
  if (!(w && d && h)) {
    // 1200 x 600 x 740 이나 120 60 72 처럼 숫자만 이어진 글 (가로, 깊이, 높이 순서로 봐요)
    const m = t.match(new RegExp(`${N}\\D{0,6}?[x*]\\D{0,4}?${N}(?:\\D{0,6}?[x*]\\D{0,4}?${N})?`, "i"))
      || t.match(new RegExp(`${N}[\\s,/]+${N}[\\s,/]+${N}`, "i"));
    if (m) {
      w ??= read(m, 1);
      d ??= read(m, 3);
      h ??= m[5] ? read(m, 5) : null;
    }
  }
  const got = [w, d, h], known = got.filter(Boolean);
  if (!known.length) return null;
  // 단위가 없는 숫자는 뒤에 나온 단위를 따르고, 하나도 없으면 숫자 크기로 짐작해요
  const all = /mm|밀리/i.test(t) ? "mm" : /cm|센티/i.test(t) ? "cm" : known.find((q) => q.u)?.u
    || (Math.max(...known.map((q) => q.v)) > 400 ? "mm" : Math.max(...known.map((q) => q.v)) < 6 ? "m" : "cm");
  const cm = (q, i) => {
    if (!q) return null;
    const u = q.u || got.slice(i).find((x) => x?.u)?.u || all;
    return round1(q.v * (u === "mm" || u === "밀리" ? 0.1 : u === "m" || u === "미터" ? 100 : 1));
  };
  const [cw, cd, ch] = got.map(cm);
  const [lo, hi] = LIMITS.item;
  if ([cw, cd, ch].some((v) => v != null && (v < lo || v > hi))) return null;
  return { type, w: cw, d: cd, h: ch };
}

export function makeItem(type, over = {}) {
  const t = TYPES[type];
  return { id: newId(), type, name: t.name, w: t.w, d: t.d, h: t.h, e: t.e || 0, open: t.open, fin: t.fin, x: 0, z: 0, r: 0, ok: false, ...over };
}

// ===== 저장한 내용 확인하기 =====
// 링크나 저장소에서 읽은 값은 그대로 믿지 않고, 아는 항목과 범위만 받아요.
export function sanitize(raw, finishes, moods) {
  if (!raw || typeof raw !== "object" || !raw.room) return null;
  const n = (v, [a, b], def) => (Number.isFinite(v) ? round1(clamp(v, a, b)) : def);
  const one = (v, list, def) => (list.includes(v) ? v : def);
  const arr = (v, max) => (Array.isArray(v) ? v.filter((x) => x && typeof x === "object").slice(0, max) : []);
  const room = {
    w: n(raw.room.w, LIMITS.room, 360), d: n(raw.room.d, LIMITS.room, 300), h: n(raw.room.h, LIMITS.height, 240),
  };
  const state = {
    v: 1, sample: raw.sample === true, room, mood: one(raw.mood, moods, moods[0]),
    open: arr(raw.open, 20).map((o) => {
      const kind = one(o.kind, ["door", "window"], "door");
      const side = one(o.side, Object.keys(SIDES), "n");
      const len = wallFrame(room, side).len;
      const w = n(o.w, [kind === "door" ? DOOR_MIN : 20, len], 80);
      const sill = kind === "door" ? 0 : n(o.sill, [0, room.h - 20], 90);
      return {
        id: newId(), kind, side, w, pos: n(o.pos, [0, len - w], 0), sill, h: n(o.h, [20, room.h - sill], 120),
        hinge: one(o.hinge, ["l", "r"], "l"), swing: one(o.swing, ["in", "out", "slide"], "in"),
      };
    }),
    cols: arr(raw.cols, 20).map((c) => {
      const w = n(c.w, [1, room.w], 30), d = n(c.d, [1, room.d], 30);
      return { id: newId(), w, d, h: n(c.h, [1, room.h], room.h), x: n(c.x, [0, room.w - w], 0), z: n(c.z, [0, room.d - d], 0) };
    }),
    items: arr(raw.items, 80).map((i) => {
      const type = one(i.type, Object.keys(TYPES), "box");
      const t = TYPES[type];
      return {
        id: newId(), type, name: (typeof i.name === "string" && i.name.trim().slice(0, 20)) || t.name,
        w: n(i.w, LIMITS.item, t.w), d: n(i.d, LIMITS.item, t.d), h: n(i.h, LIMITS.item, t.h),
        e: n(i.e, [0, 500], 0), open: n(i.open, LIMITS.open, t.open), fin: one(i.fin, finishes, t.fin),
        x: n(i.x, [0, room.w], room.w / 2), z: n(i.z, [0, room.d], room.d / 2), r: ((n(i.r, [-3600, 3600], 0) % 360) + 360) % 360,
        ok: i.ok === true,
      };
    }),
  };
  state.items.forEach((i) => clampItem(state, i));
  return state;
}

// 처음 열면 보이는 빈방 (치수는 예시예요. 전용 85㎡ 아파트 작은방의 평균 크기와 흔한 천장 높이예요)
// 방: koreascience.or.kr/article/CFKO200803657006373 · 천장: ohou.se/advices/12490
export function emptyRoom() {
  return {
    v: 1, sample: true, mood: "hotel", room: { w: 330, d: 320, h: 230 }, cols: [], items: [],
    open: [
      { id: newId(), kind: "door", side: "e", pos: 225, w: 85, h: 205, sill: 0, hinge: "r", swing: "in" },
      { id: newId(), kind: "window", side: "w", pos: 70, w: 180, h: 130, sill: 80, hinge: "l", swing: "in" },
    ],
  };
}

// 크기가 바뀌어도, 벽에 붙어 있던 가구는 그대로 벽에 붙여 둬요.
export function keepFlush(state, change) {
  const { w, d } = state.room;
  const was = state.items.map((it) => {
    const [hx, hz] = half(it);
    return { l: it.x - hx < 0.1, r: w - it.x - hx < 0.1, t: it.z - hz < 0.1, b: d - it.z - hz < 0.1 };
  });
  change();
  state.items.forEach((it, i) => {
    const [hx, hz] = half(it), f = was[i];
    if (f.l) it.x = hx;
    else if (f.r) it.x = state.room.w - hx;
    if (f.t) it.z = hz;
    else if (f.b) it.z = state.room.d - hz;
    clampItem(state, it);
  });
}

// ===== 3D 화면 =====
// 치수(cm)를 받아 방과 가구를 그려요. 나무·패브릭·석재 질감은 그림 파일 없이 코드로 만들어요.
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { wallFrame, doorSwing } from "./core.js?v=2";

const M = 0.01; // cm → m
const WALL_T = 12; // 그림으로 보이는 벽 두께

export const FINISHES = {
  taupe: { name: "토프", kind: "fabric", color: "#9a8978" },
  oat: { name: "오트", kind: "fabric", color: "#cfc3b0" },
  cream: { name: "크림", kind: "fabric", color: "#e9e2d4" },
  sage: { name: "세이지", kind: "fabric", color: "#8f9b84" },
  bottle: { name: "딥 그린", kind: "fabric", color: "#46564b" },
  terra: { name: "테라코타", kind: "fabric", color: "#b8755a" },
  navy: { name: "네이비", kind: "fabric", color: "#414955" },
  char: { name: "차콜", kind: "fabric", color: "#55534f" },
  camel: { name: "카멜 가죽", kind: "leather", color: "#a86f43" },
  oak: { name: "오크", kind: "wood", color: "#d0a878" },
  walnut: { name: "월넛", kind: "wood", color: "#7d5639" },
  black: { name: "블랙 애시", kind: "wood", color: "#3f3a36" },
  ivory: { name: "아이보리", kind: "paint", color: "#ece7dd" },
  clay: { name: "클레이", kind: "paint", color: "#c5ab95" },
  marble: { name: "마블", kind: "stone", color: "#e6e1d9" },
  ink: { name: "잉크", kind: "paint", color: "#2f2f30" },
};

// panel: 위쪽 벽에 두르는 나무 패널, glow: 천장 간접 조명의 세기
export const MOODS = {
  hotel: { name: "호텔 스위트", wall: "#d3c9bb", floor: "herring", tone: "#a98c6e", panel: "#7f5f47", glow: 0.5, bg: ["#ddd6cc", "#1e1b18"] },
  resort: { name: "호텔 라이트", wall: "#e4ddd2", floor: "stone", tone: "#d6cbbb", panel: "#c3a07a", glow: 0.25, bg: ["#e8e2d8", "#23201c"] },
  night: { name: "호텔 나이트", wall: "#8b8177", floor: "herring", tone: "#76573f", panel: "#5d4536", glow: 0.45, trim: "#a3978a", top: "#a89c8f", bg: ["#c9c0b6", "#171513"] },
  oak: { name: "햇살 오크", wall: "#eee9e0", floor: "oak", tone: "#d3b591", glow: 0, bg: ["#ebe6dd", "#24221f"] },
  stone: { name: "고요한 스톤", wall: "#e3e1dc", floor: "stone", tone: "#c4bfb6", glow: 0, bg: ["#e0deda", "#212222"] },
};

// ===== 질감 =====
function seeded(seed) {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
function canvas(w, h, draw) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d"), w, h);
  return c;
}
function texture(c, size, color = true) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1 / size[0], 1 / size[1]); // UV 1칸 = 1m
  t.anisotropy = 8;
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const shade = (hex, l, s = 0) => `#${new THREE.Color(hex).offsetHSL(0, s, l).getHexString()}`;

// 나뭇결 한 장 (결은 가로 방향)
function grain(g, x, y, w, h, tone, rnd) {
  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  g.fillStyle = shade(tone, (rnd() - 0.5) * 0.085, (rnd() - 0.5) * 0.05);
  g.fillRect(x, y, w, h);
  const lines = Math.max(10, h / 2.6);
  const bend = (rnd() - 0.5) * h * 0.5, mid = x + w * rnd();
  for (let i = 0; i < lines; i++) {
    const yy = y + (i + rnd()) * (h / lines);
    g.strokeStyle = rnd() < 0.7 ? `rgba(70,38,14,${0.03 + rnd() * 0.1})` : `rgba(255,238,205,${0.04 + rnd() * 0.09})`;
    g.lineWidth = 0.5 + rnd() * 1.5;
    g.beginPath();
    g.moveTo(x, yy);
    const pull = bend * (1 - Math.abs((yy - y) / h - 0.5) * 2);
    g.quadraticCurveTo(mid, yy + pull, x + w, yy + (rnd() - 0.5) * 3);
    g.stroke();
  }
  g.restore();
}

function floorTexture(kind, tone) {
  const rnd = seeded(7);
  if (kind === "stone") {
    // 60cm 석재 타일, 2.4m 한 벌
    return texture(canvas(1536, 1536, (g, W) => {
      const n = 4, s = W / n;
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
        g.save();
        g.beginPath();
        g.rect(i * s, j * s, s, s);
        g.clip();
        g.fillStyle = shade(tone, (rnd() - 0.5) * 0.035);
        g.fillRect(i * s, j * s, s, s);
        for (let k = 0; k < 26; k++) {
          const x = i * s + rnd() * s, y = j * s + rnd() * s, r = 30 + rnd() * 130;
          const grd = g.createRadialGradient(x, y, 0, x, y, r);
          const c = rnd() < 0.5 ? "255,252,245" : "120,108,92";
          grd.addColorStop(0, `rgba(${c},.11)`);
          grd.addColorStop(1, `rgba(${c},0)`);
          g.fillStyle = grd;
          g.fillRect(i * s, j * s, s, s);
        }
        for (let k = 0; k < 500; k++) {
          g.fillStyle = rnd() < 0.5 ? "rgba(90,78,64,.16)" : "rgba(255,255,255,.2)";
          g.fillRect(i * s + rnd() * s, j * s + rnd() * s, 1 + rnd() * 2, 1 + rnd() * 2);
        }
        g.restore();
        g.strokeStyle = shade(tone, -0.13);
        g.lineWidth = 3;
        g.strokeRect(i * s, j * s, s, s);
      }
    }), [2.4, 2.4]);
  }
  if (kind === "herring") {
    // 헤링본: 9cm × 54cm 조각
    const k = 6, w = 128, L = w * k;
    const t = texture(canvas(L * 2, L * 2, (g) => {
      const piece = (r, x, y, pw, ph) => {
        g.save();
        g.translate(x, y);
        if (ph > pw) {
          g.translate(pw, 0);
          g.rotate(Math.PI / 2);
          [pw, ph] = [ph, pw];
        }
        grain(g, 0, 0, pw, ph, tone, r);
        g.strokeStyle = shade(tone, -0.17);
        g.lineWidth = 2;
        g.strokeRect(0, 0, pw, ph);
        g.restore();
      };
      // 이어지는 무늬가 되도록 같은 조각은 같은 난수로 그려요
      const base = seeded(11);
      const seeds = Array.from({ length: 4 * k }, () => 1 + Math.floor(base() * 1e9));
      for (let i = -k * 2; i < k * 4; i++) for (let m = -2; m <= 2; m++) {
        const id = ((i % (2 * k)) + 2 * k) % (2 * k);
        const x = i * w + m * 2 * L, y = i * w;
        piece(seeded(seeds[id]), x, y, L, w);
        piece(seeded(seeds[id + 2 * k]), x + L, y + w - L, w, L);
      }
    }), [1.08, 1.08]);
    t.rotation = Math.PI / 4;
    return t;
  }
  // 원목 마루: 폭 15cm, 길이 120cm, 줄마다 어긋나게
  return texture(canvas(2048, 2048, (g, W) => {
    const rows = 16, h = W / rows;
    for (let j = 0; j < rows; j++) {
      const off = Math.floor(rnd() * W);
      for (const x of [off - W, off - W / 2, off, off + W / 2]) {
        if (x + W / 2 <= 0 || x >= W) continue;
        const r = seeded(1 + j * 97 + (Math.round((x - off) / (W / 2)) & 1) * 13);
        grain(g, x, j * h, W / 2, h, tone, r);
        g.fillStyle = "rgba(50,28,12,.42)";
        g.fillRect(x, j * h, 2, h);
      }
      g.fillStyle = "rgba(50,28,12,.38)";
      g.fillRect(0, j * h, W, 2);
    }
  }), [2.4, 2.4]);
}

const texCache = new Map();
const cached = (key, make) => {
  if (!texCache.has(key)) texCache.set(key, make());
  return texCache.get(key);
};
const woodTex = (tone) => cached(`wood${tone}`, () => texture(canvas(1024, 512, (g, w, h) => {
  const rnd = seeded(23);
  g.fillStyle = tone;
  g.fillRect(0, 0, w, h);
  grain(g, 0, 0, w, h, tone, rnd);
}), [1.2, 0.6]));
// 벽 패널: 폭 60cm 판, 결은 세로
const panelTex = (tone) => cached(`panel${tone}`, () => texture(canvas(1024, 1024, (g, w) => {
  const rnd = seeded(31);
  for (let i = 0; i < 2; i++) {
    g.save();
    g.translate((i + 1) * (w / 2), 0);
    g.rotate(Math.PI / 2);
    grain(g, 0, 0, w, w / 2, tone, rnd);
    g.restore();
    g.fillStyle = shade(tone, -0.16);
    g.fillRect((i * w) / 2, 0, 6, w);
    g.fillStyle = "rgba(255,235,205,.22)";
    g.fillRect((i * w) / 2 + 6, 0, 2, w);
  }
}), [1.2, 1.2]));
// 실이 섞인 천의 얼룩덜룩한 색
const melange = () => cached("melange", () => texture(canvas(512, 512, (g, w) => {
  const rnd = seeded(13);
  g.fillStyle = "#eee";
  g.fillRect(0, 0, w, w);
  for (let i = 0; i < 9000; i++) {
    const v = rnd() < 0.5 ? 255 : 150;
    g.fillStyle = `rgba(${v},${v},${v},.35)`;
    const long = 3 + rnd() * 9;
    if (i % 2) g.fillRect(rnd() * w, rnd() * w, long, 1.5);
    else g.fillRect(rnd() * w, rnd() * w, 1.5, long);
  }
}), [0.5, 0.5]));
const marbleTex = (tone) => cached(`marble${tone}`, () => texture(canvas(1024, 1024, (g, w) => {
  const rnd = seeded(19);
  g.fillStyle = tone;
  g.fillRect(0, 0, w, w);
  for (let i = 0; i < 26; i++) {
    let x = rnd() * w, y = rnd() * w, a = 0.7 + rnd() * 0.5;
    const thick = rnd() < 0.25;
    g.strokeStyle = `rgba(112,98,84,${thick ? 0.6 : 0.3})`;
    g.lineWidth = thick ? 6 : 2.2;
    g.beginPath();
    g.moveTo(x, y);
    for (let k = 0; k < 30; k++) {
      a += (rnd() - 0.5) * 0.55;
      x += Math.cos(a) * 22;
      y += Math.sin(a) * 22;
      g.lineTo(x, y);
    }
    g.stroke();
  }
}), [1.4, 1.4]));
const weave = () => cached("weave", () => texture(canvas(256, 256, (g, w) => {
  const rnd = seeded(5);
  g.fillStyle = "#777";
  g.fillRect(0, 0, w, w);
  const s = 8;
  for (let y = 0; y < w; y += s) for (let x = 0; x < w; x += s) {
    const over = ((x + y) / s) % 2;
    const v = 95 + rnd() * 60 + (over ? 60 : 0);
    g.fillStyle = `rgb(${v},${v},${v})`;
    if (over) g.fillRect(x, y + 1, s, s - 2);
    else g.fillRect(x + 1, y, s - 2, s);
  }
}), [0.11, 0.11], false));
const plaster = () => cached("plaster", () => texture(canvas(512, 512, (g, w) => {
  const rnd = seeded(3);
  g.fillStyle = "#808080";
  g.fillRect(0, 0, w, w);
  for (let i = 0; i < 1500; i++) {
    const v = rnd() < 0.5 ? 255 : 0;
    g.strokeStyle = `rgba(${v},${v},${v},.05)`;
    g.lineWidth = 2 + rnd() * 6;
    const x = rnd() * w, y = rnd() * w, a = rnd() * 6.3, l = 10 + rnd() * 40;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
    g.stroke();
  }
}), [1.4, 1.4], false));
// 창밖 풍경: 하늘과 멀리 보이는 건물. 밤에는 창에 불이 켜져요.
const sky = (night) => mat(`sky${night}`, () => {
  const t = new THREE.CanvasTexture(canvas(1024, 768, (g, w, h) => {
    const r = g.createLinearGradient(0, 0, 0, h);
    (night ? ["#141c33", "#2c3350", "#6b5260", "#a8755c"] : ["#9dc0d8", "#c3d8e1", "#e9dfce", "#f0e2cb"]).forEach((c, i) => r.addColorStop(i / 3, c));
    g.fillStyle = r;
    g.fillRect(0, 0, w, h);
    const rnd = seeded(23);
    const layers = night ? [["#4a4359", 0.7], ["#2b2c40", 0.8], ["#191c2c", 0.9]] : [["#cfd3d0", 0.68], ["#b4bfc0", 0.78], ["#97a5a4", 0.89]];
    layers.forEach(([c, base], n) => {
      for (let x = -20; x < w;) {
        const bw = 50 + rnd() * 80, top = h * base - rnd() * h * (0.2 - n * 0.04);
        g.fillStyle = c;
        g.fillRect(x, top, bw, h);
        for (let y = top + 14; y < h; y += 20) {
          for (let k = x + 9; k < x + bw - 12; k += 17) {
            if (rnd() > (night ? 0.36 : 0.55)) continue;
            g.fillStyle = night ? `rgba(255,${200 + rnd() * 30},${130 + rnd() * 50},${0.3 + n * 0.2})` : "rgba(255,255,255,.22)";
            g.fillRect(k, y, 7, 9);
          }
        }
        x += bw + (rnd() < 0.4 ? 14 + rnd() * 40 : 0);
      }
    });
    // 유리에 비치는 빛
    const s = g.createLinearGradient(0, 0, w, h);
    s.addColorStop(0.3, "rgba(255,255,255,0)");
    s.addColorStop(0.42, `rgba(255,255,255,${night ? 0.07 : 0.24})`);
    s.addColorStop(0.55, "rgba(255,255,255,0)");
    g.fillStyle = s;
    g.fillRect(0, 0, w, h);
  }));
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.wrapS = THREE.MirroredRepeatWrapping;
  return new THREE.MeshBasicMaterial({ map: t, toneMapped: false });
});
const softShadow = () => cached("soft", () => {
  const t = new THREE.CanvasTexture(canvas(128, 128, (g) => {
    // 겹겹이 그려 가장자리를 흐리게 해요 (사파리는 canvas blur가 안 돼요)
    for (let i = 0; i < 20; i++) {
      g.fillStyle = "rgba(0,0,0,.11)";
      g.beginPath();
      g.roundRect(4 + i * 1.9, 4 + i * 1.9, 120 - i * 3.8, 120 - i * 3.8, 26 - i);
      g.fill();
    }
  }));
  return t;
});

const matCache = new Map();
function mat(key, make) {
  if (!matCache.has(key)) matCache.set(key, make());
  return matCache.get(key);
}
const std = (o) => new THREE.MeshStandardMaterial(o);
function finish(id, l = 0) {
  const f = FINISHES[id] || FINISHES.clay;
  return mat(`f:${id}:${l}`, () => {
    const color = shade(f.color, l);
    if (f.kind === "fabric") return new THREE.MeshPhysicalMaterial({
      color, map: melange(), roughness: 1, bumpMap: weave(), bumpScale: 2, sheen: 0.5, sheenRoughness: 0.7, sheenColor: shade(f.color, 0.1), specularIntensity: 0.2,
    });
    if (f.kind === "stone") return std({ map: marbleTex(color), roughness: 0.22 });
    if (f.kind === "leather") return std({ color, roughness: 0.48, bumpMap: plaster(), bumpScale: 1.2 });
    if (f.kind === "wood") return std({ map: woodTex(color), roughness: 0.58 });
    return std({ color, roughness: 0.42 });
  });
}
const plain = (color, roughness = 0.6, metalness = 0) =>
  mat(`p:${color}:${roughness}:${metalness}`, () => std({ color, roughness, metalness }));
const brass = () => plain("#b08d57", 0.32, 0.85);
const steel = () => plain("#8d8f91", 0.35, 0.8);

// 상자 UV를 실제 길이로 바꿔요. 그래야 크기가 달라도 질감이 늘어나지 않아요.
function worldUV(geo, w, h, d) {
  const p = geo.attributes.position, n = geo.attributes.normal, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const [ax, ay, az] = [Math.abs(n.getX(i)), Math.abs(n.getY(i)), Math.abs(n.getZ(i))];
    let u, v, lu, lv;
    if (ay >= ax && ay >= az) [u, v, lu, lv] = [p.getX(i), p.getZ(i), w, d];
    else if (ax >= az) [u, v, lu, lv] = [p.getZ(i), p.getY(i), d, h];
    else [u, v, lu, lv] = [p.getX(i), p.getY(i), w, h];
    if (lv > lu) [u, v] = [v, u]; // 결은 긴 쪽을 따라가요
    uv.setXY(i, u, v);
  }
  return geo;
}

// ===== 가구 모양 =====
// 모든 모양은 입력한 가로·깊이·높이 안에 딱 맞게 그려요. 앞면은 +z예요.
function buildFurniture(it) {
  const g = new THREE.Group();
  const { w, d, h } = it;
  const main = finish(it.fin);
  const isWood = FINISHES[it.fin]?.kind === "wood";
  const wood = isWood ? main : finish("oak");
  const dark = finish(it.fin, -0.05);
  const add = (geo, m, x, y, z) => {
    const o = new THREE.Mesh(geo, m);
    o.position.set(x * M, y * M, z * M);
    o.castShadow = o.receiveShadow = true;
    g.add(o);
    return o;
  };
  // 상자: 가운데 x·z, 바닥 y
  const B = (bw, bh, bd, x, y, z, m = main, r = 0.6) => {
    bw = Math.max(bw, 0.2); bh = Math.max(bh, 0.2); bd = Math.max(bd, 0.2);
    r = Math.min(r, bw / 2.01, bh / 2.01, bd / 2.01);
    const geo = r > 0.25
      ? new RoundedBoxGeometry(bw * M, bh * M, bd * M, r > 2 ? 4 : 2, r * M)
      : new THREE.BoxGeometry(bw * M, bh * M, bd * M);
    return add(worldUV(geo, bw, bh, bd), m, x, y + bh / 2, z);
  };
  const C = (r1, r2, ch, x, y, z, m = main, seg = 28) =>
    add(new THREE.CylinderGeometry(r1 * M, r2 * M, ch * M, seg), m, x, y + ch / 2, z);
  const legs = (lh, inset = 4, r = 1.6, m = wood) => {
    for (const a of [-1, 1]) for (const b of [-1, 1]) C(r, r * 0.7, lh, a * (w / 2 - inset), 0, b * (d / 2 - inset), m, 14);
  };
  const split = (len, size) => Math.max(1, Math.round(len / size));

  switch (it.type) {
    case "bed": {
      const frame = finish("walnut");
      const top = Math.min(h, h > 62 ? 48 : h * 0.8);
      const base = Math.min(24, top * 0.5);
      B(w, h, 6, 0, 0, -d / 2 + 3, main, 2.5);
      B(w, base - 6, d - 6, 0, 6, 3, frame, 1);
      B(w - 16, 6, d - 22, 0, 0, 3, plain("#4a3d33", 0.9), 0);
      B(w - 3, top - base, d - 9, 0, base, 2.5, plain("#f1ede5", 0.95), 5);
      const cover = (d - 9) * 0.62;
      B(w - 1, Math.max(3, (top - base) * 0.72), cover, 0, top - (top - base) * 0.72 + 0, d / 2 - 1.2 - cover / 2, plain("#f7f4ee", 0.95), 4.5);
      B(w, 3.2, Math.min(42, d * 0.22), 0, top - 1, d / 2 - cover + 24, main, 1.5);
      const n = w >= 120 ? 2 : 1, pw = Math.min(66, (w - 14) / n - 6);
      for (let i = 0; i < n; i++) {
        const p = B(pw, 13, 38, (i - (n - 1) / 2) * (pw + 6), top - 2, -d / 2 + 30, plain("#faf7f1", 0.95), 6);
        p.rotation.x = 0.22;
      }
      break;
    }
    case "sofa": {
      const leg = Math.min(10, h * 0.14), arm = Math.min(16, w * 0.1), seat = Math.min(43, h * 0.54), back = Math.min(18, d * 0.22);
      legs(leg + 1, 9, 1.8, finish("walnut"));
      B(w - 2, (seat - leg) * 0.5, d - 2, 0, leg, 0, dark, 3);
      const armH = Math.min(h - 8, seat + 17) - leg;
      for (const s of [-1, 1]) B(arm, armH, d, s * (w / 2 - arm / 2), leg, 0, main, 5);
      B(w, h - leg - 4, back, 0, leg, -d / 2 + back / 2, main, 5);
      const inner = w - arm * 2, n = split(inner, 72), cw = inner / n;
      const sy = leg + (seat - leg) * 0.45;
      for (let i = 0; i < n; i++) {
        const x = -inner / 2 + cw * (i + 0.5);
        B(cw - 0.8, seat - sy, d - back - 1, x, sy, back / 2 + 0.3, main, 4.5);
        const c = B(cw - 2, h - seat - 1, 15, x, seat - 1, -d / 2 + back + 7, main, 6);
        c.rotation.x = -0.13;
      }
      break;
    }
    case "chair": {
      const seat = Math.min(45, h * 0.56);
      const m = isWood ? main : finish("walnut");
      for (const a of [-1, 1]) {
        C(1.5, 1.1, seat - 3, a * (w / 2 - 3), 0, d / 2 - 4, m, 14);
        C(1.5, 1.2, h - 2, a * (w / 2 - 3), 0, -d / 2 + 3, m, 14);
      }
      B(w - 1, 3, d - 1, 0, seat - 4, 0, m, 1.4);
      B(w - 6, 3, d - 9, 0, seat - 2, 1, isWood ? finish("oat") : main, 1.4);
      if (h - seat > 12) B(w, Math.min(20, (h - seat) * 0.5), 2.6, 0, h - Math.min(20, (h - seat) * 0.5), -d / 2 + 2.6, isWood ? m : main, 1.2);
      break;
    }
    case "desk":
    case "table": {
      const t = Math.min(3.2, h * 0.1);
      B(w, t, d, 0, h - t, 0, main, 1.2);
      legs(h - t, 5, it.type === "table" ? 2.8 : 2, main);
      if (h > 40) {
        B(w - 14, 6, 2, 0, h - t - 6, -d / 2 + 5, main, 0.4);
        B(w - 14, 6, 2, 0, h - t - 6, d / 2 - 5, main, 0.4);
      }
      if (it.type === "desk" && w > 70 && h > 50) {
        const dw = Math.min(44, w * 0.38);
        B(dw, 11, d - 8, w / 2 - dw / 2 - 5, h - t - 11, 0, main, 0.6);
        C(0.9, 0.9, 1.6, w / 2 - dw / 2 - 5, h - t - 6.5, d / 2 - 3.4, brass(), 14).rotation.x = Math.PI / 2;
      }
      break;
    }
    case "pc": {
      const t = Math.min(3, h * 0.1), metal = plain("#2c2b2a", 0.45, 0.4);
      B(w, t, d, 0, h - t, 0, main, 1);
      for (const a of [-1, 1]) {
        const x = a * (w / 2 - Math.min(9, w * 0.1));
        B(5, 2.5, d - 4, x, 0, 0, metal, 0.8);
        B(6, h - t - 2, 7, x, 2, -d * 0.08, metal, 0.8);
        B(4, 2, d - 12, x, h - t - 2, 0, metal, 0.4);
      }
      B(w - 24, 5, 2, 0, h - t - 6, -d * 0.08, metal, 0.4);
      // 모니터와 키보드는 분위기용 그림이라 크기 계산에는 넣지 않아요
      if (w >= 80 && d >= 45) {
        const mw = Math.min(71, w * 0.52), mh = mw * 0.5, mz = -d / 2 + 16;
        B(24, 0.8, 17, 0, h, mz, metal, 0.3);
        C(1.6, 1.6, 14, 0, h + 0.6, mz - 2, metal, 16);
        B(mw, mh, 2.2, 0, h + 12, mz, metal, 0.8);
        B(mw - 1.4, mh - 1.4, 0.4, 0, h + 12.7, mz + 1.1, mat("screen", () => std({ color: "#15181d", roughness: 0.18, emissive: "#31455c", emissiveIntensity: 0.55 })), 0);
        B(Math.min(70, w * 0.55), 0.35, 28, 2, h, d / 2 - 18, plain("#4b443d", 0.95), 0);
        B(36, 1.6, 12.5, -5, h + 0.35, d / 2 - 17, plain("#e9e5de", 0.6), 0.6);
        B(6, 2.4, 10, 22, h + 0.35, d / 2 - 17, plain("#e9e5de", 0.5), 1.2);
      }
      break;
    }
    case "office": {
      const seat = Math.min(48, h * 0.45), r = Math.min(w, d) / 2, metal = plain("#2c2b2a", 0.45, 0.4);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 + Math.PI / 2;
        const l = B(r - 3, 2.6, 4, (Math.cos(a) * (r - 3)) / 2, 5.5, (Math.sin(a) * (r - 3)) / 2, metal, 1);
        l.rotation.y = -a;
        add(new THREE.SphereGeometry(2.7 * M, 14, 10), metal, Math.cos(a) * (r - 3), 2.7, Math.sin(a) * (r - 3));
      }
      C(2.6, 2.6, seat - 14, 0, 7, 0, steel(), 18);
      B(w * 0.78, 9, d * 0.74, 0, seat - 8, d * 0.06, main, 4);
      const bh = h - seat - 6;
      const back = B(w * 0.72, bh, 7, 0, seat + 5, -d * 0.34, main, 3.4);
      back.rotation.x = -0.1;
      B(8, 16, 3, 0, seat - 6, -d * 0.36, metal, 1);
      for (const a of [-1, 1]) {
        B(3, 18, 5, a * (w / 2 - 4), seat - 2, 0, metal, 1);
        B(6, 2.6, d * 0.4, a * (w / 2 - 3), seat + 16, 0.5, metal, 1.2);
        B(w * 0.14, 2.4, 5, a * (w / 2 - 7), seat - 5, 0, metal, 0.8);
      }
      break;
    }
    case "wardrobe":
    case "fridge": {
      const fr = it.type === "fridge";
      const foot = Math.min(fr ? 3 : 7, h * 0.05);
      B(w - 3, foot, d - 6, 0, 0, -1.5, plain("#3a3733", 0.8), 0);
      B(w, h - foot, d - 2.2, 0, foot, -1.1, dark, 0.6);
      const n = fr ? (w > 75 ? 2 : 1) : split(w, 48), cw = w / n;
      if (!fr) {
        // 윗판과 뒤판 이음매
        B(w, 1.6, d, 0, h - 1.6, 0, dark, 0.4);
        for (let i = 1; i < n; i++) B(0.5, h - foot - 4, 0.3, -w / 2 + cw * i, foot + 1, -d / 2 + 0.1, plain("#3b2c22", 0.9), 0);
      }
      const rows = fr ? [0.42, 0.58] : [1];
      let y = foot + 0.4;
      for (const f of rows) {
        const rh = (h - foot - (fr ? 0.4 : 2)) * f;
        for (let i = 0; i < n; i++) {
          const x = -w / 2 + cw * (i + 0.5);
          B(cw - 0.5, rh - 0.5, 2, x, y, d / 2 - 1.3, main, 0.5);
          if (!fr) {
            const side = n === 1 ? 1 : i % 2 === 0 ? 1 : -1;
            B(0.9, Math.min(34, h * 0.22), 0.7, x + side * (cw / 2 - 4), h * 0.44, d / 2 - 0.4, brass(), 0.3);
          }
        }
        y += rh;
      }
      break;
    }
    case "drawer":
    case "night": {
      const foot = Math.min(12, h * 0.16);
      legs(foot + 0.5, 4, 1.5, isWood ? main : finish("walnut"));
      B(w, h - foot, d - 1.8, 0, foot, -0.9, main, 0.8);
      const n = split(h - foot, 21), rh = (h - foot - 4) / n;
      const cols = w > 110 ? 2 : 1, cw = (w - 4) / cols;
      for (let j = 0; j < n; j++) for (let i = 0; i < cols; i++) {
        const x = -(w - 4) / 2 + cw * (i + 0.5), y = foot + 2 + rh * j;
        B(cw - 0.7, rh - 0.7, 1.6, x, y, d / 2 - 1.5, finish(it.fin, 0.025), 0.5);
        const k = C(1.1, 0.8, 0.8, x, y + rh / 2 - 0.6, d / 2 - 0.5, brass(), 16);
        k.rotation.x = Math.PI / 2;
      }
      break;
    }
    case "shelf": {
      const t = 2.2;
      for (const s of [-1, 1]) B(t, h, d, s * (w / 2 - t / 2), 0, 0, main, 0.4);
      B(w - t, h - 4, 0.8, 0, 3, -d / 2 + 0.6, dark, 0);
      const n = split(h, 36), sh = (h - t - 4) / n;
      const rnd = seeded(41);
      const books = ["#8f9b84", "#d9cdb9", "#b8755a", "#3d4a5f", "#ece7dd", "#7d5639", "#a9b3a5"];
      for (let j = 0; j <= n; j++) {
        const y = 4 + sh * j;
        B(w - t * 2, t, d - 0.6, 0, y, 0, main, 0.3);
        if (j === n || sh < 16 || d < 14) continue;
        let x = -w / 2 + t + 1.5;
        const end = w / 2 - t - (0.15 + rnd() * 0.5) * w;
        while (x < end) {
          const bw = 1.8 + rnd() * 2.8, bh = Math.min(sh - 5, 17 + rnd() * 9);
          B(bw - 0.2, bh, Math.min(d - 6, 17), x + bw / 2, y + t, -1, plain(books[Math.floor(rnd() * books.length)], 0.85), 0.2);
          x += bw;
        }
      }
      break;
    }
    case "tvstand": {
      const foot = Math.min(12, h * 0.25);
      legs(foot + 0.5, 7, 1.5, isWood ? main : finish("walnut"));
      B(w, h - foot, d - 1.4, 0, foot, -0.7, main, 0.8);
      B(w - 5, h - foot - 5, 0.4, 0, foot + 2.5, d / 2 - 1.3, dark, 0);
      const n = split(w - 6, 3.4);
      const slat = new THREE.InstancedMesh(worldUV(new THREE.BoxGeometry(0.019, (h - foot - 5.4) * M, 0.012), 1.9, h, 1.2), main, n);
      const m4 = new THREE.Matrix4();
      for (let i = 0; i < n; i++) {
        slat.setMatrixAt(i, m4.makeTranslation((-(w - 6) / 2 + ((w - 6) / n) * (i + 0.5)) * M, (foot + (h - foot) / 2) * M, (d / 2 - 0.62) * M));
      }
      slat.castShadow = true;
      g.add(slat);
      break;
    }
    case "tv":
      B(w, h, Math.max(1, d - 1), 0, 0, -0.5, plain("#1b1b1c", 0.5), 0.5);
      B(w - 1.6, h - 1.6, 0.9, 0, 0.8, d / 2 - 0.45, plain("#0c0d10", 0.12, 0.3), 0.2);
      break;
    case "washer": {
      B(w, h, d - 3, 0, 0, -1.5, main, 1.6);
      B(w - 3, h * 0.13, 0.8, 0, h * 0.85, d / 2 - 2.9, dark, 0.3);
      const r = Math.min(w, h) * 0.33;
      for (const [r1, m, z, t] of [[r, steel(), 1.7, 2.6], [r * 0.82, plain("#20262c", 0.08, 0.4), 0.9, 1.6]]) {
        C(r1, r1, t, 0, h * 0.44 - t / 2, d / 2 - z, m, 48).rotation.x = Math.PI / 2;
      }
      break;
    }
    case "lamp": {
      const r = Math.min(w, d) / 2, sh = Math.min(h * 0.24, r * 1.7);
      C(r * 0.68, r * 0.72, 2, 0, 0, 0, main, 40);
      C(0.9, 0.9, h - sh, 0, 1, 0, brass(), 14);
      const s = C(r * 0.72, r, sh, 0, h - sh, 0, mat("shade", () =>
        std({ color: "#f3e6cc", roughness: 0.9, emissive: "#ffcf87", emissiveIntensity: 0.55, bumpMap: weave(), side: THREE.DoubleSide })), 40);
      s.castShadow = false;
      break;
    }
    case "plant": {
      const r = Math.min(w, d) / 2, ph = Math.min(h * 0.32, r * 1.5);
      const pr = r * 0.62;
      add(new THREE.LatheGeometry([[0, 0], [pr * 0.7, 0], [pr * 0.95, ph * 0.5], [pr, ph], [pr * 0.86, ph], [pr * 0.82, ph * 0.86], [0, ph * 0.86]].map(([a, b]) => new THREE.Vector2(a * M, b * M)), 40), main, 0, 0, 0);
      const rnd = seeded(17);
      const leaf = new THREE.SphereGeometry(1, 14, 10);
      const greens = ["#5f7250", "#6f8460", "#4c6045"].map((c) => plain(c, 0.62));
      const n = 24;
      for (let i = 0; i < n; i++) {
        const a = i * 2.4 + rnd() * 0.4, k = i / n;
        const y = ph + (h - ph) * (0.22 + 0.66 * k), out = r * (0.62 - 0.36 * k) * (0.75 + rnd() * 0.35);
        const len = (h - ph) * 0.13 + 5;
        const o = add(leaf, greens[i % 3], Math.cos(a) * out, y, Math.sin(a) * out);
        o.scale.set(len * 0.42 * M, 0.6 * M, len * M);
        o.rotation.set(-0.35 - k * 0.6, Math.PI / 2 - a, 0, "YXZ");
      }
      C(0.8, 1.3, (h - ph) * 0.88, 0, ph * 0.86, 0, plain("#6b5640", 0.9), 10);
      // 잎이 입력한 크기를 넘지 않게 맞춰요
      const box = new THREE.Box3().setFromObject(g);
      const s = box.getSize(new THREE.Vector3());
      const k = Math.min(1, (w * M) / s.x, (d * M) / s.z);
      g.children.forEach((c) => {
        c.position.x *= k; c.position.z *= k; c.scale.x *= k; c.scale.z *= k;
      });
      break;
    }
    case "rug": {
      const f = FINISHES[it.fin] || FINISHES.oat;
      const t = new THREE.CanvasTexture(canvas(1024, Math.round((1024 * Math.min(3, Math.max(0.3, d / w)))), (c, cw, ch) => {
        c.fillStyle = f.color;
        c.fillRect(0, 0, cw, ch);
        const p = cw / w;
        c.strokeStyle = shade(f.color, -0.12);
        c.lineWidth = 1.2 * p;
        c.strokeRect(8 * p, 8 * p, cw - 16 * p, ch - 16 * p);
        c.lineWidth = 0.5 * p;
        c.strokeRect(11 * p, 11 * p, cw - 22 * p, ch - 22 * p);
        const rnd = seeded(9);
        for (let y = 0; y < ch; y += 3) {
          c.fillStyle = `rgba(${rnd() < 0.5 ? "255,255,255" : "60,40,20"},${rnd() * 0.09})`;
          c.fillRect(0, y, cw, 2);
        }
      }));
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      const m = std({ map: t, roughness: 1 });
      const th = Math.min(h, 1.2);
      const o = add(new THREE.BoxGeometry(w * M, th * M, d * M), [main, main, m, main, main, main], 0, th / 2, 0);
      o.castShadow = false;
      g.userData.own = [t, m];
      break;
    }
    default: {
      // 어떤 가구인지 모르니 받침, 몸통, 윗판만 있는 단정한 모양으로 그려요
      const foot = Math.min(4, h * 0.08), lid = Math.min(2.5, h * 0.06);
      B(w - 4, foot, d - 4, 0, 0, 0, plain("#3a3733", 0.8), 0);
      B(w - 1, h - foot - lid - 0.4, d - 1, 0, foot, 0, main, 1);
      B(w, lid, d, 0, h - lid, 0, finish(it.fin, -0.05), 0.8);
    }
  }
  return g;
}

const dispose = (root) => root.traverse((o) => {
  o.geometry?.dispose();
  o.userData.own?.forEach((x) => x.dispose());
});

// ===== 화면 =====
export function createStage(box, handlers) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;
  const el = renderer.domElement;
  el.tabIndex = 0;
  el.setAttribute("role", "application");
  el.setAttribute("aria-label", "방 그림. 가구를 고른 뒤 화살표 키로 1cm씩 옮길 수 있어요.");
  box.prepend(el);

  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.52;
  pm.dispose();
  const air = new THREE.HemisphereLight("#ffffff", "#cbbfb0", 1.1);
  scene.add(air);
  const sun = new THREE.DirectionalLight("#fff4e6", 1.75);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.02;
  sun.shadow.radius = 5;
  scene.add(sun, sun.target);
  // 스탠드 불빛 (두 개까지)
  const bulbs = [0, 1].map(() => {
    const l = new THREE.PointLight("#ffc98a", 0, 3.2, 1.8);
    scene.add(l);
    return l;
  });
  renderer.localClippingEnabled = true;
  const clips = [new THREE.Plane(new THREE.Vector3(1, 0, 0)), new THREE.Plane(new THREE.Vector3(-1, 0, 0)), new THREE.Plane(new THREE.Vector3(0, 0, 1)), new THREE.Plane(new THREE.Vector3(0, 0, -1))];

  const persp = new THREE.PerspectiveCamera(38, 1, 0.05, 200);
  const ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
  const eye = new THREE.PerspectiveCamera(68, 1, 0.03, 100);
  let camera = persp, view = "3d";
  const orbit = new OrbitControls(persp, el);
  orbit.maxPolarAngle = 1.45;
  orbit.enablePan = true;
  const plan = new OrbitControls(ortho, el);
  plan.enableRotate = false;
  plan.mouseButtons.LEFT = THREE.MOUSE.PAN;
  plan.touches.ONE = THREE.TOUCH.PAN;
  plan.touches.TWO = THREE.TOUCH.DOLLY_PAN;
  plan.enabled = false;
  // 화면을 밀어도 방이 밖으로 사라지지 않게 붙잡아 둬요
  const keep = (ctl, cam, mx, mz, cz = 0) => {
    const x = Math.min(mx, Math.max(-mx, ctl.target.x)), z = Math.min(cz + mz, Math.max(cz - mz, ctl.target.z));
    cam.position.x += x - ctl.target.x;
    cam.position.z += z - ctl.target.z;
    ctl.target.x = x;
    ctl.target.z = z;
  };
  let planZ = 0;
  orbit.addEventListener("change", () => {
    if (state) keep(orbit, persp, (state.room.w / 2) * M, (state.room.d / 2) * M);
    invalidate();
  });
  plan.addEventListener("change", () => {
    if (state) {
      const k = Math.max(0, 1 - 1 / ortho.zoom);
      keep(plan, ortho, (state.room.w / 2 + 40) * M * k, (state.room.d / 2 + 40) * M * k, planZ);
    }
    invalidate();
  });

  const roomG = new THREE.Group(), itemsG = new THREE.Group(), marksG = new THREE.Group();
  scene.add(roomG, itemsG, marksG);
  const dark = matchMedia("(prefers-color-scheme: dark)");
  let state = null, walls = [], floor = null, ceiling = null, roomKey = "", floorMat = null, floorKey = "";
  const nodes = new Map();
  let selected = null, bad = new Set();

  const X = (x) => (x - state.room.w / 2) * M;
  const Z = (z) => (z - state.room.d / 2) * M;

  // --- 방 ---
  function buildRoom() {
    const { room, open, cols, mood } = state;
    const key = JSON.stringify([room, open, cols, mood, dark.matches]);
    if (key === roomKey) return;
    roomKey = key;
    dispose(roomG);
    roomG.clear();
    walls = [];
    const md = MOODS[mood];
    if (floorKey !== mood) {
      floorKey = mood;
      floorMat?.map.dispose();
      floorMat?.dispose();
      const map = floorTexture(md.floor, md.tone);
      floorMat = std({ map, bumpMap: map, bumpScale: md.floor === "stone" ? 0.6 : 1, roughness: md.floor === "stone" ? 0.42 : 0.55 });
    }
    const wallMat = mat(`wall${md.wall}`, () => std({ color: md.wall, roughness: 0.93, bumpMap: plaster(), bumpScale: 0.9 }));
    const topMat = mat(`top${md.wall}`, () => std({ color: md.top || shade(md.wall, -0.2), roughness: 0.9 }));
    const trim = plain(md.trim || "#f6f3ec", 0.5);

    const W = room.w, D = room.d, H = room.h;
    const fg = new THREE.PlaneGeometry(W * M, D * M).rotateX(-Math.PI / 2);
    const uv = fg.attributes.uv, p = fg.attributes.position;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i), -p.getZ(i));
    floor = new THREE.Mesh(fg, floorMat);
    floor.receiveShadow = true;
    roomG.add(floor);
    const slab = new THREE.Mesh(new THREE.BoxGeometry((W + WALL_T * 2) * M, 0.1, (D + WALL_T * 2) * M), topMat);
    slab.position.y = -0.052;
    roomG.add(slab);

    // 바닥 가장자리의 은은한 그늘
    const edge = mat("edge", () => new THREE.MeshBasicMaterial({
      transparent: true, depthWrite: false, opacity: 0.26, vertexColors: true, color: "#fff",
    }));
    const E = 35;
    for (const side of ["n", "e", "s", "w"]) {
      const f = wallFrame(room, side);
      const at = (u, v, y) => [X(f.o[0] + f.t[0] * u + f.n[0] * v), y, Z(f.o[1] + f.t[1] * u + f.n[1] * v)];
      const e = Math.min(E, f.len / 2);
      const geo = new THREE.BufferGeometry();
      const pos = [at(0, 0, 0.002), at(f.len, 0, 0.002), at(f.len - e, E, 0.002), at(e, E, 0.002)].flat();
      geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      geo.setAttribute("color", new THREE.Float32BufferAttribute([0.2, 0.14, 0.08, 1, 0.2, 0.14, 0.08, 1, 0.2, 0.14, 0.08, 0, 0.2, 0.14, 0.08, 0], 4));
      geo.setIndex([0, 1, 2, 0, 2, 3]);
      const m = new THREE.Mesh(geo, edge);
      m.renderOrder = 1;
      edge.side = THREE.DoubleSide;
      roomG.add(m);
    }

    for (const side of ["n", "e", "s", "w"]) {
      const f = wallFrame(room, side);
      const g = new THREE.Group();
      g.position.set(X(f.o[0]), 0, Z(f.o[1]));
      g.rotation.y = -Math.atan2(f.t[1], f.t[0]);
      g.userData.n = new THREE.Vector3(f.n[0], 0, f.n[1]);
      roomG.add(g);
      walls.push(g);
      const L = f.len;
      // 벽 안쪽 면이 z=0, 두께는 바깥(-z)으로
      const put = (x0, x1, y0, y1, z0, z1, m, cast = false) => {
        if (x1 - x0 < 0.05 || y1 - y0 < 0.05) return null;
        const geo = new THREE.BoxGeometry((x1 - x0) * M, (y1 - y0) * M, (z1 - z0) * M);
        geo.translate(((x0 + x1) / 2) * M, ((y0 + y1) / 2) * M, ((z0 + z1) / 2) * M);
        worldUV(geo, 9, 1, 1);
        const o = new THREE.Mesh(geo, m);
        o.receiveShadow = true;
        o.castShadow = cast;
        g.add(o);
        return o;
      };
      const holes = open.filter((o) => o.side === side)
        .map((o) => ({ o, x0: Math.max(0, o.pos), x1: Math.min(L, o.pos + o.w), y0: o.kind === "door" ? 0 : o.sill, y1: Math.min(H - 0.5, (o.kind === "door" ? 0 : o.sill) + o.h) }))
        .filter((c) => c.x1 > c.x0 && c.y1 > c.y0)
        .sort((a, b) => a.x0 - b.x0);
      // 한 장으로 뚫은 벽 (서로 겹친 문·창문은 앞의 것만 뚫어요)
      const cuts = [];
      for (const c of holes) if (!cuts.length || c.x0 > cuts[cuts.length - 1].x1 + 0.1) cuts.push(c);
      const shape = new THREE.Shape();
      shape.moveTo(-WALL_T * M, 0);
      for (const c of cuts) {
        if (c.y0 > 0.5) {
          const p = new THREE.Path();
          p.moveTo(c.x0 * M, c.y0 * M);
          p.lineTo(c.x0 * M, c.y1 * M);
          p.lineTo(c.x1 * M, c.y1 * M);
          p.lineTo(c.x1 * M, c.y0 * M);
          p.closePath();
          shape.holes.push(p);
        } else {
          shape.lineTo(c.x0 * M, 0);
          shape.lineTo(c.x0 * M, c.y1 * M);
          shape.lineTo(c.x1 * M, c.y1 * M);
          shape.lineTo(c.x1 * M, 0);
        }
      }
      shape.lineTo((L + WALL_T) * M, 0);
      shape.lineTo((L + WALL_T) * M, H * M);
      shape.lineTo(-WALL_T * M, H * M);
      shape.closePath();
      const wg = worldUV(new THREE.ExtrudeGeometry(shape, { depth: WALL_T * M, bevelEnabled: false }).translate(0, 0, -WALL_T * M), 9, 1, 1);
      const face = md.panel && side === "n"
        ? mat(`panel${md.panel}`, () => std({ map: panelTex(md.panel), roughness: 0.5 })) : wallMat;
      const wm = new THREE.Mesh(wg, [face, wallMat]);
      wm.receiveShadow = true;
      g.add(wm);
      put(-WALL_T, L + WALL_T, H, H + 0.3, -WALL_T, 0, topMat);
      // 걸레받이 (그림에서만 얇게 보여요)
      let sx = 0;
      for (const c of [...cuts.filter((c) => c.y0 < 7), { x0: L, x1: L }]) {
        put(sx, c.x0, 0, 7, 0, 0.5, md.panel && side === "n" ? plain(shade(md.panel, -0.08), 0.5) : trim);
        sx = c.x1;
      }
      // 위에서 볼 때 문과 창문 자리를 알려 주는 표시
      for (const { o, x0, x1 } of holes) {
        const m = put(x0, x1, H + 0.4, H + 0.8, -WALL_T, 0, o.kind === "door" ? plain("#f6f1e8", 0.9) : plain(dark.matches ? "#56678a" : "#9fc3d6", 0.6));
        if (m) {
          m.userData.plan = true;
          m.visible = view === "top";
        }
      }
      if (md.glow) {
        // 천장 가장자리에서 번지는 간접 조명
        const low = Math.max(0, H - 95);
        const pos = [], col = [], idx = [];
        const glowAt = (x0, x1, a, b) => {
          a = Math.max(a, low);
          if (x1 - x0 < 0.1 || b - a < 0.1) return;
          const n = pos.length / 3;
          for (const [x, y] of [[x0, b], [x1, b], [x1, a], [x0, a]]) {
            pos.push(x * M, y * M, 0.004);
            col.push(1, 0.8, 0.52, (y - low) / (H - low));
          }
          idx.push(n, n + 2, n + 1, n, n + 3, n + 2);
        };
        // 창문과 문 위에는 빛이 덮이지 않게 피해서 그려요
        let gx = 0;
        for (const c of [...cuts, { x0: L, x1: L, y0: 0, y1: 0 }]) {
          glowAt(gx, c.x0, low, H);
          glowAt(c.x0, c.x1, c.y1, H);
          if (c.y0 > low) glowAt(c.x0, c.x1, low, c.y0);
          gx = c.x1;
        }
        const gg = new THREE.BufferGeometry();
        gg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
        gg.setAttribute("color", new THREE.Float32BufferAttribute(col, 4));
        gg.setIndex(idx);
        const gm = new THREE.Mesh(gg, mat(`glow${md.glow}${dark.matches}`, () => new THREE.MeshBasicMaterial({
          vertexColors: true, transparent: true, opacity: md.glow * (dark.matches ? 0.8 : 0.55), depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
        })));
        g.add(gm);
      }
      for (const { o, x0, x1, y0, y1 } of holes) {
        const fr = 3.5;
        put(x0, x0 + fr, y0, y1, -WALL_T + 1, 0.8, trim);
        put(x1 - fr, x1, y0, y1, -WALL_T + 1, 0.8, trim);
        put(x0, x1, y1 - fr, y1, -WALL_T + 1, 0.8, trim);
        if (o.kind === "door") {
          put(x0 + fr, x1 - fr, 0.5, y1 - fr, -6, -2, md.panel ? plain(shade(md.panel, 0.04), 0.5) : finish("ivory", -0.03));
          const kx = o.swing === "slide" || o.hinge === "r" ? x0 + fr + 6 : x1 - fr - 6;
const line = plain(shade(md.panel || "#ece7dd", -0.05), 0.55), top = y1 - fr;
          // 문짝의 테두리 선과 손잡이
          for (const [a, b] of [[14, top * 0.42], [top * 0.42 + 12, top - 14]]) {
            const l = x0 + fr + 12, r = x1 - fr - 12;
            if (r - l < 15 || b - a < 15) continue;
            put(l, r, a, a + 1.2, -2, -1.4, line);
            put(l, r, b - 1.2, b, -2, -1.4, line);
            put(l, l + 1.2, a, b, -2, -1.4, line);
            put(r - 1.2, r, a, b, -2, -1.4, line);
          }
          const way = kx < (x0 + x1) / 2 ? 1 : -1;
          put(kx - 2.2, kx + 2.2, 92, 108, -2, -1.2, brass());
          put(kx - 0.9, kx + 0.9, 100, 101.8, -1.2, 3, brass());
          put(Math.min(kx, kx + way * 13), Math.max(kx, kx + way * 13), 100, 101.8, 2, 3.4, brass());
        } else {
          put(x0, x1, y0, y0 + fr, -WALL_T + 1, 1.6, trim);
          const n = Math.max(1, Math.round(o.w / 90));
          for (let k = 1; k < n; k++) {
            const x = x0 + ((x1 - x0) * k) / n;
            put(x - 1.6, x + 1.6, y0, y1, -8, -4, trim);
          }
          const glass = put(x0 + fr, x1 - fr, y0 + fr, y1 - fr, -6.4, -5.8, sky(dark.matches));
          if (glass) {
            // 하늘 그림이 창 하나에 한 번만 펼쳐지게
            const q = glass.geometry.attributes, a = y0 * M, b = (y1 - y0) * M;
            for (let k = 0; k < q.position.count; k++) q.uv.setXY(k, q.position.getX(k) * 0.42 + 0.03, (q.position.getY(k) - a) / b);
          }
          if (glass) glass.receiveShadow = false;
        }
      }
    }

    for (const c of cols) {
      const geo = worldUV(new THREE.BoxGeometry(c.w * M, c.h * M, c.d * M), 9, 1, 1);
      const o = new THREE.Mesh(geo, [wallMat, wallMat, topMat, wallMat, wallMat, wallMat]);
      o.position.set(X(c.x + c.w / 2), (c.h / 2) * M, Z(c.z + c.d / 2));
      o.castShadow = o.receiveShadow = true;
      roomG.add(o);
    }
    ceiling = new THREE.Mesh(new THREE.PlaneGeometry(W * M, D * M).rotateX(Math.PI / 2), mat(`ceil${dark.matches}`, () => std({ color: "#faf8f3", roughness: 0.95, emissive: "#fff6ea", emissiveIntensity: dark.matches ? 0.08 : 0.35 })));
    ceiling.position.y = H * M;
    ceiling.visible = view === "eye";
    roomG.add(ceiling);

    clips[0].constant = clips[1].constant = (W / 2) * M;
    clips[2].constant = clips[3].constant = (D / 2) * M;
    const R = Math.max(W, D) * M;
    sun.position.set(R * 0.5, Math.max(3.2, R * 1.15), R * 0.72);
    const s = sun.shadow.camera;
    s.left = s.bottom = -R * 0.95;
    s.right = s.top = R * 0.95;
    s.near = 0.1;
    s.far = R * 4 + 5;
    s.updateProjectionMatrix();
  }

  // --- 가구 ---
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });
  function syncItems() {
    const live = new Set(state.items.map((i) => i.id));
    for (const [id, n] of nodes) {
      if (live.has(id)) continue;
      dispose(n.group);
      itemsG.remove(n.group);
      nodes.delete(id);
    }
    for (const it of state.items) {
      const key = [it.type, it.w, it.d, it.h, it.fin].join();
      let n = nodes.get(it.id);
      if (!n || n.key !== key) {
        if (n) {
          dispose(n.group);
          itemsG.remove(n.group);
        }
        const group = new THREE.Group();
        group.add(buildFurniture(it));
        // 손가락으로 집기 쉽게, 얇은 가구는 누르는 자리를 넓혀요
        const pad = (v) => Math.max(v, 28) * M;
        const hit = new THREE.Mesh(new THREE.BoxGeometry(pad(it.w), Math.max(it.h, 2) * M, pad(it.d)), hitMat);
        hit.position.y = (Math.max(it.h, 2) / 2) * M;
        hit.userData.item = it.id;
        group.add(hit);
        const flatItem = it.type === "rug";
        const sh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
          mat("contact", () => new THREE.MeshBasicMaterial({ map: softShadow(), transparent: true, opacity: 0.26, depthWrite: false, clippingPlanes: clips })));
        const grow = flatItem ? 1.1 : 1.45;
        sh.scale.set(it.w * grow * M, 1, it.d * grow * M);
        sh.renderOrder = flatItem ? 1 : 2;
        group.add(sh);
        itemsG.add(group);
        n = { group, key, hit, sh };
        nodes.set(it.id, n);
      }
      n.group.position.set(X(it.x), it.e * M, Z(it.z));
      n.group.rotation.y = (-it.r * Math.PI) / 180;
      n.sh.position.y = it.type === "rug" ? 0.003 : 0.0145;
      n.sh.visible = it.e < 3;
    }
    const lamps = state.items.filter((i) => i.type === "lamp");
    bulbs.forEach((b, i) => {
      const l = lamps[i];
      b.intensity = l ? (dark.matches ? 1.5 : 0.55) : 0;
      if (l) b.position.set(X(l.x), (l.e + l.h * 0.86) * M, Z(l.z));
    });
  }

  // --- 바닥 표시: 문 열리는 자리, 앞에 필요한 공간, 고른 가구 ---
  function flatPoly(pts, color, opacity, y, edge = opacity * 4) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pts.flatMap(([x, z]) => [X(x), y, Z(z)]), 3));
    const idx = [];
    for (let i = 1; i < pts.length - 1; i++) idx.push(0, i, i + 1);
    geo.setIndex(idx);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
    m.renderOrder = 3;
    marksG.add(m);
    const line = new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints(pts.map(([x, z]) => new THREE.Vector3(X(x), y + 0.001, Z(z)))),
      new THREE.LineBasicMaterial({ color, transparent: true, opacity: Math.min(1, edge), toneMapped: false }));
    line.renderOrder = 4;
    marksG.add(line);
  }
  function syncMarks() {
    marksG.traverse((o) => {
      o.geometry?.dispose();
      o.material?.dispose();
    });
    marksG.clear();
    if (view === "eye") return;
    for (const o of state.open) {
      const s = doorSwing(state.room, o);
      if (s) flatPoly(s, bad.has(o.id) ? "#d9412b" : dark.matches ? "#f3e2c8" : "#4d3d2e", bad.has(o.id) ? 0.28 : 0.2, 0.016);
    }
    // 가구 둘레의 띠
    const ring = (it, color, opacity) => {
      const grow = (g) => polyOf({ ...it, w: it.w + g * 2, d: it.d + g * 2 });
      const pts = [...grow(0.5), ...grow(4)].flatMap(([x, z]) => [X(x), 0.019, Z(z)]);
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
      geo.setIndex([0, 1, 2, 3].flatMap((a) => [a, (a + 1) % 4, a + 4, (a + 1) % 4, ((a + 1) % 4) + 4, a + 4]));
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
      m.renderOrder = 4;
      marksG.add(m);
    };
    for (const it of state.items) {
      if (!bad.has(it.id)) continue;
      ring(it, "#d9412b", 0.85);
      flatPoly(polyOf(it), "#d9412b", 0.3, 0.018, 0);
    }
    // 고른 가구는 빨간색과 헷갈리지 않게 흰 띠로 보여 줘요
    const it = state.items.find((i) => i.id === selected);
    if (it) {
      if (!bad.has(it.id)) ring(it, "#ffffff", 0.95);
      if (it.open > 0) flatPoly(polyOf(it, [-it.w / 2, it.d / 2, it.w / 2, it.d / 2 + it.open]), "#ffffff", 0.24, 0.017);
    }
  }
  function polyOf(it, box = [-it.w / 2, -it.d / 2, it.w / 2, it.d / 2]) {
    const a = (it.r * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
    const [x0, z0, x1, z1] = box;
    return [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(([x, z]) => [it.x + x * c - z * s, it.z + x * s + z * c]);
  }

  // --- 카메라 ---
  let W = 1, H = 1, yaw = 0, pitch = 0;
  // 화면 위아래의 버튼에 방이 가리지 않게 비워 두는 높이(px)
  const PAD = { top: 62, bottom: 64, side: 14 };
  function fit() {
    if (!state) return;
    const { w, d, h } = state.room;
    const aspect = W / H;
    persp.aspect = eye.aspect = aspect;
    if (view === "3d") {
      persp.clearViewOffset();
      const dir = new THREE.Vector3(0.62, 0.86, 1).normalize();
      const target = new THREE.Vector3(0, h * M * 0.3, 0);
      persp.position.copy(target).addScaledVector(dir, 10);
      persp.lookAt(target);
      persp.updateMatrixWorld();
      const tan = Math.tan((persp.fov * Math.PI) / 360);
      const useW = (W - PAD.side * 2) / W, useH = (H - PAD.top - PAD.bottom) / H;
      const inv = persp.quaternion.clone().invert();
      const T = WALL_T;
      let dist = 0;
      for (const x of [-w / 2 - T, w / 2 + T]) for (const z of [-d / 2 - T, d / 2 + T]) for (const y of [0, h]) {
        if (y && x > 0 && z > 0) continue; // 앞쪽 벽은 감추니까 빼고 재요
        const v = new THREE.Vector3(x * M, y * M, z * M).sub(target).applyQuaternion(inv);
        dist = Math.max(dist, v.z + Math.abs(v.x) / (tan * aspect * useW), v.z + Math.abs(v.y) / (tan * useH));
      }
      persp.position.copy(target).addScaledVector(dir, dist);
      persp.setViewOffset(W, H, 0, (PAD.bottom - PAD.top) / 2, W, H);
      orbit.target.copy(target);
      orbit.minDistance = 0.8;
      orbit.maxDistance = dist * 2.5;
      persp.updateProjectionMatrix();
      orbit.update();
    } else if (view === "top") {
      const mx = 46, mz = 46;
      const uw = W - PAD.side * 2, uh = H - PAD.top - PAD.bottom;
      const per = Math.max(((w + mx * 2) * M) / uw, ((d + mz * 2) * M) / uh); // 1px이 몇 m인지
      ortho.left = (-W / 2) * per;
      ortho.right = (W / 2) * per;
      ortho.top = (H / 2) * per;
      ortho.bottom = (-H / 2) * per;
      ortho.zoom = 1;
      const cz = ((PAD.bottom - PAD.top) / 2) * per;
      planZ = cz;
      ortho.position.set(0, 50, cz);
      plan.target.set(0, 0, cz);
      ortho.updateProjectionMatrix();
      plan.update();
    }
    invalidate();
  }
  // 서 있을 수 있는 자리인지: 가구 안이 아니면 돼요 (러그와 높이 걸린 가구는 빼고)
  const solidAt = (x, z, gap) => state.items.some((it) => {
    if (it.type === "rug" || it.e > 120) return false;
    const a = (it.r * Math.PI) / 180, dx = x - it.x, dz = z - it.z;
    return Math.abs(dx * Math.cos(a) + dz * Math.sin(a)) < it.w / 2 + gap && Math.abs(dz * Math.cos(a) - dx * Math.sin(a)) < it.d / 2 + gap;
  }) || state.cols.some((c) => x > c.x - gap && x < c.x + c.w + gap && z > c.z - gap && z < c.z + c.d + gap);
  // 방이 가장 넓게 보이는 자리에서 시작해요. 문 쪽을 조금 더 좋아해요.
  function enterEye() {
    const { w, d } = state.room, door = state.open.find((o) => o.kind === "door");
    const m = Math.min(45, w / 4, d / 4);
    const spots = [[m, m], [w - m, m], [m, d - m], [w - m, d - m], [w / 2, d - m], [w / 2, m], [m, d / 2], [w - m, d / 2], [w / 2, d / 2]].map((p) => ({ p, s: 0 }));
    if (door) {
      const f = wallFrame(state.room, door.side), a = door.pos + door.w / 2;
      spots.push({ p: [f.o[0] + f.t[0] * a + f.n[0] * m, f.o[1] + f.t[1] * a + f.n[1] * m], s: 25 });
    }
    for (const q of spots) {
      const [x, z] = q.p;
      let room = 0;
      while (room < 100 && !solidAt(x, z, room + 5)) room += 5;
      q.s += Math.hypot(x - w / 2, z - d / 2) * 0.5 + room * 1.5 + (z > d / 2 ? 30 : 0) - (solidAt(x, z, 10) ? 1000 : 0);
    }
    const [x, z] = spots.sort((a, b) => b.s - a.s)[0].p;
    eye.position.set(X(x), Math.min(1.55, (state.room.h - 15) * M), Z(z));
    yaw = Math.atan2(eye.position.x, eye.position.z);
    if (Math.hypot(eye.position.x, eye.position.z) < 0.1) yaw = 0;
    pitch = -0.16;
  }
  function setView(v) {
    view = v;
    camera = v === "3d" ? persp : v === "top" ? ortho : eye;
    orbit.enabled = v === "3d";
    plan.enabled = v === "top";
    if (ceiling) ceiling.visible = v === "eye";
    roomG.traverse((o) => { if (o.userData.plan) o.visible = v === "top"; });
    if (v === "eye") {
      enterEye();
      eye.aspect = W / H;
    }
    syncMarks();
    fit();
  }

  let queued = false;
  function invalidate() {
    if (queued || !state) return;
    queued = true;
    requestAnimationFrame(draw);
  }
  const tmp = new THREE.Vector3();
  function draw() {
    queued = false;
    if (view === "eye") {
      eye.rotation.set(pitch, yaw, 0, "YXZ");
      eye.updateProjectionMatrix();
    }
    for (const g of walls) {
      g.visible = view !== "3d" || tmp.copy(camera.position).sub(g.position).dot(g.userData.n) > 0;
    }
    renderer.render(scene, camera);
    handlers.onDraw?.();
  }

  // 바닥 위의 점(cm)을 화면 위치(px)로
  function project(x, y, z) {
    tmp.set(X(x), y * M, Z(z)).project(camera);
    return [((tmp.x + 1) / 2) * W, ((1 - tmp.y) / 2) * H, tmp.z < 1];
  }

  // --- 누르기와 끌기 ---
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const aim = (e) => {
    const r = el.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    camera.updateMatrixWorld();
    ray.setFromCamera(ndc, camera);
  };
  const pick = () => {
    const hits = ray.intersectObjects([...nodes.values()].map((n) => n.hit), false);
    // 러그는 다른 가구 밑에 있으니 마지막에 골라요
    const rug = (h) => state.items.find((i) => i.id === h.object.userData.item)?.type === "rug";
    // 이미 고른 가구가 손가락 밑에 있으면 그대로 잡아요
    const own = hits.find((h) => h.object.userData.item === selected && !rug(h));
    return own || hits.find((h) => !rug(h)) || hits[0];
  };
  const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0));
  const onPlane = (y) => {
    plane.constant = -y;
    return ray.ray.intersectPlane(plane, new THREE.Vector3());
  };
  let grab = null, press = null;
  // 가구 위에서 두 손가락을 벌려도 확대되게, 그때는 여기서 직접 확대해요
  const pointers = new Map();
  let pinch = 0;
  const spread = () => {
    const [a, b] = [...pointers.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  };

  el.addEventListener("pointerdown", (e) => {
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (grab && pointers.size === 2) {
      if (grab.moving) handlers.onDrop(grab.id);
      grab.moving = false;
      grab.off = true;
      pinch = spread();
    }
    if (pointers.size > 1 || !state || e.button > 0) {
      press = null;
      return;
    }
    press = { x: e.clientX, y: e.clientY, moved: false, yaw, pitch };
    aim(e);
    if (view === "eye") {
      el.setPointerCapture(e.pointerId);
      return;
    }
    const h = pick();
    if (!h) return;
    const it = state.items.find((i) => i.id === h.object.userData.item);
    const y = h.point.y;
    const p = onPlane(y);
    if (!p) return;
    orbit.enabled = plan.enabled = false; // 가구를 잡으면 화면은 안 움직여요
    el.setPointerCapture(e.pointerId);
    grab = { id: it.id, y, pid: e.pointerId, dx: X(it.x) - p.x, dz: Z(it.z) - p.z, moving: false };
    press.item = it.id;
  }, true);

  el.addEventListener("pointermove", (e) => {
    if (pointers.has(e.pointerId)) pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch && pointers.size === 2) {
      const now = spread();
      if (now > 10) {
        api.zoom(now / pinch);
        pinch = now;
      }
      return;
    }
    if (!press) return;
    const dx = e.clientX - press.x, dy = e.clientY - press.y;
    if (Math.hypot(dx, dy) > 6) press.moved = true;
    if (view === "eye") {
      if (pointers.size > 1) return;
      const k = 0.0045;
      yaw = press.yaw + dx * k;
      pitch = Math.min(1.2, Math.max(-1.2, press.pitch + dy * k));
      invalidate();
      return;
    }
    if (!grab || grab.off || e.pointerId !== grab.pid || !press.moved) return;
    if (!grab.moving) {
      grab.moving = true;
      handlers.onSelect(grab.id);
    }
    aim(e);
    const p = onPlane(grab.y);
    if (!p) return;
    handlers.onDrag(grab.id, (p.x + grab.dx) / M + state.room.w / 2, (p.z + grab.dz) / M + state.room.d / 2);
  });

  const release = (e, cancelled) => {
    pointers.delete(e.pointerId);
    if (pointers.size < 2) pinch = 0;
    if (grab && e.pointerId === grab.pid) {
      if (grab.moving) handlers.onDrop(grab.id);
      grab = null;
      orbit.enabled = view === "3d";
      plan.enabled = view === "top";
    }
    if (press && !press.moved && !cancelled) {
      if (view === "eye") {
        aim(e);
        const h = ray.intersectObject(floor, false)[0];
        // 가구를 눌렀으면 그 가구 앞까지만 가요
        const f = ray.intersectObjects([...nodes.values()].filter((n) => n.sh.visible).map((n) => n.hit), false)[0];
        const to = f && (!h || f.distance < h.distance) ? f : h;
        if (to) walkTo(to.point.x, to.point.z);
      } else handlers.onSelect(press.item || null, true);
    }
    if (!pointers.size) press = null;
  };
  el.addEventListener("pointerup", (e) => release(e, false));
  el.addEventListener("pointercancel", (e) => release(e, true));

  function walkTo(x, z) {
    // 벽에 코를 대고 서지 않게 조금 떨어져 멈춰요
    const near = (len) => Math.max(0, len / 2 - Math.min(60, len / 4)) * M;
    const hw = near(state.room.w), hd = near(state.room.d);
    handlers.onWalk?.();
    const to = [Math.min(hw, Math.max(-hw, x)), Math.min(hd, Math.max(-hd, z))];
    const from = [eye.position.x, eye.position.z];
    // 가는 길에 가구가 있으면 그 앞에서 멈춰요
    const cm = (k) => [(from[0] + (to[0] - from[0]) * k) / M + state.room.w / 2, (from[1] + (to[1] - from[1]) * k) / M + state.room.d / 2];
    const n = Math.max(1, Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) / 0.04));
    if (!solidAt(...cm(0), 25)) {
      for (let k = 1; k <= n; k++) {
        if (!solidAt(...cm(k / n), 25)) continue;
        const e = (k - 1) / n;
        to[0] = from[0] + (to[0] - from[0]) * e;
        to[1] = from[1] + (to[1] - from[1]) * e;
        break;
      }
    }
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      eye.position.x = to[0];
      eye.position.z = to[1];
      return invalidate();
    }
    const t0 = performance.now();
    const step = (t) => {
      if (view !== "eye") return;
      const k = Math.min(1, Math.max(0, (t - t0) / 450)), s = k * k * (3 - 2 * k);
      eye.position.x = from[0] + (to[0] - from[0]) * s;
      eye.position.z = from[1] + (to[1] - from[1]) * s;
      invalidate();
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  // 다크 모드는 저녁 방: 해는 약하게, 스탠드와 간접 조명은 또렷하게
  const paintLight = () => {
    const n = dark.matches;
    scene.environmentIntensity = n ? 0.26 : 0.52;
    air.intensity = n ? 0.5 : 1.1;
    air.color.set(n ? "#ffe6c8" : "#ffffff");
    sun.intensity = n ? 0.85 : 1.75;
    sun.color.set(n ? "#ffd9ae" : "#fff4e6");
  };
  const paintBg = () => {
    paintLight();
    if (!state) return;
    scene.background = new THREE.Color(MOODS[state.mood].bg[dark.matches ? 1 : 0]);
    invalidate();
  };
  dark.addEventListener("change", () => {
    if (!state) return;
    buildRoom();
    syncItems();
    syncMarks();
    paintBg();
  });

  new ResizeObserver(() => {
    const r = box.getBoundingClientRect();
    if (!r.width || !r.height) return;
    W = r.width;
    H = r.height;
    renderer.setSize(W, H, false);
    fit();
  }).observe(box);
  el.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    handlers.onLost?.();
  });

  let fitKey = "";
  const api = {
    el,
    get view() { return view; },
    setView,
    fit,
    project,
    invalidate,
    zoom(k) {
      if (view === "top") {
        ortho.zoom = Math.min(8, Math.max(0.5, ortho.zoom * k));
        ortho.updateProjectionMatrix();
        plan.dispatchEvent({ type: "change" });
      } else if (view === "3d") {
        persp.position.sub(orbit.target).multiplyScalar(1 / k).add(orbit.target);
        orbit.update();
      }
      invalidate();
    },
    update(next, sel, badIds) {
      state = next;
      selected = sel;
      bad = badIds;
      buildRoom();
      syncItems();
      syncMarks();
      paintBg();
      const k = JSON.stringify(state.room);
      if (k !== fitKey) {
        fitKey = k;
        if (view === "eye") enterEye();
        fit();
      }
      invalidate();
    },
  };
  return api;
}

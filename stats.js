// ===== 방문자 수 · 좋아요 =====
// Firebase Realtime Database 주소를 아래에 넣으면, 모든 방문자의 숫자가 한곳에 모여요.
// 비워 두면 "연습 모드"예요. 숫자가 이 브라우저 안에서만 바뀌어요.
// 켜는 법은 README.md의 "방문자 수·좋아요 켜기"를 보세요.
const STATS_DB_URL = "https://my-playground-7abd3-default-rtdb.asia-southeast1.firebasedatabase.app";

const Stats = (() => {
  const base = STATS_DB_URL.replace(/\/+$/, "");
  const live = Boolean(base);
  const DEMO_KEY = "stats-demo";

  // 한국 날짜 기준 YYYY-MM-DD
  const today = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" });

  const readDemo = () => {
    try { return JSON.parse(localStorage.getItem(DEMO_KEY)) || {}; } catch { return {}; }
  };

  async function get(path) {
    if (!live) return readDemo()[path] ?? 0;
    const res = await fetch(`${base}/${path}.json`);
    if (!res.ok) throw new Error(`읽기 실패 (${res.status})`);
    return (await res.json()) ?? 0;
  }

  async function add(path, n) {
    if (!live) {
      const data = readDemo();
      data[path] = Math.max(0, (data[path] ?? 0) + n);
      localStorage.setItem(DEMO_KEY, JSON.stringify(data));
      return;
    }
    // 서버에서 +1 / -1 해 주는 Firebase 기능 (동시에 여러 명이 눌러도 숫자가 꼬이지 않아요)
    const res = await fetch(`${base}/${path}.json`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ".sv": { increment: n } }),
    });
    if (!res.ok) throw new Error(`쓰기 실패 (${res.status})`);
  }

  // 같은 브라우저는 하루에 한 번만 셉니다.
  async function visit() {
    const day = today();
    const flag = `visited-${day}`;
    const paths = { total: "visits/total", day: `visits/days/${day}` };
    // "1"이면 다 셌어요. 저장에 실패한 것은 이름(total, day)을 적어 두고 다음에 그것만 다시 세요.
    const saved = localStorage.getItem(flag);
    const left = saved === null ? ["total", "day"] : saved.split(",").filter((k) => paths[k]);
    if (left.length) {
      localStorage.setItem(flag, "1"); // 다른 탭이 같이 세지 않게 먼저 표시해요
      const done = await Promise.allSettled(left.map((k) => add(paths[k], 1)));
      const failed = left.filter((_, i) => done[i].status === "rejected");
      if (failed.length) {
        localStorage.setItem(flag, failed.join(","));
        console.warn("[stats] 방문을 저장하지 못했어요. 다음에 다시 세요.");
      }
    }
    const [total, todayCount] = await Promise.all([get("visits/total"), get(`visits/days/${day}`)]);
    return { total, today: todayCount };
  }

  // 저장 공간을 막아 둔 브라우저에서는 안 누른 것으로 봐요
  const isLiked = (id) => {
    try { return localStorage.getItem(`liked-${id}`) === "1"; } catch { return false; }
  };

  async function likes(id) {
    return get(`likes/${id}`);
  }

  async function allLikes(ids) {
    const counts = await Promise.all(ids.map((id) => get(`likes/${id}`)));
    return Object.fromEntries(ids.map((id, i) => [id, counts[i]]));
  }

  // 누르면 좋아요, 한 번 더 누르면 취소
  async function toggleLike(id) {
    const liked = isLiked(id);
    await add(`likes/${id}`, liked ? -1 : 1);
    if (liked) localStorage.removeItem(`liked-${id}`);
    else localStorage.setItem(`liked-${id}`, "1");
    // 여기까지 왔으면 저장된 거예요. 숫자를 못 읽어도 실패로 보지 않고 숫자만 비워 둬요.
    return { liked: !liked, count: await likes(id).catch(() => null) };
  }

  if (!live) console.info("[stats] 연습 모드예요. 숫자가 이 브라우저에서만 바뀌어요.");

  return { live, visit, likes, allLikes, isLiked, toggleLike };
})();

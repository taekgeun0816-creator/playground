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
    if (!localStorage.getItem(flag)) {
      localStorage.setItem(flag, "1");
      await Promise.all([add("visits/total", 1), add(`visits/days/${day}`, 1)]);
    }
    const [total, todayCount] = await Promise.all([get("visits/total"), get(`visits/days/${day}`)]);
    return { total, today: todayCount };
  }

  const isLiked = (id) => localStorage.getItem(`liked-${id}`) === "1";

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
    return { liked: !liked, count: await likes(id) };
  }

  if (!live) console.info("[stats] 연습 모드예요. 숫자가 이 브라우저에서만 바뀌어요.");

  return { live, visit, likes, allLikes, isLiked, toggleLike };
})();

"use strict";
/* =====================================================================
   VƯỜN TÀI LỘC v3 — CORE: dữ liệu, thời gian, mô phỏng, giải đấu
   ===================================================================== */
const $ = id => document.getElementById(id);
const LS = {
  get(k, d) { try { const v = localStorage.getItem("v3_" + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem("v3_" + k, JSON.stringify(v)); } catch {} }
};
const hashStr = s => { let h = 1779033703 ^ s.length; for (let i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; } return h >>> 0; };
const rng = seed => { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const fmt = n => Math.round(n).toLocaleString("vi-VN");
const pad = n => String(n).padStart(2, "0");
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const HOUR = 3600e3, DAY = 864e5, TZ = 7 * HOUR;

/* ---------- Giờ Việt Nam GMT+7 ---------- */
const VN = (t = Date.now()) => { const d = new Date(t + TZ); return { h: d.getUTCHours(), mi: d.getUTCMinutes(), dow: d.getUTCDay(), mon: d.getUTCMonth() + 1,
  key: `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}` }; };
const TODAY = VN().key;
const vnDayStart = t => Math.floor((t + TZ) / DAY) * DAY - TZ;
const WEEK_START = vnDayStart(Date.now()) - ((VN().dow + 6) % 7) * DAY;
const WEEK = VN(WEEK_START).key;
const daySeed = hashStr("vtl-" + TODAY);
let DEMO = LS.get("demo", { h: null, w: null });
const hourOf = t => { if (DEMO.h != null && Math.abs(t - Date.now()) < 2 * HOUR) return DEMO.h + .5; const v = VN(t); return v.h + v.mi / 60; };
const isNight = h => h < 6 || h >= 18.5;

/* ---------- Thời tiết (đổi mỗi 3 giờ, theo mùa) ---------- */
const WX = {
  sunny: { n: "Nắng đẹp", nn: "Trời quang", ic: "sun", g: 1.2, dr: 1, t: 0 },
  hot: { n: "Nắng nóng", nn: "Oi bức", ic: "hot", g: 1.3, dr: 1.8, t: 4 },
  cloudy: { n: "Nhiều mây", nn: "Nhiều mây", ic: "cloud", g: 1.0, dr: .8, t: -1 },
  rain: { n: "Mưa rào", nn: "Mưa đêm", ic: "rain", g: 1.1, dr: 0, t: -3 },
  wind: { n: "Gió mát", nn: "Gió nhẹ", ic: "wind", g: 1.05, dr: 1.2, t: -1 }
};
function weatherAt(t) {
  if (DEMO.w && Math.abs(t - Date.now()) < 2 * HOUR) return DEMO.w;
  const blk = Math.floor((t + TZ) / (3 * HOUR)), r = rng(hashStr("wx" + blk))(), m = VN(t).mon, dry = m >= 12 || m <= 4;
  const T = dry ? [["sunny", .42], ["hot", .16], ["cloudy", .26], ["wind", .11], ["rain", .05]] : [["sunny", .3], ["hot", .1], ["cloudy", .25], ["wind", .08], ["rain", .27]];
  let a = 0; for (const [k, p] of T) { a += p; if (r < a) return k; } return "sunny";
}
const tempAt = t => { const h = hourOf(t); return Math.round(27 + 5 * Math.sin((h - 9) / 24 * 2 * Math.PI) + WX[weatherAt(t)].t); };
function weatherEffect(wk, night) { return night ? "Ban đêm cây lớn chậm" : wk === "rain" ? "Mưa tự tưới cây" : wk === "hot" ? "Đất khô nhanh gấp đôi" : wk === "sunny" ? "Cây lớn nhanh +20%" : wk === "wind" ? "Gió mát, đất hơi khô" : "Thời tiết ôn hoà"; }

/* ---------- Cầu nối app Meey (WebView / Telegram) ---------- */
const Bridge = {
  post(type, data) {
    const msg = JSON.stringify({ source: "vuontailoc", type, data });
    try { window.ReactNativeWebView && window.ReactNativeWebView.postMessage(msg); } catch {}
    try { window.webkit && window.webkit.messageHandlers.meey && window.webkit.messageHandlers.meey.postMessage(msg); } catch {}
    try { window.MeeyApp && window.MeeyApp.postMessage && window.MeeyApp.postMessage(msg); } catch {}
    try { window.parent !== window && window.parent.postMessage(msg, "*"); } catch {}
  },
  autoUser() {
    const q = new URLSearchParams(location.search);
    if (q.get("token")) return { id: "meey_" + hashStr(q.get("token")), name: q.get("name") || "Khách Meey" };
    try { const u = window.Telegram.WebApp.initDataUnsafe.user; if (u) { window.Telegram.WebApp.ready(); window.Telegram.WebApp.expand(); return { id: "tg_" + u.id, name: u.first_name }; } } catch {}
    return null;
  }
};

/* ---------- Cây ---------- */
const SPECIES = {
  kimtien: { n: "Kim Tiền", leaf: ["#8FE36A", "#45B649", "#2C8C3C"], trunk: "#A0703F", fruit: "coin", speed: 1, val: 1, price: 300, shape: "round", d: "Lớn nhanh, ra xu đều đặn" },
  mai: { n: "Mai Vàng", leaf: ["#A9E57A", "#5CBB4C", "#3C9441"], trunk: "#8E5F3A", flower: "#FFD23F", fruit: "lixi", speed: .9, val: 1.3, price: 800, shape: "round", d: "Nở hoa vàng rực, ra lì xì" },
  dao: { n: "Đào Hồng", leaf: ["#B3E886", "#66C25A", "#469648"], trunk: "#7E5236", flower: "#FF8FB8", fruit: "lixi", speed: .9, val: 1.3, price: 800, shape: "round", d: "Sắc xuân, lì xì may mắn" },
  tung: { n: "Tùng La Hán", leaf: ["#6FD8BA", "#26A889", "#167E66"], trunk: "#7A4F33", fruit: "gem", speed: .7, val: 1.8, price: 1500, shape: "tiers", d: "Chậm mà chắc, ra ngọc quý" },
  vang: { n: "Cây Vàng Meey", leaf: ["#FFE98A", "#F7C531", "#D69A10"], trunk: "#8A5A30", fruit: "gold", speed: 1.15, val: 2.2, invest: true, shape: "round", glow: true, d: "Dành riêng cho nhà đầu tư Meey" }
};
const LEVELS = [{ xp: 0, n: "Hạt giống" }, { xp: 60, n: "Nảy mầm" }, { xp: 180, n: "Cây non" }, { xp: 360, n: "Cây nhỏ" }, { xp: 600, n: "Trưởng thành" }, { xp: 900, n: "Sai lộc" }, { xp: 1300, n: "Đại thụ Tài Lộc" }];
const levelOf = xp => { let l = 0; LEVELS.forEach((L, i) => { if (xp >= L.xp) l = i; }); return l; };
const MAXF = lv => lv < 2 ? 0 : Math.min(8, lv + 1);
// 6 ô đất: hàng sau (0-2), hàng trước (3-5) — toạ độ thế giới 3D
const PLOTS = [
  { x: -2.7, z: -1.5, price: 600 }, { x: 0, z: -1.5, price: 1200 }, { x: 2.7, z: -1.5, price: 2000 },
  { x: -2.7, z: 1.5, price: 0 }, { x: 0, z: 1.5, price: 0 }, { x: 2.7, z: 1.5, price: 300 }
];
const health = t => t.water >= 35 ? "ok" : t.water >= 12 ? "dry" : "wilt";
const HEALTH_TX = { ok: ["Khỏe mạnh", "ok"], dry: ["Thiếu nước", "dry"], wilt: ["Đang héo", "wilt"] };
function newTree(id, sp, plot, xp, water) { return { id, sp, plot, xp: xp || 0, water: water == null ? 85 : water, nutri: 60, fruits: [], fp: 0, boost: 0, planted: Date.now() }; }

/* ---------- Trạng thái người chơi ---------- */
const DEF = () => ({ coins: 200, inv: { water: 8, fert: 2, boost: 1 }, trees: [newTree(1, "kimtien", 4, 0)], plots: [3, 4], nextId: 2, owned: ["kimtien"],
  streak: 0, lastCheck: "", weekKey: WEEK, weekPts: 0, lastSim: Date.now(), investor: false, tier: 1, lg: { zone: null, rank: null },
  day: { key: TODAY, slots: [], watered: 0, harvested: 0, plays: 0, best: 0, earnWater: 0, visits: [], helped: [], quiz: [], read: [], tasks: [], liked: [] } });
let user = LS.get("user", null) || Bridge.autoUser();
let S = Object.assign(DEF(), LS.get("state", {}));
if (!S.day || S.day.key !== TODAY) S.day = DEF().day;
if (S.tier == null) S.tier = 1;
if (!S.lg) S.lg = { zone: null, rank: null };
let weekResult = null;
if (S.weekKey !== WEEK) { weekResult = S.lg.zone; S.weekKey = WEEK; S.weekPts = 0; S.lg = { zone: null, rank: null }; }
const save = () => LS.set("state", S);

/* ---------- Tăng trưởng ---------- */
function factors(t, at) {
  at = at || Date.now();
  const sp = SPECIES[t.sp], h = hourOf(at), wk = weatherAt(at), W = WX[wk], L = [];
  let m = sp.speed; if (sp.speed !== 1) L.push([`Giống ${sp.speed > 1 ? "+" : ""}${Math.round((sp.speed - 1) * 100)}%`, sp.speed > 1, "seed"]);
  if (isNight(h)) { m *= .6; L.push(["Ban đêm −40%", false, "moon"]); }
  else { m *= W.g; L.push([`${W.n} ${W.g >= 1 ? "+" : ""}${Math.round((W.g - 1) * 100)}%`, W.g >= 1, W.ic]); }
  const hs = health(t);
  if (hs === "ok") L.push(["Đủ nước", true, "drop"]); else if (hs === "dry") { m *= .4; L.push(["Thiếu nước −60%", false, "drop"]); } else { m *= 0; L.push(["Héo: ngừng lớn", false, "warn"]); }
  if (t.nutri >= 50) { m *= 1.3; L.push(["Dinh dưỡng +30%", true, "fert"]); } else if (t.nutri <= 0) { m *= .8; L.push(["Thiếu dinh dưỡng −20%", false, "fert"]); }
  if (t.boost > at) { m *= 2; const mins = Math.ceil((t.boost - at) / 60000); L.push([`Kích thích x2 · ${mins >= 60 ? Math.floor(mins / 60) + "g" : ""}${mins % 60}p`, true, "boost"]); }
  return { m, L };
}
function addFruit(t) { const max = MAXF(levelOf(t.xp)); if (t.fruits.length >= max) return; const free = [...Array(8).keys()].filter(i => !t.fruits.includes(i)); t.fruits.push(free[Math.floor(Math.random() * free.length)]); }
let pendingLevelUps = [];
function simulate(t, from, to) {
  let at = from;
  while (at < to) {
    const step = Math.min(HOUR, to - at), dt = step / HOUR, wk = weatherAt(at), W = WX[wk], night = isNight(hourOf(at));
    if (wk === "rain") t.water = Math.min(100, t.water + 9 * dt); else t.water = Math.max(0, t.water - 3.4 * W.dr * (night ? .55 : 1) * dt);
    t.nutri = Math.max(0, t.nutri - 1.5 * dt);
    const lv0 = levelOf(t.xp);
    t.xp += 4 * factors(t, at).m * dt;
    if (levelOf(t.xp) > lv0) pendingLevelUps.push(t.id);
    if (lv0 >= 2 && health(t) === "ok") { t.fp += dt * (t.boost > at ? 2 : 1); while (t.fp >= .5) { t.fp -= .5; addFruit(t); } }
    at += step;
  }
}
function tick() { const now = Date.now(), from = Math.max(S.lastSim, now - 72 * HOUR); S.trees.forEach(t => simulate(t, from, now)); S.lastSim = now; save(); }

/* ---------- Bạn bè (giả lập) ---------- */
const COLORS = ["#2F86F6", "#3FAE49", "#F5A623", "#7B61FF", "#F0506E", "#123A73", "#14B8C4", "#FF8A3D"];
const NAMES = ["Minh Anh", "Tuấn Kiệt", "Thảo Vy", "Quốc Bảo", "Ngọc Hân", "Gia Huy", "Bảo Trâm", "Đức Thắng", "Khánh Linh", "Phương Nam", "Hải Yến", "Hoàng Long",
  "Mai Chi", "Thanh Tùng", "Lan Anh", "Việt Hoàng", "Thu Trang", "Minh Khôi", "Ngọc Ánh", "Trung Kiên", "Hồng Nhung", "Đăng Khoa", "Thùy Linh", "Anh Tuấn", "Bích Ngọc", "Quang Huy", "Yến Nhi", "Tiến Đạt", "Phương Thảo"];
const FRIENDS = NAMES.slice(0, 7).map((n, i) => ({ id: i, name: n, color: COLORS[i % COLORS.length] }));
const gardenCache = {};
function friendGarden(f) {
  if (gardenCache[f.name]) return gardenCache[f.name];
  const r = rng(hashStr("g" + f.name)), rd = rng(hashStr("gd" + f.name + TODAY)), n = 1 + Math.floor(r() * 6), sps = ["kimtien", "mai", "dao", "tung", "vang"], plots = [4, 3, 5, 1, 0, 2];
  const trees = []; for (let i = 0; i < n; i++) { const sp = sps[Math.floor(r() * (r() > .8 ? 5 : 4))]; const t = newTree(100 + i, sp, plots[i], 150 + r() * 1300, rd() < .22 ? 5 + rd() * 20 : 40 + rd() * 60); t.nutri = 30 + r() * 70; const lv = levelOf(t.xp); for (let k = 0; k < Math.floor(rd() * MAXF(lv)); k++) addFruit(t); trees.push(t); }
  return (gardenCache[f.name] = { name: f.name, trees, likes: 3 + Math.floor(r() * 90) });
}
function gardenStats(trees) { const n = trees.length, ok = trees.filter(t => health(t) === "ok").length, hp = n ? Math.round(trees.reduce((a, t) => a + Math.min(100, t.water + 30), 0) / n) : 0, lv = trees.reduce((a, t) => a + levelOf(t.xp) + 1, 0); return { n, ok, hp, lv, score: lv * 10 + ok * 15 + hp }; }
// Khung avatar — điều kiện KHÔNG hiển thị cho người chơi
const FRAME_NAMES = { "r-green": "Chồi Xanh", "r-gold": "Hoàng Kim", "r-dia": "Kim Cương" };
function frameOf(trees) { const st = gardenStats(trees), w = trees.filter(t => health(t) !== "ok").length; return w >= Math.ceil(st.n / 2) && w > 0 ? "r-wilt" : st.n >= 6 && st.hp >= 85 && st.lv >= 30 ? "r-dia" : st.ok >= 4 && st.lv >= 20 ? "r-gold" : st.ok >= 3 ? "r-green" : ""; }

/* ---------- Giải đấu ---------- */
const TIERS = [{ n: "Đồng", c: "#C98A5A" }, { n: "Bạc", c: "#9AA8C2" }, { n: "Vàng", c: "#F5B700" }, { n: "Bạch Kim", c: "#14B8C4" }, { n: "Kim Cương", c: "#2F86F6" }];
function leagueData(kind) {
  const r = rng(hashStr("lg" + WEEK + kind)), p = Math.min(1, (Date.now() - WEEK_START) / (7 * DAY));
  const src = kind === "friends" ? FRIENDS : NAMES.map((n, i) => ({ id: 100 + i, name: n, color: COLORS[i % COLORS.length] }));
  const list = src.map(f => ({ f, name: f.name, color: f.color, g: friendGarden(f), pts: Math.round((150 + r() * 1100) * (.15 + p * .85)) }));
  const me = { name: (user ? user.name : "Bạn") + " (bạn)", color: "#2F86F6", g: { trees: S.trees }, pts: S.weekPts, me: true };
  list.push(me);
  if (kind === "garden") list.forEach(e => e.pts = gardenStats(e.g.trees).score);
  list.sort((a, b) => b.pts - a.pts);
  return { list, me, my: list.indexOf(me) + 1 };
}
const zoneOf = (rank, total) => rank <= 5 ? "up" : rank > total - 5 ? "down" : "safe";
function zoneInfo() {
  const { list, me, my } = leagueData("group"), others = list.filter(e => !e.me), z = zoneOf(my, list.length);
  return { z, my, n: list.length, toUp: Math.max(0, others[4].pts - me.pts + 1), toSafe: Math.max(0, others[others.length - 5].pts - me.pts + 1) };
}
const nextTier = () => TIERS[Math.min(4, S.tier + 1)].n, prevTier = () => TIERS[Math.max(0, S.tier - 1)].n;

/* ---------- Nhiệm vụ ---------- */
const STREAK_G = [["water", 3], ["coins", 50], ["water", 5], ["fert", 1], ["coins", 100], ["boost", 1], null];
const todaysQuiz = () => { const r = rng(daySeed + 3); return QUIZ.map((q, i) => [r(), i]).sort((a, b) => a[0] - b[0]).slice(0, 5).map(x => x[1]); };
const todaysMarket = () => { const r = rng(daySeed + 9); return MARKET.map((m, i) => [r(), i]).sort((a, b) => a[0] - b[0]).slice(0, 3).map(x => x[1]); };
const giveR = ([k, n]) => { if (k === "coins") S.coins += n; else S.inv[k] += n; };
const R_ICON = { water: "drop", fert: "fert", boost: "boost", coins: "coin" };

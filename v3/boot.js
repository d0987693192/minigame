"use strict";
/* =====================================================================
   KHỞI ĐỘNG
   ===================================================================== */
setStaticIcons();
function start() {
  LS.set("user", user);
  const q = new URLSearchParams(location.search);
  if (q.get("sample") === "1" && !LS.get("sampled", false)) { sampleGarden(); LS.set("sampled", true); }
  if (q.get("h") != null) DEMO.h = +q.get("h");
  if (q.get("w")) DEMO.w = q.get("w");
  if (q.get("wilt") === "1") S.trees.forEach((t, i) => t.water = i % 2 ? 22 : 6);
  sceneInit($("three"));
  W3.afterFrame = updateBubbles;
  tick(); refresh();
  setTimeout(() => { const l = $("loading"); l.style.opacity = 0; setTimeout(() => l.remove(), 500); }, 350);
  const wilted = S.trees.filter(t => health(t) === "wilt");
  if (q.get("nomodal") === "1") { }
  else if (!LS.get("welcomed", false)) { LS.set("welcomed", true); modal("sprout", `Chào mừng ${user.name}!`, "Meey Finance tặng bạn hạt giống <b>Kim Tiền</b> và quà khởi đầu. Chăm cây mỗi ngày để cây lớn và ra lộc — Heo Meey sẽ giúp bạn!", [["water", 8], ["fert", 2], ["boost", 1], ["coins", 200]], "Bắt đầu trồng", null, null, "green"); }
  else if (wilted.length) { modal("warn", "Vườn đang cần bạn!", `${wilted.length} cây đã héo vì thiếu nước. Cây héo ngừng lớn và không ra lộc — tưới ngay để hồi phục nhé.`, [], "Tưới cả vườn", waterAll, null, "red"); Bridge.post("wilt_alert", { count: wilted.length }); }
  else flushLevelUps();
  if (weekResult) showWeekResult(weekResult);
  if (q.get("week")) showWeekResult(q.get("week"));
  if (q.get("lg")) { S.lg.zone = "safe"; demoLeague(q.get("lg")); }
  booted = true; checkLeague();
  if (q.get("tree")) setTimeout(() => selectTree(+q.get("tree")), 100);
  if (q.get("visit") != null) visitF(FRIENDS[+q.get("visit")]);
  if (q.get("open") === "league") openLeague(); if (q.get("open") === "missions") openMissions(q.get("ms") || "daily"); if (q.get("open") === "shop") openShop(q.get("tab") || "items"); if (q.get("open") === "arcade") openArcade();
  if (q.get("play") === "1") startGame();
}
setInterval(() => { if (W3.paused || !W3.r) return; tick(); setEnv(); syncScene(); renderHUD(); renderDock(); renderTreeCard(); flushLevelUps(); }, 20000);
$("btnLogin").onclick = () => {
  const p = $("inPhone").value.replace(/\D/g, ""), n = $("inName").value.trim();
  if (p.length < 9) return toast("Vui lòng nhập số điện thoại hợp lệ"); if (!n) return toast("Vui lòng nhập tên hiển thị");
  user = { id: "meey_" + hashStr(p), name: n }; $("login").classList.remove("on"); start();
};
if (user) start(); else { $("login").classList.add("on"); $("loading").remove(); }

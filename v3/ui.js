"use strict";
/* =====================================================================
   UI — HUD, dock, bong bóng, sheet, thông báo, hành động chăm cây
   ===================================================================== */
let selTree = null, visiting = null, visitSel = null, booted = false;
const BG_IC = { water: "#E2EEFF", fert: "#E3F6E5", boost: "#ECE7FF", coins: "#FFF3D1" };

/* ---------- tiện ích hiển thị ---------- */
function toast(m) { const t = $("toast"); t.innerHTML = m; t.style.display = "block"; clearTimeout(t._h); t._h = setTimeout(() => t.style.display = "none", 2600); }
function vib(p) { try { navigator.vibrate && navigator.vibrate(p); } catch {} }
function floatAt(x, y, html) { const e = document.createElement("div"); e.className = "float"; e.innerHTML = html; e.style.left = x + "px"; e.style.top = (y - 20) + "px"; document.body.appendChild(e); setTimeout(() => e.remove(), 1200); }
function flyTo(x, y, icon, targetId) {
  const tg = $(targetId).getBoundingClientRect(), c = document.createElement("div"); c.className = "fly"; c.innerHTML = ic(icon, 30);
  c.style.left = (x - 15) + "px"; c.style.top = (y - 15) + "px"; document.body.appendChild(c);
  requestAnimationFrame(() => requestAnimationFrame(() => { c.style.transform = `translate(${tg.left + 18 - x}px,${tg.top + 18 - y}px) scale(.7)`; c.style.opacity = ".5"; }));
  setTimeout(() => { c.remove(); const ch = $(targetId); ch.animate([{ transform: "scale(1)" }, { transform: "scale(1.18)" }, { transform: "scale(1)" }], { duration: 260 }); }, 780);
}
function confetti() {
  const c = $("confetti"), x = c.getContext("2d"); c.width = innerWidth; c.height = innerHeight;
  const cols = ["#2F86F6", "#3D95FF", "#FFC72C", "#FF8A3D", "#3FAE49", "#FF8FB8", "#7B61FF"];
  const P = Array.from({ length: 150 }, () => ({ x: innerWidth / 2 + (Math.random() - .5) * 80, y: innerHeight * .38, vx: (Math.random() - .5) * 950, vy: -320 - Math.random() * 620, r: Math.random() * 6.28, vr: (Math.random() - .5) * 12, w: 7 + Math.random() * 6, h: 4 + Math.random() * 5, c: cols[Math.floor(Math.random() * cols.length)] }));
  const t0 = performance.now(); let lt = t0; cancelAnimationFrame(c._r);
  const f = t => { const dt = Math.min(.04, (t - lt) / 1000); lt = t; x.clearRect(0, 0, c.width, c.height);
    P.forEach(p => { p.vy += 900 * dt; p.vx *= .99; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.beginPath(); x.roundRect ? x.roundRect(-p.w / 2, -p.h / 2, p.w, p.h, 2) : x.rect(-p.w / 2, -p.h / 2, p.w, p.h); x.fill(); x.restore(); });
    if (t - t0 < 2700) c._r = requestAnimationFrame(f); else x.clearRect(0, 0, c.width, c.height); };
  c._r = requestAnimationFrame(f);
}
function banner(kind, title, text) {
  const b = $("ban"); b.className = "ban " + kind; $("banI").innerHTML = ic(kind === "up" ? "up" : kind === "down" ? "down" : "target", 42); $("banT").textContent = title; $("banX").textContent = text;
  requestAnimationFrame(() => b.classList.add("on")); clearTimeout(b._h); b._h = setTimeout(() => b.classList.remove("on"), 4300); vib(kind === "down" ? [60, 40, 60] : 30);
}
$("ban").onclick = () => { $("ban").classList.remove("on"); openLeague(); };
let modalCb = null; const modalQ = [];
function modal(...a) { if ($("mbg").classList.contains("on")) { modalQ.push(a); return; } showModal(...a); }
function showModal(icon, title, text, gifts, btn, cb, stars, btnCls) {
  $("mIll").innerHTML = ic(icon, 64); $("mT").textContent = title; $("mP").innerHTML = text;
  $("mG").innerHTML = (gifts || []).map(g => rTx(g)).join(""); $("mG").style.display = gifts && gifts.length ? "flex" : "none";
  $("mBtn").textContent = btn || "Tuyệt vời"; $("mBtn").className = "btn " + (btnCls || ""); modalCb = cb || null;
  $("mStars").style.display = stars == null ? "none" : "flex"; if (stars != null) $("mStars").innerHTML = [0, 1, 2].map(i => ic("star", 40, i < stars ? "" : "off")).join("");
  $("mbg").classList.add("on"); vib([30, 40, 30]);
}
function closeModal(run) { $("mbg").classList.remove("on"); const c = modalCb; modalCb = null; if (run && c) c(); if (modalQ.length) setTimeout(() => showModal(...modalQ.shift()), 260); }
$("mBtn").onclick = () => closeModal(true);
$("mbg").addEventListener("click", e => { if (e.target === $("mbg")) closeModal(false); });
function openSheet(icon, title, html) { $("shIc").innerHTML = ic(icon, 40); $("shT").textContent = title; $("shB").innerHTML = html; $("sbg").classList.add("on"); $("shB").scrollTop = 0; }
function closeSheet() { $("sbg").classList.remove("on"); }
$("shX").innerHTML = ic("close", 22); $("shX").onclick = closeSheet;
$("sbg").addEventListener("click", e => { if (e.target === $("sbg")) closeSheet(); });
const sheetOpen = () => $("sbg").classList.contains("on");
function avatarHTML(name, color, trees, size) {
  const ring = frameOf(trees), crown = ring === "r-dia" ? `<svg class="crown" viewBox="0 0 48 48"><path d="M6 36l4-22 9 10 5-14 5 14 9-10 4 22z" fill="#FFC72C" stroke="#D98C00" stroke-width="2.5" stroke-linejoin="round"/></svg>` : "";
  return `<span class="ava ${size || ""} ${ring}">${crown}<span class="in" style="background:${color}">${name.trim()[0]}</span></span>`;
}
function bar(label, val, color, txt) { return `<div class="bar"><div class="lb"><span>${label}</span><b>${txt || Math.round(val) + "%"}</b></div><div class="tr"><i style="width:${clamp(val, 0, 100)}%;background:${color}"></i></div></div>`; }
function treeIllus(sp, size) { const s = SPECIES[sp], c = s.leaf; return `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 48 48"><ellipse cx="24" cy="44" rx="13" ry="3" fill="rgba(0,0,0,.12)"/><rect x="21.5" y="27" width="5" height="16" rx="2" fill="${s.trunk}"/>${s.shape === "tiers" ? `<ellipse cx="24" cy="30" rx="16" ry="6" fill="${c[2]}"/><ellipse cx="24" cy="23" rx="13" ry="5.5" fill="${c[1]}"/><ellipse cx="24" cy="16.5" rx="10" ry="4.8" fill="${c[1]}"/><ellipse cx="24" cy="10.5" rx="6.5" ry="4" fill="${c[0]}"/>` : `<circle cx="24" cy="20" r="13" fill="${c[1]}"/><circle cx="14.5" cy="25" r="7.5" fill="${c[2]}"/><circle cx="33.5" cy="25" r="7.5" fill="${c[2]}"/><circle cx="24" cy="27" r="7.5" fill="${c[1]}"/><circle cx="19" cy="14" r="4.5" fill="${c[0]}"/>`}${s.flower ? `<circle cx="17" cy="19" r="2.4" fill="${s.flower}"/><circle cx="30" cy="15" r="2.4" fill="${s.flower}"/><circle cx="27" cy="25" r="2.4" fill="${s.flower}"/>` : ""}${s.fruit === "coin" ? `<circle cx="31" cy="24" r="3.4" fill="#FFC72C" stroke="#D98C00"/>` : s.fruit === "lixi" ? `<rect x="14" y="24" width="5" height="6.5" rx="1" fill="#F0384F"/>` : s.fruit === "gem" ? `<path d="M30 18l3 3-3 5-3-5z" fill="#3D95FF"/>` : `<path d="M28 26l1.5-4h6l1.5 4z" fill="#FFC72C" stroke="#D98C00" stroke-width=".8"/>`}</svg>`; }

/* ---------- HUD ---------- */
function setStaticIcons() {
  $("icFire").innerHTML = ic("fire", 30); $("icCoin").innerHTML = ic("coin", 30); $("btnDemo").innerHTML = ic("gear", 26); $("zReset").innerHTML = ic("expand", 24); $("alIc").innerHTML = ic("warn", 24);
  [["bShop", "shop"], ["bGame", "game"], ["bTask", "scroll"], ["bLeague", "trophy"], ["bFriends", "friends"]].forEach(([id, n]) => $(id).querySelector(".c").innerHTML = ic(n, 36));
  $("lgIc").innerHTML = ic("meey", 88); $("ldIc").innerHTML = ic("sprout", 88);
}
function renderHUD() {
  if (!user) return;
  $("pAva").innerHTML = avatarHTML(user.name, "#2F86F6", S.trees, "");
  $("pName").textContent = user.name; $("pTier").innerHTML = `${ic("medal", 14)} Hạng ${TIERS[S.tier].n}`;
  $("cCoins").textContent = fmt(S.coins); $("cStreak").textContent = S.streak;
  const now = Date.now(), h = hourOf(now), wk = weatherAt(now), night = isNight(h), W = WX[wk], v = VN();
  const hh = DEMO.h != null ? pad(DEMO.h) + ":30" : pad(v.h) + ":" + pad(v.mi);
  $("wx").innerHTML = `${ic(night && (wk === "sunny" || wk === "hot") ? "moon" : W.ic, 32)}<span><b>${tempAt(now)}° · ${night ? W.nn : W.n}</b><small>${hh} GMT+7 · ${weatherEffect(wk, night)}</small></span>`;
  const bad = visiting ? [] : S.trees.filter(t => health(t) !== "ok"), wl = bad.filter(t => health(t) === "wilt").length;
  $("alert").classList.toggle("on", bad.length > 0 && !selTree);
  $("alTx").textContent = wl ? `${wl} cây đang héo!` : `${bad.length} cây thiếu nước`;
  $("dTask").classList.toggle("on", missionBadge() > 0); $("dTask").textContent = missionBadge() || "";
  $("dFriends").classList.toggle("on", FRIENDS.some(f => !S.day.helped.includes(f.id) && friendGarden(f).trees.some(t => health(t) !== "ok")));
  $("zReset").classList.toggle("on", !!selTree || W3.camT.zoom > 1.08);
  document.body.classList.toggle("visiting", !!visiting);
  if (booted) checkLeague();
}
$("alBtn").onclick = () => waterAll();
function missionBadge() { let n = S.lastCheck === TODAY ? 0 : 1; dailyTasks().forEach(t => { if (t.v >= t.n && !S.day.tasks.includes(t.id)) n++; }); return n; }

/* ---------- Dock & thẻ cây ---------- */
const curTree = () => S.trees.find(x => x.id === selTree);
function renderDock() {
  const d = $("dock");
  if (visiting) {
    const f = visiting.f, wil = visiting.trees.filter(t => health(t) !== "ok"), helped = S.day.helped.includes(f.id), picked = S.day.tasks.includes("pick" + f.id), liked = S.day.liked.includes(f.id);
    d.style.gridTemplateColumns = "repeat(3,1fr)";
    d.innerHTML = `<button class="tool t-w ${helped || !wil.length ? "off" : "need"}" id="vHelp"><span class="c">${ic("drop", 38)}</span>${helped ? "Đã tưới hộ" : wil.length ? `Tưới hộ (${wil.length})` : "Đủ nước"}</button>
      <button class="tool t-h ${picked ? "off" : ""}" id="vPick"><span class="c">${ic("basket", 38)}</span>${picked ? "Đã nhặt" : "Nhặt lộc rơi"}</button>
      <button class="tool ${liked ? "off" : ""}" id="vLike"><span class="c" style="background:#FFE6EC">${ic("heart", 38)}</span>${liked ? "Đã thích" : "Thả tim"}</button>`;
    $("vHelp").onclick = () => { if (helped || !wil.length) return toast(helped ? "Hôm nay bạn đã tưới hộ vườn này" : "Vườn này đang đủ nước"); wil.forEach(t => { t.water = Math.min(100, t.water + 45); fxWater(t); }); S.day.helped.push(f.id); S.coins += 15; S.weekPts += 3; save(); toast(`Đã tưới hộ ${wil.length} cây cho ${f.name} · +15 xu`); Bridge.post("help_friend", { friend: f.name }); setTimeout(() => { renderHUD(); renderDock(); buildBubbles(); }, 1300); };
    $("vPick").onclick = e => { if (picked) return; const v2 = 10 + Math.floor(Math.random() * 25); S.coins += v2; S.day.tasks.push("pick" + f.id); save(); flyTo(e.clientX, e.clientY - 30, "coin", "chipCoin"); floatAt(e.clientX, e.clientY - 40, `+${v2}`); setTimeout(renderHUD, 800); renderDock(); };
    $("vLike").onclick = () => { if (liked) return; S.day.liked.push(f.id); visiting.likes++; save(); toast(`Đã thả tim cho vườn của ${f.name}`); renderDock(); renderVisitBar(); };
    return;
  }
  const t = curTree(), bad = S.trees.filter(x => health(x) !== "ok").length, fruits = S.trees.reduce((a, x) => a + x.fruits.length, 0), fc = t ? t.fruits.length : fruits;
  d.style.gridTemplateColumns = "repeat(4,1fr)";
  d.innerHTML = `<button class="tool t-w ${(t ? health(t) !== "ok" : bad) ? "need" : ""} ${S.inv.water ? "" : "off"}" id="dW"><span class="c">${ic("drop", 38)}</span><span class="n">${S.inv.water}</span>${t ? "Tưới" : "Tưới vườn"}</button>
    <button class="tool t-f ${S.inv.fert ? "" : "off"}" id="dF"><span class="c">${ic("fert", 38)}</span><span class="n">${S.inv.fert}</span>Bón phân</button>
    <button class="tool t-b ${S.inv.boost ? "" : "off"}" id="dB"><span class="c">${ic("boost", 38)}</span><span class="n">${S.inv.boost}</span>Kích thích</button>
    <button class="tool t-h ${fc ? "" : "off"}" id="dH"><span class="c">${ic("basket", 38)}</span><span class="n">${fc}</span>${t ? "Hái lộc" : "Hái hết"}</button>`;
  $("dW").onclick = () => { const t2 = curTree(); t2 ? waterTree(t2) : waterAll(); };
  $("dF").onclick = () => { const t2 = curTree(); t2 ? fertTree(t2) : pickTarget("fert"); };
  $("dB").onclick = () => { const t2 = curTree(); t2 ? boostTree(t2) : pickTarget("boost"); };
  $("dH").onclick = () => { const t2 = curTree(); if (!t2) return harvestAll(); const i = t2.fruits[0]; if (i == null) return toast(levelOf(t2.xp) < 2 ? "Cây ra lộc từ cấp 3" : health(t2) !== "ok" ? "Cây thiếu nước nên không ra lộc" : "Lộc đang lớn, quay lại sau ít phút nhé"); harvest(t2.id, i); };
}
function renderTreeCard() {
  const c = $("tcard"), t = visiting ? visiting.trees.find(x => x.id === visitSel) : curTree();
  if (!t) { c.classList.remove("on"); return; }
  const sp = SPECIES[t.sp], lv = levelOf(t.xp), L = LEVELS[lv], N = LEVELS[lv + 1], hs = health(t), F = factors(t), pct = N ? (t.xp - L.xp) / (N.xp - L.xp) * 100 : 100;
  c.innerHTML = `<div class="tc-h"><span class="av" style="background:${sp.leaf[0]}40">${treeIllus(t.sp, 40)}</span><span class="tx"><b>${sp.n} · Cấp ${lv + 1}</b><small>${L.n}${N ? ` · ${Math.round(pct)}% tới cấp ${lv + 2}` : " · Cấp tối đa"}</small></span><span class="pill p-${HEALTH_TX[hs][1]}">${HEALTH_TX[hs][0]}</span></div>
    <div class="bars">${bar("Độ ẩm", t.water, t.water < 35 ? "var(--red)" : "var(--blue)")}${bar("Dinh dưỡng", t.nutri, t.nutri < 20 ? "var(--orange)" : "var(--green)")}</div>
    ${visiting ? "" : `<div class="tc-f"><span class="pill ${F.m >= 1 ? "p-blue" : F.m > 0 ? "p-dry" : "p-wilt"}">${ic("chart", 16)} Tốc độ lớn x${F.m.toFixed(2)}</span>${t.boost > Date.now() ? `<span class="pill p-vio">${ic("boost", 16)} x2</span>` : ""}<button class="btn ghost sm" id="tcMore">Chi tiết</button></div>`}`;
  c.classList.add("on");
  const b = $("tcMore"); if (b) b.onclick = () => openTreeDetail(t);
}
function openTreeDetail(t) {
  const sp = SPECIES[t.sp], lv = levelOf(t.xp), L = LEVELS[lv], N = LEVELS[lv + 1], hs = health(t), F = factors(t), pct = N ? (t.xp - L.xp) / (N.xp - L.xp) * 100 : 100, eta = N && F.m > 0 ? Math.ceil((N.xp - t.xp) / (4 * F.m)) : null;
  openSheet("tree", sp.n, `<div class="card" style="display:flex;gap:14px;align-items:center"><div style="width:88px;height:88px;border-radius:24px;background:${sp.leaf[0]}40;display:grid;place-items:center;flex:none">${treeIllus(t.sp, 72)}</div>
    <div style="flex:1"><div class="big" style="font-size:26px;color:var(--navy)">Cấp ${lv + 1} · ${L.n}</div><p class="sub">${sp.d}</p><span class="pill p-${HEALTH_TX[hs][1]}" style="margin-top:6px">${HEALTH_TX[hs][0]}</span></div></div>
    <div class="card"><div class="bars" style="gap:10px 14px">${bar("Độ ẩm đất", t.water, t.water < 35 ? "var(--red)" : "var(--blue)")}${bar("Dinh dưỡng", t.nutri, "var(--green)")}${bar("Phát triển", pct, "var(--gold)", N ? Math.round(pct) + "%" : "Tối đa")}${bar("Lộc trên cây", t.fruits.length / Math.max(1, MAXF(lv)) * 100, "var(--orange)", `${t.fruits.length}/${MAXF(lv)}`)}</div></div>
    <div class="card"><div class="h">Tốc độ tăng trưởng <span class="big" style="font-size:26px">x${F.m.toFixed(2)}</span></div>
      <div class="fxs">${F.L.map(([l, up, i]) => `<span class="fx ${up ? "up" : "dn"}">${ic(i, 18)}${l}</span>`).join("")}</div>
      <p class="sub" style="margin-top:10px">${hs === "wilt" ? "Cây đã héo và ngừng phát triển, không ra lộc. Hãy tưới nước ngay!" : eta ? `Dự kiến lên cấp sau khoảng ${eta >= 24 ? Math.round(eta / 24) + " ngày" : eta + " giờ"} nếu giữ điều kiện này.` : lv < 2 ? "Cây bắt đầu ra lộc từ cấp 3." : "Cây đã đạt cấp tối đa!"}</p></div>
    <div class="card"><div class="h">Mẹo chăm cây</div><p class="sub">• Giữ độ ẩm trên 35% — cây cạn nước sau khoảng 1 ngày không tưới.<br>• Nắng nóng làm đất khô nhanh gấp đôi; mưa tự tưới cho cây.<br>• Dinh dưỡng trên 50% giúp cây lớn nhanh hơn 30%.<br>• Thuốc kích thích: x2 tốc độ lớn & ra lộc trong 2 giờ. Nhà đầu tư Meey nhận nhiều thuốc hơn.</p></div>`);
}

/* ---------- Bong bóng trong cảnh ---------- */
let BUBS = [];
function buildBubbles() {
  const root = $("bubbles"); root.innerHTML = ""; BUBS = [];
  const add = (html, cls, pos, onclick) => { const e = document.createElement("div"); e.className = "bub " + (cls || ""); e.innerHTML = html; e.onclick = onclick; root.appendChild(e); BUBS.push({ e, pos }); };
  const trees = visiting ? visiting.trees : S.trees;
  PLOTS.forEach((P, i) => {
    const t = trees.find(x => x.plot === i);
    const pos = () => { const st = t && W3.trees[t.id]; return new THREE.Vector3(P.x, (st ? st.top : .6) + .45, P.z); };
    if (t) {
      const hs = health(t);
      if (hs !== "ok") add(`<div class="b">${ic(hs === "wilt" ? "warn" : "drop", 30)}</div>`, "alert", pos, () => visiting ? selectVisitTree(t.id) : selectTree(t.id));
      else if (!visiting && t.boost > Date.now()) add(`<div class="b">${ic("boost", 30)}</div>`, "", pos, () => selectTree(t.id));
      else if (!visiting && t.fruits.length >= 3) add(`<div class="b">${ic("basket", 30)}<span class="cnt">${t.fruits.length}</span></div>`, "", pos, () => selectTree(t.id));
    } else if (!visiting) {
      const open = S.plots.includes(i);
      add(open ? `<div class="b">${ic("plus", 26)}</div><span class="tag">Trồng cây</span>` : `<div class="b">${ic("lock", 28)}</div><span class="tag">${fmt(P.price)} xu</span>`, "plus", () => new THREE.Vector3(P.x, 1.1, P.z), () => plotTap(i));
    }
  });
  if (visiting) return;
  if (slotAvail() >= 0) add(`<div class="b">${ic("drop", 30)}</div><span class="tag">+5 nước</span>`, "", () => W3.well.position.clone().setY(3.1), claimSlot);
  const mb = missionBadge(); W3.mailUp = mb > 0;
  if (mb) add(`<div class="b">${ic("scroll", 30)}<span class="cnt">${mb}</span></div>`, "", () => W3.mail.position.clone().setY(2.1), () => openMissions());
  const Z = zoneInfo(); if (Z.z !== "safe") add(`<div class="b">${ic(Z.z === "up" ? "up" : "warn", 30)}</div>`, Z.z === "down" ? "alert" : "", () => W3.sign.position.clone().setY(2.3), () => openLeague());
}
function updateBubbles() { BUBS.forEach(b => { const s = toScreen(b.pos()); b.e.style.left = s.x + "px"; b.e.style.top = s.y + "px"; b.e.style.opacity = s.vis ? 1 : 0; }); }

/* ---------- Đồng bộ cảnh 3D với dữ liệu ---------- */
let structSig = "";
function syncScene(force) {
  const trees = visiting ? visiting.trees : S.trees;
  const sig = JSON.stringify([visiting && visiting.name, S.plots, trees.map(t => [t.id, t.sp, t.plot])]);
  if (force || sig !== structSig) { structSig = sig; setGarden(trees, visiting ? [] : S.plots, !!visiting); }
  else trees.forEach(t => { const st = W3.trees[t.id]; if (!st) return; if (st.lv !== levelOf(t.xp)) growTree(t); else if (st.fsig !== t.fruits.join()) syncFruits(st); W3.trees[t.id] && (W3.trees[t.id].fsig = t.fruits.join()); });
  trees.forEach(t => { const st = W3.trees[t.id]; if (st) st.fsig = t.fruits.join(); });
  buildBubbles();
}
function refresh() { syncScene(); renderHUD(); renderDock(); renderTreeCard(); }

/* ---------- Chọn cây ---------- */
function selectTree(id) {
  const t = S.trees.find(x => x.id === id); if (!t) return; selTree = id; selectBrackets(t.plot); focusPlot(t.plot);
  const st = W3.trees[id]; if (st) tween(.45, p => st.root.scale.set(1 + Math.sin(p * Math.PI) * .08, 1 - Math.sin(p * Math.PI) * .06, 1 + Math.sin(p * Math.PI) * .08));
  vib(10); renderHUD(); renderDock(); renderTreeCard();
}
function selectVisitTree(id) { visitSel = id; const t = visiting.trees.find(x => x.id === id); if (t) { selectBrackets(t.plot); focusPlot(t.plot); } renderTreeCard(); }
function deselect() { selTree = null; visitSel = null; selectBrackets(null); camReset(); renderHUD(); renderDock(); renderTreeCard(); }
$("zReset").onclick = deselect;
function pickTarget(kind) {
  const c = S.trees.filter(t => kind === "boost" ? health(t) !== "wilt" : true); if (!c.length) return toast("Chưa có cây phù hợp");
  const best = kind === "fert" ? c.sort((a, b) => a.nutri - b.nutri)[0] : c.sort((a, b) => (a.boost > Date.now()) - (b.boost > Date.now()) || b.xp - a.xp)[0];
  selectTree(best.id); toast(`Đã chọn ${SPECIES[best.sp].n} — bấm <b>${kind === "fert" ? "Bón phân" : "Kích thích"}</b> lần nữa để dùng`);
}
W3.onPick = (d, x, y) => {
  if (sheetOpen()) return;
  if (!d) { if (selTree || visitSel) deselect(); return; }
  if (visiting) { if (d.type === "plot") { const t = visiting.trees.find(z => z.plot === d.plot); if (t) selectVisitTree(t.id); } return; }
  if (d.type === "fruit") return harvest(d.tree, d.idx, x, y);
  if (d.type === "plot") { const t = S.trees.find(z => z.plot === d.plot); return t ? selectTree(t.id) : plotTap(d.plot); }
  if (d.type === "well") return claimSlot();
  if (d.type === "mail") return openMissions();
  if (d.type === "sign") return openLeague();
  if (d.type === "shop") return openShop();
  if (d.type === "mascot") { const tips = ["Ụt ịt! Nhớ tưới cây mỗi ngày nhé!", "Trời nắng nóng đất khô nhanh lắm đó!", "Đầu tư cùng Meey để nhận thêm thuốc tăng trưởng!", "Ghé giếng nước theo giờ để nhận nước miễn phí!", "Thăm vườn bạn bè để nhặt lộc rơi nha!"]; toast(tips[Math.floor(Math.random() * tips.length)]); tween(.5, p => W3.mBody.position.y = Math.sin(p * Math.PI) * .5); vib(15); }
};

/* ---------- Hành động chăm cây ---------- */
function treeScreen(t) { const w = treeWorld(t); return toScreen(new THREE.Vector3(w.x, w.top, w.z)); }
function addXP(t, n, pts) { const lv0 = levelOf(t.xp); t.xp += n; S.weekPts += pts || 0; if (levelOf(t.xp) > lv0) setTimeout(() => levelUp(t), 1000); }
function after() { setTimeout(() => { renderHUD(); renderDock(); renderTreeCard(); buildBubbles(); }, 1250); renderDock(); }
function waterTree(t, silent) {
  if (S.inv.water <= 0) { if (!silent) noRes("water"); return false; }
  if (t.water >= 98) { if (!silent) toast("Đất đã đủ ẩm rồi"); return false; }
  S.inv.water--; t.water = Math.min(100, t.water + 40); S.day.watered++; addXP(t, 6, 5); save(); fxWater(t); vib(15);
  if (!silent) { const s = treeScreen(t); floatAt(s.x, s.y, `${ic("drop", 20)} +40%`); after(); }
  return true;
}
function waterAll() {
  const need = S.trees.filter(t => t.water < 70).sort((a, b) => a.water - b.water);
  if (!need.length) return toast("Cả vườn đều đủ nước");
  if (S.inv.water <= 0) return noRes("water");
  let n = 0; need.forEach((t, i) => setTimeout(() => { if (waterTree(t, true)) { n++; const s = treeScreen(t); floatAt(s.x, s.y, `${ic("drop", 20)} +40%`); } }, i * 350));
  setTimeout(() => { toast(`Đã tưới ${n} cây`); after(); }, need.length * 350 + 50);
}
function fertTree(t) {
  if (S.inv.fert <= 0) return noRes("fert"); if (t.nutri >= 95) return toast("Cây đã đủ dinh dưỡng");
  S.inv.fert--; t.nutri = Math.min(100, t.nutri + 50); addXP(t, 25, 15); save(); fxFert(t); vib(20); const s = treeScreen(t); floatAt(s.x, s.y, `${ic("fert", 20)} +50%`); after();
}
function boostTree(t) {
  if (S.inv.boost <= 0) return noRes("boost"); if (health(t) === "wilt") return toast("Cây đang héo — hãy tưới nước trước");
  S.inv.boost--; t.boost = Math.max(Date.now(), t.boost) + 2 * HOUR; addXP(t, 50, 20); save(); fxBoost(t); vib([20, 30, 20]); const s = treeScreen(t); floatAt(s.x, s.y, `${ic("boost", 20)} x2 trong 2 giờ`); after();
}
function noRes(k) {
  const m = { water: ["drop", "Hết nước tưới", "Ghé <b>giếng nước</b> theo khung giờ, chơi Hứng Tiền, làm nhiệm vụ hoặc mua ở cửa hàng."], fert: ["fert", "Hết phân bón", "Làm nhiệm vụ Meey, đố vui tài chính hoặc mua ở cửa hàng."], boost: ["boost", "Hết thuốc tăng trưởng", "Đầu tư/tích lũy cùng Meey Finance để nhận nhiều thuốc hơn, hoặc mua ở cửa hàng."] }[k];
  modal(m[0], m[1], m[2], [], k === "boost" ? "Xem nhiệm vụ Meey" : "Đi kiếm thêm", () => openMissions(k === "boost" ? "meey" : "daily"));
}
function fruitValue(t) { const lv = levelOf(t.xp); return Math.round((8 + Math.random() * 22) * (1 + lv * .25) * SPECIES[t.sp].val); }
function harvest(tid, i, x, y) {
  const t = S.trees.find(z => z.id === tid); if (!t || !t.fruits.includes(i)) return;
  const val = fruitValue(t); t.fruits = t.fruits.filter(z => z !== i); S.coins += val; S.weekPts += 3; S.day.harvested++; save();
  const scr = fxHarvest(t, i) || { x: x || innerWidth / 2, y: y || innerHeight / 2 }; const st = W3.trees[tid]; if (st) st.fsig = t.fruits.join();
  setTimeout(() => { flyTo(scr.x, scr.y - 30, "coin", "chipCoin"); floatAt(scr.x, scr.y - 40, `+${val}`); }, 250);
  vib(15); setTimeout(() => { renderHUD(); }, 1000); renderDock(); renderTreeCard(); buildBubbles();
}
function harvestAll() {
  let tot = 0, n = 0, k = 0;
  S.trees.forEach(t => { [...t.fruits].forEach(i => { const v = fruitValue(t); tot += v; n++; setTimeout(() => { const s = fxHarvest(t, i); if (s) setTimeout(() => flyTo(s.x, s.y - 30, "coin", "chipCoin"), 200); }, k++ * 90); }); t.fruits = []; const st = W3.trees[t.id]; if (st) st.fsig = ""; });
  if (!n) return toast("Chưa có lộc để hái"); S.coins += tot; S.weekPts += 3 * n; S.day.harvested += n; save();
  toast(`Đã hái ${n} lộc · +${fmt(tot)} xu`); setTimeout(() => { renderHUD(); buildBubbles(); }, k * 90 + 900); renderDock();
}
function levelUp(t) {
  const lv = levelOf(t.xp), sp = SPECIES[t.sp], gift = [["coins", Math.round(80 * lv * sp.val)], ["water", 2 + lv]].concat(lv >= 3 ? [["fert", 1]] : []).concat(lv === 6 ? [["boost", 1]] : []);
  gift.forEach(giveR); save(); growTree(t); confetti();
  modal(lv === 6 ? "trophy" : "tree", `${sp.n} lên cấp ${lv + 1}!`, lv === 6 ? "Cây đã thành Đại thụ Tài Lộc — phần quà đặc biệt từ Meey Finance!" : `Cây đã thành <b>${LEVELS[lv].n}</b>${lv === 2 ? " và bắt đầu ra lộc" : ""}.`, gift);
  Bridge.post("level_up", { userId: user && user.id, tree: t.sp, level: lv + 1 }); setTimeout(() => { renderHUD(); renderDock(); renderTreeCard(); buildBubbles(); }, 300);
}
function flushLevelUps() { const ids = [...new Set(pendingLevelUps)]; pendingLevelUps = []; const t = ids.length && S.trees.find(x => x.id === ids[ids.length - 1]); if (t) levelUp(t); }

/* ---------- Giếng nước: nhận nước theo khung giờ ---------- */
const SLOTS = [["Sáng", 6, 12], ["Trưa", 12, 18], ["Tối", 18, 24]];
function slotAvail() { const h = Math.floor(hourOf(Date.now())); return SLOTS.findIndex(([, f, to], i) => h >= f && h < to && !S.day.slots.includes(i)); }
function claimSlot() {
  const i = slotAvail();
  if (i < 0) { const h = Math.floor(hourOf(Date.now())), nx = SLOTS.find(([, f], k) => f > h && !S.day.slots.includes(k)); return modal("well", "Giếng đang đầy dần…", nx ? `Lượt nước tiếp theo mở lúc <b>${pad(nx[1])}:00</b> (${nx[0].toLowerCase()}). Mỗi ngày có 3 lượt: sáng, trưa, tối.` : "Hôm nay bạn đã nhận đủ 3 lượt nước. Quay lại vào sáng mai nhé!", [], "Đã hiểu"); }
  S.day.slots.push(i); S.inv.water += 5; save(); const s = toScreen(W3.well.position.clone().setY(2.5)); floatAt(s.x, s.y, `${ic("drop", 20)} +5`); toast(`Đã nhận 5 giọt nước buổi ${SLOTS[i][0].toLowerCase()}`);
  mascotGo(W3.well.position.x + 1.1, W3.well.position.z + 1.2); renderDock(); buildBubbles();
}

/* ---------- Ô đất, trồng cây, cửa hàng ---------- */
function plotTap(i) {
  if (!S.plots.includes(i)) { const P = PLOTS[i];
    return modal("lock", "Mở rộng vườn", `Mở ô đất mới với <b>${fmt(P.price)} xu</b> để trồng thêm cây và nhận nhiều lộc hơn.`, [], S.coins >= P.price ? `Mở ô đất · ${fmt(P.price)} xu` : "Chưa đủ xu", () => {
      if (S.coins < P.price) return toast(`Bạn cần thêm ${fmt(P.price - S.coins)} xu`); S.coins -= P.price; S.plots.push(i); save(); toast("Đã mở ô đất mới!"); refresh(); setTimeout(() => openShop("seeds", i), 400); }, null, S.coins >= P.price ? "gold" : ""); }
  openShop("seeds", i);
}
function openShop(tab, pi) {
  tab = tab || "items";
  const free = pi != null ? pi : S.plots.find(p => !S.trees.some(x => x.plot === p));
  const price = p => `<span class="btn gold sm price">${ic("coin", 18)}${fmt(p)}</span>`;
  let body = "";
  if (tab === "seeds") body = `<p class="sub" style="margin:0 0 10px">${free == null ? "Không còn ô đất trống — hãy mở thêm ô đất." : "Chọn giống cây để gieo vào ô đất trống."}</p><div class="grid2">${Object.keys(SPECIES).map(k => { const sp = SPECIES[k], own = S.owned.includes(k), p = sp.invest ? 0 : own ? Math.round(sp.price / 3) : sp.price;
      return `<button class="sitem" data-seed="${k}"><span class="ill" style="background:${sp.leaf[0]}33">${treeIllus(k, 70)}</span><b>${sp.n}</b><small>${sp.d}<br>Tốc độ x${sp.speed} · Lộc x${sp.val}</small>${sp.invest && !S.investor ? `<span class="btn vio sm">${ic("lock", 16)} Nhà đầu tư</span>` : price(p)}</button>`; }).join("")}</div>`;
  else if (tab === "plots") { const L = PLOTS.map((P, i) => S.plots.includes(i) ? "" : `<button class="sitem" data-plot="${i}"><span class="ill">${ic("seed", 64)}</span><b>Ô đất số ${i + 1}</b><small>${i < 3 ? "Hàng sau" : "Hàng trước"}</small>${price(P.price)}</button>`).join("");
    body = L ? `<div class="grid2">${L}</div>` : `<div class="card"><p class="sub">Bạn đã mở toàn bộ ô đất!</p></div>`; }
  else body = `<div class="grid2">${[["water", "drop", "5 giọt nước", "Tưới 5 lần", 100], ["fert", "fert", "Phân bón", "+50% dinh dưỡng", 150], ["boost", "boost", "Thuốc tăng trưởng", "x2 tốc độ trong 2 giờ", 400]].map(([k, i, n, d, p]) => `<button class="sitem" data-buy="${k}" data-p="${p}"><span class="ill" style="background:${BG_IC[k]}">${ic(i, 60)}</span><b>${n}</b><small>${d}</small>${price(p)}</button>`).join("")}
      <button class="sitem" id="toInvest" style="background:linear-gradient(160deg,#F1EDFF,#E0D8FF)"><span class="ill" style="background:#fff">${ic("chart", 60)}</span><b>Đầu tư cùng Meey</b><small>Nhận 3 thuốc + mở khoá Cây Vàng Meey</small><span class="btn vio sm">Xem ngay</span></button></div>`;
  openSheet("shop", "Cửa hàng", `<div class="card" style="display:flex;align-items:center;gap:10px;padding:10px 14px">${ic("coin", 32)}<span style="font:800 22px var(--fd);color:var(--navy)">${fmt(S.coins)}</span><span class="sub" style="margin-left:auto">Số dư của bạn</span></div>
    <div class="seg"><button data-st="items" class="${tab === "items" ? "on" : ""}">Vật phẩm</button><button data-st="seeds" class="${tab === "seeds" ? "on" : ""}">Hạt giống</button><button data-st="plots" class="${tab === "plots" ? "on" : ""}">Ô đất</button></div>${body}`);
  const B = $("shB");
  B.querySelectorAll("[data-st]").forEach(b => b.onclick = () => openShop(b.dataset.st, pi));
  B.querySelectorAll("[data-buy]").forEach(b => b.onclick = () => { const p = +b.dataset.p, k = b.dataset.buy; if (S.coins < p) return toast("Chưa đủ xu — hãy hái lộc hoặc chơi Hứng Tiền"); S.coins -= p; S.inv[k] += k === "water" ? 5 : 1; save(); toast("Mua thành công!"); renderHUD(); renderDock(); openShop(tab, pi); });
  B.querySelectorAll("[data-plot]").forEach(b => b.onclick = () => { const i = +b.dataset.plot, p = PLOTS[i].price; if (S.coins < p) return toast("Chưa đủ xu"); S.coins -= p; S.plots.push(i); save(); toast("Đã mở ô đất mới!"); refresh(); openShop("seeds", i); });
  B.querySelectorAll("[data-seed]").forEach(b => b.onclick = () => {
    const k = b.dataset.seed, sp = SPECIES[k];
    if (sp.invest && !S.investor) { closeSheet(); openMissions("meey"); return toast("Hoàn thành nhiệm vụ đầu tư để mở khoá Cây Vàng Meey"); }
    if (free == null || S.trees.some(x => x.plot === free)) return toast("Không còn ô đất trống — hãy mở thêm ô đất");
    const p = sp.invest ? 0 : S.owned.includes(k) ? Math.round(sp.price / 3) : sp.price; if (S.coins < p) return toast("Chưa đủ xu");
    S.coins -= p; if (!S.owned.includes(k)) S.owned.push(k); const t = newTree(S.nextId++, k, free, 0, 90); S.trees.push(t); save(); closeSheet();
    refresh(); toast(`Đã gieo hạt ${sp.n}!`); setTimeout(() => { selectTree(t.id); fxBurst(t); mascotGo(PLOTS[free].x + 1, PLOTS[free].z + 1.2); }, 200);
  });
  const ti = $("toInvest"); if (ti) ti.onclick = () => openMissions("meey");
}

/* ---------- Bạn bè & thăm vườn ---------- */
function openFriends() {
  openSheet("friends", "Bạn bè", `<p class="sub" style="margin:0 0 10px">Thăm vườn bạn bè để tưới hộ, nhặt lộc rơi và thả tim. Tưới hộ cây đang héo: +15 xu.</p>
    <div class="card">${FRIENDS.map(f => { const g = friendGarden(f), st = gardenStats(g.trees), need = g.trees.some(t => health(t) !== "ok") && !S.day.helped.includes(f.id);
      return `<div class="item">${avatarHTML(f.name, f.color, g.trees, "")}<div class="tx"><b>${f.name}</b><small>${st.n} cây · ${g.likes} lượt thích</small></div>${need ? `<span class="pill p-wilt">${ic("drop", 14)} Cần tưới</span>` : S.day.visits.includes(f.id) ? `<span class="pill p-ok">Đã ghé</span>` : ""}<button class="btn sm" data-v="${f.id}">Thăm</button></div>`; }).join("")}</div>`);
  $("shB").querySelectorAll("[data-v]").forEach(b => b.onclick = () => { closeSheet(); visitF(FRIENDS.find(x => x.id === +b.dataset.v)); });
}
function visitF(f) {
  closeSheet(); visiting = friendGarden(f); visiting.f = f; visitSel = null; selTree = null; selectBrackets(null);
  if (!S.day.visits.includes(f.id)) { S.day.visits.push(f.id); save(); }
  syncScene(true); camTo(0, .6, 1); renderVisitBar(); renderHUD(); renderDock(); renderTreeCard();
  mascotGo(-.6, 3.9);
}
function renderVisitBar() {
  const v = $("visitBar"); if (!visiting) { v.classList.remove("on"); return; }
  const st = gardenStats(visiting.trees);
  v.innerHTML = `<button class="vback" id="vBack">${ic("back", 22)}</button>${avatarHTML(visiting.f.name, visiting.f.color, visiting.trees, "")}<span class="tx"><b>Vườn của ${visiting.f.name}</b><small>${st.n} cây · tổng cấp ${st.lv} · ${visiting.likes} lượt thích</small></span>`;
  v.classList.add("on"); $("vBack").onclick = endVisit;
}
function endVisit() { visiting = null; visitSel = null; selectBrackets(null); renderVisitBar(); syncScene(true); camReset(); renderHUD(); renderDock(); renderTreeCard(); }

/* ---------- Giải đấu ---------- */
let lgKind = "group";
function statusHTML(Z) {
  const dl = WEEK_START + 7 * DAY - Date.now(), left = dl > DAY ? Math.floor(dl / DAY) + " ngày" : Math.max(1, Math.floor(dl / HOUR)) + " giờ";
  if (Z.z === "up") return `<div class="lst up">${ic("up", 40)}<div style="flex:1"><b>Bạn đang trong khu thăng hạng!</b>Giữ top 5 thêm ${left} để lên Hạng ${nextTier()}.</div></div>`;
  if (Z.z === "down") return `<div class="lst down">${ic("warn", 40)}<div style="flex:1"><b>Khu nguy hiểm!</b>Cần thêm ${fmt(Z.toSafe)} điểm để an toàn · còn ${left}.</div><button class="btn red sm" id="lgGo">Kiếm điểm</button></div>`;
  return `<div class="lst safe">${ic("target", 40)}<div style="flex:1"><b>Khu an toàn</b>Cần thêm ${fmt(Z.toUp)} điểm để vào top 5 thăng hạng.</div></div>`;
}
function openLeague(kind) {
  lgKind = kind || lgKind; const { list } = leagueData(lgKind), grp = lgKind === "group", Z = zoneInfo(), ms = WEEK_START + 7 * DAY - Date.now();
  let rows = "";
  list.forEach((e, i) => { const n = i + 1;
    if (grp && n === 1) rows += `<div class="zone up">${ic("up", 16)} Khu thăng hạng · lên Hạng ${nextTier()}</div>`;
    if (grp && n === 6) rows += `<div class="zone safe">Khu an toàn</div>`;
    if (grp && n === list.length - 4) rows += `<div class="zone down">${ic("down", 16)} Khu xuống hạng · về Hạng ${prevTier()}</div>`;
    rows += `<div class="rank ${e.me ? "me" : ""} ${grp && n <= 5 ? "up" : ""} ${grp && n > list.length - 5 ? "down" : ""}" data-pk="${i}"><span class="no">${n <= 3 ? ic("medal", 26) : n}</span>${avatarHTML(e.name, e.color, e.g.trees, "")}<span class="nm">${e.name}</span><span class="pt">${fmt(e.pts)}</span></div>`; });
  const f = frameOf(S.trees), owned = ["r-green", "r-gold", "r-dia"].indexOf(f) + 1;
  openSheet("trophy", "Xếp hạng", `<div class="lhero"><span class="tro">${ic("trophy", 84)}</span><div class="t">GIẢI ĐẤU TUẦN · NHÓM 30 NGƯỜI</div><div class="n">Hạng ${TIERS[S.tier].n}</div>
      <div class="m"><div><b>#${Z.my}</b>Thứ hạng</div><div><b>${fmt(S.weekPts)}</b>Điểm tuần</div><div><b>${Math.floor(ms / DAY)}n ${Math.floor(ms % DAY / HOUR)}g</b>Còn lại</div></div></div>
    <div class="tiers">${TIERS.map((t, i) => `<div class="tier ${i === S.tier ? "on" : ""}"><span class="g" style="background:${t.c}">${ic("medal", 28)}</span>${t.n}</div>`).join("")}</div>
    ${statusHTML(Z)}
    <div class="seg"><button data-lg="group" class="${grp ? "on" : ""}">Nhóm</button><button data-lg="garden" class="${lgKind === "garden" ? "on" : ""}">Vườn đẹp</button><button data-lg="friends" class="${lgKind === "friends" ? "on" : ""}">Bạn bè</button></div>
    <div class="card" style="padding:8px">${rows}</div>
    <div class="card"><div class="h">Khung avatar của bạn <span class="n">${Math.max(0, owned)}/3 khung hiếm</span></div>
      <div class="row" style="gap:14px">${avatarHTML(user.name, "#2F86F6", S.trees, "lg")}<div><b style="font:800 17px var(--fd);color:var(--navy)">${f === "r-wilt" ? "Khung đang héo úa" : FRAME_NAMES[f] || "Chưa có khung"}</b><p class="sub">${f === "r-wilt" ? "Vườn thiếu chăm sóc nên khung bị mờ. Tưới cây để khôi phục." : "Có những khung hiếm chỉ dành cho người chăm vườn giỏi nhất. Bí quyết? Tự khám phá nhé!"}</p></div></div>
      <div class="locked">${["r-green", "r-gold", "r-dia"].map((k, i) => i < owned ? avatarHTML("✓", "#2F86F6", [], "sm").replace("ava sm ", `ava sm ${k} `) : `<span>?</span>`).join("")}</div></div>`);
  $("shB").querySelectorAll("[data-lg]").forEach(b => b.onclick = () => openLeague(b.dataset.lg));
  $("shB").querySelectorAll("[data-pk]").forEach(r => r.onclick = () => peek(list[+r.dataset.pk]));
  const g = $("lgGo"); if (g) g.onclick = () => { closeSheet(); openArcade(); };
}
function peek(e) {
  if (e.me) return closeSheet(); const st = gardenStats(e.g.trees);
  openSheet("eye", e.name, `<div class="card" style="text-align:center">${avatarHTML(e.name, e.color, e.g.trees, "lg").replace('class="ava', 'style="margin:4px auto 8px" class="ava')}<div style="font:800 20px var(--fd);color:var(--navy)">${e.name}</div><p class="sub">${fmt(e.pts)} điểm tuần này</p></div>
    <div class="grid3" style="margin-bottom:12px"><div class="kv"><b>${st.n}</b><small>Cây</small></div><div class="kv"><b>${st.lv}</b><small>Tổng cấp</small></div><div class="kv"><b>${e.g.likes || 0}</b><small>Lượt thích</small></div></div>
    <button class="btn" id="pkV">${ic("eye", 22)} Thăm vườn</button>`);
  $("pkV").onclick = () => visitF(e.f || { id: 999, name: e.name, color: e.color });
}
function checkLeague() {
  const Z = zoneInfo(), prev = S.lg.zone;
  $("dLeague").classList.toggle("on", Z.z === "down"); $("dLeague").textContent = Z.z === "down" ? "!" : "";
  if (Z.z === prev) { S.lg.rank = Z.my; return; }
  S.lg = { zone: Z.z, rank: Z.my }; save(); buildBubbles();
  if (prev == null) return;
  Bridge.post("league_alert", { zone: Z.z, prev, rank: Z.my });
  if (Z.z === "up") { banner("up", "Bạn đã vào khu thăng hạng!", `Hạng #${Z.my} · giữ top 5 đến Chủ nhật để lên Hạng ${nextTier()}`); confetti(); }
  else if (Z.z === "down") modal("warn", "Bạn đang ở khu nguy hiểm!", `Bạn đã tụt xuống hạng <b>#${Z.my}/${Z.n}</b>. Nếu tuần kết thúc lúc này, bạn sẽ bị xuống Hạng ${prevTier()}. Cần thêm <b>${fmt(Z.toSafe)} điểm</b> để an toàn.`, [], "Kiếm điểm ngay", openArcade, null, "red");
  else if (prev === "up") banner("down", "Bạn vừa bị vượt mặt!", `Rơi khỏi top 5 — cần thêm ${fmt(Z.toUp)} điểm để quay lại`);
  else banner("safe", "Phù! Đã thoát khu nguy hiểm", `Bạn đang hạng #${Z.my} · cố lên để vào top 5`);
}
function showWeekResult(z) {
  if (z === "up" && S.tier < 4) { S.tier++; S.coins += 500; S.inv.boost += 2; save(); modal("trophy", `Thăng hạng ${TIERS[S.tier].n}!`, `Bạn kết thúc tuần trong top 5 và được thăng lên <b>Hạng ${TIERS[S.tier].n}</b>. Nhóm mới, đối thủ mạnh hơn, thưởng lớn hơn!`, [["coins", 500], ["boost", 2]], "Vào giải đấu mới", () => openLeague(), null, "gold"); confetti(); }
  else if (z === "down" && S.tier > 0) { S.tier--; S.inv.water += 5; save(); modal("down", `Xuống Hạng ${TIERS[S.tier].n}`, "Tuần trước bạn kết thúc trong khu xuống hạng. Đừng nản — chăm vườn và chơi Hứng Tiền đều đặn để lấy lại vị trí nhé!", [["water", 5]], "Bắt đầu tuần mới", () => openLeague()); }
  else if (z) { S.coins += 150; save(); modal("shield", `Trụ hạng ${TIERS[S.tier].n}`, "Bạn đã giữ vững hạng đấu tuần trước. Tuần này hãy bứt phá vào top 5!", [["coins", 150]], "Tiếp tục"); }
  Bridge.post("league_week_end", { result: z, tier: S.tier }); renderHUD();
}
function demoLeague(kind) { const others = leagueData("group").list.filter(e => !e.me); if (kind === "up") S.weekPts = others[3].pts + 25; if (kind === "down") S.weekPts = Math.max(0, others[others.length - 1].pts - 15); if (kind === "safe") S.weekPts = others[12].pts + 5; save(); renderHUD(); }

/* ---------- Nhiệm vụ ---------- */
let msTab = "daily";
function dailyTasks() { return [
  { id: "d1", ic: "drop", t: "Tưới cây 3 lần", v: S.day.watered, n: 3, r: ["coins", 30] }, { id: "d2", ic: "basket", t: "Hái 5 quả lộc", v: S.day.harvested, n: 5, r: ["water", 3] },
  { id: "d3", ic: "game", t: "Chơi Hứng Tiền 1 ván", v: S.day.plays, n: 1, r: ["fert", 1] }, { id: "d4", ic: "eye", t: "Thăm vườn 2 người bạn", v: S.day.visits.length, n: 2, r: ["coins", 40] },
  { id: "d5", ic: "heart", t: "Tưới hộ 1 vườn bạn bè", v: S.day.helped.length, n: 1, r: ["water", 2] }, { id: "d6", ic: "bulb", t: "Trả lời đúng 3 câu đố", v: S.day.quiz.filter(x => x.ok).length, n: 3, r: ["boost", 1] }]; }
function openMissions(tab) {
  msTab = tab || msTab; let body = "";
  if (msTab === "daily") {
    const checked = S.lastCheck === TODAY, pos = checked ? (S.streak - 1) % 7 : S.streak % 7, T = dailyTasks();
    body = `<div class="card"><div class="h">Điểm danh 7 ngày <span class="n">${S.streak ? `Chuỗi ${S.streak} ngày` : ""}</span></div>
      <div class="streak">${STREAK_G.map((g, i) => { const done = i < pos || (checked && i === pos); return `<div class="day ${done ? "done" : ""} ${i === pos ? "today" : ""} ${i === 6 && !done ? "big" : ""}">N${i + 1}${ic(done ? "check" : g ? R_ICON[g[0]] : "gift", 24)}<span>${g ? g[1] : "Rương"}</span></div>`; }).join("")}</div>
      <button class="btn ${checked ? "" : "green"}" id="ck" ${checked ? "disabled" : ""}>${checked ? "Đã điểm danh hôm nay" : "Điểm danh hôm nay"}</button></div>
      <div class="card"><div class="h">Nhiệm vụ hôm nay <span class="n">${T.filter(t => S.day.tasks.includes(t.id)).length}/${T.length}</span></div>${T.map(t => { const done = S.day.tasks.includes(t.id), can = t.v >= t.n && !done;
        return `<div class="item"><span class="av" style="background:var(--soft)">${ic(t.ic, 30)}</span><div class="tx"><b>${t.t}</b><div class="prog"><i style="width:${Math.min(1, t.v / t.n) * 100}%"></i></div></div>${rTx(t.r)}<button class="btn sm ${can ? "green" : ""}" data-t="${t.id}" ${can ? "" : "disabled"}>${done ? "✓" : can ? "Nhận" : `${Math.min(t.v, t.n)}/${t.n}`}</button></div>`; }).join("")}</div>`;
  } else if (msTab === "quiz") {
    const ids = todaysQuiz(), ans = S.day.quiz, ok = ans.filter(x => x.ok).length, all = ans.length >= ids.length;
    body = `<div class="qhero"><span class="ill">${ic("bulb", 76)}</span><h4>Đố vui tài chính</h4><p>5 câu mỗi ngày · mỗi câu đúng +20 xu & 1 nước · đúng cả 5 câu thêm 1 thuốc tăng trưởng</p>
      <div class="dots">${ids.map((_, i) => `<i class="${ans[i] ? (ans[i].ok ? "ok" : "no") : ""}"></i>`).join("")}</div>
      <button class="btn gold" id="qs" ${all ? "disabled" : ""}>${all ? `Hoàn thành · đúng ${ok}/5` : ans.length ? `Tiếp tục câu ${ans.length + 1}/5` : "Bắt đầu"}</button></div>
      <div class="card"><div class="h">Đã trả lời</div>${ans.length ? ans.map((a, i) => `<div class="item"><span class="av" style="background:${a.ok ? "#E3F6E5" : "#FFE9ED"}">${ic(a.ok ? "check" : "close", 26)}</span><div class="tx"><b style="font-size:13.5px">${QUIZ[ids[i]][0]}</b><small>Đáp án: ${QUIZ[ids[i]][1][QUIZ[ids[i]][2]]}</small></div></div>`).join("") : `<p class="sub">Chưa có câu nào — bắt đầu thôi!</p>`}</div>
      <p class="sub" style="text-align:center">Nội dung giáo dục tài chính, không phải lời khuyên đầu tư.</p>`;
  } else if (msTab === "market") {
    const ids = todaysMarket(), CI = ["meey", "chart", "house", "gold", "house", "chart"];
    body = `<p class="sub" style="margin:0 0 10px">Đọc bài 1 phút, trả lời câu hỏi để nhận thưởng. Bài mới mỗi ngày.</p>${ids.map(i => { const m = MARKET[i], done = S.day.read.includes(i);
      return `<button class="mcard" data-mk="${i}"><span class="av" style="background:${m.c}">${ic(CI[i], 32)}</span><span class="tx"><b>${m.t}</b><small>${m.s}</small></span>${done ? `<span class="pill p-ok">Đã học</span>` : rTx(m.r)}</button>`; }).join("")}
      <p class="sub" style="text-align:center">Nội dung giáo dục tài chính, không phải lời khuyên đầu tư.</p>`;
  } else {
    const B = meeyTasks();
    body = `<div class="qhero" style="background:linear-gradient(135deg,#8E7BFF,#5A3FD6);box-shadow:0 5px 0 #4A31B8"><span class="ill">${ic("boost", 76)}</span><h4>Đầu tư nhiều — cây lớn nhanh</h4><p style="margin:0">Thuốc tăng trưởng giúp cây lớn & ra lộc nhanh gấp đôi. Nhà đầu tư Meey nhận nhiều thuốc hơn và mở khoá Cây Vàng (lộc x2.2).</p></div>
      <div class="card">${B.map(t => { const done = S.day.tasks.includes(t.id) || (t.id === "m1" && S.investor); return `<div class="item"><span class="av" style="background:var(--soft)">${ic(t.ic, 30)}</span><div class="tx"><b>${t.t}</b><small>${t.s}</small></div>${rTx(t.r)}<button class="btn sm ${done ? "" : "vio"}" data-b="${t.id}" ${done ? "disabled" : ""}>${done ? "✓" : "Làm"}</button></div>`; }).join("")}</div>
      <p class="sub" style="text-align:center">Bản demo: bấm "Làm" sẽ mở tính năng tương ứng trong app Meey (giả lập hoàn thành).</p>`;
  }
  openSheet("scroll", "Nhiệm vụ", `<div class="seg"><button data-ms="daily" class="${msTab === "daily" ? "on" : ""}">Hằng ngày</button><button data-ms="quiz" class="${msTab === "quiz" ? "on" : ""}">Đố vui</button><button data-ms="market" class="${msTab === "market" ? "on" : ""}">Thị trường</button><button data-ms="meey" class="${msTab === "meey" ? "on" : ""}">Meey</button></div>${body}`);
  const B = $("shB");
  B.querySelectorAll("[data-ms]").forEach(b => b.onclick = () => openMissions(b.dataset.ms));
  const ck = $("ck"); if (ck) ck.onclick = checkIn;
  B.querySelectorAll("[data-t]").forEach(b => b.onclick = () => { const t = dailyTasks().find(x => x.id === b.dataset.t); S.day.tasks.push(t.id); giveR(t.r); save(); toast("Đã nhận thưởng!"); refreshAll(); openMissions(); });
  const qs = $("qs"); if (qs) qs.onclick = askQuiz;
  B.querySelectorAll("[data-mk]").forEach(b => b.onclick = () => readMarket(+b.dataset.mk));
  B.querySelectorAll("[data-b]").forEach(b => b.onclick = () => { const t = meeyTasks().find(x => x.id === b.dataset.b); Bridge.post("open_feature", { task: t.id }); S.day.tasks.push(t.id); giveR(t.r); if (t.id === "m1") S.investor = true; save(); refreshAll();
    if (t.id === "m1") { closeSheet(); modal("gold", "Chào mừng nhà đầu tư Meey!", "Bạn nhận 3 thuốc tăng trưởng và mở khoá <b>Cây Vàng Meey</b> — lộc giá trị gấp 2.2 lần.", [["boost", 3]], "Trồng Cây Vàng", () => openShop("seeds"), null, "vio"); confetti(); } else { toast("Hoàn thành nhiệm vụ!"); openMissions(); } });
}
function meeyTasks() { return [
  { id: "m1", ic: "chart", t: "Đầu tư / tích lũy cùng Meey", s: "Nhận 3 thuốc + mở khoá Cây Vàng Meey", r: ["boost", 3] }, { id: "m2", ic: "meey", t: "Thanh toán hóa đơn qua Meey", s: "Điện, nước, internet…", r: ["fert", 2] },
  { id: "m3", ic: "house", t: "Định giá nhà đất trên Meey", s: "Thử công cụ tra cứu giá BĐS", r: ["water", 5] }, { id: "m4", ic: "shield", t: "Hoàn thiện hồ sơ eKYC", s: "Bảo mật tài khoản của bạn", r: ["coins", 150] },
  { id: "m5", ic: "friends", t: "Mời bạn mới tham gia", s: "Bạn bè nhận hạt giống Mai Vàng", r: ["boost", 1] }]; }
function refreshAll() { renderHUD(); renderDock(); buildBubbles(); }
function checkIn() {
  if (S.lastCheck === TODAY) return; const y = VN(Date.now() - DAY).key; S.streak = S.lastCheck === y ? S.streak + 1 : 1; S.lastCheck = TODAY;
  const i = (S.streak - 1) % 7, g = STREAK_G[i];
  if (!g) { [["coins", 300], ["water", 10], ["fert", 3], ["boost", 1]].forEach(giveR); save(); closeSheet(); modal("gift", "Rương 7 ngày!", "Cảm ơn bạn đã chăm vườn đều đặn cùng Meey Finance.", [["coins", 300], ["water", 10], ["fert", 3], ["boost", 1]], "Nhận quà", null, null, "gold"); confetti(); }
  else { giveR(g); save(); toast(`Điểm danh ngày ${i + 1}!`); openMissions(); }
  refreshAll();
}
function askQuiz() {
  const ids = todaysQuiz(), n = S.day.quiz.length; if (n >= ids.length) return openMissions("quiz");
  const [q, opts, ans, ex] = QUIZ[ids[n]];
  openSheet("bulb", `Câu ${n + 1}/5`, `<div class="card"><p style="margin:0;font:800 18px/1.4 var(--fd);color:var(--navy)">${q}</p></div>${opts.map((o, i) => `<button class="opt" data-o="${i}">${String.fromCharCode(65 + i)}. ${o}</button>`).join("")}<div id="qEx"></div>`);
  $("shB").querySelectorAll("[data-o]").forEach(b => b.onclick = () => {
    if (S.day.quiz.length > n) return; const pick = +b.dataset.o, ok = pick === ans;
    S.day.quiz.push({ q: ids[n], ok }); if (ok) { S.coins += 20; S.inv.water += 1; S.weekPts += 5; }
    const all = S.day.quiz.length === 5 && S.day.quiz.every(x => x.ok); if (all) { S.inv.boost++; confetti(); } save();
    $("shB").querySelectorAll("[data-o]").forEach(x => { const i = +x.dataset.o; if (i === ans) x.classList.add("ok"); else if (i === pick) x.classList.add("no"); });
    $("qEx").innerHTML = `<div class="explain"><b>${ok ? "Chính xác! +20 xu, +1 nước" : "Chưa đúng rồi"}</b><br>${ex}</div><button class="btn" id="qN">${n + 1 < 5 ? "Câu tiếp theo" : all ? "Hoàn thành · +1 thuốc tăng trưởng" : "Hoàn thành"}</button>`;
    vib(ok ? 20 : [40, 30, 40]); $("qN").onclick = () => { refreshAll(); n + 1 < 5 ? askQuiz() : openMissions("quiz"); };
  });
}
function readMarket(i) {
  const m = MARKET[i], done = S.day.read.includes(i), CI = ["meey", "chart", "house", "gold", "house", "chart"];
  openSheet(CI[i], m.t, `<div class="card"><ul class="read">${m.b.map(x => `<li>${x}</li>`).join("")}</ul></div>
    <div class="card"><p style="margin:0 0 10px;font:800 16px var(--fd);color:var(--navy)">${m.q[0]}</p>${m.q[1].map((o, k) => `<button class="opt" data-mo="${k}" style="background:var(--soft)">${o}</button>`).join("")}<div id="mEx"></div></div>
    <p class="sub" style="text-align:center">Nội dung giáo dục, không phải lời khuyên đầu tư.</p>`);
  $("shB").querySelectorAll("[data-mo]").forEach(b => b.onclick = () => {
    const k = +b.dataset.mo, ok = k === m.q[2];
    $("shB").querySelectorAll("[data-mo]").forEach(x => { const j = +x.dataset.mo; if (j === m.q[2]) x.classList.add("ok"); else if (j === k) x.classList.add("no"); });
    if (ok && !done && !S.day.read.includes(i)) { S.day.read.push(i); giveR(m.r); S.weekPts += 5; save(); refreshAll(); $("mEx").innerHTML = `<div class="explain">Chính xác! Bạn nhận ${rTx(m.r)}</div><button class="btn" id="mB">Về danh sách bài</button>`; $("mB").onclick = () => openMissions("market"); }
    else $("mEx").innerHTML = `<div class="explain">${ok ? "Bạn đã nhận thưởng bài này hôm nay." : "Chưa đúng — đọc lại bài và thử lại nhé!"}</div>`;
  });
}

/* ---------- Bảng điều khiển demo ---------- */
function openDemo() {
  openSheet("gear", "Điều khiển demo", `<p class="sub" style="margin:0 0 12px">Dùng khi trình bày: đổi giờ, thời tiết, tình huống… (chỉ có trong bản demo)</p>
    <div class="card"><div class="h">Giờ trong ngày <span class="n" id="dHv">${DEMO.h == null ? "Thực tế (GMT+7)" : pad(DEMO.h) + ":30"}</span></div><input type="range" min="-1" max="23" value="${DEMO.h == null ? -1 : DEMO.h}" id="dH"></div>
    <div class="card"><div class="h">Thời tiết</div><div class="demo-row"><button data-dw="" class="${!DEMO.w ? "on" : ""}">Thực tế</button>${Object.keys(WX).map(k => `<button data-dw="${k}" class="${DEMO.w === k ? "on" : ""}">${WX[k].n}</button>`).join("")}</div></div>
    <div class="card"><div class="h">Vườn</div><div class="demo-row"><button id="dSample">Vườn mẫu đầy đủ</button><button id="dWilt">Làm héo cây</button><button id="dSkip">Tua nhanh 6 giờ</button><button id="dRich">+5.000 xu & vật phẩm</button><button id="dReset" style="color:var(--red)">Chơi lại từ đầu</button></div></div>
    <div class="card"><div class="h">Giải đấu</div><div class="demo-row"><button id="dUp">Vào khu thăng hạng</button><button id="dSafe">Về khu an toàn</button><button id="dDown">Rơi vào khu nguy hiểm</button><button id="dWU">Hết tuần: thăng hạng</button><button id="dWD">Hết tuần: xuống hạng</button></div></div>`);
  $("dH").oninput = e => { const v = +e.target.value; DEMO.h = v < 0 ? null : v; $("dHv").textContent = v < 0 ? "Thực tế (GMT+7)" : pad(v) + ":30"; LS.set("demo", DEMO); setEnv(true); renderHUD(); };
  $("shB").querySelectorAll("[data-dw]").forEach(b => b.onclick = () => { DEMO.w = b.dataset.dw || null; LS.set("demo", DEMO); $("shB").querySelectorAll("[data-dw]").forEach(x => x.classList.toggle("on", x === b)); setEnv(true); renderHUD(); });
  $("dSample").onclick = () => { sampleGarden(); closeSheet(); refresh(); toast("Đã tạo vườn mẫu"); };
  $("dWilt").onclick = () => { S.trees.forEach((t, i) => t.water = i % 2 ? 22 : 6); save(); closeSheet(); refresh(); toast("Đã giả lập 1 ngày không tưới"); };
  $("dSkip").onclick = () => { const now = Date.now(); S.trees.forEach(t => simulate(t, now - 6 * HOUR, now)); save(); closeSheet(); refresh(); flushLevelUps(); toast("Đã tua nhanh 6 giờ"); };
  $("dRich").onclick = () => { S.coins += 5000; S.inv.water += 20; S.inv.fert += 5; S.inv.boost += 3; save(); refreshAll(); toast("Đã thêm tài nguyên"); };
  $("dReset").onclick = () => { if (!confirm("Xoá toàn bộ tiến trình demo?")) return; S = DEF(); DEMO = { h: null, w: null }; LS.set("demo", DEMO); save(); selTree = null; closeSheet(); setEnv(true); refresh(); camReset(); };
  $("dUp").onclick = () => { closeSheet(); demoLeague("up"); }; $("dSafe").onclick = () => { closeSheet(); demoLeague("safe"); }; $("dDown").onclick = () => { closeSheet(); demoLeague("down"); };
  $("dWU").onclick = () => { closeSheet(); showWeekResult("up"); }; $("dWD").onclick = () => { closeSheet(); showWeekResult("down"); };
}
function sampleGarden() {
  S.plots = [0, 1, 2, 3, 4, 5]; S.owned = Object.keys(SPECIES); S.investor = true;
  S.trees = [newTree(1, "kimtien", 4, 1350, 88), newTree(2, "mai", 3, 950, 70), newTree(3, "dao", 5, 700, 26), newTree(4, "tung", 1, 520, 80), newTree(5, "vang", 0, 380, 9)];
  S.trees.forEach(t => { const m = MAXF(levelOf(t.xp)); for (let i = 0; i < Math.ceil(m * .7); i++) addFruit(t); t.nutri = 55 + Math.random() * 40; });
  S.trees[0].boost = Date.now() + 90 * 60000; S.nextId = 6; S.lastSim = Date.now(); save();
}

/* ---------- Nút HUD ---------- */
$("bShop").onclick = () => openShop(); $("bTask").onclick = () => openMissions(); $("bLeague").onclick = () => openLeague(); $("bFriends").onclick = openFriends;
$("bGame").onclick = () => openArcade(); $("btnDemo").onclick = openDemo; $("pcard").onclick = () => openLeague();
$("chipCoin").onclick = () => openShop();

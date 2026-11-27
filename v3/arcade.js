"use strict";
/* =====================================================================
   HỨNG TIỀN — mini game canvas (đồ họa đồng bộ phong cách v3)
   ===================================================================== */
const CH = [
  { ic: "lixi", name: "Mưa Lì Xì", desc: "Lì xì rơi gấp 3 lần", lixi: 3 }, { ic: "gold", name: "Săn Vàng", desc: "Thỏi vàng x3 điểm", gold: true },
  { ic: "boost", name: "Tốc Độ", desc: "Mọi thứ rơi nhanh gấp đôi", speed: 1.8 }, { ic: "warn", name: "Bãi Mìn", desc: "Chỉ 1 mạng, bom dày đặc", lives: 1, bomb: 2.2 },
  { ic: "fire", name: "Combo Master", desc: "Hệ số combo tối đa x5", comboX: true }, { ic: "wind", name: "Gió Lốc", desc: "Tiền bay ngang khó đoán", wind: true },
  { ic: "star", name: "Khổng Lồ", desc: "Vật phẩm to, rơi rất nhanh", size: 1.5, speed: 1.4 }
];
const chal = CH[VN().dow];
const IT = { coin: { p: 10, w: 34, good: 1, n: "Xu", d: "+10" }, bill: { p: 20, w: 26, good: 1, n: "Tiền giấy", d: "+20" }, bag: { p: 50, w: 10, good: 1, n: "Thỏi vàng", d: "+50" }, lixi: { p: 0, w: 8, good: 1, rnd: 1, n: "Lì xì", d: "+10~80" },
  bomb: { w: 12, bad: "bomb", n: "Bom", d: "−1 mạng" }, fake: { p: -20, w: 8, bad: "fake", n: "Hóa đơn", d: "−20" }, magnet: { w: 1.2, pw: "magnet", n: "Nam châm", d: "Hút tiền" }, x2: { w: 1.2, pw: "x2", n: "Nhân đôi", d: "x2 điểm" }, shield: { w: 1, pw: "shield", n: "Khiên", d: "Đỡ 1 bom" } };
function sprite(kind, S0) {
  const c = document.createElement("canvas"), d = 2; c.width = c.height = S0 * d; const x = c.getContext("2d"); x.scale(d, d); x.translate(S0 / 2, S0 / 2); const r = S0 * .4;
  const rr = (X, Y, W, H, R) => { x.beginPath(); x.moveTo(X + R, Y); x.arcTo(X + W, Y, X + W, Y + H, R); x.arcTo(X + W, Y + H, X, Y + H, R); x.arcTo(X, Y + H, X, Y, R); x.arcTo(X, Y, X + W, Y, R); x.closePath(); };
  const base = (fn, dy) => { x.save(); x.translate(0, dy); fn(); x.restore(); };
  if (kind === "coin") { x.fillStyle = "#D98C00"; x.beginPath(); x.arc(0, r * .12, r, 0, 7); x.fill(); x.fillStyle = "#FFC72C"; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); x.fillStyle = "#FFDB6E"; x.beginPath(); x.arc(0, 0, r * .7, 0, 7); x.fill(); x.fillStyle = "#B86E00"; x.font = `900 ${r * .95}px sans-serif`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("₫", 0, 1); x.fillStyle = "rgba(255,255,255,.7)"; x.beginPath(); x.arc(-r * .45, -r * .45, r * .16, 0, 7); x.fill(); }
  if (kind === "bill") { x.rotate(-.15); x.fillStyle = "#167E66"; rr(-r * 1.1, -r * .55, r * 2.2, r * 1.2, 5); x.fill(); x.fillStyle = "#3BC4A6"; rr(-r * 1.1, -r * .65, r * 2.2, r * 1.2, 5); x.fill(); x.strokeStyle = "rgba(255,255,255,.65)"; x.lineWidth = 1.4; rr(-r * .95, -r * .5, r * 1.9, r * .9, 3); x.stroke(); x.fillStyle = "#fff"; x.beginPath(); x.arc(0, -r * .05, r * .3, 0, 7); x.fill(); x.fillStyle = "#167E66"; x.font = `900 ${r * .4}px sans-serif`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("₫", 0, -r * .04); }
  if (kind === "bag") { x.fillStyle = "#D69A10"; x.beginPath(); x.moveTo(-r * 1.05, r * .62); x.lineTo(-r * .65, -r * .38); x.lineTo(r * .65, -r * .38); x.lineTo(r * 1.05, r * .62); x.fill(); x.fillStyle = "#FFC72C"; x.beginPath(); x.moveTo(-r * 1.05, r * .5); x.lineTo(-r * .65, -r * .5); x.lineTo(r * .65, -r * .5); x.lineTo(r * 1.05, r * .5); x.fill(); x.fillStyle = "rgba(255,255,255,.75)"; x.fillRect(-r * .5, -r * .38, r * .7, r * .12); x.fillStyle = "#A36A00"; x.font = `900 ${r * .4}px sans-serif`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("999.9", 0, r * .14); }
  if (kind === "lixi") { x.fillStyle = "#B81A33"; rr(-r * .7, -r * .85, r * 1.4, r * 1.9, 5); x.fill(); x.fillStyle = "#F0384F"; rr(-r * .7, -r * .95, r * 1.4, r * 1.85, 5); x.fill(); x.strokeStyle = "#FFC72C"; x.lineWidth = 2; x.beginPath(); x.moveTo(-r * .7, -r * .5); x.lineTo(0, -r * .05); x.lineTo(r * .7, -r * .5); x.stroke(); x.fillStyle = "#FFC72C"; x.beginPath(); x.arc(0, r * .35, r * .3, 0, 7); x.fill(); }
  if (kind === "bomb") { x.fillStyle = "#0E1A33"; x.beginPath(); x.arc(0, r * .2, r * .85, 0, 7); x.fill(); x.fillStyle = "#2B3B5E"; x.beginPath(); x.arc(0, r * .1, r * .85, 0, 7); x.fill(); x.fillStyle = "#4A5D85"; x.fillRect(-r * .22, -r * .95, r * .44, r * .3); x.strokeStyle = "#A9763F"; x.lineWidth = 2.4; x.beginPath(); x.moveTo(0, -r * .95); x.quadraticCurveTo(r * .3, -r * 1.25, r * .55, -r * 1.08); x.stroke(); x.fillStyle = "#FF8A3D"; x.beginPath(); x.arc(r * .58, -r * 1.08, r * .18, 0, 7); x.fill(); x.fillStyle = "#FFE08A"; x.beginPath(); x.arc(r * .58, -r * 1.08, r * .08, 0, 7); x.fill(); x.fillStyle = "rgba(255,255,255,.4)"; x.beginPath(); x.ellipse(-r * .35, -r * .15, r * .2, r * .11, -.6, 0, 7); x.fill(); }
  if (kind === "fake") { x.rotate(.2); x.fillStyle = "#C9D3E2"; rr(-r * .8, -r * .9, r * 1.6, r * 2, 4); x.fill(); x.fillStyle = "#F1F4F9"; rr(-r * .8, -r, r * 1.6, r * 1.95, 4); x.fill(); x.strokeStyle = "#C2CCDB"; x.lineWidth = 1.4; for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(-r * .5, -r * .55 + i * r * .35); x.lineTo(r * .5, -r * .55 + i * r * .35); x.stroke(); } x.strokeStyle = "#F0506E"; x.lineWidth = 3.4; x.lineCap = "round"; x.beginPath(); x.moveTo(-r * .45, -r * .45); x.lineTo(r * .45, r * .45); x.moveTo(r * .45, -r * .45); x.lineTo(-r * .45, r * .45); x.stroke(); }
  if (kind === "magnet") { x.lineWidth = r * .55; x.strokeStyle = "#C8304E"; x.beginPath(); x.arc(0, r * .05, r * .6, Math.PI, 0); x.stroke(); x.strokeStyle = "#F0506E"; x.beginPath(); x.arc(0, -r * .05, r * .6, Math.PI, 0); x.stroke(); x.fillStyle = "#F0506E"; x.fillRect(-r * .88, -r * .1, r * .55, r * .55); x.fillRect(r * .33, -r * .1, r * .55, r * .55); x.fillStyle = "#E4EBF5"; x.fillRect(-r * .88, r * .45, r * .55, r * .35); x.fillRect(r * .33, r * .45, r * .55, r * .35); }
  if (kind === "x2") { x.fillStyle = "#5A3FD6"; x.beginPath(); x.arc(0, r * .12, r, 0, 7); x.fill(); x.fillStyle = "#8166FF"; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); x.fillStyle = "#FFD23F"; x.beginPath(); x.moveTo(r * .1, -r * .7); x.lineTo(-r * .4, r * .1); x.lineTo(-r * .02, r * .1); x.lineTo(-r * .15, r * .7); x.lineTo(r * .4, -r * .12); x.lineTo(r * .02, -r * .12); x.closePath(); x.fill(); }
  if (kind === "shield") { x.fillStyle = "#2C8C3C"; x.beginPath(); x.moveTo(0, -r * .9); x.lineTo(r * .85, -r * .5); x.quadraticCurveTo(r * .8, r * .65, 0, r * 1.1); x.quadraticCurveTo(-r * .8, r * .65, -r * .85, -r * .5); x.closePath(); x.fill(); x.fillStyle = "#3FAE49"; x.beginPath(); x.moveTo(0, -r); x.lineTo(r * .85, -r * .6); x.quadraticCurveTo(r * .8, r * .55, 0, r); x.quadraticCurveTo(-r * .8, r * .55, -r * .85, -r * .6); x.closePath(); x.fill(); x.strokeStyle = "#fff"; x.lineWidth = r * .18; x.lineCap = "round"; x.lineJoin = "round"; x.beginPath(); x.moveTo(-r * .35, 0); x.lineTo(-r * .05, r * .3); x.lineTo(r * .4, -r * .25); x.stroke(); }
  return c;
}
const SZ = 50 * (chal.size || 1), SPR = {}; Object.keys(IT).forEach(k => SPR[k] = sprite(k, SZ));

function openArcade() {
  closeSheet();
  openSheet("game", "Hứng Tiền", `<div class="ghero"><canvas id="heroCv"></canvas><h4>Hứng Tiền</h4><p>60 giây · Hứng lộc rơi bằng ví Meey, né bom và hóa đơn</p>
      <div class="chal">${ic(chal.ic, 40)}<div><b>Thử thách hôm nay: ${chal.name}</b><small>${chal.desc} · cùng một màn cho mọi người</small></div></div><button class="btn gold" id="aPlay">Chơi ngay</button></div>
    <div class="grid3" style="margin-bottom:12px"><div class="kv"><b>${fmt(S.day.best)}</b><small>Kỷ lục hôm nay</small></div><div class="kv"><b>${S.day.plays}</b><small>Lượt chơi</small></div><div class="kv"><b>${S.day.earnWater}</b><small>Nước đã nhận</small></div></div>
    <div class="card"><div class="h">Vật phẩm</div><div class="legend">${Object.keys(IT).map(k => `<div class="li"><canvas data-spr="${k}" width="80" height="80"></canvas><b>${IT[k].n}</b>${IT[k].d}</div>`).join("")}</div></div>
    <div class="card"><div class="h">Phần thưởng</div><div class="item"><span class="av" style="background:#E2EEFF">${ic("drop", 30)}</span><div class="tx"><b>Mỗi 200 điểm → 1 nước</b><small>Tối thiểu 1 nước mỗi ván</small></div></div>
      <div class="item"><span class="av" style="background:var(--blue-l)">${ic("trophy", 30)}</span><div class="tx"><b>Mỗi 20 điểm → 1 điểm giải đấu</b><small>Cộng vào bảng xếp hạng tuần</small></div></div>
      <div class="item"><span class="av" style="background:#FFF3D1">${ic("star", 30)}</span><div class="tx"><b>3 sao (≥ 2.000 điểm)</b><small>Thưởng thêm 1 thuốc tăng trưởng</small></div></div></div>`);
  $("shB").querySelectorAll("[data-spr]").forEach(c => c.getContext("2d").drawImage(sprite(c.dataset.spr, 40), 0, 0, 80, 80));
  $("aPlay").onclick = () => { closeSheet(); startGame(); };
  heroAnim();
}
function heroAnim() { const c = $("heroCv"); if (!c) return; const x = c.getContext("2d"), r = c.getBoundingClientRect(); c.width = r.width; c.height = r.height; const it = Array.from({ length: 14 }, (_, i) => ({ k: ["coin", "bill", "bag", "lixi"][i % 4], x: Math.random() * r.width, y: Math.random() * r.height, v: 20 + Math.random() * 30, a: Math.random() * 6 }));
  let lt = performance.now(); const f = t => { if (!document.body.contains(c)) return; const dt = Math.min(.05, (t - lt) / 1000); lt = t; x.clearRect(0, 0, c.width, c.height); it.forEach(o => { o.y += o.v * dt; o.a += dt; if (o.y > c.height + 30) { o.y = -30; o.x = Math.random() * c.width; } x.save(); x.translate(o.x, o.y); x.rotate(Math.sin(o.a) * .4); x.drawImage(SPR[o.k], -16, -16, 32, 32); x.restore(); }); requestAnimationFrame(f); }; requestAnimationFrame(f); }

const cv = $("cv"), ctx = cv.getContext("2d"); let AW = 0, AH = 0, G = null, araf = 0, alast = 0, ABG = null;
function aResize() { const d = Math.min(devicePixelRatio || 1, 2); AW = innerWidth; AH = innerHeight; cv.width = AW * d; cv.height = AH * d; ctx.setTransform(d, 0, 0, d, 0, 0); ABG = null; if (G && !G.over) draw(); }
addEventListener("resize", aResize); aResize();
function skyFor(h, wk) { let c = h < 5 || h >= 19.5 ? ["#0B1A3F", "#1C3570", "#2A4C8E"] : h < 6.5 ? ["#5B6FB8", "#F7A98B", "#FFD9B8"] : h < 16.5 ? ["#5AA8FF", "#9CCBFF", "#DCEEFF"] : h < 18 ? ["#4E7FD8", "#FFB27A", "#FFE1B5"] : ["#2B2E6E", "#8F5A9E", "#F49A7A"]; if (wk === "rain") c = c.map(v => mixHex(v, "#7A8699", .45)); return c; }
function buildBG() {
  const h = hourOf(Date.now()), wk = weatherAt(Date.now()), sky = skyFor(h, wk), night = isNight(h);
  const c = document.createElement("canvas"); c.width = AW; c.height = AH; const x = c.getContext("2d");
  const g = x.createLinearGradient(0, 0, 0, AH); g.addColorStop(0, sky[0]); g.addColorStop(.6, sky[1]); g.addColorStop(1, sky[2]); x.fillStyle = g; x.fillRect(0, 0, AW, AH);
  if (night) { const r = rng(4); x.fillStyle = "#fff"; for (let i = 0; i < 60; i++) { x.globalAlpha = .3 + r() * .7; x.beginPath(); x.arc(r() * AW, r() * AH * .6, .9, 0, 7); x.fill(); } x.globalAlpha = 1; x.fillStyle = "#FFE9A8"; x.beginPath(); x.arc(AW * .8, AH * .13, 22, 0, 7); x.fill(); x.fillStyle = sky[0]; x.beginPath(); x.arc(AW * .8 + 9, AH * .13 - 6, 19, 0, 7); x.fill(); }
  else { const rg = x.createRadialGradient(AW * .82, AH * .12, 5, AW * .82, AH * .12, 100); rg.addColorStop(0, "rgba(255,240,180,.95)"); rg.addColorStop(1, "rgba(255,240,180,0)"); x.fillStyle = rg; x.fillRect(0, 0, AW, AH * .4); x.fillStyle = "#FFD23F"; x.beginPath(); x.arc(AW * .82, AH * .12, 28, 0, 7); x.fill(); }
  const r = rng(12), base = AH - 70;
  // đồi xanh bo tròn kiểu đồ chơi + cây tròn
  [[.0, "#7FCB5A", 150], [.5, "#6BBE4C", 110]].forEach(([o, col, hh], li) => { x.fillStyle = col; x.beginPath(); x.moveTo(0, AH); for (let px = 0; px <= AW + 40; px += 40) x.lineTo(px, base - hh + Math.sin(px / 90 + li * 2) * 22 + li * 40); x.lineTo(AW, AH); x.fill(); });
  for (let i = 0; i < 7; i++) { const tx = r() * AW, ty = base - 70 + r() * 40, s = .6 + r() * .6; x.fillStyle = "#8E5F3A"; x.fillRect(tx - 4 * s, ty, 8 * s, 30 * s); [["#3E9B40", 0, 0, 26], ["#4FB24A", -12, 6, 16], ["#4FB24A", 12, 6, 16], ["#9BE070", -6, -10, 9]].forEach(([cc, dx, dy, rr2]) => { x.fillStyle = cc; x.beginPath(); x.arc(tx + dx * s, ty + dy * s - 6 * s, rr2 * s, 0, 7); x.fill(); }); }
  const gg = x.createLinearGradient(0, base, 0, AH); gg.addColorStop(0, "#95D862"); gg.addColorStop(1, "#5FAE45"); x.fillStyle = gg; x.fillRect(0, base, AW, 70);
  for (let px = 0; px < AW; px += 34) { x.fillStyle = (px / 34) % 2 ? "#87CD57" : "#95D862"; x.fillRect(px, base, 34, 18); }
  if (night) { x.fillStyle = "rgba(11,26,63,.32)"; x.fillRect(0, 0, AW, AH); }
  return c;
}
function startGame() {
  const w = {}; for (const k in IT) w[k] = IT[k].w; if (chal.lixi) w.lixi *= 3; if (chal.bomb) w.bomb *= chal.bomb; if (chal.gold) w.bag *= 2.5;
  const lives = chal.lives || 3; ABG = buildBG(); W3.paused = true;
  G = { r: rng(daySeed), w, t: 60, sc: 0, cb: 0, mcb: 0, lives, ml: lives, items: [], fx: [], pt: [], sp: .6, el: 0, px: AW / 2, tx: AW / 2, mag: 0, x2: 0, sh: 0, shake: 0, flash: 0, sq: 0, pause: false, over: false, cd: 3.2, caught: 0,
    clouds: Array.from({ length: 4 }, (_, i) => ({ x: Math.random() * AW, y: 80 + i * 70, s: .6 + Math.random() * .6, v: 8 + Math.random() * 12 })) };
  $("arcade").classList.add("on"); alast = performance.now(); cancelAnimationFrame(araf); araf = requestAnimationFrame(aloop);
}
function pickIt() { let s = 0; for (const k in G.w) s += G.w[k]; let x = G.r() * s; for (const k in G.w) { x -= G.w[k]; if (x <= 0) return k; } return "coin"; }
function bk() { const bw = Math.min(136, AW * .32); return { x: G.px - bw / 2, y: AH - 140, w: bw, h: 64 }; }
const mult = () => Math.min(chal.comboX ? 5 : 3, 1 + Math.floor(G.cb / 5) * (chal.comboX ? 1 : .5));
function gfx(x, y, t, c) { G.fx.push({ x, y, t, c, l: 1 }); }
function burst(x, y, col, n) { for (let i = 0; i < (n || 10); i++) { const a = Math.random() * 6.28, v = 60 + Math.random() * 150; G.pt.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 70, l: .7 + Math.random() * .4, c: col, s: 2.5 + Math.random() * 3 }); } }
function hit(it) {
  const t = it.t; G.sq = .15;
  if (t.pw) { if (t.pw === "magnet") G.mag = 6; if (t.pw === "x2") G.x2 = 7; if (t.pw === "shield") G.sh = 1; gfx(it.x, it.y, { magnet: "Nam châm!", x2: "x2 điểm!", shield: "Khiên!" }[t.pw], "#fff"); burst(it.x, it.y, "#B9A8FF", 16); return; }
  if (t.bad === "bomb") { if (G.sh) { G.sh = 0; gfx(it.x, it.y, "Khiên đỡ!", "#fff"); burst(it.x, it.y, "#7FD08A", 16); return; } G.lives--; G.cb = 0; G.shake = .4; G.flash = .35; vib([50, 30, 50]); gfx(it.x, it.y, "−1 mạng", "#FFB3C0"); burst(it.x, it.y, "#FF8A3D", 24); if (G.lives <= 0) aEnd(); return; }
  if (t.bad === "fake") { G.sc = Math.max(0, G.sc - 20); G.cb = 0; gfx(it.x, it.y, "−20", "#FFB3C0"); burst(it.x, it.y, "#C2CCDB", 8); return; }
  let p = t.rnd ? 10 + Math.floor(G.r() * 8) * 10 : t.p; if (chal.gold) p = it.k === "bag" ? p * 3 : it.k === "lixi" ? p : Math.round(p / 2);
  if (p > 0) { G.cb++; G.mcb = Math.max(G.mcb, G.cb); G.caught++; }
  p = Math.round(p * mult() * (G.x2 > 0 ? 2 : 1)); G.sc += p; gfx(it.x, it.y, "+" + p, p >= 50 ? "#FFE08A" : "#fff"); burst(it.x, it.y, it.k === "lixi" ? "#FF6B7F" : it.k === "bill" ? "#5AD1C4" : "#FFD23F", 12);
}
function aUpdate(dt) {
  G.clouds.forEach(c => { c.x += c.v * dt; if (c.x > AW + 90) c.x = -90; });
  if (G.cd > 0) { G.cd -= dt; return; }
  G.el += dt; G.t -= dt; if (G.t <= 0) { G.t = 0; return aEnd(); }
  G.mag = Math.max(0, G.mag - dt); G.x2 = Math.max(0, G.x2 - dt); G.shake = Math.max(0, G.shake - dt); G.flash = Math.max(0, G.flash - dt); G.sq = Math.max(0, G.sq - dt);
  G.px += (G.tx - G.px) * Math.min(1, dt * 18); G.sp -= dt;
  if (G.sp <= 0) { const k = pickIt(); G.items.push({ k, t: IT[k], x: 30 + G.r() * (AW - 60), y: -SZ, vy: (150 + G.el * 4 + G.r() * 90) * (chal.speed || 1), vx: 0, a: G.r() * 6, ph: G.r() * 6 }); G.sp = Math.max(.22, .62 - G.el * .006) / Math.sqrt(chal.speed || 1); }
  const b = bk(), bc = b.x + b.w / 2;
  for (let i = G.items.length - 1; i >= 0; i--) {
    const it = G.items[i];
    if (chal.wind) it.vx = Math.sin(G.el * 1.3 + it.ph) * 140;
    if (G.mag > 0 && it.t.good && it.y > AH * .25) it.vx = (bc - it.x) * 4;
    it.x = clamp(it.x + it.vx * dt, 16, AW - 16); it.y += it.vy * dt; it.a += dt;
    const hh = SZ * .4;
    if (it.y + hh > b.y && it.y - hh < b.y + b.h * .6 && it.x > b.x - hh * .5 && it.x < b.x + b.w + hh * .5) { G.items.splice(i, 1); hit(it); if (G.over) return; continue; }
    if (it.y - SZ > AH) { if (it.t.good && !it.t.pw) G.cb = 0; G.items.splice(i, 1); }
  }
  for (let i = G.fx.length - 1; i >= 0; i--) { const f = G.fx[i]; f.l -= dt * 1.3; f.y -= 55 * dt; if (f.l <= 0) G.fx.splice(i, 1); }
  for (let i = G.pt.length - 1; i >= 0; i--) { const p = G.pt[i]; p.l -= dt; p.vy += 320 * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.l <= 0) G.pt.splice(i, 1); }
}
function draw() {
  if (!ABG) ABG = buildBG();
  ctx.save(); if (G.shake > 0) ctx.translate((Math.random() - .5) * 16 * G.shake, (Math.random() - .5) * 16 * G.shake);
  ctx.drawImage(ABG, 0, 0, AW, AH);
  ctx.fillStyle = "rgba(255,255,255,.92)"; G.clouds.forEach(c => { ctx.save(); ctx.translate(c.x, c.y); ctx.scale(c.s, c.s); ctx.beginPath(); ctx.ellipse(0, 0, 50, 16, 0, 0, 7); ctx.ellipse(-18, -10, 24, 17, 0, 0, 7); ctx.ellipse(18, -13, 28, 20, 0, 0, 7); ctx.fill(); ctx.restore(); });
  for (const it of G.items) { ctx.save(); ctx.translate(it.x, it.y); ctx.rotate(Math.sin(it.a * 2) * .3); ctx.drawImage(SPR[it.k], -SZ / 2, -SZ / 2, SZ, SZ); ctx.restore(); }
  const b = bk(), cx = b.x + b.w / 2;
  if (G.mag > 0) { ctx.strokeStyle = "rgba(240,80,110,.55)"; ctx.lineWidth = 4; for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.arc(cx, b.y + 20, 74 + i * 24 + Math.sin(G.el * 8 + i) * 6, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); } }
  if (G.sh) { ctx.strokeStyle = "rgba(63,174,73,.9)"; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(cx, b.y + 30, b.w / 2 + 16, 50, 0, 0, 7); ctx.stroke(); ctx.fillStyle = "rgba(127,208,138,.15)"; ctx.fill(); }
  const sq = G.sq > 0 ? 1 + Math.sin(G.sq / .15 * Math.PI) * .09 : 1;
  ctx.save(); ctx.translate(cx, b.y + b.h); ctx.scale(sq, 2 - sq); ctx.translate(-cx, -(b.y + b.h));
  ctx.fillStyle = "rgba(18,40,80,.22)"; ctx.beginPath(); ctx.ellipse(cx, b.y + b.h + 10, b.w / 2, 8, 0, 0, 7); ctx.fill();
  const body = (dy, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(b.x, b.y + dy); ctx.lineTo(b.x + b.w, b.y + dy); ctx.quadraticCurveTo(b.x + b.w - 4, b.y + b.h + dy, b.x + b.w - 18, b.y + b.h + dy); ctx.lineTo(b.x + 18, b.y + b.h + dy); ctx.quadraticCurveTo(b.x + 4, b.y + b.h + dy, b.x, b.y + dy); ctx.fill(); };
  body(5, "#1F66CC"); body(0, "#3D95FF");
  ctx.fillStyle = "#123A73"; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(b.x - 7, b.y - 9, b.w + 14, 15, 8); else ctx.rect(b.x - 7, b.y - 9, b.w + 14, 15); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.fillRect(b.x + 16, b.y + 12, b.w - 32, 4);
  ctx.fillStyle = "#fff"; ctx.save(); ctx.translate(cx - 30, b.y + 22); ctx.scale(.45, .45); ctx.beginPath(); ctx.moveTo(20, 4); ctx.lineTo(35, 12); ctx.lineTo(5, 12); ctx.fill(); [[5, 13, 30, 3], [9, 18, 4, 12], [18, 18, 4, 12], [27, 18, 4, 12], [5, 32, 30, 3]].forEach(a => ctx.fillRect(...a)); ctx.restore();
  ctx.font = "800 17px 'Baloo 2',system-ui"; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText("MEEY", cx - 8, b.y + 31);
  ctx.restore();
  for (const p of G.pt) { ctx.globalAlpha = Math.max(0, p.l); ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  for (const f of G.fx) { ctx.globalAlpha = Math.max(0, f.l); ctx.font = "800 28px 'Baloo 2',system-ui"; ctx.lineWidth = 6; ctx.lineJoin = "round"; ctx.strokeStyle = "rgba(18,58,115,.6)"; ctx.strokeText(f.t, f.x, f.y); ctx.fillStyle = f.c; ctx.fillText(f.t, f.x, f.y); }
  ctx.globalAlpha = 1;
  ctx.fillStyle = "rgba(255,255,255,.4)"; ctx.fillRect(0, AH - 7, AW, 7); ctx.fillStyle = G.t < 10 ? "#F0506E" : "#3D95FF"; ctx.fillRect(0, AH - 7, AW * G.t / 60, 7);
  if (G.flash > 0) { ctx.fillStyle = `rgba(240,80,110,${G.flash * .8})`; ctx.fillRect(0, 0, AW, AH); }
  if (G.cd > 0) { const n = Math.ceil(G.cd - .2), txt = n > 0 ? String(n) : "Bắt đầu!", ph = G.cd % 1; ctx.fillStyle = "rgba(18,40,80,.35)"; ctx.fillRect(0, 0, AW, AH); ctx.save(); ctx.translate(AW / 2, AH / 2); ctx.scale(1 + ph * .5, 1 + ph * .5); ctx.font = `800 ${n > 0 ? 96 : 56}px 'Baloo 2',system-ui`; ctx.lineWidth = 10; ctx.lineJoin = "round"; ctx.strokeStyle = "#1F66CC"; ctx.strokeText(txt, 0, 0); ctx.fillStyle = "#fff"; ctx.fillText(txt, 0, 0); ctx.restore();
    ctx.font = "800 17px 'Baloo 2',system-ui"; ctx.fillStyle = "#fff"; ctx.fillText(`${chal.name} — ${chal.desc}`, AW / 2, AH / 2 + 86); ctx.font = "700 14px Nunito,system-ui"; ctx.fillText("Kéo ngón tay để di chuyển ví Meey", AW / 2, AH / 2 + 110); }
  if (G.pause) { ctx.fillStyle = "rgba(18,40,80,.6)"; ctx.fillRect(0, 0, AW, AH); ctx.fillStyle = "#fff"; ctx.font = "800 38px 'Baloo 2',system-ui"; ctx.fillText("Tạm dừng", AW / 2, AH / 2 - 10); ctx.font = "700 15px Nunito,system-ui"; ctx.fillText("Chạm để tiếp tục", AW / 2, AH / 2 + 28); }
  ctx.restore();
}
function ahud() {
  $("aScore").textContent = fmt(G.sc); $("aTime").textContent = Math.ceil(G.t) + "s";
  $("aLives").innerHTML = Array.from({ length: G.ml }, (_, i) => ic("heart", 22, i < G.lives ? "" : "off")).join("") + (G.sh ? ic("shield", 22) : "");
  $("aLives").querySelectorAll(".off").forEach(e => e.style.filter = "grayscale(1) opacity(.35)");
  const m = mult(); $("aCmb").style.width = ((G.cb % 5) / 5 * 100) + "%";
  $("aCombo").textContent = (G.cb >= 3 ? `Combo ${G.cb}${m > 1 ? " · x" + m : ""}` : "") + (G.x2 > 0 ? "  · x2 điểm" : "");
}
function aloop(t) { const dt = Math.min(.05, (t - alast) / 1000); alast = t; if (!G.pause && !G.over) aUpdate(dt); if (!G.over) { draw(); ahud(); araf = requestAnimationFrame(aloop); } }
function aEnd() {
  if (G.over) return; G.over = true; cancelAnimationFrame(araf);
  const water = Math.floor(G.sc / 200) + 1, pts = Math.floor(G.sc / 20), rec = G.sc > S.day.best, stars = G.sc >= 2000 ? 3 : G.sc >= 1000 ? 2 : G.sc >= 400 ? 1 : 0;
  S.inv.water += water; S.weekPts += pts; S.day.plays++; S.day.earnWater += water; S.day.best = Math.max(S.day.best, G.sc); if (stars === 3) S.inv.boost++; save();
  Bridge.post("game_over", { userId: user && user.id, score: G.sc, leaguePts: pts, date: TODAY });
  setTimeout(() => { $("arcade").classList.remove("on"); W3.paused = false; if (stars >= 2) confetti();
    modal(rec ? "trophy" : "coin", rec ? "Kỷ lục mới!" : "Hết lượt!", `<b>${fmt(G.sc)} điểm</b> · hứng ${G.caught} vật phẩm · combo cao nhất ${G.mcb}`, [["water", water]].concat(stars === 3 ? [["boost", 1]] : []), "Về vườn tưới cây", () => { refreshAll(); }, stars, "green");
    toast(`+${pts} điểm giải đấu tuần`); refreshAll(); }, 450);
}
const setT = x => { if (G) G.tx = clamp(x, 40, AW - 40); };
cv.addEventListener("pointerdown", e => { if (G && G.pause) { G.pause = false; alast = performance.now(); return; } setT(e.clientX); });
cv.addEventListener("pointermove", e => { if (e.pointerType === "mouse" || e.buttons) setT(e.clientX); });
$("aPause").addEventListener("pointerdown", e => { e.stopPropagation(); if (G && !G.over) { G.pause = !G.pause; alast = performance.now(); } });
addEventListener("keydown", e => { if (!G || G.over) return; if (e.key === "ArrowLeft") setT(G.tx - 60); if (e.key === "ArrowRight") setT(G.tx + 60); if (e.key === " ") G.pause = !G.pause; });
document.addEventListener("visibilitychange", () => { if (document.hidden && G && !G.over && G.cd <= 0) G.pause = true; });

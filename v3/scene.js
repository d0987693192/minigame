"use strict";
/* =====================================================================
   SCENE 3D — Three.js: vườn kiểu "cozy toy", ánh sáng theo giờ GMT+7
   ===================================================================== */
THREE.ColorManagement.legacyMode = false;
const W3 = { tweens: [], pick: [], plotG: [], trees: {}, t: 0, paused: false, viewer: false, sel: null, onPick: null, wind: .5, env: {} };
const MATS = {}, GEOS = {};
function M(c, o) { const k = c + JSON.stringify(o || {}); return MATS[k] || (MATS[k] = new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .8, metalness: 0 }, o))); }
function rboxGeo(w, h, d, r, seg) {
  seg = seg || 3; const k = [w, h, d, r, seg].join("|"); if (GEOS[k]) return GEOS[k];
  r = Math.max(.005, Math.min(r, w / 2 - .01, h / 2 - .01, d / 2 - .01));
  const iw = w - 2 * r, id = d - 2 * r, c = Math.max(0, Math.min(r * .8, iw / 2 - .001, id / 2 - .001)), s = new THREE.Shape(), x = -iw / 2, y = -id / 2;
  s.moveTo(x + c, y); s.lineTo(x + iw - c, y); s.quadraticCurveTo(x + iw, y, x + iw, y + c); s.lineTo(x + iw, y + id - c); s.quadraticCurveTo(x + iw, y + id, x + iw - c, y + id);
  s.lineTo(x + c, y + id); s.quadraticCurveTo(x, y + id, x, y + id - c); s.lineTo(x, y + c); s.quadraticCurveTo(x, y, x + c, y);
  const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(.001, h - 2 * r), bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelSegments: seg, curveSegments: seg + 1 });
  g.rotateX(-Math.PI / 2); g.center(); g.computeVertexNormals();
  return (GEOS[k] = g);
}
const SPH = new THREE.SphereGeometry(1, 18, 13), SPH_LO = new THREE.SphereGeometry(1, 10, 7);
function mesh(geo, mat, x, y, z, cast = true, recv = true) { const m = new THREE.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); m.castShadow = cast; m.receiveShadow = recv; return m; }
function rbox(w, h, d, r, mat, x, y, z) { return mesh(rboxGeo(w, h, d, r), mat, x, y, z); }
function sph(r, mat, x, y, z, sx = 1, sy = 1, sz = 1, lo) { const m = mesh(lo ? SPH_LO : SPH, mat, x, y, z); m.scale.set(r * sx, r * sy, r * sz); return m; }
function cylGeo(rt, rb, h, seg) { const k = "c" + [rt, rb, h, seg].join("|"); return GEOS[k] || (GEOS[k] = new THREE.CylinderGeometry(rt, rb, h, seg || 16)); }
function cyl(rt, rb, h, mat, x, y, z, seg) { return mesh(cylGeo(rt, rb, h, seg), mat, x, y, z); }
function tween(dur, fn, done, ease) { W3.tweens.push({ t: 0, dur, fn, done, ease: ease || (p => p) }); }
const EASE = { out: p => 1 - Math.pow(1 - p, 3), inOut: p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2, back: p => { const c = 1.7; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); }, elastic: p => p === 0 || p === 1 ? p : Math.pow(2, -10 * p) * Math.sin((p * 10 - .75) * 2.094) + 1 };
function textTex(draw, w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t; }

/* ---------------- KHỞI TẠO ---------------- */
function sceneInit(canvas) {
  const R = W3.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  R.outputEncoding = THREE.sRGBEncoding; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = .9;
  const sc = W3.scene = new THREE.Scene();
  sc.fog = new THREE.Fog(0xCDE8FF, 34, 70);
  W3.cam = new THREE.PerspectiveCamera(30, 1, .5, 200);
  W3.hemi = new THREE.HemisphereLight(0xEAF4FF, 0x6E9E4A, .9); sc.add(W3.hemi);
  const sun = W3.sun = new THREE.DirectionalLight(0xFFF4E0, 1.6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 1, far: 80 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03;
  sc.add(sun, sun.target);
  W3.amb = new THREE.AmbientLight(0xffffff, .12); sc.add(W3.amb);
  buildWorld(); buildMascot(); buildFx();
  W3.cam3 = { x: 0, z: .6, zoom: 1 }; W3.camT = { x: 0, z: .6, zoom: 1 };
  sceneResize(); addEventListener("resize", sceneResize);
  bindControls(canvas);
  setEnv(true);
  let last = performance.now();
  const loop = t => { requestAnimationFrame(loop); const dt = Math.min(.05, (t - last) / 1000); last = t; if (W3.paused || document.hidden) return; frame(dt); };
  requestAnimationFrame(loop);
}
function sceneResize() { const w = innerWidth, h = innerHeight; W3.r.setSize(w, h, false); W3.cam.aspect = w / h; W3.cam.updateProjectionMatrix(); }

/* ---------------- THẾ GIỚI ---------------- */
const isPath = (x, z) => (x >= 4 && x < 6 && z >= -5 && z < 10) || (z >= -6 && z < -4 && x >= 3 && x < 7);
function buildWorld() {
  const sc = W3.scene;
  // nền xa
  const far = mesh(new THREE.PlaneGeometry(400, 400), M("#79C04F"), 0, -.52, 0, false, true); far.rotation.x = -Math.PI / 2; sc.add(far);
  // ô lưới cỏ + lối đi (instanced)
  const cells = []; for (let x = -9; x < 9; x++) for (let z = -10; z < 10; z++) cells.push([x, z]);
  const tiles = new THREE.InstancedMesh(rboxGeo(.985, .5, .985, .07, 1),new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .9 }), cells.length);
  const m4 = new THREE.Matrix4(), c = new THREE.Color();
  cells.forEach(([x, z], i) => { const p = isPath(x, z), ck = (x + z) & 1; m4.makeTranslation(x + .5, -.25 - (p ? .03 : 0), z + .5); tiles.setMatrixAt(i, m4);
    c.set(p ? (ck ? "#F5D88F" : "#EFCF82") : (ck ? "#95D862" : "#87CD57")); tiles.setColorAt(i, c); });
  tiles.receiveShadow = true; sc.add(tiles);
  const D = new THREE.Group(); // đồ trang trí tĩnh → gộp instanced cho nhẹ máy
  // đá lát trên lối đi
  const stone = M("#F7F1E6"); for (let z = -3; z < 9; z += 1.3) { D.add(rbox(.5, .08, .34, .06, stone, 4.75 + ((z * 7) % 2 > 1 ? .5 : 0), .02, z)); }
  // hàng rào
  const wood = M("#C98A50"), woodD = M("#A86E3A");
  const fence = (x0, z0, x1, z1) => { const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / 1.1); for (let i = 0; i <= n; i++) { const t = i / n; D.add(rbox(.2, .7, .2, .06, wood, lerp(x0, x1, t), .35, lerp(z0, z1, t))); }
    const len = Math.hypot(x1 - x0, z1 - z0), ang = Math.atan2(z1 - z0, x1 - x0); [.28, .55].forEach(y => { const r = rbox(len, .1, .08, .03, woodD, (x0 + x1) / 2, y, (z0 + z1) / 2); r.rotation.y = -ang; D.add(r); }); };
  fence(-4.6, -3.4, -1.4, -3.4); fence(1.4, -3.4, 3.6, -3.4); fence(-4.6, -3.4, -4.6, 3.4);
  // cây trang trí viền
  [[-7.2, -7.6, 1.3], [-3.2, -8.8, 1.2], [1.2, -9.4, 1.4], [-8.4, -2.6, 1.2], [8.6, 1.4, 1.2], [9.4, 8.6, 1.3], [8.8, -4.5, 1.1], [-9.6, 9.6, 1.2],
   [-11, -12, 1.8], [-5, -13, 2], [3, -13.5, 2.1], [10, -11, 1.8], [12, -3, 1.8], [-12, 2, 1.8], [12, 5, 1.8], [-10, -6, 1.6]].forEach(([x, z, s], i) => D.add(decoTree(x, z, s, i)));
  // bụi cây, đá, hoa
  const bush = (x, z, s) => { const g = new THREE.Group(); const a = M("#4FB24A"), b = M("#3E9B40"); g.add(sph(.45 * s, a, 0, .32 * s, 0), sph(.36 * s, b, .4 * s, .24 * s, .1 * s), sph(.34 * s, a, -.38 * s, .22 * s, .12 * s), sph(.15 * s, M("#9BE070"), -.12 * s, .62 * s, .2 * s)); g.position.set(x, 0, z); D.add(g); };
  [[-6.2, -4.2, 1], [-6.6, 1, .9], [-5.6, 6.2, 1.1], [7, -2, .8], [6.9, 4.6, 1], [2.4, 6.8, .8], [-1.6, 6.6, 1], [-2.8, -5.4, .9], [2.6, -5.6, .8]].forEach(a => bush(...a));
  const rockM = M("#D9D2C5", { roughness: .95 }), rk = new THREE.DodecahedronGeometry(1, 0);
  [[-3.8, 5.2, .32], [-3.4, 5.6, .2], [6.8, -6.5, .4], [-6.2, -8, .35], [7.3, 2.8, .26], [0.6, 5.8, .22], [-7.2, 5.2, .3]].forEach(([x, z, s]) => { const m = mesh(rk, rockM, x, s * .45, z); m.scale.set(s * 1.2, s * .8, s); m.rotation.y = x * 3; D.add(m); });
  const petal = M("#FFFFFF"), mid = M("#FFC72C"), pink = M("#FF9CBF");
  const r = rng(77); for (let i = 0; i < 26; i++) { let x, z; do { x = -8 + r() * 16; z = -9 + r() * 18; } while (isPath(Math.floor(x), Math.floor(z)) || (Math.abs(x) < 4.4 && Math.abs(z) < 3.4) || (x > 2.5 && z < -4.5) || (x < -3.8 && z < -3.8 && z > -7));
    const g = new THREE.Group(), pm = i % 3 === 0 ? pink : petal; for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; g.add(sph(.07, pm, Math.cos(a) * .08, .06, Math.sin(a) * .08, 1, .45, 1, true)); } g.add(sph(.05, mid, 0, .08, 0, 1, .7, 1, true));
    g.position.set(x, 0, z); D.add(g); }
  // cụm cỏ cao
  const grassM = M("#5FBF4A"); for (let i = 0; i < 18; i++) { const x = -8 + r() * 16, z = -9 + r() * 18; if (isPath(Math.floor(x), Math.floor(z)) || (Math.abs(x) < 4.4 && Math.abs(z) < 3.4)) continue;
    const g = new THREE.Group(); for (let k = 0; k < 3; k++) { const b = rbox(.12, .5 + k * .12, .12, .05, grassM, (k - 1) * .13, (.5 + k * .12) / 2, 0); b.rotation.z = (k - 1) * .25; g.add(b); } g.position.set(x, 0, z); g.rotation.y = r() * 3; D.add(g); }
  sc.add(instancify(D));
  buildHouse(); buildWell(); buildMailbox(); buildSign(); buildLamps();
  // ô đất
  PLOTS.forEach((P, i) => { const g = new THREE.Group(); g.position.set(P.x, 0, P.z); sc.add(g); W3.plotG[i] = g;
    const hit = mesh(new THREE.BoxGeometry(2.3, 3.4, 2.3), new THREE.MeshBasicMaterial({ visible: false }), 0, 1.6, 0, false, false); hit.userData.pick = { type: "plot", plot: i }; g.add(hit); W3.pick.push(hit); });
  // khung chọn 4 góc (trắng)
  const br = W3.brackets = new THREE.Group(), wm = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .4, emissive: 0xffffff, emissiveIntensity: .25 });
  [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sz]) => { const g = new THREE.Group(); g.add(rbox(.6, .1, .16, .06, wm, -sx * .22, 0, 0), rbox(.16, .1, .6, .06, wm, 0, 0, -sz * .22)); g.position.set(sx * 1.25, .2, sz * 1.25); br.add(g); });
  br.visible = false; sc.add(br);
}
// Gộp các mesh tĩnh dùng chung geometry + material thành InstancedMesh → giảm hàng trăm draw call
function instancify(root) {
  root.updateMatrixWorld(true);
  const groups = new Map(), out = new THREE.Group();
  root.traverse(o => { if (!o.isMesh) return; const k = o.geometry.uuid + "|" + o.material.uuid; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(o); });
  groups.forEach(list => {
    const im = new THREE.InstancedMesh(list[0].geometry, list[0].material, list.length);
    list.forEach((m, i) => im.setMatrixAt(i, m.matrixWorld)); im.castShadow = true; im.receiveShadow = true; im.instanceMatrix.needsUpdate = true; out.add(im);
  });
  return out;
}
function canopy(R, cols, mats, opt) {
  const g = new THREE.Group(), [hi, mid, lo] = mats, LO = !!(opt && opt.lo);
  g.add(sph(R, mid, 0, 0, 0, 1, 1, 1, LO));
  const n = 8; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + .2; g.add(sph(R * .56, i % 2 ? lo : mid, Math.cos(a) * R * .74, -R * .28, Math.sin(a) * R * .74, 1, 1, 1, LO)); }
  for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + .7; g.add(sph(R * .5, mid, Math.cos(a) * R * .42, R * .42, Math.sin(a) * R * .42, 1, 1, 1, LO)); }
  g.add(sph(R * .42, hi, -R * .18, R * .7, R * .1, 1, 1, 1, LO));
  if (opt && opt.flat) g.scale.y = .9;
  return g;
}
function decoTree(x, z, s, i) {
  const g = new THREE.Group(), trunk = M("#9A6A40"), k = i % 3;
  const pal = [["#9BE070", "#4CAF50", "#3A9140"], ["#8FD86A", "#43A848", "#2F8A3A"], ["#A6E27C", "#58B852", "#3E9543"]][k];
  const mats = pal.map(c => M(c));
  g.add(cyl(.22 * s, .34 * s, 1.4 * s, trunk, 0, .7 * s, 0, 12));
  const cp = canopy(1.15 * s, pal, mats, { lo: true }); cp.position.y = 1.4 * s + .75 * s; g.add(cp);
  if (i % 4 === 1) { const o = M("#FF9A2E", { roughness: .5 }); g.add(sph(.2 * s, o, .9 * s, 1.7 * s, .7 * s)); }
  g.position.set(x, 0, z); g.rotation.y = i; return g;
}
function addPick(obj, data) { obj.traverse(o => { if (o.isMesh) o.userData.pick = data; }); W3.pick.push(obj); }
function buildHouse() {
  const g = new THREE.Group(), cream = M("#FFF3E2"), blue = M("#2F86F6", { roughness: .55 }), blueD = M("#1F66CC"), white = M("#FFFFFF"), wood = M("#9A5F2B"), stoneM = M("#DCD3C6");
  g.add(rbox(3.4, .3, 2.8, .1, stoneM, 0, .15, 0));
  g.add(rbox(3, 2, 2.4, .18, cream, 0, 1.25, 0));
  const sh = new THREE.Shape(); sh.moveTo(-1.95, 0); sh.lineTo(1.95, 0); sh.lineTo(0, 1.5); sh.lineTo(-1.95, 0);
  const rg = new THREE.ExtrudeGeometry(sh, { depth: 2.7, bevelEnabled: true, bevelThickness: .12, bevelSize: .12, bevelSegments: 3 }); rg.center();
  const roof = mesh(rg, blue, 0, 2.95, 0); g.add(roof);
  g.add(rbox(.5, .9, .5, .08, M("#E8835A"), .9, 3.3, -.3));
  g.add(rbox(.9, 1.3, .14, .1, wood, 0, .95, 1.22)); g.add(sph(.06, M("#FFC72C", { metalness: .5, roughness: .3 }), .28, .95, 1.31));
  const win = cyl(.36, .36, .12, white, -.95, 1.45, 1.22, 24); win.rotation.x = Math.PI / 2; g.add(win);
  const glass = W3.houseGlass = new THREE.MeshStandardMaterial({ color: 0x8CC4FF, roughness: .2, emissive: 0xFFC46B, emissiveIntensity: 0 });
  const gl = cyl(.27, .27, .14, glass, -.95, 1.45, 1.23, 24); gl.rotation.x = Math.PI / 2; g.add(gl);
  const board = rbox(1.5, .5, .12, .1, blueD, .95, 1.9, 1.24); g.add(board);
  const tex = textTex((x, w, h) => { x.fillStyle = "#1F66CC"; x.fillRect(0, 0, w, h); x.fillStyle = "#fff"; x.font = "900 74px 'Baloo 2', sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("MEEY", w / 2, h / 2 + 6); }, 300, 100);
  const lab = new THREE.Mesh(new THREE.PlaneGeometry(1.36, .42), new THREE.MeshBasicMaterial({ map: tex })); lab.position.set(.95, 1.9, 1.31); g.add(lab);
  // chậu cây + thùng gỗ
  g.add(cyl(.28, .2, .36, M("#F5A623"), -1.9, .18, 1.5)); g.add(sph(.32, M("#4CAF50"), -1.9, .56, 1.5));
  g.add(cyl(.32, .32, .6, M("#B97A45"), 1.95, .3, 1.4)); g.add(cyl(.33, .33, .06, woodD(), 1.95, .5, 1.4));
  g.position.set(5, 0, -7.4); W3.scene.add(g); addPick(g, { type: "shop" }); W3.house = g;
}
function woodD() { return M("#8A5530"); }
function buildWell() {
  const g = new THREE.Group(), st = M("#CFC7BA"), wood = M("#B97A45"), blue = M("#2F86F6", { roughness: .55 });
  const ring = cyl(.85, .9, .75, st, 0, .38, 0, 24); g.add(ring);
  g.add(cyl(.66, .66, .05, M("#3D95FF", { roughness: .15, emissive: "#1E6FE0", emissiveIntensity: .15 }), 0, .7, 0, 24));
  g.add(rbox(.16, 1.8, .16, .05, wood, -.72, 1.2, 0), rbox(.16, 1.8, .16, .05, wood, .72, 1.2, 0));
  const sh = new THREE.Shape(); sh.moveTo(-1.1, 0); sh.lineTo(1.1, 0); sh.lineTo(0, .7); sh.lineTo(-1.1, 0);
  const rg = new THREE.ExtrudeGeometry(sh, { depth: 1.1, bevelEnabled: true, bevelThickness: .08, bevelSize: .08, bevelSegments: 2 }); rg.center(); g.add(mesh(rg, blue, 0, 2.3, 0));
  const axle = cyl(.06, .06, 1.5, wood, 0, 1.75, 0); axle.rotation.z = Math.PI / 2; g.add(axle);
  g.add(cyl(.17, .14, .26, M("#9A5F2B"), 0, 1.35, 0));
  g.position.set(-5.4, 0, -6); W3.scene.add(g); addPick(g, { type: "well" }); W3.well = g;
}
function buildMailbox() {
  const g = new THREE.Group(); g.add(rbox(.16, 1.1, .16, .05, M("#9A5F2B"), 0, .55, 0)); g.add(rbox(.62, .5, .85, .2, M("#2F86F6", { roughness: .5 }), 0, 1.25, 0));
  const flag = W3.mailFlag = new THREE.Group(); flag.add(rbox(.05, .5, .05, .02, M("#555"), 0, .25, 0), rbox(.05, .22, .3, .03, M("#F0506E"), 0, .45, .14)); flag.position.set(.34, 1.15, .1); g.add(flag);
  g.position.set(-.4, 0, 4.7); g.rotation.y = -.5; W3.scene.add(g); addPick(g, { type: "mail" }); W3.mail = g;
}
function buildSign() {
  const g = new THREE.Group(); g.add(rbox(.16, 1.4, .16, .05, M("#9A5F2B"), 0, .7, 0)); g.add(rbox(1.3, .8, .12, .08, M("#C98A50"), 0, 1.35, 0));
  const tex = textTex((x, w, h) => { x.fillStyle = "#E7B57E"; x.fillRect(0, 0, w, h); const p = new Path2D("M70 30h60v40a30 30 0 0 1-60 0z"); x.fillStyle = "#FFC72C"; x.fill(p); x.fillStyle = "#7A4E2A"; x.fillRect(90, 98, 20, 18); x.fillRect(74, 114, 52, 14);
    x.strokeStyle = "#FFC72C"; x.lineWidth = 9; x.beginPath(); x.arc(70, 50, 18, Math.PI * .5, Math.PI * 1.5); x.stroke(); x.beginPath(); x.arc(130, 50, 18, -Math.PI * .5, Math.PI * .5); x.stroke(); }, 200, 140);
  const lab = new THREE.Mesh(new THREE.PlaneGeometry(1.14, .66), new THREE.MeshBasicMaterial({ map: tex })); lab.position.set(0, 1.35, .07); g.add(lab);
  g.position.set(-5.2, 0, 4.6); g.rotation.y = .35; W3.scene.add(g); addPick(g, { type: "sign" }); W3.sign = g;
}
function buildLamps() {
  W3.lamps = [];
  [[3.65, -3.2], [3.65, 6.8], [-4.9, -2.2]].forEach(([x, z]) => {
    const g = new THREE.Group(); g.add(cyl(.07, .1, 2, M("#123A73"), 0, 1, 0, 10)); g.add(cyl(.22, .16, .1, M("#123A73"), 0, 2.05, 0, 12));
    const bulb = new THREE.MeshStandardMaterial({ color: 0xFFF3C8, emissive: 0xFFC46B, emissiveIntensity: 0, roughness: .3 }); g.add(sph(.2, bulb, 0, 2.25, 0));
    g.add(cyl(.02, .2, .12, M("#123A73"), 0, 2.48, 0, 10));
    const L = new THREE.PointLight(0xFFC46B, 0, 7, 1.6); L.position.set(0, 2.25, 0); g.add(L);
    g.position.set(x, 0, z); W3.scene.add(g); W3.lamps.push({ bulb, L });
  });
}

/* ---------------- LINH VẬT: HEO MEEY ---------------- */
function buildMascot() {
  const g = new THREE.Group(), body = new THREE.Group(), blue = M("#5AA8FF", { roughness: .45 }), blueD = M("#3B8EF0", { roughness: .5 }), light = M("#A9D2FF", { roughness: .45 }), dark = M("#123A73"), pinkM = M("#FF9CBF");
  body.add(sph(.55, blue, 0, .62, 0, 1.05, .92, 1));
  const sn = cyl(.2, .22, .16, light, 0, .62, .55, 20); sn.rotation.x = Math.PI / 2; body.add(sn);
  body.add(sph(.045, dark, -.07, .63, .64), sph(.045, dark, .07, .63, .64));
  body.add(sph(.065, dark, -.2, .82, .44), sph(.065, dark, .2, .82, .44)); body.add(sph(.022, M("#ffffff"), -.18, .85, .5), sph(.022, M("#ffffff"), .22, .85, .5));
  body.add(sph(.09, pinkM, -.33, .66, .4, 1, .6, .5), sph(.09, pinkM, .33, .66, .4, 1, .6, .5));
  [-1, 1].forEach(s => { const e = mesh(new THREE.ConeGeometry(.14, .26, 12), blueD, s * .26, 1.1, -.02); e.rotation.z = -s * .35; body.add(e); });
  body.add(rbox(.26, .05, .07, .02, dark, 0, 1.14, -.08));
  const coin = W3.mascotCoin = cyl(.14, .14, .04, M("#FFC72C", { metalness: .55, roughness: .3, emissive: "#B37400", emissiveIntensity: .25 }), 0, 1.5, -.08, 24); coin.rotation.x = Math.PI / 2; body.add(coin);
  const tail = mesh(new THREE.TorusGeometry(.08, .03, 8, 16, Math.PI * 1.6), blueD, 0, .7, -.56); body.add(tail);
  W3.legs = [[-.25, .25], [.25, .25], [-.25, -.25], [.25, -.25]].map(([x, z]) => { const l = cyl(.09, .1, .26, blueD, x, .13, z, 10); g.add(l); return l; });
  g.add(body); W3.mBody = body;
  g.position.set(1.3, 0, 3.9); W3.scene.add(g); W3.mascot = g; addPick(g, { type: "mascot" });
  W3.mState = { tx: 1.3, tz: 3.9, busy: 0, idle: 3, hop: 0 };
}
function mascotGo(x, z, cb) { W3.mState.tx = x; W3.mState.tz = z; W3.mState.cb = cb; W3.mState.busy = 1; }
function mascotUpdate(dt) {
  const g = W3.mascot, st = W3.mState, dx = st.tx - g.position.x, dz = st.tz - g.position.z, d = Math.hypot(dx, dz);
  if (d > .05) { const sp = Math.min(d, dt * 3.2); g.position.x += dx / d * sp; g.position.z += dz / d * sp; const a = Math.atan2(dx, dz); g.rotation.y += (((a - g.rotation.y + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * Math.min(1, dt * 10); st.hop += dt * 14; }
  else { if (st.cb) { const c = st.cb; st.cb = null; c(); } if (st.busy) { st.busy -= dt; } else { st.idle -= dt; if (st.idle <= 0) { st.idle = 4 + Math.random() * 5; const P = [[1.3, 3.9], [-2.2, 3.5], [3.2, 2.9], [-3.6, 3.6], [1.6, 5.4], [4.9, 1]][Math.floor(Math.random() * 6)]; st.tx = P[0]; st.tz = P[1]; } } st.hop *= .9; }
  const hop = Math.abs(Math.sin(st.hop)) * (d > .05 ? .16 : 0); W3.mBody.position.y = hop + Math.sin(W3.t * 2.4) * .02; W3.mBody.scale.y = 1 + Math.sin(W3.t * 2.4) * .02;
  W3.legs.forEach((l, i) => l.position.y = .13 + (d > .05 ? Math.max(0, Math.sin(st.hop + i * Math.PI)) * .06 : 0));
  W3.mascotCoin.rotation.z += dt * 2; W3.mascotCoin.position.y = 1.5 + Math.sin(W3.t * 3) * .05;
}

/* ---------------- CÂY ---------------- */
const SCALE3 = [0, 0, .55, .68, .8, .91, 1];
function buildTree(t) {
  const sp = SPECIES[t.sp], lv = levelOf(t.xp), s = SCALE3[lv], root = new THREE.Group(), sway = new THREE.Group(), cp = new THREE.Group();
  const leafMats = sp.leaf.map(c => new THREE.MeshStandardMaterial({ color: c, roughness: .7, emissive: sp.glow ? "#B37400" : "#000000", emissiveIntensity: sp.glow ? .18 : 0 }));
  const st = { t, root, sway, cp, leafMats, base: sp.leaf.map(c => new THREE.Color(c)), lv, anchors: [], fruitG: new THREE.Group(), top: 1, aura: null, leaves: [], spec: t.sp };
  root.add(sway);
  const soil = M("#8A5A36");
  if (lv === 0) {
    sway.add(sph(.3, soil, 0, .2, 0, 1, .5, 1)); sway.add(sph(.08, M("#D9A566"), 0, .33, 0));
    const sp1 = sph(.1, leafMats[1], .06, .42, 0, 1.4, .4, .8); sp1.rotation.z = -.6; sway.add(sp1); st.top = .6;
  } else if (lv === 1) {
    sway.add(cyl(.035, .045, .55, leafMats[2], 0, .3, 0, 8));
    const l1 = sph(.2, leafMats[1], -.16, .55, 0, 1.3, .35, .8); l1.rotation.z = .5; const l2 = sph(.22, leafMats[0], .17, .62, 0, 1.3, .35, .8); l2.rotation.z = -.5; sway.add(l1, l2); st.top = 1;
  } else {
    const H = .45 + .95 * s, R = .42 + .5 * s, trunkM = M(sp.trunk);
    sway.add(cyl(.08 + .08 * s, .14 + .12 * s, H, trunkM, 0, H / 2, 0, 12));
    const br1 = cyl(.04 + .03 * s, .06 + .04 * s, H * .45, trunkM, -.16 * s, H * .72, 0, 8); br1.rotation.z = .7; const br2 = cyl(.04 + .03 * s, .06 + .04 * s, H * .4, trunkM, .16 * s, H * .78, .05, 8); br2.rotation.z = -.7; sway.add(br1, br2);
    if (sp.shape === "tiers") {
      [[0, 1.05], [.48, .84], [.9, .62], [1.26, .4]].forEach(([y, k], i) => { const ring = new THREE.Group(); ring.add(sph(R * k, leafMats[1], 0, 0, 0, 1, .42, 1)); const n = 7; for (let j = 0; j < n; j++) { const a = j / n * Math.PI * 2 + i; ring.add(sph(R * k * .36, j % 2 ? leafMats[2] : leafMats[1], Math.cos(a) * R * k * .78, -R * .06, Math.sin(a) * R * k * .78, 1, .7, 1)); } ring.position.y = y * R; cp.add(ring); });
      cp.add(sph(R * .18, leafMats[0], 0, R * 1.5, 0)); st.top = H + R * 1.8;
      for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + .4, tier = i % 3, k = [1.05, .84, .62][tier]; st.anchors.push(new THREE.Vector3(Math.cos(a) * R * k * .95, [0, .48, .9][tier] * R - R * .14, Math.sin(a) * R * k * .95)); }
    } else {
      cp.add(canopy(R, sp.leaf, [leafMats[0], leafMats[1], leafMats[2]]));
      st.top = H + R * 1.55;
      for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + .2; st.anchors.push(new THREE.Vector3(Math.cos(a) * R * 1.0, -R * .42 + (i % 2) * R * .32, Math.sin(a) * R * 1.0)); }
    }
    cp.position.y = H + R * .3; sway.add(cp);
    if (sp.flower && lv >= 4) {
      const fr = rng(42 + t.id), n = lv >= 6 ? 26 : lv === 5 ? 16 : 8, fm = M(sp.flower, { roughness: .5 }), fc = M("#FFF3B0");
      for (let i = 0; i < n; i++) { const th = fr() * Math.PI * 2, ph = Math.acos(clamp(1 - fr() * 1.2, -1, 1)), rr = R * 1.02; const f = new THREE.Group(); f.add(sph(.075, fm, 0, 0, 0, 1, .6, 1, true), sph(.035, fc, 0, .03, 0, 1, 1, 1, true));
        f.position.set(Math.sin(ph) * Math.cos(th) * rr, Math.cos(ph) * rr * .95, Math.sin(ph) * Math.sin(th) * rr); f.lookAt(f.position.clone().multiplyScalar(2)); cp.add(f); }
    }
    cp.add(st.fruitG);
  }
  root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  // hào quang kích thích
  const aura = new THREE.Mesh(SPH, new THREE.MeshBasicMaterial({ color: 0x9B85FF, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  aura.scale.setScalar(Math.max(.8, st.top * .62)); aura.position.y = st.top * .55; root.add(aura); st.aura = aura;
  // lá rụng
  for (let i = 0; i < 4; i++) { const l = sph(.06, M("#C9A45A"), 0, -9, 0, 1.5, .3, 1, true); l.visible = false; root.add(l); st.leaves.push({ m: l, p: Math.random() }); }
  syncFruits(st);
  return st;
}
function fruitMesh(type) {
  const g = new THREE.Group();
  if (type === "lixi") { g.add(rbox(.24, .3, .06, .03, M("#E8283F", { roughness: .45 }), 0, 0, 0)); g.add(cyl(.05, .05, .07, M("#FFC72C", { metalness: .4, roughness: .3 }), 0, -.03, 0, 16).rotateX(Math.PI / 2)); }
  else if (type === "gem") { g.add(mesh(new THREE.OctahedronGeometry(.16, 0), M("#4FA3FF", { roughness: .15, metalness: .2, emissive: "#1E6FE0", emissiveIntensity: .35 }))); }
  else if (type === "gold") { g.add(rbox(.3, .13, .17, .03, M("#FFC72C", { metalness: .65, roughness: .25, emissive: "#B37400", emissiveIntensity: .2 }), 0, 0, 0)); }
  else { const c = cyl(.17, .17, .05, M("#FFC72C", { metalness: .6, roughness: .28, emissive: "#B37400", emissiveIntensity: .22 }), 0, 0, 0, 24); c.rotation.x = Math.PI / 2; g.add(c); const r2 = cyl(.11, .11, .056, M("#FFDB6E", { metalness: .4, roughness: .35 }), 0, 0, 0, 20); r2.rotation.x = Math.PI / 2; g.add(r2); }
  g.add(cyl(.012, .012, .14, M("#3C7A35"), 0, .2, 0, 5));
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return g;
}
function syncFruits(st) {
  if (!st.fruitG) return; st.fruitG.clear();
  const t = st.t, sp = SPECIES[t.sp];
  t.fruits.forEach(i => { const a = st.anchors[i]; if (!a) return; const f = fruitMesh(sp.fruit); f.position.copy(a); f.userData.ph = i * .8; f.traverse(o => { if (o.isMesh) o.userData.pick = { type: "fruit", tree: t.id, idx: i }; }); W3.pick.push(f); st.fruitG.add(f); });
}
function setGarden(trees, plots, viewer) {
  W3.viewer = !!viewer; W3.pick = W3.pick.filter(o => !o.userData || o.userData.kind !== "dyn");
  PLOTS.forEach((P, i) => {
    const g = W3.plotG[i]; [...g.children].forEach(c => { if (!c.userData.pick || c.userData.pick.type !== "plot") g.remove(c); });
    const t = trees.find(x => x.plot === i), open = plots.includes(i);
    if (t || open || viewer) {
      const soil = M("#7A4E2F"), top = M("#9C6842");
      if (t || open) { g.add(rbox(2.1, .16, 2.1, .07, soil, 0, .08, 0)); [[-.5, -.5], [.5, -.5], [-.5, .5], [.5, .5]].forEach(([x, z]) => g.add(rbox(.92, .2, .92, .09, top, x, .17, z))); }
    } else {
      const st = M("#C98A50"); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([x, z]) => g.add(rbox(.12, .5, .12, .04, st, x * .95, .25, z * .95)));
      [[0, -1, 0], [0, 1, 0], [-1, 0, 1], [1, 0, 1]].forEach(([x, z, r]) => { const rp = rbox(1.9, .04, .04, .015, M("#E9D8B4"), x * .95, .4, z * .95); if (r) rp.rotation.y = Math.PI / 2; g.add(rp); });
    }
    if (t) { const st = buildTree(t); st.root.position.y = .26; g.add(st.root); W3.trees[t.id] = st; st.plot = i; }
  });
  Object.keys(W3.trees).forEach(id => { if (!trees.some(t => t.id === +id)) delete W3.trees[id]; else if (!W3.trees[id].root.parent) delete W3.trees[id]; });
  W3.pick = W3.pick.filter(o => { let p = o; while (p.parent) p = p.parent; return p === W3.scene; });
  selectBrackets(W3.sel);
}
function refreshTree(t) { const old = W3.trees[t.id]; if (!old) return; const g = W3.plotG[t.plot]; g.remove(old.root); const st = buildTree(t); st.root.position.y = .26; g.add(st.root); W3.trees[t.id] = st; st.plot = t.plot; W3.pick = W3.pick.filter(o => { let p = o; while (p.parent) p = p.parent; return p === W3.scene; }); return st; }
function growTree(t) { const st = refreshTree(t); if (!st) return; st.root.scale.setScalar(.6); tween(.9, p => st.root.scale.setScalar(.6 + .4 * p), null, EASE.elastic); fxBurst(t, 0xFFD23F); }
function selectBrackets(i) { W3.sel = i; const b = W3.brackets; if (i == null) { b.visible = false; return; } const P = PLOTS[i]; b.position.set(P.x, 0, P.z); b.visible = true; }

/* ---------------- HIỆU ỨNG ---------------- */
function buildFx() {
  // mưa
  const N = 700, pos = new Float32Array(N * 6); W3.rainV = new Float32Array(N);
  for (let i = 0; i < N; i++) { const x = (Math.random() - .5) * 30, y = Math.random() * 16, z = (Math.random() - .5) * 30; pos.set([x, y, z, x - .05, y - .5, z], i * 6); W3.rainV[i] = 14 + Math.random() * 6; }
  const rg = new THREE.BufferGeometry(); rg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  W3.rain = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: 0xDDE9FF, transparent: true, opacity: .55 })); W3.rain.visible = false; W3.scene.add(W3.rain);
  // đom đóm
  const fp = new Float32Array(40 * 3); for (let i = 0; i < 40; i++) fp.set([(Math.random() - .5) * 16, .4 + Math.random() * 2, (Math.random() - .5) * 16], i * 3);
  const fg = new THREE.BufferGeometry(); fg.setAttribute("position", new THREE.BufferAttribute(fp, 3)); W3.ffBase = fp.slice();
  const dot = textTex((x, w, h) => { const g = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, "rgba(255,250,190,1)"); g.addColorStop(.35, "rgba(255,230,120,.8)"); g.addColorStop(1, "rgba(255,220,100,0)"); x.fillStyle = g; x.fillRect(0, 0, w, h); }, 64, 64);
  W3.ff = new THREE.Points(fg, new THREE.PointsMaterial({ size: .35, map: dot, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); W3.ff.visible = false; W3.scene.add(W3.ff);
  W3.dotTex = dot;
  // bướm
  W3.bflies = [0, 1, 2].map(i => { const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: ["#FFD23F", "#FF9CBF", "#8CC4FF"][i], side: THREE.DoubleSide, roughness: .6 });
    const wg = new THREE.CircleGeometry(.14, 12); const a = new THREE.Mesh(wg, m), b = new THREE.Mesh(wg, m); a.position.x = -.12; b.position.x = .12; const wl = new THREE.Group(), wr = new THREE.Group(); wl.add(a); wr.add(b); g.add(wl, wr); W3.scene.add(g); return { g, wl, wr, ph: i * 2.1, cx: [-1, 2.5, -3][i], cz: [2.6, -.4, -.8][i] }; });
  // giọt nước / hạt phân / lấp lánh (pool)
  W3.parts = []; const pm = { w: M("#4FA3FF", { roughness: .2, emissive: "#1E6FE0", emissiveIntensity: .2 }), f: M("#8A5A36"), g: M("#45B649"), s: new THREE.MeshBasicMaterial({ color: 0xFFF6C8 }), p: new THREE.MeshBasicMaterial({ color: 0xB9A8FF }) };
  W3.pm = pm;
  // bình tưới & bao phân (dùng lại)
  const can = W3.can = new THREE.Group(), cb = M("#3D95FF", { roughness: .45 });
  can.add(cyl(.28, .32, .5, cb, 0, 0, 0, 18)); const sp = cyl(.04, .07, .6, cb, .42, .1, 0, 10); sp.rotation.z = -1; can.add(sp); const hd = mesh(new THREE.TorusGeometry(.2, .045, 8, 16, Math.PI), cb, -.05, .3, 0); can.add(hd);
  can.visible = false; W3.scene.add(can);
  const sack = W3.sack = new THREE.Group(); sack.add(rbox(.5, .6, .36, .14, M("#D9A566"), 0, 0, 0), sph(.12, M("#45B649"), 0, .02, .19, 1, 1, .4)); sack.visible = false; W3.scene.add(sack);
  const ring = W3.ring = new THREE.Mesh(new THREE.TorusGeometry(1, .06, 10, 40), new THREE.MeshBasicMaterial({ color: 0xB9A8FF, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); ring.rotation.x = Math.PI / 2; W3.scene.add(ring);
}
function spawn(mat, x, y, z, vx, vy, vz, life, size) { const m = sph(size || .05, mat, x, y, z, 1, 1, 1, true); m.castShadow = false; W3.scene.add(m); W3.parts.push({ m, vx, vy, vz, life, max: life }); }
function treeWorld(t) { const P = PLOTS[t.plot], st = W3.trees[t.id]; return { x: P.x, z: P.z, top: (st ? st.top : 1.5) + .26 }; }
function fxWater(t) {
  const w = treeWorld(t), can = W3.can; can.visible = true; can.position.set(w.x - .9, w.top + .3, w.z + .2); can.rotation.set(0, 0, 0);
  tween(1.5, p => { can.rotation.z = -Math.sin(Math.min(1, p * 1.6) * Math.PI) * .75; can.position.y = w.top + .3 + Math.sin(p * Math.PI) * .2;
    if (p > .2 && p < .8 && Math.random() < .7) for (let k = 0; k < 2; k++) spawn(W3.pm.w, w.x - .3 + Math.random() * .6, w.top + .1, w.z + .2 + Math.random() * .3, (Math.random() - .5) * .4, -1, 0, 1.1, .045); },
    () => { can.visible = false; });
  mascotGo(w.x + .9, w.z + 1.25, () => { W3.mState.busy = 1.2; W3.mascot.rotation.y = Math.atan2(w.x - W3.mascot.position.x, w.z - W3.mascot.position.z); });
}
function fxFert(t) {
  const w = treeWorld(t), sk = W3.sack; sk.visible = true; sk.position.set(w.x + .7, w.top * .7, w.z + .3);
  tween(1.4, p => { sk.rotation.z = Math.sin(p * 24) * .3 + .4; if (Math.random() < .6) spawn(Math.random() < .5 ? W3.pm.f : W3.pm.g, w.x + .4 + Math.random() * .3, w.top * .65, w.z + .3, (Math.random() - .7) * 1.2, .5, (Math.random() - .5) * .6, 1, .04); }, () => sk.visible = false);
  mascotGo(w.x - .9, w.z + 1.2, () => W3.mState.busy = 1);
}
function fxBoost(t) {
  const w = treeWorld(t), r = W3.ring; r.position.set(w.x, .4, w.z);
  tween(1.2, p => { r.scale.setScalar(.3 + p * 2.6); r.material.opacity = (1 - p) * .9; r.position.y = .4 + p * w.top * .6; }, () => r.material.opacity = 0, EASE.out);
  for (let i = 0; i < 26; i++) { const a = Math.random() * 6.28; spawn(W3.pm.p, w.x + Math.cos(a) * .9, .3 + Math.random() * w.top, w.z + Math.sin(a) * .9, 0, 1.4 + Math.random(), 0, 1.4, .04); }
}
function fxBurst(t, color) { const w = treeWorld(t); for (let i = 0; i < 30; i++) { const a = Math.random() * 6.28, v = 1 + Math.random() * 2; spawn(W3.pm.s, w.x, w.top * .6, w.z, Math.cos(a) * v, 2 + Math.random() * 2, Math.sin(a) * v, 1.2, .05); } }
function fxHarvest(t, idx) {
  const st = W3.trees[t.id]; if (!st) return null; let found = null;
  st.fruitG.children.forEach(f => { let d = null; f.traverse(o => { if (o.userData.pick && o.userData.pick.idx === idx) d = 1; }); if (d) found = f; });
  if (!found) return null; const wp = new THREE.Vector3(); found.getWorldPosition(wp); const scr = toScreen(wp);
  const p0 = wp.clone(); found.parent.remove(found); W3.scene.add(found); found.position.copy(p0);
  tween(.45, p => { found.position.y = p0.y + Math.sin(p * Math.PI) * .7; found.scale.setScalar(1 + p * .5); found.rotation.y += .4; }, () => W3.scene.remove(found), EASE.out);
  for (let i = 0; i < 10; i++) { const a = Math.random() * 6.28; spawn(W3.pm.s, p0.x, p0.y, p0.z, Math.cos(a) * 1.5, 1.5 + Math.random() * 1.5, Math.sin(a) * 1.5, .7, .035); }
  return scr;
}

/* ---------------- MÔI TRƯỜNG: GIỜ & THỜI TIẾT ---------------- */
function setEnv(force) {
  const now = Date.now(), h = hourOf(now), wk = weatherAt(now), night = isNight(h), key = Math.round(h * 4) + wk;
  if (!force && W3.env.key === key) return; W3.env.key = key;
  let bg, hs, hg, hi, sc, si, sx, sy, sz;
  const dayT = clamp((h - 6) / 12.5, 0, 1);
  if (night) { bg = "#22325F"; hs = "#4A5E9E"; hg = "#203040"; hi = .55; sc = "#9DB7FF"; si = .45; const mt = ((h - 18.5 + 24) % 24) / 11.5; sx = -16 * Math.cos(Math.PI * mt); sy = 10 + 8 * Math.sin(Math.PI * mt); sz = 8; }
  else {
    const warm = h < 7.5 ? (7.5 - h) / 1.5 : h > 16.5 ? Math.min(1, (h - 16.5) / 2) : 0;
    bg = warm ? mixHex("#CFE7FF", "#FFD2A6", warm) : "#CFE7FF"; hs = mixHex("#EAF4FF", "#FFE2C2", warm); hg = "#6E9E4A"; hi = .72; sc = mixHex("#FFF4E0", "#FFB878", warm); si = 1.5 - warm * .45;
    sx = 18 * Math.cos(Math.PI * dayT); sy = 6 + 16 * Math.sin(Math.PI * dayT); sz = -10 + 4 * Math.sin(Math.PI * dayT);
  }
  if (wk === "rain") { bg = mixHex(bg, "#8D9AAE", .55); hs = mixHex(hs, "#9AA8BC", .5); si *= .35; hi *= .95; }
  else if (wk === "cloudy") { bg = mixHex(bg, "#B8C4D4", .35); si *= .65; hi *= 1.05; }
  else if (wk === "hot" && !night) { sc = mixHex(sc, "#FFE7A8", .5); si *= 1.12; }
  W3.r.setClearColor(bg); W3.scene.fog.color.set(bg); W3.hemi.color.set(hs); W3.hemi.groundColor.set(hg); W3.hemi.intensity = hi;
  W3.sun.color.set(sc); W3.sun.intensity = si; W3.sun.position.set(sx, sy, sz); W3.sun.target.position.set(0, 0, 0);
  const lampOn = night || (wk === "rain" && (h < 7 || h > 17));
  W3.lamps.forEach(l => { l.bulb.emissiveIntensity = lampOn ? 2.2 : 0; l.L.intensity = lampOn ? 1.4 : 0; });
  W3.houseGlass.emissiveIntensity = night ? 1.2 : 0;
  W3.rain.visible = wk === "rain"; W3.ff.visible = night && wk !== "rain"; W3.bflies.forEach(b => b.g.visible = !night && wk !== "rain");
  W3.wind = wk === "wind" ? 2.4 : wk === "rain" ? 1.3 : .6;
  document.body.dataset.tod = night ? "night" : (h < 7.5 || h > 16.5) ? "golden" : "day";
}
function mixHex(a, b, t) { const A = new THREE.Color(a), B = new THREE.Color(b); return "#" + A.lerp(B, clamp(t, 0, 1)).getHexString(); }

/* ---------------- CAMERA & ĐIỀU KHIỂN ---------------- */
const YAW = -.6, PITCH = .92;
function baseDist() { const asp = W3.cam.aspect, vf = W3.cam.fov * Math.PI / 180, hf = 2 * Math.atan(Math.tan(vf / 2) * asp); return Math.max(12.5 / 2 / Math.tan(hf / 2), 13 / 2 / Math.tan(vf / 2)); }
function camApply() {
  const c = W3.cam3, d = baseDist() / c.zoom, cx = c.x, cz = c.z;
  W3.cam.position.set(cx + Math.sin(YAW) * Math.cos(PITCH) * d, Math.sin(PITCH) * d, cz + Math.cos(YAW) * Math.cos(PITCH) * d);
  W3.cam.lookAt(cx, .4, cz);
  W3.scene.fog.near = d * .95; W3.scene.fog.far = d * 2.1;
}
function camTo(x, z, zoom, instant) { W3.camT = { x: clamp(x, -6, 7), z: clamp(z, -7, 7), zoom: clamp(zoom, .8, 3.2) }; if (instant) W3.cam3 = { ...W3.camT }; }
function focusPlot(i) { const P = PLOTS[i], st = Object.values(W3.trees).find(s => s.plot === i); camTo(P.x + .2, P.z + .3, st && st.lv >= 4 ? 2.1 : 2.5); }
function camReset() { camTo(0, .6, 1); }
function bindControls(el) {
  const pts = new Map(); let start = null, moved = 0, pinch0 = 0, z0 = 1;
  el.addEventListener("pointerdown", e => { pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); moved = 0; start = { x: e.clientX, y: e.clientY, cx: W3.camT.x, cz: W3.camT.z };
    if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); z0 = W3.camT.zoom; } });
  el.addEventListener("pointermove", e => {
    if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 2) { const [a, b] = [...pts.values()]; camTo(W3.camT.x, W3.camT.z, z0 * Math.hypot(a.x - b.x, a.y - b.y) / pinch0, true); moved = 99; return; }
    const dx = e.clientX - start.x, dy = e.clientY - start.y; moved = Math.max(moved, Math.hypot(dx, dy));
    if (moved > 7) { const wpp = 2 * (baseDist() / W3.camT.zoom) * Math.tan(W3.cam.fov * Math.PI / 360) / innerHeight;
      const rx = dx * wpp, rz = dy * wpp / Math.sin(PITCH); camTo(start.cx - (rx * Math.cos(YAW) + rz * Math.sin(YAW)), start.cz - (-rx * Math.sin(YAW) + rz * Math.cos(YAW)), W3.camT.zoom, true); }
  });
  const up = e => { const was = pts.has(e.pointerId); pts.delete(e.pointerId); if (!was || moved > 7 || pts.size) return; doPick(e.clientX, e.clientY); };
  el.addEventListener("pointerup", up); el.addEventListener("pointercancel", e => pts.delete(e.pointerId));
  el.addEventListener("wheel", e => { e.preventDefault(); camTo(W3.camT.x, W3.camT.z, W3.camT.zoom * (e.deltaY < 0 ? 1.12 : 1 / 1.12)); }, { passive: false });
}
const RC = new THREE.Raycaster(), V2 = new THREE.Vector2();
function doPick(x, y) {
  V2.set(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1); RC.setFromCamera(V2, W3.cam);
  const hits = RC.intersectObjects(W3.pick, true); let best = null;
  for (const h of hits) { const d = h.object.userData.pick; if (!d) continue; if (d.type === "fruit") { best = d; break; } if (!best) best = d; }
  W3.onPick && W3.onPick(best, x, y);
}
const VP = new THREE.Vector3();
function toScreen(v) { VP.copy(v).project(W3.cam); return { x: (VP.x + 1) / 2 * innerWidth, y: (1 - VP.y) / 2 * innerHeight, vis: VP.z < 1 }; }

/* ---------------- VÒNG LẶP ---------------- */
const TMPC = new THREE.Color();
function frame(dt) {
  W3.t += dt;
  for (let i = W3.tweens.length - 1; i >= 0; i--) { const tw = W3.tweens[i]; tw.t += dt; const p = Math.min(1, tw.t / tw.dur); tw.fn(tw.ease(p)); if (p >= 1) { W3.tweens.splice(i, 1); tw.done && tw.done(); } }
  const c = W3.cam3, T = W3.camT, k = Math.min(1, dt * 6); c.x += (T.x - c.x) * k; c.z += (T.z - c.z) * k; c.zoom += (T.zoom - c.zoom) * k; camApply();
  W3.sun.position.x += 0; W3.sun.target.position.set(c.x, 0, c.z); W3.sun.target.updateMatrixWorld();
  const now = Date.now();
  Object.values(W3.trees).forEach((st, i) => {
    const t = st.t, hs = health(t), amp = W3.wind * (hs === "ok" ? 1 : .5);
    st.sway.rotation.z = Math.sin(W3.t * (1.1 + W3.wind * .3) + i) * .018 * amp; st.sway.rotation.x = Math.cos(W3.t * .9 + i * 2) * .012 * amp;
    const tgtMix = hs === "ok" ? 0 : hs === "dry" ? .5 : .82, tgtCol = hs === "wilt" ? "#B58C52" : "#C9B45A";
    st.leafMats.forEach((m, j) => { TMPC.copy(st.base[j]).lerp(TMPC.set(tgtCol), 0); const target = st.base[j].clone().lerp(new THREE.Color(tgtCol), tgtMix); m.color.lerp(target, Math.min(1, dt * 1.6)); });
    const droop = hs === "ok" ? 1 : hs === "dry" ? .93 : .84; st.cp.scale.y += (droop - st.cp.scale.y) * Math.min(1, dt * 2);
    const boosted = t.boost > now; st.aura.material.opacity += ((boosted ? .16 + Math.sin(W3.t * 3) * .06 : 0) - st.aura.material.opacity) * Math.min(1, dt * 3);
    st.fruitG.children.forEach(f => { f.position.y = (st.anchors[0] ? f.position.y : 0); f.rotation.y = Math.sin(W3.t * 1.6 + (f.userData.ph || 0)) * .5; });
    st.leaves.forEach(L => { L.m.visible = hs !== "ok" && st.lv >= 2; if (!L.m.visible) return; L.p += dt * .3; if (L.p > 1) L.p = 0; L.m.position.set(Math.sin(L.p * 9 + i) * .6, st.top * (1 - L.p) * .8, Math.cos(L.p * 7) * .5); L.m.rotation.z = L.p * 8; });
  });
  if (W3.brackets.visible) { const s = 1 + Math.sin(W3.t * 4) * .04; W3.brackets.scale.set(s, 1, s); }
  mascotUpdate(dt);
  for (let i = W3.parts.length - 1; i >= 0; i--) { const p = W3.parts[i]; p.life -= dt; p.vy -= 6 * dt; p.m.position.x += p.vx * dt; p.m.position.y += p.vy * dt; p.m.position.z += p.vz * dt; p.m.scale.setScalar(Math.max(.001, p.m.scale.x * (p.life > 0 ? 1 : 0))); if (p.life <= 0 || p.m.position.y < 0) { W3.scene.remove(p.m); W3.parts.splice(i, 1); } }
  if (W3.rain.visible) { const a = W3.rain.geometry.attributes.position.array; for (let i = 0; i < W3.rainV.length; i++) { const o = i * 6; let y = a[o + 1] - W3.rainV[i] * dt; if (y < 0) y += 16; a[o + 1] = y; a[o + 4] = y - .5; } W3.rain.geometry.attributes.position.needsUpdate = true; W3.rain.position.set(c.x, 0, c.z); }
  if (W3.ff.visible) { const a = W3.ff.geometry.attributes.position.array, b = W3.ffBase; for (let i = 0; i < 40; i++) { a[i * 3] = b[i * 3] + Math.sin(W3.t * .7 + i) * .5; a[i * 3 + 1] = b[i * 3 + 1] + Math.sin(W3.t * 1.3 + i * 2) * .3; a[i * 3 + 2] = b[i * 3 + 2] + Math.cos(W3.t * .6 + i) * .5; } W3.ff.geometry.attributes.position.needsUpdate = true; W3.ff.material.opacity = .6 + Math.sin(W3.t * 3) * .3; }
  W3.bflies.forEach(b => { if (!b.g.visible) return; const t = W3.t * .5 + b.ph; b.g.position.set(b.cx + Math.sin(t) * 2.2, 1.2 + Math.sin(t * 2.3) * .4, b.cz + Math.sin(t * 1.3) * 1.6); b.g.rotation.y = Math.cos(t) * 1.5; const f = Math.sin(W3.t * 18 + b.ph) * .9; b.wl.rotation.y = f; b.wr.rotation.y = -f; });
  W3.mailFlag.rotation.x = W3.mailUp ? -1.2 + Math.sin(W3.t * 4) * .1 : 0;
  W3.r.render(W3.scene, W3.cam);
  W3.afterFrame && W3.afterFrame();
}

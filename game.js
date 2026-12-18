'use strict';
const $ = (s) => document.querySelector(s);
const DPR = Math.min(window.devicePixelRatio || 1, 2);
const LEVELS = [4, 6, 9, 12, 16];
const PRAISE = ['Giỏi quá!', 'Tuyệt vời!', 'Hoan hô!', 'Siêu quá!', 'Đỉnh quá!'];
const COLORS = ['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#6a4c93', '#ff4d9d', '#22d3ee', '#f97316'];

/* ================= Âm thanh ================= */
let muted = localStorage.getItem('muted') === '1';
let actx = null;
function ac() {
  if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
  if (actx.state === 'suspended') actx.resume();
  return actx;
}
function tone(freq, dur = 0.12, type = 'sine', vol = 0.2, when = 0) {
  if (muted) return;
  const a = ac(); if (!a) return;
  const t = a.currentTime + when, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.05);
}
const sfx = {
  click() { tone(500, 0.07, 'triangle', 0.12); },
  pick() { tone(520, 0.08, 'triangle', 0.15); tone(700, 0.06, 'triangle', 0.1, 0.05); },
  back() { tone(280, 0.12, 'triangle', 0.12); },
  snap() { tone(660, 0.1, 'sine', 0.25); tone(990, 0.18, 'sine', 0.2, 0.08); },
  win() { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, 0.25, 'triangle', 0.2, i * 0.12)); },
};
function say(text) {
  if (muted || !('speechSynthesis' in window)) return;
  try {
    const v = speechSynthesis.getVoices().find((v) => (v.lang || '').toLowerCase().startsWith('vi'));
    if (!v) return; // không có giọng tiếng Việt thì thôi
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.voice = v; u.lang = v.lang; u.rate = 0.95; u.pitch = 1.25;
    speechSynthesis.speak(u);
  } catch (e) { /* bỏ qua */ }
}
if ('speechSynthesis' in window) speechSynthesis.getVoices();
function updateMute() { $('#muteBtn').textContent = muted ? '🔇' : '🔊'; }
$('#muteBtn').onclick = () => { muted = !muted; localStorage.setItem('muted', muted ? '1' : '0'); updateMute(); sfx.click(); };
updateMute();

/* ================= Lưu ảnh (IndexedDB, chỉ trên máy này) ================= */
const DB = {
  db: null,
  open() {
    return new Promise((res) => {
      try {
        const r = indexedDB.open('hero-puzzle', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('imgs', { keyPath: 'id' });
        r.onsuccess = () => { this.db = r.result; res(); };
        r.onerror = () => res();
      } catch (e) { res(); }
    });
  },
  req(mode, fn) {
    return new Promise((res) => {
      if (!this.db) return res(null);
      const tx = this.db.transaction('imgs', mode); const q = fn(tx.objectStore('imgs'));
      q.onsuccess = () => res(q.result); q.onerror = () => res(null);
    });
  },
  all() { return this.req('readonly', (s) => s.getAll()).then((r) => r || []); },
  put(o) { return this.req('readwrite', (s) => s.put(o)); },
  del(id) { return this.req('readwrite', (s) => s.delete(id)); },
};

function loadImg(src) {
  return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
}
async function fileToDataURL(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImg(url);
    const max = 1400, sc = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * sc); c.height = Math.round(img.naturalHeight * sc);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.88);
  } finally { URL.revokeObjectURL(url); }
}

/* ================= Danh sách tranh ================= */
let PICS = [];
async function loadPics() {
  const mine = (await DB.all()).sort((a, b) => b.t - a.t).map((o) => ({ id: o.id, src: o.data, builtin: false }));
  let extra = [];
  try {
    const r = await fetch('images/list.json', { cache: 'no-cache' });
    if (r.ok) extra = (await r.json()).map((f) => ({ id: 'f-' + f, src: 'images/' + f, builtin: true }));
  } catch (e) { /* không có cũng được */ }
  PICS = [...mine, ...extra, ...ART];
  renderGallery();
}

function renderGallery() {
  const g = $('#gallery'); g.innerHTML = '';
  const add = document.createElement('button');
  add.className = 'card add';
  add.innerHTML = '<span class="ic">📷</span><span>Thêm ảnh</span>';
  add.onclick = () => { sfx.click(); $('#file').click(); };
  g.appendChild(add);
  PICS.forEach((p, i) => {
    const b = document.createElement('button');
    b.className = 'card'; b.style.animationDelay = (i * 0.04) + 's';
    const img = document.createElement('img'); img.src = p.src; img.alt = ''; img.draggable = false;
    b.appendChild(img);
    b.onclick = () => { if (g.classList.contains('editing')) return; sfx.click(); openLevels(i); };
    if (!p.builtin) {
      const d = document.createElement('span'); d.className = 'del'; d.textContent = '✕';
      d.onclick = async (e) => {
        e.stopPropagation();
        if (confirm('Xoá ảnh này?')) { await DB.del(p.id); loadPics(); }
      };
      b.appendChild(d);
    }
    g.appendChild(b);
  });
}
$('#editBtn').onclick = () => { sfx.click(); $('#gallery').classList.toggle('editing'); };
$('#file').onchange = async (e) => {
  const files = [...e.target.files]; e.target.value = '';
  if (!files.length) return;
  $('#loading').classList.add('show');
  for (const f of files) {
    try {
      const data = await fileToDataURL(f);
      await DB.put({ id: 'u' + Date.now() + Math.random().toString(36).slice(2, 6), data, t: Date.now() });
    } catch (err) { alert('Không đọc được ảnh: ' + f.name); }
  }
  $('#loading').classList.remove('show');
  await loadPics();
  if (!DB.db) alert('Trình duyệt này không lưu được ảnh — ảnh sẽ mất khi tải lại trang.');
};

/* ================= Chuyển màn ================= */
function show(id) {
  document.querySelectorAll('.screen').forEach((s) => s.classList.toggle('active', s.id === id));
}

let curPic = 0;
let curLevel = +localStorage.getItem('level') || 4;
if (!LEVELS.includes(curLevel)) curLevel = 4;

function openLevels(i) {
  curPic = i;
  $('#lvlPreview').src = PICS[i].src;
  const box = $('#lvls'); box.innerHTML = '';
  LEVELS.forEach((n, k) => {
    const { cols, rows } = gridFor(n, 4 / 3);
    const b = document.createElement('button');
    b.className = 'lvl' + (n === curLevel ? ' sel' : '');
    b.style.animationDelay = (k * 0.06) + 's';
    let cells = '';
    for (let j = 0; j < n; j++) cells += `<i style="background:${COLORS[j % COLORS.length]}"></i>`;
    b.innerHTML = `<div class="grid" style="grid-template-columns:repeat(${cols},1fr);grid-template-rows:repeat(${rows},1fr)">${cells}</div>${n}`;
    b.onclick = () => { sfx.click(); curLevel = n; localStorage.setItem('level', n); startGame(); };
    box.appendChild(b);
  });
  show('levels');
}
$('#lvlBack').onclick = () => { sfx.back(); show('home'); };

/* ================= Trò chơi ================= */
const G = { img: null, aspect: 4 / 3, n: 4, cols: 2, rows: 2, h: [], v: [], pieces: [], placed: 0, z: 100, done: false };

function gridFor(n, aspect) {
  let best = null;
  for (let c = 1; c <= n; c++) {
    if (n % c) continue;
    const r = n / c;
    if (n > 3 && (c === 1 || r === 1)) continue;
    const score = Math.abs(Math.log((aspect * r) / c));
    if (!best || score < best.score) best = { cols: c, rows: r, score };
  }
  return best;
}

async function startGame() {
  const p = PICS[curPic];
  $('#loading').classList.add('show');
  try { G.img = await loadImg(p.src); } catch (e) { $('#loading').classList.remove('show'); alert('Không mở được ảnh'); return; }
  $('#loading').classList.remove('show');
  const iw = G.img.naturalWidth || 800, ih = G.img.naturalHeight || 600;
  G.aspect = Math.min(4 / 3, Math.max(3 / 4, iw / ih));
  G.n = curLevel;
  Object.assign(G, gridFor(G.n, G.aspect));
  // chiều lồi/lõm của các cạnh ghép
  const rnd = () => (Math.random() < 0.5 ? 1 : -1);
  G.h = Array.from({ length: G.rows - 1 }, () => Array.from({ length: G.cols }, rnd));
  G.v = Array.from({ length: G.rows }, () => Array.from({ length: G.cols - 1 }, rnd));
  G.placedSet = new Set();
  G.done = false;
  $('#board').classList.remove('done', 'hint');
  $('#win').classList.remove('show');
  show('game');
  build();
}

// Vẽ ảnh đã cắt giữa (đúng tỉ lệ khung) vào canvas
function drawCropped(ctx, img, w, h) {
  const iw = img.naturalWidth || 800, ih = img.naturalHeight || 600;
  let sw = iw, sh = iw / G.aspect;
  if (sh > ih) { sh = ih; sw = ih * G.aspect; }
  ctx.drawImage(img, (iw - sw) / 2, (ih - sh) / 2, sw, sh, 0, 0, w, h);
}

// Đường viền 1 cạnh mảnh ghép, có "tai" lồi (sign=1) hoặc lõm (sign=-1)
function edge(p, x1, y1, x2, y2, sign, T) {
  if (!sign) { p.lineTo(x2, y2); return; }
  const L = Math.hypot(x2 - x1, y2 - y1), dx = (x2 - x1) / L, dy = (y2 - y1) / L;
  const nx = dy * sign, ny = -dx * sign, k = 1.2;
  const P = (t, s) => [x1 + dx * (L / 2 + t * T * k) + nx * s * T * k, y1 + dy * (L / 2 + t * T * k) + ny * s * T * k];
  p.lineTo(...P(-0.12, 0));
  p.bezierCurveTo(...P(-0.05, 0.02), ...P(-0.22, 0.25), ...P(0, 0.25));
  p.bezierCurveTo(...P(0.22, 0.25), ...P(0.05, 0.02), ...P(0.12, 0));
  p.lineTo(x2, y2);
}
function piecePath(pw, ph, T, pad, e, ox = 0, oy = 0) {
  const p = new Path2D(), x0 = pad + ox, y0 = pad + oy, x1 = x0 + pw, y1 = y0 + ph;
  p.moveTo(x0, y0);
  edge(p, x0, y0, x1, y0, e.t, T);
  edge(p, x1, y0, x1, y1, e.r, T);
  edge(p, x1, y1, x0, y1, e.b, T);
  edge(p, x0, y1, x0, y0, e.l, T);
  p.closePath();
  return p;
}
function edgesOf(r, c) {
  return {
    t: r === 0 ? 0 : -G.h[r - 1][c],
    b: r === G.rows - 1 ? 0 : G.h[r][c],
    l: c === 0 ? 0 : -G.v[r][c - 1],
    r: c === G.cols - 1 ? 0 : G.v[r][c],
  };
}

function layout() {
  const play = $('#play'), W = play.clientWidth, H = play.clientHeight;
  const land = W >= H * 1.05;
  let area, tray;
  if (land) {
    const tw = Math.max(W * 0.34, 150);
    area = { x: 0, y: 0, w: W - tw, h: H }; tray = { x: W - tw, y: 4, w: tw - 6, h: H - 10 };
  } else {
    const th = Math.max(H * 0.36, 160);
    area = { x: 0, y: 0, w: W, h: H - th }; tray = { x: 6, y: H - th, w: W - 12, h: th - 8 };
  }
  const m = 18;
  let bw = area.w - 2 * m, bh = bw / G.aspect;
  if (bh > area.h - 2 * m) { bh = area.h - 2 * m; bw = bh * G.aspect; }
  G.board = { x: area.x + (area.w - bw) / 2, y: area.y + (area.h - bh) / 2, w: bw, h: bh };
  G.tray = tray;
}

function traySlots(n, tray, cw, ch) {
  let best = null;
  for (let k = 1; k <= n; k++) {
    const m = Math.ceil(n / k), sw = tray.w / k, sh = tray.h / m;
    const s = Math.min(1, (sw * 0.94) / cw, (sh * 0.94) / ch);
    if (!best || s > best.s + 1e-6) best = { k, m, s, sw, sh };
  }
  const slots = [];
  for (let i = 0; i < n; i++) {
    const row = Math.floor(i / best.k), inRow = Math.min(best.k, n - row * best.k), col = i % best.k;
    const offset = (tray.w - inRow * best.sw) / 2;
    slots.push({ x: tray.x + offset + best.sw * (col + 0.5), y: tray.y + best.sh * (row + 0.5) });
  }
  return { slots, s: best.s };
}

function build() {
  const play = $('#play');
  play.querySelectorAll('.piece').forEach((el) => el.remove());
  layout();
  const b = G.board, pw = b.w / G.cols, ph = b.h / G.rows, T = Math.min(pw, ph), pad = Math.ceil(T * 0.36);
  G.pw = pw; G.ph = ph; G.pad = pad;

  // bảng nền: ảnh mờ + đường viền các mảnh
  const board = $('#board');
  Object.assign(board.style, { left: b.x + 'px', top: b.y + 'px', width: b.w + 'px', height: b.h + 'px' });
  const bi = $('#boardImg');
  const src = document.createElement('canvas');
  src.width = Math.round(b.w * DPR); src.height = Math.round(b.h * DPR);
  drawCropped(src.getContext('2d'), G.img, src.width, src.height);
  bi.src = src.toDataURL('image/jpeg', 0.85);

  const lines = $('#boardLines');
  lines.width = src.width; lines.height = src.height;
  lines.style.width = b.w + 'px'; lines.style.height = b.h + 'px';
  const lc = lines.getContext('2d'); lc.scale(DPR, DPR);
  lc.lineWidth = 3; lc.strokeStyle = 'rgba(255,255,255,.85)'; lc.setLineDash([8, 6]);
  for (let r = 0; r < G.rows; r++) for (let c = 0; c < G.cols; c++)
    lc.stroke(piecePath(pw, ph, T, 0, edgesOf(r, c), c * pw, r * ph));

  // các mảnh ghép
  const w = pw + 2 * pad, h = ph + 2 * pad;
  const { slots, s } = traySlots(G.n, G.tray, pw + pad * 1.5, ph + pad * 1.5);
  G.trayScale = s;
  const order = [...Array(G.n).keys()].sort(() => Math.random() - 0.5);
  G.pieces = [];
  for (let r = 0; r < G.rows; r++) for (let c = 0; c < G.cols; c++) {
    const idx = r * G.cols + c;
    const path = piecePath(pw, ph, T, pad, edgesOf(r, c));
    const cv = document.createElement('canvas');
    cv.width = Math.ceil(w * DPR); cv.height = Math.ceil(h * DPR);
    cv.style.width = w + 'px'; cv.style.height = h + 'px';
    const ctx = cv.getContext('2d'); ctx.scale(DPR, DPR);
    ctx.save(); ctx.clip(path);
    ctx.drawImage(src, pad - c * pw, pad - r * ph, b.w, b.h);
    ctx.restore();
    ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.stroke(path);

    const el = document.createElement('div'); el.className = 'piece';
    el.appendChild(cv); play.appendChild(el);
    const slot = slots[order.indexOf(idx)];
    const pc = {
      idx, el, cv, path, w, h,
      tx: b.x + c * pw + pw / 2, ty: b.y + r * ph + ph / 2,
      hx: slot.x + (Math.random() - 0.5) * 8, hy: slot.y + (Math.random() - 0.5) * 8,
      x: 0, y: 0, s: s, placed: G.placedSet.has(idx),
    };
    if (pc.placed) { pc.x = pc.tx; pc.y = pc.ty; pc.s = 1; el.classList.add('placed'); el.style.zIndex = 2; }
    else { pc.x = pc.hx; pc.y = pc.hy; el.style.zIndex = 10 + G.n - order.indexOf(idx); }
    place(pc);
    G.pieces.push(pc);
  }
  G.placed = G.placedSet.size;
  updateProgress();
}

function place(pc) {
  pc.el.style.transform = `translate(${pc.x - pc.w / 2}px,${pc.y - pc.h / 2}px)`;
  pc.cv.style.transform = `scale(${pc.s})`;
}
function updateProgress() { $('#progress').textContent = `${G.placed} / ${G.n}`; }

/* ---------- Kéo thả ---------- */
const hitCtx = document.createElement('canvas').getContext('2d');
let drag = null;
function hit(px, py) {
  const list = G.pieces.filter((p) => !p.placed).sort((a, b) => (+b.el.style.zIndex) - (+a.el.style.zIndex));
  for (const p of list) {
    const lx = (px - p.x) / p.s + p.w / 2, ly = (py - p.y) / p.s + p.h / 2;
    if (lx < 0 || ly < 0 || lx > p.w || ly > p.h) continue;
    if (hitCtx.isPointInPath(p.path, lx, ly)) return p;
  }
  // chạm gần mảnh nhỏ cũng tính (dễ cho bé)
  let near = null, nd = 1e9;
  for (const p of list) {
    const d = Math.hypot(px - p.x, py - p.y);
    if (d < Math.max(30, (Math.min(G.pw, G.ph) * p.s) / 2) && d < nd) { nd = d; near = p; }
  }
  return near;
}
function localPt(e) { const r = $('#play').getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }

$('#play').addEventListener('pointerdown', (e) => {
  if (drag || G.done) return;
  const [px, py] = localPt(e);
  const p = hit(px, py);
  if (!p) return;
  e.preventDefault();
  ac();
  drag = { p, id: e.pointerId, ox: px - p.x, oy: py - p.y };
  p.el.classList.remove('fly'); p.el.classList.add('drag');
  p.el.style.zIndex = ++G.z;
  p.s = 1; place(p);
  sfx.pick();
  try { $('#play').setPointerCapture(e.pointerId); } catch (err) { /* */ }
});
$('#play').addEventListener('pointermove', (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  const [px, py] = localPt(e);
  const pl = $('#play');
  drag.p.x = Math.max(0, Math.min(pl.clientWidth, px - drag.ox));
  drag.p.y = Math.max(0, Math.min(pl.clientHeight, py - drag.oy));
  place(drag.p);
});
function endDrag(e) {
  if (!drag || e.pointerId !== drag.id) return;
  const p = drag.p; drag = null;
  p.el.classList.remove('drag'); p.el.classList.add('fly');
  const snapDist = Math.max(40, Math.min(G.pw, G.ph) * 0.4);
  if (Math.hypot(p.x - p.tx, p.y - p.ty) < snapDist) {
    p.x = p.tx; p.y = p.ty; p.placed = true;
    G.placedSet.add(p.idx); G.placed++;
    p.el.classList.add('placed'); p.el.style.zIndex = 2;
    sfx.snap(); updateProgress();
    if (G.placed === G.n) setTimeout(win, 350);
  } else {
    p.x = p.hx; p.y = p.hy; p.s = G.trayScale;
    sfx.back();
  }
  place(p);
}
$('#play').addEventListener('pointerup', endDrag);
$('#play').addEventListener('pointercancel', endDrag);

/* ---------- Nút ---------- */
$('#gameBack').onclick = () => { sfx.back(); stopConfetti(); show('levels'); };
$('#hintBtn').onclick = () => {
  sfx.click();
  const bd = $('#board'); bd.classList.add('hint');
  clearTimeout(G.hintT); G.hintT = setTimeout(() => bd.classList.remove('hint'), 2000);
};
$('#winHome').onclick = () => { sfx.click(); stopConfetti(); $('#win').classList.remove('show'); show('home'); };
$('#winAgain').onclick = () => { sfx.click(); stopConfetti(); startGame(); };
$('#winNext').onclick = () => { sfx.click(); stopConfetti(); curPic = (curPic + 1) % PICS.length; startGame(); };

function win() {
  G.done = true;
  $('#board').classList.add('done');
  sfx.win();
  const msg = PRAISE[Math.floor(Math.random() * PRAISE.length)];
  $('#winMsg').textContent = msg;
  say(msg);
  confetti();
  setTimeout(() => { if (G.done) $('#win').classList.add('show'); }, 1400);
}

/* ---------- Pháo giấy ---------- */
let confT = null;
function confetti() {
  const cv = $('#confetti'), ctx = cv.getContext('2d');
  cv.width = innerWidth * DPR; cv.height = innerHeight * DPR;
  const ps = Array.from({ length: 160 }, () => ({
    x: Math.random() * innerWidth, y: -20 - Math.random() * innerHeight * 0.6,
    vx: (Math.random() - 0.5) * 3, vy: 2 + Math.random() * 4,
    r: 6 + Math.random() * 8, a: Math.random() * 6, va: (Math.random() - 0.5) * 0.3,
    c: COLORS[Math.floor(Math.random() * COLORS.length)], star: Math.random() < 0.25,
  }));
  const t0 = performance.now();
  cancelAnimationFrame(confT);
  const tick = (t) => {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (const p of ps) {
      p.x += p.vx; p.y += p.vy; p.a += p.va; p.vy += 0.03;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = p.c;
      if (p.star) { ctx.font = p.r * 2 + 'px serif'; ctx.fillText('⭐', -p.r, p.r); }
      else ctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2);
      ctx.restore();
    }
    if (t - t0 < 5000) confT = requestAnimationFrame(tick); else ctx.clearRect(0, 0, innerWidth, innerHeight);
  };
  confT = requestAnimationFrame(tick);
}
function stopConfetti() {
  cancelAnimationFrame(confT);
  const cv = $('#confetti'); cv.getContext('2d').clearRect(0, 0, cv.width, cv.height);
  G.done = false;
}

/* ---------- Đổi kích thước / xoay màn hình ---------- */
let rzT;
addEventListener('resize', () => {
  clearTimeout(rzT);
  rzT = setTimeout(() => { if ($('#game').classList.contains('active') && !drag && G.img) build(); }, 200);
});
// chặn kéo/zoom ngoài ý muốn trên iPad
document.addEventListener('gesturestart', (e) => e.preventDefault());
document.addEventListener('dblclick', (e) => e.preventDefault());

/* ---------- Khởi động ---------- */
DB.open().then(loadPics);

/* Giao diện: điều hướng bằng #, mỗi màn hình là một hàm trả về HTML + các hành động. */
'use strict';
const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const $ = (sel, el) => (el || document).querySelector(sel);
const $$ = (sel, el) => Array.from((el || document).querySelectorAll(sel));

const ICONS = {
  home: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  list: 'M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01',
  plus: 'M12 5v14M5 12h14',
  printer: 'M6 9V3h12v6M6 18H4a1 1 0 0 1-1-1v-6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6a1 1 0 0 1-1 1h-2M6 14h12v7H6z',
  more: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  clock: 'M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z',
  users: 'M16 20v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM22 20v-1a4 4 0 0 0-3-3.87M16 4.13a3.5 3.5 0 0 1 0 6.75',
  wallet: 'M3 7a2 2 0 0 1 2-2h13v4M3 7v11a2 2 0 0 0 2 2h15v-5M3 7h17v4h-4a2 2 0 0 0 0 4h4',
  gauge: 'M12 14l4-4M3.5 19a9.5 9.5 0 1 1 17 0z',
  box: 'M21 8l-9-5-9 5 9 5 9-5zM3 8v8l9 5 9-5V8M12 13v8',
  calc: 'M6 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM8 7h8M8 12h1M12 12h1M16 12h0M8 16h1M12 16h1M16 12v4',
  gear: 'M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1M15 4v4M9 10v4M17 16v4',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
  phone: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z',
  chat: 'M21 12a8 8 0 0 1-11.6 7.1L4 20l1.2-4.4A8 8 0 1 1 21 12z',
  folder: 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  check: 'M5 12l5 5 9-10',
  sheet: 'M4 4h16v16H4zM4 9h16M4 14h16M10 4v16',
  sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  moon: 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z'
};
const icon = (n) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + ICONS[n] + '"/></svg>';

const NAV = [
  { k: '', t: 'Tổng quan', i: 'home' }, { k: 'don', t: 'Đơn hàng', i: 'list' }, { k: 'san-xuat', t: 'Sản xuất', i: 'printer' },
  { k: 'cho-khach', t: 'Chờ khách', i: 'clock' }, { k: 'khach', t: 'Khách hàng', i: 'users' }, { k: 'thu-chi', t: 'Thu chi', i: 'wallet' },
  { k: 'nhan-duoc', t: 'Nhận được không?', i: 'gauge' }, { k: 'kho', t: 'Kho vật tư', i: 'box' }, { k: 'tinh-gia', t: 'Tính giá', i: 'calc' },
  { k: 'cai-dat', t: 'Cài đặt', i: 'gear' }
];
const BINS = [
  { k: 'khach', t: 'File khách gửi', d: 'Ảnh, nội dung khách gửi' }, { k: 'thietke', t: 'File thiết kế', d: 'File làm việc' },
  { k: 'duyet', t: 'Bản gửi duyệt', d: 'Ảnh mockup gửi khách' }, { k: 'in', t: 'File in', d: 'File chốt để in' }
];
const STATUS_ORDER = ['Mới', 'Tư vấn', 'Brief', 'Chờ tiền', 'Chờ cọc', 'Chờ ảnh', 'Dàn trang', 'Thiết kế', 'Chờ duyệt', 'Chờ góp ý', 'Sửa bản', 'Chốt file', 'Chờ in', 'In lại', 'Sản xuất', 'Bế ngoài', 'Đóng gói', 'Bàn giao', 'Đã gửi'];

/* ---------- tiện ích giao diện ---------- */
const D = () => S.st.D;
const due = (o) => o.hanSan || o.ngayGiao || '';
const active = () => D().orders.filter((o) => !o.done);
function toast(msg, ms) {
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t);
  setTimeout(() => t.remove(), ms || 2600);
}
function sheet(title, body, mount) {
  const bg = document.createElement('div'); bg.className = 'sheet-bg';
  bg.innerHTML = '<div class="sheet" role="dialog" aria-modal="true"><h2>' + esc(title) + '</h2>' + body + '</div>';
  const close = () => bg.remove();
  bg.addEventListener('click', (e) => { if (e.target === bg) close(); });
  document.body.appendChild(bg);
  if (mount) mount(bg.firstChild, close);
  const first = $('input:not([type=checkbox]),select,textarea', bg); if (first && window.innerWidth > 960) first.focus();
  return close;
}
function ask(title, msg, ok, danger) {
  return new Promise((res) => {
    sheet(title, '<p class="muted" style="margin:0">' + esc(msg) + '</p><div class="actions"><button class="btn" data-x="0">Thôi</button><button class="btn ' + (danger ? 'danger' : 'pri') + '" data-x="1">' + esc(ok) + '</button></div>', (el, close) => {
      $$('[data-x]', el).forEach((b) => b.onclick = () => { close(); res(b.dataset.x === '1'); });
    });
  });
}
function formData(el) {
  const o = {};
  $$('[name]', el).forEach((f) => { o[f.name] = f.type === 'checkbox' ? f.checked : f.value; });
  return o;
}
const opt = (list, cur, blank) => (blank ? '<option value="">' + esc(blank) + '</option>' : '') + list.map((v) => '<option' + (v === cur ? ' selected' : '') + '>' + esc(v) + '</option>').join('');
const field = (label, inner, cls) => '<label class="f ' + (cls || '') + '"><span>' + esc(label) + '</span>' + inner + '</label>';
const inp = (name, val, attrs) => '<input name="' + name + '" value="' + esc(val == null ? '' : val) + '" ' + (attrs || '') + '>';

function statusChip(o) {
  const c = o.done ? (o.trangThai === 'Hoàn tất' ? 'g' : 'r') : (o.dangCho === 'Khách' ? 'b' : 's');
  return '<span class="chip ' + c + '">' + esc(o.trangThai) + '</span>';
}
function dueChip(o) {
  const d = due(o); if (!d || o.done) return '';
  const late = o.quaHan; const diff = L.diffDays(d, L.today());
  return '<span class="chip ' + (late ? 'r' : diff <= 1 ? 'y' : '') + '">' + (o.hanSan ? 'Gửi sàn ' : 'Giao ') + esc(L.rel(d)) + '</span>';
}
function orderCard(o, opts) {
  opts = opts || {};
  const barCls = o.quaHan || o.cham ? 'late' : (o.dangCho === 'Bên ngoài' ? 'ngoai' : o.dangCho);
  const sel = opts.select ? '<span class="sel">' + (opts.picked ? icon('check') : '') + '</span>' : '';
  const href = opts.select ? '' : ' href="#/don/' + encodeURIComponent(o.id) + '"';
  return '<a class="oc' + (opts.picked ? ' picked' : '') + '"' + href + (opts.select ? ' data-act="pick" data-id="' + esc(o.id) + '" role="button"' : '') + '>' +
    '<span class="bar ' + esc(barCls) + '"></span><div class="grow">' +
    '<div class="t1"><span class="name">' + esc(o.ten) + '</span><span class="money">' + (o.tong ? L.money(o.tong) : '') + '</span></div>' +
    '<div class="t2">' + esc(o.id) + (o.sanPham ? ' · ' + esc(o.sanPham) : '') + (opts.extra ? ' · ' + opts.extra : '') + '</div>' +
    '<div class="t3">' + statusChip(o) + dueChip(o) +
    (o.cham ? '<span class="chip r">chờ ' + o.gioCho + ' giờ</span>' : '') +
    (o.kenh ? '<span class="chip">' + esc(o.kenh) + '</span>' : '') +
    (o.local ? '<span class="chip local">chưa gửi lên</span>' : '') + '</div></div>' + sel + '</a>';
}
const olist = (list, opts) => list.length ? '<div class="olist">' + list.map((o) => orderCard(o, opts)).join('') + '</div>' : '<div class="empty"><div class="big">🐝</div>Không có đơn nào.</div>';
const byDue = (a, b) => (due(a) || '9999') < (due(b) || '9999') ? -1 : (due(a) || '9999') > (due(b) || '9999') ? 1 : 0;
function colorOf(pct, nguong) { return pct > 100 ? '#b3261e' : pct > nguong ? '#e0a400' : '#5aa77a'; }
function barsHtml(bars) {
  const max = Math.max(100, ...bars.map((b) => Math.min(b.pct, 160)));
  return '<div class="bars">' + bars.map((b) => '<div class="b" title="' + b.used + '/' + b.cap + ' phút"><span class="p">' + (b.cap ? Math.min(b.pct, 999) + '%' : 'nghỉ') + '</span><i style="height:' +
    Math.max(3, Math.round(Math.min(b.pct, 160) / max * 100)) + '%;background:' + (b.cap ? colorOf(b.pct, b.nguong) : 'var(--line)') + '"></i><span class="d">' + b.thu + '</span></div>').join('') + '</div>';
}
function lightHtml(r) {
  if (!r || !r.mau) return '';
  const msg = { Xanh: 'Nhận thoải mái, vẫn còn dư phòng.', Vàng: 'Nhận được nhưng sẽ phải dùng phần dự phòng, dễ căng.', Đỏ: 'Không kịp với ngày này nếu giữ các đơn khác đúng hẹn.' }[r.mau];
  return '<div class="light ' + r.mau + '"><span class="dot"></span><div><div>' + r.mau + ': ' + msg + '</div><div class="small" style="font-weight:500">' +
    (r.somNhatXanh ? 'Sớm nhất thoải mái: ' + relDm(r.somNhatXanh) : 'Chưa tìm được ngày xanh trong 90 ngày') +
    (r.somNhatVang && r.somNhatVang !== r.somNhatXanh ? ' · Sớm nhất nếu dồn: ' + L.dm(r.somNhatVang) : '') + ' · Ước tính ' + Math.round(r.phut || 0) + ' phút làm</div></div></div>';
}

const relDm = (d) => { const r = L.rel(d); return r === L.dm(d) ? r : r + ' (' + L.dm(d) + ')'; };
/* ---------- trạng thái đồng bộ ---------- */
function syncInfo() {
  const s = S.st; const n = s.queue.length;
  if (!s.cfg.url || !s.cfg.key) return { cls: 'off', t: 'Chưa nhập khóa' };
  if (s.syncing) return { cls: 'wait run', t: 'Đang đồng bộ' };
  if (!s.online) return { cls: 'off', t: 'Offline' + (n ? ' · ' + n + ' chờ gửi' : '') };
  if (s.error) return { cls: 'err', t: 'Lỗi đồng bộ' + (n ? ' · ' + n + ' chờ' : '') };
  if (n) return { cls: 'wait', t: n + ' thay đổi chờ gửi' };
  return { cls: 'ok', t: 'Đã đồng bộ ' + (s.lastSync ? L.dt(s.lastSync).slice(6) : '') };
}
const syncBtn = () => { const i = syncInfo(); return '<button class="sync ' + i.cls + '" data-act="sync" title="' + esc(i.t) + '"><span class="dot"></span><span class="lbl">' + esc(i.t) + '</span></button>'; };

/* ---------- sáng / tối ---------- */
const THEME = {
  get: () => localStorage.getItem('theme') || 'auto',
  isDark: () => { const t = THEME.get(); return t === 'dark' || (t === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches); },
  apply() {
    const dark = THEME.isDark(); document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = dark ? '#15110d' : '#facb57';
  },
  set(t) { localStorage.setItem('theme', t); THEME.apply(); }
};
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { THEME.apply(); if (S.st.D) R(); });
const themeBtn = () => '<button class="theme-btn" data-act="theme" aria-label="Đổi chế độ sáng / tối" title="Đổi chế độ sáng / tối">' + icon(THEME.isDark() ? 'sun' : 'moon') + '</button>';

/* ================= MÀN HÌNH ================= */
const V = {};
let draft = null; // dữ liệu chuyển từ "Nhận được không?" sang "Nhập đơn"

/* ----- Tổng quan ----- */
V[''] = () => {
  const d = D(); const today = L.today(); const act = active();
  const todayDue = act.filter((o) => due(o) === today);
  const late = act.filter((o) => o.quaHan || o.cham);
  const khach = act.filter((o) => o.dangCho === 'Khách');
  const mine = act.filter((o) => o.dangCho === 'Mình').sort((a, b) => (b.quaHan - a.quaHan) || byDue(a, b));
  const month = today.slice(0, 7);
  const thu = d.thuChi.filter((t) => t.ngay.slice(0, 7) === month && t.loai === 'Thu').reduce((s, t) => s + L.num(t.soTien), 0);
  const chi = d.thuChi.filter((t) => t.ngay.slice(0, 7) === month && t.loai !== 'Thu').reduce((s, t) => s + L.num(t.soTien), 0);
  const phaiThu = act.filter((o) => o.cachThu !== 'COD sàn').reduce((s, o) => s + o.conLai, 0);
  const cap = L.capacity(d, {});
  const low = d.vatTu.filter((v) => v.mucBao > 0 && v.ton <= v.mucBao);
  const moc = [];
  act.filter((o) => o.loai === 'Thiệp cưới').forEach((o) => {
    [['mocChot', 'Chốt mẫu'], ['mocBe', 'Gửi bế']].forEach(([k, t]) => { if (o[k] && L.diffDays(o[k], today) >= 0 && L.diffDays(o[k], today) <= 7) moc.push({ o, t, d: o[k] }); });
  });
  moc.sort((a, b) => (a.d < b.d ? -1 : 1));
  const h = new Date().getHours(); const hi = h < 11 ? 'Chào buổi sáng' : h < 14 ? 'Chào buổi trưa' : h < 18 ? 'Chào buổi chiều' : 'Chào buổi tối';
  const noCfg = !S.st.cfg.key ? '<div class="banner info">Chưa kết nối Google Sheet. App vẫn dùng được trên máy này, dữ liệu sẽ gửi lên khi bạn <a href="#/cai-dat">nhập mã ghép hoặc khóa API</a>.</div>' : '';
  return {
    title: hi + ' 🐝',
    html: noCfg + '<div class="kpis">' +
      '<a class="kpi" href="#/don"><div class="l">Đơn đang làm</div><div class="v">' + act.length + '</div></a>' +
      '<a class="kpi hot" href="#/don?v=ngay"><div class="l">Giao / gửi hôm nay</div><div class="v">' + todayDue.length + '</div></a>' +
      '<a class="kpi" href="#/don?loc=tre"><div class="l">Trễ hoặc chờ lâu</div><div class="v" style="color:' + (late.length ? 'var(--red)' : 'inherit') + '">' + late.length + '</div></a>' +
      '<a class="kpi" href="#/cho-khach"><div class="l">Đang chờ khách</div><div class="v">' + khach.length + '</div></a></div>' +
      '<div class="cols two"><div class="card"><div class="sec-h"><h2>Việc của mình</h2><a class="small" href="#/don?loc=minh">Xem hết</a></div>' +
      olist(mine.slice(0, 8)) + '</div><div class="stack">' +
      '<div class="card"><div class="sec-h"><h2>Tải 7 ngày tới</h2><a class="small" href="#/nhan-duoc">Kiểm tra đơn mới</a></div><div class="tiny muted">Phần trăm phút làm so với công suất từng ngày</div>' + barsHtml(cap.bars) + '</div>' +
      '<div class="card"><h2>Tiền tháng này</h2><div class="sum"><span class="muted">Đã thu</span><b class="num" style="color:var(--green)">' + L.money(thu) + '</b></div>' +
      '<div class="sum"><span class="muted">Đã chi</span><b class="num">' + L.money(chi) + '</b></div>' +
      '<div class="sum"><span class="muted">Khách còn nợ (không tính COD)</span><b class="num" style="color:var(--yellow)">' + L.money(phaiThu) + '</b></div><a class="btn sm block" href="#/thu-chi" style="margin-top:8px">Mở sổ thu chi</a></div>' +
      (moc.length ? '<div class="card"><h2>Mốc thiệp cưới 7 ngày tới</h2>' + moc.map((m) => '<div class="sum"><a href="#/don/' + encodeURIComponent(m.o.id) + '">' + esc(m.o.ten) + '</a><span>' + m.t + ' ' + L.rel(m.d) + '</span></div>').join('') + '</div>' : '') +
      (low.length ? '<div class="card"><h2>Sắp hết vật tư</h2>' + low.map((v) => '<div class="sum"><span>' + esc(v.ten) + '</span><b style="color:var(--red)">' + v.ton + ' ' + esc(v.donVi) + '</b></div>').join('') + '</div>' : '') +
      '</div></div>'
  };
};

/* ----- Đơn hàng ----- */
const listState = { q: '', loc: 'dang', v: 'ngay', loai: '', m: '', day: '' };
V.don = (p, q) => {
  if (p[1]) return V.chiTiet(decodeURIComponent(p[1]), q);
  if (q.loc) listState.loc = q.loc; if (q.v) listState.v = q.v;
  const s = listState; const d = D();
  const LOC = [['dang', 'Đang làm'], ['minh', 'Việc của mình'], ['khach', 'Chờ khách'], ['ngoai', 'Bên ngoài'], ['tre', 'Trễ / chậm'], ['xong', 'Đã xong']];
  let list = d.orders.filter((o) => {
    switch (s.loc) {
      case 'minh': return !o.done && o.dangCho === 'Mình';
      case 'khach': return !o.done && o.dangCho === 'Khách';
      case 'ngoai': return !o.done && o.dangCho === 'Bên ngoài';
      case 'tre': return !o.done && (o.quaHan || o.cham);
      case 'xong': return o.done;
      default: return !o.done;
    }
  });
  if (s.loai) list = list.filter((o) => o.loai === s.loai);
  if (s.q) { const n = L.norm(s.q); list = list.filter((o) => L.norm([o.id, o.ten, o.sdt, o.maSan, o.sanPham, o.ghiChu].join(' ')).indexOf(n) >= 0); }
  let body = '';
  if (s.v === 'bang') {
    const cols = STATUS_ORDER.concat(L.lists(d).done).map((st) => ({ st, os: list.filter((o) => o.trangThai === st).sort(byDue) })).filter((c) => c.os.length);
    body = cols.length ? '<div class="board">' + cols.map((c) => '<div class="colm"><h3>' + esc(c.st) + '<span class="muted">' + c.os.length + '</span></h3>' + olist(c.os) + '</div>').join('') + '</div>' : olist([]);
  } else if (s.v === 'lich') {
    const m = s.m || L.today().slice(0, 7); const first = L.parse(m + '-01'); const start = L.addDays(m + '-01', -((first.getDay() + 6) % 7));
    const counts = {}; list.forEach((o) => { const k = due(o); if (k) counts[k] = (counts[k] || 0) + 1; });
    let cells = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((w) => '<div class="wd">' + w + '</div>').join('');
    for (let i = 0; i < 42; i++) {
      const day = L.addDays(start, i); const n = counts[day] || 0;
      cells += '<button class="c' + (day.slice(0, 7) !== m ? ' out' : '') + (day === L.today() ? ' today' : '') + (day === s.day ? ' on' : '') + '" data-act="day" data-d="' + day + '"><b>' + Number(day.slice(8)) + '</b>' +
        (n ? '<span class="n ' + (n >= 6 ? 'hi' : n >= 3 ? 'mid' : 'lo') + '">' + n + ' đơn</span>' : '') + '</button>';
    }
    const pm = L.addDays(m + '-01', -1).slice(0, 7); const nm = L.addDays(m + '-28', 5).slice(0, 7);
    body = '<div class="card"><div class="row" style="justify-content:space-between;margin-bottom:8px"><button class="btn sm" data-act="month" data-m="' + pm + '">‹</button><b>Tháng ' + Number(m.slice(5)) + '/' + m.slice(0, 4) +
      '</b><button class="btn sm" data-act="month" data-m="' + nm + '">›</button></div><div class="cal">' + cells + '</div></div>' +
      (s.day ? '<div class="dayh"><b>' + WD[L.dow(s.day)] + ' ' + L.dm(s.day) + '</b><span class="muted">' + L.rel(s.day) + '</span></div>' + olist(list.filter((o) => due(o) === s.day)) : '<p class="muted small">Chạm vào một ngày để xem đơn phải giao hoặc gửi sàn ngày đó.</p>');
  } else {
    const groups = {}; const today = L.today();
    list.slice().sort(byDue).forEach((o) => { const d0 = due(o); const k = !d0 ? 'none' : (d0 < today && !o.done ? 'late' : d0); (groups[k] || (groups[k] = [])).push(o); });
    const keys = Object.keys(groups).sort((a, b) => (a === 'late' ? -1 : b === 'late' ? 1 : a === 'none' ? 1 : b === 'none' ? -1 : a < b ? -1 : 1));
    if (s.loc === 'xong') keys.reverse();
    body = keys.length ? keys.map((k) => '<div class="dayh' + (k === 'late' ? ' late' : '') + '"><b>' + (k === 'late' ? 'Quá hạn' : k === 'none' ? 'Chưa hẹn ngày' : WD[L.dow(k)] + ' ' + L.dm(k)) +
      '</b><span class="muted">' + (k.length === 10 ? L.rel(k) + ' · ' : '') + groups[k].length + ' đơn</span></div>' + olist(groups[k])).join('') : olist([]);
  }
  const vs = [['ngay', 'Theo ngày'], ['bang', 'Theo trạng thái'], ['lich', 'Lịch tháng']];
  return {
    title: 'Đơn hàng', keepFocus: true,
    actions: '<a class="btn pri sm" href="#/moi">' + icon('plus') + ' Đơn mới</a>',
    html: '<div class="row wrap"><div class="search grow" style="min-width:220px">' + icon('search') + '<input type="search" placeholder="Tìm tên, SĐT, mã đơn, sản phẩm" value="' + esc(s.q) + '" data-in="q"></div>' +
      '<div class="seg">' + vs.map(([k, t]) => '<button class="' + (s.v === k ? 'on' : '') + '" data-act="view" data-v="' + k + '">' + t + '</button>').join('') + '</div></div>' +
      '<div class="filters">' + LOC.map(([k, t]) => '<button class="' + (s.loc === k ? 'on' : '') + '" data-act="loc" data-v="' + k + '">' + t + '</button>').join('') +
      '<span style="width:8px;flex:none"></span>' + L.lists(d).loai.map((t) => '<button class="' + (s.loai === t ? 'on' : '') + '" data-act="loai" data-v="' + esc(t) + '">' + esc(t) + '</button>').join('') + '</div>' +
      '<div class="tiny muted" style="margin:6px 2px 4px">' + list.length + ' đơn</div>' + body,
    on: {
      view: (el) => { s.v = el.dataset.v; R(); }, loc: (el) => { s.loc = el.dataset.v; R(); }, loai: (el) => { s.loai = s.loai === el.dataset.v ? '' : el.dataset.v; R(); },
      month: (el) => { s.m = el.dataset.m; s.day = ''; R(); }, day: (el) => { s.day = el.dataset.d; R(); }
    },
    input: { q: (el) => { s.q = el.value; R(true); } }
  };
};

/* ----- Chi tiết đơn ----- */
const urls = {};
V.chiTiet = (id, q) => {
  const d = D(); const o = d.orders.find((x) => x.id === id);
  if (!o) return { title: 'Không thấy đơn', back: '#/don', html: '<div class="empty"><div class="big">🔍</div>Không tìm thấy đơn ' + esc(id) + '. Có thể đơn đã xong quá 120 ngày.</div>' };
  const tab = q.tab || 'thong-tin';
  const flow = L.lists(d).flows[o.loai] || []; const idx = flow.indexOf(o.trangThai);
  const TABS = [['thong-tin', 'Thông tin'], ['san-pham', 'Sản phẩm'], ['file', 'File'], ['tien', 'Tiền'], ['lich-su', 'Lịch sử']];
  const files = d.files.filter((f) => f.orderId === id);
  let body = '';
  if (tab === 'thong-tin') {
    const kv = [['Khách', o.khach], ['SĐT', o.sdt ? '<a href="tel:' + esc(o.sdt) + '">' + esc(o.sdt) + '</a>' : ''], ['Kênh', o.kenh], ['Mã đơn sàn', o.maSan], ['Loại đơn', o.loai], ['Địa chỉ', o.diaChi],
      ['Cách giao', o.cachGiao], ['Ngày nhận', L.dm(o.ngayNhan)], ['Hẹn giao', o.ngayGiao ? L.dm(o.ngayGiao) + ' (' + L.rel(o.ngayGiao) + ')' : ''], ['Hạn gửi sàn', o.hanSan ? L.dm(o.hanSan) + ' (' + L.rel(o.hanSan) + ')' : ''],
      ['Ngày cưới', L.dm(o.ngayCuoi)], ['Chốt mẫu', L.dm(o.mocChot)], ['Gửi bế', L.dm(o.mocBe)], ['Cần file khách', o.canFile], ['Cần duyệt mẫu', o.canDuyet], ['Vòng sửa', o.vongSua ? o.vongSua + ' / miễn phí ' + (d.settings.vongSuaFree || 2) : ''],
      ['Mã lô in', o.maLo], ['Ghi chú', esc(o.ghiChu)]];
    const c = o.maKH && d.customers.find((x) => x.id === o.maKH);
    body = '<div class="card"><dl class="kv">' + kv.filter((r) => r[1] && r[1] !== 'Không').map((r) => '<dt>' + r[0] + '</dt><dd>' + (r[0] === 'SĐT' || r[0] === 'Ghi chú' ? r[1] : esc(r[1])) + '</dd>').join('') + '</dl>' +
      '<div class="row wrap" style="margin-top:14px"><button class="btn sm" data-act="edit">Sửa thông tin</button>' +
      (o.linkChat ? '<a class="btn sm" href="' + esc(o.linkChat) + '" target="_blank" rel="noopener">' + icon('chat') + ' Mở chat</a>' : '') +
      (o.linkThuMuc ? '<a class="btn sm" href="' + esc(o.linkThuMuc) + '" target="_blank" rel="noopener">' + icon('folder') + ' Thư mục Drive</a>' : '') +
      (c ? '<a class="btn sm" href="#/khach/' + encodeURIComponent(c.id) + '">' + icon('users') + ' Hồ sơ khách</a>' : '') + '</div></div>';
  } else if (tab === 'san-pham') {
    const items = o._items;
    body = '<div class="card"><div class="sec-h"><h2>Sản phẩm</h2><button class="btn sm" data-act="items">Sửa sản phẩm</button></div>' +
      (items.length ? '<table class="tbl"><thead><tr><th>Món</th><th class="r">SL</th><th class="r">Thành tiền</th></tr></thead><tbody>' + items.map((it) => '<tr><td>' + esc(it.ten) +
        '<div class="tiny muted">' + esc([it.quyCach, it.soTo ? it.soTo + ' tờ A3' : ''].filter(Boolean).join(' · ')) + '</div></td><td class="r num">' + it.sl + '</td><td class="r num">' + L.money(it.thanhTien) + '</td></tr>').join('') + '</tbody></table>' : '<p class="muted">Chưa có sản phẩm.</p>') +
      '<div class="sum big"><span>Tổng đơn</span><span class="num">' + L.money(o.tong) + '</span></div><div class="tiny muted">' + (o.soTo ? o.soTo + ' tờ A3 · ' : '') + (o.quyCach ? esc(o.quyCach) : '') + '</div></div>';
  } else if (tab === 'file') {
    body = '<div class="bins">' + BINS.map((b) => {
      const fs = files.filter((f) => f.bin === b.k);
      return '<div class="card bin"><h3>' + b.t + '<span class="tiny muted">' + fs.length + ' file</span></h3><div class="tiny muted" style="margin-bottom:8px">' + b.d + '</div><div class="thumbs">' +
        fs.map((f) => {
          const src = f.thumb || urls[f.id] || ''; const ext = (f.name.split('.').pop() || 'file').toUpperCase().slice(0, 4);
          const href = f.url || urls[f.id] || '#';
          return '<a class="th" href="' + esc(href) + '" target="_blank" rel="noopener" data-fid="' + esc(f.id) + '">' + (src ? '<img src="' + esc(src) + '" alt="" loading="lazy">' : '<span class="doc">' + esc(ext) + '</span>') +
            '<span class="nm">' + esc(f.name) + '</span>' + (f.pending ? '<span class="chip y pend">chờ gửi</span>' : '') + '<button class="x" data-act="delfile" data-id="' + esc(f.id) + '" aria-label="Xóa">×</button></a>';
        }).join('') +
        '<label class="addfile">+ Thêm<br>ảnh / file<input type="file" multiple accept="image/*,application/pdf,.ai,.psd,.zip" hidden data-ch="file" data-bin="' + b.k + '"></label></div></div>';
    }).join('') + '</div><p class="tiny muted">File lưu vào thư mục Drive của đơn. Khi offline, file được giữ trên máy và tự gửi lên khi có mạng.' +
      (o.trangThai === 'Chờ ảnh' ? ' Thêm file vào "File khách gửi" sẽ tự chuyển đơn sang bước tiếp.' : '') + '</p>';
    files.filter((f) => f.pending && !f.thumb && !urls[f.id]).forEach((f) => S.localUrl(f.id).then((u) => { if (u) { urls[f.id] = u; R(); } }));
  } else if (tab === 'tien') {
    const pays = d.thuChi.filter((t) => t.maDon === id);
    body = '<div class="card"><div class="sum"><span class="muted">Tổng đơn</span><b class="num">' + L.money(o.tong) + '</b></div><div class="sum"><span class="muted">Đã thu</span><b class="num" style="color:var(--green)">' + L.money(o.daThu) +
      '</b></div><div class="sum big"><span>Còn lại</span><span class="num" style="color:' + (o.conLai ? 'var(--yellow)' : 'var(--green)') + '">' + L.money(o.conLai) + '</span></div>' +
      '<div class="row wrap" style="margin-top:6px"><span class="chip">' + esc(o.cachThu) + '</span><span class="chip ' + (/đủ|đối soát/i.test(o.ttTien) ? 'g' : 'y') + '">' + esc(o.ttTien) + '</span></div></div>' +
      '<div class="card"><h2>Ghi nhận tiền</h2><div class="fgrid two">' + field('Số tiền', inp('amount', o.conLai || '', 'inputmode="numeric" placeholder="vd 150000"')) + field('Tài khoản', inp('account', '', 'placeholder="Momo, VCB, tiền mặt..."')) + '</div>' +
      field('Ghi chú', inp('note', '', 'placeholder="Cọc, thu đủ, sàn trả..."'), '') + '<button class="btn pri block" style="margin-top:12px" data-act="pay">Lưu khoản thu</button></div>' +
      (pays.length ? '<div class="card"><h2>Các lần thu</h2>' + pays.map((t) => '<div class="sum"><span>' + L.dm(t.ngay) + ' · ' + esc(t.hangMuc) + (t.taiKhoan ? ' · ' + esc(t.taiKhoan) : '') + '</span><b class="num">' + L.money(t.soTien) + '</b></div>').join('') + '</div>' : '');
  } else {
    const logs = d.log.filter((l) => l.orderId === id).slice().sort((a, b) => (a.t < b.t ? 1 : -1));
    body = '<div class="card"><div class="row"><input name="note" placeholder="Thêm ghi chú vào lịch sử..." class="grow"><button class="btn pri" data-act="note">Lưu</button></div></div><div class="card"><ul class="timeline">' +
      logs.map((l) => '<li><div class="tiny muted">' + L.dt(l.t) + (l.local ? ' · chưa gửi lên' : '') + '</div><div>' + (l.sang ? '<b>' + esc(l.tu ? l.tu + ' → ' : '') + esc(l.sang) + '</b> ' : '') + esc(l.note) + '</div></li>').join('') + '</ul></div>';
  }
  const steps = flow.length ? '<div class="steps">' + flow.map((s, i) => '<i class="' + (i < idx ? 'done' : i === idx ? 'cur' : '') + '"></i>').join('') + '</div>' : '';
  const late = o.quaHan ? '<span class="chip r">Quá hạn</span>' : '';
  const head = '<div class="card head-card"><div class="row" style="align-items:flex-start"><div class="grow"><div class="tiny muted">' + esc(o.id) + ' · ' + esc(o.loai) + (o.kenh ? ' · ' + esc(o.kenh) : '') + '</div>' +
    '<div class="st">' + esc(o.trangThai) + '</div><div class="row wrap" style="gap:6px;margin-top:6px">' + (o.dangCho ? '<span class="chip ' + (o.dangCho === 'Khách' ? 'b' : 's') + '">Đang chờ: ' + esc(o.dangCho) + '</span>' : '') + dueChip(o) + late +
    (o.cham ? '<span class="chip r">đã ' + o.gioCho + ' giờ</span>' : '') + (o.local ? '<span class="chip local">chưa gửi lên</span>' : '') + '</div></div><div style="text-align:right"><div class="tiny muted">Còn lại</div><b class="num">' + L.money(o.conLai) + '</b></div></div>' + steps +
    (o.buocTiep ? '<div class="tiny muted">Bước tiếp: ' + esc(o.buocTiep) + '</div>' : '') + '</div>';
  const actbar = o.done ? '' : '<div class="actbar">' + (o.suaDuoc ? '<button class="btn" data-act="revise">Khách sửa</button>' : '') +
    (o.buocTiep ? '<button class="btn pri" data-act="next">' + esc(o.buocTiep) + ' ' + icon('arrow') + '</button>' : '') + '<button class="btn" style="flex:0 0 52px" data-act="more" aria-label="Thêm">⋯</button></div>';
  return {
    title: o.ten, back: '#/don',
    html: head + '<div class="tabs">' + TABS.map(([k, t]) => '<a class="' + (k === tab ? 'on' : '') + '" href="#/don/' + encodeURIComponent(id) + '?tab=' + k + '" data-replace>' + t + (k === 'file' && files.length ? ' (' + files.length + ')' : '') + '</a>').join('') + '</div>' + body + actbar,
    on: {
      next: () => { S.op({ type: 'changeStatus', id, status: o.buocTiep, note: '' }); toast('Đã chuyển sang ' + o.buocTiep); },
      revise: () => sheet('Khách yêu cầu sửa', field('Khách muốn sửa gì?', '<textarea name="note" placeholder="vd: đổi màu nền, sửa tên cô dâu"></textarea>') +
        (o.vongSua >= (d.settings.vongSuaFree || 2) ? '<div class="banner warn" style="margin-top:10px">Đã hết ' + (d.settings.vongSuaFree || 2) + ' vòng sửa miễn phí, cân nhắc báo phí.</div>' : '') +
        '<div class="actions"><button class="btn" data-x>Thôi</button><button class="btn pri" data-ok>Ghi nhận</button></div>', (el, close) => {
        $('[data-x]', el).onclick = close;
        $('[data-ok]', el).onclick = () => { const n = $('[name=note]', el).value.trim(); S.op({ type: 'changeStatus', id, status: L.reviseStatus(o, o.trangThai, d), note: 'Khách yêu cầu sửa' + (n ? ': ' + n : ''), revise: true }); close(); };
      }),
      more: () => sheet('Thao tác khác', '<div class="stack">' + (['Chờ in', 'Sản xuất', 'Đóng gói', 'Đã gửi'].indexOf(o.trangThai) >= 0 ? '<button class="btn block" data-s="In lại">In lại (lỗi in, hỏng)</button>' : '') +
        (o.trangThai === 'Đã gửi' ? '<button class="btn block" data-s="Hoàn hàng">Hoàn hàng</button>' : '') +
        '<label class="f"><span>Chuyển thẳng sang trạng thái</span><select name="st">' + opt(flow, o.trangThai) + '</select></label><button class="btn block" data-go>Chuyển</button>' +
        '<button class="btn danger block" data-s="Hủy">Hủy đơn</button></div>', (el, close) => {
        $$('[data-s]', el).forEach((b) => b.onclick = async () => { close(); if (b.dataset.s === 'Hủy' && !(await ask('Hủy đơn này?', 'Đơn sẽ chuyển sang Hủy và không tính vào công suất nữa.', 'Hủy đơn', true))) return; S.op({ type: 'changeStatus', id, status: b.dataset.s, note: '' }); });
        $('[data-go]', el).onclick = () => { const v = $('[name=st]', el).value; close(); if (v !== o.trangThai) S.op({ type: 'changeStatus', id, status: v, note: 'Chuyển tay' }); };
      }),
      edit: () => editOrder(o),
      items: () => editItems(o),
      pay: () => {
        const c = $('.content'); const a = L.num($('[name=amount]', c).value);
        if (!(a > 0)) return toast('Nhập số tiền lớn hơn 0');
        S.op({ type: 'addPayment', id, amount: a, note: $('[name=note]', c).value.trim(), account: $('[name=account]', c).value.trim() }); toast('Đã ghi ' + L.money(a));
      },
      note: () => { const n = $('.content [name=note]').value.trim(); if (n) S.op({ type: 'addLog', id, note: n }); },
      delfile: async (el, e) => {
        e.preventDefault(); e.stopPropagation();
        const f = files.find((x) => x.id === el.dataset.id);
        if (await ask('Xóa file?', (f ? f.name : '') + ' sẽ vào thùng rác Google Drive (khôi phục được trong 30 ngày).', 'Xóa', true)) S.op({ type: 'deleteFile', fileId: el.dataset.id });
      }
    },
    change: {
      file: async (el) => {
        const list = Array.from(el.files || []); if (!list.length) return;
        const big = list.filter((f) => f.size > 35 * 1024 * 1024);
        if (big.length) toast('Có file quá 35MB, hãy tải trực tiếp vào thư mục Drive.', 4000);
        for (const f of list.filter((x) => x.size <= 35 * 1024 * 1024)) await S.addFile(id, el.dataset.bin, f, el.dataset.bin === 'khach' && o.trangThai === 'Chờ ảnh');
        toast('Đã thêm ' + list.length + ' file' + (navigator.onLine ? ', đang gửi lên Drive' : ', sẽ gửi khi có mạng'));
      }
    }
  };
};

function editOrder(o) {
  const d = D(); const ls = L.lists(d);
  const F = [['Khách', 'khach', 'text'], ['SĐT', 'sdt', 'tel'], ['Link chat', 'linkChat', 'url'], ['Địa chỉ', 'diaChi', 'text'], ['Mã đơn sàn', 'maSan', 'text'],
    ['Ngày hẹn giao', 'ngayGiao', 'date'], ['Hạn gửi sàn', 'hanSan', 'date']].concat(o.loai === 'Thiệp cưới' ? [['Ngày cưới', 'ngayCuoi', 'date']] : []).concat([['Tổng tiền', 'tong', 'number'], ['Link video', 'linkVideo', 'url']]);
  sheet('Sửa thông tin đơn', '<div class="fgrid two">' + F.map(([lb, k, t]) => field(lb, inp(k, o[k] || '', 'type="' + t + '"' + (t === 'number' ? ' inputmode="numeric"' : '')))).join('') +
    field('Kênh', '<select name="kenh">' + opt(ls.kenh, o.kenh, '—') + '</select>') + field('Cách giao', '<select name="cachGiao">' + opt(ls.cachGiao, o.cachGiao, '—') + '</select>') +
    field('Cách thu', '<select name="cachThu">' + opt(ls.cachThu, o.cachThu) + '</select>') + '</div>' +
    '<label class="check"><input type="checkbox" name="canFile"' + (o.canFile === 'Có' ? ' checked' : '') + '> Cần file / ảnh của khách</label>' +
    '<label class="check"><input type="checkbox" name="canDuyet"' + (o.canDuyet === 'Có' ? ' checked' : '') + '> Cần khách duyệt mẫu</label>' +
    field('Ghi chú', '<textarea name="ghiChu">' + esc(o.ghiChu) + '</textarea>') +
    '<div class="actions"><button class="btn" data-x>Thôi</button><button class="btn pri" data-ok>Lưu</button></div>', (el, close) => {
    $('[data-x]', el).onclick = close;
    $('[data-ok]', el).onclick = () => {
      const v = formData(el); const patch = {};
      const MAP = { khach: 'Khách', sdt: 'SĐT', linkChat: 'Link chat', diaChi: 'Địa chỉ', maSan: 'Mã đơn sàn', ngayGiao: 'Ngày hẹn giao', hanSan: 'Hạn gửi sàn', ngayCuoi: 'Ngày cưới',
        tong: 'Tổng tiền', linkVideo: 'Link video', kenh: 'Kênh', cachGiao: 'Cách giao', cachThu: 'Cách thu', ghiChu: 'Ghi chú' };
      Object.keys(MAP).forEach((k) => { if (k in v && String(v[k]) !== String(o[k] == null ? '' : o[k])) patch[MAP[k]] = v[k]; });
      ['canFile', 'canDuyet'].forEach((k) => { const val = v[k] ? 'Có' : 'Không'; if (val !== o[k]) patch[k === 'canFile' ? 'Cần file' : 'Cần duyệt'] = val; });
      if (Object.keys(patch).length) { S.op({ type: 'updateOrder', id: o.id, patch }); toast('Đã lưu'); }
      close();
    };
  });
}

function itemRows(items, prods) {
  return items.map((it, i) => '<div class="it" data-i="' + i + '">' + field('Sản phẩm', '<input name="ten" list="dl-sp" value="' + esc(it.ten || '') + '" placeholder="Chọn hoặc gõ tên">') +
    field('SL', inp('sl', it.sl || '', 'inputmode="numeric"')) + field('Đơn giá', inp('gia', it.gia === undefined ? '' : it.gia, 'inputmode="numeric" placeholder="theo bảng giá"')) +
    '<button class="btn ghost sm" data-del="' + i + '" aria-label="Bỏ" style="color:var(--red)">×</button></div>').join('') +
    '<datalist id="dl-sp">' + prods.filter((p) => p.dangBan).map((p) => '<option value="' + esc(p.ten) + '">' + esc(p.ma + ' · ' + L.money(p.gia)) + '</option>').join('') + '</datalist>';
}
function readItems(el, prods) {
  return $$('.it', el).map((r) => {
    const ten = $('[name=ten]', r).value.trim(); const p = prods.find((x) => x.ten === ten || x.ma === ten);
    const gia = $('[name=gia]', r).value.trim();
    return { ma: p ? p.ma : '', ten: p ? p.ten : ten, sl: L.num($('[name=sl]', r).value), gia: gia === '' ? undefined : L.num(gia) };
  }).filter((it) => it.ten && it.sl > 0);
}
function editItems(o) {
  const prods = D().products; let items = o._items.map((it) => ({ ma: it.ma, ten: it.ten, sl: it.sl, gia: it.gia }));
  if (!items.length) items = [{}];
  sheet('Sửa sản phẩm', '<div class="items"></div><button class="btn sm" data-add style="margin-top:10px">+ Thêm món</button>' +
    '<label class="check"><input type="checkbox" name="keep"> Giữ nguyên tổng tiền đã báo khách (' + L.money(o.tong) + ')</label>' +
    '<div class="actions"><button class="btn" data-x>Thôi</button><button class="btn pri" data-ok>Lưu</button></div>', (el, close) => {
    const box = $('.items', el);
    const draw = () => { box.innerHTML = itemRows(items, prods); $$('[data-del]', box).forEach((b) => b.onclick = () => { items = readItemsRaw(); items.splice(Number(b.dataset.del), 1); draw(); }); };
    const readItemsRaw = () => $$('.it', box).map((r) => ({ ten: $('[name=ten]', r).value, sl: $('[name=sl]', r).value, gia: $('[name=gia]', r).value === '' ? undefined : $('[name=gia]', r).value }));
    draw();
    $('[data-add]', el).onclick = () => { items = readItemsRaw(); items.push({}); draw(); };
    $('[data-x]', el).onclick = close;
    $('[data-ok]', el).onclick = () => { S.op({ type: 'setItems', id: o.id, items: readItems(box, prods), keepTotal: $('[name=keep]', el).checked }); close(); toast('Đã lưu sản phẩm'); };
  });
}

/* ----- Nhập đơn ----- */
const NEW = () => ({ loai: 'Đơn MXH', kenh: 'Facebook', khach: '', sdt: '', linkChat: '', diaChi: '', maKH: '', maSan: '', items: [{}], ngayGiao: '', hanSan: '', ngayCuoi: '',
  canFile: true, canDuyet: true, cachThu: 'Chuyển khoản trước', daThu: '', tongTien: '', cachGiao: '', ghiChu: '' });
let form = null;
V.moi = (p, q) => {
  if (!form || q.moi) form = NEW();
  if (q.moi || q.kh) history.replaceState(null, '', '#/moi');
  if (draft) { Object.assign(form, draft); draft = null; }
  if (q.kh) { const c = D().customers.find((x) => x.id === q.kh); if (c) Object.assign(form, { maKH: c.id, khach: c.ten, sdt: c.sdt, linkChat: c.linkChat, diaChi: c.diaChi, kenh: c.kenh || form.kenh }); }
  const d = D(); const ls = L.lists(d); const f = form;
  const isSan = f.loai === 'Đơn sàn'; const isTN = f.loai === 'Thiệp cưới';
  return {
    title: 'Nhập đơn mới', back: '#/don', form: true,
    html: '<div class="cols two"><div class="stack"><div class="card"><h2>Loại đơn</h2><div class="seg" style="width:100%">' + ls.loai.map((t) => '<button class="' + (f.loai === t ? 'on' : '') + '" data-act="loai" data-v="' + esc(t) + '" style="flex:1">' + esc(t) + '</button>').join('') + '</div>' +
      '<div class="fgrid two" style="margin-top:12px">' + field('Kênh', '<select name="kenh">' + opt(ls.kenh, f.kenh) + '</select>') + (isSan ? field('Mã đơn sàn', inp('maSan', f.maSan, 'placeholder="dán mã đơn Shopee / TikTok"')) : '') + '</div></div>' +
      '<div class="card"><div class="sec-h"><h2>Khách hàng</h2>' + (f.maKH ? '<span class="chip g">Khách cũ</span>' : '<button class="btn ghost sm" data-act="paste">Dán đoạn chat</button>') + '</div>' +
      '<div class="fgrid two"><div>' + field('Tên khách', inp('khach', f.khach, 'autocomplete="off" placeholder="Gõ để tìm khách cũ"')) + '<div class="suggest hidden" id="sg"></div></div>' + field('SĐT', inp('sdt', f.sdt, 'type="tel" inputmode="tel"')) +
      field('Link chat (Zalo, Facebook...)', inp('linkChat', f.linkChat, 'type="url" placeholder="https://"')) + field('Địa chỉ', inp('diaChi', f.diaChi)) + '</div></div>' +
      '<div class="card"><h2>Sản phẩm</h2><div class="items" id="items">' + itemRows(f.items, d.products) + '</div><button class="btn sm" data-act="addItem" style="margin-top:10px">+ Thêm món</button></div>' +
      '<div class="card"><h2>Ngày và yêu cầu</h2><div class="fgrid two">' + (isTN ? field('Ngày cưới', inp('ngayCuoi', f.ngayCuoi, 'type="date"')) : '') +
      (isSan ? field('Hạn gửi sàn', inp('hanSan', f.hanSan, 'type="date"')) : field('Ngày hẹn giao' + (isTN ? ' (để trống: tự tính)' : ''), inp('ngayGiao', f.ngayGiao, 'type="date"'))) +
      field('Cách giao', '<select name="cachGiao">' + opt(ls.cachGiao, f.cachGiao || (isSan ? 'Vận chuyển sàn' : ''), '—') + '</select>') + '</div>' +
      '<label class="check"><input type="checkbox" name="canFile"' + (f.canFile ? ' checked' : '') + '> Cần ảnh / file của khách</label>' +
      '<label class="check"><input type="checkbox" name="canDuyet"' + (f.canDuyet ? ' checked' : '') + '> Cần khách duyệt mẫu</label></div>' +
      '<div class="card"><h2>Tiền</h2><div class="fgrid two">' + field('Cách thu', '<select name="cachThu">' + opt(ls.cachThu, isSan ? 'COD sàn' : f.cachThu) + '</select>') +
      field('Khách đã trả', inp('daThu', f.daThu, 'inputmode="numeric" placeholder="0"')) + field('Tổng tiền (để trống: tính theo bảng giá)', inp('tongTien', f.tongTien, 'inputmode="numeric"')) + '</div>' +
      field('Ghi chú', '<textarea name="ghiChu" placeholder="Yêu cầu riêng, màu, chữ...">' + esc(f.ghiChu) + '</textarea>') + '</div></div>' +
      '<div class="stack"><div class="card" id="capbox"></div></div></div>' +
      '<div class="actbar"><button class="btn" data-act="reset">Làm lại</button><button class="btn pri" data-act="save">' + icon('check') + ' Lưu đơn</button></div>',
    mount: (root) => { const ss = () => { readForm(root); capBox(root); }; root.addEventListener('input', ss); root.addEventListener('change', ss); capBox(root); },
    on: {
      loai: (el, e) => { readForm($('.content')); form.loai = el.dataset.v; if (form.loai === 'Đơn sàn') { form.cachThu = 'COD sàn'; form.kenh = 'Shopee'; form.canDuyet = false; } if (form.loai === 'Thiệp cưới') { form.cachThu = 'Cọc 50%'; form.canDuyet = true; } R(); },
      addItem: () => { readForm($('.content')); form.items.push({}); R(); },
      reset: async () => { if (await ask('Xóa nội dung đang nhập?', 'Các ô sẽ trở về trống.', 'Làm lại', true)) { form = NEW(); R(); } },
      paste: () => sheet('Dán đoạn chat của khách', '<textarea name="t" style="min-height:140px" placeholder="Dán tin nhắn có tên, SĐT, địa chỉ..."></textarea><p class="tiny muted">App tự tìm SĐT, tên, địa chỉ. Bạn xem lại trước khi lưu.</p><div class="actions"><button class="btn" data-x>Thôi</button><button class="btn pri" data-ok>Lấy thông tin</button></div>', (el, close) => {
        $('[data-x]', el).onclick = close;
        $('[data-ok]', el).onclick = () => { readForm($('.content')); const r = L.parseChat($('[name=t]', el).value); if (r.sdt) form.sdt = r.sdt; if (r.ten) form.khach = r.ten; if (r.diaChi) form.diaChi = r.diaChi; if (r.sl && form.items[0]) form.items[0].sl = r.sl; close(); R(); toast(r.sdt || r.ten ? 'Đã điền, hãy kiểm tra lại' : 'Không tìm thấy thông tin rõ ràng'); };
      }),
      pickKh: (el) => { const c = D().customers.find((x) => x.id === el.dataset.id); if (c) { readForm($('.content')); Object.assign(form, { maKH: c.id, khach: c.ten, sdt: c.sdt, linkChat: c.linkChat, diaChi: c.diaChi }); R(); } },
      save: () => saveOrder()
    },
    input: {}
  };
};
function readForm(root) {
  const f = form; if (!root || !f) return;
  ['kenh', 'maSan', 'khach', 'sdt', 'linkChat', 'diaChi', 'ngayGiao', 'hanSan', 'ngayCuoi', 'cachGiao', 'cachThu', 'daThu', 'tongTien', 'ghiChu'].forEach((k) => { const el = $('[name=' + k + ']', root); if (el) f[k] = el.value; });
  ['canFile', 'canDuyet'].forEach((k) => { const el = $('[name=' + k + ']', root); if (el) f[k] = el.checked; });
  const box = $('#items', root); if (box) f.items = $$('.it', box).map((r) => ({ ten: $('[name=ten]', r).value, sl: $('[name=sl]', r).value, gia: $('[name=gia]', r).value === '' ? undefined : $('[name=gia]', r).value }));
  // gợi ý khách cũ
  const sg = $('#sg', root); const kh = $('[name=khach]', root);
  if (sg && kh && document.activeElement === kh && kh.value.trim().length >= 2) {
    const n = L.norm(kh.value); const hits = D().customers.filter((c) => L.norm(c.ten + ' ' + c.sdt).indexOf(n) >= 0).slice(0, 5);
    sg.innerHTML = hits.map((c) => '<button data-act="pickKh" data-id="' + esc(c.id) + '"><b>' + esc(c.ten) + '</b> <span class="muted small">' + esc(c.sdt) + '</span></button>').join('');
    sg.classList.toggle('hidden', !hits.length);
  } else if (sg) sg.classList.add('hidden');
  if (f.maKH) { const c = D().customers.find((x) => x.id === f.maKH); if (c && c.ten !== f.khach) f.maKH = ''; }
}
function capBox(root) {
  const box = $('#capbox', root); if (!box) return;
  const d = D(); const f = form; const items = readItems($('#items', root), d.products);
  const r = L.capacity(d, { items, loai: f.loai, ngayMuon: f.hanSan || f.ngayGiao || (f.ngayCuoi ? L.weddingDates(f.ngayCuoi, d.settings).giao : ''), canDuyet: f.canDuyet });
  const pm = L.prodMap(d); const est = items.reduce((s, it) => s + (it.gia !== undefined ? it.gia : L.num((pm[it.ma] || {}).gia)) * it.sl, 0);
  box.innerHTML = '<h2>Nhận được không?</h2>' + (r.mau ? lightHtml(r) : '<p class="muted small">' + (items.length ? 'Chọn ngày giao để xem có kịp không.' : 'Thêm sản phẩm và ngày giao để app tính có kịp không.') + '</p>' +
    (r.somNhatXanh ? '<p class="small">Sớm nhất có thể hẹn: <b>' + L.rel(r.somNhatXanh) + '</b></p>' : '')) +
    barsHtml(r.bars) + '<div class="sum big" style="margin-top:10px"><span>Tạm tính</span><span class="num">' + L.money(L.num(f.tongTien) || est) + '</span></div>' +
    (f.ngayCuoi ? (() => { const w = L.weddingDates(f.ngayCuoi, d.settings); return '<div class="tiny muted">Mốc: chốt mẫu ' + L.dm(w.chot) + ' · gửi bế ' + L.dm(w.be) + ' · giao ' + L.dm(w.giao) + '</div>'; })() : '');
}
async function saveOrder() {
  readForm($('.content')); const f = form; const d = D();
  if (!f.khach.trim() && !f.maSan.trim()) return toast('Cần tên khách hoặc mã đơn sàn');
  const items = readItems($('#items'), d.products);
  let id; do { id = L.newOrderId(f.loai); } while (d.orders.some((o) => o.id === id));
  let maKH = f.maKH;
  if (!maKH && f.khach.trim() && (f.sdt.trim() || f.linkChat.trim())) {
    const same = f.sdt.trim() && d.customers.find((c) => c.sdt && c.sdt.replace(/\D/g, '') === f.sdt.replace(/\D/g, ''));
    maKH = same ? same.id : 'KH-' + L.uid().slice(-7);
    if (!same) await S.op({ type: 'upsertCustomer', c: { id: maKH, ten: f.khach.trim(), sdt: f.sdt.trim(), linkChat: f.linkChat.trim(), diaChi: f.diaChi.trim(), kenh: f.kenh, ghiChu: '' } });
  }
  const custom = items.some((it) => !it.ma);
  await S.op({ type: 'createOrder', f: { id, loai: f.loai, kenh: f.kenh, maSan: f.maSan.trim(), khach: f.khach.trim(), sdt: f.sdt.trim(), lienHe: f.sdt.trim() || f.linkChat.trim(), linkChat: f.linkChat.trim(),
    diaChi: f.diaChi.trim(), cachGiao: f.cachGiao, ngayGiao: f.ngayGiao, hanSan: f.hanSan, ngayCuoi: f.ngayCuoi, canFile: f.canFile, canDuyet: f.canDuyet, cachThu: f.cachThu,
    daThu: L.num(f.daThu), tongTien: L.num(f.tongTien), ghiChu: f.ghiChu.trim(), maKH, items: items.filter((it) => it.ma) } });
  if (custom) await S.op({ type: 'setItems', id, items, keepTotal: L.num(f.tongTien) > 0 });
  form = NEW(); toast('Đã tạo đơn ' + id); go('#/don/' + encodeURIComponent(id), true);
}

/* ----- Sản xuất ----- */
const picked = new Set();
V['san-xuat'] = () => {
  const act = active();
  const cho = act.filter((o) => o.trangThai === 'Chờ in' || o.trangThai === 'In lại').sort(byDue);
  const groups = {}; cho.forEach((o) => { const k = o.quyCach || 'Chưa ghi quy cách'; (groups[k] || (groups[k] = [])).push(o); });
  Array.from(picked).forEach((id) => { if (!cho.some((o) => o.id === id)) picked.delete(id); });
  const sel = cho.filter((o) => picked.has(o.id)); const to = sel.reduce((s, o) => s + o.soTo, 0);
  const dang = act.filter((o) => ['Sản xuất', 'Đóng gói', 'Bế ngoài'].indexOf(o.trangThai) >= 0).sort(byDue);
  const quick = (o) => o.buocTiep ? '<button class="btn sm" data-act="next" data-id="' + esc(o.id) + '">' + esc(o.buocTiep) + ' ' + icon('arrow') + '</button>' : '';
  return {
    title: 'Sản xuất',
    html: '<div class="cols half"><div><div class="sec-h"><h2>Chờ in (' + cho.length + ')</h2><span class="tiny muted">Chọn đơn cùng giấy để gộp một lô A3</span></div>' +
      (cho.length ? Object.keys(groups).map((k) => '<div class="dayh"><b>' + esc(k) + '</b><span class="muted">' + groups[k].reduce((s, o) => s + o.soTo, 0) + ' tờ A3</span><button class="btn ghost sm" data-act="pickAll" data-k="' + esc(k) + '">Chọn nhóm</button></div>' +
        olist(groups[k], { select: true }).replace(/class="oc"([^>]*data-id="([^"]+)")/g, (m, a, id) => picked.has(id.replace(/&quot;/g, '"')) ? 'class="oc picked"' + a : m)).join('') : olist([])) +
      '</div><div><h2>Đang làm (' + dang.length + ')</h2>' + (dang.length ? '<div class="olist">' + dang.map((o) => '<div>' + orderCard(o) + '<div class="row" style="justify-content:flex-end;margin-top:4px">' + quick(o) + '</div></div>').join('') + '</div>' : olist([])) + '</div></div>' +
      (sel.length ? '<div class="actbar"><button class="btn" data-act="clear">Bỏ chọn</button><button class="btn pri" data-act="batch">Tạo lô in: ' + sel.length + ' đơn · ' + to + ' tờ</button></div>' : ''),
    on: {
      pick: (el, e) => { e.preventDefault(); const id = el.dataset.id; if (picked.has(id)) picked.delete(id); else picked.add(id); R(); },
      pickAll: (el) => { (groups[el.dataset.k] || []).forEach((o) => picked.add(o.id)); R(); },
      clear: () => { picked.clear(); R(); },
      batch: () => sheet('Tạo lô in', '<p class="muted" style="margin-top:0">' + sel.length + ' đơn, ' + to + ' tờ A3. Các đơn sẽ chuyển sang Sản xuất.</p>' + field('Ghi chú lô (giấy, cán màng...)', inp('note', '')) +
        '<div class="actions"><button class="btn" data-x>Thôi</button><button class="btn pri" data-ok>Tạo lô</button></div>', (el, close) => {
        $('[data-x]', el).onclick = close;
        $('[data-ok]', el).onclick = () => { S.op({ type: 'createBatch', ids: sel.map((o) => o.id), note: $('[name=note]', el).value.trim() }); picked.clear(); close(); toast('Đã tạo lô in'); };
      }),
      next: (el, e) => { e.preventDefault(); const o = D().orders.find((x) => x.id === el.dataset.id); if (o && o.buocTiep) { S.op({ type: 'changeStatus', id: o.id, status: o.buocTiep, note: '' }); toast(o.ten + ' → ' + o.buocTiep); } }
    }
  };
};

/* ----- Chờ khách ----- */
V['cho-khach'] = () => {
  const act = active();
  const k = act.filter((o) => o.dangCho === 'Khách').sort((a, b) => b.gioCho - a.gioCho);
  const n = act.filter((o) => o.dangCho === 'Bên ngoài').sort(byDue);
  const card = (o) => '<div class="card" style="padding:10px">' + orderCard(o).replace('class="oc"', 'class="oc" style="border:0;padding:2px"') + '<div class="row wrap" style="margin-top:8px;justify-content:flex-end">' +
    (o.linkChat ? '<a class="btn sm" href="' + esc(o.linkChat) + '" target="_blank" rel="noopener">' + icon('chat') + ' Nhắc khách</a>' : '') +
    (o.sdt ? '<a class="btn sm" href="tel:' + esc(o.sdt) + '">' + icon('phone') + ' Gọi</a>' : '') +
    (o.buocTiep ? '<button class="btn sm pri" data-act="next" data-id="' + esc(o.id) + '">Khách đã xong → ' + esc(o.buocTiep) + '</button>' : '') + '</div></div>';
  return {
    title: 'Chờ khách',
    html: '<p class="small muted" style="margin-top:0">Đơn đang đợi khách gửi ảnh, duyệt mẫu hoặc chuyển tiền. Xếp theo chờ lâu nhất.</p>' +
      (k.length ? '<div class="stack">' + k.map(card).join('') + '</div>' : olist([])) +
      '<h2 style="margin-top:22px">Chờ bên ngoài (' + n.length + ')</h2><p class="small muted" style="margin-top:0">Đang bế ngoài hoặc đã gửi vận chuyển.</p>' + olist(n),
    on: { next: (el) => { const o = D().orders.find((x) => x.id === el.dataset.id); if (o && o.buocTiep) { S.op({ type: 'changeStatus', id: o.id, status: o.buocTiep, note: '' }); toast(o.ten + ' → ' + o.buocTiep); } } }
  };
};

/* ----- Khách hàng ----- */
const khState = { q: '' };
const ordersOf = (c) => D().orders.filter((o) => o.maKH === c.id || (c.sdt && o.sdt && o.sdt.replace(/\D/g, '') === c.sdt.replace(/\D/g, '')));
V.khach = (p) => {
  const d = D();
  if (p[1]) {
    const c = d.customers.find((x) => x.id === decodeURIComponent(p[1]));
    if (!c) return { title: 'Khách hàng', back: '#/khach', html: '<div class="empty">Không thấy khách này.</div>' };
    const os = ordersOf(c).sort((a, b) => (a.ngayNhan < b.ngayNhan ? 1 : -1));
    const spent = os.filter((o) => o.trangThai !== 'Hủy').reduce((s, o) => s + L.num(o.tong), 0);
    return {
      title: c.ten || c.id, back: '#/khach',
      html: '<div class="cols two"><div class="card"><dl class="kv">' + [['SĐT', c.sdt], ['Kênh', c.kenh], ['Địa chỉ', c.diaChi], ['Link chat', c.linkChat], ['Ghi chú', c.ghiChu], ['Khách từ', L.dm(c.ngayTao)]].filter((r) => r[1]).map((r) => '<dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '</dd>').join('') + '</dl>' +
        '<div class="row wrap" style="margin-top:14px"><a class="btn pri sm" href="#/moi?kh=' + encodeURIComponent(c.id) + '">' + icon('plus') + ' Đơn mới cho khách</a><button class="btn sm" data-act="edit">Sửa</button>' +
        (c.sdt ? '<a class="btn sm" href="tel:' + esc(c.sdt) + '">' + icon('phone') + ' Gọi</a>' : '') + (c.linkChat ? '<a class="btn sm" href="' + esc(c.linkChat) + '" target="_blank" rel="noopener">' + icon('chat') + ' Chat</a>' : '') + '</div></div>' +
        '<div class="kpis" style="grid-template-columns:1fr 1fr;align-content:start"><div class="kpi"><div class="l">Số đơn</div><div class="v">' + os.length + '</div></div><div class="kpi"><div class="l">Đã mua</div><div class="v" style="font-size:19px">' + L.money(spent) + '</div></div></div></div>' +
        '<h2 style="margin-top:18px">Đơn của khách</h2>' + olist(os),
      on: { edit: () => editCustomer(c) }
    };
  }
  let list = d.customers.slice();
  if (khState.q) { const n = L.norm(khState.q); list = list.filter((c) => L.norm(c.ten + ' ' + c.sdt + ' ' + c.ghiChu).indexOf(n) >= 0); }
  const stats = {}; d.orders.forEach((o) => { if (o.maKH) { const s = stats[o.maKH] || (stats[o.maKH] = { n: 0, t: 0, last: '' }); s.n++; s.t += L.num(o.tong); if (o.ngayNhan > s.last) s.last = o.ngayNhan; } });
  list.sort((a, b) => ((stats[b.id] || {}).last || b.ngayTao || '') > ((stats[a.id] || {}).last || a.ngayTao || '') ? 1 : -1);
  return {
    title: 'Khách hàng', keepFocus: true,
    actions: '<button class="btn sm" data-act="add">' + icon('plus') + ' Thêm khách</button>',
    html: '<div class="search">' + icon('search') + '<input type="search" placeholder="Tìm tên, SĐT" value="' + esc(khState.q) + '" data-in="q"></div><div class="tiny muted" style="margin:8px 2px">' + list.length + ' khách</div>' +
      (list.length ? '<div class="olist">' + list.map((c) => { const s = stats[c.id] || { n: 0, t: 0 }; return '<a class="oc" href="#/khach/' + encodeURIComponent(c.id) + '"><span class="bar Mình"></span><div class="grow"><div class="t1"><span class="name">' + esc(c.ten) +
        '</span><span class="money">' + (s.t ? L.money(s.t) : '') + '</span></div><div class="t2">' + esc([c.sdt, c.kenh].filter(Boolean).join(' · ')) + '</div><div class="t3"><span class="chip">' + s.n + ' đơn</span>' + (s.last ? '<span class="chip">mua gần nhất ' + L.dm(s.last) + '</span>' : '') + '</div></div></a>'; }).join('') + '</div>'
        : '<div class="empty"><div class="big">👥</div>Chưa có khách. Khách được lưu tự động khi bạn nhập đơn có tên và SĐT.</div>'),
    on: { add: () => editCustomer(null) },
    input: { q: (el) => { khState.q = el.value; R(true); } }
  };
};
function editCustomer(c) {
  const ls = L.lists(D()); c = c || { id: 'KH-' + L.uid().slice(-7), ten: '', sdt: '', linkChat: '', diaChi: '', kenh: '', ghiChu: '' };
  sheet(c.ten ? 'Sửa khách' : 'Thêm khách', '<div class="fgrid two">' + field('Tên', inp('ten', c.ten)) + field('SĐT', inp('sdt', c.sdt, 'type="tel"')) + field('Link chat', inp('linkChat', c.linkChat, 'type="url"')) +
    field('Kênh', '<select name="kenh">' + opt(ls.kenh, c.kenh, '—') + '</select>') + '</div>' + field('Địa chỉ', inp('diaChi', c.diaChi)) + field('Ghi chú (sở thích, ngày đặc biệt...)', '<textarea name="ghiChu">' + esc(c.ghiChu) + '</textarea>') +
    '<div class="actions"><button class="btn" data-x>Thôi</button><button class="btn pri" data-ok>Lưu</button></div>', (el, close) => {
    $('[data-x]', el).onclick = close;
    $('[data-ok]', el).onclick = () => { const v = formData(el); if (!v.ten.trim()) return toast('Cần tên khách'); S.op({ type: 'upsertCustomer', c: Object.assign({ id: c.id }, v) }); close(); toast('Đã lưu khách'); };
  });
}

/* ----- Thu chi ----- */
V['thu-chi'] = () => {
  const d = D(); const m = L.today().slice(0, 7); const pm = L.addDays(m + '-01', -1).slice(0, 7);
  const sum = (mm, t) => d.thuChi.filter((x) => x.ngay.slice(0, 7) === mm && (t === 'Thu' ? x.loai === 'Thu' : x.loai !== 'Thu')).reduce((s, x) => s + L.num(x.soTien), 0);
  const rows = d.thuChi.slice().sort((a, b) => (a.ngay < b.ngay ? 1 : -1));
  const no = active().filter((o) => o.conLai > 0 && o.cachThu !== 'COD sàn').sort((a, b) => b.conLai - a.conLai);
  const cod = active().filter((o) => o.cachThu === 'COD sàn' && o.ttTien !== 'Đã đối soát').reduce((s, o) => s + o.tong, 0);
  return {
    title: 'Thu chi', actions: '<button class="btn pri sm" data-act="add">' + icon('plus') + ' Ghi thu / chi</button>',
    html: '<div class="kpis"><div class="kpi"><div class="l">Thu tháng này</div><div class="v num" style="font-size:20px;color:var(--green)">' + L.money(sum(m, 'Thu')) + '</div></div>' +
      '<div class="kpi"><div class="l">Chi tháng này</div><div class="v num" style="font-size:20px">' + L.money(sum(m, 'Chi')) + '</div></div>' +
      '<div class="kpi hot"><div class="l">Chênh lệch tháng này</div><div class="v num" style="font-size:20px">' + L.money(sum(m, 'Thu') - sum(m, 'Chi')) + '</div></div>' +
      '<div class="kpi"><div class="l">Tháng trước (thu - chi)</div><div class="v num" style="font-size:20px">' + L.money(sum(pm, 'Thu') - sum(pm, 'Chi')) + '</div></div></div>' +
      '<div class="cols two"><div class="card"><h2>Sổ 2 tháng gần nhất</h2>' + (rows.length ? '<table class="tbl"><tbody>' + rows.map((r) => '<tr><td><div>' + esc(r.hangMuc || r.loai) + (r.maDon ? ' · <a href="#/don/' + encodeURIComponent(r.maDon) + '">' + esc(r.maDon) + '</a>' : '') +
        '</div><div class="tiny muted">' + L.dm(r.ngay) + (r.taiKhoan ? ' · ' + esc(r.taiKhoan) : '') + (r.ghiChu ? ' · ' + esc(r.ghiChu) : '') + '</div></td><td class="r num" style="font-weight:600;color:' + (r.loai === 'Thu' ? 'var(--green)' : 'var(--ink)') + '">' + (r.loai === 'Thu' ? '+' : '-') + L.money(r.soTien) + '</td></tr>').join('') + '</tbody></table>' : '<p class="muted">Chưa có khoản nào.</p>') + '</div>' +
      '<div class="stack"><div class="card"><h2>Khách còn nợ</h2>' + (no.length ? no.slice(0, 12).map((o) => '<div class="sum"><a href="#/don/' + encodeURIComponent(o.id) + '?tab=tien">' + esc(o.ten) + '</a><b class="num">' + L.money(o.conLai) + '</b></div>').join('') : '<p class="muted small">Không ai nợ.</p>') + '</div>' +
      '<div class="card"><h2>Tiền sàn chưa về</h2><div class="sum big"><span>COD đang chờ</span><span class="num">' + L.money(cod) + '</span></div><p class="tiny muted">Ghi nhận ở tab Tiền của từng đơn khi sàn trả.</p></div></div></div>',
    on: {
      add: () => sheet('Ghi thu / chi', '<div class="seg" style="width:100%;margin-bottom:12px"><button class="on" data-t="Chi" style="flex:1">Chi</button><button data-t="Thu" style="flex:1">Thu</button></div><div class="fgrid two">' +
        field('Số tiền', inp('soTien', '', 'inputmode="numeric"')) + field('Hạng mục', '<input name="hangMuc" list="dl-hm" placeholder="Giấy, mực, ship, quảng cáo...">') + field('Ngày', inp('ngay', L.today(), 'type="date"')) + field('Tài khoản', inp('taiKhoan', '')) +
        field('Mã đơn (nếu có)', inp('maDon', '')) + field('Ghi chú', inp('ghiChu', '')) + '</div><datalist id="dl-hm">' + ['Giấy in', 'Mực', 'Màng cán', 'Bao bì', 'Phí ship', 'Thuê bế', 'Quảng cáo', 'Phí sàn', 'Dụng cụ', 'Khác'].map((x) => '<option value="' + x + '">').join('') + '</datalist>' +
        '<div class="actions"><button class="btn" data-x>Thôi</button><button class="btn pri" data-ok>Lưu</button></div>', (el, close) => {
        let loai = 'Chi';
        $$('[data-t]', el).forEach((b) => b.onclick = () => { loai = b.dataset.t; $$('[data-t]', el).forEach((x) => x.classList.toggle('on', x === b)); });
        $('[data-x]', el).onclick = close;
        $('[data-ok]', el).onclick = () => { const v = formData(el); if (!(L.num(v.soTien) > 0)) return toast('Nhập số tiền'); v.loai = loai; v.soTien = L.num(v.soTien); S.op({ type: 'addThuChi', f: v }); close(); toast('Đã ghi ' + loai.toLowerCase() + ' ' + L.money(v.soTien)); };
      })
    }
  };
};

/* ----- Nhận được không? ----- */
const capState = { loai: 'Đơn MXH', items: [{}], ngay: '', canDuyet: true };
V['nhan-duoc'] = () => {
  const d = D(); const ls = L.lists(d); const s = capState;
  return {
    title: 'Nhận được không?', form: true,
    html: '<p class="small muted" style="margin-top:0">Khách hỏi gấp hoặc muốn nhận ngày cụ thể? Nhập nhanh để biết nhận được không, dựa trên các đơn đang có và công suất từng ngày.</p>' +
      '<div class="cols half"><div class="card"><div class="seg" style="width:100%">' + ls.loai.map((t) => '<button class="' + (s.loai === t ? 'on' : '') + '" data-act="loai" data-v="' + esc(t) + '" style="flex:1">' + esc(t) + '</button>').join('') + '</div>' +
      '<div class="items" id="items" style="margin-top:8px">' + itemRows(s.items, d.products) + '</div><button class="btn sm" data-act="addItem" style="margin-top:8px">+ Thêm món</button>' +
      '<div class="fgrid two" style="margin-top:12px">' + field(s.loai === 'Thiệp cưới' ? 'Ngày cưới' : 'Ngày khách muốn nhận', inp('ngay', s.ngay, 'type="date"')) + '<label class="check" style="align-self:end"><input type="checkbox" name="canDuyet"' + (s.canDuyet ? ' checked' : '') + '> Cần duyệt mẫu</label></div></div>' +
      '<div class="card" id="capres"></div></div><div class="actbar"><button class="btn pri" data-act="take">Nhận đơn này ' + icon('arrow') + '</button></div>',
    mount: (root) => { const f = () => { readCap(root); capRes(root); }; root.addEventListener('input', f); root.addEventListener('change', f); capRes(root); },
    on: {
      loai: (el) => { readCap($('.content')); s.loai = el.dataset.v; R(); },
      addItem: () => { readCap($('.content')); s.items.push({}); R(); },
      take: () => {
        readCap($('.content')); const tn = s.loai === 'Thiệp cưới';
        draft = { loai: s.loai, items: s.items, canDuyet: s.canDuyet, ngayCuoi: tn ? s.ngay : '', ngayGiao: !tn && s.loai !== 'Đơn sàn' ? s.ngay : '', hanSan: s.loai === 'Đơn sàn' ? s.ngay : '' };
        form = NEW(); go('#/moi');
      }
    }
  };
};
function readCap(root) {
  const s = capState; const n = $('[name=ngay]', root); if (n) s.ngay = n.value; const c = $('[name=canDuyet]', root); if (c) s.canDuyet = c.checked;
  const box = $('#items', root); if (box) s.items = $$('.it', box).map((r) => ({ ten: $('[name=ten]', r).value, sl: $('[name=sl]', r).value, gia: $('[name=gia]', r).value === '' ? undefined : $('[name=gia]', r).value }));
}
function capRes(root) {
  const d = D(); const s = capState; const box = $('#capres', root); if (!box) return;
  const items = readItems($('#items', root), d.products);
  const ngay = s.loai === 'Thiệp cưới' && s.ngay ? L.weddingDates(s.ngay, d.settings).giao : s.ngay;
  const r = L.capacity(d, { items, loai: s.loai, ngayMuon: ngay, canDuyet: s.canDuyet });
  const noProd = !d.products.length ? '<div class="banner warn">Chưa có bảng sản phẩm (phút làm). Đồng bộ với Sheet hoặc điền sheet SAN_PHAM để kết quả chính xác.</div>' : '';
  box.innerHTML = noProd + (r.mau ? lightHtml(r) : '<p class="muted">' + (items.length ? 'Chọn ngày để xem kết quả.' : 'Thêm sản phẩm và số lượng.') + '</p>' + (r.somNhatXanh ? '<p>Sớm nhất có thể hẹn thoải mái: <b>' + relDm(r.somNhatXanh) + '</b></p>' : '')) +
    '<h3 style="margin-top:14px">Tải 7 ngày tới</h3>' + barsHtml(r.bars) + '<p class="tiny muted">Xanh: còn dư phòng ' + Math.round((d.settings.reserve == null ? 0.2 : d.settings.reserve) * 100) + '%. Vàng: phải dùng phần dự phòng. Đỏ: không kịp.</p>';
}

/* ----- Kho ----- */
V.kho = () => {
  const d = D(); const list = d.vatTu.slice().sort((a, b) => (a.ton - a.mucBao) - (b.ton - b.mucBao));
  return {
    title: 'Kho vật tư',
    html: '<div class="banner info">Số tồn đang lấy từ sheet VAT_TU. Sửa số tồn trong Google Sheet. Tự trừ kho theo đơn sẽ có ở đợt 3.</div>' +
      (list.length ? '<div class="olist">' + list.map((v) => { const low = v.mucBao > 0 && v.ton <= v.mucBao; const pct = v.mucBao > 0 ? Math.min(100, Math.round(v.ton / (v.mucBao * 3) * 100)) : 100;
        return '<div class="oc"><span class="bar ' + (low ? 'late' : 'Mình') + '"></span><div class="grow"><div class="t1"><span class="name">' + esc(v.ten) + '</span><span class="money" style="color:' + (low ? 'var(--red)' : 'inherit') + '">' + v.ton + ' ' + esc(v.donVi) + '</span></div>' +
          '<div style="height:6px;background:var(--line-2);border-radius:3px;margin-top:8px"><div style="height:6px;border-radius:3px;width:' + pct + '%;background:' + (low ? 'var(--red)' : '#5aa77a') + '"></div></div><div class="t2">' + esc(v.ma) + (v.mucBao ? ' · báo đặt khi còn ' + v.mucBao : '') + (low ? ' · <b style="color:var(--red)">cần đặt thêm</b>' : '') + '</div></div></div>'; }).join('') + '</div>'
        : '<div class="empty"><div class="big">📦</div>Chưa có vật tư. Thêm dòng vào sheet VAT_TU rồi đồng bộ.</div>') +
      (d.sheetUrl ? '<a class="btn block" style="margin-top:14px" href="' + esc(d.sheetUrl) + '" target="_blank" rel="noopener">' + icon('sheet') + ' Mở Google Sheet</a>' : '')
  };
};

/* ----- Tính giá ----- */
const giaState = { ma: '', sl: 10, giaBan: '', giaVon: '', phiSan: 0, ship: 0, laiMuon: 40 };
V['tinh-gia'] = () => {
  const d = D(); const s = giaState; const prods = d.products;
  return {
    title: 'Tính giá', form: true,
    html: '<p class="small muted" style="margin-top:0">Tính nhanh lãi của một đơn và giá bán nên đặt. Giá vốn lấy từ sheet SAN_PHAM (cột Giá vốn ước tính), sửa trực tiếp ở đây nếu cần. Bảng tính giá chi tiết (giấy, mực, màng theo tờ) sẽ có ở đợt 3.</p>' +
      '<div class="cols half"><div class="card"><div class="fgrid two">' + field('Sản phẩm', '<select name="ma">' + opt(prods.map((p) => p.ma), s.ma, 'Tự nhập') + '</select>') + field('Số lượng', inp('sl', s.sl, 'inputmode="numeric"')) +
      field('Giá bán / cái', inp('giaBan', s.giaBan, 'inputmode="numeric"')) + field('Giá vốn / cái', inp('giaVon', s.giaVon, 'inputmode="numeric"')) +
      field('Phí sàn (%)', inp('phiSan', s.phiSan, 'inputmode="decimal" placeholder="xem biểu phí sàn hiện tại"')) + field('Ship, bao bì / đơn', inp('ship', s.ship, 'inputmode="numeric"')) +
      field('Muốn lãi (% trên giá bán)', inp('laiMuon', s.laiMuon, 'inputmode="numeric"')) + '</div><div class="tiny muted" id="spname" style="margin-top:6px"></div></div><div class="card" id="giares"></div></div>',
    mount: (root) => {
      const calc = (e) => {
        const v = formData(root);
        if (e && e.target && e.target.name === 'ma') { const p = prods.find((x) => x.ma === v.ma); if (p) { $('[name=giaBan]', root).value = p.gia; $('[name=giaVon]', root).value = p.giaVon; v.giaBan = p.gia; v.giaVon = p.giaVon; } }
        Object.assign(s, v);
        const p = prods.find((x) => x.ma === s.ma); $('#spname', root).textContent = p ? p.ten + (p.perSheet ? ' · ' + p.perSheet + ' cái / tờ A3' : '') : '';
        const sl = L.num(s.sl), gb = L.num(s.giaBan), gv = L.num(s.giaVon), fee = L.num(s.phiSan) / 100, ship = L.num(s.ship), want = L.num(s.laiMuon) / 100;
        const dt = gb * sl, von = gv * sl, phi = dt * fee, lai = dt - von - phi - ship;
        const de = 1 - fee - want; const goiY = de > 0 && sl > 0 ? Math.ceil(((gv * sl + ship) / de / sl) / 1000) * 1000 : 0;
        $('#giares', root).innerHTML = '<h2>Kết quả</h2><div class="sum"><span class="muted">Doanh thu</span><b class="num">' + L.money(dt) + '</b></div><div class="sum"><span class="muted">Giá vốn</span><span class="num">-' + L.money(von) + '</span></div>' +
          '<div class="sum"><span class="muted">Phí sàn</span><span class="num">-' + L.money(phi) + '</span></div><div class="sum"><span class="muted">Ship, bao bì</span><span class="num">-' + L.money(ship) + '</span></div>' +
          '<div class="sum big"><span>Lãi</span><span class="num" style="color:' + (lai >= 0 ? 'var(--green)' : 'var(--red)') + '">' + L.money(lai) + '</span></div><div class="small muted">' + (dt ? 'Biên lãi ' + Math.round(lai / dt * 100) + '% trên doanh thu' : '') + '</div>' +
          (goiY ? '<div class="banner info" style="margin-top:12px">Để lãi ' + Math.round(want * 100) + '%, nên bán khoảng <b>' + L.money(goiY) + ' / cái</b>.</div>' : '');
      };
      root.addEventListener('input', calc); root.addEventListener('change', calc); calc();
    }
  };
};

/* ----- Cài đặt ----- */
V['cai-dat'] = () => {
  const s = S.st; const d = D();
  return {
    title: 'Cài đặt', form: true,
    html: '<div class="cols half"><div class="stack"><div class="card"><h2>Kết nối Google Sheet</h2><p class="small muted" style="margin-top:0">Dán địa chỉ ứng dụng web (đuôi /exec) và khóa API lấy từ Apps Script. Khóa chỉ lưu trên máy này.</p>' +
      field('Địa chỉ máy chủ', inp('url', s.cfg.url, 'type="url" placeholder="https://script.google.com/macros/s/.../exec"')) + '<div style="height:10px"></div>' +
      field('Khóa API', inp('key', s.cfg.key, 'type="password" autocomplete="off"')) +
      '<div class="row wrap" style="margin-top:12px"><button class="btn" data-act="test">Kiểm tra</button><button class="btn pri grow" data-act="save">Lưu và đồng bộ</button></div><div id="testres" class="small" style="margin-top:8px"></div></div>' +
      '<div class="card"><h2>Đồng bộ</h2><div class="sum"><span class="muted">Trạng thái</span>' + syncBtn() + '</div><div class="sum"><span class="muted">Lần cuối</span><span>' + (s.lastSync ? L.dt(s.lastSync) : 'chưa') + '</span></div>' +
      '<div class="sum"><span class="muted">Thay đổi chờ gửi</span><b>' + s.queue.length + '</b></div>' + (s.error ? '<div class="banner err">' + esc(s.error) + '</div>' : '') +
      (s.failed.length ? '<div class="banner warn"><b>' + s.failed.length + ' thay đổi bị máy chủ từ chối</b>' + s.failed.slice(0, 6).map((f) => '<div class="tiny">' + esc(f.op.type) + ' ' + esc(f.op.id || (f.op.f && f.op.f.id) || f.op.orderId || '') + ': ' + esc(f.error) + '</div>').join('') + '<button class="btn sm" style="margin-top:8px" data-act="clearFailed">Đã xem, ẩn đi</button></div>' : '') +
      '<div class="row wrap" style="margin-top:10px"><button class="btn sm" data-act="sync">Đồng bộ ngay</button>' + (d.sheetUrl ? '<a class="btn sm" href="' + esc(d.sheetUrl) + '" target="_blank" rel="noopener">' + icon('sheet') + ' Mở Google Sheet</a>' : '') + '</div></div></div>' +
      '<div class="stack">' + (s.cfg.key ? '<div class="card"><h2>Kết nối điện thoại / máy khác</h2><p class="small muted" style="margin-top:0">Tạo mã 6 số, rồi trên máy kia mở app, vào Cài đặt và nhập mã. Mã dùng được 30 phút, một lần.</p><div id="paircode"></div><button class="btn block" data-act="pairStart">Tạo mã ghép</button></div>'
        : '<div class="card" style="border-color:var(--honey)"><h2>Có mã ghép 6 số?</h2><p class="small muted" style="margin-top:0">Nhập mã tạo từ máy đã kết nối, app tự điền khóa.</p><div class="row"><input name="pair" inputmode="numeric" maxlength="7" placeholder="vd 482913" class="grow" style="font-size:22px;letter-spacing:4px;text-align:center"><button class="btn pri" data-act="pair">Kết nối</button></div><div id="pairres" class="small" style="margin-top:8px"></div></div>') +
      '<div class="card"><h2>Giao diện</h2><div class="seg" style="width:100%">' + [['auto', 'Theo máy'], ['light', 'Sáng'], ['dark', 'Tối']].map(([k, t]) => '<button class="' + (THEME.get() === k ? 'on' : '') + '" data-act="setTheme" data-v="' + k + '" style="flex:1">' + t + '</button>').join('') + '</div></div><div class="card"><h2>Cài app lên điện thoại / máy tính</h2>' + (window.__bip ? '<button class="btn pri block" data-act="install">Cài app ngay</button>' : '') +
      '<p class="small" style="margin-bottom:0"><b>iPhone (Safari):</b> bấm nút Chia sẻ, chọn "Thêm vào MH chính".<br><b>Android (Chrome):</b> bấm ⋮, chọn "Cài đặt ứng dụng" hoặc "Thêm vào màn hình chính".<br><b>Máy tính (Chrome/Edge):</b> bấm biểu tượng cài đặt ở cuối thanh địa chỉ.</p><p class="tiny muted">Sau khi cài, app mở được cả khi không có mạng.</p></div>' +
      '<div class="card"><h2>Dữ liệu trên máy này</h2><p class="small muted" style="margin-top:0">' + d.orders.length + ' đơn, ' + d.customers.length + ' khách, ' + d.files.length + ' file. Dữ liệu gốc nằm trong Google Sheet.</p><button class="btn danger" data-act="wipe">Xóa dữ liệu trên máy</button></div>' +
      '<p class="tiny muted">Ong Chăm Chỉ · Quản lý đơn in · bản 2.0</p></div></div>',
    on: {
      test: async () => { const r = $('#testres'); r.textContent = 'Đang kiểm tra...'; try { await S.test($('[name=url]').value, $('[name=key]').value); r.innerHTML = '<span style="color:var(--green)">Kết nối được.</span>'; } catch (e) { r.innerHTML = '<span style="color:var(--red)">' + esc(e.message) + '</span>'; } },
      save: async () => { await S.setCfg($('[name=url]').value, $('[name=key]').value); toast('Đã lưu, đang đồng bộ...'); S.sync(); },
      clearFailed: () => S.clearFailed(),
      pairStart: async (el) => { el.disabled = true; try { const r = await S.pairStart(); $('#paircode').innerHTML = '<div style="font-size:40px;font-weight:700;letter-spacing:8px;text-align:center;color:var(--brown-2);margin:6px 0 10px">' + esc(r.code) + '</div><p class="tiny muted" style="text-align:center">Hết hạn sau ' + r.phut + ' phút</p>'; } catch (e) { toast(e.message); } el.disabled = false; },
      pair: async (el) => { const v = $('[name=pair]').value.replace(/\D/g, ''); const out = $('#pairres'); if (v.length !== 6) { out.textContent = 'Mã gồm 6 chữ số.'; return; } el.disabled = true; out.textContent = 'Đang kết nối...'; try { await S.pair(v); toast('Đã kết nối, đang tải dữ liệu'); go('#/'); } catch (e) { out.innerHTML = '<span style="color:var(--red)">' + esc(e.message) + '</span>'; el.disabled = false; } },
      setTheme: (el) => { THEME.set(el.dataset.v); R(); },
      install: async () => { const p = window.__bip; window.__bip = null; p.prompt(); R(); },
      wipe: async () => {
        const n = S.st.queue.length;
        if (await ask('Xóa dữ liệu trên máy?', (n ? 'Còn ' + n + ' thay đổi CHƯA gửi lên Sheet sẽ mất. ' : '') + 'Dữ liệu trong Google Sheet không bị ảnh hưởng. Bạn sẽ phải nhập lại địa chỉ và khóa.', 'Xóa', true)) { await S.clearAll(); toast('Đã xóa'); }
      }
    }
  };
};

/* ----- Thêm (menu trên điện thoại) ----- */
V.them = () => ({
  title: 'Thêm',
  html: '<div class="menu-list">' + NAV.filter((n) => ['', 'don', 'san-xuat'].indexOf(n.k) < 0).map((n) => '<a href="#/' + n.k + '">' + icon(n.i) + n.t + '<small>' + ({
    'cho-khach': 'Đơn đang đợi khách', khach: 'Hồ sơ, lịch sử mua', 'thu-chi': 'Sổ tiền vào, ra', 'nhan-duoc': 'Kiểm tra công suất', kho: 'Giấy, mực, màng', 'tinh-gia': 'Lãi, giá nên bán', 'cai-dat': 'Kết nối, cài app'
  }[n.k] || '') + '</small></a>').join('') + '</div>'
});

/* ================= KHUNG + ĐIỀU HƯỚNG ================= */
let cur = null;
function route() {
  const h = location.hash.replace(/^#\/?/, ''); const [path, qs] = h.split('?');
  const parts = path.split('/').filter((x, i) => i === 0 || x); const q = {};
  (qs || '').split('&').forEach((kv) => { if (kv) { const [k, v] = kv.split('='); q[decodeURIComponent(k)] = decodeURIComponent(v || ''); } });
  return { parts: parts.length ? parts : [''], q };
}
function go(hash, replace) { if (replace) location.replace(hash); else location.hash = hash; }
function shell() {
  const r = route(); const sec = r.parts[0];
  const nKhach = active().filter((o) => o.dangCho === 'Khách' && o.cham).length;
  const side = '<aside class="side"><div class="brand"><img src="icons/favicon.svg" alt=""><div><b>Ong Chăm Chỉ</b><small>Quản lý đơn in</small></div></div>' +
    '<a class="btn pri block newbtn" href="#/moi">' + icon('plus') + ' Nhập đơn mới</a>' +
    NAV.map((n, i) => (i === 3 ? '<div class="grp">Quản lý</div>' : i === 6 ? '<div class="grp">Công cụ</div>' : '') + '<a class="nv' + (sec === n.k ? ' on' : '') + '" href="#/' + n.k + '">' + icon(n.i) + '<span class="grow">' + n.t + '</span>' +
      (n.k === 'cho-khach' && nKhach ? '<span class="badge">' + nKhach + '</span>' : '') + '</a>').join('') + '<div class="syncbox">' + syncBtn() + '</div></aside>';
  const moreOn = ['cho-khach', 'khach', 'thu-chi', 'nhan-duoc', 'kho', 'tinh-gia', 'cai-dat', 'them'].indexOf(sec) >= 0;
  const bnav = '<nav class="bnav">' +
    '<a class="' + (sec === '' ? 'on' : '') + '" href="#/">' + icon('home') + 'Tổng quan</a>' +
    '<a class="' + (sec === 'don' ? 'on' : '') + '" href="#/don">' + icon('list') + 'Đơn hàng</a>' +
    '<a class="plus' + (sec === 'moi' ? ' on' : '') + '" href="#/moi"><span class="ic">' + icon('plus') + '</span>Nhập đơn</a>' +
    '<a class="' + (sec === 'san-xuat' ? 'on' : '') + '" href="#/san-xuat">' + icon('printer') + 'Sản xuất</a>' +
    '<a class="' + (moreOn ? 'on' : '') + '" href="#/them"><span class="ico-wrap">' + icon('more') + (nKhach ? '<span class="badge">' + nKhach + '</span>' : '') + '</span>Thêm</a></nav>';
  return side + '<main class="main"><header class="topbar"></header><div class="content"></div></main>' + bnav;
}
/** Vẽ lại màn hình. soft = giữ nguyên ô đang gõ (chỉ vẽ phần nội dung). */
function R(soft) {
  if (!S.st.D) return;
  const app = $('#app'); const r = route(); const sec = r.parts[0];
  const fn = V[sec] || V['']; const view = fn(r.parts, r.q); cur = view;
  app.innerHTML = shell();
  $('.topbar', app).innerHTML = (view.back ? '<button class="back" data-act="back" aria-label="Quay lại">‹</button>' : '<img class="logo" src="icons/favicon.svg" alt="">') +
    '<h1>' + esc(view.title) + '</h1>' + (view.actions || '') + '<span class="topsync">' + syncBtn() + '</span>' + themeBtn();
  const c = $('.content', app); c.innerHTML = view.html;
  if (view.mount) view.mount(c);
  if (soft) { const el = $('[data-in]', c); if (el) { el.focus(); const n = el.value.length; try { el.setSelectionRange(n, n); } catch (e) { /* bỏ qua */ } } }
}
function onStore() {
  if (!cur) return R();
  const a = document.activeElement;
  const typing = a && /INPUT|TEXTAREA|SELECT/.test(a.tagName) && $('.content') && $('.content').contains(a);
  if (cur.form || typing || document.querySelector('.sheet-bg')) {
    $$('.sync').forEach((b) => { const i = syncInfo(); b.className = 'sync ' + i.cls; b.title = i.t; b.innerHTML = '<span class="dot"></span><span class="lbl">' + esc(i.t) + '</span>'; });
    return;
  }
  const y = window.scrollY; R(); window.scrollTo(0, y);
}

function bind() {
  const app = $('#app');
  app.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]'); if (!el || !app.contains(el)) return;
    const a = el.dataset.act;
    if (a === 'sync') { e.preventDefault(); if (!S.st.cfg.url || !S.st.cfg.key) go('#/cai-dat'); else { S.sync(); toast('Đang đồng bộ...'); } return; }
    if (a === 'theme') { e.preventDefault(); THEME.set(THEME.isDark() ? 'light' : 'dark'); R(true); return; }
    if (a === 'back') { e.preventDefault(); if (history.length > 1 && document.referrer !== '' || history.state) history.back(); else go(cur.back || '#/'); return; }
    if (cur && cur.on && cur.on[a]) { cur.on[a](el, e); }
  });
  app.addEventListener('input', (e) => { const el = e.target; if (el.dataset && el.dataset.in && cur && cur.input && cur.input[el.dataset.in]) cur.input[el.dataset.in](el, e); });
  app.addEventListener('change', (e) => { const el = e.target; if (el.dataset && el.dataset.ch && cur && cur.change && cur.change[el.dataset.ch]) cur.change[el.dataset.ch](el, e); });
  window.addEventListener('hashchange', () => { R(); window.scrollTo(0, 0); });
}

window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); window.__bip = e; });
(async function start() {
  bind();
  try { await S.init(); } catch (e) { $('#app').innerHTML = '<div class="content"><div class="banner err">Trình duyệt không cho lưu dữ liệu trên máy (có thể đang ở chế độ ẩn danh hoặc trình duyệt trong Zalo/Messenger). Hãy mở bằng Chrome hoặc Safari.</div></div>'; return; }
  S.on(onStore);
  R();
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();

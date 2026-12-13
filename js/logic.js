/* Nghiệp vụ dùng chung: ngày, tiền, trạng thái, công suất. Chạy hoàn toàn trên máy, không cần mạng. */
'use strict';
const WD = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
const STAGE_DESIGN = ['Mới', 'Tư vấn', 'Brief', 'Chờ tiền', 'Chờ cọc', 'Chờ ảnh', 'Dàn trang', 'Thiết kế', 'Chờ duyệt', 'Chờ góp ý', 'Sửa bản'];
const STAGE_PRINT = STAGE_DESIGN.concat(['Chờ in', 'In lại', 'Chốt file']);
const STAGE_PACK = STAGE_PRINT.concat(['Sản xuất', 'Bế ngoài']);
const WAIT_KHACH = ['Chờ tiền', 'Chờ cọc', 'Chờ ảnh', 'Chờ duyệt', 'Chờ góp ý'];
const WAIT_NGOAI = ['Bế ngoài', 'Đã gửi'];
const DEFAULT_LISTS = {
  loai: ['Đơn sàn', 'Đơn MXH', 'Thiệp cưới', 'Thiết kế'],
  kenh: ['Shopee', 'TikTok Shop', 'Facebook', 'Zalo', 'Threads', 'Website', 'Khác'],
  cachThu: ['COD sàn', 'Chuyển khoản trước', 'Cọc 50%', 'Thu khi giao'],
  cachGiao: ['Vận chuyển sàn', 'Gửi xe / ship nội thành', 'Khách tự lấy', 'Bàn giao file'],
  flows: {
    'Đơn sàn': ['Mới', 'Chờ ảnh', 'Dàn trang', 'Chờ duyệt', 'Chờ in', 'Sản xuất', 'Đóng gói', 'Đã gửi', 'Hoàn tất'],
    'Đơn MXH': ['Mới', 'Chờ tiền', 'Chờ ảnh', 'Dàn trang', 'Chờ duyệt', 'Chờ in', 'Sản xuất', 'Đóng gói', 'Đã gửi', 'Hoàn tất'],
    'Thiệp cưới': ['Tư vấn', 'Chờ cọc', 'Thiết kế', 'Chờ duyệt', 'Chờ in', 'Sản xuất', 'Bế ngoài', 'Đóng gói', 'Đã gửi', 'Hoàn tất'],
    'Thiết kế': ['Brief', 'Chờ cọc', 'Thiết kế', 'Chờ góp ý', 'Sửa bản', 'Chốt file', 'Bàn giao', 'Hoàn tất']
  },
  nextOverride: { 'Thiết kế': { 'Chờ góp ý': 'Chốt file', 'Sửa bản': 'Chờ góp ý' } },
  side: ['In lại', 'Hủy', 'Hoàn hàng'],
  done: ['Hoàn tất', 'Hủy', 'Hoàn hàng']
};

const L = {
  pad: (n) => String(n).padStart(2, '0'),
  dateStr(d) { return d.getFullYear() + '-' + L.pad(d.getMonth() + 1) + '-' + L.pad(d.getDate()); },
  today() { return L.dateStr(new Date()); },
  parse(s) { const p = String(s).slice(0, 10).split('-').map(Number); return new Date(p[0], p[1] - 1, p[2], 12); },
  addDays(s, n) { const d = L.parse(s); d.setDate(d.getDate() + n); return L.dateStr(d); },
  dow(s) { return L.parse(s).getDay(); },
  diffDays(a, b) { return Math.round((L.parse(a) - L.parse(b)) / 86400000); },
  dm(s) { return s ? s.slice(8, 10) + '/' + s.slice(5, 7) : ''; },
  rel(s) {
    if (!s) return '';
    const d = L.diffDays(s, L.today());
    if (d === 0) return 'hôm nay'; if (d === 1) return 'mai'; if (d === 2) return 'mốt'; if (d === -1) return 'hôm qua';
    if (d < 0) return 'quá ' + (-d) + ' ngày';
    if (d < 7) return WD[L.dow(s)] + ' ' + L.dm(s);
    return L.dm(s);
  },
  dt(iso) { if (!iso) return ''; const d = new Date(iso); if (isNaN(d)) return String(iso); return L.pad(d.getDate()) + '/' + L.pad(d.getMonth() + 1) + ' ' + L.pad(d.getHours()) + ':' + L.pad(d.getMinutes()); },
  hoursSince(iso) { if (!iso) return 0; const t = new Date(iso).getTime(); return isNaN(t) ? 0 : (Date.now() - t) / 3600000; },
  num(v) {
    if (typeof v === 'number') return v;
    let s = String(v == null ? '' : v).trim().replace(/[đ\s]/g, '');
    if (/^\d{1,3}([.,]\d{3})+$/.test(s)) s = s.replace(/[.,]/g, ''); else s = s.replace(',', '.');
    const n = Number(s.replace(/[^\d.\-]/g, '')); return isNaN(n) ? 0 : n;
  },
  money(n) { const v = Math.round(n || 0); return (v < 0 ? '-' : '') + Math.abs(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.') + 'đ'; },
  uid() { return (Date.now().toString(36) + Math.random().toString(36).slice(2, 8)).toUpperCase(); },
  newOrderId(loai) {
    const prefix = loai === 'Thiệp cưới' ? 'TN' : (loai === 'Thiết kế' ? 'TK' : 'OCC');
    const t = L.today().slice(2).replace(/-/g, '');
    return prefix + '-' + t + '-' + Math.random().toString(36).slice(2, 5).toUpperCase();
  },
  hm(v) { const p = String(v || '0:0').split(':').map(Number); return { h: p[0] || 0, m: p[1] || 0 }; },
  norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd'); },

  /* ---------- trạng thái ---------- */
  lists(D) { return (D && D.lists) || DEFAULT_LISTS; },
  waitingOf(s, D) {
    if (L.lists(D).done.indexOf(s) >= 0) return '';
    if (WAIT_KHACH.indexOf(s) >= 0) return 'Khách';
    if (WAIT_NGOAI.indexOf(s) >= 0) return 'Bên ngoài';
    return 'Mình';
  },
  shouldSkip(o, s) {
    if (s === 'Chờ tiền' || s === 'Chờ cọc') {
      if (o.cachThu === 'COD sàn' || o.cachThu === 'Thu khi giao') return true;
      const need = o.cachThu === 'Cọc 50%' ? o.tong * 0.5 : o.tong;
      return o.tong > 0 && o.daThu >= need;
    }
    if (s === 'Chờ ảnh') return o.canFile !== 'Có';
    if (s === 'Chờ duyệt') return o.canDuyet !== 'Có';
    if (s === 'Dàn trang') return o.canFile !== 'Có' && o.canDuyet !== 'Có' && o.loai === 'Đơn sàn';
    if (s === 'Sửa bản') return true;
    return false;
  },
  nextStatus(o, cur, D) {
    const ls = L.lists(D); const flow = ls.flows[o.loai]; if (!flow) return null;
    const ov = (ls.nextOverride[o.loai] || {})[cur]; if (ov) return ov;
    let i = flow.indexOf(cur); if (cur === 'In lại') i = flow.indexOf('Chờ in');
    if (i < 0) return null;
    for (let j = i + 1; j < flow.length; j++) if (!L.shouldSkip(o, flow[j])) return flow[j];
    return null;
  },
  reviseStatus(o, cur, D) {
    const flow = L.lists(D).flows[o.loai] || [];
    if (cur === 'Chờ duyệt') return flow.indexOf('Dàn trang') >= 0 ? 'Dàn trang' : 'Thiết kế';
    if (cur === 'Chờ góp ý') return 'Sửa bản';
    return null;
  },
  firstStatus(o, D) {
    const flow = L.lists(D).flows[o.loai];
    if (o.loai === 'Đơn sàn' || o.loai === 'Đơn MXH') return L.nextStatus(o, 'Mới', D) || 'Mới';
    return flow[0];
  },
  isDone(o, D) { return L.lists(D).done.indexOf(o.trangThai) >= 0; },

  /** Bổ sung các trường tính toán cho mỗi đơn (đang chờ ai, trễ, bước tiếp...). */
  derive(D) {
    const st = D.settings || {}; const today = L.today();
    const byOrder = {};
    (D.items || []).forEach((it) => { (byOrder[it.orderId] || (byOrder[it.orderId] = [])).push(it); });
    (D.orders || []).forEach((o) => {
      const items = byOrder[o.id] || [];
      o._items = items;
      o.soTo = items.reduce((s, it) => s + L.num(it.soTo), 0);
      o.sanPham = items.map((it) => it.ten + ' x' + it.sl).join(', ');
      const qc = {}; items.forEach((it) => { if (it.quyCach) qc[it.quyCach] = 1; });
      o.quyCach = Object.keys(qc).join(' | ');
      o.dangCho = L.waitingOf(o.trangThai, D);
      const h = L.hoursSince(o.lucDoi); o.gioCho = Math.round(h);
      let limit = 0;
      if (o.trangThai === 'Mới') limit = st.nguongMoi || 4;
      else if (o.trangThai === 'Chờ tiền' || o.trangThai === 'Chờ cọc') limit = st.nguongTien || 48;
      else if (WAIT_KHACH.indexOf(o.trangThai) >= 0) limit = st.nguongKhach || 24;
      o.cham = limit > 0 && h > limit;
      o.done = L.isDone(o, D);
      o.quaHan = !!o.ngayGiao && o.ngayGiao < today && !o.done && o.trangThai !== 'Đã gửi' && o.trangThai !== 'Bàn giao';
      o.buocTiep = o.done ? null : L.nextStatus(o, o.trangThai, D);
      o.suaDuoc = !!L.reviseStatus(o, o.trangThai, D);
      o.conLai = Math.max(0, L.num(o.tong) - L.num(o.daThu));
      o.ten = o.khach || o.maSan || '(chưa có tên)';
    });
  },

  /* ---------- công suất (bản chép từ máy chủ, để chạy offline) ---------- */
  prodMap(D) { const m = {}; (D.products || []).forEach((p) => { m[p.ma] = p; }); return m; },
  minutesOf(items, prods, loai, st) {
    let design = 0, print = 0, pack = 0, ext = 0;
    items.forEach((it) => {
      const p = prods[it.ma] || {};
      design += L.num(p.phutTK); print += L.num(it.soTo) * L.num(p.phutIn);
      pack = Math.max(pack, L.num(p.phutDG)); ext = Math.max(ext, L.num(p.ngayNgoai));
    });
    if (loai === 'Thiệp cưới') ext = Math.max(ext, L.num(st.soNgayBe || 5));
    return { design, print, pack, ext };
  },
  capacityModel(D, skipId) {
    const st = D.settings || {}; const prods = L.prodMap(D);
    const cs = D.congSuat || { weekly: {}, exc: {} };
    const today = L.today(); const days = [];
    for (let i = 0; i < 90; i++) days.push(L.addDays(today, i));
    const hourNow = new Date().getHours(); const cap = {};
    days.forEach((d, i) => {
      let c = cs.exc[d] !== undefined ? cs.exc[d] : (cs.weekly[WD[L.dow(d)]] || 0);
      if (i === 0 && hourNow >= 22) c = 0;
      cap[d] = c;
    });
    const jobs = [];
    (D.orders || []).forEach((o) => {
      if (!o.id || o.id === skipId || o.done) return;
      const s = o.trangThai;
      if ((s === 'Chờ tiền' || s === 'Chờ cọc') && L.hoursSince(o.lucDoi) > (st.holdH || 48)) return;
      const m = L.minutesOf(o._items || [], prods, o.loai, st);
      let rem = 0;
      if (STAGE_DESIGN.indexOf(s) >= 0) rem += m.design;
      if (STAGE_PRINT.indexOf(s) >= 0) rem += m.print;
      if (STAGE_PACK.indexOf(s) >= 0) rem += m.pack;
      if (rem <= 0) return;
      const ext = STAGE_PRINT.indexOf(s) >= 0 ? m.ext : 0;
      let last = o.ngayGiao ? L.addDays(o.ngayGiao, -1 - ext) : days[days.length - 1];
      if (last < today) last = today;
      jobs.push({ id: o.id, load: rem, last });
    });
    jobs.sort((a, b) => (a.last < b.last ? -1 : a.last > b.last ? 1 : 0));
    const used = {}; days.forEach((d) => { used[d] = 0; });
    jobs.slice().reverse().forEach((j) => {
      let rem = j.load;
      for (let i = days.indexOf(j.last); i >= 0 && rem > 0; i--) {
        const d = days[i]; const free = cap[d] - used[d]; if (free <= 0) continue;
        const take = Math.min(free, rem); used[d] += take; rem -= take;
      }
      if (rem > 0) used[today] += rem;
    });
    return { days, cap, used, jobs, reserve: st.reserve == null ? 0.2 : st.reserve };
  },
  feasible(model, load, start, last, factor) {
    const jobs = model.jobs.concat([{ id: '_new', load, last }]);
    const deadlines = {}; jobs.forEach((j) => { deadlines[j.last] = 1; });
    const capTo = (d) => model.days.filter((x) => x <= d).reduce((s, x) => s + model.cap[x] * factor, 0);
    const ok = Object.keys(deadlines).filter((Dd) => Dd >= last).every((Dd) => {
      const need = jobs.filter((j) => j.last <= Dd).reduce((s, j) => s + j.load, 0);
      return need <= capTo(Dd) + 0.001;
    });
    if (!ok) return false;
    const win = model.days.filter((x) => x >= start && x <= last).reduce((s, x) => s + model.cap[x] * factor, 0);
    return load <= win + 0.001;
  },
  bars(model, n) {
    return model.days.slice(0, n).map((d) => ({
      d, thu: WD[L.dow(d)], cap: model.cap[d], used: Math.round(model.used[d]),
      pct: model.cap[d] > 0 ? Math.round(model.used[d] / model.cap[d] * 100) : (model.used[d] > 0 ? 999 : 0),
      nguong: Math.round((1 - model.reserve) * 100)
    }));
  },
  /** req = { items:[{ma, sl}], loai, ngayMuon, canDuyet, boQua } */
  capacity(D, req) {
    req = req || {};
    const st = D.settings || {}; const prods = L.prodMap(D);
    const model = L.capacityModel(D, req.boQua);
    const res = { bars: L.bars(model, 7) };
    const items = (req.items || []).filter((it) => it.ma && L.num(it.sl) > 0).map((it) => {
      const p = prods[it.ma] || {}; const per = L.num(p.perSheet);
      return { ma: it.ma, sl: L.num(it.sl), soTo: per > 0 ? Math.ceil(L.num(it.sl) / per) : 0 };
    });
    if (!items.length) return res;
    const m = L.minutesOf(items, prods, req.loai, st);
    const load = m.design + m.print + m.pack;
    const now = new Date(); const cut = L.hm(st.cutoff || '17:00');
    const beforeCut = now.getHours() * 60 + now.getMinutes() < cut.h * 60 + cut.m;
    let start = beforeCut ? model.days[0] : model.days[1];
    if (req.canDuyet) start = L.addDays(start, L.num(st.ngayChoDuyet || 1));
    const judge = (due) => {
      const last = L.addDays(due, -1 - m.ext);
      if (last < start) return 'Đỏ';
      if (L.feasible(model, load, start, last, 1 - model.reserve)) return 'Xanh';
      return L.feasible(model, load, start, last, 1) ? 'Vàng' : 'Đỏ';
    };
    res.phut = load; res.chiTiet = m;
    if (req.ngayMuon) res.mau = judge(req.ngayMuon);
    res.somNhatXanh = null; res.somNhatVang = null;
    for (let i = 1; i < model.days.length - 1; i++) {
      const d = model.days[i]; const c = judge(d);
      if (!res.somNhatVang && c !== 'Đỏ') res.somNhatVang = d;
      if (c === 'Xanh') { res.somNhatXanh = d; break; }
    }
    return res;
  },
  weddingDates(ngayCuoi, st) {
    const giao = L.addDays(ngayCuoi, -L.num(st.thiepTruoc || 21));
    const be = L.addDays(giao, -(L.num(st.soNgayBe || 5) + 2));
    return { giao, be, chot: L.addDays(be, -2) };
  },
  /** Tách tên, SĐT, địa chỉ từ đoạn chat dán vào (đơn giản, cần người xem lại). */
  parseChat(text) {
    const t = String(text || '');
    const phone = (t.match(/(?:\+?84|0)(?:[\s.-]?\d){9}/) || [''])[0].replace(/[\s.-]/g, '').replace(/^\+?84/, '0');
    const line = (re) => { const m = t.match(re); return m ? m[1].trim() : ''; };
    return {
      sdt: phone,
      ten: line(/(?:tên|ten|người nhận|nguoi nhan)\s*[:\-]\s*([^\n,]+)/i),
      diaChi: line(/(?:địa chỉ|dia chi|đc|dc)\s*[:\-]\s*([^\n]+)/i),
      sl: Number(line(/(?:số lượng|so luong|sl)\s*[:\-]?\s*(\d+)/i)) || 0
    };
  }
};
if (typeof module !== 'undefined') module.exports = { L, DEFAULT_LISTS };

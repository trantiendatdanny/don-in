/* Lưu dữ liệu trên máy (IndexedDB), hàng chờ thay đổi khi offline, đồng bộ với Google Sheet qua Apps Script. */
'use strict';
const S = (() => {
  const DB_NAME = 'ong-cham-chi-don-in';
  // Địa chỉ cổng dữ liệu (không bí mật; muốn vào phải có khóa API nhập trên từng máy)
  const DEFAULT_URL = (location.hostname === 'localhost' ? location.origin + '/exec' : 'https://script.google.com/macros/s/AKfycbz6fPxaL6aySJ_CPKmr4yqQJOfb1JEfO1G1GJsgQsd8SZDmA9V7ghqqJDVQEpZn0Q/exec');
  let db = null;
  const st = {
    base: null,          // ảnh chụp lần tải gần nhất từ máy chủ
    D: null,             // base + các thay đổi đang chờ gửi
    queue: [],           // [{qid, op}]
    failed: [],          // thao tác máy chủ từ chối
    cfg: { url: '', key: '' },
    syncing: false, lastSync: '', error: '', online: navigator.onLine
  };
  const listeners = [];
  const emit = () => listeners.forEach((f) => { try { f(); } catch (e) { console.error(e); } });

  /* ---------- IndexedDB ---------- */
  function open() {
    return new Promise((res, rej) => {
      const r = indexedDB.open(DB_NAME, 1);
      r.onupgradeneeded = () => {
        const d = r.result;
        d.createObjectStore('kv');
        d.createObjectStore('queue', { keyPath: 'qid', autoIncrement: true });
        d.createObjectStore('blobs');
      };
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
  }
  function tx(store, mode, fn) {
    return new Promise((res, rej) => {
      const t = db.transaction(store, mode); const s = t.objectStore(store);
      let out; const r = fn(s); if (r) r.onsuccess = () => { out = r.result; };
      t.oncomplete = () => res(out); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error);
    });
  }
  const kvGet = (k) => tx('kv', 'readonly', (s) => s.get(k));
  const kvSet = (k, v) => tx('kv', 'readwrite', (s) => s.put(v, k));
  const blobGet = (k) => tx('blobs', 'readonly', (s) => s.get(k));
  const blobSet = (k, v) => tx('blobs', 'readwrite', (s) => s.put(v, k));
  const blobDel = (k) => tx('blobs', 'readwrite', (s) => s.delete(k));

  /* ---------- dữ liệu trống (chưa đồng bộ lần nào) ---------- */
  function empty() {
    return {
      serverTime: '', today: L.today(), lists: DEFAULT_LISTS, sheetUrl: '',
      settings: { cutoff: '17:00', reserve: 0.2, holdH: 48, ngayChoDuyet: 1, soNgayBe: 5, thiepTruoc: 21, vongSuaFree: 2, nguongMoi: 4, nguongKhach: 24, nguongTien: 48, brandNames: { occ: 'Ong Chăm Chỉ', tn: 'Trăm Năm', tk: 'Thiết kế' } },
      orders: [], items: [], log: [], products: [], congSuat: { weekly: {}, exc: {} }, customers: [], files: [], vatTu: [], thuChi: []
    };
  }

  /* ---------- áp thay đổi lên dữ liệu trên máy (để thấy ngay, kể cả khi offline) ---------- */
  const FIELD = { 'Kênh': 'kenh', 'Mã đơn sàn': 'maSan', 'Khách': 'khach', 'SĐT': 'sdt', 'Link chat': 'linkChat', 'Địa chỉ': 'diaChi',
    'Cách giao': 'cachGiao', 'Ngày hẹn giao': 'ngayGiao', 'Hạn gửi sàn': 'hanSan', 'Ngày cưới': 'ngayCuoi', 'Cần file': 'canFile',
    'Cần duyệt': 'canDuyet', 'Cách thu': 'cachThu', 'Tổng tiền': 'tong', 'Link video': 'linkVideo', 'Ghi chú': 'ghiChu',
    'Trạng thái tiền': 'ttTien', 'Mã KH': 'maKH', 'Loại đơn': 'loai' };
  const now = () => new Date().toISOString();
  const findO = (D, id) => D.orders.find((o) => o.id === id);
  const addLog = (D, id, tu, sang, note) => D.log.push({ orderId: id, t: now(), tu: tu || '', sang: sang || '', note: note || '', local: true });
  function setStatus(D, o, s, note) {
    const old = o.trangThai; o.trangThai = s; o.lucDoi = now(); o.capNhat = now();
    if (s === 'Đã gửi') o.ngayGui = L.today();
    addLog(D, o.id, old, s, note);
  }
  function wedding(o, D, setDue) {
    if (!o.ngayCuoi) return;
    const w = L.weddingDates(o.ngayCuoi, D.settings || {});
    if (setDue || !o.ngayGiao) o.ngayGiao = w.giao;
    o.mocBe = w.be; o.mocChot = w.chot;
  }
  function itemsFrom(D, id, list) {
    const pm = L.prodMap(D);
    return (list || []).filter((it) => (it.ma || it.ten) && L.num(it.sl) > 0).map((it) => {
      const p = pm[it.ma] || {}; const sl = L.num(it.sl); const per = L.num(p.perSheet);
      const gia = it.gia !== undefined && it.gia !== '' ? L.num(it.gia) : L.num(p.gia);
      const soTo = it.soTo !== undefined && it.soTo !== '' ? L.num(it.soTo) : (per > 0 ? Math.ceil(sl / per) : 0);
      return { orderId: id, ma: it.ma || '', ten: it.ten || p.ten || it.ma, quyCach: it.quyCach || p.quyCach || '', sl, gia, thanhTien: gia * sl, soTo };
    });
  }
  function payment(D, o, amount, note, account) {
    const isCod = o.cachThu === 'COD sàn';
    D.thuChi.push({ ngay: L.today(), loai: 'Thu', hangMuc: isCod ? 'Tiền sàn về' : 'Khách thanh toán', soTien: amount, maDon: o.id, taiKhoan: account || '', ghiChu: note || '' });
    o.daThu = L.num(o.daThu) + amount; o.conLai = Math.max(0, L.num(o.tong) - o.daThu);
    o.ttTien = isCod ? 'Đã đối soát' : (o.daThu >= o.tong && o.tong > 0 ? 'Đã thu đủ' : 'Đã cọc');
    addLog(D, o.id, '', '', 'Thu ' + L.money(amount) + (note ? ' (' + note + ')' : ''));
    const cur = o.trangThai;
    if ((cur === 'Chờ tiền' || cur === 'Chờ cọc') && L.shouldSkip(o, cur)) {
      const nx = L.nextStatus(o, cur, D); if (nx) setStatus(D, o, nx, 'Tự chuyển khi đã nhận tiền');
    }
  }

  function applyLocal(D, op) {
    const o = op.id ? findO(D, op.id) : null;
    switch (op.type) {
      case 'createOrder': {
        const f = op.f; if (findO(D, f.id)) return;
        const bn = (D.settings && D.settings.brandNames) || {};
        const items = itemsFrom(D, f.id, f.items);
        let tong = items.reduce((s, it) => s + it.thanhTien, 0); if (L.num(f.tongTien) > 0) tong = L.num(f.tongTien);
        const cachThu = f.cachThu || 'Chuyển khoản trước';
        const n = { id: f.id, loai: f.loai, kenh: f.kenh || '', brand: f.loai === 'Thiệp cưới' ? bn.tn : (f.loai === 'Thiết kế' ? bn.tk : bn.occ),
          maSan: f.maSan || '', khach: f.khach || '', sdt: f.sdt || '', linkChat: f.linkChat || '', diaChi: f.diaChi || '', cachGiao: f.cachGiao || '',
          ngayNhan: L.today(), ngayGiao: f.ngayGiao || '', hanSan: f.hanSan || '', ngayCuoi: f.ngayCuoi || '', mocChot: '', mocBe: '',
          canFile: f.canFile ? 'Có' : 'Không', canDuyet: f.canDuyet ? 'Có' : 'Không', vongSua: 0,
          ttTien: cachThu === 'COD sàn' ? 'COD chờ sàn trả' : 'Chưa thu', cachThu, tong, daThu: 0, conLai: tong, phut: 0,
          linkThuMuc: '', maLo: '', linkVideo: '', ngayGui: '', ghiChu: f.ghiChu || '', maKH: f.maKH || '', lucDoi: now(), capNhat: now(), local: true };
        if (n.loai === 'Thiệp cưới') wedding(n, D, !f.ngayGiao);
        n.trangThai = L.firstStatus(n, D);
        D.orders.push(n); D.items = D.items.concat(items);
        addLog(D, n.id, '', n.trangThai, 'Tạo đơn');
        if (L.num(f.daThu) > 0) payment(D, n, L.num(f.daThu), 'Thu khi nhận đơn', '');
        return;
      }
      case 'updateOrder': {
        if (!o) return;
        Object.keys(op.patch || {}).forEach((k) => { const f = FIELD[k]; if (f) o[f] = f === 'tong' ? L.num(op.patch[k]) : op.patch[k]; });
        if ('Tổng tiền' in op.patch) o.conLai = Math.max(0, o.tong - L.num(o.daThu));
        if ('Ngày cưới' in op.patch && o.loai === 'Thiệp cưới') wedding(o, D, !op.patch['Ngày hẹn giao']);
        o.capNhat = now(); addLog(D, o.id, '', '', 'Sửa: ' + Object.keys(op.patch).join(', '));
        return;
      }
      case 'changeStatus':
        if (!o || o.trangThai === op.status) return;
        if (op.revise) o.vongSua = L.num(o.vongSua) + 1;
        setStatus(D, o, op.status, op.note); return;
      case 'addPayment': if (o) payment(D, o, L.num(op.amount), op.note, op.account); return;
      case 'setItems': {
        if (!o) return;
        const items = itemsFrom(D, o.id, op.items);
        D.items = D.items.filter((it) => it.orderId !== o.id).concat(items);
        if (!op.keepTotal) { o.tong = items.reduce((s, it) => s + it.thanhTien, 0); o.conLai = Math.max(0, o.tong - L.num(o.daThu)); }
        addLog(D, o.id, '', '', 'Sửa sản phẩm (' + items.length + ' món)'); return;
      }
      case 'addLog': addLog(D, op.id, '', '', op.note); return;
      case 'upsertCustomer': {
        const c = op.c; const i = D.customers.findIndex((x) => x.id === c.id);
        if (i >= 0) D.customers[i] = Object.assign({}, D.customers[i], c); else D.customers.push(Object.assign({ ngayTao: L.today() }, c));
        return;
      }
      case 'addThuChi': D.thuChi.push(Object.assign({ ngay: L.today() }, op.f, { soTien: L.num(op.f.soTien) })); return;
      case 'createBatch': (op.ids || []).forEach((id) => { const x = findO(D, id); if (x) { x.maLo = 'Lô mới (chờ gửi)'; setStatus(D, x, 'Sản xuất', 'Vào lô in'); } }); return;
      case 'upload': {
        if (D.files.find((x) => x.id === op.fileId)) return;
        D.files.push({ id: op.fileId, orderId: op.orderId, bin: op.bin, name: op.name, mime: op.mime, size: op.size, url: '', thumb: op.thumb || '', at: now(), pending: true });
        if (op.advance && op.bin === 'khach' && o && o.trangThai === 'Chờ ảnh') { const nx = L.nextStatus(o, 'Chờ ảnh', D); if (nx) setStatus(D, o, nx, 'Đã nhận file khách'); }
        return;
      }
      case 'deleteFile': D.files = D.files.filter((x) => x.id !== op.fileId); return;
      default:
    }
  }

  function rebuild() {
    const D = JSON.parse(JSON.stringify(st.base || empty()));
    st.queue.forEach((q) => { try { applyLocal(D, q.op); } catch (e) { console.error('applyLocal', q.op, e); } });
    L.derive(D);
    st.D = D;
    emit();
  }

  /* ---------- gọi máy chủ ---------- */
  async function call(action, payload) {
    if (!st.cfg.url || (!st.cfg.key && action !== 'pairClaim')) throw Object.assign(new Error('Chưa nhập địa chỉ máy chủ và khóa'), { offline: true });
    let r;
    try {
      r = await fetch(st.cfg.url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ key: st.cfg.key, action }, payload || {})), redirect: 'follow' });
    } catch (e) { throw Object.assign(new Error('Không kết nối được máy chủ'), { offline: true }); }
    const text = await r.text();
    let j; try { j = JSON.parse(text); } catch (e) { throw new Error('Máy chủ trả về dữ liệu lạ (kiểm tra quyền truy cập "Bất kỳ ai" khi triển khai)'); }
    if (!j.ok) throw new Error(j.error || 'Lỗi máy chủ');
    return j.data;
  }

  async function removeQ(qids) {
    await tx('queue', 'readwrite', (s) => { qids.forEach((q) => s.delete(q)); });
    st.queue = st.queue.filter((q) => qids.indexOf(q.qid) < 0);
  }
  function fail(q, err) { st.failed.unshift({ op: q.op, error: err, at: now() }); st.failed = st.failed.slice(0, 30); kvSet('failed', st.failed); }

  function b64(blob) {
    return new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).split(',')[1] || ''); fr.onerror = () => rej(fr.error); fr.readAsDataURL(blob); });
  }

  /** Gửi hàng chờ theo đúng thứ tự, rồi tải lại toàn bộ. */
  let again = false;
  async function sync() {
    if (st.syncing) { again = true; return; }
    if (!st.cfg.url || !st.cfg.key) { st.error = 'Chưa cài máy chủ'; emit(); return; }
    st.syncing = true; st.error = ''; emit();
    try {
      while (st.queue.length) {
        const head = st.queue[0];
        if (head.op.type === 'upload') {
          const rec = await blobGet(head.op.fileId);
          if (!rec) { await removeQ([head.qid]); continue; }
          try {
            const data = await b64(rec.blob);
            await call('upload', { orderId: head.op.orderId, bin: head.op.bin, name: head.op.name, mime: head.op.mime, data, thumb: head.op.thumb, fileId: head.op.fileId, advance: head.op.advance });
          } catch (e) { if (e.offline) throw e; fail(head, e.message); }
          await removeQ([head.qid]); await blobDel(head.op.fileId); continue;
        }
        if (head.op.type === 'deleteFile') {
          try { await call('deleteFile', { fileId: head.op.fileId }); } catch (e) { if (e.offline) throw e; fail(head, e.message); }
          await removeQ([head.qid]); continue;
        }
        const batch = [];
        for (const q of st.queue) { if (q.op.type === 'upload' || q.op.type === 'deleteFile' || batch.length >= 40) break; batch.push(q); }
        const out = await call('push', { ops: batch.map((q) => q.op) });
        (out.results || []).forEach((r, i) => { if (!r.ok) fail(batch[i], r.error); });
        await removeQ(batch.map((q) => q.qid));
      }
      const data = await call('pull');
      st.base = data; st.lastSync = now();
      await kvSet('base', data); await kvSet('lastSync', st.lastSync);
    } catch (e) {
      st.error = e.message;
    } finally {
      st.syncing = false; rebuild();
      if (again) { again = false; setTimeout(sync, 300); }
    }
  }
  let timer = null;
  const soon = (ms) => { clearTimeout(timer); timer = setTimeout(() => { if (navigator.onLine) sync(); }, ms || 1200); };

  /* ---------- API cho giao diện ---------- */
  async function op(o) {
    o.opId = L.uid();
    const qid = await tx('queue', 'readwrite', (s) => s.add({ op: o }));
    st.queue.push({ qid, op: o });
    rebuild(); soon();
    return o;
  }

  async function thumbOf(file) {
    if (!/^image\//.test(file.type)) return '';
    try {
      const bmp = await createImageBitmap(file);
      const k = 240 / Math.max(bmp.width, bmp.height); const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(bmp.width * Math.min(1, k))); c.height = Math.max(1, Math.round(bmp.height * Math.min(1, k)));
      c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
      return c.toDataURL('image/jpeg', 0.7);
    } catch (e) { return ''; }
  }
  async function addFile(orderId, bin, file, advance) {
    const fileId = 'F' + L.uid();
    const thumb = await thumbOf(file);
    await blobSet(fileId, { blob: file, name: file.name });
    return op({ type: 'upload', orderId, bin, name: file.name || 'anh.jpg', mime: file.type || 'application/octet-stream', size: file.size, thumb, fileId, advance: !!advance });
  }
  async function localUrl(fileId) { const r = await blobGet(fileId); return r ? URL.createObjectURL(r.blob) : ''; }

  async function init() {
    db = await open();
    st.cfg = (await kvGet('cfg')) || { url: DEFAULT_URL, key: '' };
    st.base = (await kvGet('base')) || null;
    st.lastSync = (await kvGet('lastSync')) || '';
    st.failed = (await kvGet('failed')) || [];
    st.queue = (await tx('queue', 'readonly', (s) => s.getAll())) || [];
    rebuild();
    window.addEventListener('online', () => { st.online = true; emit(); sync(); });
    window.addEventListener('offline', () => { st.online = false; emit(); });
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') soon(300); });
    setInterval(() => { if (document.visibilityState === 'visible' && navigator.onLine && st.cfg.key) sync(); }, 90000);
    if (st.cfg.key && navigator.onLine) sync();
  }
  async function setCfg(url, key) { st.cfg = { url: String(url || '').trim(), key: String(key || '').trim() }; await kvSet('cfg', st.cfg); }
  async function test(url, key) {
    const old = st.cfg; st.cfg = { url: url.trim(), key: key.trim() };
    try { return await call('ping'); } finally { st.cfg = old; }
  }
  async function clearAll() {
    await tx('kv', 'readwrite', (s) => s.clear()); await tx('queue', 'readwrite', (s) => s.clear()); await tx('blobs', 'readwrite', (s) => s.clear());
    st.base = null; st.queue = []; st.failed = []; st.cfg = { url: DEFAULT_URL, key: '' }; st.lastSync = ''; rebuild();
  }
  /** Máy mới: nhập mã 6 số tạo từ máy đã kết nối để nhận khóa. */
  async function pair(code) {
    if (!st.cfg.url) st.cfg.url = DEFAULT_URL;
    const r = await call('pairClaim', { code });
    if (r.error) throw new Error(r.error);
    await setCfg(st.cfg.url, r.key); sync(); return true;
  }
  const pairStart = () => call('pairStart');
  async function clearFailed() { st.failed = []; await kvSet('failed', []); emit(); }

  return { st, init, op, sync, pair, pairStart, addFile, localUrl, setCfg, test, clearAll, clearFailed, on: (f) => listeners.push(f), applyLocal, empty };
})();

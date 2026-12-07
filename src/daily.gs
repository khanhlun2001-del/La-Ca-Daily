/**
 * Daily: ghi lại công việc mỗi ngày.
 * Máy chủ tự điền nhân viên, tên, thời gian; không tin dữ liệu đó từ trình duyệt.
 */

var MAX_TEXT = 2000;      // giới hạn độ dài mỗi ô chữ
var MAX_DAYS_BACK = 3;    // được ghi bù tối đa 3 ngày trước
var EDIT_HOURS = 24;      // được sửa daily của mình trong 24 giờ sau khi ghi
var PAGE_DAYS = 30;       // "Daily của tôi" mỗi lần tải thêm 30 ngày

function todayVN_() {
  return Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'yyyy-MM-dd');
}

function cleanText_(v, label, required) {
  var s = String(v === undefined || v === null ? '' : v).trim();
  if (required && !s) throw new Error('Vui lòng điền "' + label + '".');
  if (s.length > MAX_TEXT) throw new Error('"' + label + '" dài quá ' + MAX_TEXT + ' ký tự.');
  return s;
}

function pickOne_(v, list, label, required) {
  var s = String(v || '');
  if (!s && !required) return '';
  if (list.indexOf(s) === -1) throw new Error('Vui lòng chọn "' + label + '".');
  return s;
}

/** Ngày hợp lệ: dạng yyyy-MM-dd, không ở tương lai, không cũ quá MAX_DAYS_BACK ngày. */
function checkDate_(ngay) {
  var s = String(ngay || '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) throw new Error('Ngày không hợp lệ.');
  var today = todayVN_();
  if (s > today) throw new Error('Không thể ghi daily cho ngày trong tương lai.');
  var oldest = new Date(today + 'T00:00:00Z');
  oldest.setUTCDate(oldest.getUTCDate() - MAX_DAYS_BACK);
  if (s < oldest.toISOString().slice(0, 10)) throw new Error('Chỉ ghi bù được tối đa ' + MAX_DAYS_BACK + ' ngày trước.');
  return s;
}

/** Các lựa chọn cho form + ngày hôm nay theo giờ Việt Nam. */
function getOptions() {
  return { ca: OPTIONS.ca, bo_phan: OPTIONS.bo_phan, tam_trang: OPTIONS.tam_trang, loai_gop_y: LOAI_GOP_Y, trang_thai_gop_y: TRANG_THAI_GOP_Y, today: todayVN_() };
}

/**
 * Lưu daily.
 * - Nếu cùng người, cùng ngày, cùng ca đã có bản ghi và data.overwrite khác true:
 *   trả { needConfirm: true } để trình duyệt hỏi "Sửa bản đã ghi?".
 * - data.overwrite = true: cập nhật bản cũ.
 * Trả { saved: true, updated: true/false }.
 */
function saveDaily(token, data) {
  var user = requireUser(token);
  data = data || {};
  var record = {
    ngay: checkDate_(data.ngay),
    ca: pickOne_(data.ca, OPTIONS.ca, 'Ca làm', true),
    bo_phan: pickOne_(data.bo_phan, OPTIONS.bo_phan, 'Bộ phận', true),
    da_lam: cleanText_(data.da_lam, 'Hôm nay đã làm gì', true),
    van_de: cleanText_(data.van_de, 'Vấn đề / khó khăn', false),
    can_ho_tro: cleanText_(data.can_ho_tro, 'Cần hỗ trợ gì', false),
    ngay_mai: cleanText_(data.ngay_mai, 'Ngày mai dự định', false),
    tam_trang: pickOne_(data.tam_trang, OPTIONS.tam_trang, 'Tâm trạng', false)
  };

  var all = readAll('Daily');

  // Sửa một bản cụ thể từ trang "Daily của tôi".
  if (data.editId) {
    var target = all.filter(function (d) { return String(d.id) === String(data.editId); })[0];
    if (!target || String(target.nhan_vien_id) !== String(user.id)) throw new Error('Không tìm thấy bản daily này.');
    if (!canEdit_(target)) throw new Error('Chỉ sửa được trong vòng ' + EDIT_HOURS + ' giờ sau khi ghi.');
    var clash = all.some(function (d) {
      return String(d.id) !== String(target.id) && String(d.nhan_vien_id) === String(user.id) &&
        String(d.ngay) === record.ngay && d.ca === record.ca;
    });
    if (clash) throw new Error('Bạn đã có bản daily khác cho ca ' + record.ca + ' ngày này.');
    updateById('Daily', target.id, record);
    return { saved: true, updated: true };
  }

  var existing = all.filter(function (d) {
    return String(d.nhan_vien_id) === String(user.id) && String(d.ngay) === record.ngay && d.ca === record.ca;
  })[0];
  if (existing && !canEdit_(existing)) {
    throw new Error('Bạn đã ghi ca ' + record.ca + ' ngày này hơn ' + EDIT_HOURS + ' giờ trước nên không sửa được nữa.');
  }

  if (existing && data.overwrite !== true) {
    return { needConfirm: true };
  }
  if (existing) {
    updateById('Daily', existing.id, record);
    return { saved: true, updated: true };
  }
  record.thoi_gian_tao = new Date().toISOString();
  record.nhan_vien_id = user.id;
  record.ten = user.ten;
  append('Daily', record);
  return { saved: true, updated: false };
}

/** Còn trong 24 giờ kể từ lúc ghi thì được sửa. */
function canEdit_(d) {
  var t = new Date(d.thoi_gian_tao).getTime();
  return !isNaN(t) && Date.now() - t < EDIT_HOURS * 3600 * 1000;
}

function daysAgo_(n) {
  var d = new Date(todayVN_() + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() - n);
  return d.toISOString().slice(0, 10);
}

/** Bỏ những cột trình duyệt không cần, thêm cờ canEdit. */
function dailyForClient_(d) {
  return {
    id: d.id, ngay: String(d.ngay), ten: d.ten, ca: d.ca, bo_phan: d.bo_phan,
    da_lam: d.da_lam, van_de: d.van_de, can_ho_tro: d.can_ho_tro, ngay_mai: d.ngay_mai,
    tam_trang: d.tam_trang, link_anh: d.link_anh, canEdit: canEdit_(d)
  };
}

function sortNewest_(a, b) {
  if (String(a.ngay) !== String(b.ngay)) return String(a.ngay) < String(b.ngay) ? 1 : -1;
  return String(a.thoi_gian_tao) < String(b.thoi_gian_tao) ? 1 : -1;
}

/**
 * Daily của người đang đăng nhập, mới nhất trước.
 * pages = 1 -> 30 ngày gần nhất; 2 -> 60 ngày; ... Trả { items, hasMore }.
 */
function listMyDaily(token, pages) {
  var user = requireUser(token);
  pages = Math.max(1, Math.min(Number(pages) || 1, 24));
  var from = daysAgo_(PAGE_DAYS * pages - 1);
  var mine = readAll('Daily').filter(function (d) { return String(d.nhan_vien_id) === String(user.id); });
  var items = mine.filter(function (d) { return String(d.ngay) >= from; }).sort(sortNewest_);
  return {
    items: items.map(dailyForClient_),
    hasMore: mine.some(function (d) { return String(d.ngay) < from; })
  };
}

var MAX_RANGE_DAYS = 92;   // Tổng hợp: lọc tối đa khoảng ~3 tháng mỗi lần

/**
 * Tổng hợp daily (CHỈ QUẢN LÝ).
 * filter: { from, to (yyyy-MM-dd), nhan_vien_id, bo_phan, ca, chiVanDe (true = chỉ bản có vấn đề / cần hỗ trợ) }
 * Trả { from, to, items, staff (cho ô lọc), missing (người đang làm chưa ghi daily ngày "to") }.
 */
function listAllDaily(token, filter) {
  requireManager(token);
  filter = filter || {};
  var today = todayVN_();
  var isDate = function (s) { return /^\d{4}-\d{2}-\d{2}$/.test(String(s || '')); };
  var to = isDate(filter.to) ? String(filter.to) : today;
  var from = isDate(filter.from) ? String(filter.from) : to;
  if (from > to) { var t = from; from = to; to = t; }
  var span = (new Date(to + 'T00:00:00Z') - new Date(from + 'T00:00:00Z')) / 86400000;
  if (span > MAX_RANGE_DAYS) throw new Error('Chỉ lọc được tối đa ' + MAX_RANGE_DAYS + ' ngày mỗi lần.');

  var staff = readAll('NhanVien').filter(function (nv) { return String(nv.ten).trim() && nv.id; });
  var all = readAll('Daily');

  var items = all.filter(function (d) {
    var ngay = String(d.ngay);
    if (ngay < from || ngay > to) return false;
    if (filter.nhan_vien_id && String(d.nhan_vien_id) !== String(filter.nhan_vien_id)) return false;
    if (filter.bo_phan && d.bo_phan !== filter.bo_phan) return false;
    if (filter.ca && d.ca !== filter.ca) return false;
    if (filter.chiVanDe && !String(d.van_de).trim() && !String(d.can_ho_tro).trim()) return false;
    return true;
  }).sort(sortNewest_).map(dailyForClient_);

  var wroteOnTo = {};
  all.forEach(function (d) { if (String(d.ngay) === to) wroteOnTo[String(d.nhan_vien_id)] = true; });
  var missing = staff.filter(function (nv) { return isActive_(nv) && !wroteOnTo[String(nv.id)]; })
    .map(function (nv) { return { id: nv.id, ten: nv.ten, bo_phan: nv.bo_phan }; })
    .sort(function (a, b) { return String(a.ten).localeCompare(String(b.ten), 'vi'); });

  return {
    from: from,
    to: to,
    items: items,
    staff: staff.map(function (nv) { return { id: nv.id, ten: nv.ten }; })
      .sort(function (a, b) { return String(a.ten).localeCompare(String(b.ten), 'vi'); }),
    missing: missing
  };
}

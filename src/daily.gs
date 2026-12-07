/**
 * Daily: ghi lại công việc mỗi ngày.
 * Máy chủ tự điền nhân viên, tên, thời gian; không tin dữ liệu đó từ trình duyệt.
 */

var MAX_TEXT = 2000;      // giới hạn độ dài mỗi ô chữ
var MAX_DAYS_BACK = 3;    // được ghi bù tối đa 3 ngày trước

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
  return { ca: OPTIONS.ca, bo_phan: OPTIONS.bo_phan, tam_trang: OPTIONS.tam_trang, today: todayVN_() };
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

  var existing = readAll('Daily').filter(function (d) {
    return String(d.nhan_vien_id) === String(user.id) && String(d.ngay) === record.ngay && d.ca === record.ca;
  })[0];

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

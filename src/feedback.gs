/**
 * Góp ý để cải thiện đội ngũ.
 * Ẩn danh: KHÔNG lưu nhan_vien_id và chỉ lưu NGÀY (không lưu giờ phút),
 * để không ai đối chiếu giờ gửi với lịch làm việc mà đoán ra người gửi.
 */

function codes_(pairs) { return pairs.map(function (p) { return p[0]; }); }

function sendFeedback(token, data) {
  var user = requireUser(token);
  data = data || {};
  var loai = String(data.loai || '');
  if (codes_(LOAI_GOP_Y).indexOf(loai) === -1) throw new Error('Vui lòng chọn loại góp ý.');
  var noiDung = String(data.noi_dung || '').trim();
  if (!noiDung) throw new Error('Vui lòng viết nội dung góp ý.');
  if (noiDung.length > 3000) throw new Error('Góp ý dài quá 3000 ký tự.');
  var anDanh = data.an_danh === true;
  append('GopY', {
    thoi_gian: anDanh ? todayVN_() : new Date().toISOString(),
    nhan_vien_id: anDanh ? '' : user.id,
    loai: loai,
    noi_dung: noiDung,
    trang_thai: 'moi',
    phan_hoi: ''
  });
  return { saved: true, an_danh: anDanh };
}

function feedbackForClient_(g, tenNguoiGui) {
  return {
    id: g.id,
    thoi_gian: String(g.thoi_gian).slice(0, 10),
    loai: g.loai,
    noi_dung: g.noi_dung,
    trang_thai: g.trang_thai || 'moi',
    phan_hoi: g.phan_hoi,
    nguoi_gui: tenNguoiGui
  };
}

function newestFirst_(a, b) { return String(a.thoi_gian) < String(b.thoi_gian) ? 1 : -1; }

/** Góp ý (không ẩn danh) của chính mình, kèm trạng thái và phản hồi của quản lý. */
function listMyFeedback(token) {
  var user = requireUser(token);
  return readAll('GopY')
    .filter(function (g) { return String(g.nhan_vien_id) === String(user.id); })
    .sort(newestFirst_)
    .map(function (g) { return feedbackForClient_(g, user.ten); });
}

/** Hộp góp ý (CHỈ QUẢN LÝ). trangThai rỗng = tất cả. */
function listFeedback(token, trangThai) {
  requireManager(token);
  var names = {};
  readAll('NhanVien').forEach(function (nv) { names[String(nv.id)] = nv.ten; });
  return readAll('GopY')
    .filter(function (g) { return String(g.noi_dung).trim(); })
    .filter(function (g) { return !trangThai || (g.trang_thai || 'moi') === trangThai; })
    .sort(newestFirst_)
    .map(function (g) {
      var id = String(g.nhan_vien_id || '');
      return feedbackForClient_(g, id ? (names[id] || '(không rõ)') : 'Ẩn danh');
    });
}

/** Đổi trạng thái và viết phản hồi (CHỈ QUẢN LÝ). */
function updateFeedback(token, id, data) {
  requireManager(token);
  data = data || {};
  var trangThai = String(data.trang_thai || '');
  if (codes_(TRANG_THAI_GOP_Y).indexOf(trangThai) === -1) throw new Error('Trạng thái không hợp lệ.');
  var phanHoi = String(data.phan_hoi || '').trim();
  if (phanHoi.length > 3000) throw new Error('Phản hồi dài quá 3000 ký tự.');
  var updated = updateById('GopY', id, { trang_thai: trangThai, phan_hoi: phanHoi });
  if (!updated) throw new Error('Không tìm thấy góp ý này.');
  return { saved: true };
}

/**
 * Câu chuyện La Cà: dòng thời gian các cột mốc.
 * Mọi người đều đọc được; chỉ quản lý thêm cột mốc (hoặc thêm/sửa thẳng trong tab CauChuyen).
 */

function cleanUrl_(v) {
  var s = String(v || '').trim();
  if (!s) return '';
  if (!/^https:\/\/\S+$/.test(s)) throw new Error('Link ảnh phải bắt đầu bằng https://');
  return s;
}

function storyForClient_(c) {
  var url = String(c.link_anh || '');
  return {
    id: c.id,
    ngay: String(c.ngay),
    tieu_de: c.tieu_de,
    noi_dung: c.noi_dung,
    link_anh: /^https:\/\//.test(url) ? url : '',
    nguoi_viet: c.nguoi_viet
  };
}

/** Các cột mốc, cũ nhất ở trên. */
function listStory(token) {
  requireUser(token);
  return readAll('CauChuyen')
    .filter(function (c) { return String(c.tieu_de).trim(); })
    .sort(function (a, b) { return String(a.ngay) < String(b.ngay) ? -1 : String(a.ngay) > String(b.ngay) ? 1 : 0; })
    .map(storyForClient_);
}

/** Thêm cột mốc (CHỈ QUẢN LÝ). */
function addStory(token, data) {
  var user = requireManager(token);
  data = data || {};
  var ngay = String(data.ngay || '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(ngay)) throw new Error('Vui lòng chọn ngày của cột mốc.');
  var tieuDe = String(data.tieu_de || '').trim();
  if (!tieuDe) throw new Error('Vui lòng điền tiêu đề.');
  if (tieuDe.length > 200) throw new Error('Tiêu đề dài quá 200 ký tự.');
  var noiDung = String(data.noi_dung || '').trim();
  if (noiDung.length > 5000) throw new Error('Nội dung dài quá 5000 ký tự.');
  var saved = append('CauChuyen', {
    ngay: ngay,
    tieu_de: tieuDe,
    noi_dung: noiDung,
    link_anh: cleanUrl_(data.link_anh),
    nguoi_viet: user.ten
  });
  return storyForClient_(saved);
}

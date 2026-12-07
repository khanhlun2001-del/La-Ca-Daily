/**
 * Cấu trúc dữ liệu: mỗi tab trong Google Sheets và các cột của nó.
 * Đây là nơi DUY NHẤT định nghĩa tên tab / tên cột (xem docs/PLAN.md mục 5).
 * Muốn thêm cột: thêm vào CUỐI danh sách rồi chạy lại setupSheets().
 */
var SCHEMA = {
  NhanVien: ['id', 'ten', 'ma_pin_hash', 'email', 'bo_phan', 'vai_tro', 'dang_lam', 'ngay_vao', 'ma_pin_moi'],
  Daily: ['id', 'thoi_gian_tao', 'ngay', 'nhan_vien_id', 'ten', 'ca', 'bo_phan', 'da_lam',
          'van_de', 'can_ho_tro', 'ngay_mai', 'tam_trang', 'link_anh'],
  CauChuyen: ['id', 'ngay', 'tieu_de', 'noi_dung', 'link_anh', 'nguoi_viet'],
  GopY: ['id', 'thoi_gian', 'nhan_vien_id', 'loai', 'noi_dung', 'trang_thai', 'phan_hoi']
};

/** Khóa trong Script Properties lưu ID của file Google Sheets. */
var PROP_SPREADSHEET_ID = 'SPREADSHEET_ID';

/** Các lựa chọn dùng chung cho form (trình duyệt lấy qua getOptions). */
var OPTIONS = {
  ca: ['Sáng', 'Chiều', 'Tối'],
  bo_phan: ['Pha chế', 'Phục vụ', 'Bếp', 'Thu ngân', 'Quản lý'],
  tam_trang: ['😀', '🙂', '😐', '🙁']
};

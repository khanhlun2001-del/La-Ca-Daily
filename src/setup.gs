/**
 * CHẠY TAY MỘT LẦN trong trình soạn Apps Script: chọn hàm setupSheets -> bấm Chạy (Run).
 * - Chưa có file dữ liệu: tạo file Google Sheets "La Cà Daily - Dữ liệu" trong Drive của bạn.
 * - Đã có: chỉ bổ sung tab / cột còn thiếu, KHÔNG xóa dữ liệu cũ.
 * Chạy lại bao nhiêu lần cũng an toàn.
 */
function setupSheets() {
  var ss = getSpreadsheet_(true);
  Object.keys(SCHEMA).forEach(function (tabName) {
    ensureTab_(ss, tabName, SCHEMA[tabName]);
  });
  removeDefaultTab_(ss);
  Logger.log('Xong! File dữ liệu: ' + ss.getUrl());
  return ss.getUrl();
}

/**
 * Mở file dữ liệu theo ID lưu trong Script Properties.
 * createIfMissing = true thì tạo file mới khi chưa có (chỉ dùng trong setupSheets).
 */
function getSpreadsheet_(createIfMissing) {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty(PROP_SPREADSHEET_ID);
  if (id) {
    try {
      return SpreadsheetApp.openById(id);
    } catch (err) {
      if (!createIfMissing) {
        throw new Error('Không mở được file dữ liệu (ID ' + id + '). File bị xóa hoặc mất quyền? Chạy lại setupSheets().');
      }
    }
  }
  if (!createIfMissing) {
    throw new Error('Chưa có file dữ liệu. Hãy chạy hàm setupSheets() một lần trong trình soạn Apps Script.');
  }
  var ss = SpreadsheetApp.create('La Cà Daily - Dữ liệu');
  props.setProperty(PROP_SPREADSHEET_ID, ss.getId());
  return ss;
}

/** Tạo tab nếu chưa có; thêm các cột còn thiếu vào cuối hàng tiêu đề. */
function ensureTab_(ss, tabName, columns) {
  var sheet = ss.getSheetByName(tabName) || ss.insertSheet(tabName);
  var lastCol = sheet.getLastColumn();
  var existing = lastCol > 0
    ? sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(String)
    : [];
  var missing = columns.filter(function (c) { return existing.indexOf(c) === -1; });
  if (missing.length) {
    sheet.getRange(1, existing.length + 1, 1, missing.length).setValues([missing]);
  }
  var header = sheet.getRange(1, 1, 1, existing.length + missing.length);
  header.setFontWeight('bold').setBackground('#f3e5d0');
  sheet.setFrozenRows(1);
  // Cột chữ (id, PIN, ngày...) để dạng văn bản thuần, tránh Sheets tự đổi "001234" thành 1234.
  sheet.getRange(2, 1, sheet.getMaxRows() - 1, existing.length + missing.length).setNumberFormat('@');
  return sheet;
}

/** Xóa tab trống mặc định ("Sheet1", "Trang tính1"...) mà Google tạo kèm file mới. */
function removeDefaultTab_(ss) {
  ss.getSheets().forEach(function (sheet) {
    var isOurs = SCHEMA.hasOwnProperty(sheet.getName());
    if (!isOurs && sheet.getLastRow() === 0 && ss.getSheets().length > 1) {
      ss.deleteSheet(sheet);
    }
  });
}

/**
 * (Không bắt buộc) Cách cũ để tạo quản lý đầu tiên. Cách dễ hơn: thêm dòng trong tab NhanVien, xem docs/SETUP.md Bước 5.
 * 1. Sửa TEN và PIN ngay bên dưới (PIN gồm 6 chữ số, đừng dùng 123456).
 * 2. Bấm Lưu, chọn hàm taoQuanLyDauTien, bấm Chạy.
 * 3. Sau khi chạy xong, xóa PIN khỏi đây (đổi lại thành '') rồi Lưu.
 * Các nhân viên khác sẽ được thêm từ trang "Quản lý nhân viên".
 */
function taoQuanLyDauTien() {
  var TEN = '';   // ví dụ: 'Khánh'
  var PIN = '';   // ví dụ: '482915'

  if (!TEN || !isValidPin_(PIN)) {
    throw new Error('Hãy điền TEN và PIN (6 chữ số) trong hàm taoQuanLyDauTien rồi chạy lại.');
  }
  var trung = readAll('NhanVien').filter(function (nv) { return nv.ten === TEN; });
  if (trung.length) throw new Error('Đã có nhân viên tên "' + TEN + '". Dùng tên khác hoặc sửa trực tiếp trong Sheets.');
  var nv = append('NhanVien', {
    ten: TEN,
    ma_pin_hash: hashPin_(PIN),
    bo_phan: 'Quản lý',
    vai_tro: 'quan_ly',
    dang_lam: 'TRUE',
    ngay_vao: Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'yyyy-MM-dd')
  });
  Logger.log('Đã tạo quản lý "' + nv.ten + '". Mở link Web App và đăng nhập bằng PIN vừa đặt.');
}

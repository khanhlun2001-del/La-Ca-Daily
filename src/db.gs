/**
 * Lớp dữ liệu: mọi việc đọc/ghi Google Sheets đều đi qua file này.
 * Mỗi dòng được trả về dạng object theo tên cột, ví dụ { id: '...', ten: 'Lan', ... }.
 */

/** Lấy tab theo tên; báo lỗi rõ ràng nếu tên không có trong SCHEMA. */
function getSheet_(tab) {
  if (!SCHEMA.hasOwnProperty(tab)) throw new Error('Tab không hợp lệ: ' + tab);
  var sheet = getSpreadsheet_(false).getSheetByName(tab);
  if (!sheet) throw new Error('Thiếu tab "' + tab + '". Hãy chạy lại setupSheets().');
  return sheet;
}

/** Đọc hàng tiêu đề thật trong Sheets (thứ tự cột có thể khác SCHEMA nếu ai đó kéo cột). */
function getHeader_(sheet) {
  return sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(String);
}

/**
 * Chặn "công thức độc": chữ bắt đầu bằng = + - @ sẽ bị Sheets hiểu là công thức.
 * Thêm dấu ' phía trước để Sheets lưu nguyên văn (dấu ' không hiện ra khi đọc lại).
 */
function safeCell_(v) {
  if (typeof v === 'string' && /^[=+\-@]/.test(v)) return "'" + v;
  return v;
}

function rowToObject_(header, row) {
  var obj = {};
  header.forEach(function (col, i) {
    var v = row[i];
    obj[col] = v instanceof Date ? v.toISOString() : v;
  });
  return obj;
}

/** Đọc tất cả dòng của một tab. */
function readAll(tab) {
  var sheet = getSheet_(tab);
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];
  var header = getHeader_(sheet);
  return sheet.getRange(2, 1, lastRow - 1, header.length).getValues()
    .map(function (row) { return rowToObject_(header, row); });
}

/** Tìm các dòng có field === value. */
function findBy(tab, field, value) {
  return readAll(tab).filter(function (r) { return String(r[field]) === String(value); });
}

/** Thêm một dòng. Tự tạo id nếu chưa có. Cột không có trong obj để trống. Trả về object đã lưu. */
function append(tab, obj) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sheet = getSheet_(tab);
    var header = getHeader_(sheet);
    var record = Object.assign({}, obj);
    if (!record.id) record.id = Utilities.getUuid();
    var row = header.map(function (col) {
      return record[col] === undefined || record[col] === null ? '' : safeCell_(record[col]);
    });
    sheet.appendRow(row);
    return rowToObject_(header, row);
  } finally {
    lock.releaseLock();
  }
}

/** Sửa một dòng theo id; chỉ đổi các cột có trong patch (không cho đổi id). Trả về object sau khi sửa, hoặc null nếu không tìm thấy. */
function updateById(tab, id, patch) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sheet = getSheet_(tab);
    var header = getHeader_(sheet);
    var idCol = header.indexOf('id');
    var lastRow = sheet.getLastRow();
    if (idCol === -1 || lastRow < 2) return null;
    var ids = sheet.getRange(2, idCol + 1, lastRow - 1, 1).getValues();
    for (var i = 0; i < ids.length; i++) {
      if (String(ids[i][0]) !== String(id)) continue;
      var range = sheet.getRange(i + 2, 1, 1, header.length);
      var row = range.getValues()[0];
      header.forEach(function (col, c) {
        if (col !== 'id' && patch.hasOwnProperty(col)) row[c] = patch[col];
      });
      // Ghi lại cả dòng: chặn công thức cho mọi ô, kể cả ô cũ đọc ra đã mất dấu '.
      range.setValues([row.map(safeCell_)]);
      return rowToObject_(header, row);
    }
    return null;
  } finally {
    lock.releaseLock();
  }
}

/**
 * CHẠY TAY để kiểm tra: thêm một góp ý thử, đọc lại, sửa, rồi xóa nó.
 * Xem kết quả trong Nhật ký thực thi.
 */
function testDb() {
  var saved = append('GopY', { thoi_gian: new Date().toISOString(), loai: 'khac', noi_dung: 'Dòng thử testDb', trang_thai: 'moi' });
  var found = findBy('GopY', 'id', saved.id);
  if (found.length !== 1 || found[0].noi_dung !== 'Dòng thử testDb') throw new Error('Đọc lại không khớp');
  var updated = updateById('GopY', saved.id, { trang_thai: 'xong' });
  if (!updated || updated.trang_thai !== 'xong') throw new Error('Sửa không thành công');
  deleteById_('GopY', saved.id);
  if (findBy('GopY', 'id', saved.id).length !== 0) throw new Error('Xóa dòng thử không thành công');
  Logger.log('testDb: OK, thêm / đọc / sửa / xóa đều chạy đúng.');
  return true;
}

/** Xóa một dòng theo id (chỉ dùng nội bộ, ví dụ dọn dòng thử). */
function deleteById_(tab, id) {
  var sheet = getSheet_(tab);
  var header = getHeader_(sheet);
  var idCol = header.indexOf('id');
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return false;
  var ids = sheet.getRange(2, idCol + 1, lastRow - 1, 1).getValues();
  for (var i = 0; i < ids.length; i++) {
    if (String(ids[i][0]) === String(id)) { sheet.deleteRow(i + 2); return true; }
  }
  return false;
}

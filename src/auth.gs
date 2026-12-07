/**
 * Đăng nhập bằng mã PIN và phân quyền.
 * - Mã PIN không lưu thẳng: chỉ lưu SHA-256(muối + PIN) trong cột ma_pin_hash.
 * - Đăng nhập đúng -> tạo "phiên" (token ngẫu nhiên) lưu trong CacheService 6 giờ.
 * - Mọi hàm phía máy chủ gọi requireUser(token) / requireManager(token) trước khi làm việc.
 */

var SESSION_SECONDS = 6 * 60 * 60;   // CacheService giữ tối đa 6 giờ
var MAX_FAILS = 5;                   // sai 5 lần liên tiếp...
var LOCK_SECONDS = 15 * 60;          // ...thì khóa 15 phút
var ERR_SESSION = 'HET_PHIEN';       // trình duyệt thấy lỗi này -> quay về trang đăng nhập

function getSalt_() {
  var props = PropertiesService.getScriptProperties();
  var salt = props.getProperty('PIN_SALT');
  if (!salt) {
    salt = Utilities.getUuid() + Utilities.getUuid();
    props.setProperty('PIN_SALT', salt);
  }
  return salt;
}

function hashPin_(pin) {
  var bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, getSalt_() + String(pin), Utilities.Charset.UTF_8);
  return bytes.map(function (b) { return ('0' + (b & 0xff).toString(16)).slice(-2); }).join('');
}

function isValidPin_(pin) {
  return /^\d{6}$/.test(String(pin));
}

function isActive_(nv) {
  return String(nv.dang_lam).toUpperCase() === 'TRUE';
}

/** Chỉ trả những gì trình duyệt cần biết về một nhân viên (không bao giờ trả ma_pin_hash). */
function publicUser_(nv) {
  return { id: nv.id, ten: nv.ten, bo_phan: nv.bo_phan, vai_tro: nv.vai_tro };
}

/** Danh sách tên để chọn ở trang đăng nhập (chỉ người đang làm). */
function listStaffForLogin() {
  syncStaffSheet();
  return readAll('NhanVien')
    .filter(isActive_)
    .map(function (nv) { return { id: nv.id, ten: nv.ten }; })
    .sort(function (a, b) { return String(a.ten).localeCompare(String(b.ten), 'vi'); });
}

/** Đăng nhập. Trả { token, user } hoặc ném lỗi tiếng Việt. */
function login(nhanVienId, pin) {
  var cache = CacheService.getScriptCache();
  var failKey = 'fail_' + nhanVienId;
  var fails = Number(cache.get(failKey) || 0);
  if (fails >= MAX_FAILS) {
    throw new Error('Nhập sai quá nhiều lần. Vui lòng thử lại sau 15 phút.');
  }
  var nv = findBy('NhanVien', 'id', nhanVienId)[0];
  if (!nv || !isActive_(nv) || !nv.ma_pin_hash || hashPin_(pin) !== String(nv.ma_pin_hash)) {
    cache.put(failKey, String(fails + 1), LOCK_SECONDS);
    throw new Error('Tên hoặc mã PIN không đúng.');
  }
  cache.remove(failKey);
  var token = Utilities.getUuid() + Utilities.getUuid();
  cache.put('tok_' + token, nv.id, SESSION_SECONDS);
  return { token: token, user: publicUser_(nv) };
}

function logout(token) {
  if (token) CacheService.getScriptCache().remove('tok_' + token);
  return true;
}

/** Trả nhân viên đang đăng nhập; ném lỗi HET_PHIEN nếu token sai, hết hạn hoặc người đó đã nghỉ. */
function requireUser(token) {
  var id = token ? CacheService.getScriptCache().get('tok_' + token) : null;
  if (!id) throw new Error(ERR_SESSION);
  var nv = findBy('NhanVien', 'id', id)[0];
  if (!nv || !isActive_(nv)) {
    logout(token);
    throw new Error(ERR_SESSION);
  }
  return publicUser_(nv);
}

function requireManager(token) {
  var user = requireUser(token);
  if (user.vai_tro !== 'quan_ly') throw new Error('Chức năng này chỉ dành cho quản lý.');
  return user;
}

/** Trình duyệt gọi khi mở trang để biết còn đăng nhập không. */
function getMe(token) {
  return requireUser(token);
}

/** Đặt / đổi mã PIN cho một nhân viên (dùng nội bộ; trang Quản lý nhân viên sẽ gọi sau). */
function setPin_(nhanVienId, pin) {
  if (!isValidPin_(pin)) throw new Error('Mã PIN phải gồm đúng 6 chữ số.');
  var updated = updateById('NhanVien', nhanVienId, { ma_pin_hash: hashPin_(pin) });
  if (!updated) throw new Error('Không tìm thấy nhân viên ' + nhanVienId);
  return true;
}

/**
 * Quản lý nhân viên ngay trong Google Sheets (tab NhanVien):
 * - Thêm người: điền một dòng mới, chỉ cần cột ten và ma_pin_moi (6 số). Có thể điền bo_phan, vai_tro, email.
 * - Đổi / cấp lại PIN: gõ PIN mới vào cột ma_pin_moi.
 * - Cho nghỉ: đổi dang_lam thành FALSE.
 * Mỗi khi ai đó mở trang đăng nhập, hàm này tự: tạo id cho dòng mới, điền mặc định
 * (vai_tro = nhan_vien, dang_lam = TRUE, ngay_vao = hôm nay), chuyển ma_pin_moi thành
 * ma_pin_hash rồi XÓA PIN gốc khỏi Sheets. Cũng có thể chạy tay trong trình soạn Apps Script.
 */
function syncStaffSheet() {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sheet = getSheet_('NhanVien');
    var lastRow = sheet.getLastRow();
    if (lastRow < 2) return 0;
    var header = getHeader_(sheet);
    var col = function (name) { return header.indexOf(name); };
    if (col('ma_pin_moi') === -1) return 0;   // file cũ chưa có cột: chạy lại setupSheets()
    var range = sheet.getRange(2, 1, lastRow - 1, header.length);
    var rows = range.getValues();
    var today = Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'yyyy-MM-dd');
    var changed = 0;
    rows.forEach(function (r) {
      if (!String(r[col('ten')]).trim()) return;   // dòng trống
      var before = r.join('\u0001');
      if (!String(r[col('id')]).trim()) r[col('id')] = Utilities.getUuid();
      if (!String(r[col('vai_tro')]).trim()) r[col('vai_tro')] = 'nhan_vien';
      if (!String(r[col('dang_lam')]).trim()) r[col('dang_lam')] = 'TRUE';
      if (!String(r[col('ngay_vao')]).trim()) r[col('ngay_vao')] = today;
      var pin = String(r[col('ma_pin_moi')]).trim();
      if (pin && pin.indexOf('LỖI') !== 0) {
        if (/^\d{5}$/.test(pin)) pin = '0' + pin;   // Sheets có thể nuốt số 0 đầu
        if (isValidPin_(pin)) {
          r[col('ma_pin_hash')] = hashPin_(pin);
          r[col('ma_pin_moi')] = '';
        } else {
          r[col('ma_pin_moi')] = 'LỖI: PIN phải gồm đúng 6 chữ số';
        }
      }
      if (r.join('\u0001') !== before) changed++;
    });
    if (changed) range.setValues(rows.map(function (r) { return r.map(safeCell_); }));
    return changed;
  } finally {
    lock.releaseLock();
  }
}

# Danh sách task cho Codex

Mỗi task nhỏ, làm xong là kiểm tra được. **Làm lần lượt, mỗi task một Pull Request.** Đọc [PLAN.md](PLAN.md) trước khi bắt đầu. Người viết code: Claude (có thể giao một số task cho Codex).

## Quy ước chung (áp dụng cho mọi task)

- Mã nguồn Apps Script nằm trong thư mục `src/` (file `.gs` cho phía máy chủ, `.html` cho giao diện). Cấu hình `clasp` ở `.clasp.json` (không commit `scriptId` thật nếu repo công khai; dùng `.clasp.json.example`).
- Toàn bộ chữ hiển thị bằng **tiếng Việt**, giao diện ưu tiên điện thoại.
- Không dùng thư viện cần build (không React/Vite). Chỉ HTML, CSS, JavaScript thuần; được dùng CSS nhẹ qua CDN nếu cần.
- Mọi hàm đọc/ghi Sheets nằm trong `src/db.gs`. Mọi kiểm tra quyền nằm trong `src/auth.gs`.
- Mỗi PR: mô tả đã làm gì, cách kiểm tra, ảnh chụp màn hình nếu có giao diện.

---

## Giai đoạn 1: Nền móng

### Task 1: Khung dự án Apps Script
- Tạo `src/appsscript.json` (timezone `Asia/Ho_Chi_Minh`, webapp `executeAs: USER_DEPLOYING`, `access: ANYONE_ANONYMOUS`; đăng nhập do trang tự làm bằng mã PIN, xem Task 4), `src/Code.gs` có `doGet()` trả về `index.html`.
- Tạo `.clasp.json.example`, `package.json` có script `push` / `deploy` dùng `@google/clasp`.
- Viết `docs/SETUP.md`: từng bước cho người không chuyên (cài Node, `npx clasp login`, `clasp create`, `clasp push`, triển khai Web App).
- **Xong khi:** mở link Web App thấy dòng "Xin chào La Cà". ✅ Đã làm.

### Task 2: Tạo file Google Sheets tự động
- Hàm `setupSheets()` trong `src/setup.gs`: tạo (nếu chưa có) 4 tab `NhanVien`, `Daily`, `CauChuyen`, `GopY` với đúng tên cột trong PLAN.md mục 5; lưu ID file vào Script Properties.
- **Xong khi:** chạy `setupSheets()` một lần trong trình soạn Apps Script thì file Sheets có đủ 4 tab và hàng tiêu đề. ✅ Đã làm.

### Task 3: Lớp dữ liệu `db.gs`
- Hàm chung: `readAll(tab)`, `append(tab, obj)`, `updateById(tab, id, patch)`, `findBy(tab, field, value)`. Dòng trả về dạng object theo tên cột. `id` tạo bằng `Utilities.getUuid()`.
- **Xong khi:** có hàm `testDb()` thêm rồi đọc lại một dòng thử thành công. ✅ Đã làm.

### Task 4: Đăng nhập bằng mã PIN và phân quyền
- Trang đăng nhập: chọn tên trong danh sách nhân viên `dang_lam` = TRUE, nhập mã PIN 6 số.
- `auth.gs`: `login(nhanVienId, pin)` so sánh SHA-256 của (pin + muối lưu trong Script Properties) với `ma_pin_hash`; đúng thì tạo token ngẫu nhiên, lưu vào `CacheService` 6 giờ (giới hạn tối đa của CacheService), trả token cho trình duyệt (lưu `localStorage`). Sai 5 lần liên tiếp thì khóa 15 phút.
- Mọi hàm phía máy chủ nhận token và gọi `requireUser(token)` / `requireManager(token)`; không bao giờ tin tên hay vai trò gửi từ trình duyệt.
- Hàm `taoQuanLyDauTien()` (chạy tay trong trình soạn Apps Script) tạo tài khoản quản lý đầu tiên.
- Trang chủ hiện tên người dùng, nút Đăng xuất, và menu theo vai trò (PLAN.md mục 4).
- **Xong khi:** đúng PIN vào được, sai PIN bị từ chối, nhân viên nghỉ việc không đăng nhập được; nhân viên không thấy menu quản lý và gọi hàm quản lý bị từ chối. ✅ Đã làm.

### Task 4b: Quản lý nhân viên trong Google Sheets (Khánh chọn, thay cho trang Quản lý nhân viên)
- Thêm cột `ma_pin_moi` vào tab NhanVien. Quản lý thêm dòng (tên + PIN) hoặc gõ PIN mới thẳng trong Sheets; `syncStaffSheet()` tự tạo id, điền mặc định, mã hóa PIN rồi xóa PIN gốc, báo lỗi ngay trong ô nếu PIN sai định dạng.
- **Xong khi:** thêm một dòng trong Sheets là đăng nhập được. ✅ Đã làm.

## Giai đoạn 2: Daily

### Task 5: Form ghi daily
- Trang `daily-form.html` với các trường ở PLAN.md mục 3. Ngày mặc định hôm nay, ca và bộ phận nhớ lựa chọn lần trước.
- Gửi qua `google.script.run.saveDaily(data)`; máy chủ tự điền nhân viên (từ token), tên, thời gian (không tin dữ liệu từ trình duyệt).
- Nếu hôm nay người đó đã ghi cùng ca thì hỏi "Sửa bản đã ghi?" thay vì tạo trùng.
- **Xong khi:** gửi form tạo một dòng đúng trong tab `Daily`, hiện thông báo "Đã lưu, cảm ơn bạn!". ✅ Đã làm.

### Task 6: Daily của tôi
- Danh sách daily của người đang đăng nhập, mới nhất trước, 30 ngày gần nhất, có nút xem thêm. Được sửa bản của chính mình trong vòng 24 giờ.
- **Xong khi:** chỉ thấy daily của mình; sửa được bản hôm nay, không sửa được bản cũ hơn 24 giờ. ✅ Đã làm.

### Task 7: Tổng hợp daily (quản lý)
- Bộ lọc: khoảng ngày, người, bộ phận, ca. Hiện dạng thẻ, nổi bật các bản có "Vấn đề" hoặc "Cần hỗ trợ".
- Kiểm tra quyền ở **máy chủ**: hàm trả lỗi nếu người gọi không phải `quan_ly`.
- **Xong khi:** quản lý lọc được; nhân viên gọi hàm trực tiếp bị từ chối. ✅ Đã làm.

### Task 8: Ai chưa ghi hôm nay
- Trên trang Tổng hợp: danh sách nhân viên `dang_lam` chưa có daily hôm nay.
- **Xong khi:** danh sách đúng sau khi một người ghi xong thì biến mất khỏi danh sách. ✅ Đã làm.

## Giai đoạn 3: Câu chuyện & Góp ý

### Task 9: Trang Câu chuyện La Cà
- Hiện tab `CauChuyen` dạng dòng thời gian dọc (cũ nhất ở trên), mỗi cột mốc có ngày, tiêu đề, nội dung, ảnh.
- Quản lý có nút "Thêm cột mốc" (form đơn giản).
- **Xong khi:** thêm cột mốc thì hiện đúng thứ tự thời gian. ✅ Đã làm. (Quản lý cũng có thể thêm/sửa thẳng trong tab CauChuyen.)

### Task 10: Gửi góp ý
- Form: loại góp ý, nội dung, ô tick "Gửi ẩn danh". Nếu ẩn danh thì **không lưu nhan_vien_id** (để trống cột).
- **Xong khi:** góp ý ẩn danh không có nhan_vien_id trong Sheets. ✅ Đã làm (ẩn danh chỉ lưu ngày, không lưu giờ).

### Task 11: Hộp góp ý (quản lý)
- Danh sách góp ý, lọc theo trạng thái; quản lý đổi trạng thái và viết phản hồi. Người gửi (không ẩn danh) thấy phản hồi ở trang Góp ý của mình.
- **Xong khi:** đổi trạng thái lưu vào Sheets và hiện lại đúng. ✅ Đã làm.

## Giai đoạn 4: Giao diện & ảnh

### Task 12: Áp dụng nhận diện La Cà
- Đầu vào: logo, bảng màu, ảnh minh họa do ChatGPT làm (đặt trong `assets/`). Tạo `src/styles.html` dùng chung: màu, font, nút to, thân thiện điện thoại.
- **Xong khi:** mọi trang dùng cùng một style; kiểm tra trên màn hình 375px không bị tràn.

### Task 13: Tải ảnh lên
- Ô chọn ảnh ở form daily và Câu chuyện; ảnh nén phía trình duyệt (tối đa ~1MB), lưu vào thư mục Drive `LaCaDaily/anh/`, lưu link vào Sheets.
- **Xong khi:** ảnh hiện lại được trong Daily của tôi và Câu chuyện.

## Giai đoạn 5: Báo cáo tự động

### Task 14: Tóm tắt tuần qua email
- Trigger theo thời gian, sáng thứ Hai 8h: gửi email cho các `quan_ly`: số daily theo người, tỉ lệ ghi đủ, danh sách "Vấn đề" và "Cần hỗ trợ" trong tuần, số góp ý mới.
- **Xong khi:** chạy tay hàm `sendWeeklySummary()` nhận được email đúng số liệu.

### Task 15: Nhắc ghi daily (nếu Khánh đồng ý)
- Trigger 21h hằng ngày gửi email nhắc người chưa ghi (chỉ người có email trong `NhanVien`).
- **Xong khi:** chỉ người chưa ghi nhận email.

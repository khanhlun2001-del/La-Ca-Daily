# Kế hoạch: Trang Daily La Cà

> Phiên bản 1 · 07/12/2026 · Người lập: Claude · Người duyệt: Khánh

## 1. Mục tiêu

1. **Daily mỗi ngày:** mọi nhân viên La Cà ghi lại công việc đã làm trong ngày, chỉ mất 2–3 phút.
2. **Lưu toàn bộ công việc:** chủ quán xem lại được ai làm gì, ngày nào, có vấn đề gì.
3. **Câu chuyện La Cà:** một trang kể lại quá trình hình thành La Cà theo dòng thời gian (cột mốc, ảnh, kỷ niệm).
4. **Góp ý:** chỗ để nhân viên (và khách, nếu muốn) góp ý, có thể gửi ẩn danh, để đội ngũ cải thiện.

**Thước đo thành công sau 1 tháng:** ít nhất 80% nhân viên ghi daily mỗi ngày làm việc; mỗi tuần có một bản tóm tắt tự động; mỗi tháng có ít nhất vài góp ý được xử lý.

## 2. Ai dùng, làm gì

| Vai trò | Làm được gì |
|---|---|
| **Nhân viên** | Ghi daily của mình, xem lại daily cũ của mình, đọc trang Câu chuyện, gửi góp ý |
| **Quản lý / Chủ quán** (Khánh) | Xem daily của tất cả mọi người, lọc theo ngày/người/bộ phận, xem góp ý, đổi trạng thái góp ý, thêm cột mốc vào Câu chuyện, quản lý danh sách nhân viên (trong Google Sheets) |

## 3. Nội dung một bản daily

Giữ ngắn để mọi người chịu ghi đều đặn:

| Trường | Bắt buộc | Ví dụ |
|---|---|---|
| Ngày | Có (tự điền hôm nay) | 07/12/2026 |
| Người ghi | Có (tự lấy từ người đang đăng nhập) | Lan |
| Ca làm | Có | Sáng / Chiều / Tối |
| Bộ phận | Có | Pha chế / Phục vụ / Bếp / Thu ngân / Quản lý |
| **Hôm nay đã làm gì** | Có | Mở quán, nhập 20kg cà phê, dọn kho |
| Vấn đề / khó khăn | Không | Máy xay kêu to |
| Cần hỗ trợ gì | Không | Cần gọi thợ sửa máy |
| Ngày mai dự định | Không | Kiểm kê ly |
| Tâm trạng hôm nay | Không | 😀 🙂 😐 🙁 |
| Ảnh đính kèm | Không | Ảnh kho sau khi dọn |

## 4. Cấu trúc trang

```
Trang chủ
├── Ghi daily hôm nay        (nút to nhất, vào là ghi được ngay)
├── Daily của tôi            (lịch sử của mình)
├── Tổng hợp daily           (chỉ quản lý: lọc theo ngày / người / bộ phận, ai chưa ghi hôm nay)
├── Câu chuyện La Cà         (dòng thời gian các cột mốc, có ảnh)
├── Góp ý                    (form gửi góp ý, tick "ẩn danh")
│   └── Hộp góp ý            (chỉ quản lý: danh sách + trạng thái Mới / Đang xử lý / Đã xong)

Quản lý nhân viên: làm thẳng trong Google Sheets, tab NhanVien (thêm dòng, gõ PIN vào cột ma_pin_moi, đổi dang_lam = FALSE khi nghỉ).
```

Giao diện ưu tiên **điện thoại** (nhân viên ghi bằng điện thoại cuối ca), chữ to, ít bước bấm.

## 5. Công nghệ và nơi lưu dữ liệu (đề xuất)

### Đề xuất chính: Google Sheets + Google Apps Script

| Phần | Dùng gì | Vì sao |
|---|---|---|
| **Lưu dữ liệu** | Một file **Google Sheets** trên Google Drive của La Cà, mỗi loại dữ liệu một tab | Miễn phí, mở ra xem/sửa như Excel, tự sao lưu, quen thuộc với người không chuyên |
| **Ảnh** | Một thư mục **Google Drive** | Miễn phí 15GB, chia sẻ dễ |
| **Trang web** | **Google Apps Script Web App** (HTML + JavaScript) | Không cần thuê máy chủ, không cần tên miền, chạy trên hạ tầng Google |
| **Đăng nhập** | **Tên + mã PIN 6 số** do quản lý cấp cho từng nhân viên | Nhân viên không cần tài khoản Google; quản lý thêm người, đổi/khóa mã ngay trong Google Sheets |
| **Mã nguồn** | Repo GitHub này, đẩy lên Apps Script bằng công cụ `clasp` | Codex/Claude sửa code trong repo, có lịch sử thay đổi |
| **AI tóm tắt** | **Gemini** đọc file Google Sheets | Hỏi Gemini kiểu "tóm tắt daily tuần này", "ai hay gặp vấn đề gì" |

**Về Gemini:** Gemini là trợ lý AI, không phải nơi lưu trữ. Nơi lưu thật là Google Sheets/Drive, và Gemini (trong Google Workspace hoặc gemini.google.com với tiện ích Google Drive) đọc được dữ liệu đó. Vì vậy chọn Google Sheets là đúng ý "Gemini làm nơi lưu trữ": dữ liệu nằm trong hệ sinh thái Google, Gemini dùng được ngay.

**Vì sao không đăng nhập bằng Gmail:** Apps Script chỉ biết email người dùng Gmail thường khi trang chạy bằng quyền của chính người đó, nghĩa là phải chia sẻ file Sheets cho mọi nhân viên (ai cũng mở xem được toàn bộ daily). Đăng nhập bằng mã PIN giữ file Sheets kín, chỉ trang web đọc/ghi.

**Giới hạn cần biết:** Google Sheets ổn cho vài chục nhân viên và vài chục nghìn dòng daily (nhiều năm dữ liệu với một quán). Nếu La Cà mở rộng thành nhiều chi nhánh, lớn hơn nhiều, lúc đó mới chuyển sang cơ sở dữ liệu thật (ví dụ Firebase hoặc Supabase).

### Các phương án khác đã cân nhắc

| Phương án | Ưu | Nhược | Kết luận |
|---|---|---|---|
| Chỉ dùng Google Form + Sheet | Làm xong trong 30 phút, không code | Không có trang Câu chuyện, khó lọc, không đẹp | **Dùng tạm ở Giai đoạn 0** trong lúc chờ web |
| Web tĩnh (GitHub Pages) + Firebase | Đẹp, nhanh, mở rộng tốt | Phải cấu hình Firebase, phức tạp hơn với người mới | Để dành khi cần mở rộng |
| Notion / app có sẵn | Không cần code | Tốn phí theo người, khó tùy biến | Không chọn |

### Cấu trúc file Google Sheets

| Tab | Cột |
|---|---|
| `NhanVien` | id, ten, ma_pin_hash, email, bo_phan, vai_tro (nhan_vien / quan_ly), dang_lam (TRUE/FALSE), ngay_vao, ma_pin_moi (quản lý gõ PIN vào đây, hệ thống tự mã hóa rồi xóa) |
| `Daily` | id, thoi_gian_tao, ngay, nhan_vien_id, ten, ca, bo_phan, da_lam, van_de, can_ho_tro, ngay_mai, tam_trang, link_anh |
| `CauChuyen` | id, ngay, tieu_de, noi_dung, link_anh, nguoi_viet |
| `GopY` | id, thoi_gian, nhan_vien_id (trống nếu ẩn danh), loai (quy_trinh / con_nguoi / khach_hang / khac), noi_dung, trang_thai (moi / dang_xu_ly / xong), phan_hoi |

## 6. Lộ trình

| Giai đoạn | Nội dung | Ai làm | Thời gian ước tính |
|---|---|---|---|
| **0. Chạy ngay** | Tạo Google Form "Daily La Cà" nối vào Google Sheet; gửi link cho nhân viên ghi từ ngày mai | Khánh (Claude hướng dẫn) | 1 buổi |
| **1. Nền móng** | Tạo file Sheets theo cấu trúc trên, dựng Apps Script, đăng nhập bằng mã PIN, trang chủ | Codex / Claude | Task 1–4 |
| **2. Daily** | Form ghi daily, Daily của tôi, Tổng hợp cho quản lý, danh sách ai chưa ghi | Codex / Claude | Task 5–8 |
| **3. Câu chuyện & Góp ý** | Trang dòng thời gian, form góp ý ẩn danh, hộp góp ý | Codex / Claude | Task 9–11 |
| **4. Giao diện & ảnh** | Logo, màu sắc La Cà, ảnh minh họa, tải ảnh lên Drive | ChatGPT (hình) + Codex | Task 12–13 |
| **5. Báo cáo tự động** | Tóm tắt tuần gửi email cho quản lý; hướng dẫn hỏi Gemini | Codex + Gemini | Task 14–15 |

Chi tiết từng task: xem [TASKS.md](TASKS.md). Cách phối hợp các AI: xem [AI-WORKFLOW.md](AI-WORKFLOW.md).

## 7. Việc Khánh cần chuẩn bị

1. Một tài khoản Google dành riêng cho La Cà (ví dụ `lacadaily@gmail.com`) để sở hữu file Sheets, Drive và Apps Script. Không dùng tài khoản cá nhân để khỏi lẫn dữ liệu.
2. Danh sách nhân viên: tên, bộ phận (email không bắt buộc, dùng để gửi nhắc nhở nếu có).
3. Tư liệu cho trang Câu chuyện: ngày thành lập, các cột mốc, ảnh cũ.
4. Logo / màu sắc La Cà (nếu có).

## 8. Câu hỏi còn mở

- Khách hàng có được gửi góp ý không, hay chỉ nhân viên?
- Nhân viên có được xem daily của người khác không (minh bạch) hay chỉ quản lý xem?
- Có cần nhắc nhở tự động (email lúc 21h) cho người chưa ghi daily không?

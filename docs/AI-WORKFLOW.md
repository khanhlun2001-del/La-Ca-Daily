# Quy trình làm việc với nhiều AI

Mỗi AI một việc, Khánh là người chuyển việc và quyết định cuối cùng.

| AI | Vai trò | Đầu vào | Đầu ra |
|---|---|---|---|
| **Claude** | Lên kế hoạch, chia task, **phản biện** (review) kết quả | Ý tưởng của Khánh, báo cáo từ các AI khác | `docs/PLAN.md`, `docs/TASKS.md`, nhận xét trên Pull Request |
| **Codex** | Viết code theo từng task | Một task trong `TASKS.md` | Một Pull Request trên GitHub |
| **Google Sheets / Drive** (Gemini đọc) | **Nơi lưu dữ liệu** thật | Dữ liệu từ trang web | File Sheets, ảnh trên Drive |
| **Gemini** | Đọc dữ liệu, tóm tắt, phân tích | File Sheets | Bản tóm tắt tuần/tháng, xu hướng |
| **ChatGPT** | Làm hình ảnh (logo, ảnh minh họa, banner), xem ảnh chụp giao diện và báo cáo | Ảnh chụp màn hình trang web, yêu cầu thiết kế | Ảnh trong `assets/`, báo cáo giao diện |

## Vòng lặp cho mỗi task

1. **Khánh** mở `docs/TASKS.md`, chọn task tiếp theo.
2. **Khánh** dán cho **Codex** đoạn sau (thay số task):
   > Đọc docs/PLAN.md và docs/TASKS.md trong repo khanhlun2001-del/la-ca-daily. Làm **Task N** đúng phần "Xong khi". Chỉ làm task này, mở một Pull Request, mô tả cách kiểm tra.
3. **Codex** mở Pull Request.
4. **Khánh** gửi link PR cho **Claude**: "Review PR này". Claude kiểm tra code có đúng kế hoạch, có lỗi, có lộ dữ liệu không, rồi ghi nhận xét.
5. Nếu có giao diện: **Khánh** chụp màn hình gửi **ChatGPT**:
   > Đây là trang [tên trang] của web nội bộ quán La Cà, nhân viên dùng trên điện thoại. Nhận xét: dễ dùng không, chữ có dễ đọc không, màu có hợp không. Liệt kê tối đa 5 điểm cần sửa.
   Rồi dán báo cáo của ChatGPT cho **Claude** để phản biện và chuyển thành việc cụ thể cho Codex.
6. Sửa xong, **Khánh** bấm Merge trên GitHub. Sang task tiếp theo.

## Mỗi tuần

- Hỏi **Gemini** (đã mở file Sheets): "Tóm tắt daily tuần này của La Cà: ai làm gì nhiều, vấn đề lặp lại, góp ý nổi bật."
- Dán kết quả cho **Claude** để đề xuất cải thiện quy trình/đội ngũ và cập nhật `PLAN.md` nếu cần.

## Lưu ý

- Các AI không tự nói chuyện với nhau; Khánh là người chuyển. Muốn nhanh hơn, có thể để **Claude tự code luôn** các task thay cho Codex.
- Không dán mật khẩu, mã bí mật vào bất kỳ AI nào. Repo này đang **công khai**: không đưa email nhân viên hay dữ liệu thật vào repo.

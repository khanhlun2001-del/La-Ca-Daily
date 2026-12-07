# Hướng dẫn cài đặt (cho người không chuyên)

Làm **một lần** để đưa trang La Cà Daily lên mạng. Mất khoảng 20 phút.

## Bước 0: Chuẩn bị

1. Một tài khoản Google riêng cho La Cà (ví dụ `lacadaily@gmail.com`). Đăng nhập tài khoản này trên trình duyệt.
2. Bật Apps Script API: vào https://script.google.com/home/usersettings , bật **Google Apps Script API** (On).
3. Cài **Node.js** (bản LTS) từ https://nodejs.org . Cài xong, mở **Terminal** (Mac) hoặc **Command Prompt** (Windows), gõ `node -v` thấy hiện số phiên bản là được.
4. Tải mã nguồn về máy: trên trang GitHub của repo, bấm nút xanh **Code → Download ZIP**, giải nén. (Hoặc `git clone` nếu đã quen.)

## Bước 1: Cài công cụ

Trong Terminal, đi vào thư mục vừa giải nén (gõ `cd ` rồi kéo thả thư mục vào cửa sổ, Enter), rồi gõ:

```
npm install
npm run login
```

Trình duyệt mở ra, chọn tài khoản Google của La Cà, bấm **Cho phép**.

## Bước 2: Tạo dự án Apps Script

```
npm run create
```

Lệnh này tạo dự án "La Ca Daily" trên Google và file `.clasp.json` trong máy (file này không đưa lên GitHub).

Nếu lệnh báo đã ghi đè `src/appsscript.json`, khôi phục lại bản trong repo: tải lại file đó từ GitHub, hoặc gõ `git checkout src/appsscript.json` nếu dùng git.

## Bước 3: Đưa mã lên và triển khai

```
npm run deploy
```

Lần đầu, Google có thể hỏi quyền: gõ `npm run open` để mở trình soạn Apps Script, bấm **Triển khai (Deploy) → Quản lý triển khai** để xem.

Lấy link trang web: trong trình soạn Apps Script, **Triển khai → Quản lý triển khai**, sao chép **URL ứng dụng web** (kết thúc bằng `/exec`). Mở link đó thấy dòng **"Xin chào La Cà"** là thành công.

## Bước 4: Tạo file dữ liệu Google Sheets

1. Gõ `npm run open` để mở trình soạn Apps Script.
2. Mở file **setup.gs**, ở thanh trên chọn hàm **setupSheets**, bấm **Chạy** (Run).
3. Lần đầu Google hỏi quyền: bấm **Xem lại quyền → chọn tài khoản La Cà → Nâng cao → Đi tới La Ca Daily (không an toàn) → Cho phép**. (Cảnh báo "không an toàn" là bình thường vì đây là ứng dụng bạn tự tạo.)
4. Xem **Nhật ký thực thi** bên dưới: có dòng "Xong! File dữ liệu: https://docs.google.com/..." Mở link đó thấy 4 tab **NhanVien, Daily, CauChuyen, GopY** là thành công. File nằm trong Google Drive của tài khoản La Cà.

Chạy lại `setupSheets` bao nhiêu lần cũng được, dữ liệu cũ không bị xóa.

## Bước 5: Tạo tài khoản quản lý đầu tiên

1. Trong trình soạn Apps Script, mở file **setup.gs**, tìm hàm **taoQuanLyDauTien**.
2. Điền tên và mã PIN 6 số của bạn vào hai dòng `var TEN = '';` và `var PIN = '';` (ví dụ `var TEN = 'Khánh';`). Bấm **Lưu**.
3. Chọn hàm **taoQuanLyDauTien**, bấm **Chạy**.
4. Xóa PIN vừa điền (đổi lại thành `''`), bấm **Lưu**.
5. Mở link Web App, chọn tên bạn, nhập PIN: thấy "Xin chào ..." và các nút quản lý là thành công.

Nếu quên PIN: mở file Sheets, tab NhanVien, xóa dòng của bạn rồi làm lại bước này.

## Cập nhật sau này (giữ nguyên link)

Mỗi lần `npm run deploy` sẽ tạo **link mới**. Để giữ nguyên link cũ cho nhân viên:

1. Mở **Triển khai → Quản lý triển khai**, sao chép **Mã triển khai** (Deployment ID).
2. Gõ: `npx clasp push --force` rồi `npx clasp create-deployment --deploymentId <mã-triển-khai>`

Hoặc trong trình soạn Apps Script: **Triển khai → Quản lý triển khai → biểu tượng bút chì → Phiên bản: Phiên bản mới → Triển khai**.

## Gặp lỗi?

- `User has not enabled the Apps Script API`: làm lại Bước 0, mục 2, đợi vài phút rồi thử lại.
- `Could not read API credentials`: chạy lại `npm run login`.
- Vẫn lỗi: chụp màn hình gửi Claude.

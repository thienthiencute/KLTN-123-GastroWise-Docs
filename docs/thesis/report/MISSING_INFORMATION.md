# Danh sách Thông tin Cần Sinh viên Bổ sung (`MISSING_INFORMATION.md`)

> Tài liệu liệt kê trung thực các thông tin hành chính, ảnh chụp màn hình và bằng chứng thực nghiệm chưa có sẵn trong repository (được đánh dấu placeholder trong file Word để sinh viên điền trước khi nộp).

---

## 1. Thông tin Hành chính (Trang bìa, Lời cảm ơn, Footer)
- `[HỌ TÊN SINH VIÊN 1]` và `[MÃ SỐ SINH VIÊN 1]` (và thành viên nhóm nếu làm theo cặp).
- `[GIẢNG VIÊN HƯỚNG DẪN]` (học hàm/học vị đầy đủ, ví dụ: `ThS. ...` / `TS. ...`).
- Tháng/năm bảo vệ chính thức trên trang bìa tiếng Việt & tiếng Anh (hiện để `[THÁNG ... NĂM 2026]` hoặc theo năm hiện tại).
- Chỉnh sửa tên tác giả tại **Footer** (`footer1.xml` hiện đang để `[HỌ TÊN SINH VIÊN]`).

## 2. Ảnh Chụp Màn hình Thực tế (`04-figures-tables/screenshots/`)
Hiện thư mục `screenshots/` chưa có ảnh chụp màn hình giao diện thực tế đang chạy. Sinh viên nên chụp và chèn bổ sung vào Chương 4 / Chương 5:
- Giao diện Web Khách hàng (`http://localhost:3000`): Trang chủ, Khám phá, Chi tiết quán, Lập lộ trình AI, Hồ sơ Taste DNA.
- Giao diện Web Quản trị (`http://localhost:3002`): Dashboard, Quản lý nhà hàng, Kiểm duyệt đánh giá.
- Giao diện Mobile App (Expo Go / Emulator): Trang chủ, Bản đồ/Chi tiết quán, Radar Taste DNA, Timeline lộ trình.

## 3. Bằng chứng Chưa Có Trong Repository (`[CHƯA CÓ BẰNG CHỨNG]`)
- **Production Deployment**: URL & log deploy thành công trên Vercel (Web FE / Admin FE), Modal (`AI/modal_app.py`), hoặc EAS Build (Mobile).
- **MongoDB Atlas Runtime**: Thống kê số lượng collection và bản ghi thực tế đang lưu trên MongoDB Atlas.
- **Đánh giá AI trên dữ liệu thật**: Độ chính xác thực tế của YOLOv11m (`best.pt`: mAP, Precision, Recall), ViSoBERT Sentiment (Accuracy, F1-score), NLU Copilot, và thời gian giải OR-Tools TSPTW trên dữ liệu thật.
- **Branch Protection / Ruleset**: Ảnh chụp cấu hình bảo vệ nhánh `main` trên GitHub (không truy cập được qua API công khai).

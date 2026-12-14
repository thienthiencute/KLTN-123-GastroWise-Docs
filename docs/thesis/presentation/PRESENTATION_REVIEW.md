# Kiểm tra chất lượng bài trình bày

> Phiên 56, 14/12/2026.
> **Kết luận:** nội dung (outline VI/EN, kịch bản demo VI/EN) đã xong và đã đối chiếu bằng chứng. **Chưa tạo PPTX, chưa render**, vì chưa có file mẫu `.pptx` (T01).
> Theo yêu cầu mục 6, khi không tìm thấy template chỉ làm phân tích nội dung, outline và danh sách tư liệu; không xuất PowerPoint cuối cùng.

## 1. Tìm file mẫu PowerPoint

### 1.1 Kết quả tìm

| Nơi tìm | Kết quả |
|---|---|
| `/Users/thin/Developer/Gastrowise` (thư mục gốc `GASTROWISE`), toàn bộ cây thư mục, trừ `node_modules` và `.git`: `*.pptx`, `*.potx`, `*.ppt`, `*.key`, `*.odp` | **Không có file nào** |
| `/Users/thin/Developer` | Chỉ có `Gastrowise` và `personal` |
| `~/Downloads`, `~/Desktop`, `~/Documents` (sâu 3 cấp): `*.pptx`, `*.potx` | Không có |

### 1.2 Ứng viên gần nhất: `BaoCao_KLTN_Nhom07.pdf` (thư mục gốc, sửa lần cuối 14/12/2026 16:50)

Đây **không phải báo cáo**, mà là **bộ slide bảo vệ của một đề tài khác**, xuất ra PDF:

| Thuộc tính | Giá trị |
|---|---|
| Phần mềm tạo | Microsoft PowerPoint for Microsoft 365 (metadata Producer/Creator), ngày tạo 28/05/2026 |
| Số trang | 47 |
| Kích thước | 960 × 540 pt, **tỉ lệ 16:9** |
| Đề tài | "Multimodal Flood Warning System…" (Floodsight HCMC), Nguyen Trieu Minh & Lam Trung Hieu, GVHD ThS. Bùi Đình Tiền. **Cùng nhóm tác giả** với `NguyenTrieuMinh_LamTrungHieu_BaoCaoKLTN (1).docx`, file đã dùng làm mẫu định dạng cho báo cáo Word GastroWise |
| Font nhúng | Bai Jamjuree (Bold, Regular, Italic), Play Regular, Calibri, Arial, Cambria Math |

**Vì sao chưa dùng được làm template:** PDF không chứa Slide Master, theme, layout hay placeholder. Dựng lại từ PDF là tự thiết kế một template mới bắt chước bản gốc, trái với yêu cầu "không tự thiết kế lại theo theme khác" và "không phá vỡ Slide Master". Cần file `.pptx` gốc của bộ slide này (Q-P1 trong `HANDOFF_PRESENTATION.md`).

### 1.3 Phân tích phong cách (từ ảnh render PDF, để dùng khi có `.pptx`)

Phân tích bằng cách render 47 trang và lấy mẫu màu, font từ PDF:

| Thành phần | Quan sát |
|---|---|
| Nhận diện | Logo IUH ("Industrial University of Ho Chi Minh City") ở góc trên trái mọi slide. Có thể đây là mẫu chung của khoa/trường |
| Màu nền chủ đạo | Xanh dương đậm: khoảng `#12169C` (bìa), `#293980` (slide chương) |
| Màu nhấn | Vàng cam `#F8B31E` (hình ngôi sao viền); chữ vàng `#FFC000` / `#FFFF00` trên bìa |
| Màu tiêu đề trên nền trắng | Xanh `#153898`, Bai Jamjuree Bold, khoảng 32 pt |
| Màu nội dung | Xanh `#153898` hoặc đen, Bai Jamjuree / Play, 18–24 pt |
| Đường kẻ | Vạch ngang mảnh góc trên phải (vàng và xanh) |

**Các kiểu layout thấy được**, và slide GastroWise dự định dùng:

| Layout trong mẫu | Trang ví dụ | Dùng cho slide GastroWise |
|---|---|---|
| Bìa (nền xanh, chữ trắng/vàng căn giữa) | 1 | 1 |
| Mục lục (danh sách đánh số trên nền xanh) | 2 | Không dùng (tiết kiệm thời gian), hoặc dùng 10 giây nếu hội đồng yêu cầu |
| Chương (số "01" lớn + tên chương, ngôi sao vàng) | 3, 5, 10, 24, 39 | **Không dùng** riêng; 6 slide chương sẽ tốn khoảng 1 phút. Thay bằng nhãn phần nhỏ trong tiêu đề. Cần nhóm xác nhận (Q-P3) |
| Tiêu đề + nội dung chữ (nền trắng) | 4, 6, 17 | 2, 3, 15 |
| Tiêu đề + chữ trái + hình phải | 4, 20 | 8, 9, 10, 11 |
| Khung trắng bo góc trên nền xanh + lưới logo | 11–14 | 6 |
| Tiêu đề + chữ trái + sơ đồ lớn phải | 15, 16, 18, 19 | 4, 5, 7 |
| Bảng số liệu + nhận xét | 25–27 | 13, 14, 16 |
| Ảnh chụp màn hình lớn ("Some website screen – …") | 31–37 | 12, và slide dự phòng demo |
| Demonstration (chuyển sang demo) | 30 | 17 |
| Tài liệu tham khảo | 43–46 | Thêm nếu hội đồng yêu cầu (chưa có trong outline) |
| Cảm ơn | 47 | 17 |

## 2. Những gì đã kiểm tra

### 2.1 Nội dung so với bằng chứng

Mọi số liệu trên slide được lấy từ CI trên đúng SHA `main`, mã nguồn `main`, GET công khai ngày 14/12, hoặc tài liệu đo trong repository. Chi tiết ở `SLIDE_CONTENT_MAP.md`.

Các chỗ đã **sửa** trong lúc kiểm tra:

| # | Phát hiện | Sửa |
|---|---|---|
| 1 | Bản nháp ghi Explore trên Web lọc được "giá" và "gần tôi". Mã nguồn chỉ có `search`, `tags`, `rating`, `openNow`, `sortBy` | Sửa slide 8 cả hai bản; ghi "gần tôi" là tính năng Mobile |
| 2 | Kiến trúc ghi mọi client đi qua Nginx; bản triển khai Render có 2 URL riêng (Core, Planning) | Thêm ghi chú cho người trình bày ở slide 5 và mục V06 |
| 3 | `ortools` không có trong `requirements.txt` AI; Modal build từ file này | Slide 11 không khẳng định bản triển khai dùng OR-Tools; thêm ghi chú và V05 |
| 4 | Thẻ nhận diện (nghiệp vụ A) hiện kcal từ bảng nhập tay (mặc định 450 kcal cho món lạ) | Kịch bản demo D3 bắt buộc nói rõ "số tham khảo, chưa kiểm chứng" |
| 5 | `NguyenTrieuMinh_LamTrungHieu_BaoCaoKLTN (1).docx` là báo cáo Floodsight, 0 lần nhắc "GastroWise" | Dùng `GastroWise_Graduation_Thesis.docx` và mã nguồn làm nguồn nội dung; ghi I08 |
| 6 | Hình benchmark có sẵn chỉ có tiếng Việt và 7 chỉ số | Đánh dấu A18: vẽ lại 2 chỉ số, có nhãn "tổng hợp" |
| 7 | AI `docs/ai/AI_EVALUATION.md` ghi "mAP@50 ≥ 86,5%, 20 lớp" | Ghi vào danh sách cấm (là mục tiêu, không phải kết quả) |
| 8 | Câu "quán thật lấy từ nguồn công khai, có kiểm duyệt" trong bản nháp demo chưa có bằng chứng | Bỏ; thêm I07 |

### 2.2 Thời lượng slide

- Tổng thời lượng phân bổ: **15:00** cho 17 slide, cả hai bản (đã cộng bằng script). Từng phần: 2:00 / 2:00 / 2:00 / 5:00 / 2:00 / 2:00, đúng yêu cầu.
- Lời thoại VI: 1.742 từ, khoảng 13,4 phút ở 130 từ/phút. Còn khoảng 1,5 phút cho chuyển slide và chỉ vào hình.
- Lời thoại EN: 1.470 từ, khoảng 10,5 phút ở 140 từ/phút, hoặc 12,8 phút ở 115 từ/phút (tốc độ thường gặp khi nói tiếng Anh không phải tiếng mẹ đẻ).
- Slide hơi dài so với khung (VI): slide 1, 8, 14, mỗi slide khoảng +4 giây; bù được bằng slide 13 (−18 giây) và 15 (−11 giây). **Phải tập có bấm giờ.**

### 2.3 Đồng nhất VI/EN

- Cùng 17 slide, cùng tiêu đề, thứ tự và thời lượng.
- Đã so số liệu từng slide bằng script: giá trị khớp nhau. Khác biệt chỉ do bản EN viết số bằng chữ ("five", "eleven") và dùng dấu chấm thập phân.
- Bản EN viết lại theo văn phong học thuật, không dịch từng câu. Trạng thái triển khai và giới hạn giữ nguyên.

### 2.4 Kịch bản demo

- Tổng **15:00** (1 + 3 + 3 + 2 + 3 + 2 + 1); các mốc con trong từng bước cộng đúng bằng thời lượng bước.
- Mỗi bước có đủ: mục đích, màn hình bắt đầu, thao tác, kết quả mong đợi, ý nghĩa, dữ liệu cần có, dự phòng.
- Các bước chưa chạy thử được (đều cần POST/PATCH trên production, hoặc thiết bị Mobile) được đánh dấu **[KIỂM KHI TỔNG DUYỆT]**: D3 (nhận diện), D4 (lưu Taste DNA), D5 (tạo lộ trình), D6 (Mobile).
- Tự chạy được trong 15 phút: **có điều kiện**. Cần làm nóng Render và Modal trước (lần gọi đầu khoảng 31–33 giây hoặc 503).

## 3. Chưa kiểm tra được (chờ PPTX)

Các bước dưới đây theo yêu cầu mục 8 chỉ làm được khi có file PPTX:

| Kiểm tra | Trạng thái |
|---|---|
| Render toàn bộ slide thành ảnh (cả hai bản) | Chưa: chưa có PPTX. Máy hiện **không có** LibreOffice, PowerPoint hay Keynote để render; cần cài LibreOffice (`brew install --cask libreoffice`), chờ người dùng đồng ý (Q-P2) |
| Tràn chữ, lỗi font (Bai Jamjuree, Play có hỗ trợ dấu tiếng Việt không), ảnh méo, sơ đồ khó đọc | Chưa |
| Đối chiếu bản render VI và EN | Chưa |
| Slide Master không bị phá, đúng tỉ lệ 16:9, đúng màu và font | Chưa |

Rủi ro cần kiểm ngay khi có template: font **Bai Jamjuree** và **Play** có đủ dấu tiếng Việt không. Theo hiểu biết chung, cả hai là Google Fonts có hỗ trợ tiếng Việt, nhưng **chưa kiểm chứng** trên máy này. Nếu thiếu dấu, chữ tiếng Việt sẽ bị thay font khi render.

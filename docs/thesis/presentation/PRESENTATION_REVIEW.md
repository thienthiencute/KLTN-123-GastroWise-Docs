# Kiểm tra chất lượng bài trình bày

> Phiên 56, 14/12/2026 (phần 2, sau khi người dùng xác nhận template).
> **Kết luận:**
> - Đã tạo `GastroWise_Thesis_Presentation_VI.pptx` và `_EN.pptx` (17 slide, 16:9, có speaker notes).
> - Cả hai file qua kiểm tra cấu trúc (`validate.py`: *All validations PASSED*).
> - Đã kiểm tra bố cục và tràn chữ bằng trình render **gần đúng**: 0 hộp chữ bị tràn ở cả hai bản.
> - **Chưa có bản render bằng PowerPoint hoặc LibreOffice:** lệnh cài LibreOffice bị chặn bởi hệ thống phân quyền (Q-P2). Đây là việc còn lại trước khi coi deck là bản cuối.

## 1. Template

### 1.1 Xác định file mẫu

- Không có file `.pptx`/`.potx` nào trong thư mục gốc. Đã tìm cả cây thư mục, `~/Downloads`, `~/Desktop`, `~/Documents`.
- Người dùng xác nhận file mẫu là **`BaoCao_KLTN_Nhom07.pdf`** (thư mục gốc): bộ slide bảo vệ 47 trang, 16:9 (960 × 540 pt), xuất từ PowerPoint for Microsoft 365.
- File mẫu **không bị sửa hay ghi đè**; chỉ được đọc.

### 1.2 Cách dùng template

PDF không có Slide Master. Để giữ đúng thiết kế mà không tự nghĩ ra theme khác:

1. **Trích nguyên** các thành phần thiết kế từ PDF. Mẫu dựng bằng 4 ảnh nền toàn trang (2666 × 1499 px) và 3 chi tiết trang trí:

   | Thành phần | Trong mẫu | Dùng làm layout PPTX | Slide GastroWise |
   |---|---|---|---|
   | Nền bìa (xanh `#12169C`, họa tiết) + logo IUH trắng | trang 1 | `GW_COVER` | 1 |
   | Nền chương/cảm ơn (xanh `#293980`, ngôi sao vàng `#F8B31E` và xanh `#0068A7`) + logo IUH trắng lớn | trang 2, 3, 5, 10, 24, 31, 40, 47 | `GW_SECTION` | 17 |
   | Nền nội dung trắng, dải xanh đáy + logo IUH xanh + đường kẻ góc phải | 29 trang (4, 6, 17, 25…) | `GW_CONTENT` | 2–4, 7–16 |
   | Khung trắng bo góc trên nền xanh + logo IUH trắng nhỏ | trang 11–16, 22, 23, 39 | `GW_CARD` | 5 (Kiến trúc), 6 (Công nghệ), như trang "Architecture" và "Software Stack" của mẫu |

2. **Giữ đúng tọa độ** của mẫu: logo, đường kẻ và vị trí tiêu đề (x ≈ 1,0 in, y ≈ 1,0 in) lấy từ PDF. Khổ `LAYOUT_WIDE` 13,333 × 7,5 in, đúng 960 × 540 pt.
3. **Giữ màu và font** của mẫu:
   - Tiêu đề Bai Jamjuree Bold màu `#153898`; nội dung Bai Jamjuree.
   - Bìa: chữ vàng `#FFFF00` / `#FFC000`; dòng ngày tháng dùng font Play.
   - Theme của file được đặt theo các màu này.
4. **Không dùng slide chương riêng** (`01 …`), vì sẽ tốn khoảng 1 phút trong 15 phút. Nhãn phần đặt ở góc phải phía trên mỗi slide (Q-P3; đổi được nếu hội đồng muốn).

## 2. Đã kiểm tra

### 2.1 File

| Kiểm tra | VI | EN |
|---|---|---|
| `validate.py` (schema, quan hệ, content type, biểu đồ) | PASSED | PASSED |
| Số slide / số slide có notes | 17 / 17 | 17 / 17 |
| Placeholder còn sót (lorem, TODO, xxx, undefined) | 0 | 0 |
| Placeholder **cố ý** chờ nhóm điền | 3 trên slide 1: tên SV/MSSV, GVHD, ngày bảo vệ | 3 (như bản VI) |
| Ô ảnh chờ chụp (khung nét đứt, có mã) | 7 khung: A11, A12, A14, 3 × A15, A16; thêm chú thích A09 ở slide 9 | như bản VI |
| Ngôn ngữ của chữ | `vi-VN` | `en-US` |
| Alt text | ảnh chụp và logo có mô tả; biểu tượng trang trí để trống | như bản VI |

### 2.2 Bố cục và tràn chữ (render gần đúng)

Cách làm: `build/render.py` vẽ nền, ảnh, hình khối và chữ. Chữ được ngắt dòng và đo bằng chính file font Bai Jamjuree/Play, rồi so chiều cao chữ với chiều cao hộp.

- **Lần render 1**, 4 hộp tràn (bản VI):
  - Slide 6: tiêu đề nhóm "Dữ liệu · Vận hành".
  - Slide 9, 15: dòng thông điệp.
  - Slide 17: tiêu đề cảm ơn.
  - Đã sửa: rút gọn thông điệp, giảm cỡ tiêu đề nhóm, tăng chiều cao vùng tiêu đề.
- Slide 12: nhãn chức năng Mobile bị xuống dòng → đổi nhãn, cỡ 11 pt.
- **Lần 2:** bản EN còn 2 hộp tràn (slide 9 chú thích, slide 14 tiêu đề khối) → rút gọn.
- **Lần 3:** **0 hộp tràn ở cả hai bản.** Ảnh xem trước: `preview/approx-preview-{VI,EN}-{1,2}.png`.

Mắt thường kiểm từng slide trên bản render gần đúng:
- Không có chữ đè hình.
- Ảnh chụp giữ đúng tỉ lệ (tính từ kích thước ảnh gốc).
- Tiêu đề cùng vị trí trên mọi slide nội dung.
- Lề ≥ 0,4 in.
- Nội dung không chạm dải xanh đáy (y < 6,47 in).

**Giới hạn của cách kiểm tra này:**
- **Biểu đồ** slide 13 (cột ngang số test) và slide 14 (cột chồng 100% của nhận diện ảnh; cột NDCG/MAP) **không được vẽ**. Chỉ kiểm dữ liệu và cấu trúc XML.
- Trình render tự vẽ thêm viền mảnh quanh một số hộp chữ. Viền này không có trong file (đã kiểm XML: `<a:noFill/>` và `<a:ln>` rỗng).
- Khoảng cách dòng thật của PowerPoint có thể khác vài phần trăm.

### 2.3 Font

- Bai Jamjuree và Play **có đủ ký tự tiếng Việt có dấu** (đã kiểm bảng mã glyph của file TTF; chính PDF mẫu cũng in "Vũ, Dương, Lâm" bằng Bai Jamjuree).
- **Rủi ro:** máy chiếu ở buổi bảo vệ cần cài hai font này, nếu không PowerPoint sẽ thay bằng font khác và chữ có thể tràn. Font (giấy phép SIL OFL 1.1) để sẵn trong `fonts/`. **Cài trên máy trình chiếu trước buổi bảo vệ**, hoặc xuất PDF từ máy đã cài font và chiếu PDF dự phòng.

### 2.4 Nội dung so với bằng chứng

Giữ nguyên toàn bộ đối chiếu ở `SLIDE_CONTENT_MAP.md`.

Các chỗ đã **sửa** khi lập outline:

| # | Phát hiện | Sửa |
|---|---|---|
| 1 | Explore trên Web không có lọc giá hay "gần tôi" (chỉ có `search`, `tags`, `rating`, `openNow`, `sortBy`) | Slide 8 |
| 2 | Bản triển khai Render có 2 URL riêng cho Core và Planning; Nginx là thiết kế Docker Compose | Ghi chú slide 5, V06 |
| 3 | `ortools` không có trong `requirements.txt` AI | Slide 11 không khẳng định dùng OR-Tools; V05 |
| 4 | Thẻ nhận diện hiện kcal từ bảng nhập tay | Demo D3 bắt buộc nói rõ |
| 5 | File Word `NguyenTrieuMinh…docx` là báo cáo Floodsight | I08 |
| 6 | Hình benchmark cũ chỉ có tiếng Việt, 7 chỉ số | Slide 14 vẽ lại: 2 chỉ số, nhãn "DỮ LIỆU TỔNG HỢP / SYNTHETIC DATA" |
| 7 | AI `docs/ai/AI_EVALUATION.md` ghi mục tiêu 86,5% cho 20 lớp | Không dùng |
| 8 | Câu "quán thật có kiểm duyệt" chưa có bằng chứng | Bỏ; I07 |

Phát hiện thêm khi chụp ảnh (phần 2):

| # | Phát hiện | Xử lý |
|---|---|---|
| 9 | Trang chi tiết mọi quán thật đều hiện SĐT `0901 234 567` (R01, BE-1 chưa làm) và nút "Đặt món ngay" (đặt món chưa có backend) | Ảnh slide 8 cắt bỏ phần này |
| 10 | Trang chủ Web có khung "4.9 / 5 (AI Rating)" và "178+ Quán" **gán cứng** trong `FE/src/components/features/landing/HeroSection.tsx` dòng 69 và 82 (API chỉ có 134 quán) | Không dùng ảnh trang chủ trên slide; demo D1 không chỉ vào khung này; ghi vào `MISSING_ASSETS_AND_INFORMATION.md` (F01) |

### 2.5 Thời lượng và đồng nhất VI/EN

- Tổng **15:00** cho 17 slide. Thời lượng từng slide ghi ở dòng đầu speaker notes ("⏱ Thời lượng: 0:50"), không đưa lên slide để hội đồng không bị phân tâm.
- Lời thoại VI khoảng 13,4 phút ở 130 từ/phút. Lời thoại EN khoảng 10,5–12,8 phút, tùy tốc độ nói.
- Hai bản cùng bố cục, cùng vị trí từng phần tử; chỉ khác chữ. Số liệu từng slide khớp nhau (đã so bằng script).

### 2.6 Kịch bản demo

Không đổi so với phần 1: tổng 15:00; các bước cần ghi dữ liệu trên production đánh dấu [KIỂM KHI TỔNG DUYỆT]. Bổ sung: D1 không chỉ vào số liệu gán cứng ở trang chủ.

## 3. Còn lại trước khi dùng làm bản cuối

| # | Việc | Ai |
|---|---|---|
| 1 | Render bằng LibreOffice hoặc mở bằng PowerPoint, xem từng slide, nhất là **biểu đồ slide 13, 14**. Cần cài LibreOffice (Q-P2) hoặc nhóm mở bằng PowerPoint | Người dùng cho phép / Nhóm |
| 2 | Điền tên SV, MSSV, GVHD, ngày bảo vệ trên slide 1 (I01–I03) | Nhóm |
| 3 | Thay 7 khung ảnh chờ bằng ảnh chụp thật trong buổi tổng duyệt (A09, A11, A12, A14, A15 × 3, A16) | Nhóm |
| 4 | Cài font `fonts/` trên máy trình chiếu | Nhóm |
| 5 | Kiểm lại số liệu ngay trước buổi bảo vệ (V07) | Claude |

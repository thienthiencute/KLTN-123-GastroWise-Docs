# Checklist Kiểm tra Chất lượng Báo cáo (`FINAL_REVIEW_CHECKLIST.md`)

## 1. Đối chiếu Tài liệu Mẫu (`origin/main`)
- **Tệp mẫu tham chiếu đã xác nhận trên `origin/main`**: `NguyenTrieuMinh_LamTrungHieu_BaoCaoKLTN (1).docx` (blob `17d0efa1374d838bbcbcd9c1aca315db6a08cd2d`).
- **Thuộc tính định dạng đã đối chiếu khớp trực tiếp**:
  - Khổ giấy Letter (`12240 x 15840` twips); Section 1 lề `1440` twips (`1 inch`); Section 2 lề trên/dưới `1699` twips (`3 cm`), phải `1138` twips (`2 cm`), trái `1987` twips (`3.5 cm`), đánh số trang bắt đầu từ `1`.
  - Kiểu chữ: `Times New Roman` 13pt, giãn dòng 1.3 (`312`), thụt đầu dòng `567` twips (`1 cm`), căn đều 2 bên (`Normal`).
  - Phân cấp tiêu đề: `Heading 1` (`CHƯƠNG X`), `Heading 2..3`, `Heading 6` (chú thích bảng), `Heading 7` (chú thích hình), `TOC 1` (Mục lục / Danh mục bảng / Danh mục hình).
  - Header (`Báo cáo khóa luận tốt nghiệp năm 2026`) và Footer (`[HỌ TÊN SINH VIÊN]` + số trang động).

## 2. Các Chỉnh sửa Đã Thực hiện Trong Đợt Verify & Finalize
- Ép `Times New Roman` trực tiếp lên `Normal`, `Heading 1..7`, `TOC 1..3` trong `styles.xml` để tránh fallback font theme `Aptos`.
- Bổ sung ngắt trang chuẩn cho từng phần đầu báo cáo (Trang bìa Việt, Trang bìa Anh, Abstract, Lời cảm ơn, Nhận xét GVHD, Mục lục, Danh mục bảng biểu, Danh mục hình ảnh, Danh mục thuật ngữ viết tắt).
- Xóa các đoạn trống thừa sau bảng Thuật ngữ viết tắt và bỏ `page_break_before` dư ở Chương 1 để loại bỏ hoàn toàn trang trắng (`p.12` trước đây).
- Điều chỉnh kích thước `Hình 3-2` (`height=4.2 in`) và `Hình 3-4` (`height=4.1 in`) giúp sơ đồ nằm gọn cùng văn bản thuyết minh.

## 3. Kết quả Kiểm tra Đầu ra (DOCX & PDF)
- [x] `GastroWise_Graduation_Thesis.docx` (1,205 KB) và `GastroWise_Graduation_Thesis.pdf` (1,332 KB, **36 trang**) tồn tại, mở bình thường, đồng bộ nội dung.
- [x] `Blank pages: []` — Không có trang trắng.
- [x] Quét toàn bộ 36 trang PDF: `0` từ khóa của đề tài mẫu cũ (`Floodsight`, tên SV/GVHD cũ, `LoRa`, `JSN-SR04T`, `ngập lụt`).
- [x] Kiểm tra trực quan các trang render PNG (`p_01`, `p_02`, `p_03`, `p_05`, `p_06`, `p_08`, `p_09`, `p_12`, `p_21`, `p_30`, `p_35`): trang bìa vừa khung viền, Mục lục & Danh mục bảng/hình có số trang khớp thực tế, bảng biểu & 5 hình minh họa hiển thị đầy đủ.
- [ ] Thông tin cá nhân SV/GVHD & ảnh chụp màn hình thực tế (`04-figures-tables/screenshots/`) giữ placeholder chờ sinh viên điền (xem `MISSING_INFORMATION.md`).

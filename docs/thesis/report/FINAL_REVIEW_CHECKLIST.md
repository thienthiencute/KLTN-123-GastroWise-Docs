# Checklist Kiểm tra Chất lượng Báo cáo (`FINAL_REVIEW_CHECKLIST.md`)

- [x] Tìm và sử dụng trực tiếp file Word mẫu `NguyenTrieuMinh_LamTrungHieu_BaoCaoKLTN (1).docx` làm template kế thừa định dạng.
- [x] Kế thừa đầy đủ: trang bìa Việt/Anh, khổ giấy/lề (3cm–2cm–3cm–3.5cm), font Times New Roman 13pt, giãn dòng 1.3, thụt đầu dòng 1cm, Heading 1–7, Header/Footer, đánh số trang Section 1/Section 2, Mục lục tự động, Danh mục bảng (`Heading 6`), Danh mục hình (`Heading 7`), Danh mục từ viết tắt.
- [x] Loại bỏ hoàn toàn nội dung đề tài cũ (`Floodsight HCMC`, tên sinh viên/GVHD cũ) — thay bằng nội dung GastroWise và placeholder rõ ràng (`[HỌ TÊN SINH VIÊN]`, `[GIẢNG VIÊN HƯỚNG DẪN]`).
- [x] Mọi số liệu, endpoint, collection, công nghệ, CI run đều đối chiếu từ `docs/thesis/analysis/` và `docs/thesis/report/01-source-audit/`.
- [x] Không bịa đặt tính năng chưa có, không khẳng định production-ready khi chưa có bằng chứng, ghi rõ các phần Mock/Demo và Not Implemented.
- [x] Cập nhật Mục lục, Danh mục bảng, Danh mục hình và xuất `GastroWise_Graduation_Thesis.pdf` trực tiếp từ Microsoft Word.
- [x] Kiểm tra hiển thị thực tế các trang PDF sau khi xuất (render PNG và kiểm tra trực quan).
- [x] Không chỉnh sửa 5 repository mã nguồn ứng dụng; không xóa/ghi đè file mẫu gốc.

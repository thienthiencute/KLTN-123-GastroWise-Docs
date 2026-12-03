# Đề cương Chi tiết Báo cáo Khóa luận Tốt nghiệp (`REPORT_OUTLINE.md`)

**Tên đề tài (Tiếng Việt):** XÂY DỰNG HỆ THỐNG THÔNG TIN TRẢI NGHIỆM ẨM THỰC THÔNG MINH (GASTROWISE)  
**Tên đề tài (Tiếng Anh):** BUILDING AN INTELLIGENT CULINARY EXPERIENCE INFORMATION SYSTEM (GASTROWISE)  
**Chuẩn định dạng:** Kế thừa trực tiếp từ `NguyenTrieuMinh_LamTrungHieu_BaoCaoKLTN (1).docx` (Times New Roman 13pt, giãn dòng 1.3, lề 3cm–2cm–3cm–3.5cm, Heading 1–7, Header/Footer theo mẫu).

---

## Phần đầu báo cáo (Section 1 — Không đánh số trang nội dung)
- Trang bìa tiếng Việt (IUH, Khoa CNTT, Placeholder SV & GVHD)
- Trang bìa tiếng Anh (IUH, Faculty of IT, Placeholder SV & GVHD)
- Abstract (Reason for choosing the topic, Methods, Results)
- Lời cảm ơn
- Nhận xét của Giảng viên hướng dẫn
- Mục lục (Word TOC tự động)
- Danh mục bảng biểu (Word TOF cho `Heading 6`)
- Danh mục hình ảnh (Word TOF cho `Heading 7`)
- Danh mục các thuật ngữ viết tắt (Bảng thuật ngữ GastroWise)

## Phần nội dung chính (Section 2 — Đánh số trang từ 1)
- **Chương 1: GIỚI THIỆU ĐỀ TÀI**
  - Lý do chọn đề tài, Mục tiêu, Đối tượng & Phạm vi nghiên cứu, Phương pháp thực hiện, Ý nghĩa thực tiễn, Bố cục báo cáo.
- **Chương 2: CƠ SỞ LÝ THUYẾT VÀ CÔNG NGHỆ**
  - Tổng quan hệ thống ẩm thực thông minh, Kiến trúc Microservices & API Gateway, Web & Mobile (Next.js 14/15, Expo 58/React Native), Backend NestJS 11 & RESTful API, AI/ML (TF-IDF, TruncatedSVD, YOLOv11m, ViSoBERT, NLU, OR-Tools TSPTW), MongoDB 7.0 & Mongoose, Docker & CI/CD.
- **Chương 3: PHÂN TÍCH VÀ THIẾT KẾ HỆ THỐNG**
  - Khảo sát bài toán, Yêu cầu chức năng & phi chức năng, Tác nhân & Phân quyền RBAC, Use Case, Kiến trúc tổng thể & Giao tiếp liên service, Thiết kế cơ sở dữ liệu (`gastro_core` & `gastro_planning`), Thiết kế API Gateway & Endpoints, Luồng nghiệp vụ chính, Thiết kế giao diện Web/Admin/Mobile.
- **Chương 4: XÂY DỰNG VÀ TRIỂN KHAI HỆ THỐNG**
  - Môi trường phát triển, Cấu trúc 5 repository ứng dụng, Xây dựng Backend (`core-service`, `planning-service`, `nginx-gateway`), Customer FE, Admin FE, Mobile, AI Service, Tích hợp các thành phần, Quản lý dữ liệu (Ingestion/Migration/SCRAM), Docker Compose & Modal configuration.
- **Chương 5: KIỂM THỬ VÀ ĐÁNH GIÁ**
  - Phương pháp kiểm thử & Phân loại mức độ xác minh, Kiểm thử Backend, Customer FE, Admin FE, Mobile, AI, Kiểm thử tích hợp, Kết quả CI/CD & Synthetic Benchmark có bằng chứng, Đánh giá mức độ hoàn thành, Các lỗi & hạn chế còn tồn tại.
- **Chương 6: KẾ HOẠCH VÀ KHẢ NĂNG ỨNG DỤNG**
  - Đối tượng người dùng, Nhu cầu sử dụng, Giá trị của GastroWise, Khả năng ứng dụng thực tế, Nguồn lực & chi phí trong phạm vi đồ án (không bịa số liệu doanh thu), Hướng phát triển & mở rộng.
- **Chương 7: KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN**
  - Kết quả đạt được, Mục tiêu đã hoàn thành, Mục tiêu chưa hoàn thành, Hạn chế của hệ thống, Hướng phát triển tương lai.

## Phần cuối
- Tài liệu tham khảo
- Phụ lục (Danh mục 5 Repositories, Thống kê Endpoints & Collections, Lộ trình phát triển)

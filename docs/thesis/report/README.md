# GastroWise — Thesis Report Workspace (`docs/thesis/report/`)

Thư mục này lưu trữ toàn bộ quy trình biên soạn, rà soát và xuất bản **Báo cáo Khóa luận Tốt nghiệp** cho dự án **GastroWise — Xây dựng hệ thống thông tin trải nghiệm ẩm thực thông minh** (định dạng đầu ra Microsoft Word `.docx`).

> **Nguyên tắc làm việc:**
> - Toàn bộ nội dung kỹ thuật phải đối chiếu từ mã nguồn thực tế và bộ tài liệu phân tích tại `docs/thesis/analysis/`.
> - Không sao chép mã nguồn dự án vào repository Docs này.
> - Không chỉnh sửa trực tiếp các tệp trong `docs/thesis/analysis/`.

---

## Cấu trúc Thư mục

| Thư mục | Mục đích |
|---|---|
| `00-guidelines/` | Quy chuẩn trình bày, template Word (`.docx`), quy ước font chữ, lề, đánh số hình/bảng theo mẫu KLTN. |
| `01-source-audit/` | Kết quả rà soát, đối chiếu số liệu, kiểm tra tính nhất quán giữa báo cáo và mã nguồn thực tế của 5 repository. |
| `02-outline/` | Đề cương chi tiết khóa luận (Mục lục, phân bổ nội dung từng chương, danh mục hình vẽ & bảng biểu dự kiến). |
| `03-chapter-drafts/` | Bản nháp nội dung từng chương (`chapter-01/` đến `chapter-07/`) trước khi tổng hợp. |
| `04-figures-tables/` | Tài nguyên minh họa phục vụ chèn vào báo cáo: |
| ├── `architecture/` | Sơ đồ kiến trúc tổng thể, microservices, API Gateway, triển khai Docker. |
| ├── `uml/` | Sơ đồ Use Case, Activity, Sequence, Class, State, Deployment. |
| ├── `database/` | Sơ đồ ERD/Collection MongoDB, cấu trúc schema, quan hệ dữ liệu. |
| ├── `api/` | Bảng đặc tả API, ma trận tích hợp giữa các hệ thống. |
| ├── `screenshots/` | Ảnh chụp màn hình giao diện thực tế (Customer FE, Admin FE, Mobile). |
| └── `charts/` | Biểu đồ đánh giá thực nghiệm, benchmark mô hình AI/ML. |
| `05-references/` | Tài liệu tham khảo, trích dẫn chuẩn (IEEE/APA), nguồn dữ liệu và thư viện. |
| `06-review/` | Ghi chú góp ý, biên bản rà soát chất lượng (QA), checklist chỉnh sửa. |
| `07-final/` | Bản thảo hoàn chỉnh và tệp Microsoft Word (`.docx`) / PDF nộp chính thức. |

---

## Quy trình Thực hiện (Workflow)

1. **Chuẩn hóa quy cách (`00-guidelines/`)**: Xác định format chuẩn từ mẫu KLTN.
2. **Rà soát nguồn (`01-source-audit/`)**: Đối chiếu dữ liệu từ `docs/thesis/analysis/` và kiểm chứng thêm nếu cần.
3. **Lập đề cương (`02-outline/`)**: Chốt cấu trúc 7 chương và danh mục hình/bảng.
4. **Chuẩn bị hình/bảng (`04-figures-tables/`)**: Xuất sơ đồ, ảnh chụp màn hình và biểu đồ.
5. **Viết nháp từng chương (`03-chapter-drafts/chapter-01..07/`)**: Biên soạn nội dung bám sát bằng chứng mã nguồn.
6. **Kiểm tra chất lượng (`06-review/`)**: Rà soát chính tả, trích dẫn, tính nhất quán số liệu và định dạng.
7. **Xuất bản chính thức (`07-final/`)**: Tổng hợp thành tệp `.docx` hoàn chỉnh.

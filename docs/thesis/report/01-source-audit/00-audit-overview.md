# 00. Audit Overview (`00-audit-overview.md`)

> **Phase 2.1 — Evidence-Validated Source Code Audit** cho Khóa luận Tốt nghiệp **GastroWise — Xây dựng hệ thống thông tin trải nghiệm ẩm thực thông minh**.  
> Toàn bộ 5 repository mã nguồn ứng dụng được truy cập ở chế độ **chỉ đọc (Read-Only)**. Mọi thay đổi tài liệu chỉ thực hiện trong `docs/thesis/report/01-source-audit/` thuộc repository tài liệu.

---

## 1. Phân loại 6 Repositories

Hệ thống gồm **5 repository mã nguồn ứng dụng** và **1 repository tài liệu & lưu trữ kết quả kiểm toán** (`KLTN-123-GastroWise-Docs` **không** phải là một service ứng dụng thứ sáu):

| STT | Vai trò | Repository | Remote URL | `origin/main` Commit SHA | Loại Repository |
|---|---|---|---|---|---|
| 1 | Backend & API Gateway | `maanxx/KLTN-123-GastroWise-BE` | `https://github.com/maanxx/KLTN-123-GastroWise-BE.git` | `df19ca7f38e077a31534af073f9f1e3f70fd82f6` (`df19ca7`) | **Application Source Code** (PR #40 `M10.2.6` đã merge vào `origin/main`; local ở `fix/thien-config-LF` `735a73d`) |
| 2 | Customer Web Frontend | `maanxx/KLTN-123-GastroWise-FE` | `https://github.com/maanxx/KLTN-123-GastroWise-FE.git` | `a106c332924ae60f73c0d8d31e8d90f9c3e94e7d` (`a106c33`) | **Application Source Code** |
| 3 | Admin & Partner Web Frontend | `maanxx/KLTN-123-GastroWise-Admin-FE` | `https://github.com/maanxx/KLTN-123-GastroWise-Admin-FE.git` | `db35ef58841c217de96d8e05fe0e2c30c70b689a` (`db35ef5`) | **Application Source Code** |
| 4 | Mobile Application | `maanxx/KLTN-123-GastroWise-Mobile` | `https://github.com/maanxx/KLTN-123-GastroWise-Mobile.git` | `b1a7b17f8268dd3bac76882860401a8f25c73fdb` (`b1a7b17`) | **Application Source Code** |
| 5 | AI/ML Microservice | `thienthiencute/KLTN-123-GastroWise-AI` | `https://github.com/thienthiencute/KLTN-123-GastroWise-AI.git` | `3f565499dd872f4c311f2f0a99317c3070c500c7` (`3f56549`) | **Application Source Code** |
| 6 | Documentation & Audit Artifacts | `thienthiencute/KLTN-123-GastroWise-Docs` | `https://github.com/thienthiencute/KLTN-123-GastroWise-Docs.git` | `2250f4a2895f947511fcf6dc1e538da1565655ad` (`2250f4a`) | **Documentation Repository (Non-Service)** |

---

## 2. Hệ thống Phân loại Trạng thái Kiểm chứng (Verification Taxonomy)

Mỗi nhận định kỹ thuật trong bộ báo cáo Phase 2.1 phải tuân thủ đúng 8 trạng thái sau:

| Trạng thái | Định nghĩa Chuẩn |
|---|---|
| **Source Verified** | Mã nguồn triển khai tồn tại và đã được đọc kiểm chứng trực tiếp. |
| **Test Defined** | Tệp kiểm thử tự động tồn tại trong mã nguồn, nhưng chưa có bằng chứng thực thi thành công. |
| **Test Passed** | Có bằng chứng thực thi kiểm thử thực tế thành công (ví dụ GitHub Actions CI run `success` tại đúng commit SHA). |
| **Integration Verified** | Có bằng chứng thực thi kiểm thử tích hợp liên service / client-gateway thành công. |
| **Production Verified** | Có bằng chứng xác thực từ môi trường production thực tế. *(Hiện không có hạng mục nào đạt mức này trong phạm vi audit).* |
| **Partially Implemented** | Chỉ mới triển khai một phần (ví dụ có ở Backend/Web nhưng thiếu trên Mobile, hoặc có giao diện nhưng một số hành động còn mock). |
| **Mock/Demo** | Dữ liệu tĩnh, giả lập `setTimeout`, hoặc benchmark trên tập dữ liệu tổng hợp (synthetic). |
| **Not Implemented** | Không tồn tại mã nguồn triển khai thực tế. |

---

## 3. Danh mục Tài liệu Kiểm toán (`docs/thesis/report/01-source-audit/`)

- [00-audit-overview.md](./00-audit-overview.md) — Phân loại 6 repositories, commit SHA và chuẩn Verification Taxonomy.
- [01-backend-audit.md](./01-backend-audit.md) — Kiểm toán `maanxx/KLTN-123-GastroWise-BE`.
- [02-customer-fe-audit.md](./02-customer-fe-audit.md) — Kiểm toán `maanxx/KLTN-123-GastroWise-FE`.
- [03-admin-fe-audit.md](./03-admin-fe-audit.md) — Kiểm toán `maanxx/KLTN-123-GastroWise-Admin-FE`.
- [04-mobile-audit.md](./04-mobile-audit.md) — Kiểm toán `maanxx/KLTN-123-GastroWise-Mobile`.
- [05-ai-audit.md](./05-ai-audit.md) — Kiểm toán `thienthiencute/KLTN-123-GastroWise-AI`.
- [06-cross-repository-integration.md](./06-cross-repository-integration.md) — Kiểm toán tích hợp chéo giữa các hệ thống.
- [07-database-audit.md](./07-database-audit.md) — Kiểm toán thiết kế Schema, Migration, Index và giới hạn xác minh Runtime DB.
- [08-test-and-deployment-evidence.md](./08-test-and-deployment-evidence.md) — Bằng chứng CI/CD, GitHub Actions runs, Branch Protection và Deployment.
- [09-known-limitations.md](./09-known-limitations.md) — Tổng hợp giới hạn, tính năng mock và rủi ro kỹ thuật.

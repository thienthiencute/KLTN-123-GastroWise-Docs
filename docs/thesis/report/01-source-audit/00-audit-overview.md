# 00. Audit Overview (`00-audit-overview.md`)

> **Phase 2 — Full Source Code Audit** cho Khóa luận Tốt nghiệp **GastroWise — Xây dựng hệ thống thông tin trải nghiệm ẩm thực thông minh**.  
> Toàn bộ nhận định trong thư mục `docs/thesis/report/01-source-audit/` được kiểm chứng trực tiếp từ mã nguồn thực tế, giữ nguyên trạng thái read-only trên 5 repository mã nguồn và không lộ bí mật từ `.env`.

---

## 1. Danh sách 6 Repositories & Commit SHA (`origin/main` đã xác minh)

| STT | Thành phần | Repository | Remote URL | `origin/main` Commit SHA | Ghi chú trạng thái local |
|---|---|---|---|---|---|
| 1 | Backend & Gateway | `maanxx/KLTN-123-GastroWise-BE` | `https://github.com/maanxx/KLTN-123-GastroWise-BE.git` | `aa91acbb4368e398d9f1cb801f8e070b424c8091` (`aa91acb`) | Local đang ở `fix/thien-config-LF` (`735a73d`); `origin/main` có thêm PR #36 (`14cdcd5`, `aa91acb`) về foody ingestion pipeline |
| 2 | Customer FE | `maanxx/KLTN-123-GastroWise-FE` | `https://github.com/maanxx/KLTN-123-GastroWise-FE.git` | `a106c332924ae60f73c0d8d31e8d90f9c3e94e7d` (`a106c33`) | Đồng bộ 100% với `origin/main` |
| 3 | Admin FE | `maanxx/KLTN-123-GastroWise-Admin-FE` | `https://github.com/maanxx/KLTN-123-GastroWise-Admin-FE.git` | `db35ef58841c217de96d8e05fe0e2c30c70b689a` (`db35ef5`) | Đồng bộ 100% với `origin/main` |
| 4 | Mobile App | `maanxx/KLTN-123-GastroWise-Mobile` | `https://github.com/maanxx/KLTN-123-GastroWise-Mobile.git` | `b1a7b17f8268dd3bac76882860401a8f25c73fdb` (`b1a7b17`) | Đồng bộ 100% với `origin/main` |
| 5 | AI Service | `thienthiencute/KLTN-123-GastroWise-AI` | `https://github.com/thienthiencute/KLTN-123-GastroWise-AI.git` | `3f565499dd872f4c311f2f0a99317c3070c500c7` (`3f56549`) | Local `main` ở `24cacc9`; `origin/main` có thêm `3f56549` (`modal_app.py` cấu hình triển khai Modal) |
| 6 | Documentation | `thienthiencute/KLTN-123-GastroWise-Docs` | `https://github.com/thienthiencute/KLTN-123-GastroWise-Docs.git` | `2250f4a2895f947511fcf6dc1e538da1565655ad` (`2250f4a`) | Nhánh audit: `feat/thesis-phase2-full-source-audit` |

---

## 2. Quy ước Phân loại Trạng thái Kiểm chứng (Audit Taxonomy)

Mỗi tính năng/thành phần trong bộ tài liệu này được gắn một trong 5 nhãn chuẩn:
1. **Implemented and verified**: Đã triển khai trong mã nguồn, đối chiếu khớp hợp đồng API/Schema và có test tự động hoặc bằng chứng CI/kiểm thử đi kèm.
2. **Implemented but not verified**: Đã triển khai trong mã nguồn nhưng chưa chạy thực thi/đo lường trực tiếp trên môi trường production (hoặc thiếu test tự động bao phủ).
3. **Partially implemented**: Chỉ triển khai một phần (ví dụ có ở Backend + Web nhưng thiếu trên Mobile, hoặc có giao diện nhưng một số nút/lọc chưa gắn logic).
4. **Mock/demo**: Dữ liệu tĩnh, `setTimeout` giả lập hoặc hardcode tại client/report tổng hợp.
5. **Not implemented**: Không tồn tại mã nguồn triển khai (hoặc chỉ có tên đường dẫn/hằng số khai báo).

---

## 3. Danh mục Tài liệu Audit (`01-source-audit/`)

- [00-audit-overview.md](./00-audit-overview.md) — Tổng quan phạm vi, commit SHA và quy ước phân loại.
- [01-backend-audit.md](./01-backend-audit.md) — Kiểm toán `KLTN-123-GastroWise-BE`.
- [02-customer-fe-audit.md](./02-customer-fe-audit.md) — Kiểm toán `KLTN-123-GastroWise-FE`.
- [03-admin-fe-audit.md](./03-admin-fe-audit.md) — Kiểm toán `KLTN-123-GastroWise-Admin-FE`.
- [04-mobile-audit.md](./04-mobile-audit.md) — Kiểm toán `KLTN-123-GastroWise-Mobile`.
- [05-ai-audit.md](./05-ai-audit.md) — Kiểm toán `KLTN-123-GastroWise-AI`.
- [06-cross-repository-integration.md](./06-cross-repository-integration.md) — Đối chiếu tích hợp chéo 5 hệ thống & luồng nghiệp vụ.
- [07-database-audit.md](./07-database-audit.md) — Kiểm toán MongoDB Schemas, Indexes, Migrations & Ingestion.
- [08-test-and-deployment-evidence.md](./08-test-and-deployment-evidence.md) — Bằng chứng CI/CD, Test Suites, Docker & Modal Deployment.
- [09-known-limitations.md](./09-known-limitations.md) — Tổng hợp giới hạn, chênh lệch tích hợp và rủi ro kỹ thuật.

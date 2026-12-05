# GastroWise — Bàn giao phiên làm việc

Cập nhật: 2026-12-05 (phiên 2) · Milestone: **M13.3 — Admin Data Quality & Duplicate Detection Integration**
Đánh giá: **PASS WITH CONDITIONS**. Code của cả 3 repo đã push và nằm trong PR draft. Chưa merge, chưa có review.

Điều kiện còn lại: (1) chạy lại E2E trên commit cuối của Admin FE, (2) CI của AI #6 đang đỏ, (3) review và merge đúng thứ tự.

Trạng thái trên GitHub là nguồn đúng nhất. Hãy kiểm tra lại PR trước khi tin file này. Nhật ký: `docs/session-logs/2026-12-05-M13.3.md`. Báo cáo M13.0 (35 phát hiện, roadmap M13.1–M13.9): `docs/audits/M13.0-PRODUCT-GAP-ANALYSIS.md` trong [Docs #4](https://github.com/thienthiencute/KLTN-123-GastroWise-Docs/pull/4).

---

## 1. Tổng quan đồ án

GastroWise (KLTN nhóm 123): tìm quán ăn, gợi ý cá nhân hoá, lập lộ trình ẩm thực tối ưu theo sở thích, thời gian, ngân sách; có đánh giá cộng đồng và cổng quản trị.

## 2. Kiến trúc và repository

| Thành phần | Repo | Công nghệ |
|---|---|---|
| Core API | `maanxx/KLTN-123-GastroWise-BE`, `apps/core-service` | NestJS + Mongoose |
| Planning API | cùng repo, `apps/planning-service` | NestJS |
| Thư viện chung | cùng repo, `libs/shared` | TS (ingestion, utils) |
| Admin portal | `maanxx/KLTN-123-GastroWise-Admin-FE` | Next.js 15, React 19 |
| Web người dùng | `maanxx/KLTN-123-GastroWise-FE` | Next.js 14 |
| Mobile | `maanxx/KLTN-123-GastroWise-Mobile` | Expo |
| AI | `thienthiencute/KLTN-123-GastroWise-AI` | FastAPI |
| Docs | `thienthiencute/KLTN-123-GastroWise-Docs` | Markdown |

Thư mục `GastroWise/` ở máy local là thư mục cha, **không phải** Git repo. Client đi qua gateway `/api/v1`. `super_admin` đi được mọi route `@Roles('admin')`.

Luồng dữ liệu: JSON/JSONL → preview qua API (chạy khô) → import bằng CLI `runRestaurantIngestionPipeline` → quán bị gắn cờ vào hàng chờ duyệt. Không có import qua API.

## 3. Mục tiêu task

Đưa kiểm tra chất lượng dữ liệu và phát hiện trùng lặp vào luồng quản trị (Backend → Admin FE), ẩn dữ liệu chưa xác minh khỏi khu vực công khai và AI.

## 4. Đã hoàn thành

### 4.1 Backend + AI (phiên 1): kết quả audit trên `origin/main`

| # | Phát hiện | Trạng thái sau phiên |
|---|---|---|
| A1 | Endpoint validate không truy vấn DB (`existingDbCandidateCount` luôn 0). Chỉ khớp DB trong pipeline CLI | **Đã sửa** (BE #50) |
| A2 | Không có duplicate "nghi ngờ" (chỉ khớp chính xác theo key) | **Đã sửa** (BE #50) |
| A3 | Không có quyết định theo từng bản ghi (valid / review_required / rejected) | **Đã sửa** (BE #50) |
| A4 | Giá âm, min>max, hoặc chữ không có số bị bỏ qua hoặc lưu nguyên, không cảnh báo | **Đã sửa**: `INVALID_PRICE_RANGE` |
| A5 | Không có API duyệt/từ chối; `AuditLog` schema có sẵn nhưng không được dùng ở đâu | **Đã sửa**: review queue, review, history |
| A6 | Owner tạo quán thì quán `open` ngay. Owner tự đổi `status` sang `open` được | **Đã sửa** |
| A7 | `GET /restaurants` không lọc status mặc định. Ẩn danh truyền `status=all\|pending` được. `nearby` chỉ loại `closed`. Hydrate ID từ AI và fallback dùng `find` không lọc. `findOne` trả cả quán chờ duyệt | **Đã sửa** (trùng D-04 của M13.0) |
| A8 | AI `collection.find({})` nạp mọi quán, kể cả closed/pending/quarantine | **Đã sửa** (AI #6) |
| A9 | Admin FE không gọi API validate, không có review queue, không hiển thị duplicate | **Đã sửa** (Admin FE #5) |
| A10 | Endpoint món ăn công khai (`GET /dishes`, `/restaurants/menu/all`, `/:id/menu`) không lọc theo trạng thái nhà hàng | **Chưa sửa** (ghi nhận, ngoài phần đã làm) |
| A11 | DTO vẫn bịa giá/giờ/SĐT mặc định (D-01 của M13.0) | **Không thuộc M13.3**, để M13.1 |

Ngoài ra: Web FE không cần sửa vì lọc phía server. Web có sẵn banner "closed" ở trang chi tiết, vẫn dùng được.

### 4.2 Admin FE (phiên 2)
- Route mới `/data-quality`, chỉ admin và super_admin (`ADMIN_ONLY_ROUTE_PREFIXES` + sidebar). Tab Preview và tab Hàng chờ duyệt (`?tab=review`).
- Preview: tệp ≤ 2 MB, timeout 60 giây, thẻ tổng kết, lọc theo quyết định, lỗi theo trường, duplicate exact/suspected.
- Review queue: phân trang, duyệt/từ chối (từ chối bắt buộc note), lịch sử duyệt.
- `status=all` ở Restaurants, Menu, Dashboard, AI Insights (hai trang sau không có trong kế hoạch cũ nhưng sẽ đếm thiếu sau khi merge BE #50).
- Trang Restaurants: badge, bộ lọc "Cần duyệt / Chờ duyệt", quán `pending` hiện "Chờ duyệt" và không có nút bật/tắt, xem lịch sử duyệt trong modal chi tiết (cho quán đã rời hàng chờ).

### 4.3 Backend (phiên 2)
- Phát hiện: Express giới hạn body JSON 100 KB nên preview lớn bị **413**, dù DTO nhận `rawContent` 2 MiB. Sửa bằng commit `9e0fcaf` trên BE #50: giới hạn 3 MB cho JSON/urlencoded, áp dụng cho **mọi route core-service**.

## 5. Chưa hoàn thành

- E2E trên commit cuối `85f0ed4` (xem mục 10).
- CI AI #6 đỏ (mục 13).
- Chuyển 3 PR code từ draft sang ready; review; merge.
- A10: endpoint món công khai chưa lọc theo trạng thái nhà hàng (ngoài phạm vi đã làm).
- A11 / D-01 (DTO tự điền giá, giờ, SĐT mặc định): thuộc M13.1.

## 6. File / module đã thay đổi

**Admin FE** (14 file): mới `src/app/data-quality/page.tsx`, `src/modules/data-quality/{PreviewPanel,ReviewQueuePanel,ReviewHistoryModal}.tsx`, `src/shared/lib/data-quality.ts`, `src/shared/lib/__tests__/data-quality.test.ts`; sửa `src/app/{page,restaurants/page,menu/page,ai-insights/page}.tsx`, `src/shared/components/layout/AdminLayout.tsx`, `src/shared/lib/auth.ts`, `src/shared/lib/__tests__/auth.test.ts`, `tsconfig.test.json`. Không xoá file.

**BE phiên 2:** mới `apps/core-service/src/http-body-limit.ts` + `.spec.ts`; sửa `apps/core-service/src/main.ts`.

**BE phiên 1 (`ac1aacf`):** mới `restaurant-visibility.ts`, `auth/optional-jwt-auth.guard.ts`, `ingestion.duplicate-review.ts`, 2 DTO review, 2 spec; sửa service/controller/module/schema nhà hàng và `libs/shared/src/ingestion/*`.

**AI:** sửa `app/db/mongo.py`, mới `tests/test_verified_data_only.py`.

## 7. API và database

**API (đều tương thích ngược; key cũ của response giữ nguyên):**

| Endpoint | Quyền | Thay đổi |
|---|---|---|
| `POST /restaurants/data-quality/validate` | admin, super_admin | Thêm `recordDecisions[]`, `decisionSummary`, `duplicateLookup`, `dataQualitySummary.duplicateCandidates.suspectedCount`. Vẫn chạy khô, chỉ đọc DB |
| `GET /restaurants` | công khai | Mặc định chỉ trả quán công khai. `status=all\|closed\|pending` chỉ có tác dụng với admin đã xác thực |
| `GET /restaurants/:id` | công khai | Quán pending, đang review hoặc bị từ chối trả 404, trừ admin và chính owner. Quán `closed` thường vẫn xem được |
| `GET /restaurants/nearby`, recommended, weather, chat, food-recommendations | công khai | Áp quy tắc hiển thị |
| `GET /restaurants/admin/review-queue?page&limit` | admin | **Mới**. Gồm quán `requiresManualReview` hoặc `pending`. Trả giá trị thô, không bịa |
| `PATCH /restaurants/:id/review` `{decision:'approve'\|'reject', note?}` | admin | **Mới**. Bắt buộc có note khi reject. Ghi AuditLog trước, ghi lỗi thì không áp dụng quyết định |
| `GET /restaurants/:id/review-history` | admin | **Mới**. Đọc từ AuditLog |

Quy tắc quyết định (`REVIEW_REQUIRED_WARNING_CODES`):
- `rejected`: lỗi normalizer (thiếu tên, thiếu ID nguồn, sai rating…) hoặc lặp chính xác một bản ghi trước trong cùng batch.
- `review_required`: quarantine theo trạng thái nguồn, `MISSING_ADDRESS`, `INCOMPLETE_ADDRESS`, `INVALID_OR_MISSING_COORDINATES`, `AMBIGUOUS_RATING_SCALE`, `INVALID_PRICE_RANGE`, trùng chính xác với quán trong DB nhưng khác ID nguồn, hoặc nghi trùng.
- `valid`: còn lại. Thiếu giá, ảnh, giờ, tags, SĐT chỉ ghi vào `missingOptionalFields`.
- Nghi trùng: tên giống nhau ≥ 0.7 (Dice, đã bỏ dấu) trong bán kính **150 m**, hoặc cùng SĐT (9 số cuối), hoặc cùng tên + địa chỉ sau khi bỏ dấu.
- Approve: `status=open`, `requiresManualReview=false`, `reviewStatus=approved`, xoá `quarantineReason`. Reject: `status=closed`, `reviewStatus=rejected`, `quarantineReason=REJECTED_BY_ADMIN`.

**Database:** chỉ thêm field tuỳ chọn `reviewStatus`, `reviewedAt`, `reviewedBy`, `reviewNote`. Collection `auditlogs` tự tạo khi ghi lần đầu. **Không migration, không backfill, không thêm index.** Rollback: revert commit. Không kết nối DB thật nào trong phiên.

## 8. Nghiệp vụ và quyết định đã thống nhất

Người dùng xác nhận trong phiên 2:
- Một route `/data-quality` có 2 tab.
- Sửa lỗi 100 KB bằng commit trên nhánh BE #50.
- Kiểm tra E2E bằng MongoDB local trong Docker.

Quyết định kỹ thuật:
- Không thêm import qua API; giữ pipeline CLI (ledger, rollback).
- Role lấy từ JwtStrategy (kiểm tra DB), không tin payload token.
- Ghi audit trước khi cập nhật nhà hàng; ghi audit lỗi thì từ chối quyết định.
- Quán `closed` thường vẫn xem được theo ID, chỉ ẩn khỏi danh sách.
- Quán do owner tạo vào `pending` chờ duyệt (thay đổi nghiệp vụ, **cần xác nhận khi review**).

## 9. Hiển thị công khai (tóm tắt)

`status ∈ {open, null}` AND `requiresManualReview ≠ true` AND `reviewStatus ≠ 'rejected'`. BE: `restaurant-visibility.ts`. AI: `PUBLIC_RESTAURANT_QUERY`.

## 10. Kết quả kiểm thử

| Hạng mục | Kết quả | Áp dụng cho |
|---|---|---|
| Admin FE `npm test` | 33/33 pass (main: 17/17) | `85f0ed4` |
| Admin FE `npx tsc --noEmit` | sạch | `85f0ed4` |
| Admin FE `npm run lint` | 0 lỗi, 11 warning (main cũng 11) | `85f0ed4` |
| Admin FE `npm run build` | thành công | `85f0ed4` |
| Admin FE CI + Vercel preview | pass | PR #5 |
| BE `npx jest apps libs` | 51 suites / 457 tests pass | `9e0fcaf` |
| BE `npx tsc --noEmit` | chỉ lỗi cũ trong 7 file spec | `9e0fcaf` |
| BE CI | pass | PR #50 |
| API E2E (core local + Mongo Docker) | 35/35 pass | mã BE bằng `9e0fcaf`, trước khi commit |
| UI E2E (Edge headless) | 24/24 pass | Admin FE **trước** thay đổi cuối |
| AI unittest local | 43 OK (phiên 1, **không chạy lại**) | `bdc21f8` |
| AI CI | **FAIL**: 20 failures, 2 errors / 33 test ở bước contract; smoke test cũng fail | PR #6 |

**Chưa kiểm chứng:**
- Thay đổi cuối của trang Restaurants (pill "Chờ duyệt", lọc "Đang mở cửa" loại pending, nút bị khoá trong modal): chỉ qua tsc/lint/build. Hai check UI đã viết thêm nhưng lần chạy bị ngắt; lần chạy lại bị công cụ chặn quyền vì bước reset xoá dữ liệu DB test.
- Gateway nginx, Docker stack đầy đủ, MongoDB Atlas, hiệu năng với 5000 bản ghi, phân trang hàng chờ nhiều hơn 1 trang trên UI, web người dùng và mobile.
- Không có component test tự động cho React.

Lỗi cũ trên main (không sửa): 4 suite legacy trong `src/` của BE (ghi nhận ở phiên 1, không chạy lại); lỗi tsc ở 7 file spec BE.

## 11. Branch, commit, PR

| Repo | Branch | Commit | PR |
|---|---|---|---|
| Admin FE | `feat/m13-3-admin-data-quality` | `85f0ed4` | [#5](https://github.com/maanxx/KLTN-123-GastroWise-Admin-FE/pull/5) |
| BE | `feat/m13-3-admin-data-quality` | `9e0fcaf` (sau `ac1aacf`) | [#50](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/50) |
| AI | `feat/m13-3-ai-verified-data-only` | `bdc21f8` | [#6](https://github.com/thienthiencute/KLTN-123-GastroWise-AI/pull/6) |
| Docs (M13.0) | `docs/m13-product-gap-audit` | `8258316` | [#4](https://github.com/thienthiencute/KLTN-123-GastroWise-Docs/pull/4) |
| Docs (handoff) | `docs/m13-3-session-handoff` | xem PR | [#5](https://github.com/thienthiencute/KLTN-123-GastroWise-Docs/pull/5) |

## 12. Review và merge

Cả 5 PR đang mở, **chưa merge, chưa có review**. Admin FE #5, BE #50, AI #6 là draft. Docs #4, #5 không phải draft.

## 13. Lỗi tồn tại và rủi ro

1. **CI AI #6 đỏ.** Mọi request trả 500: `fastapi/telemetry/_asgi.py` gọi `_logs.get_logger(...)` → `TypeError`. `requirements.txt` không ghim phiên bản. Lần chạy xanh trên main (2026-12-02) cài `fastapi 0.165.0` + `opentelemetry-api 1.45.3`; lần chạy đỏ của PR cài `0.165.1` + `1.46.0`. Diff của PR chỉ đụng `app/db/mongo.py` và một file test, nên nhiều khả năng do lệch dependency (chưa tái hiện trên main, chưa xác định gói nào gây ra). Image Docker build mới có thể gặp cùng lỗi.
2. **Bảo mật:** URL `origin` của clone local BE, FE, Admin-FE, Mobile, AI chứa token GitHub dạng plaintext (Docs thì không). Nên thu hồi token và dùng `gh auth`. Token không được ghi vào tài liệu nào.
3. Admin FE chỉ tải 100 quán đầu; bộ lọc "Cần duyệt" ở trang Restaurants chỉ lọc trong số đó. Hàng chờ duyệt thì phân trang đầy đủ.
4. Owner trong Admin portal chỉ thấy quán công khai trong danh sách; quán chờ duyệt của họ không hiện.
5. Nút "Mở cửa lại" không gỡ `requiresManualReview`; phải duyệt qua trang Chất lượng dữ liệu.
6. UI vẫn hiển thị giá trị mặc định tự điền (giờ, giá, tag, điểm) cho quán thiếu dữ liệu: thuộc M13.1.
7. Preview: tra cứu nearby giới hạn 20 tài liệu mỗi bản ghi (`duplicateLookup.truncated`).
8. A10: món của quán bị ẩn vẫn lộ qua endpoint món.

## 14. Phụ thuộc giữa repository

- Admin FE #5 gọi các API mới của BE #50. Khi chỉ merge Admin FE: trang `/data-quality` sẽ lỗi cho đến khi BE #50 được deploy; `status=all` đã được DTO trên BE main chấp nhận (đã đọc mã; chưa chạy thử với BE main).
- BE #50 merge trước Admin FE thì danh sách admin mất quán closed/pending.
- AI #6 độc lập về chức năng, nhưng cần CI xanh.

## 15. Thứ tự triển khai

1. Merge Admin FE #5. 2. Merge BE #50 ngay sau đó. 3. AI #6 khi CI xanh. Rollback: revert commit; không có migration.

## 16. Tuyệt đối không

- Không merge PR khi chưa được người dùng cho phép. Không push thẳng `main`.
- Không kết nối MongoDB Atlas production. Không migration/import trên DB thật.
- Không làm lại phần đã có trong #5, #50, #6; muốn sửa thì commit tiếp lên đúng nhánh.
- Không gộp M13.1 vào M13.3.
- Không chuyển nhánh các clone chính của người dùng; dùng worktree.
- Không ghi PASS khi chưa chạy test.

## 17. Phiên tiếp theo

1. Đọc file này từ branch `docs/m13-3-session-handoff` (nếu Docs #5 chưa merge).
2. Kiểm tra PR: Admin FE #5, BE #50, AI #6, Docs #4, #5 (review, CI, commit mới).
3. Worktree đã có sẵn trong thư mục `GastroWise/`: `wt-admin-m13-3`, `wt-be-m13-3` (`node_modules` là symlink sang clone BE chính), `wt-docs-m13-3`. Kiểm tra bằng `git worktree list`.
4. **Việc 1:** sửa CI AI. Tái hiện bằng venv sạch, xác định gói gây lỗi, ghim phiên bản. Hỏi người dùng nên đặt commit vào #6 hay PR riêng.
5. **Việc 2:** chạy lại E2E trên `85f0ed4`. Script và screenshot ở `GastroWise/m13-3-e2e/` (chỉ có local, không commit).
   - Mongo: container `gw-m13-3-e2e-mongo` (đã dừng), `127.0.0.1:27117`, DB `gw_m13_3_e2e`. Chạy lại bằng `docker start`.
   - Core: port 3101, env `CORE_MONGODB_URI`, `CORE_DB_NAME`, `JWT_SECRET`, `AUTH_ENCRYPTION_KEY` (32 byte base64), `GOOGLE_CLIENT_ID/SECRET` giá trị giả.
   - Admin FE: `NEXT_PUBLIC_API_URL=http://127.0.0.1:3101/api/v1`, port 3102.
   - Cần tạo lại 3 tài khoản test (superadmin, admin, owner `@e2e.local`) nếu DB trống, và file token cho script. Các script đang trỏ đường dẫn scratchpad cũ, phải sửa đường dẫn. UI script cần `playwright-core` và Microsoft Edge.
   - `reset-seed.sh` **xoá** collection `restaurants` và `auditlogs` của DB test: xin phép người dùng trước khi chạy.
6. **Việc 3:** khi đủ điều kiện và người dùng đồng ý, chuyển PR sang ready.

## 18. Câu hỏi cần người dùng xác nhận

- Chấp nhận quán owner tạo vào `pending` chờ duyệt?
- Chấp nhận giới hạn body 3 MB cho mọi route core-service, hay chỉ route preview?
- Sửa CI AI trong #6 hay PR riêng?
- Cho phép chạy lại E2E (có bước xoá dữ liệu DB test local)?
- Owner có cần thấy quán chờ duyệt của mình trong Admin portal không?

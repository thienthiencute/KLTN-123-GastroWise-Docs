# GastroWise — Bàn giao phiên làm việc

Cập nhật: 2026-12-05 · Milestone: **M13.3 — Admin Data Quality & Duplicate Detection Integration**
Trạng thái M13.3: **ĐANG DỞ (khoảng 60%)**. Backend và AI xong, đã test, đang ở PR draft. **Admin FE chưa bắt đầu.**

Đọc file này trước. Đọc thêm khi cần:
- Báo cáo M13.0 (35 phát hiện, roadmap M13.1–M13.9): `docs/audits/M13.0-PRODUCT-GAP-ANALYSIS.md`, nằm trong PR [Docs #4](https://github.com/thienthiencute/KLTN-123-GastroWise-Docs/pull/4), chưa merge.
- Nhật ký phiên: `docs/session-logs/2026-12-05-M13.3.md`.

---

## 1. Kiến trúc hiện tại (tóm tắt)

| Thành phần | Repo | Công nghệ | Ghi chú |
|---|---|---|---|
| Core API | `maanxx/KLTN-123-GastroWise-BE`, `apps/core-service` | NestJS + Mongoose (MongoDB) | Nhà hàng, món, review, auth (JWT + RolesGuard), data-quality |
| Planning API | cùng repo, `apps/planning-service` | NestJS | Lịch trình |
| Thư viện chung | cùng repo, `libs/shared` | TS | `ingestion/` (pipeline nhập dữ liệu: ledger, rollback, dedup), `utils/` |
| Admin portal | `maanxx/KLTN-123-GastroWise-Admin-FE` | Next.js 15, React 19 | Role: `super_admin`, `admin`, `owner` |
| Web người dùng | `maanxx/KLTN-123-GastroWise-FE` | Next.js 14 | |
| Mobile | `maanxx/KLTN-123-GastroWise-Mobile` | Expo | |
| AI | `thienthiencute/KLTN-123-GastroWise-AI` | FastAPI, pandas, sklearn | Đọc thẳng collection `restaurants` từ Mongo |
| Docs | `thienthiencute/KLTN-123-GastroWise-Docs` | Markdown | |

Tất cả client đi qua gateway `/api/v1`. `RolesGuard`: `super_admin` đi được mọi route `@Roles('admin')`.

Luồng dữ liệu nhà hàng: Raw JSON/JSONL → `evaluateRestaurantDataQuality` (parse, validate, normalize, dedup trong batch) → **preview qua API** `POST /restaurants/data-quality/validate` (admin, chạy khô) → **import bằng CLI** `runRestaurantIngestionPipeline` (`scripts/ingestion/ingest.ts`: batch ledger, idempotent, rollback). Không có import qua API, và M13.3 không thêm.

## 2. M13.3: đã làm gì

### 2.1 Kết quả audit (đã kiểm chứng trên `origin/main`)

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
| A9 | Admin FE không gọi API validate, không có review queue, không hiển thị duplicate | **CHƯA LÀM** |
| A10 | Endpoint món ăn công khai (`GET /dishes`, `/restaurants/menu/all`, `/:id/menu`) không lọc theo trạng thái nhà hàng | **Chưa sửa** (ghi nhận, ngoài phần đã làm) |
| A11 | DTO vẫn bịa giá/giờ/SĐT mặc định (D-01 của M13.0) | **Không thuộc M13.3**, để M13.1 |

Ngoài ra: Web FE không cần sửa vì lọc phía server. Web có sẵn banner "closed" ở trang chi tiết, vẫn dùng được.

### 2.2 Backend: PR draft [maanxx/KLTN-123-GastroWise-BE#50](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/50)

Nhánh `feat/m13-3-admin-data-quality` · commit `ac1aacf` · base `main@b7b16c4`.

File mới:
- `apps/core-service/src/restaurants/restaurant-visibility.ts`: **quy tắc hiển thị công khai duy nhất**: `status ∈ {open, null}` AND `requiresManualReview ≠ true` AND `reviewStatus ≠ 'rejected'`.
- `apps/core-service/src/auth/optional-jwt-auth.guard.ts`: chạy JwtStrategy đầy đủ (gồm kiểm tra tài khoản trong DB) nếu có token. Không bao giờ chặn request.
- `libs/shared/src/ingestion/ingestion.duplicate-review.ts`: so khớp chính xác/nghi ngờ và quyết định cho từng bản ghi (hàm thuần).
- `dto/review-restaurant.dto.ts`, `dto/query-review-queue.dto.ts`, cùng 2 file spec mới.

File sửa: `restaurants.service.ts`, `restaurants.controller.ts`, `restaurants.module.ts`, `schemas/restaurant.schema.ts`, `ingestion.{normalizer,data-quality,types,pipeline}.ts`, `ingestion/index.ts`, `restaurants-dish-api.spec.ts` (cập nhật 1 assertion).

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

### 2.3 AI: PR draft [thienthiencute/KLTN-123-GastroWise-AI#6](https://github.com/thienthiencute/KLTN-123-GastroWise-AI/pull/6)

Nhánh `feat/m13-3-ai-verified-data-only` · commit `bdc21f8` · base `main@3f56549`.
`app/db/mongo.py`: `PUBLIC_RESTAURANT_QUERY` (giống quy tắc BE) dùng trong `collection.find`. Python lọc lại lần nữa trong `normalize_and_validate_documents`. Summary có thêm `unverified_skipped`. Test mới: `tests/test_verified_data_only.py`.

### 2.4 Docs

- [Docs #4](https://github.com/thienthiencute/KLTN-123-GastroWise-Docs/pull/4): publish báo cáo M13.0 (nhánh `docs/m13-product-gap-audit`, commit `8258316`). **Đã push và mở PR trong phiên này.** M13.0 coi như đóng khi PR được review và merge.
- PR Docs chứa file này: xem nhật ký phiên.

## 3. Kết quả test thực tế (2026-12-05, máy local, không có DB thật)

| Lệnh | Kết quả |
|---|---|
| BE baseline `npx jest apps libs` (trước khi sửa) | 48 suites / 393 tests pass |
| BE `npx jest apps libs` (sau khi sửa) | **50 suites / 454 tests pass** |
| BE `npx jest` toàn bộ | 4 suite trong thư mục legacy `src/` ở gốc **đã fail sẵn trên main** (10 tests). Không liên quan, không sửa |
| BE `npx tsc --noEmit` | Không có lỗi mới. Các lỗi có sẵn nằm trong 7 file spec không liên quan |
| AI `python -m unittest test_hybrid_recommendation test_m7_recommender_quality test_routing_contract evaluation.tests.test_evaluation_metrics tests.test_mongo_data_readiness tests.test_verified_data_only` | **43 tests OK** |
| Admin FE, Web FE, Mobile | **Không chạy**, không có thay đổi |

**Chưa kiểm chứng:** `$geoWithin`/`$centerSphere` với MongoDB thật (test dùng mock), Docker stack, UI, hiệu năng preview với 5000 bản ghi.

## 4. Việc chưa hoàn thành (theo đúng phạm vi M13.3, không phải task mới)

1. **Admin FE** (`maanxx/KLTN-123-GastroWise-Admin-FE`). Nhánh local `feat/m13-3-admin-data-quality` đã tạo từ `origin/main@f34a36a`, **chưa có commit, chưa push**. Cần làm:
   - Trang preview (chỉ admin): tải JSON/JSONL, gọi `POST /restaurants/data-quality/validate`, hiển thị `decisionSummary`, bảng `recordDecisions` lọc theo decision, `fieldIssues` theo từng trường, `duplicateMatches` (exact/suspected, tên, địa chỉ, khoảng cách, độ giống).
   - Tab review queue: `GET /restaurants/admin/review-queue`, nút duyệt/từ chối (`PATCH /:id/review`, bắt buộc note khi từ chối), xem lịch sử (`GET /:id/review-history`).
   - `src/app/restaurants/page.tsx` và `src/app/menu/page.tsx`: gửi `status: 'all'` khi gọi `GET /restaurants`. **Bắt buộc trước khi merge BE #50**, nếu không danh sách admin sẽ mất các quán closed/pending. Hiển thị badge "Cần duyệt" khi `requiresManualReview`.
   - Thêm route vào `ADMIN_ONLY_ROUTE_PREFIXES` (`src/shared/lib/auth.ts`) và sidebar `adminOnly`.
   - Test: `npm test` (node --test cho `src/shared/lib/__tests__`). Nên tách helper thuần ra `src/shared/lib/` để test được.
2. Chuyển BE #50 và AI #6 từ draft sang ready sau khi có PR Admin FE.
3. Cập nhật PR Docs và nhật ký phiên với link PR Admin FE.

## 5. Rủi ro và lỗi còn tồn tại

- **Thứ tự merge:** Admin FE (gửi `status=all`) → BE #50. AI #6 độc lập.
- **Thay đổi nghiệp vụ cần người dùng xác nhận khi review PR:** quán do owner tạo giờ vào trạng thái `pending` chờ duyệt. Danh sách công khai ẩn mọi quán `closed` (trước đây nearby vẫn hiện quán pending, list hiện mọi trạng thái).
- Owner trong Admin portal giờ chỉ thấy quán công khai trong `GET /restaurants`. Quán chờ duyệt của chính họ chỉ xem được qua `GET /:id`.
- Admin dùng nút "Mở cửa lại" (`PATCH status`) với quán đang review thì quán **vẫn bị ẩn**, vì `requiresManualReview` vẫn true. Phải dùng endpoint review.
- Preview: tra cứu nearby giới hạn 20 tài liệu cho mỗi bản ghi. Vượt giới hạn thì `duplicateLookup.truncated=true`.
- A10: món của quán bị ẩn vẫn lộ qua các endpoint món.
- **Bảo mật:** `origin` của các repo code ở máy local chứa personal access token dạng plaintext trong URL. Nên thu hồi token đó và chuyển sang `gh auth` (credential helper). Token không được ghi vào bất kỳ tài liệu nào.

## 6. Quyết định kỹ thuật

- Không thêm import qua API. Giữ pipeline CLI hiện có (ledger, rollback). Preview là cổng kiểm tra trước khi import. Hàng chờ duyệt xử lý các quán đã vào DB với cờ review.
- Pipeline import **không** đổi hành vi, trừ `INVALID_PRICE_RANGE` (giá rác bị xoá thay vì lưu nguyên).
- Dùng lại `fetchTargetedMatchingRestaurants` của pipeline (đã export) để preview và import khớp cùng một kiểu.
- Role lấy từ JwtStrategy (có kiểm tra DB), không tin `role` trong payload token.
- Ghi audit trước khi cập nhật nhà hàng. Ghi audit lỗi thì từ chối quyết định. Cập nhật lỗi thì xoá entry audit.
- Quán `closed` thường vẫn xem được theo ID (favorites, lịch trình cũ), chỉ bị ẩn khỏi danh sách.
- Không format lại các file vốn chưa chuẩn prettier trên main, để diff gọn.

## 7. Không được làm

- Không merge PR nào. Không push thẳng lên `main`.
- Không kết nối MongoDB Atlas production. Không chạy migration hay import trên DB thật.
- Không làm lại phần BE/AI đã có trong #50/#6. Muốn sửa thì commit tiếp lên đúng nhánh đó.
- Không gộp M13.1 (bỏ dữ liệu bịa trong DTO) vào M13.3.
- Không chuyển nhánh làm việc của người dùng. Các clone local đang ở feature branch cũ (BE `feature/phase-2-3-1-auth-hardening`, Admin-FE/Mobile `feat/phase-2-2-rbac-alignment`, Docs `docs/m13-product-gap-audit`). Dùng `git worktree` từ `origin/main` hoặc từ nhánh M13.3.
- Không ghi PASS khi chưa chạy test.

## 8. Phiên tiếp theo bắt đầu từ đâu

1. `git fetch` ở BE, Admin-FE, AI, Docs. Xác nhận PR #50 (BE), #6 (AI), Docs #4 và PR Docs của phiên này vẫn mở và chưa có review yêu cầu sửa.
2. Tạo worktree Admin FE: `git -C KLTN-123-GastroWise-Admin-FE worktree add <dir> feat/m13-3-admin-data-quality`. Nhánh local đã có, trỏ vào `f34a36a`. Thư mục worktree cũ nằm trong scratchpad và có thể đã mất; nếu Git báo worktree cũ, chạy `git worktree prune`.
3. Làm mục 4.1. Chạy `npm test`, `npx tsc --noEmit`, `npm run lint`, rồi commit `[feat]: thien implement admin data quality integration`, push, tạo PR và ghi thứ tự phụ thuộc Admin FE → BE.
4. Cập nhật PR BE #50 và AI #6 sang ready. Cập nhật file này và nhật ký phiên.

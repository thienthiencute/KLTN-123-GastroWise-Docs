# GastroWise — Bàn giao phiên làm việc

Cập nhật: 2026-12-05 (cuối phiên 4) · Milestone: **M13.3 — Admin Data Quality & Duplicate Detection Integration**
Đánh giá chung: **PASS WITH CONDITIONS**. Admin FE #5 và BE #50 **đã merge** vào `main` (người dùng merge). Còn AI #6: draft, CI đỏ (**BLOCKED**).

| Phần | Đánh giá | Còn thiếu |
|---|---|---|
| Admin FE (#5) | **PASS, đã merge**: 2026-12-05 16:15 UTC, merge commit `ae89789` (cây mã bằng `4299161`), CI `main` xanh | Không |
| Backend (#50) | **PASS WITH CONDITIONS, đã merge**: 2026-12-05 16:33 UTC, merge commit `ab5daaf` (cây mã bằng `db86458`), CI `main` xanh | Các thay đổi hành vi ở mục 18 chưa được người dùng xác nhận bằng lời (PR đã merge). Chưa kiểm chứng deploy |
| AI (#6) | **BLOCKED** | CI đỏ do dependency; sửa bằng PR riêng (mục 17) |

Trạng thái trên GitHub là nguồn đúng nhất. Hãy kiểm tra lại PR trước khi tin file này. Nhật ký: `docs/session-logs/2026-12-05-M13.3.md`. Báo cáo M13.0 (35 phát hiện, roadmap M13.1–M13.9): `docs/audits/M13.0-PRODUCT-GAP-ANALYSIS.md` trong [Docs #4](https://github.com/thienthiencute/KLTN-123-GastroWise-Docs/pull/4).

**Lưu ý đánh số:** trong roadmap M13.0, "M13.3" là bộ dữ liệu đánh giá. Việc đang gọi là M13.3 ở đây gần với M13.9, kèm một phần M13.1 (quy tắc hiển thị) và M13.2 (AI lọc trạng thái). Bộ dữ liệu đánh giá chưa làm.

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
| A7 | `GET /restaurants` không lọc status mặc định. Ẩn danh truyền `status=all\|pending` được. `nearby` chỉ loại `closed`. Hydrate ID từ AI và fallback dùng `find` không lọc. `findOne` trả cả quán chờ duyệt | **Đã sửa cho API công khai của core** (D-04 của M13.0). Endpoint nội bộ cho planning chưa lọc: xem A12 |
| A8 | AI `collection.find({})` nạp mọi quán, kể cả closed/pending/quarantine | **Đã sửa** (AI #6) |
| A9 | Admin FE không gọi API validate, không có review queue, không hiển thị duplicate | **Đã sửa** (Admin FE #5) |
| A10 | Endpoint món ăn công khai (`GET /dishes`, `/restaurants/menu/all`, `/:id/menu`) không lọc theo trạng thái nhà hàng | **Chưa sửa** (ghi nhận, ngoài phần đã làm) |
| A11 | DTO vẫn bịa giá/giờ/SĐT mặc định (D-01 của M13.0) | **Không thuộc M13.3**, để M13.1 |
| A12 | `GET /internal/restaurants/candidates` và `/internal/restaurants/:id` không lọc trạng thái, nên planning-service vẫn nhận được quán closed, pending, cách ly (I-01) | **Đã sửa** phiên 4 (BE `db86458`): cả hai endpoint áp quy tắc hiển thị công khai; `:id` trả 404 cho quán không công khai |
| A13 | Form thêm quán của Admin gửi cứng `diemTrungBinh: 5.0` (có sẵn trên `main`) | **Chưa sửa**, đề xuất gộp M13.1 |
| A14 | Form sửa quán `pending` hiện "Đang mở cửa" và cho chọn `open` | **Đã sửa** phiên 3 (Admin FE `4299161`) |

Ngoài ra: Web FE không cần sửa vì lọc phía server. Web có sẵn banner "closed" ở trang chi tiết, vẫn dùng được.

### 4.2 Admin FE (phiên 2)
- Route mới `/data-quality`, chỉ admin và super_admin (`ADMIN_ONLY_ROUTE_PREFIXES` + sidebar). Tab Preview và tab Hàng chờ duyệt (`?tab=review`).
- Preview: tệp ≤ 2 MB, timeout 60 giây, thẻ tổng kết, lọc theo quyết định, lỗi theo trường, duplicate exact/suspected.
- Review queue: phân trang, duyệt/từ chối (từ chối bắt buộc note), lịch sử duyệt.
- `status=all` ở Restaurants, Menu, Dashboard, AI Insights (hai trang sau không có trong kế hoạch cũ nhưng sẽ đếm thiếu sau khi merge BE #50).
- Trang Restaurants: badge, bộ lọc "Cần duyệt / Chờ duyệt", quán `pending` hiện "Chờ duyệt" và không có nút bật/tắt, xem lịch sử duyệt trong modal chi tiết (cho quán đã rời hàng chờ).
- Phiên 3: form sửa quán `pending` hiện nhãn chỉ đọc "Chờ duyệt (đổi qua luồng duyệt)" và không gửi `status`. Helper `isStatusLockedForReview`, `buildEditableStatusPayload` + 2 unit test.

### 4.3 Backend (phiên 2)
- Phát hiện: Express giới hạn body JSON 100 KB nên preview lớn bị **413**, dù DTO nhận `rawContent` 2 MiB. Sửa bằng commit `9e0fcaf` trên BE #50: giới hạn 3 MB cho JSON/urlencoded, áp dụng cho **mọi route core-service**.

## 5. Chưa hoàn thành

- CI AI #6 đỏ (mục 13). Sửa bằng PR riêng, sau đó cập nhật và merge #6. Cho đến khi đó, AI service trên `main` vẫn nạp cả quán chưa xác minh (A8 chưa lên `main`).
- Chưa kiểm chứng deploy thực tế của Admin FE (Vercel) và BE sau khi merge.
- A10: endpoint món công khai chưa lọc theo trạng thái nhà hàng.
- A11, A13 (giá trị tự điền / điểm 5.0): thuộc M13.1.
- M13.1 còn lại: DTO không bịa dữ liệu, xử lý giá thiếu, fallback trung thực, lịch trình.
- M13.2, bộ dữ liệu đánh giá, M13.4–M13.8 theo roadmap.

## 6. File / module đã thay đổi

**Admin FE** (14 file, +1479/−17 so với `main`; BE 20 file, +2551/−38): mới `src/app/data-quality/page.tsx`, `src/modules/data-quality/{PreviewPanel,ReviewQueuePanel,ReviewHistoryModal}.tsx`, `src/shared/lib/data-quality.ts`, `src/shared/lib/__tests__/data-quality.test.ts`; sửa `src/app/{page,restaurants/page,menu/page,ai-insights/page}.tsx`, `src/shared/components/layout/AdminLayout.tsx`, `src/shared/lib/auth.ts`, `src/shared/lib/__tests__/auth.test.ts`, `tsconfig.test.json`. Không xoá file.

**BE phiên 4 (`db86458`):** sửa `apps/core-service/src/internal/internal-restaurants.controller.ts`; mới `internal-restaurants.controller.spec.ts` (12 test).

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
| `GET /internal/restaurants/candidates` | nội bộ (planning) | Áp quy tắc hiển thị, kể cả cùng `$near` (giữ ở cấp ngoài, không dùng `$and`) |
| `GET /internal/restaurants/:id` | nội bộ (planning, chỉ dùng cho "thêm điểm dừng") | Quán closed, pending, bị cờ hoặc bị từ chối trả 404. Planning đã đổi 404 thành "không tìm thấy" nên không cần sửa. Điểm dừng đã lưu là bản chụp, không bị ảnh hưởng |

Quy tắc quyết định (`REVIEW_REQUIRED_WARNING_CODES`):
- `rejected`: lỗi normalizer (thiếu tên, thiếu ID nguồn, sai rating…) hoặc lặp chính xác một bản ghi trước trong cùng batch.
- `review_required`: quarantine theo trạng thái nguồn, `MISSING_ADDRESS`, `INCOMPLETE_ADDRESS`, `INVALID_OR_MISSING_COORDINATES`, `AMBIGUOUS_RATING_SCALE`, `INVALID_PRICE_RANGE`, trùng chính xác với quán trong DB nhưng khác ID nguồn, hoặc nghi trùng.
- `valid`: còn lại. Thiếu giá, ảnh, giờ, tags, SĐT chỉ ghi vào `missingOptionalFields`.
- Nghi trùng: tên giống nhau ≥ 0.7 (Dice, đã bỏ dấu) trong bán kính **150 m**, hoặc cùng SĐT (9 số cuối), hoặc cùng tên + địa chỉ sau khi bỏ dấu.
- Approve: `status=open`, `requiresManualReview=false`, `reviewStatus=approved`, xoá `quarantineReason`. Reject: `status=closed`, `reviewStatus=rejected`, `quarantineReason=REJECTED_BY_ADMIN`.

**Database:** chỉ thêm field tuỳ chọn `reviewStatus`, `reviewedAt`, `reviewedBy`, `reviewNote`. Collection `auditlogs` tự tạo khi ghi lần đầu. **Không migration, không backfill, không thêm index.** Rollback: revert commit. Không kết nối DB thật nào trong phiên.

## 8. Nghiệp vụ và quyết định đã thống nhất

Phiên 3: người dùng xác nhận kế hoạch Admin FE M13.3, yêu cầu "nếu phát hiện vấn đề ngoài phạm vi hoặc cần thay đổi nghiệp vụ, dừng lại và hỏi". Vì phần này đã có sẵn ở PR #5, phiên 3 dùng tiếp worktree, branch, PR đó thay vì tạo bản trùng.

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
- Quán `pending` chỉ đổi trạng thái qua luồng duyệt (bảng, modal chi tiết, form sửa). Quán bị cờ nhưng `status` là `open`/`closed` vẫn đổi được trạng thái; việc này không gỡ cờ duyệt.

## 9. Hiển thị công khai (tóm tắt)

`status ∈ {open, null}` AND `requiresManualReview ≠ true` AND `reviewStatus ≠ 'rejected'`. BE: `restaurant-visibility.ts`. AI: `PUBLIC_RESTAURANT_QUERY`.

## 10. Kết quả kiểm thử

**Phiên 4, sau khi sửa A12 (BE `db86458`, Admin FE `4299161`), DB mới trong container `gw-m13-3-e2e-mongo`:**

| Hạng mục | Kết quả |
|---|---|
| BE `npx jest apps libs` | 52 suites / 469 tests pass (trước: 51 / 457) |
| Spec mới chạy với controller cũ | 9/12 fail (xác nhận test bắt được lỗi) |
| BE `npx tsc -p tsconfig.build.json --noEmit` | sạch |
| BE `npx tsc --noEmit` | chỉ lỗi cũ trong 7 file spec |
| ESLint | spec mới sạch; controller giữ nguyên số lỗi cũ (10) |
| Endpoint nội bộ với MongoDB thật (`gw_m13_3_s4_internal`) | 15/15 pass |
| API E2E (`gw_m13_3_s4_api2`) | 35/35 pass |
| UI E2E (`gw_m13_3_s4_ui2`) | 26/26 pass |
| E2E form sửa | 5/5 pass |
| CI BE #50 | xanh (`db86458`) |
| CI `main` sau merge | BE `ab5daaf` xanh; Admin FE `ae89789` xanh |

**Chạy lại trong phiên 4, trước khi sửa (không đổi mã, Admin FE `4299161` + BE `9e0fcaf`):**

| Hạng mục | Kết quả |
|---|---|
| Admin FE `npm test` | 35/35 pass (11 suite) |
| Admin FE `npx tsc --noEmit` | sạch (exit 0) |
| Admin FE `npm run lint` | 0 lỗi, 11 warning (cũ) |
| Admin FE `npm run build` | thành công |
| API E2E (core local + MongoDB Docker, DB mới `gw_m13_3_s4_api`) | 35/35 pass |
| UI E2E (Edge headless, `next start`, DB mới `gw_m13_3_s4_ui`) | 26/26 pass |
| E2E form sửa quán chờ duyệt | 5/5 pass |

Ảnh `05-review-queue.png` từng cho thấy gạch chân sai tab. Đo lại: `aria-selected` đúng ngay khi bấm, màu và gạch chân đúng sau khoảng 1 giây; mở thẳng `?tab=review` cũng đúng. Ảnh bị chụp lúc hiệu ứng `transition-colors` đang chạy, không phải lỗi ứng dụng.

**Chạy trong phiên 3:**

| Hạng mục | Kết quả | Áp dụng cho |
|---|---|---|
| Admin FE `npm test` | 35/35 pass (11 suite) | `4299161` |
| Admin FE `npx tsc --noEmit` | sạch | `4299161` |
| Admin FE `npm run lint` | 0 lỗi, 11 warning | `4299161` |
| Admin FE `npm run build` | thành công | `4299161` |
| API E2E | 35/35 pass | BE `9e0fcaf`, core local + MongoDB Docker |
| UI E2E (Edge headless, `next start`) | 26/26 pass | mã bằng `4299161` (chạy trước khi commit) |
| E2E form sửa | 5/5 pass; trước khi sửa 1/3 (2 check fail, tái hiện A14) | như trên |
| CI Admin FE #5, BE #50 | xanh | `4299161`, `9e0fcaf` |
| CI AI #6 | **đỏ** (4 check fail) | `bdc21f8` |

**Từ phiên trước, không chạy lại:**

| Hạng mục | Kết quả | Áp dụng cho |
|---|---|---|
| BE `npx jest apps libs` | 51 suites / 457 tests pass (phiên 2) | `9e0fcaf` |
| BE `npx tsc --noEmit` | chỉ lỗi cũ trong 7 file spec (phiên 2) | `9e0fcaf` |
| AI unittest local | 43 OK (phiên 1) | `bdc21f8` |

**Chưa kiểm chứng:** deploy thực tế sau merge (Vercel Admin FE, BE); planning-service tạo lịch trình end-to-end với core mới (mới kiểm tra endpoint core mà planning gọi); gateway nginx và Docker stack đầy đủ; MongoDB Atlas; Admin FE chạy với BE `main` (kịch bản chỉ merge Admin FE); lịch trình/planning-service; web người dùng và mobile; hiệu năng với 5000 bản ghi; phân trang hàng chờ nhiều hơn 1 trang trên UI; không có component test React.

Lỗi cũ trên main (không sửa): 4 suite legacy trong `src/` của BE (ghi nhận phiên 1); lỗi tsc ở 7 file spec BE; 11 warning lint Admin FE.

## 11. Branch, commit, PR

| Repo | Branch | Commit | PR |
|---|---|---|---|
| Admin FE | `feat/m13-3-admin-data-quality` | `4299161` (sau `85f0ed4`), merge `ae89789` | [#5](https://github.com/maanxx/KLTN-123-GastroWise-Admin-FE/pull/5) **đã merge** |
| BE | `feat/m13-3-admin-data-quality` | `db86458` (sau `9e0fcaf`, `ac1aacf`), merge `ab5daaf` | [#50](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/50) **đã merge** |
| AI | `feat/m13-3-ai-verified-data-only` | `bdc21f8` | [#6](https://github.com/thienthiencute/KLTN-123-GastroWise-AI/pull/6) draft, CI đỏ |
| Docs (M13.0) | `docs/m13-product-gap-audit` | `8258316` | [#4](https://github.com/thienthiencute/KLTN-123-GastroWise-Docs/pull/4) mở |
| Docs (handoff) | `docs/m13-3-session-handoff` | xem PR (commit mới nhất trên nhánh) | [#5](https://github.com/thienthiencute/KLTN-123-GastroWise-Docs/pull/5) mở |

## 12. Review và merge

Kiểm tra cuối phiên 4 (2026-12-05): Admin FE #5 và BE #50 **đã merge** bởi tài khoản người dùng, không có review chính thức trên GitHub. CI `main` của cả hai xanh. AI #6 draft, 4 check đỏ. Docs #4, #5 mở. FE và Mobile không có PR mở.

`origin/main`: BE `ab5daaf`, Admin FE `ae89789`, FE `a106c33`, Mobile `16144fe`, AI `3f56549`, Docs `74d7ea5`.

Lần CI trên BE `main` trước đó (`b7b16c4`, 2026-12-05 01:32 UTC) **đỏ**, chưa tìm nguyên nhân; lần mới (`ab5daaf`) xanh.

Mọi worktree và clone chính đều sạch, không có commit chưa push, không có stash.

## 13. Lỗi tồn tại và rủi ro

1. **CI AI #6 đỏ.** Mọi request trả 500: `fastapi/telemetry/_asgi.py` gọi `_logs.get_logger(...)` → `TypeError`. `requirements.txt` không ghim phiên bản. Lần chạy xanh trên main (2026-12-02) cài `fastapi 0.165.0` + `opentelemetry-api 1.45.3`; lần chạy đỏ của PR cài `0.165.1` + `1.46.0`. Diff của PR chỉ đụng `app/db/mongo.py` và một file test, nên nhiều khả năng do lệch dependency (chưa tái hiện trên main, chưa xác định gói nào gây ra). Image Docker build mới có thể gặp cùng lỗi.
2. **Bảo mật:** URL `origin` của clone local BE, FE, Admin-FE, Mobile, AI chứa credential dạng plaintext (kiểm tra lại ở phiên 3, vẫn còn; Docs thì không). Nên thu hồi token và dùng `gh auth`. Token không được ghi vào tài liệu nào.
3. Admin FE chỉ tải 100 quán đầu; bộ lọc "Cần duyệt" ở trang Restaurants chỉ lọc trong số đó. Hàng chờ duyệt thì phân trang đầy đủ.
4. Owner trong Admin portal chỉ thấy quán công khai trong danh sách; quán chờ duyệt của họ không hiện.
5. Nút "Mở cửa lại" không gỡ `requiresManualReview`; phải duyệt qua trang Chất lượng dữ liệu.
6. UI vẫn hiển thị giá trị mặc định tự điền (giờ, giá, tag, điểm) cho quán thiếu dữ liệu: thuộc M13.1.
7. Preview: tra cứu nearby giới hạn 20 tài liệu mỗi bản ghi (`duplicateLookup.truncated`).
8. A10: món của quán bị ẩn vẫn lộ qua endpoint món.
9. ~~A12~~ đã sửa (`db86458`). Lịch trình đã lưu trước đó vẫn giữ bản chụp quán cũ (không tự xoá điểm dừng). Chưa chạy planning-service end-to-end.
10. `requirements.txt` của AI cũng được `Dockerfile` và `modal_app.py` dùng: build image mới có thể gặp lỗi như CI (suy luận, chưa thử).
11. Chủ quán thêm quán trên Admin portal: báo thành công nhưng quán không hiện trong danh sách của họ (suy ra từ mục 4; chưa chạy UI luồng này).

## 14. Phụ thuộc giữa repository

- Admin FE (`ae89789`) gọi API mới của BE (`ab5daaf`): cả hai đã ở `main`. Môi trường deploy phải chạy BE mới thì trang `/data-quality` mới hoạt động (chưa kiểm chứng).
- AI #6 độc lập về chức năng (lọc ở tầng AI); core đã lọc lại khi hydrate ID từ AI, nên quán chưa xác minh không lộ ra client kể cả khi AI chưa merge.

## 15. Thứ tự triển khai

1. ~~Admin FE #5~~ (đã merge, `ae89789`). 2. ~~BE #50~~ (đã merge, `ab5daaf`). 3. PR sửa CI AI → cập nhật AI #6 → merge khi CI xanh. Rollback: revert merge commit; không có migration.

## 16. Tuyệt đối không

- Không merge PR khi chưa được người dùng cho phép. Không push thẳng `main`.
- Không kết nối MongoDB Atlas production. Không migration/import trên DB thật.
- Không làm lại phần đã có trong #5, #50, #6. #5 và #50 đã merge: sửa tiếp thì tạo branch mới từ `origin/main`, không commit lên nhánh cũ.
- Không gộp M13.1 vào M13.3.
- Không chuyển nhánh các clone chính của người dùng; dùng worktree.
- Không ghi PASS khi chưa chạy test.

## 17. Phiên tiếp theo

**Trước khi code:**
1. Đọc file này từ branch `docs/m13-3-session-handoff` (nếu Docs #5 chưa merge) và `docs/session-logs/2026-12-05-M13.3.md`.
2. `git fetch` mọi repo. Kiểm tra AI #6, Docs #4, #5 và `main` của BE, Admin FE (commit mới, CI).
3. Trình kế hoạch, chờ người dùng xác nhận, hỏi mục 18.

**Không làm lại:** Admin FE M13.3 (#5 đã merge), BE M13.3 + A12 (#50 đã merge), AI #6 (chỉ sửa CI), M13.0, các vòng E2E phiên 3–4.

**Việc 1 — sửa CI AI (repo `thienthiencute/KLTN-123-GastroWise-AI`).**
- Tạo worktree từ `origin/main`, ví dụ `GastroWise/wt-ai-ci`, branch `fix/ai-ci-pin-dependencies`. Đề xuất PR riêng vào `main`, merge xong cập nhật #6.
- Tái hiện bằng venv Python 3.12 sạch. Lỗi: `TypeError: get_logger() ...` trong `fastapi/telemetry/_asgi.py`. CI xanh trên main (2026-12-02) cài `fastapi 0.165.0` + `opentelemetry-api 1.45.3`; CI đỏ cài `0.165.1` + `1.46.0`. Chưa xác định gói gây lỗi.
- Nghiệm thu: unittest, contract test, smoke test MongoDB cô lập, CI xanh.

**Việc 2 — hoàn tất AI #6:** sau khi PR sửa CI merge, cập nhật nhánh #6 từ `main` (merge, không rebase ép), chạy lại unittest, chờ CI xanh, chuyển ready nếu người dùng đồng ý. Người dùng tự merge.

**Việc 3 — M13.1** (M13.3 phần BE/Admin đã merge): cập nhật prompt mục 8 của audit (phần quy tắc hiển thị và A12 đã làm), thêm A10, A13. Branch mới từ `origin/main` của BE, ví dụ `feat/m13-1-truthful-visible-restaurant-data`.

**Worktree sẵn có** trong `GastroWise/`: `wt-admin-m13-3`, `wt-be-m13-3` (nhánh đã merge; `node_modules` là symlink sang clone BE chính; có `dist/`, `.next/` bị gitignore), `wt-docs-m13-3` (nhánh handoff, còn dùng). Có thể xoá hai worktree đã merge bằng `git worktree remove` khi người dùng đồng ý. Hai worktree cũ của AI và FE trong scratchpad ở trạng thái `prunable`.

**Clone chính** (không chuyển nhánh): BE `feature/phase-2-3-1-auth-hardening`, Admin-FE và Mobile `feat/phase-2-2-rbac-alignment`, Docs `docs/m13-product-gap-audit`, FE và AI `main`.

**E2E:** script ở `GastroWise/m13-3-e2e/` (chỉ local). Bản dùng được ở `m13-3-e2e/session3/` có `README.md`; seed chỉ insert vào DB mới, không xoá gì. `reset-seed.sh` cũ **xoá** dữ liệu và trỏ đường dẫn cũ: không dùng. Container `gw-m13-3-e2e-mongo` đã dừng, còn các DB test `gw_m13_3_e2e`, `gw_m13_3_s3_*`, `gw_m13_3_s4_api`, `gw_m13_3_s4_ui`, `gw_m13_3_s4_internal`, `gw_m13_3_s4_api2`, `gw_m13_3_s4_ui2` (chỉ dữ liệu test, chỉ local). `make-env.sh` tạo `core.env`/`hash.txt` chứa secret tạm: xoá sau khi dùng. Script kiểm tra endpoint nội bộ phiên 4 nằm trong scratchpad, có thể đã mất (15 check, mô tả ở mục 10). Các container `gastrowise-*` là của người dùng, không đụng.

Admin FE: `AGENTS.md` yêu cầu đọc `node_modules/next/dist/docs/`, thư mục này không có ở Next 15.5.29.

## 18. Câu hỏi cần người dùng xác nhận

Ba thay đổi hành vi dưới đây **đã lên `main`** (BE #50 merge). Nếu người dùng không đồng ý, cần PR mới từ `origin/main`:
- Quán owner tạo vào `pending` chờ admin duyệt.
- Giới hạn body 3 MB cho mọi route core-service (không chỉ route preview).
- Planning không cho thêm quán `closed` thường làm điểm dừng mới.

Câu hỏi khác:
- Sửa CI AI bằng PR riêng (đề xuất) hay trong #6? Người dùng đã nói "AI #6 giữ riêng, không sửa dependency trực tiếp trong PR này", nên mặc định là PR riêng.
- Có xoá worktree `wt-admin-m13-3`, `wt-be-m13-3` đã merge không?
- Thu hồi token GitHub đang nằm trong URL `origin` của 5 clone (mục 13.2)?
- Owner có cần thấy quán chờ duyệt của mình trong Admin portal không?
- Đánh số lại milestone cho khớp roadmap M13.0?

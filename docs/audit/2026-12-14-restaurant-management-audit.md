# Audit: Quản lý nhà hàng, Chất lượng dữ liệu và Duyệt quán

- **Phiên:** 51, 2026-12-14, sau khi Admin PR #9 được merge (08:02 UTC); bàn giao ≈ 08:25 UTC (15:25 giờ VN).
- **Loại:** chỉ audit và lập kế hoạch. Không sửa code, không tạo nhánh code, không ghi DB, không gọi API ghi.
- **Nguồn kiểm:** snapshot `git archive` của GitHub `main` (sau `git fetch`), giải nén vào scratchpad, không dùng nhánh local cũ:

| Repo | `main` |
|---|---|
| Admin FE `maanxx/KLTN-123-GastroWise-Admin-FE` | `17b95ab` (merge PR #9 login UI) |
| BE `maanxx/KLTN-123-GastroWise-BE` | `9b494df` |
| User FE `maanxx/KLTN-123-GastroWise-FE` | `9f326d4` |
| Mobile `maanxx/KLTN-123-GastroWise-Mobile` | `5019d76` |

- **Đo trên production (chỉ GET, không token, không đăng nhập):** `GET https://gastrowise-core.onrender.com/api/v1/restaurants?page=1..2&limit=100` và `GET /api/v1/dishes?limit=1`. Không gọi endpoint nào khác.
- **Nhãn bằng chứng:** [CODE] = đọc mã nguồn trên `main`; [ĐO] = đo bằng GET hôm nay; [TEST] = test có sẵn trong repo (phiên này **không chạy** test); [CHƯA XÁC MINH] = suy luận, cần kiểm thêm.
- Đường dẫn BE viết tắt: `svc` = `apps/core-service/src/restaurants/restaurants.service.ts`, `ctl` = `apps/core-service/src/restaurants/restaurants.controller.ts`.

## 1. Kết luận ngắn

Luồng duyệt cơ bản đã chạy đúng và được bảo vệ ở BE: quán `pending`, cần duyệt hoặc bị từ chối không ra danh sách công khai; RBAC theo quyền chi tiết (BE #54) được kiểm ở BE. Nhưng nghiệp vụ **chưa đạt** để chuyển sang Menu Management, vì các lý do sau:

1. **Dữ liệu công khai bị tự điền.** BE tự điền SĐT `0901 234 567`, giá, giờ, địa chỉ khi trường bị thiếu. Mobile còn tự điền SĐT, ảnh stock và địa chỉ "Gò Vấp". [ĐO] 103/134 quán công khai đang hiện SĐT giả, 27 quán hiện giá mặc định, 30/134 quán là "(Demo)".
2. **Owner, và admin chỉ có `restaurants.update`, tự đặt được điểm đánh giá** qua API. Admin FE còn gửi cứng `diemTrungBinh: 5.0` khi tạo quán.
3. **Duyệt không có cổng chất lượng.** Bộ luật Data Quality có sẵn (MISSING_PRICE, INVALID_AVATAR_URL, …) nhưng chỉ chạy cho file nhập thử. Bản ghi trong hàng chờ không được kiểm lại, và admin duyệt khi chỉ thấy mã `quarantineReason`, không thấy ảnh, toạ độ hay danh sách lỗi.
4. **Món ăn của quán chưa duyệt bị lộ** qua `GET /dishes`, `GET /dishes/:id`, `GET /restaurants/menu/all`.
5. **Admin chỉ tải 100 quán đầu.** Lọc, tìm và phân trang đều chạy ở client; [ĐO] riêng quán công khai đã là 134.
6. **Thiếu audit và an toàn khi sửa/xoá.** Chỉ duyệt/từ chối có audit. Xoá là xoá cứng, kèm xoá review và món ăn. Owner sửa quán đã duyệt (kể cả link "Đặt món ngay") thì lên công khai ngay, không duyệt lại và không kiểm URL.

Tổng: **5 P0, 9 P1, 8 P2** (mục 7). Kế hoạch: 3 PR BE, 1 PR Admin, 1 PR Web, 1 PR Mobile (mục 8), chờ người dùng trả lời Q184–Q190.

## 2. Tổng quan nghiệp vụ hiện tại

### 2.1 Trạng thái của một quán

| Trường | Giá trị | Ý nghĩa |
|---|---|---|
| `status` | `open` \| `closed` \| `pending` (schema mặc định `open`) | hoạt động / tạm đóng / chờ duyệt |
| `requiresManualReview` | `true` / `false` | cờ cách ly (quán nhập từ nguồn ngoài, owner gửi, admin thiếu quyền duyệt) |
| `quarantineReason` | `MISSING_UPSTREAM_STATUS`, `OWNER_SUBMISSION_PENDING_REVIEW`, `ADMIN_SUBMISSION_PENDING_APPROVAL`, `REJECTED_BY_ADMIN`, … | lý do (mã) |
| `reviewStatus` | `approved` \| `rejected` \| không có | kết quả duyệt |
| `reviewedAt`, `reviewedBy`, `reviewNote` | | người duyệt và ghi chú |
| `isVerified`, `isFeatured` | bool | nhãn "Quán uy tín", "AI Đề xuất" |
| `isDemo` | có trong dữ liệu seed, **không có trong schema** | không được dùng ở đâu trong BE runtime |

**Điều kiện công khai** (`apps/core-service/src/restaurants/restaurant-visibility.ts:10-16`):
`status ∈ {open, null}` **và** `requiresManualReview ≠ true` **và** `reviewStatus ≠ rejected`. Không xét `isDemo`, không xét độ đầy đủ dữ liệu.

**Hàng chờ duyệt** (`svc:124-126`): `requiresManualReview = true` **hoặc** `status = pending`.

### 2.2 Luồng chính

```
Nguồn tạo quán
 ├─ Owner POST /restaurants            → pending + requiresManualReview (OWNER_SUBMISSION_PENDING_REVIEW)
 ├─ Admin có restaurants.create,        → pending + requiresManualReview (ADMIN_SUBMISSION_PENDING_APPROVAL)
 │  KHÔNG có restaurants.approve
 ├─ Admin có create + approve           → status theo form (mặc định open) → CÔNG KHAI NGAY, không kiểm chất lượng
 └─ Script nhập (CLI, ngoài Admin)      → closed + requiresManualReview (MISSING_UPSTREAM_STATUS)
                         │
                         ▼
Admin /data-quality?tab=review → GET /restaurants/admin/review-queue
   → PATCH /restaurants/:id/review {approve|reject, note}
       approve: status=open, requiresManualReview=false, reviewStatus=approved, xoá quarantineReason, ghi AuditLog
       reject : status=closed, reviewStatus=rejected, quarantineReason=REJECTED_BY_ADMIN, ghi AuditLog
                         │
                         ▼
Core publicVisibilityFilter → GET /restaurants, /nearby, /recommended, /weather-recommend, /chat, food-recs,
                              /internal/restaurants (AI/Planning) → User Web, Mobile
```

## 3. Kết quả audit Admin FE (`17b95ab`)

### 3.1 Bảng chức năng

| Chức năng | Màn hình / file | API | Phân loại |
|---|---|---|---|
| Danh sách nhà hàng | `src/app/restaurants/page.tsx:107-123` | `GET /admin/restaurants?page=1&limit=100&status=all` (`src/shared/lib/data-quality.ts:148-154`) | Hoạt động nhưng cần cải thiện: chỉ trang 1, tối đa 100 quán (R06) |
| Tìm kiếm, lọc, phân trang | `page.tsx:189-223` | không có (lọc trên 100 quán đã tải) | **Có backend nhưng frontend chưa dùng**: BE có `page`, `search`, `status` |
| Sắp xếp | không có | BE cố định `diemTrungBinh desc` | Chưa có implementation |
| Xem chi tiết | modal `page.tsx:648-768`, dữ liệu lấy từ danh sách | không gọi `GET /restaurants/:id` | Hoạt động nhưng cần cải thiện: có nội dung bịa (R13) |
| Tạo nhà hàng | `page.tsx:254-318` | `POST /restaurants` | Hoạt động nhưng cần cải thiện: gửi cứng điểm 5.0, giá/giờ/tags mặc định, không có ảnh, toạ độ, SĐT (R04, R05, R12) |
| Sửa thông tin | `page.tsx:238-252, 272-299` | `PATCH /restaurants/:id` | Hoạt động nhưng cần cải thiện: form nạp giá trị BE tự điền và lưu ngược vào DB (R01) |
| Xoá | `page.tsx:225-235` (`window.confirm`) | `DELETE /restaurants/:id` | Hoạt động nhưng cần cải thiện: xoá cứng, không audit (R11) |
| Trạng thái hoạt động (Mở/Đóng) | `page.tsx:129-147, 519-549` | `PATCH /restaurants/:id {status}` | Hoạt động; không xác nhận; `status` thiếu hiện "Mở cửa" (R18) |
| Nhãn Uy tín / AI Đề xuất | `page.tsx:149-187` | `PATCH {isVerified}` / `{isFeatured}` | Hoạt động; không xác nhận, không audit (R10, R18) |
| Trạng thái kiểm duyệt (badge) | `data-quality.ts:317-340` | | Hoàn thiện (mức hiển thị) |
| Duyệt / từ chối từng quán | `src/modules/data-quality/ReviewQueuePanel.tsx:101-135, 316-354` | `PATCH /restaurants/:id/review` | Hoạt động nhưng cần cải thiện: admin không thấy ảnh, toạ độ, link nguồn, danh sách lỗi (R07) |
| Duyệt hàng loạt | `bulk-approval.ts`, `BulkApprovalControls.tsx` (phiên 31) | `PATCH …/review` tuần tự | Hoạt động (unit test); chưa E2E UI (Q117); không có cổng chất lượng (R07) |
| Lịch sử duyệt | `ReviewHistoryModal.tsx` | `GET /restaurants/:id/review-history` | Hoàn thiện cho duyệt/từ chối; không có lịch sử sửa/xoá (R10) |
| Data Quality (file nhập thử) | `PreviewPanel.tsx`, `data-quality.ts:161-252` | `POST /restaurants/data-quality/validate` (dry-run) | Hoàn thiện ở mức dry-run [CODE][TEST `data-quality.test.ts`] |
| Data Quality cho quán đã lưu / giải thích lỗi | không có | bộ luật có trong `libs/shared/src/ingestion/*` | **Có backend nhưng chưa dùng**: không áp lên hàng chờ hay quán đã lưu (R07) |
| Nhập dữ liệu thật (apply) từ Admin | không có | không có (chỉ CLI) | Chưa có implementation (đúng chính sách hiện tại: nhập qua CLI, cách ly) |
| Upload / sửa ảnh quán | không có | Core không có endpoint upload ảnh quán | Chưa có implementation (R12) |
| Loading / empty / error | danh sách, hàng chờ, lịch sử có đủ 3 trạng thái | | Hoàn thiện |
| Dialog xác nhận | duyệt/từ chối/duyệt hàng loạt có dialog; xoá dùng `confirm()`, toggle không xác nhận, kết quả báo bằng `alert()` | | Cần cải thiện (R18) |
| Phân quyền hiển thị | `src/shared/lib/permissions.ts`, `AdminLayout.tsx` (route guard + sidebar dùng chung luật) | | Hoàn thiện, khớp BE #54; BE kiểm lại mọi request |

### 3.2 Chi tiết đáng chú ý

- **Chỉ thấy 100 quán (R06).** `buildAdminRestaurantListParams()` luôn trả `{ page: 1, limit: 100, status: 'all' }`; BE sắp `diemTrungBinh desc` (`svc:2817`). Quán thứ 101 trở đi (thường là quán điểm thấp, chưa có điểm, hoặc mới tạo) không hiện, và cũng không tìm được, vì ô tìm kiếm chỉ lọc trên 100 quán đã tải. [ĐO] Production có 134 quán công khai, chưa tính quán đang cách ly.
- **Giá trị giả trong form (R01, R05):**
  - form tạo mặc định giờ `08:00 - 22:00`, giá `30.000đ - 100.000đ`, tags `Món Việt, Quán gia đình` (`page.tsx:91-101, 255-268`);
  - khi tạo luôn gửi `diemTrungBinh: 5.0` (`page.tsx:302-305`);
  - form sửa nạp `item.gioMoCua`/`giaCa` từ `/admin/restaurants`, mà BE đã tự điền `08:00 - 22:00` / `30.000đ - 150.000đ` cho trường thiếu (mục 4.3), nên bấm "Lưu" sẽ **ghi giá trị giả vào DB**.
- **Nội dung bịa trên giao diện Admin (R13):**
  - ảnh `picsum.photos` ngẫu nhiên khi quán không có ảnh (`page.tsx:464, 715`), che mất lỗi "thiếu ảnh";
  - điểm `5.0` khi thiếu (`:510`); giờ/giá/tags mặc định khi thiếu (`:515-516, 502, 728, 732`);
  - hộp "AI Restaurant Summary Insights" tự sinh câu khen khi thiếu mô tả (`:735-743`);
  - nút "AI Tự Động Tạo Tags & SEO" là `setTimeout` 1 s trả câu mẫu (`:321-339`), không gọi AI nào, và ghi câu mẫu vào form để lưu.
- **Hàng chờ thiếu thông tin để quyết định (R07):** mỗi dòng chỉ có tên, địa chỉ, giá/SĐT (nếu có), `status`, mã `quarantineReason`, nguồn, ngày (`ReviewQueuePanel.tsx:260-277`). API đã trả `avatarUrl`, `lat`, `lon`, `gioMoCua`, `tags` (`svc:127-128`) nhưng không hiển thị. Không có tìm kiếm, lọc theo nguồn/lý do/lô nhập, hay sắp xếp.
- **Toggle trạng thái (R18):** `isOpen = row.status !== 'closed'` (`page.tsx:452`), nên `status` thiếu hiện "Mở cửa", trái quyết định phiên 19 (null không được hiểu là đang mở). Quán cách ly (`closed` + `requiresManualReview`) vẫn có nút "Mở cửa"; bấm thì đổi `status` nhưng quán vẫn ẩn. Modal có ghi chú điều này, danh sách thì không.

## 4. Kết quả audit Backend (`9b494df`)

### 4.1 Truy vết endpoint

| Endpoint | Guard (controller) | Kiểm thêm trong service | Ghi DB |
|---|---|---|---|
| `GET /admin/restaurants` (`apps/core-service/src/restaurants/admin-restaurants.controller.ts:35-44`) | `JwtAuthGuard`, `RolesGuard('admin','owner')`, `PermissionsGuard('restaurants.read')`, `@OwnerScoped` | owner: lọc `ownerId`; admin thiếu quyền: 403 (`svc:2768-2839`) | không |
| `POST /restaurants` (`ctl:105-115`) | Jwt, Roles(admin, owner), `restaurants.create`, OwnerScoped | owner → `pending` + cách ly, gán `ownerId`, bỏ `isVerified`/`isFeatured`; admin thiếu `restaurants.approve` → `pending` + cách ly (`svc:615-697`) | `restaurants` |
| `PATCH /restaurants/:id` (`ctl:439-454`) | Jwt, Roles(admin, owner), `restaurants.update`, OwnerScoped | sở hữu (`svc:193-236`); admin thiếu `approve` không đổi được `status`/`isVerified`/`isFeatured`; owner không đổi `status` của quán chưa duyệt (`svc:1871-1976`) | `restaurants` |
| `DELETE /restaurants/:id` (`ctl:459-465`) | Jwt, Roles(admin), `restaurants.delete` | không có | xoá `restaurants` + `menu_items` + `reviews` + gỡ `savedRestaurants`, `favorite_collections` (`svc:1978-2004`) |
| `GET /restaurants/admin/review-queue` (`ctl:385-391`) | Jwt, Roles(admin), `data_quality.preview` | | không |
| `PATCH /restaurants/:id/review` (`ctl:399-413`) | Jwt, Roles(admin) | quyền theo `decision` (`data_quality.approve`/`reject`), reject bắt buộc ghi chú, approve chỉ khi chưa duyệt (409), reject quán đã rejected → 409; AuditLog ghi trước, lỗi thì xoá (`svc:2868-2977`) | `audit_logs`, `restaurants` |
| `GET /restaurants/:id/review-history` (`ctl:419-425`) | Jwt, Roles(admin), `data_quality.preview` | chỉ action duyệt/từ chối, tối đa 100 | không |
| `POST /restaurants/data-quality/validate` (`ctl:373-379`) | Jwt, Roles(admin), `data_quality.preview` | dry-run, tra trùng trong DB (`svc:2570-2700`) | không |
| `GET /restaurants`, `GET /restaurants/:id` (`ctl:174-201, 427-434`) | `OptionalJwtAuthGuard` | công khai qua `publicVisibilityFilter`; `restaurants.read` + `status` thì xem mọi trạng thái; chi tiết quán chưa duyệt chỉ cho `restaurants.read` hoặc owner của quán (`svc:1855-1869`) | không |

- `RolesGuard` coi `super_admin` thoả `@Roles('admin')` (`apps/core-service/src/auth/roles.guard.ts`); `PermissionsGuard` cho `super_admin` qua mọi quyền, `owner` chỉ qua endpoint `@OwnerScoped`, `user` luôn 403 (`libs/shared/src/rbac/permissions.guard.ts`).
- `JwtStrategy.validate` đọc `role` và `permissions` từ DB ở mỗi request (`apps/core-service/src/auth/jwt.strategy.ts:32-55`), nên thu hồi quyền có hiệu lực ngay.
- `ValidationPipe({ whitelist: true, transform: true })` toàn cục (`apps/core-service/src/main.ts:23`): trường ngoài DTO (`requiresManualReview`, `reviewStatus`, `quarantineReason`, `ownerId`, `isDemo`) bị bỏ, client không tự gỡ cờ cách ly được.

### 4.2 Schema và validation

- Schema `apps/core-service/src/restaurants/schemas/restaurant.schema.ts`: chỉ `status` có enum + `required`; `tenQuan`, `diaChi`, `giaCa`, `gioMoCua`, `avatarUrl`, `urlGoc`, `contactPhone`, `slug` là chuỗi tự do, không giới hạn độ dài; `slug` có index sparse nhưng **không unique**; không có field `isDemo`.
- `CreateRestaurantDto` (`apps/core-service/src/restaurants/dto/create-restaurant.dto.ts`), `UpdateRestaurantDto = PartialType(Create)`:
  - `tenQuan`: `@IsNotEmpty @IsString`, nên chuỗi toàn khoảng trắng vẫn qua; không `MaxLength`;
  - `avatarUrl`, `urlGoc`: chỉ `@IsString` (không `IsUrl`, không giới hạn `http(s)`);
  - `giaCa`, `gioMoCua`: chuỗi tự do, không parse;
  - **`diemTrungBinh`, `diemKhongGian`, `diemViTri`, `diemChatLuong`, `diemPhucVu`, `diemGiaCa` (0–10) nằm trong DTO**, nên mọi người được tạo hoặc sửa quán đều đặt được điểm (R04);
  - `lat`/`lon` kiểm biên và chặn `[0,0]` (`svc:653-695`). Tốt.
- **Phát hiện trùng:** chỉ có trong dry-run (`libs/shared/src/ingestion/ingestion.duplicate-review.ts`: cùng external id, slug, URL, tên + địa chỉ, có/không dấu, cùng SĐT, tên giống ở gần). `create`/`update` không kiểm trùng, không ghi `normalizedNameAddressKey` (R14).

### 4.3 Tự điền dữ liệu (N11 vẫn còn trên `main`)

`mapRestaurantToDTO` (`svc:1322-1392`) dùng cho danh sách công khai, chi tiết **và cả `/admin/restaurants`**:

| Trường thiếu | Giá trị trả về | Dòng |
|---|---|---|
| tên | `Nhà hàng GastroWise` | 1351-1352 |
| địa chỉ | `TP. Hồ Chí Minh` | 1353-1354 |
| giá | `30.000đ - 150.000đ` | 1367-1368 |
| giờ mở cửa | `08:00 - 22:00` | 1369-1371 |
| loại món | `['Nhà hàng']` | 1373 |
| **SĐT** | **`0901 234 567`** | 1375-1376 |
| `status` | `open` | 1384 |

[ĐO 2026-12-14, 134 quán công khai]: **103** quán trả `phone = "0901 234 567"`, **27** quán trả giá `30.000đ - 150.000đ`, 3 quán giờ `08:00 - 22:00`, 1 quán không ảnh, 1 quán không toạ độ.

Ảnh thì đã trung thực: `firstRealImageUrl` trả `''` khi không có ảnh, không dùng ảnh stock (`svc:113-120`, BE #53).

### 4.4 Duyệt, từ chối, duyệt hàng loạt

- **Đúng:** kiểm quyền theo quyết định, bắt buộc lý do khi từ chối, 409 khi không còn chờ duyệt, AuditLog có trạng thái trước/sau và người duyệt, rollback audit khi cập nhật lỗi. [TEST] `restaurants.m13-3-review.spec.ts` 31 test.
- **Thiếu cổng chất lượng (R07):** approve không kiểm tên, địa chỉ, toạ độ, ảnh, giá, link nguồn hay `isDemo`. Mọi quán trong hàng chờ đều duyệt được thành công khai.
- **Không nguyên tử (R15):** `findById` rồi `findByIdAndUpdate(id, …)` không kèm điều kiện trạng thái (`svc:2899-2958`). Hai admin bấm cùng lúc (approve + reject) thì cả hai qua kiểm tra, ghi 2 audit, và kết quả cuối theo lần ghi sau.
- **Quán đã từ chối (R16):** không nằm trong hàng chờ (`REVIEW_QUEUE_FILTER` không gồm `reviewStatus: rejected`), nhưng BE vẫn cho approve, vì `isUnverifiedRestaurant` tính cả rejected. Admin FE không có đường nào để duyệt lại. Ngược lại, BE cho **reject cả quán đang công khai** (chỉ chặn quán đã rejected); FE không dùng. Nghiệp vụ "gỡ công khai" chưa được chốt.
- **Duyệt hàng loạt:** không có API riêng; FE gọi tuần tự từng quán (phiên 31). Mỗi quán vẫn qua đủ kiểm tra quyền, trạng thái và audit; nhưng cũng thừa hưởng R07.

### 4.5 Công khai: chỗ đã lọc và chỗ còn lộ

| Đường | Lọc công khai | Dòng |
|---|---|---|
| `GET /restaurants` | có (trừ `restaurants.read` + `status`) | `svc:1449-1457` |
| `GET /restaurants/:id` | có (404 cho quán chưa duyệt, trừ admin/owner) | `svc:1813-1869` |
| `GET /restaurants/nearby` | có | `svc:716` |
| `/recommended`, `/weather-recommend`, `/chat`, food-recs | có | `svc:1012, 1134, 1208, 2103, 2387-2391` |
| `/internal/restaurants/*` (AI, Planning) | có | `apps/core-service/src/internal/internal-restaurants.controller.ts:50, 101` |
| `GET /reviews/restaurant/:id` | có (BE #56) | `apps/core-service/src/reviews/reviews.service.ts:315` |
| `GET /restaurants/:id/dishes`, `/:id/menu` | có (qua `findOne`) | `svc:238, 506` |
| **`GET /dishes`, `GET /dishes/:id`** | **không** (món của mọi quán, populate `tenQuan`, `diaChi`, toạ độ) | `svc:367-504, 514-537`; `apps/core-service/src/restaurants/dishes.controller.ts:13, 22` |
| **`GET /restaurants/menu/all[?restaurantId=]`** | **không** (populate `tenQuan`, `diaChi`) | `svc:273-310` |
| `GET /favorites` (populate `savedRestaurants`) | không (quán bị từ chối vẫn nằm trong Yêu thích) | `apps/core-service/src/favorites/favorites.service.ts:21` |
| `isDemo` | **không có ở đâu** | `restaurant-visibility.ts:10-16` |

Phần món ăn: [CODE] xác nhận lộ; **chưa tái hiện trên production**, vì phải biết id của một quán đang ẩn. [ĐO] `GET /dishes` công khai trả `total = 120`.

### 4.6 Ảnh, audit, xoá

- **Ảnh:** Core không có endpoint upload ảnh quán (chỉ có `POST /auth/avatar` cho user, GridFS, F1). `avatarUrl` là chuỗi tự do. Admin form không có trường ảnh, nên không sửa được nhóm C (ảnh sai, phiên 30) từ Admin.
- **Audit:** chỉ `RESTAURANT_REVIEW_APPROVE`/`REJECT`. Tạo, sửa, đổi trạng thái, gán/bỏ Uy tín/AI Đề xuất, xoá: **không có audit**.
- **Xoá:** xoá cứng, kèm xoá cứng `reviews` và `menu_items`. Lộ trình bên Planning vẫn giữ id quán, thành tham chiếu treo [CHƯA XÁC MINH cách Planning hiển thị]. Không có khôi phục.

### 4.7 Mã cũ

Thư mục gốc `src/` của BE (có `src/restaurants/restaurants.controller.ts`) là ứng dụng cũ; `nest-cli.json` build `apps/core-service`. Không ảnh hưởng runtime, nhưng dễ đọc nhầm khi audit.

## 5. Kết quả RBAC

| Thao tác | user | owner | admin (theo quyền) | super_admin | Ghi chú |
|---|---|---|---|---|---|
| Xem danh sách Admin | 403 | quán của mình | `restaurants.read` | có | đúng |
| Xem chi tiết quán chưa duyệt | 404 | quán của mình | `restaurants.read` | có | đúng |
| Tạo quán | 403 | có → `pending` | `restaurants.create` (thiếu `approve` → `pending`) | có | đúng; **đặt được điểm** (R04) |
| Sửa quán | 403 | quán của mình | `restaurants.update` | có | **đặt được điểm** (R04); owner sửa quán đã duyệt → công khai ngay (R09) |
| Đổi `status`/`isVerified`/`isFeatured` | 403 | `status` quán của mình (trừ quán chưa duyệt); không đổi được nhãn | cần thêm `restaurants.approve` | có | đúng |
| Xoá | 403 | 403 | `restaurants.delete` | có | đúng; không audit (R11) |
| Xem hàng chờ / lịch sử / dry-run | 403 | 403 | `data_quality.preview` | có | đúng |
| Duyệt | 403 | 403 | `data_quality.approve` | có | đúng |
| Từ chối | 403 | 403 | `data_quality.reject` | có | đúng |
| Duyệt hàng loạt | 403 | 403 | `data_quality.approve` (từng request) | có | đúng |
| Cấp/thu hồi quyền admin | | | không ai trừ super_admin | có | giữ nguyên (BE #54) |

- **Frontend không phải lớp bảo vệ duy nhất:** mọi endpoint ghi đều có guard ở BE, và service kiểm sở hữu. [TEST] `restaurants.rbac.spec.ts` 20 test, `restaurants.security-audit.spec.ts` 7 test, E2E phiên 19 93/93, phiên 24 API 46/46 + UI 63/63.
- **Lỗ hổng vượt quyền qua API trực tiếp:**
  - R04: điểm đánh giá;
  - R09: owner đổi `urlGoc` (hiện thành nút "Đặt món ngay (ShopeeFood)" trên Web, `RestaurantInfo.tsx:99-108`), `avatarUrl`, tên, địa chỉ của quán đã công khai, không cần duyệt lại và không kiểm URL;
  - `slug` không unique, owner đặt tuỳ ý (`findOne` tra theo slug sau ObjectId). Web dựng link bằng tên + id nên rủi ro thấp (P2).
- Test hiện có **không** phủ: điểm đánh giá, `urlGoc`/`avatarUrl`, món của quán ẩn.

## 6. Liên thông User Web và Mobile

| Câu hỏi | Kết quả | Bằng chứng |
|---|---|---|
| Quán `pending` có công khai không? | Không (danh sách, nearby, gợi ý, chat, AI/Planning). Chi tiết → 404 | [CODE] mục 4.5; [TEST] m13-3-review |
| Quán bị từ chối có công khai không? | Không. Món của quán thì **có** qua `/dishes` (R08); vẫn nằm trong Yêu thích (R19) | [CODE] |
| Quán đã duyệt có lên Web không? | Có, ngay sau khi duyệt (không có cache ở Core hay ở client restaurant API của Web) | [CODE]; Production có 134 quán công khai [ĐO] |
| Mobile dùng cùng API, cùng điều kiện? | Có: `/restaurants`, `/restaurants/nearby`, `/restaurants/recommended`, `/weather-recommend`, `/chat`, `/restaurants/:id`, `/restaurants/:id/dishes`; tất cả qua `publicVisibilityFilter` | `mobile/src/app/(tabs)/*.tsx`, `restaurant/[id].tsx` |
| Quán đóng cửa | Ẩn khỏi danh sách/nearby/gợi ý, vẫn mở được theo id. Web hiện badge "đóng cửa" (`RestaurantHero.tsx:83`, `RestaurantInfo.tsx:72`); **Mobile không hiện trạng thái** (R20) | [CODE] |
| Quán demo | **Công khai**: 30/134 [ĐO] (R03, Q106) | |
| Ảnh | BE trả `''` khi không có; Web dùng placeholder trung tính; **Mobile dùng ảnh Unsplash** (`(tabs)/index.tsx:327, 429`, `explore.tsx:183`, `restaurant/[id].tsx:100`) | R02 |
| Địa chỉ, giờ, giá, SĐT | BE tự điền (mục 4.3). Web hiện SĐT giả thành link `tel:` (`RestaurantInfo.tsx:82-87`). **Mobile gọi số `0912345678`** khi thiếu SĐT (`restaurant/[id].tsx:75`), chỉ đường tới "Gò Vấp" khi thiếu địa chỉ (`:80, 153`), giá mặc định trên thẻ (`(tabs)/index.tsx:457`, `explore.tsx:199`) | R01, R02 |
| Sau khi sửa, dữ liệu có cập nhật? | Có, ngay lần tải sau. AI/Planning đọc qua `/internal/restaurants` trực tiếp; bộ nhớ đệm phía AI chat **chưa xác minh** phiên này | [CODE] |

Hợp đồng API công khai: đề xuất duy nhất có đổi là R01 (trường thiếu trả `null` thay vì chuỗi giả). Kiểu Web đã khai báo `phone: string | null` (`fe/src/lib/api/restaurant.api.ts:10`). Mobile phải sửa **trước hoặc cùng lúc**, vì hiện tại `null` sẽ rơi vào số `0912345678` (Q184).

## 7. Danh sách vấn đề

### P0: sai lệch dữ liệu công khai hoặc vượt quyền qua API

| ID | Vấn đề | Bằng chứng | Ảnh hưởng | Đề xuất sửa | Repo | Test cần thêm |
|---|---|---|---|---|---|---|
| R01 | BE tự điền SĐT, giá, giờ, địa chỉ, tên, loại món, `status`; Admin form lưu ngược các giá trị này vào DB | `svc:1351-1384`; Admin `page.tsx:238-252, 272-297`; Web `RestaurantInfo.tsx:82-87`; [ĐO] 103/134 SĐT giả, 27 giá giả | Người dùng gọi nhầm số; giá/giờ sai; vi phạm chính sách phiên 30 ("không tự điền giá, giờ, SĐT, điểm"); dữ liệu thật bị ghi đè khi admin sửa | Mapper trả `null` (hoặc bỏ trường) khi thiếu, ở cả DTO công khai và Admin; Admin chỉ gửi trường đã đổi; Web/Mobile hiện "Chưa có thông tin" | BE, Admin, Web, Mobile | BE: mapper không sinh giá trị khi thiếu (unit + contract `frontend-contract.integration.spec.ts`); Admin: payload sửa chỉ chứa trường đã đổi; Web/Mobile: render `null` |
| R02 | Mobile tự điền SĐT `0912345678`, ảnh Unsplash, địa chỉ "Gò Vấp", giá mặc định | `restaurant/[id].tsx:75, 80, 100, 153`; `(tabs)/index.tsx:327, 429, 452, 457`; `explore.tsx:183, 190-199`; `favorites.tsx:371` | Nút "Gọi" gọi số không liên quan; ảnh không phải của quán; chỉ đường sai | Bỏ fallback; ẩn nút gọi/chỉ đường khi thiếu; placeholder trung tính | Mobile | test helper format/hiển thị (Mobile có `tsconfig.test.json`) |
| R03 | Quán demo công khai; `isDemo` không có trong visibility hay schema | `restaurant-visibility.ts:10-16`; [ĐO] 30/134 "(Demo)" | Người dùng thấy quán giả cạnh quán thật | Thêm `isDemo: { $ne: true }` vào `publicVisibilityFilter` (và field schema), hoặc ẩn demo bằng thao tác dữ liệu có duyệt. **Cần Q106** | BE | visibility spec: demo không ra ở mọi đường của mục 4.5 |
| R04 | Owner và admin chỉ có `restaurants.update` đặt được `diemTrungBinh` + 5 điểm thành phần; Admin FE gửi cứng 5.0 khi tạo | DTO `create-restaurant.dto.ts:22-83`; `svc:615-651, 1909-1925` chỉ xoá `isVerified`/`isFeatured`/`ownerId`; Admin `page.tsx:302-305` | Thao túng xếp hạng công khai (sắp theo `diemTrungBinh`); điểm bịa cho quán mới | Bỏ các trường điểm khỏi DTO tạo/sửa thủ công (điểm chỉ đến từ review/import); Admin không gửi; quán mới `ratingSource: 'none'` | BE, Admin | rbac spec: owner/admin POST/PATCH `diemTrungBinh` → bị bỏ qua hoặc 400; Admin: payload tạo không có điểm |
| R05 | Admin có `create` + `approve` tạo quán công khai ngay với giá/giờ/tags mặc định của form, không ảnh, không toạ độ, không kiểm chất lượng, không audit | Admin `page.tsx:91-101, 255-268, 285`; `svc:615-697` | Quán dữ liệu giả lên công khai ngay | Form trống mặc định; quán tạo thủ công vào hàng chờ, hoặc qua cổng chất lượng của R07; ghi audit (R10) | Admin, BE | Admin: form mặc định trống; BE: tạo quán thiếu trường bắt buộc → không công khai |

### P1: nghiệp vụ chưa đúng hoặc chưa đủ để vận hành

| ID | Vấn đề | Bằng chứng | Ảnh hưởng | Đề xuất sửa | Repo | Test cần thêm |
|---|---|---|---|---|---|---|
| R06 | Admin chỉ tải 100 quán đầu; tìm/lọc/phân trang ở client; không lọc được theo cách ly/từ chối/nguồn | `data-quality.ts:148-154`; `page.tsx:107-123, 189-223`; DTO admin chỉ có `status` | Không quản lý được quán ngoài top 100 | Phân trang, tìm kiếm, lọc phía server; BE thêm lọc `review=pending\|rejected\|quarantined`, `source`, `isDemo`, sắp xếp `updatedAt`/`tenQuan` | Admin, BE | BE: admin list filter/sort; Admin: build params, reset trang khi đổi lọc |
| R07 | Duyệt không có cổng chất lượng; hàng chờ không giải thích lỗi, không có ảnh/toạ độ/link nguồn | `svc:2868-2905`; `ReviewQueuePanel.tsx:260-277`; luật có sẵn ở `libs/shared/src/ingestion/ingestion.data-quality.ts` | Quán thiếu giá/ảnh sai/không toạ độ được duyệt công khai (nhóm B/C phiên 30, Q125) | BE: hàm đánh giá chất lượng cho bản ghi đã lưu (tái dùng luật ingestion), trả `qualityIssues[]` trong hàng chờ; approve từ chối khi có lỗi chặn (422 kèm danh sách); FE hiện ảnh, link bản đồ, link nguồn, danh sách lỗi; bulk báo từng quán bị chặn. **Cần Q189** | BE, Admin | BE: approve thiếu tên/địa chỉ/toạ độ → 422; cảnh báo không chặn; bulk partial; FE: render issues |
| R08 | Món của quán chưa duyệt/bị từ chối lộ qua `/dishes`, `/dishes/:id`, `/restaurants/menu/all` | `svc:273-310, 367-537` | Lộ tên, địa chỉ, toạ độ quán ẩn; ảnh hưởng trực tiếp Menu Management | Lọc `restaurantId` thuộc tập quán công khai (`$lookup` hoặc lấy tập id); `/dishes/:id` → 404 nếu quán ẩn; owner/admin dùng `/admin/menu-items` | BE | spec: món của quán pending/rejected/closed-quarantine không ra ở 3 endpoint |
| R09 | Owner sửa quán đã công khai → lên ngay, không duyệt lại; `urlGoc`/`avatarUrl` không kiểm URL | `svc:1909-1925`; DTO; Web `RestaurantInfo.tsx:99-108` | Owner đổi tên/địa chỉ/ảnh/link đặt món thành nội dung không kiểm soát, kể cả link lừa đảo | Tối thiểu: `IsUrl({ protocols: ['http','https'] })` + giới hạn độ dài; chính sách duyệt lại: **Q185** | BE (+ Admin nếu có bản nháp) | rbac spec: owner đổi `urlGoc` `javascript:` → 400; theo Q185 |
| R10 | Không audit cho tạo/sửa/đổi trạng thái/nhãn/xoá | `svc:615-697, 1871-2004` | Không truy được ai đổi gì; không đối chứng được | AuditLog `RESTAURANT_CREATE/UPDATE/STATUS/BADGE/DELETE` (trường đổi: cũ → mới); lịch sử trong Admin hiện cả các loại này | BE, Admin | spec: mỗi thao tác ghi 1 audit, không ghi dữ liệu nhạy cảm |
| R11 | Xoá cứng, xoá kèm review và món; lộ trình giữ tham chiếu treo; FE dùng `confirm()` | `svc:1978-2004`; `page.tsx:225-235` | Mất dữ liệu không khôi phục được | Xoá mềm (lưu trữ, ẩn công khai, giữ review/món) hoặc chặn xoá khi còn phụ thuộc; dialog xác nhận có tên quán. **Q186** | BE, Admin | spec: xoá mềm ẩn công khai, admin còn thấy, khôi phục được |
| R12 | Admin form thiếu ảnh, toạ độ, SĐT, link nguồn; Core không có upload ảnh quán | `page.tsx:799-948`; không có route upload | Quán tạo từ Admin không có vị trí (không ra Nearby/bản đồ), không sửa được ảnh sai | Thêm trường + validate; ảnh: **Q187** (upload GridFS như F1, hoặc chỉ nhập URL có kiểm) | Admin, BE | validate lat/lon, URL, SĐT VN; upload MIME + kích thước |
| R13 | Admin hiện giá trị bịa: ảnh picsum, điểm 5.0, giờ/giá/tags mặc định, "AI Summary" bịa; nút "AI tạo Tags & SEO" là template | `page.tsx:321-339, 464, 502, 510, 515-516, 715, 728-743` | Admin không thấy lỗi dữ liệu thật; mô tả bịa được lưu | Hiện "Chưa có …" + badge chất lượng; bỏ hoặc nối AI thật cho nút AI (**Q188**) | Admin | render khi thiếu trường |
| R14 | Validation đầu vào yếu: không `MaxLength`, tên toàn khoảng trắng vẫn qua, giá/giờ tự do, không kiểm trùng khi tạo/sửa | DTO; `svc:615-697` | Dữ liệu bẩn, trùng quán | DTO: trim + not-blank, `MaxLength`, `IsUrl`, định dạng SĐT; giờ/giá theo luật ingestion (`INVALID_OPENING_HOURS`, `INVALID_PRICE_RANGE`); cảnh báo trùng (tên + địa chỉ bỏ dấu, SĐT, gần) khi tạo | BE, Admin | DTO spec; duplicate warning spec |

### P2: cải thiện

| ID | Vấn đề | Bằng chứng | Đề xuất | Repo |
|---|---|---|---|---|
| R15 | Approve/reject không nguyên tử | `svc:2899-2958` | `findOneAndUpdate` có điều kiện trạng thái; 409 nếu đổi giữa chừng; test đồng thời | BE |
| R16 | Quán đã từ chối không duyệt lại được trên UI; BE cho reject cả quán đang công khai | `svc:124-126, 2903-2908` | Chốt nghiệp vụ: lọc "Đã từ chối" + "Xem xét lại"; "Gỡ công khai" là action riêng có lý do | BE, Admin |
| R17 | Hàng chờ không có tìm kiếm/lọc/sắp xếp; không có bulk reject | `ReviewQueuePanel.tsx`, `query-review-queue.dto.ts` | Thêm lọc nguồn, lý do, lô nhập; bulk reject chỉ khi người dùng yêu cầu | BE, Admin |
| R18 | Toggle không xác nhận, báo bằng `alert()`; `status` thiếu hiện "Mở cửa"; quán cách ly có nút "Mở cửa" | `page.tsx:129-187, 452, 532-548` | Dialog xác nhận + toast; `status` thiếu = "Không rõ"; ẩn toggle khi `requiresManualReview` | Admin |
| R19 | Yêu thích vẫn hiện quán bị từ chối/cách ly | `favorites.service.ts:21` | Lọc hoặc đánh dấu "Không còn hiển thị" | BE (+ Web/Mobile) |
| R20 | Mobile không hiện trạng thái đóng cửa | `restaurant/[id].tsx` | Badge giống Web | Mobile |
| R21 | `slug` không unique, owner đặt tuỳ ý | schema `:184`; DTO | Sinh slug ở BE, unique; owner không đặt | BE |
| R22 | Mã cũ ở BE `src/` dễ đọc nhầm | `nest-cli.json` | Ghi chú README hoặc xoá ở task dọn dẹp riêng | BE |

## 8. Kế hoạch triển khai cho phiên sau (chờ duyệt)

Nguyên tắc: mỗi PR một repo, một mục đích; branch mới từ `main` vừa fetch; commit `[feat]: thien ...` / `[fix]: thien ...`; không merge, không deploy; test ghi dữ liệu chỉ dùng MongoDB local tạm (công thức E2E của phiên 49–50: `mongo:7.0` trên `127.0.0.1`, Core build từ `main`).

| Bước | PR | Nội dung | Phụ thuộc |
|---|---|---|---|
| 1 | **BE-1** `fix/restaurant-public-data-honesty` | R01 (mapper không tự điền, cả DTO Admin), R08 (món của quán ẩn), R03 (nếu Q106 = ẩn bằng bộ lọc), R19 | Q184, Q106. **Mobile-1 phải sẵn sàng trước khi deploy BE-1** |
| 2 | **BE-2** `fix/restaurant-write-integrity` | R04 (bỏ điểm khỏi DTO), R09 phần kiểm URL, R14 (DTO + cảnh báo trùng), R21, R10 (audit tạo/sửa/trạng thái/nhãn/xoá) | Q185 (phần duyệt lại để BE-3 nếu chọn bản nháp) |
| 3 | **BE-3** `feat/restaurant-approval-quality-gate` | R07 (đánh giá chất lượng bản ghi đã lưu + `qualityIssues` trong hàng chờ + chặn approve khi có lỗi chặn), R15, R16, R17 (lọc hàng chờ), R06 phần BE (lọc/sắp xếp admin list), R11 (theo Q186) | Q186, Q189 |
| 4 | **Admin-1** `feat/restaurant-management-completion` | R06 (phân trang/tìm/lọc phía server), R05 + R13 (bỏ giá trị giả, form trống), R12 (trường ảnh/toạ độ/SĐT/link nguồn, theo Q187), R07 UI (issues, ảnh, bản đồ, link nguồn trong hàng chờ; bulk báo quán bị chặn), R18, lịch sử đầy đủ (R10) | BE-2, BE-3 |
| 5 | **Web-1** `fix/restaurant-missing-fields` | hiện "Chưa có thông tin" cho SĐT/giờ/giá `null`; ẩn link `tel:` khi `null` | BE-1 (contract) |
| 6 | **Mobile-1** `fix/restaurant-honest-fallbacks` | R02, R20; xử lý `null` | trước khi deploy BE-1; cần EAS update (Q14) |

**Thứ tự merge/deploy đề xuất:** Mobile-1 + Web-1 (chịu được cả chuỗi cũ lẫn `null`) → BE-1 → BE-2 → BE-3 → Admin-1. Merge FE `main` hay Admin `main` sẽ tự deploy Vercel Production.

**Dữ liệu production:** sửa R01 chỉ đổi cách trả dữ liệu, không cần ghi Atlas. Chưa biết đã có bao nhiêu giá trị giả bị ghi ngược vào DB qua form sửa: cần `ATLAS_READONLY_URI` (Q110) để đếm (chỉ đọc). Mọi việc dọn dữ liệu là task riêng, có dry-run và manifest, và chỉ làm khi người dùng duyệt.

**Ngoài phạm vi:** Menu Management (sau khi nghiệm thu mục 9), apply import từ Admin, bulk reject, AI tạo mô tả thật.

## 9. Checklist nghiệm thu

| # | Tiêu chí | Cách kiểm (DB local / mock, không dùng production để ghi) |
|---|---|---|
| 1 | CRUD đúng | Tạo/sửa/xoá (hoặc lưu trữ) theo từng vai; danh sách Admin thấy đủ quán khi tổng > 100; tìm kiếm phía server tìm được quán ở trang 2+ |
| 2 | Validation đủ | Tên rỗng/khoảng trắng, quá dài, URL `javascript:`/không `http(s)`, toạ độ `[0,0]`/ngoài biên, SĐT sai, giờ/giá sai định dạng → 400 với thông báo tiếng Việt ở Admin; cảnh báo trùng khi tạo quán trùng tên + địa chỉ |
| 3 | Data Quality giải thích lỗi | Hàng chờ hiện `qualityIssues` (mã + lý do tiếng Việt + mức chặn/cảnh báo) cho từng quán; khớp luật ingestion |
| 4 | Duyệt/từ chối đúng trạng thái | approve → `open`/`approved`, gỡ cờ, có audit; reject cần lý do; quán có lỗi chặn → 422; hai admin đồng thời → một thành công, một 409; quán đã từ chối có đường xem xét lại theo nghiệp vụ đã chốt |
| 5 | Duyệt hàng loạt an toàn | Chỉ chọn trong trang; mỗi quán qua đủ kiểm tra; báo riêng quán bị chặn/409/403; refresh; không duyệt quán không còn chờ |
| 6 | RBAC ở BE | Ma trận mục 5 chạy bằng API trực tiếp (không qua UI) cho user/owner/admin có và không có từng quyền/super_admin; owner không đặt điểm, không sửa quán người khác |
| 7 | Không công khai quán chưa đủ điều kiện | pending/cách ly/từ chối/demo (theo Q106) không ra ở **mọi** đường mục 4.5, kể cả `/dishes`, `/dishes/:id`, `/restaurants/menu/all` |
| 8 | Web và Mobile nhận đúng dữ liệu | Quán thiếu SĐT/giá/giờ hiện "Chưa có thông tin", không có link gọi; quán đóng cửa có badge trên cả hai; quán vừa duyệt xuất hiện ở lần tải sau |
| 9 | Ảnh và thông tin chính xác | Không ảnh stock/picsum ở Admin, Web, Mobile; ảnh sửa từ Admin hiện ở Web/Mobile; không giá trị tự điền nào trong response (contract test) |
| 10 | Test đủ 3 loại | Mỗi PR có test thành công, thất bại, biên; BE `test:microservices` toàn bộ xanh; Admin/Web `npm test`, `tsc`, lint, build; E2E local (Mongo tạm) cho luồng tạo → chờ duyệt → duyệt → công khai → Web/Mobile API |

## 10. Câu hỏi cần người dùng quyết định

| Câu | Nội dung | Đề xuất |
|---|---|---|
| Q184 | R01: đổi hợp đồng công khai để trường thiếu trả `null` (SĐT, giá, giờ, địa chỉ, tên, loại món) thay vì chuỗi giả? | **Có**, trả `null`; Mobile-1 và Web-1 merge trước BE-1 |
| Q185 | R09: owner sửa quán đã công khai. A: sửa tên/địa chỉ/ảnh/link nguồn thì quán quay lại hàng chờ (ẩn tới khi duyệt); B: lưu bản nháp, quán cũ vẫn hiện, admin duyệt bản nháp; C: lên ngay, chỉ kiểm URL + audit | **C ngay trong BE-2** (rủi ro thấp, nhanh), B là task sau nếu cần |
| Q186 | R11: xoá quán. A: xoá mềm (lưu trữ, khôi phục được, giữ review/món); B: giữ xoá cứng nhưng chặn khi còn review/món/lộ trình và ghi audit | **A** |
| Q187 | R12: ảnh quán. A: upload lưu GridFS (giống avatar F1, miễn phí); B: chỉ nhập URL có kiểm | **A** nếu muốn sửa nhóm ảnh sai từ Admin; nếu không thì B |
| Q188 | R13: nút "AI Tự Động Tạo Tags & SEO" (đang là câu mẫu) | **Bỏ** ở Admin-1; nối AI thật là task riêng |
| Q189 | R07: lỗi nào chặn duyệt, lỗi nào chỉ cảnh báo? | Chặn: thiếu/rỗng tên, địa chỉ, toạ độ hợp lệ; `isDemo`. Cảnh báo (vẫn duyệt được, bắt buộc ghi chú): thiếu giá, giờ, ảnh, SĐT, link nguồn. Liên quan Q112 |
| Q190 | Thứ tự PR mục 8 và phạm vi phiên 52: làm BE-1 trước? | **Có**: Mobile-1 + Web-1 + BE-1 trong phiên 52 |
| (cũ) | Q106 (ẩn demo bằng bộ lọc), Q110 (Atlas chỉ đọc), Q111/Q112/Q125 (tiêu chí duyệt Cluster01), Q117 (E2E bulk approval) | vẫn mở; Q106 và Q112 cần trả lời trước BE-1/BE-3 |

## 11. Giới hạn của audit

- Không chạy test, build hay E2E trong phiên này; số test là số đã ghi ở các phiên trước.
- Không đăng nhập Admin hay gọi API cần token trên production. Phần món ăn của quán ẩn bị lộ chỉ được xác nhận bằng đọc mã.
- Chưa đọc cách Planning hiển thị lộ trình có quán bị xoá, và cách AI chat lưu đệm danh sách quán.
- Chưa biết DB production có bao nhiêu giá trị giả đã bị lưu thật (cần Q110).

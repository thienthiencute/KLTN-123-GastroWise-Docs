# Nhật ký phiên: Admin FE RBAC, test và bắt đầu Owner Reviews (2026-12-10 → 2026-12-11, phiên 22)

Phiên 22 có các bước sau:
1. Khôi phục ngữ cảnh (chỉ đọc).
2. Viết test còn thiếu cho Admin FE RBAC và rà soát gating, đối chiếu BE #54/#55. Chưa commit theo yêu cầu.
3. Người dùng chốt Q70–Q73 và giao task "Owner Reviews + Real Analytics + E2E". Claude đọc contract #55, phát hiện thêm chỗ BE trả dữ liệu giả, và bắt đầu code.
4. Người dùng dừng task giữa chừng để bàn giao.

Kết quả:

| Task | Trạng thái | Ghi chú |
|---|---|---|
| Test helper + rà soát gating (bước 2) | **PASS** | tsc 0, test 127/127, lint 0E/12W, build OK (đo trước bước 3) |
| Owner Reviews + Real Analytics + E2E (bước 3) | **PARTIAL** | mới làm phần nền; chưa có trang, chưa E2E; 3 test route đang đỏ |

Mọi thay đổi Admin FE đều **chưa commit**, nằm chồng lên `d2241ba` trong `wt-admin-rbac`. Sao lưu ở `wt-admin-rbac/.temp/rbac-wip/s22/` (`tracked.patch` + `untracked.tgz`; `.temp` được gitignore).

## 1. Khôi phục (chỉ đọc, 2026-12-10)

- GitHub giống hệt bàn giao `0a46001`: không có merge, review hay comment mới.
- `main` không đổi: BE `7895336`, FE `d9d6c90`, Admin `2ae18ed`, Mobile `5019d76`, AI `9932854`, Docs `74d7ea5`.
- BE #54 (`1b3c9f4`) và #55 (`9679133`): CLEAN, CI xanh, 0 review.
- Nhánh Admin `feat/granular-admin-permissions` vẫn 404 trên GitHub.
- `wt-admin-rbac` sạch ở `d2241ba`; chạy lại `tsc` 0 lỗi, test 43/43.
- Workflow backup MongoDB theo lịch của BE vẫn thất bại (lần gần nhất 2026-12-10 08:04 UTC).

## 2. Test helper và rà soát gating (2026-12-11)

### 2.1 File mới (chưa commit)

Tất cả nằm trong `src/shared/lib/__tests__/`:
- `permissions.test.ts`:
  - catalog FE trùng 22/22 quyền của BE #54 (tên và thứ tự);
  - `effectivePermissions` / `hasPermission*` theo từng vai; owner/user có danh sách quyền giả vẫn không được quyền nào;
  - luật route: mỗi trang yêu cầu quyền đọc của endpoint dữ liệu; quyền ghi không mở trang đọc; trang con, query, dấu `/` cuối cho cùng kết quả;
  - luật quản lý user và phân quyền.
- `dashboard-access.test.ts`: mỗi widget cần đúng quyền đọc của nó; owner chỉ thấy số quán của mình; có test `readListTotal`.
- `permission-editor.test.ts`:
  - đọc catalog, lỗi định dạng thì báo lỗi chứ không đoán;
  - so sánh catalog, nhóm theo module, chọn từng quyền hoặc cả nhóm;
  - payload thay toàn bộ danh sách (`[]` là thu hồi hết), không gửi tên ngoài catalog;
  - cảnh báo chỉ hiển thị, không tự thêm quyền.
- `permission-dialog.test.tsx`: render (`react-dom/server`) và tương tác. Dialog không dùng hook nên test gọi nó như hàm, duyệt cây element rồi gọi `onClick`/`onChange` thật. Không cài thêm thư viện.

### 2.2 Sửa lỗi

`src/app/ai-insights/page.tsx`: admin có `analytics.read` nhưng không có `restaurants.read` (hoặc request lỗi) từng thấy "0+" nhà hàng. Giờ hiện "—" kèm "Cần quyền restaurants.read" (khi thiếu quyền) hoặc "Chưa có số liệu" (khi lỗi hoặc đang tải). CSV ghi "Không có quyền xem" thay cho 0.

### 2.3 Kiểm chứng

| Lệnh | Kết quả |
|---|---|
| `npx tsc --noEmit` | 0 lỗi |
| `npm test` | **127/127** (trước 43) |
| `npm run lint` | 0 lỗi, 12 cảnh báo (bằng mốc cũ: `<img>`, `exhaustive-deps`) |
| `npm run build` | OK, 16 trang |

Kiểm tra bằng đột biến (sửa tạm code, chạy test, rồi khôi phục; `git status` xác nhận code nguồn không đổi):
- cho owner/user hưởng danh sách quyền đã lưu: 5 test fail;
- cho owner vào `/reviews`: 2 test fail;
- bật nút Lưu khi không có thay đổi: 1 test fail.

### 2.4 Kết quả rà soát (đọc code BE #54 ở `wt-be-rbac`)

- Sidebar và route guard dùng chung `canAccessAdminRoute`.
- Restaurants: đổi `status`/`isVerified`/`isFeatured` cần thêm `restaurants.approve`, khớp `RESTAURANT_APPROVAL_FIELDS` trong service. Owner được đổi status trừ quán đang chờ duyệt (BE chặn). Xoá không có owner.
- Menu: owner được tạo/sửa/xoá món (endpoint `OwnerScoped`).
- Reviews: sửa/xoá cần `reviews.moderate`; quét sentiment cần `system.maintenance`.
- Users: theo `UsersController`. Phân quyền chỉ super_admin làm, chỉ áp cho tài khoản admin. `GET /admin/permissions` là `@Roles('admin')`.
- Contacts: theo `contacts.*`. Itineraries: người tạo luôn thao tác được lộ trình của mình, người khác cần `itineraries.manage` (Planning).
- BE #55 chỉ thêm module mới, không đổi contract nào mà Admin FE đang dùng.

## 3. Quyết định của người dùng (2026-12-11)

- **Q70:** chấp nhận contract #55. Owner xem review quán mình, được pin/unpin và feature/unfeature, không ẩn hay xoá. BE tự xác định phạm vi; không gửi `ownerId`; không review giả.
- **Q71:** `analytics.read` mở thống kê và biểu đồ phân tích, kể cả thống kê review tổng hợp, mà không cần `reviews.read`. Xem danh sách review chi tiết vẫn cần `reviews.read`.
- **Q72:** owner xem được review bị ẩn của quán mình, **chỉ đọc**. Giao diện phân biệt review đang hiển thị và review bị ẩn. Nếu BE chưa đủ thì ghi nhận và đề xuất task BE riêng.
- **Q73:** bỏ dữ liệu giả trên Dashboard và AI Insights ('+28.4%', '+12 quán mới', '89%', '15%', biểu đồ hoạt động giả), kể cả trong CSV. Thiếu dữ liệu hay lỗi thì hiện trạng thái rõ ràng, không thay bằng 0.
- Phạm vi: chỉ sửa Admin FE. Không sửa BE, Docs (trừ bàn giao), User FE, Mobile, AI. Không push, không PR cho tới khi kiểm thử xong.

## 4. Contract #55 (đọc trực tiếp từ `wt-be-owner-reviews` `9679133`)

- Controller `@Controller('admin/owner/reviews')` với `@Roles('owner')` ở mức class. `RolesGuard` chỉ cho super_admin đi qua route `admin`, nên **super_admin và admin nhận 403** ở đây.
- `GET`:
  - query (`QueryOwnerReviewsDto`): `page` 1–1000, `limit` 1–100 (mặc định 10), `search` ≤ 100, `status` `all|active|hidden|pending`, `restaurantId` (MongoId, phải thuộc owner, nếu không thì 403);
  - trả `{ data, total, page, limit, totalPages }`. `data` là document Review có `restaurantId` populate `tenQuan diaChi`, sắp theo `isFeatured` giảm dần rồi `createdAt` giảm dần;
  - owner chưa có quán thì trả danh sách rỗng.
- `PATCH /:id`:
  - body chỉ `{ isFeatured?: boolean, pinnedAt?: ISO | null }`; key khác trả 400; body rỗng trả 400;
  - review không tồn tại trả 404; quán không thuộc owner trả 403;
  - trả review đã cập nhật (có populate).
- Các trường của Review (schema): `userName`, `noiDung`, `diemReview`, `aiSentimentLabel`, `status` (`active|hidden|pending`, mặc định `active`), `isFeatured`, `pinnedAt`, `createdAt`.

## 5. Chỗ BE trả dữ liệu giả hoặc chưa đáp ứng (đề xuất task BE riêng, chưa sửa)

1. **`GET /reviews/stats`** (`reviews.service.ts`, `getReviewStats`): khi chưa có review, trả số bịa (`positivePercent: 85`, `negativePercent: 5`, `neutralPercent: 10`, `avgRating: 4.8` và các count suy ra). Ngoài ra `avgRating` dùng `|| 4.8` khi không có điểm. FE dự kiến coi `totalReviews === 0` là "chưa có dữ liệu" và bỏ qua phần trăm.
2. **`GET /favorites/top`** (`favorites.service.ts`, `getTopFavoritedRestaurants`): khi chưa ai lưu quán (hoặc aggregate lỗi), trả top quán theo điểm kèm số lượt lưu bịa `count = max(1, 24 − 3i)`. FE không phân biệt được với dữ liệu thật nếu không dò theo chữ ký này (Q74).
3. **#55 PATCH** không kiểm tra `status`: owner vẫn pin/feature được review đã bị ẩn. Q72 yêu cầu review ẩn chỉ đọc, nên FE sẽ chặn ở giao diện, nhưng BE cần chặn thật (Q76).
4. **#55 GET** sắp xếp không dùng `pinnedAt`: ghim không đẩy review lên đầu. Cần người dùng xác nhận ý nghĩa của "ghim" (Q77).
5. Không có dữ liệu đặt bàn (booking) ở BE. Series "Lượt đặt bàn" của biểu đồ hoạt động không có nguồn thật và sẽ bị bỏ. Lượt tạo lộ trình có thể tính từ `GET /itineraries/all` (trường `created_at`, cần `itineraries.read`) (Q75).

Lỗi FE phát hiện thêm (chưa sửa): Dashboard "Đánh giá gần nhất" đọc `tenNguoiDung`, nhưng schema Review dùng `userName`, nên tên người viết luôn ra "Khách hàng".

## 6. Code đã bắt đầu (chưa commit, chưa xong)

- `src/shared/lib/permissions.ts`:
  - `RouteAccessRule.ownerOnly`;
  - luật `/owner-reviews` (`permissions: []`, `ownerAllowed: true`, `ownerOnly: true`): chỉ owner, kể cả super_admin cũng bị chặn;
  - `canAccessRoute` xử lý `ownerOnly` trước nhánh super_admin;
  - hàm mới `isOwnerOnlyRoute`.
- `src/shared/lib/auth.ts`: re-export `isOwnerOnlyRoute`.
- `src/shared/components/layout/AdminLayout.tsx`: thêm mục sidebar "Đánh giá quán của tôi" (`/owner-reviews`, icon `MessageSquareHeart`); màn Access Denied có câu riêng cho trang owner-only.
- `src/modules/owner-reviews/owner-reviews.ts` (mới, logic thuần):
  - `buildOwnerReviewsQuery`: chỉ các key DTO chấp nhận, kẹp giá trị trong khoảng hợp lệ, không có `ownerId`;
  - `parseOwnerReview` / `parseOwnerReviewsResponse`: chặt, sai định dạng thì báo lỗi chứ không trả danh sách rỗng;
  - `isOwnerReviewReadOnly` (review `hidden` chỉ đọc), `describeOwnerReviewStatus`;
  - `buildPinPayload` / `buildFeaturePayload`;
  - `describeOwnerReviewError` (thông báo cho 403/404/400).

**Chưa làm:**
- trang `src/app/owner-reviews/page.tsx`. Hiện **sidebar của owner trỏ tới trang chưa tồn tại (404)**;
- test cho `owner-reviews.ts`; cập nhật `permissions.test.ts` cho luật owner-only (đang có 3 test đỏ);
- Q71: chuyển thống kê review tổng hợp trên Dashboard sang `analytics.read`;
- Q73: bỏ dữ liệu giả Dashboard + AI Insights + CSV (kể cả `picsum`, `diemTrungBinh || 5`, `diaChi || 'TP. Hồ Chí Minh'`, biểu đồ tròn `|| 1`);
- E2E 4 vai, Edge headless, build trên trạng thái mới.

## 7. Kiểm chứng lúc bàn giao (trạng thái dở dang)

| Lệnh | Kết quả |
|---|---|
| `npx tsc --noEmit` | 0 lỗi |
| `npm test` | **124/127**. 3 test fail, đều trong `permissions.test.ts › route rules`: "requires the read permission…", "each permission opens exactly…", "super_admin reaches every page". Lý do: test viết trước khi có luật `/owner-reviews` (owner-only, `permissions: []`). Đây là test cần cập nhật, không phải lỗi phân quyền. |
| `npm run lint` | 0 lỗi, 12 cảnh báo |
| `npm run build` | **chưa chạy** trên trạng thái này |
| E2E, Edge headless | **chưa chạy** |

## 8. Việc tiếp theo

Xem mục 17 của `HANDOFF_SESSION.md` (bắt đầu nhanh phiên 23).

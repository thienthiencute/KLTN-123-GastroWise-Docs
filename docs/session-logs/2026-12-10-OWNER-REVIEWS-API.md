# Nhật ký phiên: Owner Reviews API + Admin FE RBAC (tiếp) (2026-12-10, phiên 21)

Phiên 21 có các bước sau:
1. Khôi phục ngữ cảnh (chỉ đọc).
2. Người dùng giao tiếp Admin FE RBAC. Claude **dừng** vì phát hiện BE #54 không đáp ứng yêu cầu "Owner quản lý review quán mình".
3. Người dùng chọn hướng A: thêm Owner Reviews API trong một PR BE riêng.
4. BE PR #55 hoàn tất, CI xanh.
5. Admin FE làm tiếp các phần không phụ thuộc #55.
6. Người dùng dừng để bàn giao, khi đang viết test helper.

Kết quả:

| Task | Trạng thái | Ghi chú |
|---|---|---|
| BE Owner Reviews API | **PASS WITH CONDITIONS** | PR #55 mở, chờ review |
| Admin FE RBAC | **PARTIAL** | 2 commit WIP chỉ ở local, chưa push, chưa PR |

## 1. Khôi phục (chỉ đọc)

- GitHub giống hệt bàn giao `ea13cb1`. Không có merge, review hay comment mới.
- Nhánh `main` của 6 repo:

  | Repo | `main` |
  |---|---|
  | BE | `7895336` |
  | FE | `d9d6c90` |
  | Admin | `2ae18ed` |
  | Mobile | `5019d76` |
  | AI | `9932854` |
  | Docs | `74d7ea5` |

- Code dở dang của phiên 20 trong `wt-admin-rbac` giống hệt bản sao `.temp/rbac-wip/`:
  - `git diff` trùng từng byte với `tracked.patch`;
  - 5 file mới trùng với `untracked.tgz`.
- `npx tsc --noEmit`: 20 lỗi, tất cả trong `auth.test.ts`.

## 2. Dừng vì contract BE #54 không đáp ứng (theo quy tắc của người dùng)

Yêu cầu: "Owner quản lý được review thuộc nhà hàng của mình, không mở rộng quyền ngầm."

Đối chiếu với source BE #54 (`1b3c9f4`):
- **Xem danh sách:** `GET /admin/reviews` chỉ dành cho role admin có `@RequirePermissions('reviews.read')`. Ghi chú trong code nói rõ owner không được dùng.
- **Endpoint công khai thay thế:** `GET /reviews/restaurant/:id` trả review giả (`generateFallbackReviews`) khi quán chưa có review.
- **Sửa/xoá:** `PATCH/DELETE /reviews/:id` chỉ cho người có `reviews.moderate` hoặc chính tác giả review. Owner không bao giờ có permission.
- **Phát hiện thêm:** trên Admin `main`, Owner đang xem được **review của mọi nhà hàng** qua `/reviews/all`.

Claude dừng và đưa ra 3 hướng xử lý.

## 3. Quyết định của người dùng (hướng A)

- Thêm Owner Reviews API trong **PR BE riêng, không sửa #54**.
- Owner xem được review của nhà hàng mình sở hữu.
- Owner chỉ được cập nhật `pinnedAt` và `isFeatured`. Không ẩn, không xoá, không kiểm duyệt.
- Không xem hay sửa review của nhà hàng khác. Không dùng review giả.
- Ownership xác minh từ tài khoản đăng nhập, không nhận `ownerId` từ client.
- Admin FE: làm tiếp các phần không phụ thuộc; **chưa tích hợp Owner Reviews cho tới khi contract BE hoàn tất**.
- Được commit WIP ở local (trả lời Q69).

## 4. BE PR #55: Owner Reviews API

**Thông tin nhánh:**
- Worktree: `/Users/thin/Developer/Gastrowise/wt-be-owner-reviews`. `node_modules` là symlink sang clone BE (đã gitignore).
- Nhánh `feat/owner-reviews-api`, tạo từ `main` `7895336`.
- Commit `9679133` `[feat]: thien add owner reviews api`.
- PR: https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/55. Trạng thái: mở, CI xanh, `mergeable=CLEAN`, 0 review.
- Merge thử với #54 (`git merge-tree 1b3c9f4 9679133`): **không xung đột**.

**Thiết kế:**
- Module riêng `apps/core-service/src/owner-reviews/`, đăng ký trong `app.module.ts`. #54 không sửa file này, nên hai PR không xung đột.
- Không sửa `reviews.module.ts` hay `reviews.controller.ts` (các file #54 có sửa).
- Hai endpoint đều có `@Roles('owner')`, `JwtAuthGuard` và `RolesGuard`.
- Admin, super_admin, user nhận 403; ẩn danh nhận 401.

**`GET /api/v1/admin/owner/reviews`:**

| Tham số query | Ràng buộc |
|---|---|
| `page` | 1–1000 |
| `limit` | 1–100, mặc định 10 |
| `search` | ≤ 100 ký tự, đã escape regex, tìm trong `noiDung` và `userName` |
| `status` | `all`, `active`, `hidden` hoặc `pending` |
| `restaurantId` | MongoId; phải thuộc owner, nếu không trả 403 (kể cả id không tồn tại) |

- Phạm vi: các quán có `Restaurant.ownerId` = id người dùng trong JWT. JwtStrategy đọc user từ DB ở mỗi request.
- Trả về `{ data, total, page, limit, totalPages }`, cùng shape với `/reviews/all`. `restaurantId` được populate `tenQuan diaChi`.
- Owner chưa có quán, hoặc quán chưa có review: trả trang rỗng, không có review giả.
- Owner thấy cả review `hidden` của quán mình (chỉ đọc). Đây là quyết định của Claude; người dùng cần xem lại (Q72).

**`PATCH /api/v1/admin/owner/reviews/:id`:**
- Body chỉ nhận `isFeatured` (boolean) và/hoặc `pinnedAt` (chuỗi ISO hoặc `null`). Body rỗng trả 400.
- Mọi key khác (`status`, `noiDung`, `diemReview`, `restaurantId`, `ownerId`…) trả **400**:
  - body khai báo kiểu `Record<string, unknown>` để ValidationPipe toàn cục (`whitelist`) không âm thầm bỏ key;
  - một `ValidationPipe` riêng (`forbidNonWhitelisted`, `expectedType: UpdateOwnerReviewDto`) từ chối key thừa.
- Review không tồn tại hoặc id sai định dạng: 404. Quán của review không thuộc owner (hoặc đã bị xoá): 403.
- Lệnh ghi là `findOneAndUpdate({ _id, restaurantId }, { $set: { isFeatured?, pinnedAt? } })`.
- Không có route DELETE. `PATCH/DELETE /reviews/:id` cũ vẫn trả 403 cho owner.

**Kiểm thử BE:**

| Lệnh | Kết quả |
|---|---|
| `npx tsc -p tsconfig.build.json --noEmit` (lệnh CI) | 0 lỗi |
| `npx tsc --noEmit -p tsconfig.json` | 9 lỗi, bằng mốc `main`; tất cả nằm trong spec cũ |
| `npm run build:shared && npm run build:all` | OK |
| `npm run test:microservices` | **565/565** (mốc main 529, thêm 36) |
| `npm run test:e2e:safety` | 9/9 |
| ESLint, file production mới | 0 lỗi |
| ESLint, `owner-reviews.spec.ts` | 177 lỗi `no-unsafe-*`; spec tích hợp của #54 cũng có 174. Bước ESLint của CI chỉ mang tính tham khảo. |
| CI GitHub (#55) | Build/Typecheck/Lint/Test SUCCESS; Python syntax SUCCESS |
| E2E thật | **58/58** |

Chi tiết E2E thật:
- Môi trường: Core build thật, Mongo riêng `gw-owner-reviews-e2e-mongo` ở 127.0.0.1:27120, Core ở :3921, DB `gw_owner_reviews_core`.
- Lần chạy đầu 57/58. Ca lỗi là lỗi của script (EJSON bọc ngày thành `{$date}`), không phải lỗi API. Sửa script rồi chạy lại: 58/58.
- Container đã gỡ, `env.sh` đã xoá.

Test mới trong `owner-reviews.spec.ts`:
- **Unit service (15):** phạm vi quán, quán khác, `restaurantId` lạ, trang rỗng, lọc status và search (escape), phân trang, ghim/bỏ ghim, bật/tắt nổi bật, chỉ ghi 2 trường, 403, 404, body rỗng.
- **HTTP (21):** dùng JwtStrategy, RolesGuard, ValidationPipe thật và cùng prefix với `main.ts`.
  - Bỏ qua `ownerId` gửi từ client.
  - 6 kiểu body bị cấm trả 400.
  - Owner không ẩn/xoá được qua `/reviews/:id`.
  - Admin, super_admin, user nhận 403; ẩn danh nhận 401.
  - Admin và super_admin vẫn `PATCH`/`DELETE` `/reviews/:id` và `GET /reviews/all` bình thường.

E2E còn kiểm tra:
- Chuyển quyền sở hữu quán trong DB: owner cũ mất quyền ngay.
- Hạ role owner xuống user, dùng lại token cũ: nhận 403.

Bộ E2E (local, gitignored): `wt-be-owner-reviews/.temp/owner-reviews-e2e/` (`make-env.sh`, `up.sh`, `run_e2e.py`, `down.sh`, `README.md`, `results.json`).

Follow-up sau khi #54 và #55 cùng merge: thêm `OwnerReviewsController` vào `endpoint-permission-coverage.spec.ts` của #54 (spec này dùng danh sách controller cố định), đánh dấu owner-scoped hoặc exempt.

## 5. Admin FE (worktree `wt-admin-rbac`, nhánh `feat/granular-admin-permissions`)

**Các commit (chỉ local, chưa push; GitHub 404):**

| Commit | Nội dung |
|---|---|
| `e94d98a` | `[wip]: thien admin fe granular rbac work in progress (local only)`: toàn bộ code phiên 20 (13 file) |
| `d2241ba` | `[wip]: thien gate data quality, dashboard, ai insights by permission (local only)`: phần làm trong phiên 21 (8 file) |

Sao lưu thêm: `.temp/rbac-wip/patches/0001-*.patch` và `0002-*.patch` (`git format-patch 2ae18ed..HEAD`).

**Đã làm trong phiên 21:**
- `src/shared/lib/__tests__/auth.test.ts`: viết lại phần RBAC theo chữ ký mới; hết 20 lỗi `tsc`.
  - Có test hierarchy với actor object, test `users.manage`, test tự quản lý chính mình.
  - Gán role: admin chỉ được `user`/`owner`.
  - Ma trận route × quyền × owner, `missingRoutePermissions`, ranh giới prefix và query string.
- `src/app/data-quality/page.tsx`: `isAdmin` đổi thành `can('data_quality.preview')`, là lớp kiểm tra thứ hai sau route guard.
- `src/modules/data-quality/ReviewQueuePanel.tsx`:
  - nút Duyệt chỉ hiện khi có `data_quality.approve`, nút Từ chối chỉ hiện khi có `data_quality.reject`;
  - `submitAction` kiểm tra lại quyền;
  - thiếu cả hai quyền thì hiện nhãn "Chế độ chỉ xem".
- `src/shared/lib/dashboard-access.ts` (mới): `getDashboardAccess(actor)`, `readListTotal`, `ADMIN_RESTAURANT_COUNT_PARAMS`.

  | Widget | Điều kiện hiển thị |
  |---|---|
  | Số nhà hàng | owner, hoặc `restaurants.read` |
  | Số người dùng, người dùng mới | `users.read` |
  | Số review, sentiment, review gần đây | `reviews.read` |
  | Số lộ trình | `itineraries.read` |
  | Top yêu thích, biểu đồ hoạt động, số liệu AI Insights | `analytics.read` |

- `src/app/page.tsx` (Dashboard):
  - mỗi widget chỉ gọi API và chỉ hiển thị khi có quyền;
  - số nhà hàng lấy từ `GET /admin/restaurants` (owner chỉ đếm quán của mình); review gần đây lấy từ `GET /admin/reviews`;
  - không gọi endpoint công khai (`/reviews/all`, `/reviews/stats`, `/favorites/top`) khi thiếu quyền, để không mở rộng quyền ngầm;
  - không có quyền nào: hiện thông báo `data-testid="dashboard-no-widgets"`.
- `src/app/ai-insights/page.tsx`:
  - cần `analytics.read` mới tải số liệu và hiện nút xuất CSV/PDF; thiếu quyền thì hiện `ai-insights-no-access`;
  - số nhà hàng chỉ lấy khi có thêm `restaurants.read` (qua `/admin/restaurants`);
  - giá trị ban đầu 178/1450/88 đổi thành 0, để không hiện số giả trong lúc tải hoặc khi thiếu `restaurants.read`.
- `src/modules/users/permission-editor.ts`: nhãn `analytics.read` đổi thành "Xem số liệu tổng quan, AI Insights, xuất ma trận tương tác".
- `tsconfig.test.json`:
  - thêm `"jsx": "react-jsx"`;
  - `include` thêm `permissions.ts`, `dashboard-access.ts`, `permission-editor.ts`, `PermissionManagerDialog.tsx`, `__tests__/**/*.tsx`.

**Kiểm thử Admin FE (trên `d2241ba`):**

| Lệnh | Kết quả |
|---|---|
| `npx tsc --noEmit` | 0 lỗi |
| `npm test` | **43/43** (main 42; `auth.test.ts` được viết lại) |
| `npm run lint` | 0 error, 12 warning (`no-img-element`, `exhaustive-deps`). Chưa đo lại mốc `main`. |
| `npm run build` | OK (16 trang tĩnh) |
| E2E / kiểm tra giao diện | **chưa chạy** |

## 6. Chưa làm (Admin FE)

1. **Test mới**, viết trong `src/shared/lib/__tests__/` để khớp glob của script `npm test`:
   - `permissions.test.ts`;
   - `dashboard-access.test.ts`;
   - `permission-editor.test.ts`;
   - `permission-dialog.test.tsx`: render `PermissionManagerDialog` bằng `react-dom/server` `renderToStaticMarkup`, kiểm tra các trạng thái `loading|ready|saving|error|forbidden`, checkbox, diff, nút Lưu bị disable.

   `tsconfig.test.json` đã sẵn sàng nhưng chưa biên dịch thử với file `.tsx`. Chưa có file test nào được tạo (bị dừng trước khi ghi).
2. **Tích hợp Owner Reviews** (chỉ làm khi contract #55 đã được người dùng chấp nhận; Q70):
   - `ROUTE_ACCESS_RULES` `/reviews`: cho owner vào; dữ liệu lấy từ `GET /admin/owner/reviews`;
   - nút ghim/nổi bật gọi `PATCH /admin/owner/reviews/:id`;
   - ẩn nút ẩn/xoá/quét sentiment với owner;
   - widget review trên Dashboard cho owner.
3. E2E thật với BE #54 + #55:
   - dựng một worktree tạm, merge local `1b3c9f4` + `9679133`, không push;
   - proxy cho Core và Planning; Edge headless;
   - 4 vai: super_admin, admin có quyền, admin không quyền, owner.
4. Kiểm tra giao diện (Edge headless chụp màn hình).
5. Squash 2 commit WIP thành `[feat]: thien implement granular admin permissions`, push qua URL HTTPS sạch, mở PR vào `main`, không merge.

## 7. Rủi ro và lỗi tồn tại mới

- **Code Admin FE chỉ có ở local.** Nhánh Admin chưa push. Nếu xoá worktree `wt-admin-rbac`, 2 commit WIP còn trong clone Admin chính (nhánh dùng chung) và `.temp` mất theo; nên giữ worktree.
- **Dữ liệu giả có từ trước trên `main` (ngoài phạm vi RBAC, chưa sửa):**
  - AI Insights: `revenueGrowth` cứng '+28.4%'; CSV có "Tỷ lệ hài lòng 89%", "Vượt chỉ tiêu 15%";
  - Dashboard: `activityChartData` là dữ liệu tĩnh.
- `analytics.read` trước đây chỉ dùng cho xuất ma trận tương tác ở BE. Admin FE nay dùng nó cho cả widget thống kê; cần người dùng xác nhận (Q71).
- Workflow BE "Scheduled MongoDB Encrypted Backup" vẫn thất bại (lần gần nhất 2026-12-10 08:04 UTC; Q68).

## 8. Trạng thái GitHub lúc bàn giao

- Không có merge mới.
- BE: #54 (`1b3c9f4`) và #55 (`9679133`) mở, CI xanh, 0 review.
- AI #6 (draft). Docs #4–#8 mở.
- Toàn bộ 6 clone và 21 worktree sạch: `wt-admin-rbac` đã commit hết, có thêm worktree mới `wt-be-owner-reviews`.

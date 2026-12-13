# Nhật ký phiên: Granular Admin RBAC (2026-12-09)

Vẫn là phiên 19 (cùng hội thoại với `2026-12-09-RESTAURANT-CARD-REDESIGN.md`), sau lần bàn giao `5f1e4e2`. Gồm: audit RBAC (chỉ đọc), bổ sung yêu cầu của người dùng, triển khai BE (PR #54), chuẩn bị Admin FE (dừng theo yêu cầu), bàn giao.

## 1. Audit (chỉ đọc, BE `main` `7895336`, Admin `main` `2ae18ed`)

- Đã đọc BE #45 (báo cáo audit), #46 (chống leo quyền qua profile), Admin #4 (super_admin trong Portal). Không làm lại phần đó.
- **Hiện trạng:** 4 role `user | owner | admin | super_admin`. `RolesGuard` chỉ so role, `super_admin` kế thừa `admin`. `JwtStrategy` đọc user từ DB mỗi request. Owner đã bị chặn ghi ngoài quán của mình (`assertRestaurantOwnership`). `ValidationPipe({ whitelist: true })` toàn cục. **Không có permission.**
- **Gap:**
  - G1: 13 endpoint chỉ `@Roles('admin')`.
  - G2: kiểm tra admin viết tay ở reviews (sửa/xoá review người khác), ownership bypass, `isPrivilegedRestaurantViewer`, Planning `assertItineraryAccess`.
  - G3: admin nâng user lên `admin`, sửa/cấm/xoá admin khác; FE `getAssignableRoles('admin')` cho gán `admin`.
  - G4: owner thấy toàn bộ quán/review trong Portal (BE chặn ghi nhưng không có danh sách "của tôi").
  - G5: FE phân quyền theo role (`ADMIN_ONLY_ROUTE_PREFIXES`, `adminOnly`).
  - G6: Core auth-status (Planning dùng) chưa trả permission.
  - G7: enum còn alias `restaurant_owner` (không trong schema; ghi nhận, không sửa).
- Gateway: `location /api/v1/` → Core, nên `/api/v1/admin/*` không cần sửa nginx.

## 2. Yêu cầu bổ sung của người dùng (trước khi code)

1. Giữ nguyên API public của Web/Mobile; dữ liệu cần bảo vệ đi qua **API quản trị riêng**.
2. Chỉ super_admin quản lý role admin và permissions; admin có `users.manage` chỉ quản lý user/owner, không tự đổi role/status/permissions.
3. Không cấp permission mặc định khi deploy; super_admin vẫn hoạt động; script cấp hàng loạt (nếu cần) phải là dry-run riêng, không tự chạy.
4. Kiểm tra toàn bộ endpoint và điều kiện admin viết tay.
5. Owner chỉ xem/thao tác quán và menu của mình; Portal không hiển thị dữ liệu ngoài phạm vi.
6. Làm Planning cùng đợt, đồng bộ qua Core auth-status.
7. Test: permission inheritance, missing permission, privilege escalation, cross-user, owner isolation, public API compatibility.
- Quy trình: BE trước, PR riêng; chờ BE xong và kiểm tra contract rồi mới làm Admin FE; nếu contract ảnh hưởng Web/Mobile/AI thì dừng và báo.

## 3. BE (worktree `wt-be-rbac`, nhánh `feat/granular-admin-permissions`, base `7895336`)

- `node_modules` symlink sang clone BE chính (`/node_modules` trong `.gitignore` khớp cả symlink).
- **Baseline `main`:** `tsc -p tsconfig.build.json` pass; `npm run test:microservices` 529/529 (55 suite); ESLint 3219 vấn đề có sẵn (CI để `continue-on-error`). Lưu ý: `npm run lint` của BE có `--fix`, nên mình chỉ chạy `npx eslint` không kèm `--fix`.
- **Thiết kế** (`libs/shared/src/rbac`):
  - 22 permission `module.action` (bảng trong mục 8 của handoff).
  - `hasPermission`: super_admin có mọi quyền; admin chỉ có quyền đã lưu; owner/user không có.
  - `effectivePermissions(role, stored)`: chỉ admin mới có danh sách hiệu lực.
  - `@RequirePermissions`, `@OwnerScoped`, `PermissionsGuard`.
- **Core:**
  - `User.permissions` (mặc định `[]`).
  - `JwtStrategy` và `internal/users/:id/auth-status` trả `permissions`.
  - `PATCH /users/:id/permissions` (`@Roles('super_admin')`, DTO `@IsIn` theo danh mục, `ArrayUnique`, chỉ áp cho tài khoản admin).
  - Users: admin có `users.manage` chỉ tác động user/owner; không ai tự đổi role/status (403 khi giá trị đổi; gửi lại giá trị cũ thì được); không ai tự xoá; đổi role thì xoá permission.
  - API quản trị: `GET /admin/restaurants` (`restaurants.read`; owner chỉ thấy quán của mình, mọi trạng thái), `GET /admin/menu-items` (`menu.read`; owner chỉ thấy món của quán mình, hỏi `restaurantId` quán khác thì 403), `GET /admin/reviews` (`reviews.read`, owner không vào được), `GET /admin/permissions` (danh mục).
  - Permission cho từng endpoint: restaurants create/update/delete, menu CRUD, data-quality, sync-cf, contacts, interactions matrix, migrate-sentiment.
  - Kiểm tra trong service: `assertRestaurantOwnership(…, permission)`; admin thiếu `restaurants.approve` không đổi được `status`/`isVerified`/`isFeatured`, và quán do admin đó tạo ở trạng thái `pending` (`ADMIN_SUBMISSION_PENDING_APPROVAL`); `findAll` lọc trạng thái và `findOne` xem quán chưa duyệt cần `restaurants.read`; `reviewRestaurant`: approve cần `data_quality.approve`, reject cần `data_quality.reject`; review moderation cần `reviews.moderate`.
  - Xoá `isPrivilegedRestaurantViewer`.
- **Planning:**
  - `CoreApiClient.getUserAuthStatus` thêm kiểu `permissions`; `JwtStrategy` lấy `effectivePermissions(authStatus.role, authStatus.permissions)`.
  - `GET /itineraries/all` cần `itineraries.read`.
  - `assertItineraryAccess(…, requiredPermission, actorPermissions)`: có quyền thì qua; người tạo lộ trình (kể cả admin) luôn qua; admin thiếu quyền nhận 403 kèm tên quyền thiếu; thông báo lỗi cho user giữ nguyên.
- **Rà toàn bộ** (`grep 'admin'|'super_admin'`): các chỗ còn lại chỉ là phân loại role (đường riêng của owner, quy tắc tự sửa hồ sơ) hoặc nhãn audit (`contacts.controller.ts:64`).
- **Test cũ cần sửa (25 test, 10 file), không làm yếu test:** cấp permission tương ứng cho fixture admin (`users.manage`, `users.read`, quyền M13.3, quyền menu, `itineraries.*`); kỳ vọng guard 3 thay vì 2; payload JWT thêm `permissions: []`; controller Planning truyền thêm `[]`; đổi role thì kỳ vọng thêm `permissions: []`; mock `findById` hỗ trợ `select().lean()`.
- **Test mới:**
  - `libs/shared/src/rbac/admin-permissions.spec.ts`, `permissions.guard.spec.ts` (22 test).
  - `apps/core-service/src/rbac/rbac-http.integration.spec.ts` (21 test; Nest app thật, `JwtStrategy`/3 guard/`ValidationPipe` thật, `UsersService` thật trên model User giả lập trong bộ nhớ).
  - `apps/core-service/src/restaurants/restaurants.rbac.spec.ts` (20 test).
  - `apps/core-service/src/rbac/endpoint-permission-coverage.spec.ts` (5 test, có 3 ngoại lệ ghi lý do).
  - Planning: service test 6–9 và 1 test HTTP (thu hồi quyền đồng bộ từ Core, token giả mạo `role: admin`).
- **Kiểm tra ngược (cố ý làm hỏng code rồi khôi phục):** bỏ filter `ownerId` → 1 test đỏ; đổi `findAll` về kiểm tra theo role → 1 test đỏ; bỏ `PermissionsGuard` ở `contacts.findAll` → test coverage đỏ và chỉ đúng endpoint.
- **Thất bại trong lúc làm:**
  - Script Python đầu tiên lệch văn bản (mình lọc dòng trống khi đọc), không ghi gì; làm lại.
  - Model User giả lập ban đầu ghi đè bằng giá trị `undefined` (Mongoose thật bỏ qua) → 401/400 giả; đã sửa model giả lập.
  - Một test tự viết sai (super_admin gửi lại `role: super_admin` không phải là đổi role).
- **Prettier:** format toàn bộ file mới, `users.controller.ts` (viết lại) và 2 file Planning vốn sạch Prettier; với file cũ, chỉ áp thay đổi Prettier rơi vào dòng mình thêm (script `difflib`). Không còn lỗi Prettier trên dòng mới.
- **Kết quả:** `tsc` pass; `npm run test:microservices` **602/602** (60 suite); `build:shared` + `build:all` pass; `test:e2e:safety` + `test:e2e:smoke:safety` pass. ESLint trên file sửa: thêm chủ yếu `no-unsafe-*` (dùng `req: any` như code hiện có), không có lỗi mới loại khác.
- **E2E thật:**
  - Môi trường: `mongo:7.0` trong container `gw-rbac-e2e-mongo` (127.0.0.1:27119); Core build `dist` :3911, Planning :3912; DB `gw_rbac_core` / `gw_rbac_planning`; secret ngẫu nhiên trong `env.sh` quyền 600.
  - Kết quả: **93/93 pass**.
  - Thất bại trong lúc làm: thiếu `GOOGLE_CLIENT_ID` (dùng placeholder); `/auth/register` bị rate limit 5 lần/15 phút/IP (tài khoản thứ 6 chèn vào DB E2E, dùng lại hash); seed nhầm collection `menuitems` (đúng là `menu_items`).
  - Đã xoá container và `env.sh`. Script lưu ở `wt-be-rbac/.temp/rbac-e2e/` (gitignored, kèm `make-env.sh`, README).
  - Không đụng các container `gastrowise-*` đang chạy.
- **Kiểm tra ảnh hưởng client:** grep `main` của FE (`d61ae37`), Mobile (`5019d76`), AI (`9932854`): không client nào gọi endpoint đã đổi hành vi. Thêm `permissions` vào profile/auth-status chỉ là trường mới. Không cần dừng.
- **Commit `1b3c9f4`** `[feat]: thien implement granular admin rbac permissions` (43 file, +3058/−189). Push qua URL sạch; **[BE PR #54](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/54)**; CI (2 lượt) pass.

## 4. Admin FE: đã chuẩn bị, chưa sửa (người dùng dừng)

- Worktree `wt-admin-rbac`, nhánh `feat/granular-admin-permissions` từ `main` `2ae18ed`, `node_modules` symlink. **Không có commit, không có thay đổi, chưa push.**
- Baseline `main`: `npm test` 42/42; `npx tsc --noEmit` pass; `npm run lint` exit 0, 11 warning; `npm run build` pass.
- Đã đọc: `src/shared/lib/auth.ts` (role helpers, `ADMIN_ONLY_ROUTE_PREFIXES`, `getAssignableRoles`), `AdminLayout.tsx` (guard gọi `GET /auth/profile` mỗi lần tải; sidebar `adminOnly`), bản đồ API của từng trang (mục 17 của handoff).
- Người dùng ngắt lúc mình bắt đầu sửa; đã báo trạng thái và hỏi bước tiếp.

## 5. GitHub thay đổi trong phiên (do người dùng)

- **FE #17 (restaurant card) đã merge** 2026-12-08 18:30 UTC bởi `thienthiencute`, merge commit `d9d6c90`, 0 review chính thức, CI `main` success.

## 6. Phân loại

- BE granular RBAC: **PASS WITH CONDITIONS** (CI, unit, HTTP, E2E đều pass; điều kiện: review/merge #54, Super Admin cấp quyền cho admin hiện có sau deploy, Admin FE chưa làm).
- Admin FE RBAC: **PARTIAL** (chỉ có worktree và baseline; chưa code).
- Restaurant card (FE #17): **đã merge**.
- Chuẩn hoá ảnh đại diện: vẫn **BLOCKED** (thiếu biến môi trường).
